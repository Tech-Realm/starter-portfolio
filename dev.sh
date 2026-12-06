#!/usr/bin/env sh
# Build the pages from content.js (if Node is here) and serve the folder. No install, no keys.
# PORT defaults to 5330.
set -e
cd "$(dirname "$0")"
PORT="${PORT:-5330}"
if command -v node >/dev/null 2>&1; then node scripts/build.mjs; fi
echo "Open http://127.0.0.1:$PORT"
exec python3 -m http.server "$PORT" --bind 127.0.0.1
