# Security maintenance — October 2026

Owner-authorized maintenance scope: application input rendering, accepted media, per-content access, authentication lifecycle, browser-origin validation, assessment/booking concurrency, supported dependencies and deployment trust. Preserve the canonical domain, public content and SEO metadata, roles and ingestion review/publish workflow. This is one maintenance scope; no new product phase, runtime AI or external dataset is introduced.

## Contract and implementation plan

- Existing endpoint and response shapes remain. OTP with a console-only provider is unavailable in production at both UI and API; no delivery code is written to production logs.
- Authentication challenges are claimed conditionally and attempts remain bounded under concurrency. Credential rotation invalidates other sessions.
- Unsafe browser requests require a permitted origin when browser origin metadata is present; intentional nonbrowser internal calls remain supported.
- Media MIME is verified and active documents are rejected. Media access is checked against the owning public content or the current user's entitlement/attempt; staff previews retain their role boundary.
- ZIP input has actual expansion budgets in addition to compressed-size limits.
- Answer saves and grading coordinate using the same attempt row lock; question membership is required. Mastery excludes historical non-form answers and uses an updated rule version.
- Booking consumption locks the entitlement and rechecks validity before counting/inserting. No new database schema or migration is intended.
- Deployments pin the verified SSH host key. The gateway derives client identity from trusted peer networks, not a user-selected hop. Browser policy additions preserve Next hydration and public caching.
- Dependency migration stays on supported stable branches, with async routing compatibility and current image/upload libraries. Remaining advisory exceptions require documented feature applicability.

## Verification and risk

Run relevant unit, contract, web corpus/SEO, typecheck and build gates. Database concurrency verification uses a separately created disposable test database and object store with explicit connection variables; never the configured production database. No fixture restores, full resets or exploit requests on production. Verify final gateway configuration independently and report tests not exercised. Native image upgrades, framework routing/cache changes and stricter accepted files/access require regression coverage.

## Operations and rollback

Before applying production changes, confirm verified SSH host key, trusted CDN peer CIDRs, runtime secrets and database/media backups. Deploy the reviewed application/gateway together. No schema migration is planned; rollback the application/gateway image and restore only if an independently reviewed data change requires it. Existing content remains the source of truth. Do not publish private audit reproductions or operational secrets in public issues.

## Verified maintenance gates

- API unit: 15 suites / 103 tests passed. API integration: 30 suites / 189 tests passed on explicitly isolated disposable Postgres and object storage; production data was not used. A separate real PostgreSQL lock fixture verified stale password-login rejection and session revocation under queued credential rotation.
- Web build, typecheck, lint and corpus tests passed. The production Next migration fixture passed 36 HTTP/SSR, metadata, sitemap, outage and image checks.
- Gateway configuration validation and 13 response/header/cache cases passed.
- Real disposable Postgres backup/restore passed. Directory mode 700, file mode 600, failed-dump rejection and atomic publication were verified separately on Linux.
- Dependency and offline production configuration gates passed 18 tests; the opt-in Linux backup gate also passed. Remaining advisory exceptions are narrow, source-guarded and expire on 2026-11-01.
- Workflow YAML and Bash parsing, six offline deployment scenarios and 14 proxy-network cases passed. Production backups are excluded from source synchronization deletion; effective credentials are checked before service restart.

Fresh production image builds on this workstation were blocked by an upstream HTTP 403 for a base-image layer. Fresh builds in GitHub CI resolved that verification limit: commits e6cba95 and 4293e65 passed the production build, nonroot/cache-write/image-size and gateway-bootstrap gates.

Internal credential maintenance passed seven unit tests and a real disposable
PostgreSQL/MinIO fixture: existing object, IAM user, administrator password and
web service preservation; old credential rejection; wrong configuration,
missing backup and missing administrator refusal; confirmed legacy absent-key
Compose defaults; database and storage failure
recovery. Five offline streaming/integrity/cleanup cases also passed. This
fixture verifies the maintenance path using cached images, while the fresh
application runtime is verified separately in CI.

On 2026-10-03 the raw dependency feed added HIGH advisory
GHSA-vfj7-8cjw-p6xm for braces 3.0.3, without a released upstream fix. The
bounded-depth changes from upstream open PR #72 at commit
d0d575e55e74a4e0218e5248fafb79efc3e54ebb are backported locally. The gate
continues to report one raw HIGH separately from five unused-feature Moderate
exceptions. It requires the exact patch digest, lock identity, both consumer
resolutions, installed version and seven source hashes, plus real malicious
string and direct-AST regressions. Missing or altered proof fails deployment.
The local remediation review expires on 2026-11-01; replace it with an official
fixed release after verification when available. Fifteen audit/remediation
tests, ten contract tests and thirteen authentication tests passed freshly.

The owner narrowed the remaining rollout on 2026-10-04 to application
security. Host RPC maintenance and provider configuration changes are deferred;
the temporary RPC workflow is removed so integration cannot trigger them.

Production-only service/configuration/backup checks and post-deploy
public/private response verification remain rollout gates; fixture success
does not assert a live deployment. Off-server encrypted database/media backup
retention and independently verified alternate SSH access remain operational
requirements before stronger host restrictions.

## Review of 2026-11-10

The eight unused-feature exceptions lapsed on 2026-11-01 and the gate stopped
every deployment from 2026-10-29, when three new advisories appeared. Each
exception was re-checked against the source by the gate's own guards (no
file-type use, no SSE, the single reviewed MinIO wrapper at SDK 8.0.7 with
only its reviewed operations, no stream-json or deepmerge import) and renewed
to 2026-12-10, the 31-day maximum the policy allows.

- GHSA-qr28-fpjm-wq7f (decode-uri-component, HIGH, quadratic fallback decoder)
  is not excepted. The fix exists only in 0.5.1, and every release from 0.4.0
  is ESM-only, which query-string 7 (through MinIO 8.0.7) cannot require. The
  0.5.1 decoder is backported into the installed 0.2.2 by
  `patches/decode-uri-component@0.2.2.patch`; over 4,034 fixed and generated
  inputs it returns exactly what 0.5.1 returns once 0.2.2's plus-is-space step
  is applied. `scripts/check-decoder-remediation.mjs` requires the patch
  digest, lock identity, the consumer's resolution, the installed file hash
  and a timed run of the published exploit input. The same backport closes the
  recursion of GHSA-vcc3-ghjq-m6fr. MinIO still calls only `stringify`, so the
  decoder was not reachable before either.
- GHSA-3g3m-2fjr-6pw4 (glob 10.5.0) and GHSA-g3hv-75wg-m249 (minimatch 9.0.9),
  both moderate, are excepted under the new `tooling-only-glob` guard: they
  arrive only through the Nest CLI and the typescript-eslint toolchain, which
  are absent from the production image, and application source imports
  neither. Their fixed lines are majors those tools do not accept.
- braces: npm's latest is still 3.0.3; the local backport was re-verified and
  its review renewed to 2026-12-10.

Still owed: the Nest 11 / Express 5 migration and a MinIO SDK that drops
query-string 7 and stream-json 1, which would retire most of these entries.

## Nest 11 / Express 5 migration (2026-11-11)

The API moved from Nest 10.4.22 to Nest 11.2.9 (Express 5, path-to-regexp 8,
@nestjs/schedule 6, @nestjs/throttler 6.7). The Nest CLI is gone: `build` is
`tsc -p tsconfig.build.json` after emptying `dist`, which is what `nest build`
did for this app (no assets, no path aliases, no webpack), and `start:dev`
runs the source through ts-node in watch mode.

What the upgrade retired from the dependency gate:

- file-type 20.4.1 (GHSA-5v7r-6r5c-r473, GHSA-j47w-4g3g-c36v): Nest 11.2.9
  ships file-type 21.3.4, past both fixes.
- @nestjs/core SSE serialization (GHSA-36xv-jgw5-4q75): fixed in 11.1.18.
- glob 10.5.0 (GHSA-3g3m-2fjr-6pw4): it came only with the Nest CLI.
- chokidar 3.6.0, the second braces consumer, also came with the CLI; the
  braces verifier now requires micromatch 4.0.8 as the single consumer. The
  braces advisory itself was withdrawn by GitHub on 2026-10-23; the backport
  stays.

Code changes Express 5 required: the global no-store middleware is registered
for `{*splat}` instead of `*`. Nothing else in the API uses a wildcard or an
optional route segment, mutates `req.query`, reads `req.body` outside a DTO,
or calls a removed response method; `res.redirect` already passes the status
first. Query strings are parsed with Express 5's default "simple" parser:
the web client never sends bracketed or nested keys, and repeated keys still
become arrays.

What remains, all outside the production request path or patched:

- decode-uri-component 0.2.2 under MinIO's query-string 7: the HIGH is closed
  by the verified backport; the older MODERATE stays excepted.
- stream-json 1.9.1 (three MODERATE advisories): MinIO loads it only for
  listenBucketNotification, which the application never calls. stream-json 3
  is ESM-only and MinIO requires `jsonl/Parser.js` at module load, so an
  override would risk the SDK failing to start for no reachable gain.
- deepmerge (Jest) and minimatch 9 (typescript-eslint 7): test and lint
  tooling only.

MinIO 8.0.7 is the newest SDK on npm, so there is nothing to upgrade to; the
remaining MinIO entries go away only with a new SDK release or a different
S3 client.
