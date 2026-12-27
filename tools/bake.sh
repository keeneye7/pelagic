#!/usr/bin/env bash
# Regenerate the procedural assets in a fresh directory.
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
for source in atmosphere coast spectrum fir groves canopy paving polarSea snowV1; do
  "${CXX:-c++}" -std=c++17 -O3 -pthread "$src/$source.cpp" -o "$work/$source"
done
./atmosphere
./coast
./spectrum
./polarSea
snow_map() {
  ./snowV1 ${1:+"$1"} | ffmpeg -nostdin -loglevel error -f rawvideo -pix_fmt rgb24 -s "$2" -i pipe:0 \
    -frames:v 1 -pix_fmt yuvj444p -q:v "$3" public/art/snowV1"$4".jpg
}
snow_map '' 1024x1024 2 ''
snow_map plume 256x256 1 Plume
snow_map piste 1536x2048 2 Piste
./paving | ffmpeg -nostdin -loglevel error -f rawvideo -pix_fmt rgb24 -s 768x4096 -i pipe:0 \
   -frames:v 1 -pix_fmt yuvj444p -q:v 4 -threads 1 public/art/paving.jpg
./fir | ffmpeg -nostdin -loglevel error -f rawvideo -pix_fmt rgba -s 2560x1024 -i pipe:0 \
   -frames:v 1 public/art/fir.png
./groves | ffmpeg -nostdin -loglevel error -f rawvideo -pix_fmt rgb24 -s 512x512 -i pipe:0 \
   -frames:v 1 public/art/groves.png
./canopy | ffmpeg -nostdin -loglevel error -f rawvideo -pix_fmt rgba -s 2048x2048 -i pipe:0 \
   -lavfi 'split[x][p];[p]palettegen=max_colors=256:transparency_color=000000[pal];[x][pal]paletteuse=dither=none:alpha_threshold=89' \
   -compression_level 9 -frames:v 1 public/art/canopy.png
for path in public/art/{air.bin,swell.bin,polarSea.bin,snowV1{,Plume,Piste}.jpg,tropic.bin,paving.jpg,fir.png,groves.png,canopy.png}; do
  test -s "$path"
  cp "$path" "$dest/"
  if [[ "$path" == public/art/tropic.bin || "$path" == public/art/canopy.png ]]; then
    printf '%s  procedural base, see docs/PACIFIC.md for final survey and vegetation layers\n' "$path"
  elif cmp -s "$path" "$src/../$path"; then
    printf '%s  identical\n' "$path"
  else
    printf '%s  changed, inspect before replacing\n' "$path"
  fi
done
printf 'Generated assets in %s\n' "$dest"
