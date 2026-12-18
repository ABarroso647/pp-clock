#!/usr/bin/env bash
# Choose which apps are in the clock rotation.
# usage: scripts/apps.sh only-pingpong | all | status
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] && . ./.env
: "${AWTRIX_HOST:?set AWTRIX_HOST in .env (clock IP or clock hostname.local)}"
base="http://$AWTRIX_HOST/api/v1"
auth=()
[ -n "${AWTRIX_AUTH:-}" ] && auth=(-u "$AWTRIX_AUTH")

case "${1:-status}" in
  only-pingpong)
    curl -fsS "${auth[@]}" -X PUT "$base/apps/order" -H 'Content-Type: application/json' \
      -d '{"order":["pingpong"],"disabled":["Time","Date","Temperature","Humidity","Battery"]}' >/dev/null
    echo "only pingpong shows now"
    ;;
  all|clock)
    curl -fsS "${auth[@]}" -X PUT "$base/apps/order" -H 'Content-Type: application/json' \
      -d '{"order":["Time","Date","Temperature","Humidity","Battery","pingpong"],"disabled":[]}' >/dev/null
    echo "clock + pingpong rotation restored"
    ;;
  status)
    curl -fsS "${auth[@]}" "$base/apps" | jq -c '.[] | {name,enabled,inLoop,slot,error}'
    curl -fsS "${auth[@]}" "$base/device" | jq -c '{currentApp,fps,batteryPercent,freeHeapBytes}'
    ;;
  *)
    echo "usage: $0 only-pingpong | all | status" >&2
    exit 2
    ;;
esac
