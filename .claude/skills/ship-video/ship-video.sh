#!/usr/bin/env bash
set -euo pipefail

if [ $# -ne 2 ] || [ -z "$2" ]; then
  echo 'usage: ship-video.sh <video.mp4> "<the approved line>"' >&2
  exit 2
fi

VIDEO="$1"
TEXT="$2"
API="${SHIP_VIDEO_API:-https://chama-table-relay.vercel.app/api/ship-video}"
REPO=$(basename "$(git -C "$(dirname "${BASH_SOURCE[0]}")" remote get-url origin)" .git)

[ -f "$VIDEO" ] || { echo "missing video file: $VIDEO" >&2; exit 1; }

ask_relay() {
  local step="$1" answer
  answer=$(curl -sS -X POST "$API" -H "Content-Type: application/json" --data-binary @-)
  if [ "$(jq -r .ok <<<"$answer")" != true ]; then
    echo "$step failed: $(jq -r .error <<<"$answer")" >&2
    return 1
  fi
  printf '%s' "$answer"
}

LENGTH=$(wc -c <"$VIDEO" | tr -d ' ')

STARTED=$(jq -nc --arg r "$REPO" --arg n "$(basename "$VIDEO")" --argjson l "$LENGTH" \
  '{action:"start",repo:$r,filename:$n,length:$l}' | ask_relay start)

curl -sS -f -X POST "$(jq -r .upload_url <<<"$STARTED")" \
  -H "Content-Type: application/octet-stream" \
  --data-binary @"$VIDEO" >/dev/null

SHARED=$(jq -c --arg r "$REPO" --arg x "$TEXT" '{action:"complete",repo:$r,file_id,ticket,text:$x}' <<<"$STARTED" | ask_relay complete)
jq -c '{ok,product,channel,file_id,permalink}' <<<"$SHARED"
