"""Clip mapped coastlines, riverbanks and inland water to the local DEM.

All planar lengths are local AEQD metres. An outer polygon may contain
multiple holes: islands are not additional water surfaces.
"""

from collections import Counter, defaultdict

import numpy as np
import shapely as sh
from bake import base, get, out, xyproj
from catalogue import inverse
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import polygonize

# The Korea extract is clipped at the northern border. The edges of this
# temporary frame cross the western and eastern mainland coasts below the
# cut, outside the ride corridor. This closes the ocean without guessing
# which way arbitrary chunks of shoreline point.
FRAME = Polygon(
    [
        (125.85, 32.95),
        (130.15, 32.95),
        (130.15, 38.621),
        (127.18, 38.621),
        (127.18, 37.70),
        (125.85, 37.70),
    ]
)
OPEN_SEA = Point(129.95, 37.4)


def polygons(item):
    if isinstance(item, Polygon):
        if not item.is_empty:
            yield item
    elif hasattr(item, "geoms"):
        for part in item.geoms:
            yield from polygons(part)


def form_ocean(shoreline):
    edges = [FRAME.boundary, *sh.intersection(shoreline, FRAME)]
    shapes = polygonize(sh.union_all(edges))
    water = next(p for p in shapes if p.contains(OPEN_SEA))
    # Seoul and central Jeju are land. The waters to the west of Incheon
    # and between Jeju and the southern peninsula must both be in the sea.
    assert not water.intersects(Point(127.1, 37.5))
    assert not water.intersects(Point(126.5, 33.5))
    assert water.contains(Point(126.55, 37.55)) and water.contains(Point(128, 33.8))
    return water


def encode(shape, kind):
    # Three metres of generalization keeps the near bank, but omits small
    # harbourside geometry beyond the precision of the elevation grid.
    cutoff = {"sea": 1500, "river": 650, "lake": 4500}[kind]
    shape = sh.set_precision(shape.simplify(3.0), 0.1)
    parts = []
    for p in polygons(shape):
        if p.area < cutoff:
            continue
        p = sh.orient_polygons(p)
        rings = [np.array(r.coords).round(1).tolist() for r in [p.exterior, *p.interiors]]
        item = {"kind": kind, "rings": rings}
        if kind == "sea":
            item["y"] = 0
        parts.append(item)
    return parts


def clip(filename, tree, rows, ocean):
    stage = get(filename)
    p = LineString(stage["path"]).simplify(24)
    corridor = p.simplify(55).buffer(2600, quad_segs=6)
    x0, y0, x1, y1 = corridor.bounds
    # Coarse WGS84 rectangle limits costly projections, followed by the
    # exact buffer in stage metres. Guard the clip against projection shear.
    lon, lat = inverse(stage["origin"]).transform([x0, x1, x0, x1], [y0, y1, y1, y0])
    rect = box(min(lon) - 0.002, min(lat) - 0.002, max(lon) + 0.002, max(lat) + 0.002)
    assert FRAME.contains(rect)
    project = xyproj(*stage["origin"])
    grouped = defaultdict(list)
    keys = defaultdict(list)
    ids = sorted(tree.query(rect, predicate="intersects"))
    for i in ids:
        kind, ref, poly = rows[i]
        if kind == "coast":
            keys[kind].append(ref)
            continue
        if not rect.covers(poly):
            poly = rect.intersection(poly)
        geom = sh.transform(poly, project)
        if not geom.is_valid:
            geom = sh.make_valid(geom)
        if not geom.intersects(corridor):
            continue
        if kind == "lake" and geom.distance(p) > 1050:
            continue
        grouped[kind].append(geom.intersection(corridor))
        keys[kind].append(ref)
    if keys.get("coast"):
        grouped["sea"].append(sh.transform(rect.intersection(ocean), project).intersection(corridor))
    rendered = []
    for name in ["sea", "river", "lake"]:
        if name in grouped:
            union = sh.union_all(grouped[name], grid_size=0.1)
            rendered.extend(encode(union, name))
    rendered.sort(key=lambda a: (a["kind"], -len(a["rings"][0])))
    path = base / "terrain" / filename.name
    terrain = get(path)
    terrain["water"] = rendered
    out(path, terrain)
    return {k: sorted(v) for k, v in keys.items()}, rendered


def main():
    rows = []
    with open("work/hydro.tsv", encoding="utf-8") as f:
        for line in f:
            kind, ref, wkb = line.strip().split("\t")
            rows.append((kind, ref, sh.from_wkb(wkb)))
    tree = sh.STRtree([q for _, _, q in rows])
    ocean = form_ocean([q for kind, _, q in rows if kind == "coast"])
    sh.prepare(ocean)
    selected = {}
    count = Counter()
    surfaces = Counter()
    for file in sorted((base / "stages").glob("*.json")):
        keys, rendered = clip(file, tree, rows, ocean)
        selected[file.stem] = keys
        count.update({p["kind"] for p in rendered})
        surfaces.update(p["kind"] for p in rendered)
        if file.stem.split("-")[1] in ["jeju", "gangwon", "gyeongbuk"]:
            assert any(item["kind"] == "sea" for item in rendered), file
        print(
            file.stem,
            len(rendered),
            dict(Counter(o["kind"] for o in rendered)),
            sum(len(r) for o in rendered for r in o["rings"]),
        )
    out(base / "hydro.json", selected)
    print("Water-bearing stages", dict(count), "surfaces", dict(surfaces))


if __name__ == "__main__":
    main()
