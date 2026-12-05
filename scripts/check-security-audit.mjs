import { readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bracesRemediation, isReviewedBracesFinding, verifyBracesRemediation } from "./check-braces-remediation.mjs";
import { decoderRemediation, isReviewedDecoderFinding, verifyDecoderRemediation } from "./check-decoder-remediation.mjs";

const severityLevels = ["info", "low", "moderate", "high", "critical"];
const advisoryPattern = /^GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/;
const guards = new Set(["unused-file-type", "unused-sse", "unused-minio-decoder", "unused-stream-json-filters", "unused-deepmerge", "tooling-only-glob"]);
const globIgnoreAdvisory = "GHSA-c6wh-w8c3-cv3g";
const workspaces = ["apps/api", "apps/web", "contracts"];
// High advisories are never excepted. Each is closed by a local backport whose
// patch, lock identity, installed code and exploit regression are verified here.
const localRemediations = [
  { remediation: bracesRemediation, isReviewedFinding: isReviewedBracesFinding, proofKey: "bracesRemediation", label: "braces" },
  { remediation: decoderRemediation, isReviewedFinding: isReviewedDecoderFinding, proofKey: "decoderRemediation", label: "decode-uri-component" },
];
const storageFile = "apps/api/src/modules/ingestion/object-storage.service.ts";
// listObjects (full backup) was reviewed against 8.0.7: it builds its query with its own uriEscape and
// parses XML with fast-xml-parser, so neither query-string decoding nor stream-json is reached.
const storageMethods = new Set(["bucketExists", "makeBucket", "putObject", "fPutObject", "getPartialObject", "statObject", "removeObject", "getObject", "listObjects"]);
const reviewedNestPackages = new Set(["@nestjs/common@10.4.22", "@nestjs/core@10.4.22", "@nestjs/platform-express@10.4.22", "@nestjs/schedule@4.1.2", "@nestjs/throttler@6.5.0", "@nestjs/testing@10.4.22"]);
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

function object(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function requireValid(condition, message) {
  if (!condition) throw new Error(message);
}
export function parseAudit(text) {
  requireValid(typeof text === "string" && text.trim().length > 0, "Audit output is empty");
  try { return JSON.parse(text.replace(/^\uFEFF/, "")); }
  catch { throw new Error("Audit output is not valid JSON"); }
}
function day(value) {
  requireValid(typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value), "Exception date must use YYYY-MM-DD");
  const date = Date.parse(`${value}T00:00:00.000Z`);
  requireValid(Number.isFinite(date) && new Date(date).toISOString().slice(0, 10) === value, "Exception date is invalid");
  return date;
}
function reviewExceptions(policy, now) {
  requireValid(object(policy) && policy.schemaVersion === 1 && Array.isArray(policy.exceptions), "Exception policy schema is invalid");
  const policyReview = day(policy.reviewedOn);
  requireValid(policyReview <= now.getTime(), "Exception review date is in the future");
  const entries = new Map();
  for (const exception of policy.exceptions) {
    requireValid(object(exception) && advisoryPattern.test(exception.advisoryId ?? ""), "Exception advisory ID is invalid");
    requireValid(!entries.has(exception.advisoryId), "Duplicate exception advisory ID");
    requireValid(typeof exception.moduleName === "string" && exception.moduleName.length > 0 && ["low", "moderate"].includes(exception.severity), "Only explicit low or moderate dependency exceptions are supported");
    requireValid(Array.isArray(exception.versions) && exception.versions.length > 0 && exception.versions.every((version) => typeof version === "string" && /^\d+\.\d+\.\d+$/.test(version)), "Exception versions must be explicit stable versions");
    requireValid(guards.has(exception.guard), "Exception feature guard is unknown");
    requireValid(typeof exception.reason === "string" && exception.reason.length >= 60 && typeof exception.source === "string" && exception.source.startsWith("https://github.com/"), "Exception needs a reason and primary advisory reference");
    const reviewed = exception.reviewedOn === undefined ? policyReview : day(exception.reviewedOn);
    requireValid(reviewed <= now.getTime(), "Exception review date is in the future");
    const expires = day(exception.expiresOn);
    requireValid(expires > reviewed && expires - reviewed <= 31 * 86400000, "Exception review window exceeds 31 days");
    entries.set(exception.advisoryId, { ...exception, expires });
  }
  return entries;
}
const reviewedDeepmergeParents = new Set(["jest-config@29.7.0", "fork-ts-checker-webpack-plugin@9.0.2"]);
// The lint toolchain that carries minimatch 9: typescript-eslint 7.18.0 and the packages that load its parser.
const reviewedLintPackages = /^(?:@typescript-eslint\/(?:eslint-plugin|parser|type-utils|utils|typescript-estree)@7\.18\.0|eslint-config-next@15\.5\.28|eslint-import-resolver-typescript@3\.10\.1|eslint-plugin-import@2\.32\.0|eslint-module-utils@2\.14\.0)$/;
// Match the versioned tooling dependency links observed on the legacy glob paths.
const globLintRoots = new Set(["eslint@8.57.1", "@typescript-eslint/eslint-plugin@7.18.0", "@typescript-eslint/parser@7.18.0"]);
const globTestRoots = new Set(["jest@29.7.0", "ts-jest@29.4.12"]);
const glob7Links = {
  "@jest/core@29.7.0": ["@jest/reporters@29.7.0", "@jest/transform@29.7.0", "jest-config@29.7.0", "jest-resolve-dependencies@29.7.0", "jest-runner@29.7.0", "jest-runtime@29.7.0", "jest-snapshot@29.7.0"],
  "@jest/expect@29.7.0": ["jest-snapshot@29.7.0"],
  "@jest/globals@29.7.0": ["@jest/expect@29.7.0"],
  "@jest/reporters@29.7.0": ["@jest/transform@29.7.0", "glob@7.2.3"],
  "@jest/transform@29.7.0": ["babel-plugin-istanbul@6.1.1"],
  "@typescript-eslint/eslint-plugin@7.18.0": ["@typescript-eslint/parser@7.18.0", "@typescript-eslint/type-utils@7.18.0", "@typescript-eslint/utils@7.18.0", "eslint@8.57.1"],
  "@typescript-eslint/parser@7.18.0": ["eslint@8.57.1"],
  "@typescript-eslint/type-utils@7.18.0": ["@typescript-eslint/utils@7.18.0", "eslint@8.57.1"],
  "@typescript-eslint/utils@7.18.0": ["eslint@8.57.1"],
  "babel-jest@29.7.0": ["@jest/transform@29.7.0", "babel-plugin-istanbul@6.1.1"],
  "babel-plugin-istanbul@6.1.1": ["test-exclude@6.0.0"],
  "create-jest@29.7.0": ["jest-config@29.7.0"],
  "eslint-config-next@15.5.28": ["@typescript-eslint/eslint-plugin@7.18.0", "@typescript-eslint/parser@7.18.0", "eslint-import-resolver-typescript@3.10.1", "eslint-plugin-import@2.32.0", "eslint-plugin-jsx-a11y@6.10.2", "eslint-plugin-react-hooks@5.2.0", "eslint-plugin-react@7.37.5", "eslint@8.57.1"],
  "eslint-import-resolver-typescript@3.10.1": ["eslint-plugin-import@2.32.0", "eslint@8.57.1"],
  "eslint-module-utils@2.14.0": ["@typescript-eslint/parser@7.18.0", "eslint@8.57.1"],
  "eslint-plugin-import@2.32.0": ["@typescript-eslint/parser@7.18.0", "eslint-module-utils@2.14.0", "eslint@8.57.1"],
  "eslint-plugin-jsx-a11y@6.10.2": ["eslint@8.57.1"],
  "eslint-plugin-react-hooks@5.2.0": ["eslint@8.57.1"],
  "eslint-plugin-react@7.37.5": ["eslint@8.57.1"],
  "eslint@8.57.1": ["file-entry-cache@6.0.1"],
  "file-entry-cache@6.0.1": ["flat-cache@3.2.0"],
  "flat-cache@3.2.0": ["rimraf@3.0.2"],
  "jest-circus@29.7.0": ["@jest/expect@29.7.0", "jest-runtime@29.7.0", "jest-snapshot@29.7.0"],
  "jest-cli@29.7.0": ["@jest/core@29.7.0", "create-jest@29.7.0", "jest-config@29.7.0"],
  "jest-config@29.7.0": ["babel-jest@29.7.0", "glob@7.2.3", "jest-circus@29.7.0", "jest-runner@29.7.0"],
  "jest-resolve-dependencies@29.7.0": ["jest-snapshot@29.7.0"],
  "jest-runner@29.7.0": ["@jest/transform@29.7.0", "jest-runtime@29.7.0"],
  "jest-runtime@29.7.0": ["@jest/globals@29.7.0", "@jest/transform@29.7.0", "glob@7.2.3", "jest-snapshot@29.7.0"],
  "jest-snapshot@29.7.0": ["@jest/transform@29.7.0"],
  "jest@29.7.0": ["@jest/core@29.7.0", "jest-cli@29.7.0"],
  "rimraf@3.0.2": ["glob@7.2.3"],
  "test-exclude@6.0.0": ["glob@7.2.3"],
  "ts-jest@29.4.12": ["@jest/transform@29.7.0", "babel-jest@29.7.0", "jest@29.7.0"],
};
function reviewedGlobIgnorePath(root, parts, version, manifests) {
  const direct = parts[0];
  const manifest = manifests?.[root];
  if (parts.at(-1) !== `glob@${version}` || !direct || !object(manifest)) return false;
  const name = direct.slice(0, direct.lastIndexOf("@"));
  if (!Object.hasOwn(manifest.devDependencies ?? {}, name) ||
    ["dependencies", "optionalDependencies", "peerDependencies"].some((field) => Object.hasOwn(manifest[field] ?? {}, name))) return false;
  if (version === "10.5.0") {
    return root === "apps/api" && parts.join(" > ") === "@nestjs/cli@10.4.9 > glob@10.5.0";
  }
  if (version !== "7.2.3") return false;
  const reviewedRoot = root === "apps/web"
    ? ["eslint@8.57.1", "eslint-config-next@15.5.28"].includes(direct)
    : (root === "apps/api" || root === "contracts") && (globLintRoots.has(direct) || globTestRoots.has(direct));
  return reviewedRoot && parts.slice(0, -1).every((part, index) =>
    Object.hasOwn(glob7Links, part) && glob7Links[part].includes(parts[index + 1]));
}
function reviewedDependencyPath(moduleName, value, version, advisoryId, state) {
  const parts = value.replaceAll("\\", "/").split(" > ");
  const root = parts.shift();
  if (advisoryId === globIgnoreAdvisory) return reviewedGlobIgnorePath(root, parts, version, state?.manifests);
  // deepmerge only arrives through build and test tooling, in the API and the contracts package.
  if (moduleName === "deepmerge") return (root === "apps/api" || root === "contracts") && parts.pop() === "deepmerge@4.3.1" && reviewedDeepmergeParents.has(parts.at(-1));
  // glob 10 and minimatch 9 arrive only through the Nest CLI (build) and the lint toolchain; neither is in the production image.
  if (moduleName === "glob") return root === "apps/api" && parts.join(" > ") === "@nestjs/cli@10.4.9 > glob@10.5.0";
  if (moduleName === "minimatch") {
    if (parts.pop() !== "minimatch@9.0.9") return false;
    if (parts.at(-1) === "glob@10.5.0") return root === "apps/api" && parts.join(" > ") === "@nestjs/cli@10.4.9 > glob@10.5.0";
    return ["apps/api", "apps/web", "contracts"].includes(root) && parts.at(-1) === "@typescript-eslint/typescript-estree@7.18.0" && parts.every((part) => reviewedLintPackages.test(part));
  }
  if (root !== "apps/api") return false;
  if (moduleName === "file-type") return parts.pop() === "file-type@20.4.1" && parts.length > 0 && parts.every((part) => reviewedNestPackages.has(part));
  if (moduleName === "@nestjs/core") return parts.pop() === "@nestjs/core@10.4.22" && parts.every((part) => reviewedNestPackages.has(part));
  if (moduleName === "decode-uri-component") return parts.join(" > ") === "minio@8.0.7 > query-string@7.1.3 > decode-uri-component@0.2.2";
  if (moduleName === "stream-json") return parts.join(" > ") === "minio@8.0.7 > stream-json@1.9.1";
  return false;
}

export async function loadFeatureState(root = repoRoot) {
  const sources = [];
  async function scan(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      requireValid(!entry.isSymbolicLink(), "Source symlinks require an explicit security review");
      if (entry.isDirectory()) await scan(file);
      else if (/\.(?:ts|tsx|js|mjs|cjs)$/.test(entry.name)) sources.push({ path: path.relative(root, file).replaceAll("\\", "/"), text: await readFile(file, "utf8") });
    }
  }
  for (const directory of ["apps/api/src", "apps/web/src", "contracts/src"]) await scan(path.join(root, directory));
  const manifests = Object.fromEntries(await Promise.all(workspaces.map(async (workspace) => [
    workspace, JSON.parse(await readFile(path.join(root, workspace, "package.json"), "utf8")),
  ])));
  const require = createRequire(path.join(root, "apps/api/package.json"));
  const minioVersion = require("minio/package.json").version;
  return { sources, manifests, minioVersion, bracesRemediation: await verifyBracesRemediation(root), decoderRemediation: await verifyDecoderRemediation(root) };
}
export function guardFailures(guard, state) {
  requireValid(object(state) && Array.isArray(state.sources) && state.sources.length > 0, "Feature inspection is unavailable");
  requireValid(state.sources.every((source) => object(source) && typeof source.path === "string" && typeof source.text === "string"), "Feature source data is malformed");
  const failures = [];
  const imports = (packages) => new RegExp(`["'](?:${packages.join("|")})(?:/[^"']*)?["']`);
  for (const source of state.sources) {
    const text = source.text;
    if (guard === "unused-file-type" && (/\b(?:FileTypeValidator|fileTypeFromBuffer|fileTypeFromStream|fileTypeStream)\b/.test(text) || imports(["file-type"]).test(text))) failures.push(`${source.path}: file-type parser or validator use requires a patched-library review`);
    if (guard === "unused-sse" && /\b(?:Sse|SseStream|EventSource)\b|text\/event-stream/.test(text)) failures.push(`${source.path}: SSE use invalidates the Nest exception`);
    if (guard === "unused-minio-decoder" && imports(["query-string", "decode-uri-component"]).test(text)) failures.push(`${source.path}: direct decoder/query-string use invalidates the exception`);
    if (guard === "unused-deepmerge" && imports(["deepmerge"]).test(text)) failures.push(`${source.path}: deepmerge use in application code requires a patched-library review`);
    if (guard === "tooling-only-glob" && imports(["glob", "minimatch", "fast-glob", "globby"]).test(text)) failures.push(`${source.path}: glob or minimatch use in application code requires a patched-library review`);
    if (guard === "unused-stream-json-filters" && (imports(["stream-json"]).test(text) || /\blistenBucketNotification\b/.test(text))) failures.push(`${source.path}: JSON stream or notification use requires a patched-library review`);
    if (guard.startsWith("unused-minio") || guard === "unused-stream-json-filters") {
      if (imports(["minio"]).test(text) && source.path !== storageFile) failures.push(`${source.path}: new MinIO callsite requires a dependency review`);
    }
  }
  if (guard.startsWith("unused-minio") || guard === "unused-stream-json-filters") {
    if (state.minioVersion !== "8.0.7") failures.push("MinIO version differs from the reviewed 8.0.7 SDK");
    const storage = state.sources.find((source) => source.path === storageFile);
    if (!storage) failures.push("Reviewed MinIO storage wrapper is missing");
    else {
      if (/this\.client\s*\[/.test(storage.text)) failures.push("Computed MinIO method dispatch requires a dependency review");
      for (const match of storage.text.matchAll(/this\.client\s*\.\s*(\w+)\s*\(/g)) {
        if (!storageMethods.has(match[1])) failures.push(`MinIO method ${match[1]} is outside the reviewed storage operations`);
      }
    }
  }
  return failures;
}

export function checkAudit(feed, policy, { auditStatus, now = new Date(), featureState } = {}) {
  requireValid(now instanceof Date && Number.isFinite(now.getTime()), "Current time is unavailable");
  requireValid(auditStatus === 0 || auditStatus === 1, "Audit command failed before a valid advisory result");
  requireValid(object(feed) && !Object.hasOwn(feed, "error") && object(feed.advisories) && object(feed.metadata) && object(feed.metadata.vulnerabilities), "Audit feed is missing required result fields or reports an error");
  requireValid(Number.isInteger(feed.metadata.totalDependencies) && feed.metadata.totalDependencies > 0, "Audit feed did not inspect dependencies");
  const counts = Object.fromEntries(severityLevels.map((severity) => [severity, 0]));
  const records = Object.values(feed.advisories);
  for (const record of records) {
    requireValid(object(record) && advisoryPattern.test(record.github_advisory_id ?? "") && typeof record.module_name === "string" && record.module_name.length > 0 && severityLevels.includes(record.severity), "Audit contains a malformed advisory");
    requireValid(Array.isArray(record.findings) && record.findings.length > 0 && record.findings.every((finding) => object(finding) && typeof finding.version === "string" && finding.version.length > 0 && Array.isArray(finding.paths) && finding.paths.length > 0 && finding.paths.every((value) => typeof value === "string" && value.length > 0)), "Audit advisory has no valid affected dependency paths");
    // The registry's pnpm 9 audit report counts each affected version finding.
    counts[record.severity] += record.findings.length;
  }
  for (const severity of severityLevels) requireValid(Number.isInteger(feed.metadata.vulnerabilities[severity]) && feed.metadata.vulnerabilities[severity] === counts[severity], "Audit severity totals do not match advisory records");
  requireValid(auditStatus === (records.length > 0 ? 1 : 0), "Audit command status does not match the reported advisories");
  const exceptions = reviewExceptions(policy, now);
  const failures = [];
  const accepted = [];
  const remediated = [];
  // A patch that is declared but cannot be verified fails the gate even when its advisory is not in the feed.
  for (const { proofKey, label } of localRemediations) {
    const proof = featureState?.[proofKey];
    if (proof && proof.verified !== true) failures.push(`Local ${label} remediation could not be verified: ${(proof.failures ?? []).join("; ")}`);
  }
  const checkedGuards = new Map();
  for (const record of records) {
    const id = record.github_advisory_id;
    const local = localRemediations.find((item) => item.remediation.advisoryId === id);
    if (local) {
      const proof = featureState?.[local.proofKey];
      if (!local.isReviewedFinding(record) || proof?.verified !== true || proof.patchSha256 !== local.remediation.patchSha256 || now.getTime() >= day(local.remediation.expiresOn)) {
        failures.push(`${id}: high advisory requires the exact verified local patch, reviewed consumer paths and an unexpired review`);
      } else remediated.push({ advisoryId: id, severity: record.severity, source: local.remediation.source, expiresOn: local.remediation.expiresOn });
      continue;
    }
    const exception = exceptions.get(id);
    if (!exception) { failures.push(`${id}: unreviewed ${record.severity} advisory in ${record.module_name}`); continue; }
    if (exception.moduleName !== record.module_name || exception.severity !== record.severity || !record.findings.every((finding) => exception.versions.includes(finding.version) && finding.paths.every((value) => reviewedDependencyPath(record.module_name, value, finding.version, id, featureState)))) {
      failures.push(`${id}: package, severity, affected version or dependency path differs from the reviewed exception`); continue;
    }
    if (now.getTime() >= exception.expires) { failures.push(`${id}: security exception expired on ${exception.expiresOn}`); continue; }
    if (!checkedGuards.has(exception.guard)) checkedGuards.set(exception.guard, guardFailures(exception.guard, featureState));
    const featureFailures = checkedGuards.get(exception.guard);
    if (featureFailures.length) { failures.push(`${id}: ${featureFailures.join("; ")}`); continue; }
    accepted.push({ advisoryId: id, expiresOn: exception.expiresOn, reason: exception.reason });
  }
  return { passed: failures.length === 0, advisories: records.length, accepted, remediated, failures };
}

async function main() {
  const args = process.argv.slice(2);
  requireValid(args.length === 4 && args[0] === "--audit-file" && args[2] === "--audit-status" && /^[01]$/.test(args[3]), "Usage: node scripts/check-security-audit.mjs --audit-file FILE --audit-status 0|1");
  const feed = parseAudit(await readFile(args[1], "utf8"));
  const policy = JSON.parse(await readFile(new URL("./security-audit-exceptions.json", import.meta.url), "utf8"));
  const featureState = await loadFeatureState();
  const result = checkAudit(feed, policy, { auditStatus: Number(args[3]), featureState });
  if (!result.passed) throw new Error(result.failures.join("\n"));
  console.log(`Dependency security gate passed: ${result.advisories} raw advisories; ${result.accepted.length} reviewed unused-feature exceptions; ${result.remediated.length} verified local remediations.`);
  for (const exception of result.accepted) console.log(`${exception.advisoryId}: reviewed unused feature; expires ${exception.expiresOn}`);
  for (const remediation of result.remediated) console.log(`${remediation.advisoryId}: raw severity ${remediation.severity}; locally patched, SHA256 and exploit regression verified; review expires ${remediation.expiresOn}; ${remediation.source}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(`Dependency security gate FAILED: ${error.message}`); process.exitCode = 1; });
}
