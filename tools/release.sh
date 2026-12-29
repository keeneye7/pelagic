#!/bin/sh
# Publish nothing. Assemble an offline file, a loopback player and two
# source archives from the same reviewed local commit on macOS or Linux.
set -eu
cd "$(dirname "$0")/.."
[ "$(git rev-parse --show-toplevel)" = "$(pwd -P)" ] || {
  echo 'Run from the dedicated Pelagic Git repository.' >&2
  exit 1
}
if [ -n "$(git status --porcelain --untracked-files=normal)" ]; then
  echo 'Commit the source and assets you want in the release first.' >&2
  exit 1
fi
case ${1:-} in
  ""|--tokyo) ;;
  *) echo 'Usage: npm run release [-- --tokyo]' >&2; exit 1 ;;
esac
command -v zip >/dev/null
export COPYFILE_DISABLE=1
mkdir -p releases
stage=$(mktemp -d "$PWD/releases/.pelagic.XXXXXXXX")
trap 'rm -rf "$stage"' EXIT
game="$stage/Pelagic"
npm run verify
if [ "${1:-}" = --tokyo ]; then
  npm run tokyo:pack
  npm run tokyo:check
  npm run tokyo:web
fi
npm run portable -- "$stage/Pelagic.html"
npm run atelier -- "$stage"
git archive --prefix=Pelagic/ --format=zip -o "$stage/Pelagic-source.zip" HEAD -- . ':(exclude).githooks' ':(exclude)AGENTS.md'
git archive --prefix=Pelagic-skill-pack/ --format=zip -o "$stage/Pelagic-skills.zip" HEAD \
  skills LICENSE docs/RESEARCH.md docs/RESEARCH.en.md docs/sources.csv docs/qa \
  docs/HORIZON-LOG.ko.md docs/horizon-sources.csv docs/GROUP-RIDE.md docs/GROUP-RIDE.ko.md \
  docs/PACELINE.md docs/PACELINE.ko.md docs/paceline-sources.csv threert/README.md threert/README.ko.md \
  docs/ATELIER.md docs/ATELIER.ko.md docs/atelier-sources.csv \
  docs/RIDER-STUDIO.md docs/RIDER-RESEARCH.ko.md docs/rider-sources.csv docs/CAMELLIA.md \
  ':(exclude)docs/qa/horizon/detail'
node tools/package-player.mjs "$game"
(
  cd "$stage"
  zip -q -X -r Pelagic-play.zip Pelagic -x '*/.DS_Store' '*/._*'
  node --input-type=module - <<'NODE' > SHA256SUMS.txt
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
for(const path of ['index.html','Pelagic.html','Pelagic-play.zip','Pelagic-source.zip','Pelagic-skills.zip']){
  console.log(createHash('sha256').update(readFileSync(path)).digest('hex')+'  '+path)
}
NODE
)
mv "$stage/index.html" "$stage/Pelagic.html" "$stage"/Pelagic-*.zip "$stage/SHA256SUMS.txt" releases/
echo "Pelagic $(git rev-parse --short HEAD)   $PWD/releases"
cat releases/SHA256SUMS.txt
