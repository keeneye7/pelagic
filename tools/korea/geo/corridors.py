"""Reproject Han River sights onto the two overlapping national stages.
The original 32 site IDs stay unique. No added distance or new course."""

import numpy as np
from bake import base, get, out, xyproj
from pyproj import Transformer
from scipy.spatial import cKDTree
from shapely.geometry import Polygon
from shapely.ops import unary_union


def inv(stage):
    lon, lat = stage["origin"]
    t = Transformer.from_crs(
        f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m", 4326, always_xy=True
    )
    return lambda a: np.column_stack(t.transform(*np.asarray(a).T))


folder = base / "seoul"
stations = {}
for i in (2, 3):
    target = f"kr-cross-{i:02}"
    d = get(base / "stages" / (target + ".json"))
    xy = np.asarray(d["path"])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(xy, axis=0), axis=1))]
    m = np.arange(0, s[-1], 1)
    snapped = np.column_stack([np.interp(m, s, c) for c in xy.T])
    tree = cKDTree(snapped)
    pr = xyproj(*d["origin"])
    objects = []
    buildings = {}
    rivers = []
    for group in ("seoulwest", "river"):
        src = get(folder / (group + ".json"))
        org = get(base / "stages" / f"kr-{group}-01.json")
        old = inv(org)

        def trans(arr, pr=pr, old=old):
            return pr(old(arr))

        def transform(q, a, trans=trans):
            r = np.array(q) + [np.cos(a), np.sin(a)]
            p, u = trans([q, r])
            return p, float(np.arctan2(*(u - p)[::-1]))

        for k in src["landmarks"]:
            pt, angle = transform(k["xy"], k["angle"])
            dist, j = tree.query(pt)
            if dist > 1290 or j < 2 or j >= len(m) - 3:
                continue
            k.update(
                xy=pt.round(2).tolist(), s=int(m[j]), angle=round(angle, 6), distance=round(dist, 1)
            )
            if "axis" in k:
                k["axis"] = trans(k["axis"]).round(2).tolist()
            objects.append(k)
            stations[k["name"]] = target
        for x, y, h, w, depth, t, a, bid, source in src["buildings"]:
            c, ang = transform([x, y], a)
            if tree.query(c)[0] > 995:
                continue
            buildings[bid] = [*np.round(c, 1).tolist(), h, w, depth, t, round(ang, 4), bid, source]
        for ring in src["river"]:
            rivers.append(Polygon(trans(ring)))
    water = unary_union(rivers)
    water = [water] if isinstance(water, Polygon) else list(water.geoms)
    river = [np.array(p.exterior.coords).round(2).tolist() for p in water if p.area > 100]
    objects.sort(key=lambda k: k["s"])
    out(
        folder / (target + ".json"),
        {"landmarks": objects, "buildings": list(buildings.values()), "river": river, "reused": True},
    )
    print(target, len(objects), [q["name"] for q in objects], len(buildings))
print("distinct", len(stations))
