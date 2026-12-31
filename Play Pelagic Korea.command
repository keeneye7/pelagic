#!/bin/sh
set -eu
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [ ! -s dist/korea/db/index.json ]; then
  printf '%s\n' 'Build the local player with npm ci and npm run build first.'
  exit 1
fi
if ! command -v node >/dev/null; then
  printf '%s\n' 'This player needs Node.js 22.12 or later. Node.js 24 is recommended.'
  exit 1
fi
exec node tools/korea/play.mjs "$@"
