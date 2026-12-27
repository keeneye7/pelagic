#!/usr/bin/env python3
"""Bake a medium-resolution shell outside the Grand St Bernard survey.

Run with tools/geo/requirements.txt and FFmpeg. --fetch downloads only the 42
fixed swissALTIRegio XYZ tiles in tools/passV1-tiles.json (June 2026). These
assets are publicly distributed by swisstopo under its data terms. See
public/licenses/passV1.txt. No network activity during build or gameplay.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import gzip
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import tempfile
from zipfile import ZipFile

import numpy as np
from scipy.ndimage import gaussian_filter

TILES = json.loads(Path(__file__).with_name("passV1-tiles.json").read_text())
ROOT = "https://data.geo.admin.ch/ch.swisstopo.swissaltiregio/"


def verify(folder, tile, fetch):
    path = folder / (tile + ".zip")
    if not path.exists() and fetch:
        stem = "swissaltiregio_" + tile
        url = ROOT + stem + "/" + stem + "_2056_5728.xyz.zip"
        with tempfile.NamedTemporaryFile(dir=folder) as dst:
            subprocess.run(["curl", "-fsSL", "--retry", "3", "--max-filesize", "13000000",
                            "-o", dst.name, url], check=True)
            data = Path(dst.name).read_bytes()
        if sha256(data).hexdigest() != TILES[tile]:
            raise ValueError("Source changed at " + tile)
        with path.open("xb") as f:
            f.write(data)
        print("Saved", tile, flush=True)
    if not path.is_file():
        raise FileNotFoundError(f"Missing {path}, use --fetch")
    if sha256(path.read_bytes()).hexdigest() != TILES[tile]:
        raise ValueError("Checksum differs at " + tile)
    return path


def source(folder):
    # The SW corner (2 555 000, 1 054 000) becomes (-25000, 26000) in
    # game XZ. Files hold west-east rows from north to south, cell centres.
    dem = np.empty((7000, 6000), dtype=np.float32)
    for tile in TILES:
        x, y = map(int, tile.split("-"))
        with ZipFile(folder / (tile + ".zip")) as zf:
            name = f"{x}_{y}.xyz"
            with zf.open(name) as f:
                xyz = np.loadtxt(f, dtype=np.float32, skiprows=1)
        if xyz.shape != (1000000, 3):
            raise ValueError("Unexpected number of points for " + tile)
        xyz = xyz.reshape(1000, 1000, 3)
        xx = 1000*x + 5 + 10*np.arange(1000)
        yy = 1000*y + 9995 - 10*np.arange(1000)
        if not (np.all(xyz[:, :, 0] == xx) and np.all(xyz[:, :, 1] == yy[:, None])):
            raise ValueError("XYZ grid has changed for " + tile)
        w, n = (x-2555)*100, (1114-y)*100
        dem[n:n+1000, w:w+1000] = xyz[:, :, 2]
    if not (0 < dem.min() < dem.max() < 5000):
        raise ValueError("Bad terrain heights")
    return dem



def bake(dem, out):
    from scipy.ndimage import maximum_filter

    out.mkdir(parents=True, exist_ok=True)
    # One vertex per 80 m. Bias high points a little towards local maxima so
    # a small peak cannot vanish completely between coarse elevation samples.
    blur = gaussian_filter(dem, 1.22)
    grid = np.pad(blur[::8, ::8], ((0, 1), (0, 1)), mode="edge")
    top = maximum_filter(blur, size=9)[::8, ::8]
    grid[:-1, :-1] += .315*(top-grid[:-1, :-1])
    rounded = np.rint(grid).astype("<i2")
    delta = np.diff(rounded, axis=1, prepend=rounded[:, :1]*0)
    # Delta code in X and zigzag small signed steps. Split low/high bytes
    # to let DEFLATE compress flat runs and leave a simple JS decoder.
    words = ((delta << 1) ^ (delta >> 15)).astype("<u2")
    raw = words.astype("u1").tobytes() + (words >> 8).astype("u1").tobytes()
    with gzip.GzipFile(str(out / "passV1Range.bin"), "wb", compresslevel=9, mtime=0) as f:
        f.write(raw)
    assert rounded.shape == (876, 751)

    # The local pass and this wider shell use the same projection of the sun
    # (-1, .97, -.5). Gather the visible shadow and local relief at 20 m
    # before downsampling. RGB stores direct light, roughness of the relief
    # and slope, not display colours.
    h = blur[1::2, 1::2].copy()
    shade = h.copy()
    for x in range(2, h.shape[1]):
        shade[1:, x] = np.maximum(shade[1:, x], shade[:-1, x-2] - 38.8)
    cast = np.clip(1.35-(shade-h)/24., 0., 1.)
    del shade, blur
    dz, dx = np.gradient(h, 20.)
    normal_y = 1./np.sqrt(1. + dx*dx + dz*dz)
    direct = np.clip((dx+.5*dz+.97)*normal_y*.676, 0., 1.)
    contact = h-gaussian_filter(h, 2.08)
    valley = h[::4, ::4]-gaussian_filter(h[::4, ::4], 3.14)
    cavity = np.clip(.586+.0148*contact+.00147*valley.repeat(4, 0).repeat(4, 1), 0., 1.)
    steep = np.clip((1.-normal_y)*2.15, 0., 1.)
    irradiance = np.clip(.135*cavity+.834*direct*cast, 0., 1.)
    channels = np.dstack([irradiance, cavity, steep])
    packed = np.rint(255.*channels).astype("u1")
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-s", "3000x3500",
                    "-pix_fmt", "rgb24", "-i", "pipe:0", "-frames:v", "1",
                    "-vf", "scale=2100:2450:flags=lanczos", "-pix_fmt", "yuvj420p", "-q:v", "4",
                    "-threads", "1", str(out / "passV1Light.jpg")], input=packed.tobytes(), check=True)
    print("Baked alpine horizon", rounded.shape, int(rounded.min()), int(rounded.max()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    if args.fetch:
        args.cache.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(lambda tile: verify(args.cache, tile, args.fetch), TILES))
    bake(source(args.cache), args.out)
