"""Terrain grid for procedural distant relief. USGS SRTM via Terrain Tiles."""

import numpy as np
from bake import base, elev, get, out
from pyproj import Transformer
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree


def sky(fn):
    d = get(fn)
    lon, lat = d["origin"]
    xy = np.array(d["path"])
    dt = 105
    pad = 3150
    lo = np.floor((xy.min(axis=0) - pad) / dt).astype(int)
    hi = np.ceil((xy.max(axis=0) + pad) / dt).astype(int)
    x, y = np.meshgrid(np.arange(lo[0], hi[0] + 1) * dt, np.arange(lo[1], hi[1] + 1) * dt)
    m, n = x.shape
    tr = Transformer.from_crs(
        f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m", "EPSG:4326", always_xy=True
    )
    ll = np.column_stack(tr.transform(x.ravel(), y.ravel()))
    have = np.ones(len(ll), bool)
    tiles = get("work/tiles.json")
    for a, b in np.unique(np.floor(ll).astype(int), axis=0):
        if f"N{b}E{a}.hgt.gz" not in tiles:
            have &= ~((np.floor(ll[:, 0]) == a) & (np.floor(ll[:, 1]) == b))
    h = np.zeros(len(ll))
    h[have] = elev(ll[have], fn.stem)
    h = gaussian_filter(h.reshape(m, n), 0.78).ravel()
    dist, _k = cKDTree(xy).query(np.c_[x.ravel(), y.ravel()])
    h[dist > 3700] = 0
    out(
        base / "terrain" / fn.name,
        {
            "dx": dt,
            "x": int(x[0, 0]),
            "n": int(y[0, 0]),
            "width": n,
            "height": m,
            "missing": int(np.sum(~have & (dist < 2800))),
            "grid": np.int16(np.round(h)).tolist(),
        },
    )
    return n * m, np.sum(~have & (dist < 2800))


if __name__ == "__main__":
    rows = [sky(f) for f in sorted((base / "stages").glob("*.json"))]
    print("relief samples", sum(r[0] for r in rows), "missing within 2.8 km", sum(r[1] for r in rows))
