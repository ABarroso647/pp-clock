#!/usr/bin/env bash
# Install a Berry app on the clock, fail on a compile error, pin it, print the panel.
# usage: scripts/deploy.sh apps/<name>.ax
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] && . ./.env
: "${AWTRIX_HOST:?set AWTRIX_HOST in .env (IP or awtrixng-xxxxxx.local)}"
file=${1:?usage: scripts/deploy.sh apps/<name>.ax}
name=$(basename "$file" .ax)
base="http://$AWTRIX_HOST/api/v1"
auth=()
[ -n "${AWTRIX_AUTH:-}" ] && auth=(-u "$AWTRIX_AUTH")

# A script that does not compile still installs (200); the compiler message is in .error.
resp=$(curl -fsS "${auth[@]}" -X PUT "$base/apps/script/$name" -H 'Content-Type: text/plain' --data-binary @"$file")
err=$(jq -c '.error' <<<"$resp")
if [ "$err" != null ]; then
  echo "install failed for $name: $err" >&2
  exit 1
fi
echo "installed $name"

curl -fsS "${auth[@]}" -X PUT "$base/apps/active" -H 'Content-Type: application/json' \
  -d "{\"name\":\"$name\",\"fast\":true}" >/dev/null
sleep "${SETTLE:-3}"
# Pixels are row-major 0xRRGGBB; lit = #, off = .
curl -fsS "${auth[@]}" "$base/display/screen" |
  jq -r '.width as $w | .pixels | [range(0; length; $w) as $i | .[$i:$i+$w] | map(if . == 0 then "." else "#" end) | join("")] | .[]'
