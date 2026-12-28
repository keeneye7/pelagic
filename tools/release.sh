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
command -v zip >/dev/null
export COPYFILE_DISABLE=1
mkdir -p releases
stage=$(mktemp -d "$PWD/releases/.pelagic.XXXXXXXX")
trap 'rm -rf "$stage"' EXIT
game="$stage/Pelagic"
npm run verify
npm run portable -- "$stage/Pelagic.html"
git archive --prefix=Pelagic/ --format=zip -o "$stage/Pelagic-source.zip" HEAD
git archive --prefix=Pelagic-skill-pack/ --format=zip -o "$stage/Pelagic-skills.zip" HEAD \
  skills LICENSE docs/RESEARCH.md docs/RESEARCH.en.md docs/sources.csv docs/qa \
  docs/HORIZON-LOG.ko.md docs/horizon-sources.csv \
  docs/RIDER-STUDIO.md docs/RIDER-RESEARCH.ko.md docs/rider-sources.csv docs/CAMELLIA.md \
  ':(exclude)docs/qa/horizon/detail'
mkdir -p "$game/tools"
cp -R dist "$game/"
cp tools/serve.js "$game/tools/"
cp LICENSE PLAY.md PLAY.ko.md 'Play Pelagic.command' "$game/"
# Windows clients get CRLF even if autocrlf was disabled in the maintainer's checkout.
node --input-type=module - "$game" <<'NODE'
import {readFileSync,writeFileSync} from 'node:fs'
const dir=process.argv[2]
const {name,version,license,type,engines}=JSON.parse(readFileSync('package.json'))
writeFileSync(dir+'/package.json',JSON.stringify({name,version,license,type,private:true,engines,
  scripts:{start:'node tools/serve.js',play:'node tools/serve.js --play'}},null,2)+'\n')
writeFileSync(dir+'/Play Pelagic.cmd',readFileSync('Play Pelagic.cmd','utf8').replace(/\r?\n/g,'\r\n'))
NODE
(
  cd "$stage"
  zip -q -X -r Pelagic-play.zip Pelagic -x '*/.DS_Store' '*/._*'
  node --input-type=module - <<'NODE' > SHA256SUMS.txt
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
for(const path of ['Pelagic.html','Pelagic-play.zip','Pelagic-source.zip','Pelagic-skills.zip']){
  console.log(createHash('sha256').update(readFileSync(path)).digest('hex')+'  '+path)
}
NODE
)
mv "$stage/Pelagic.html" "$stage"/Pelagic-*.zip "$stage/SHA256SUMS.txt" releases/
echo "Pelagic $(git rev-parse --short HEAD)   $PWD/releases"
cat releases/SHA256SUMS.txt
