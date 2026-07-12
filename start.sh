#!/usr/bin/env bash
# Provenance — bring up the full local stack.
#   ./start.sh          start everything (chain + sidecar + web)
#   ./start.sh stop     stop chain containers
# Prereqs: Docker, Node 22+, Compact compiler, GROQ_API_KEY in ./.env
set -euo pipefail
cd "$(dirname "$0")"

if [[ "${1:-}" == "stop" ]]; then
  docker compose -f midnight.yaml down
  echo "chain stopped. (kill the sidecar/web terminals with Ctrl+C)"
  exit 0
fi

echo "▶ 1/4  Starting local Midnight chain (node :9944, indexer :8088, proof server :6300)…"
docker compose -f midnight.yaml up -d
until [ "$(docker inspect -f '{{.State.Health.Status}}' midnight-indexer 2>/dev/null)" = "healthy" ]; do sleep 2; done
echo "   chain healthy."

echo "▶ 2/4  Funding the dev wallet (genesis → accounts.json)…"
( cd midnight-local-dev && npm start -- --fund-config ./accounts.json >/dev/null 2>&1 || true )
echo "   funded (or already funded)."

echo "▶ 3/4  Starting chain sidecar on :8787 (warm wallet)…"
( cd contract && npm run server ) &
SIDECAR_PID=$!
until curl -sf http://localhost:8787/health >/dev/null 2>&1; do sleep 2; done
echo "   sidecar ready."

echo "▶ 4/4  Starting web app on :3000…"
( cd app && npm run dev ) &
WEB_PID=$!

echo ""
echo "✅ Provenance is up:  http://localhost:3000"
echo "   sidecar pid $SIDECAR_PID · web pid $WEB_PID · Ctrl+C to stop both"
trap 'kill $SIDECAR_PID $WEB_PID 2>/dev/null || true' INT TERM
wait
