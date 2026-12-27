#!/usr/bin/env python3
"""Classify the upper pass at 0.8 m spacing from SWISSIMAGE (2023).

Rebuild with the environment in tools/geo and FFmpeg, using
    python tools/passV1Soil.py --cache /path/to/cache --fetch
This optional build step has no network dependencies in the game.
See public/licenses/passV1.txt for the data source and license.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import tempfile

import numpy as np
import rasterio
from rasterio.enums import Resampling
from scipy.ndimage import gaussian_filter

TILES = json.loads(Path(__file__).with_name("passV1-ortho.json").read_text())
ROOT = "https://data.geo.admin.ch/ch.swisstopo.swissimage-dop10/"


def data(tile, cache, fetch):
    path = cache / (tile + ".tif")
    if not path.exists() and fetch:
        name = "swissimage-dop10_2023_" + tile
        url = ROOT + name + "/" + name + "_0.1_2056.tif"
        with tempfile.NamedTemporaryFile(dir=cache) as f:
            subprocess.run(["curl", "-fsSL", "--retry", "3", "--max-filesize", "100000000",
                            "-o", f.name, url], check=True)
            src = Path(f.name).read_bytes()
        if sha256(src).hexdigest() != TILES[tile]:
            raise ValueError("Source changed at " + tile)
        with path.open("xb") as f:
            f.write(src)
    if not path.is_file():
        raise FileNotFoundError(f"Missing {path}, use --fetch")
    if sha256(path.read_bytes()).hexdigest() != TILES[tile]:
        raise ValueError("Checksum differs at " + tile)
    return path


def compute(tile, cache, fetch):
    path = data(tile, cache, fetch)
    x, y = [int(v) for v in tile.split("-")]
    with rasterio.open(path) as src:
        if src.crs.to_epsg() != 2056 or tuple(src.bounds) != (
                1000*x, 1000*y, 1000*(x+1), 1000*(y+1)):
            raise ValueError("Coordinate system changed for " + tile)
        # Use the 0.4 m overview. The source grid is nominally 10 cm,
        # while optical resolution over mountain areas can be 20–25 cm.
        r, g, b = src.read(out_shape=(3, 2500, 2500), resampling=Resampling.average,
                           out_dtype=np.float32)
    def mean(v):
        return v.reshape(1250, 2, 1250, 2).mean(axis=(1, 3))
    light = .23*r + .62*g + .15*b
    invalid = (light > 248) | (light < 2)
    light[invalid] = 109
    level = mean(light)
    # Estimate vegetation from blue absorption. Local brightness deviation
    # identifies the irregular scatter of exposed talus and weathered rock.
    vegetation = mean((g-b)/(light + 29))
    scatter = np.sqrt(np.maximum(mean(light*light) - level*level, 0)) / (level + 22)
    return (x-2579)*1250, (1082-y)*1250, np.stack([level, vegetation, scatter])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fetch", action="store_true")
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--out", default=Path("public/bernard"), type=Path)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    args.out.mkdir(parents=True, exist_ok=True)
    grid = np.empty((3, 5000, 3750), dtype=np.float32)
    with ThreadPoolExecutor(max_workers=2) as pool:
        for x, y, layer in pool.map(lambda t: compute(t, args.cache, args.fetch), TILES):
            grid[:, y:y+1250, x:x+1250] = layer
    # Game coordinates X -960…1440, Z -2800…400.
    light, plant, scatter = grid[:, 250:4250, 50:3050]
    # Only the unmodelled bands are retained. The DEM and the main photo
    # already represent larger features and dominant lighting.
    residual = np.log((light + 24) / (gaussian_filter(light, 3.25) + 24))
    mineral = np.clip(.79 - 3.4*plant, .0, 1.)
    roughness = np.clip(scatter*4.4, .0, 1.)
    detail = .5 + .47*np.tanh(2.07*residual)
    # Keep the high frequency signal on luma so JPEG chroma subsampling
    # mainly affects the material class, not individual stones.
    packed = np.stack([detail + .36*(mineral-.5), detail,
                       detail + .37*(roughness-.29)], axis=2)
    packed = np.round(255 * np.clip(packed, 0., 1.)).astype(np.uint8)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-s", "3000x4000",
                    "-pix_fmt", "rgb24", "-i", "pipe:0", "-frames:v", "1",
                    "-pix_fmt", "yuvj420p", "-q:v", "5", str(args.out / "passV1Soil.jpg")],
                   input=packed.tobytes(), check=True)


if __name__ == "__main__":
    main()
