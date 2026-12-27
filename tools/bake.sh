#!/usr/bin/env bash
# Regenerate the six procedural assets without changing the working tree.
set -euo pipefail
src="$(cd "$(dirname "$0")" && pwd)"
dest=${1:-baked}
if [[ -e "$dest" ]]; then
  printf '%s\n' 'Choose a new output directory' >&2
  exit 2
fi
mkdir -p "$dest"
dest="$(cd "$dest" && pwd)"
work="$(mktemp -d "${TMPDIR:-/tmp}/pelagic-build.XXXXXXXX")"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/public/art"
cd "$work"
for source in atmosphere coast spectrum fir groves canopy; do
  "${CXX:-c++}" -std=c++17 -O3 -pthread "$src/$source.cpp" -o "$work/$source"
done
./atmosphere
./coast
./spectrum
./fir | ffmpeg -nostdin -loglevel error -f rawvideo -pix_fmt rgba -s 2560x1024 -i pipe:0 \
   -frames:v 1 public/art/fir.png
./groves | ffmpeg -nostdin -loglevel error -f rawvideo -pix_fmt rgb24 -s 512x512 -i pipe:0 \
   -frames:v 1 public/art/groves.png
./canopy | ffmpeg -nostdin -loglevel error -f rawvideo -pix_fmt rgba -s 2048x2048 -i pipe:0 \
   -lavfi 'split[x][p];[p]palettegen=max_colors=256:transparency_color=000000[pal];[x][pal]paletteuse=dither=none:alpha_threshold=89' \
   -compression_level 9 -frames:v 1 public/art/canopy.png
for path in public/art/{air.bin,swell.bin,tropic.bin,fir.png,groves.png,canopy.png}; do
  test -s "$path"
  cp "$path" "$dest/"
  if [[ "$path" == public/art/tropic.bin ]]; then
    printf '%s  procedural base, see docs/PACIFIC.md for survey layers\n' "$path"
  elif cmp -s "$path" "$src/../$path"; then
    printf '%s  identical\n' "$path"
  else
    printf '%s  changed, inspect before replacing\n' "$path"
  fi
done
printf 'Generated assets in %s\n' "$dest"
