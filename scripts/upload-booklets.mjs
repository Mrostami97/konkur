#!/usr/bin/env node
/**
 * Uploads the prepared exam booklet & answer-key PDF bundle into the site's
 * Resource system (MinIO via /admin/resource-files -> /admin/resources ->
 * submit -> approve), newest year first (starting from 1405).
 *
 * Idempotent & resumable: already-published slugs are skipped automatically.
 *
 * Examples:
 *   node scripts/upload-booklets.mjs
 *   node scripts/upload-booklets.mjs --year 1405
 *   node scripts/upload-booklets.mjs --api http://localhost:3001 --dry-run
 *   ADMIN_PHONE=0912... ADMIN_PASSWORD=... node scripts/upload-booklets.mjs
 */

import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const DEFAULT_DIR = "C:\\Users\\Error\\Desktop\\booklet\\prepared-booklets";
const DEFAULT_API = "https://api.kunkurcomputer.ir";
const SOURCE_EXTERNAL_ID = "src:sanjesh-exam-booklets-archive";

function parseArgs(argv) {
  const opts = {
    dir: process.env.BOOKLETS_DIR || DEFAULT_DIR,
    api: (process.env.API_URL || DEFAULT_API).replace(/\/$/, ""),
    cookie: process.env.ADMIN_COOKIE || "",
    phone: process.env.ADMIN_PHONE || "",
    password: process.env.ADMIN_PASSWORD || "",
    year: null,
    collection: null,
    limit: null,
    dryRun: false,
    force: false,
    delayMs: 560,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dir") opts.dir = argv[++i];
    else if (arg === "--api") opts.api = argv[++i].replace(/\/$/, "");
    else if (arg === "--cookie") opts.cookie = argv[++i];
    else if (arg === "--phone") opts.phone = argv[++i];
    else if (arg === "--password") opts.password = argv[++i];
    else if (arg === "--year") opts.year = Number(argv[++i]);
    else if (arg === "--collection") opts.collection = argv[++i];
    else if (arg === "--limit") opts.limit = Number(argv[++i]);
    else if (arg === "--delay") opts.delayMs = Number(argv[++i]);
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--force") opts.force = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(`Usage: node scripts/upload-booklets.mjs [options]
  --dir <path>         Prepared bundle dir (default: ${DEFAULT_DIR})
  --api <url>          API base URL (default: ${DEFAULT_API})
  --year <1405>        Only upload a single year
  --collection <slug>  Only upload one collection (computer-engineering|information-technology|computer-science|phd)
  --limit <N>          Stop after N items
  --delay <ms>         Delay between API requests in ms (default: 560, respects 120 req/min throttle)
  --cookie <str>       Existing admin session cookie (or env ADMIN_COOKIE)
  --dry-run            List what would be uploaded without making write calls
  --force              Re-upload and revise already-published items`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function promptSecret(promptText) {
  if (!stdin.isTTY) {
    const rl = createInterface({ input: stdin, output: stdout });
    const val = await rl.question(promptText);
    rl.close();
    return val.trim();
  }
  return new Promise((resolvePrompt) => {
    stdout.write(promptText);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let buf = "";
    const onData = (ch) => {
      if (ch === "\r" || ch === "\n") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        stdout.write("\n");
        resolvePrompt(buf.trim());
      } else if (ch === "\u0003") {
        stdout.write("\n");
        process.exit(130);
      } else if (ch === "\u007f" || ch === "\b") {
        if (buf.length > 0) {
          buf = buf.slice(0, -1);
          stdout.write("\b \b");
        }
      } else {
        buf += ch;
        stdout.write("*");
      }
    };
    stdin.on("data", onData);
  });
}

class ApiClient {
  constructor(baseUrl, cookie, delayMs) {
    this.baseUrl = baseUrl;
    this.cookie = cookie;
    this.delayMs = delayMs;
    this.lastRequestAt = 0;
  }

  async pace() {
    const wait = this.lastRequestAt + this.delayMs - Date.now();
    if (wait > 0) await sleep(wait);
    this.lastRequestAt = Date.now();
  }

  async request(method, path, { json, formData, maxRetries = 5 } = {}) {
    for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
      await this.pace();
      const headers = {};
      if (this.cookie) headers.Cookie = this.cookie;
      let body;
      if (json !== undefined) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(json);
      } else if (formData) {
        body = formData;
      }

      let res;
      try {
        res = await fetch(`${this.baseUrl}${path}`, { method, headers, body });
      } catch (err) {
        if (attempt === maxRetries) throw err;
        const backoff = attempt * 3000;
        console.warn(`  [network retry ${attempt}/${maxRetries}] ${err.message} — waiting ${backoff / 1000}s`);
        await sleep(backoff);
        continue;
      }

      const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
      if (setCookies.length > 0) {
        const pair = setCookies.map((c) => c.split(";")[0]).join("; ");
        if (pair) this.cookie = pair;
      }

      if (res.status === 429 || res.status >= 500) {
        if (attempt === maxRetries) {
          const text = await res.text().catch(() => "");
          throw new Error(`HTTP ${res.status} on ${method} ${path}: ${text.slice(0, 300)}`);
        }
        const retryAfter = Number(res.headers.get("retry-after"));
        const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000 + 1000
          : res.status === 429 ? 20_000 : attempt * 4000;
        console.warn(`  [HTTP ${res.status}, retry ${attempt}/${maxRetries}] waiting ${Math.round(waitMs / 1000)}s...`);
        await sleep(waitMs);
        continue;
      }

      const text = await res.text();
      let parsed = null;
      try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} on ${method} ${path}: ${typeof parsed === "string" ? parsed.slice(0, 300) : JSON.stringify(parsed)}`);
      }
      return parsed;
    }
    throw new Error(`Exceeded retries on ${method} ${path}`);
  }
}

async function authenticate(client, opts) {
  if (!client.cookie) {
    let phone = opts.phone;
    let password = opts.password;
    if (!phone) {
      const rl = createInterface({ input: stdin, output: stdout });
      phone = (await rl.question("Admin phone (e.g. 0912...): ")).trim();
      rl.close();
    }
    if (!password) {
      password = await promptSecret("Admin password (leave blank to use OTP): ");
    }
    if (password) {
      await client.request("POST", "/auth/password/login", { json: { phone, password } });
    } else {
      await client.request("POST", "/auth/otp/request", { json: { phone } });
      const rl = createInterface({ input: stdin, output: stdout });
      const code = (await rl.question("OTP code: ")).trim();
      rl.close();
      await client.request("POST", "/auth/otp/verify", { json: { phone, code } });
    }
  }
  const me = await client.request("GET", "/auth/me");
  const roles = me?.user?.roles ?? [];
  if (!roles.includes("ADMIN")) {
    throw new Error(`Signed-in user does not have ADMIN role (roles: ${roles.join(", ") || "none"})`);
  }
  console.log(`Authenticated as ADMIN (${me.user.phone || me.user.id}).`);
}

async function ensureContentSource(client) {
  const sources = await client.request("GET", "/admin/content-sources");
  const existing = sources.find((s) => s.externalId === SOURCE_EXTERNAL_ID);
  if (existing) {
    if (!existing.mayHost || existing.sourceStatus !== "ACTIVE" || existing.rightsBasis !== "USER_DECLARATION") {
      const updated = await client.request("PATCH", `/admin/content-sources/${existing.id}`, {
        json: { sourceStatus: "ACTIVE", mayLink: true, mayHost: true, rightsBasis: "USER_DECLARATION" },
      });
      console.log(`Updated ContentSource ${updated.id} (${SOURCE_EXTERNAL_ID}).`);
      return updated;
    }
    console.log(`Using existing ContentSource ${existing.id} (${SOURCE_EXTERNAL_ID}).`);
    return existing;
  }
  const created = await client.request("POST", "/admin/content-sources", {
    json: {
      externalId: SOURCE_EXTERNAL_ID,
      kind: "OFFICIAL_PORTAL",
      title: "آرشیو دفترچه‌های سؤالات و کلید آزمون‌های سازمان سنجش آموزش کشور",
      publisher: "سازمان ملی سنجش و ارزشیابی نظام آموزش کشور",
      canonicalUrl: "https://www8.sanjesh.org/noet_tk/",
      sourceTier: "OFFICIAL_PRIMARY",
      sourceStatus: "ACTIVE",
      checkedAt: new Date().toISOString(),
      rightsHolder: "سازمان ملی سنجش و ارزشیابی نظام آموزش کشور",
      rightsBasis: "USER_DECLARATION",
      mayLink: true,
      mayHost: true,
      commercialUseAllowed: false,
    },
  });
  console.log(`Created ContentSource ${created.id} (${SOURCE_EXTERNAL_ID}).`);
  return created;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const bundleDir = resolve(opts.dir);
  const manifest = JSON.parse(await readFile(join(bundleDir, "manifest.json"), "utf8"));

  let items = [...manifest.items];
  if (opts.year) items = items.filter((item) => item.year === opts.year);
  if (opts.collection) items = items.filter((item) => item.collection === opts.collection);
  // Newest year first (1405 down to 1384)
  items.sort((a, b) => b.year - a.year || a.collection.localeCompare(b.collection));
  if (opts.limit) items = items.slice(0, opts.limit);

  console.log(`Bundle: ${bundleDir}`);
  console.log(`Target API: ${opts.api}`);
  console.log(`Matched items: ${items.length} / ${manifest.items.length}`);

  if (opts.dryRun) {
    for (const [idx, item] of items.entries()) {
      console.log(`[DRY ${idx + 1}/${items.length}] ${item.slug} (${item.resourceKind}, ${item.pages}p, ${Math.round(item.sizeBytes / 1024)}KB)`);
    }
    return;
  }

  const client = new ApiClient(opts.api, opts.cookie, opts.delayMs);
  await authenticate(client, opts);
  const source = await ensureContentSource(client);

  const existingList = await client.request("GET", "/admin/resources");
  const existingBySlug = new Map(existingList.map((r) => [r.slug, r]));
  console.log(`Existing admin resources: ${existingBySlug.size}`);

  let uploadedCount = 0;
  let skippedCount = 0;
  const failures = [];

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const tag = `[${i + 1}/${items.length}]`;
    const existing = existingBySlug.get(item.slug);

    if (existing && existing.reviewStatus === "PUBLISHED" && existing.sourceArtifactId && !opts.force) {
      skippedCount += 1;
      console.log(`${tag} SKIP (already published) ${item.slug}`);
      continue;
    }

    try {
      const pdfBytes = await readFile(join(bundleDir, item.file));
      const form = new FormData();
      form.append("file", new Blob([pdfBytes], { type: "application/pdf" }), `${item.slug}.pdf`);
      const artifact = await client.request("POST", "/admin/resource-files", { formData: form });

      const resourcePayload = {
        title: item.title,
        summary: item.summary,
        description: `${item.title}. ${item.detail}. این فایل در آرشیو دفترچه‌ها و کلیدهای کنکور کامپیوتر قابل مشاهده و دانلود مستقیم است.`,
        kind: item.resourceKind,
        accessMode: "PUBLIC",
        hostingMode: "MIRRORED_WITH_PERMISSION",
        externalUrl: null,
        sourceArtifactId: artifact.id,
        taxonomyDegrees: [item.collection === "phd" ? "PHD" : "MASTER"],
        taxonomyFields: [item.collection],
        subjectCodes: [],
        topicCodes: [],
        sources: [
          {
            sourceId: source.id,
            relation: "PRIMARY_SOURCE",
            locator: `${item.year}/${item.collection}${item.track ? `/${item.track}` : ""}`,
            order: 0,
          },
        ],
        metadata: {
          archive: {
            year: item.year,
            collection: item.collection,
            track: item.track,
            role: item.role,
            pages: item.pages,
            sizeBytes: item.sizeBytes,
            sha256: item.sha256,
          },
        },
      };

      let record;
      if (!existing) {
        record = await client.request("POST", "/admin/resources", {
          json: {
            externalId: `res:${item.slug}`,
            slug: item.slug,
            ...resourcePayload,
          },
        });
      } else {
        if (existing.reviewStatus === "PUBLISHED") {
          await client.request("POST", `/admin/resources/${existing.id}/revise`);
        }
        record = await client.request("PATCH", `/admin/resources/${existing.id}`, {
          json: resourcePayload,
        });
      }

      if (record.reviewStatus !== "IN_REVIEW" && record.reviewStatus !== "PUBLISHED") {
        await client.request("POST", `/admin/resources/${record.id}/submit`);
      }
      if (record.reviewStatus !== "PUBLISHED") {
        await client.request("POST", `/admin/resources/${record.id}/approve`);
      }

      uploadedCount += 1;
      console.log(`${tag} OK   ${item.slug} (${artifact.pages}p, ${Math.round(artifact.size / 1024)}KB) -> PUBLISHED`);
    } catch (err) {
      failures.push({ slug: item.slug, error: String(err) });
      console.error(`${tag} FAIL ${item.slug}: ${err.message}`);
    }
  }

  console.log(`\nDone. Uploaded & published: ${uploadedCount}, Skipped: ${skippedCount}, Failed: ${failures.length}.`);
  if (failures.length > 0) {
    console.error("Failed items:");
    for (const f of failures) console.error(`  - ${f.slug}: ${f.error}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
