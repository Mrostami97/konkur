import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmdirSync, unlinkSync } from "node:fs";
import { createServer as createHttpServer } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { checkGateway } from "../../ops/check-deploy-gateway.mjs";

test("gateway probe validates API status, TLS trust, redirects and timeouts on loopback", async t => {
  const directory = mkdtempSync(join(tmpdir(), "konkur-gateway-test-"));
  const keyPath = join(directory, "key.pem");
  const certPath = join(directory, "cert.pem");
  t.after(() => {
    for (const path of [keyPath, certPath]) {
      try { unlinkSync(path); } catch (error) { if (error.code !== "ENOENT") throw error; }
    }
    rmdirSync(directory);
  });
  const domain = "deploy-gateway.test";
  const certificate = spawnSync("openssl", [
    "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1",
    "-noenc", "-days", "1", "-keyout", keyPath, "-out", certPath,
    "-subj", `/CN=${domain}`, "-addext", `subjectAltName=DNS:${domain}`,
  ], { encoding: "utf8", timeout: 10_000 });
  assert.equal(certificate.error, undefined, certificate.error?.message);
  assert.equal(certificate.status, 0, certificate.stderr);
  const cert = readFileSync(certPath);

  const observed = [];
  let pageRendered = false;
  let healthBody = '{"status":"ok"}';
  let healthHttpStatus = 200;
  const https = createHttpsServer({ key: readFileSync(keyPath), cert }, (request, response) => {
    observed.push({ path: request.url, host: request.headers.host, sni: request.socket.servername });
    if (request.url === "/api/healthz") {
      response.writeHead(healthHttpStatus).end(healthBody);
    } else if (request.url === "/courses") {
      response.write("page");
      setTimeout(() => {
        pageRendered = true;
        response.end("complete");
      }, 25);
    } else if (request.url === "/unavailable") {
      response.writeHead(502).end();
    } else if (request.url === "/slow-body") {
      response.write("partial page");
    } else if (request.url !== "/slow") {
      response.end("page");
    }
  });
  let redirectLocation = `https://${domain}/sample`;
  let redirectStatus = 308;
  const http = createHttpServer((request, response) => {
    observed.push({ path: request.url, host: request.headers.host });
    response.writeHead(redirectStatus, { location: redirectLocation }).end();
  });
  for (const server of [https, http]) {
    t.after(() => { server.close(); server.closeAllConnections(); });
    await once(server.listen(0, "127.0.0.1"), "listening");
  }
  const httpsOptions = { port: https.address().port };
  const httpOptions = { port: http.address().port };

  await checkGateway("api", domain, "/", httpsOptions);
  assert.deepEqual(observed.at(-1), { path: "/api/healthz", host: domain, sni: domain });
  healthBody = '{"status":"fail","dependency":{"status":"ok"}}';
  await assert.rejects(checkGateway("api", domain, "/", httpsOptions), /does not report status ok/);
  healthBody = '{"status":"ok"}';
  healthHttpStatus = 503;
  await assert.rejects(checkGateway("api", domain, "/", httpsOptions), /expected HTTP 200/i);

  await checkGateway("web", domain, "/courses", httpsOptions);
  assert.deepEqual(observed.at(-1), { path: "/courses", host: domain, sni: domain });
  assert.ok(pageRendered, "cache warming waits for the complete streamed page");
  await assert.rejects(checkGateway("web", domain, "/unavailable", httpsOptions), /received 502/);
  await assert.rejects(checkGateway("web", domain, "/slow", { ...httpsOptions, timeout: 100 }), { code: "ABORT_ERR" });
  await assert.rejects(checkGateway("web", domain, "/slow-body", { ...httpsOptions, timeout: 100 }), /abort|premature/i);
  await assert.rejects(checkGateway("tls", domain, "/", httpsOptions), { code: "DEPTH_ZERO_SELF_SIGNED_CERT" });
  await checkGateway("tls", domain, "/", { ...httpsOptions, ca: cert });
  await assert.rejects(checkGateway("tls", "other.test", "/", { ...httpsOptions, ca: cert }), { code: "ERR_TLS_CERT_ALTNAME_INVALID" });

  await checkGateway("redirect", domain, "/sample", httpOptions);
  assert.deepEqual(observed.at(-1), { path: "/sample", host: domain });
  redirectLocation += "-wrong";
  await assert.rejects(checkGateway("redirect", domain, "/sample", httpOptions), /canonical HTTPS URL/);
  redirectStatus = 302;
  await assert.rejects(checkGateway("redirect", domain, "/sample", httpOptions), /expected HTTP 308/i);
});

test("remote deployment preserves its script stdin and proves the running release", {
  skip: process.env.DEPLOYMENT_SECURITY_DOCKER_TEST !== "1" ? "set DEPLOYMENT_SECURITY_DOCKER_TEST=1 for the isolated cached Linux fixture" : false,
}, () => {
  const resolver = createRequire(import.meta.url);
  const dependencyRequire = createRequire(resolver.resolve("../../apps/api/node_modules/eslint/package.json"));
  const yaml = dependencyRequire("js-yaml");
  const workflow = yaml.load(readFileSync(new URL("../../.github/workflows/ci.yml", import.meta.url), "utf8"));
  const steps = workflow.jobs["build-test-deploy"].steps;
  const deploy = steps.find(step => step.name === "Deploy to server, then wait for /healthz").run;
  const extract = marker => {
    const needle = "<<'" + marker + "'\n";
    const start = deploy.indexOf(needle);
    assert.ok(start >= 0, marker);
    const body = start + needle.length;
    const end = deploy.indexOf("\n" + marker + "\n", body);
    assert.ok(end > body, marker);
    return deploy.slice(body, end);
  };
  const start = deploy.indexOf("run_remote() {");
  const end = deploy.indexOf("\n}", start);
  assert.ok(start >= 0 && end > start, "actual remote transport function");
  const remote = deploy.slice(start, end + 2);
  const caller = deploy.slice(deploy.indexOf("deploy_status=0"));
  const encoded = value => Buffer.from(value).toString("base64");
  const fixture = String.raw`set -euo pipefail
umask 077
export FIXTURE_ROOT=/tmp/deployment-security-fixture
mkdir -p "$FIXTURE_ROOT/bin"
trap 'echo "Isolated deployment fixture failed at line $LINENO" >&2; if [ -f "$FIXTURE_ROOT/diagnostic.txt" ]; then cat "$FIXTURE_ROOT/diagnostic.txt" >&2; fi' ERR
printf '%s' '${encoded(extract("PRELUDE") + "\n")}' | base64 -d > /tmp/prelude.sh
printf '%s' '${encoded(extract("UP") + "\n")}' | base64 -d > /tmp/up.sh
printf '%s' '${encoded(extract("PULL_IMAGES") + "\n")}' | base64 -d > /tmp/pull-images.sh
printf '%s' '${encoded(remote + "\n" + caller)}' | base64 -d > "$FIXTURE_ROOT/deploy.sh"
cat > "$FIXTURE_ROOT/bin/ssh-fixture" <<'SSH'
#!/usr/bin/env bash
set -euo pipefail
test "$#" = 2
test "$1" = fixture-host
shift
if [ "$OMIT_COMPLETION" = 1 ]; then cat >/dev/null; exit 0; fi
exec bash -c "$1"
SSH
cat > "$FIXTURE_ROOT/bin/sudo" <<'SUDO'
#!/usr/bin/env bash
set -euo pipefail
export MOCK_VIA_SUDO=1
exec "$@"
SUDO
cat > "$FIXTURE_ROOT/bin/id" <<'ID'
#!/usr/bin/env bash
set -euo pipefail
if [ "$*" = '-u' ]; then [ "$EXPECT_SUDO" = 0 ] && printf 0 || printf 1001; else exec /usr/bin/id "$@"; fi
ID
cat > "$FIXTURE_ROOT/bin/docker" <<'DOCKER'
#!/usr/bin/env bash
set -euo pipefail
consume_stdin() {
  cat > "$FIXTURE_ROOT/child-stdin"
  test ! -s "$FIXTURE_ROOT/child-stdin"
}
if [ "$1" = --config ]; then
  test -d "$2"
  test "$MOCK_VIA_SUDO" = "$EXPECT_SUDO"
  case "$3" in
    login)
      test "$*" = "--config $2 login ghcr.io -u fixture-user --password-stdin"
      test "$(cat)" = fixture-token
      printf '%s\n' "$2" > "$FIXTURE_ROOT/registry-dir"
      echo login >> "$FIXTURE_LOG"
      ;;
    logout)
      test "$*" = "--config $2 logout ghcr.io"
      echo logout >> "$FIXTURE_LOG"
      ;;
    pull)
      consume_stdin
      case "$4" in
        "$API_IMAGE") service=api; failures="$API_PULL_FAILURES" ;;
        "$WEB_IMAGE") service=web; failures="$WEB_PULL_FAILURES" ;;
        *) exit 24 ;;
      esac
      printf 'pull-%s\n' "$service" >> "$FIXTURE_LOG"
      count="$(grep -c "^pull-$service$" "$FIXTURE_LOG")"
      test "$count" -gt "$failures"
      ;;
    *) exit 24 ;;
  esac
  exit
fi
case "$*" in
  info) if [ "$EXPECT_SUDO" = 1 ] && [ "$MOCK_VIA_SUDO" = 0 ]; then exit 1; fi; exit 0 ;;
  'compose run --rm --no-deps --entrypoint node api scripts/check-production-config.mjs --require-credentials')
    consume_stdin; echo credentials >> "$FIXTURE_LOG"; test "$CREDENTIAL_FAIL" = 0; exit ;;
  'compose ps --status running --quiet postgres')
    echo postgres-status >> "$FIXTURE_LOG"; [ "$DB_RUNNING" = 0 ] || echo synthetic-postgres; exit 0 ;;
  'compose up -d --no-build') echo up >> "$FIXTURE_LOG"; exit 0 ;;
  'compose ps --status running --quiet api') printf '%s\n' "$API_CID"; exit 0 ;;
  'compose ps --status running --quiet web') printf '%s\n' "$WEB_CID"; exit 0 ;;
  'compose exec -T api id -u')
    consume_stdin; echo api-user >> "$FIXTURE_LOG"; [ "$ROOT_API" = 0 ] && printf 1000 || printf 0; exit 0 ;;
  'compose exec -T web id -u')
    consume_stdin; echo web-user >> "$FIXTURE_LOG"; [ "$ROOT_WEB" = 0 ] && printf 1000 || printf 0; exit 0 ;;
  'compose exec -T nginx sh -ec '*)
    consume_stdin; echo nginx-reload >> "$FIXTURE_LOG"; test "$NGINX_FAIL" = 0; exit ;;
  'image prune '*|'builder prune '*) exit 0 ;;
  "image inspect $API_IMAGE") echo inspect-api >> "$FIXTURE_LOG"; exit 0 ;;
  "image inspect $WEB_IMAGE") echo inspect-web >> "$FIXTURE_LOG"; exit 0 ;;
  "tag $API_IMAGE konkurcom-360-api:latest") echo tag-api >> "$FIXTURE_LOG"; exit 0 ;;
  "tag $WEB_IMAGE konkurcom-360-web:latest") echo tag-web >> "$FIXTURE_LOG"; exit 0 ;;
esac
if [ "$1" = image ] && [ "$2" = inspect ] && [ "$3" = --format ] && [ "$4" = '{{.Id}}' ]; then
  case "$5" in
    "$API_IMAGE") printf '%s\n' "$API_ID" ;;
    "$WEB_IMAGE") printf '%s\n' "$WEB_ID" ;;
    *) exit 21 ;;
  esac
  exit 0
fi
if [ "$1" = inspect ] && [ "$2" = --format ] && [ "$3" = '{{.Image}}' ]; then
  case "$4" in
    "$API_CID") [ "$OLD_API" = 0 ] && printf '%s\n' "$API_ID" || printf '%s\n' "$OLD_ID" ;;
    "$WEB_CID") [ "$OLD_WEB" = 0 ] && printf '%s\n' "$WEB_ID" || printf '%s\n' "$OLD_ID" ;;
    *) exit 22 ;;
  esac
  exit 0
fi
if [ "$1" = run ]; then
  test "$#" = 12
  test "$2 $3 $4 $5 $6 $7" = '--rm --pull=never --network host --entrypoint node'
  test "$8 $9" = "$WEB_IMAGE ops/check-deploy-gateway.mjs"
  shift 9
  test "$2" = "$DEPLOY_WEB_DOMAIN"
  consume_stdin
  case "$1:$3" in
    api:/) echo api-health >> "$FIXTURE_LOG" ;;
    web:/) echo web-health >> "$FIXTURE_LOG" ;;
    web:/courses|web:/exams|web:/lesson-notes|web:/free-videos) echo warm >> "$FIXTURE_LOG" ;;
    tls:/) echo trusted-tls >> "$FIXTURE_LOG" ;;
    redirect:/phase18-probe) echo redirect >> "$FIXTURE_LOG"; test "$REDIRECT_FAIL" = 0 ;;
    *) exit 24 ;;
  esac
  exit 0
fi
printf 'unexpected synthetic Docker command: %s\n' "$*" >&2
exit 23
DOCKER
chmod +x "$FIXTURE_ROOT/bin/"*
export PATH="$FIXTURE_ROOT/bin:$PATH"
export SSH="$FIXTURE_ROOT/bin/ssh-fixture" REMOTE=fixture-host
export GITHUB_SHA=1111111111111111111111111111111111111111
export API_IMAGE="ghcr.io/fixture/site-api:$GITHUB_SHA" WEB_IMAGE="ghcr.io/fixture/site-web:$GITHUB_SHA"
export API_ID=sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
export WEB_ID=sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
export OLD_ID=sha256:cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc
export API_CID=dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd
export WEB_CID=eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
export DEPLOY_WEB_DOMAIN=kunkurcomputer.ir DEPLOY_API_DOMAIN=api.kunkurcomputer.ir
case_count=0
for scenario in existing first credentials-fail backup-fail sudo proxy old-api old-web root-api root-web nginx-fail redirect-fail missing-completion; do
  case_count=$((case_count + 1))
  export DEPLOY_PATH="$FIXTURE_ROOT/$scenario" FIXTURE_LOG="$FIXTURE_ROOT/$scenario/order.log"
  mkdir -p "$DEPLOY_PATH/ops"
  : > "$FIXTURE_LOG"
  printf 'TRUSTED_PROXY_CIDRS=198.51.100.0/24\n' > "$DEPLOY_PATH/.env"
  cat > "$DEPLOY_PATH/ops/backup.sh" <<'BACKUP'
#!/usr/bin/env bash
set -euo pipefail
test "$DOCKER_BIN" = docker
test "$DOCKER_USE_SUDO" = "$EXPECT_SUDO"
cat > "$FIXTURE_ROOT/backup-stdin"
test ! -s "$FIXTURE_ROOT/backup-stdin"
echo backup >> "$FIXTURE_LOG"
test "$BACKUP_FAIL" = 0
BACKUP
  export DOCKER=docker EXPECT_SUDO=0 DB_RUNNING=1 CREDENTIAL_FAIL=0 BACKUP_FAIL=0 DEPLOY_TRUSTED_PROXY_CIDRS=''
  export MOCK_VIA_SUDO=0
  export OLD_API=0 OLD_WEB=0 ROOT_API=0 ROOT_WEB=0 NGINX_FAIL=0 REDIRECT_FAIL=0 OMIT_COMPLETION=0
  case "$scenario" in
    first) DB_RUNNING=0 ;;
    credentials-fail) CREDENTIAL_FAIL=1 ;;
    backup-fail) BACKUP_FAIL=1 ;;
    sudo) DOCKER='sudo docker'; EXPECT_SUDO=1 ;;
    proxy) DEPLOY_TRUSTED_PROXY_CIDRS='203.0.113.0/24,2001:db8::/32' ;;
    old-api) OLD_API=1 ;;
    old-web) OLD_WEB=1 ;;
    root-api) ROOT_API=1 ;;
    root-web) ROOT_WEB=1 ;;
    nginx-fail) NGINX_FAIL=1 ;;
    redirect-fail) REDIRECT_FAIL=1 ;;
    missing-completion) OMIT_COMPLETION=1 ;;
  esac
  if bash "$FIXTURE_ROOT/deploy.sh" > "$DEPLOY_PATH/result" 2>&1; then status=0; else status=$?; fi
  cp "$DEPLOY_PATH/result" "$FIXTURE_ROOT/diagnostic.txt"
  case "$scenario" in
    existing|first|sudo|proxy)
      test "$status" = 0
      grep -Fxq "Deployment complete for release $GITHUB_SHA." "$DEPLOY_PATH/result"
      grep -q '^up$' "$FIXTURE_LOG"
      grep -q '^nginx-reload$' "$FIXTURE_LOG"
      test "$(tail -n 9 "$FIXTURE_LOG" | paste -sd,)" = api-health,web-health,web-health,warm,warm,warm,warm,trusted-tls,redirect
      ;;
    *) test "$status" -ne 0; ! grep -Fxq "Deployment complete for release $GITHUB_SHA." "$DEPLOY_PATH/result" ;;
  esac
  case "$scenario" in
    credentials-fail) test "$(paste -sd, "$FIXTURE_LOG")" = credentials ;;
    backup-fail) test "$(paste -sd, "$FIXTURE_LOG")" = credentials,postgres-status,backup ;;
    first) ! grep -q '^backup$' "$FIXTURE_LOG" ;;
    missing-completion) test ! -s "$FIXTURE_LOG" ;;
  esac
  case "$scenario" in
    old-api|old-web|root-api|root-web|nginx-fail) ! grep -q '^api-health$' "$FIXTURE_LOG" ;;
  esac
  if [ "$scenario" = proxy ]; then
    grep -Fxq 'TRUSTED_PROXY_CIDRS=203.0.113.0/24,2001:db8::/32' "$DEPLOY_PATH/.env"
  elif [ "$scenario" != missing-completion ]; then
    grep -Fxq 'TRUSTED_PROXY_CIDRS=198.51.100.0/24' "$DEPLOY_PATH/.env"
  fi
  if [ "$scenario" != missing-completion ]; then test "$(stat -c '%a' "$DEPLOY_PATH/.env")" = 600; fi
  test "$(find /tmp -maxdepth 1 -type f -name 'konkur-deploy-*' | wc -l)" = 0
done
printf 'PASS %s isolated deployment transport, release, uid, gateway and completion scenarios\n' "$case_count"

cat > "$FIXTURE_ROOT/bin/timeout" <<'TIMEOUT'
#!/usr/bin/env bash
set -euo pipefail
test "$1 $2" = '--kill-after=30s 45m'
shift 2
exec "$@"
TIMEOUT
cat > "$FIXTURE_ROOT/bin/sleep" <<'SLEEP'
#!/usr/bin/env bash
set -euo pipefail
case "$1" in 10|20) ;; *) exit 25 ;; esac
printf 'backoff-%s\n' "$1" >> "$FIXTURE_LOG"
SLEEP
chmod +x "$FIXTURE_ROOT/bin/timeout" "$FIXTURE_ROOT/bin/sleep"
export GHCR_USER=fixture-user GH_TOKEN=fixture-token
for scenario in pull-first pull-retry pull-sudo pull-exhausted; do
  export DEPLOY_PATH="$FIXTURE_ROOT/$scenario" FIXTURE_LOG="$FIXTURE_ROOT/$scenario/order.log"
  mkdir -p "$DEPLOY_PATH"
  : > "$FIXTURE_LOG"
  export DOCKER=docker SUDO='' EXPECT_SUDO=0 API_PULL_FAILURES=0 WEB_PULL_FAILURES=0 MOCK_VIA_SUDO=0
  case "$scenario" in
    pull-retry) API_PULL_FAILURES=1; WEB_PULL_FAILURES=2 ;;
    pull-sudo) DOCKER='sudo docker'; SUDO=sudo; EXPECT_SUDO=1 ;;
    pull-exhausted) WEB_PULL_FAILURES=3 ;;
  esac
  if bash -euo pipefail /tmp/pull-images.sh < /dev/null > "$DEPLOY_PATH/result" 2>&1; then status=0; else status=$?; fi
  cp "$DEPLOY_PATH/result" "$FIXTURE_ROOT/diagnostic.txt"
  test ! -e "$(cat "$FIXTURE_ROOT/registry-dir")"
  case "$scenario" in
    pull-first|pull-sudo)
      test "$status" = 0
      test "$(paste -sd, "$FIXTURE_LOG")" = login,pull-api,pull-web,inspect-api,inspect-web,tag-api,tag-web,logout
      ;;
    pull-retry)
      test "$status" = 0
      test "$(paste -sd, "$FIXTURE_LOG")" = login,pull-api,backoff-10,pull-api,pull-web,backoff-10,pull-web,backoff-20,pull-web,inspect-api,inspect-web,tag-api,tag-web,logout
      ;;
    pull-exhausted)
      test "$status" -ne 0
      test "$(paste -sd, "$FIXTURE_LOG")" = login,pull-api,pull-web,backoff-10,pull-web,backoff-20,pull-web,logout
      grep -Fxq "ERROR: could not pull $WEB_IMAGE after 3 attempts." "$DEPLOY_PATH/result"
      ;;
  esac
done
printf 'PASS 4 isolated image pull, retry and credential cleanup scenarios\n'
`;
  let syntax = "set -euo pipefail\n";
  for (const [index, step] of steps.filter(step => typeof step.run === "string").entries()) {
    syntax += "printf '%s' '" + encoded(step.run) + "' | base64 -d > /tmp/deployment-syntax-" + index + ".sh\nbash -n /tmp/deployment-syntax-" + index + ".sh\n";
  }
  const result = spawnSync("docker", ["run", "--rm", "--pull=never", "--network=none", "--interactive", "--entrypoint", "bash", "postgres:16", "-s"], {
    input: syntax + fixture, encoding: "utf8", timeout: 30_000, maxBuffer: 512 * 1024,
  });
  assert.equal(result.error, undefined, result.error?.message);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /PASS 13 isolated deployment/);
  assert.match(result.stdout, /PASS 4 isolated image pull/);
  console.info(result.stdout.trim());
});
