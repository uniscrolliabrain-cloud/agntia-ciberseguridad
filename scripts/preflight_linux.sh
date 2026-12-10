#!/usr/bin/env bash
# Read-only diagnostic. No provisioning, no production approval, no credentials.
set -eu
workspace="${1:-/workspace}"
if [[ "$(uname -s)" != Linux ]]; then
  echo 'platform=NOT_LINUX'
  exit 2
fi
printf 'architecture=%s\n' "$(uname -m)"
printf 'uid=%s\n' "$(id -u)"
printf 'logical_cpus=%s\n' "$(nproc)"
awk '/^MemTotal:/{print "host_memory_total_kib=" $2} /^MemAvailable:/{print "host_memory_available_kib=" $2}' /proc/meminfo
for name in memory.max cpu.max pids.max; do
  if [[ -r "/sys/fs/cgroup/$name" ]]; then
    printf 'visible_cgroup_%s=%s\n' "$name" "$(cat "/sys/fs/cgroup/$name")"
  else
    printf 'visible_cgroup_%s=UNKNOWN\n' "$name"
  fi
done
space() {
  if [[ -d "$2" ]]; then
    df -Pk -- "$2" | awk -v label="$1" 'NR==2 {print label "_available_kib=" $4}'
  else
    printf '%s_available_kib=UNKNOWN\n' "$1"
  fi
}
space root /
space workspace "$workspace"
for tool in python3 node git; do
  if command -v "$tool" >/dev/null 2>&1; then
    printf '%s_version=%s\n' "$tool" "$("$tool" --version 2>/dev/null || echo UNKNOWN)"
  else
    printf '%s_version=MISSING\n' "$tool"
  fi
done
if ! command -v docker >/dev/null 2>&1; then
  echo 'docker_local=MISSING_CLIENT'
elif [[ ! -S /var/run/docker.sock ]]; then
  echo 'docker_local=SOCKET_UNAVAILABLE'
elif ! command -v timeout >/dev/null 2>&1; then
  echo 'docker_local=NOT_PROBED_NO_TIMEOUT'
elif env -i PATH=/usr/local/bin:/usr/bin:/bin HOME=/nonexistent timeout 8s docker --host unix:///var/run/docker.sock info --format '{{.ServerVersion}}' >/dev/null 2>&1; then
  echo 'docker_local=REACHABLE'
else
  echo 'docker_local=NOT_VERIFIED'
fi
echo 'isolation_and_production=NOT_VERIFIED'
