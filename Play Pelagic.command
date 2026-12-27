#!/bin/sh
set -eu
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")"
if ! command -v node >/dev/null; then
  printf '%s\n' 'Node.js가 필요합니다. 설치 없이 사용하려면 Pelagic.html 단일 파일을 열어 주세요.'
  read -r answer || true
  exit 1
fi
exec node tools/serve.js --play "$@"
