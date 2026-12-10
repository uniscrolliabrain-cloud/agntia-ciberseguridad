#!/usr/bin/env bash
# Synthetic consumer, only pinned public parent sources, no customer execution.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
parent="$(cd "${1:?path to pinned agente checkout}" && pwd)"
expected="a3def598a81fa249099e3dd7b7308de00fd20ca3"
[[ "$(git -C "$parent" rev-parse HEAD)" == "$expected" ]] || { echo "Wrong parent SHA" >&2; exit 1; }
git -C "$parent" diff --quiet "$expected" -- packages/domain/src apps/server/src/engine/security-v2 vendor
git -C "$parent" diff --cached --quiet "$expected" -- packages/domain/src apps/server/src/engine/security-v2 vendor
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
node --test "$root/integration/capability-export-c8/candidate.test.mjs"
status=0
for version in 0.1.0-alpha.2 0.1.0-alpha.3; do
  consumer="$scratch/$version"
  mkdir -p "$consumer/domain" "$consumer/security-v2"
  for f in capability-package.ts capability.ts actions.ts taxonomy.ts; do
    git -C "$parent" show "$expected:packages/domain/src/$f" > "$consumer/domain/$f"
  done
  for f in sdk-adapter.ts contracts.ts; do
    git -C "$parent" show "$expected:apps/server/src/engine/security-v2/$f" > "$consumer/security-v2/$f"
  done
  cp "$root/integration/capability-export-c8/"{candidate.mjs,consumer.test.mjs} "$consumer/"
  printf '{"name":"cyber-c8-synthetic-consumer","version":"0.0.0","private":true,"type":"module"}\n' > "$consumer/package.json"
  if [[ "$version" == 0.1.0-alpha.2 ]]; then
    artifact="$consumer/agntia-ciberseguridad-$version.tgz"
    git -C "$parent" show "$expected:vendor/agntia-ciberseguridad-$version.tgz" > "$artifact"
  else
    artifact="$root/typescript/.pack/agntia-ciberseguridad-$version.tgz"
    test -f "$artifact"
  fi
  sha256sum "$artifact"
  # Zod resolution pinned to the original parent pnpm lock (4.6.5).
  npm --prefix "$consumer" install --ignore-scripts --no-audit --no-fund --save-exact zod@4.6.5 "$artifact"
  node --input-type=module -e 'import fs from "node:fs"; const p=JSON.parse(fs.readFileSync(process.argv[1],"utf8")); if(p.version!==process.argv[2]) process.exit(1); console.log("SDK_VERSION="+p.version)' "$consumer/node_modules/@agntia/ciberseguridad/package.json" "$version"
  CYBER_C8_SDK_VERSION="$version" node --experimental-transform-types --test "$consumer/consumer.test.mjs" || status=1
done
exit "$status"
