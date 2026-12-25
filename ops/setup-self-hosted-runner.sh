#!/usr/bin/env bash
set -euo pipefail

# Official GitHub Actions self-hosted runner setup for Mrostami97/konkur
# Usage (as root / sudo on your Linux VPS):
#   RUNNER_TOKEN="PASTE_TOKEN_FROM_GITHUB" bash ops/setup-self-hosted-runner.sh

REPO_URL="${REPO_URL:-https://github.com/Mrostami97/konkur}"
RUNNER_USER="${RUNNER_USER:-ghrunner}"
RUNNER_DIR="${RUNNER_DIR:-/opt/actions-runner}"
RUNNER_NAME="${RUNNER_NAME:-vps-konkur}"
RUNNER_VERSION="2.339.1"
RUNNER_TAR="actions-runner-linux-x64-${RUNNER_VERSION}.tar.gz"
RUNNER_URL="https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/${RUNNER_TAR}"
RUNNER_SHA256="54f810059f43463d2caf9d57fec2fc04fab8f57fd207c6d77be57ff7f07ba11f"

if [ "$(id -u)" -ne 0 ]; then
  echo "ERROR: please run this script as root (e.g. sudo RUNNER_TOKEN=... bash $0)." >&2
  exit 1
fi

if [ -z "${RUNNER_TOKEN:-}" ]; then
  echo "ERROR: set RUNNER_TOKEN from ${REPO_URL}/settings/actions/runners/new" >&2
  exit 1
fi

echo "== 1. Checking host resources =="
free -h || true
df -h / || true

# Ensure at least 4 GiB swap if RAM < 6 GiB so CI builds never OOM live Postgres/Next.js.
MEM_MB="$(awk '/MemTotal:/ { printf "%d", $2/1024 }' /proc/meminfo 2>/dev/null || echo 0)"
SWAP_MB="$(awk '/SwapTotal:/ { printf "%d", $2/1024 }' /proc/meminfo 2>/dev/null || echo 0)"
if [ "$MEM_MB" -gt 0 ] && [ "$MEM_MB" -lt 6000 ] && [ "$SWAP_MB" -lt 2048 ] && [ ! -f /swapfile-ci ]; then
  AVAIL_MB="$(df -Pm / | awk 'NR==2 { print $4 }')"
  if [ "${AVAIL_MB:-0}" -ge 8192 ]; then
    echo "== Adding 4 GiB swapfile (/swapfile-ci) to protect live services during CI builds =="
    fallocate -l 4G /swapfile-ci || dd if=/dev/zero of=/swapfile-ci bs=1M count=4096 status=none
    chmod 600 /swapfile-ci
    mkswap /swapfile-ci
    swapon /swapfile-ci
    grep -q '/swapfile-ci' /etc/fstab || echo '/swapfile-ci none swap sw 0 0' >> /etc/fstab
  else
    echo "WARNING: less than 8 GiB free disk; skipping automatic swap creation." >&2
  fi
fi

echo "== 2. Ensuring prerequisites (curl, git, tar, rsync, openssl, ssh, docker) =="
if command -v apt-get >/dev/null 2>&1; then
  apt-get update -qq
  apt-get install -y -qq curl git tar rsync openssl openssh-client ca-certificates jq
elif command -v dnf >/dev/null 2>&1; then
  dnf -y install curl git tar rsync openssl openssh-clients ca-certificates jq libicu
elif command -v yum >/dev/null 2>&1; then
  yum -y install curl git tar rsync openssl openssh-clients ca-certificates jq libicu
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "ERROR: Docker is not installed on this host." >&2
  exit 1
fi

echo "== 3. Creating dedicated non-root user (${RUNNER_USER}) with Docker access =="
if ! id -u "$RUNNER_USER" >/dev/null 2>&1; then
  useradd -m -s /bin/bash "$RUNNER_USER"
fi
groupadd -f docker
usermod -aG docker "$RUNNER_USER"

echo "== 4. Downloading & verifying GitHub Actions Runner v${RUNNER_VERSION} =="
mkdir -p "$RUNNER_DIR"
cd "$RUNNER_DIR"
if [ -x ./svc.sh ]; then
  ./svc.sh stop >/dev/null 2>&1 || true
  ./svc.sh uninstall >/dev/null 2>&1 || true
fi

curl -fsSL -o "/tmp/${RUNNER_TAR}" "$RUNNER_URL"
echo "${RUNNER_SHA256}  /tmp/${RUNNER_TAR}" | sha256sum -c -
tar xzf "/tmp/${RUNNER_TAR}" -C "$RUNNER_DIR"
rm -f "/tmp/${RUNNER_TAR}"

if [ -x "$RUNNER_DIR/bin/installdependencies.sh" ]; then
  "$RUNNER_DIR/bin/installdependencies.sh" || true
fi
chown -R "${RUNNER_USER}:${RUNNER_USER}" "$RUNNER_DIR"

echo "== 5. Registering runner against ${REPO_URL} =="
su - "$RUNNER_USER" -c "cd '${RUNNER_DIR}' && ./config.sh --url '${REPO_URL}' --token '${RUNNER_TOKEN}' --name '${RUNNER_NAME}' --labels 'self-hosted,linux,x64,vps' --unattended --replace"

echo "== 6. Installing & starting systemd service =="
cd "$RUNNER_DIR"
./svc.sh install "$RUNNER_USER"
./svc.sh start
./svc.sh status
echo "SELF_HOSTED_RUNNER_READY"
