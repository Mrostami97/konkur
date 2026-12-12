import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, realpath } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

// decode-uri-component is fixed upstream in 0.5.1, but every release from 0.4.0
// is ESM-only and its one consumer here, query-string 7 (through MinIO 8.0.7),
// loads it with require(). This is a reviewed local backport of the 0.5.1
// decoder into the 0.2.2 package, not an audit exception: the fallback decoder
// scans once and never rescans its output. 0.2.2's "a plus sign is a space"
// step is kept, since query-string 7 was written against it.
export const decoderRemediation = Object.freeze({
  advisoryId: "GHSA-qr28-fpjm-wq7f", version: "0.2.2", severity: "high",
  source: "https://github.com/advisories/GHSA-qr28-fpjm-wq7f",
  upstreamVersion: "0.5.1",
  expiresOn: "2027-01-11",
  patchPath: "patches/decode-uri-component@0.2.2.patch",
  patchSha256: "164b0987453dc4e190dda770e6641ccb13cfcb46ef022c3d1e28dcc6cc9e9945",
  lockHash: "qbblbtaieiezgupyu22rpin4km",
});
const indexSha256 = "46833577dbd0231adf7d88749a09da9efe3782f6e336c7b8c54e528a7c80adc0";
const consumer = "query-string@7.1.3";
const reviewedPath = "minio@8.0.7 > query-string@7.1.3 > decode-uri-component@0.2.2";
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
function requireValid(condition, message) { if (!condition) throw new Error(message); }

/** The advisory's proof of concept: `runs` distinct percent-encoded runs, then one malformed sequence that forces the fallback decoder. */
function quadraticPayload(runs) {
  let value = "";
  for (let index = 0; index < runs; index++) {
    value += `%${Math.floor(index / 256).toString(16).padStart(2, "0")}%${(index % 256).toString(16).padStart(2, "0")}x`;
  }
  return `${value}%zz`;
}
function elapsedMs(run) {
  const start = process.hrtime.bigint();
  run();
  return Number(process.hrtime.bigint() - start) / 1e6;
}
function verifyDecoderBehavior(decode) {
  // Twice the advisory's payload (448 KB). The unpatched 0.2.2 needs most of a
  // minute for it; the single-pass decoder a fraction of a second. The bound
  // sits far from both, so a slow CI runner cannot blur the two.
  const payload = quadraticPayload(64000);
  let decoded;
  const quadratic = elapsedMs(() => { decoded = decode(payload); });
  assert.ok(quadratic < 5000, `fallback decoder took ${Math.round(quadratic)} ms on the published exploit input`);
  assert.ok(decoded.endsWith("%zz") && decoded.length < payload.length);
  // GHSA-vcc3-ghjq-m6fr: a long run of invalid sequences, which 0.2.2 split recursively.
  const invalidRun = "%ea%ba%5a%ba".repeat(4000);
  assert.ok(elapsedMs(() => decode(invalidRun)) < 5000, "fallback decoder is not linear on a long invalid run");
  assert.equal(decode(invalidRun), "%ea%baZ%ba".repeat(4000));
  // The outputs 0.5.1 gives, with 0.2.2's plus-is-space step in front.
  for (const [input, output] of [
    ["a+b", "a b"], ["%25", "%"], ["%E0%A4%A", "%E0%A4%A"], ["%C2", "�"], ["%C2x", "�x"], ["%FE%FF", "��"],
    ["%D8%B3%D9%84%D8%A7%D9%85%zz", "سلام%zz"], ["%F0%9F%98%80%", "\u{1F600}%"], ["%25%zz", "%%zz"],
  ]) assert.equal(decode(input), output);
  assert.throws(() => decode(1), TypeError);
}

export async function verifyDecoderRemediation(root) {
  try {
    const manifest = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
    requireValid(manifest.pnpm?.patchedDependencies?.["decode-uri-component@0.2.2"] === decoderRemediation.patchPath, "decoder patch declaration is missing or changed");
    const patch = await readFile(path.join(root, decoderRemediation.patchPath));
    requireValid(digest(patch) === decoderRemediation.patchSha256, "decoder patch SHA256 differs from the reviewed backport");
    const lock = (await readFile(path.join(root, "pnpm-lock.yaml"), "utf8")).replaceAll("\r\n", "\n");
    const declaration = `  decode-uri-component@0.2.2:\n    hash: ${decoderRemediation.lockHash}\n    path: ${decoderRemediation.patchPath}\n`;
    requireValid(lock.split("\nimporters:\n")[0].includes(declaration), "decoder lockfile patch identity is missing or changed");
    const snapshots = lock.split("\nsnapshots:\n")[1];
    requireValid(typeof snapshots === "string", "lockfile dependency snapshots are missing");
    const identities = [...snapshots.matchAll(/^  decode-uri-component@([^:]+):/gm)].map((match) => match[1]);
    requireValid(identities.length === 1 && identities[0] === `0.2.2(patch_hash=${decoderRemediation.lockHash})`, "lockfile contains an unreviewed decode-uri-component snapshot");
    const references = [...snapshots.matchAll(/^      decode-uri-component: (.+)$/gm)].map((match) => match[1]);
    requireValid(references.length === 1 && references[0] === identities[0], "lockfile contains an unreviewed or unpatched decode-uri-component consumer");
    const consumerName = consumer.split("@")[0];
    const consumerRequire = createRequire(path.join(root, "node_modules", ".pnpm", consumer, "node_modules", consumerName, "index.js"));
    const entry = await realpath(consumerRequire.resolve("decode-uri-component"));
    requireValid(entry.replaceAll("\\", "/").endsWith(`/decode-uri-component@0.2.2_patch_hash=${decoderRemediation.lockHash}/node_modules/decode-uri-component/index.js`), "query-string resolves the decoder outside the reviewed patched snapshot");
    const directory = path.dirname(entry);
    const installed = JSON.parse(await readFile(path.join(directory, "package.json"), "utf8"));
    requireValid(installed.name === "decode-uri-component" && installed.version === decoderRemediation.version && installed.type !== "module", "installed decoder package identity differs from the reviewed version");
    requireValid(digest(await readFile(entry)) === indexSha256, "installed decoder index.js SHA256 differs from the reviewed code");
    verifyDecoderBehavior(consumerRequire("decode-uri-component"));
    return { verified: true, ...decoderRemediation, failures: [] };
  } catch (error) {
    return { verified: false, ...decoderRemediation, failures: [error.message] };
  }
}

export function isReviewedDecoderFinding(record) {
  return record.github_advisory_id === decoderRemediation.advisoryId && record.module_name === "decode-uri-component" && record.severity === "high"
    && record.findings.every((finding) => finding.version === decoderRemediation.version && finding.paths.every((value) => {
      const parts = value.replaceAll("\\", "/").split(" > ");
      return parts.shift() === "apps/api" && parts.join(" > ") === reviewedPath;
    }));
}
