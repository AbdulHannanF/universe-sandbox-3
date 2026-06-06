#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SERVER_DIR="$SCRIPT_DIR/next-service-dist"

export NODE_ENV=production
export PORT="${PORT:-3000}"
export HOSTNAME="${HOSTNAME:-0.0.0.0}"

if [ ! -f "$SERVER_DIR/server.js" ]; then
  echo "ERROR: server.js not found at $SERVER_DIR. Run build first."
  exit 1
fi

echo "Starting Universe Sandbox 3 on port $PORT..."
exec caddy run --config "$(dirname "$SCRIPT_DIR")/Caddyfile" --adapter caddyfile &
node "$SERVER_DIR/server.js"
