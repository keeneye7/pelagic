#!/bin/sh
set -eu
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")"
if ! command -v node >/dev/null; then
  printf '%s\n' 'This player needs Node.js 22.12 or later. For the standalone edition, open Pelagic.html in Chrome.'
  read -r answer || true
  exit 1
fi
exec node tools/serve.js --play "$@"
