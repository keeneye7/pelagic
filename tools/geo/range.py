"""Bake the distant Freeride mountain mesh from the same swissALTI3D tiles
as pass.py. Run from the directory containing tiles. The material samples
solar.jpg and albedo.jpg from pass.py. Not for navigation.
"""
import gzip
from pathlib import Path
import sys
import rasterio
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt

dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
h = np.zeros((8000, 5000), dtype='f4')
for x in range(2576, 2586):
    for y in range(1078, 1094):
        tile = Path(f'tiles/height-{x}-{y}.tif')
        if not tile.exists():
            continue
        with rasterio.open(tile) as source:
            i, j = (y-1078)*500, (x-2576)*500
            h[i:i+500, j:j+500] = source.read(1)[::-1]
# Short-range smoothing preserves the silhouette of rock faces. A greater
# interval on the mesh than on the lightmap keeps the distant pass cheap.
hs = gaussian_filter(h, 1.44)[::12, ::12]
mask = hs < 1000
nearest = distance_transform_edt(mask, return_distances=False, return_indices=True)
hs[mask] = hs[tuple(nearest[:, mask])]
hs[mask] -= np.minimum(distance_transform_edt(mask)[mask]*23, 1700)
data = np.rint(np.clip(hs, 100, 3950)*16).astype('<u2')
with gzip.GzipFile(filename=str(dest/'freeride.bin'), mode='wb', mtime=0) as f:
    f.write(np.array([*reversed(data.shape), 24, 16], '<u2').tobytes())
    f.write(data.tobytes())
