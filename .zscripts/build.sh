#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_DIR"

export NEXT_TELEMETRY_DISABLED=1
BUILD_DIR="/tmp/build_us3_${BUILD_ID:-$(date +%s)}"

echo "Building Universe Sandbox 3..."
bun install
bun run build

mkdir -p "$BUILD_DIR"
[ -d ".next/standalone" ] && cp -r .next/standalone "$BUILD_DIR/server/"
[ -d ".next/static" ]     && cp -r .next/static     "$BUILD_DIR/server/.next/"
[ -d "public" ]           && cp -r public            "$BUILD_DIR/server/"
[ -f "Caddyfile" ]        && cp    Caddyfile         "$BUILD_DIR/"
cp "$SCRIPT_DIR/start.sh" "$BUILD_DIR/start.sh" && chmod +x "$BUILD_DIR/start.sh"

PACKAGE_FILE="${BUILD_DIR}.tar.gz"
cd "$BUILD_DIR" && tar -czf "$PACKAGE_FILE" .
echo "Build complete: $PACKAGE_FILE"
