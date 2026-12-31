"""Map-derived Seoul anchors and simplified urban context. ODbL 1.0."""

import json
import math
import re

import numpy as np
import shapely as sh
from bake import base, get, out, xyproj
from bridge import BRIDGES, axis
from pyproj import Transformer
from scipy.spatial import cKDTree
from shapely.geometry import LineString, MultiPoint, Polygon, box
from shapely.ops import polygonize, unary_union

# name, geometry, source way ids, scale exclusion radius, angle offset
catalog = {
    "city": [
        ("문화역서울284", "station", [759569673], 56, 0),
        ("숭례문", "sung", [233625717, 1487802248], 28, 0),
        ("대한문", "daehan", [377289797], 14, 0),
        ("서울광장", "plaza", [370019676], 56, 0),
        ("서울시청", "cityhall", [198561926], 72, 0),
        ("세종대왕 동상", "king", [380883710], 11, 0),
        ("광화문", "gwang", [170199440], 41, 0),
        ("흥례문", "heung", [1203368739], 22, 0),
        ("근정전", "palace", [170199428], 32, 0),
        ("보신각", "bell", [141957163], 19, 0),
        ("흥인지문", "east", [320783808], 24, 0),
        ("동대문디자인플라자", "ddp", [607932370], 96, 0),
    ],
    "river": [
        ("반포대교", "banpo", [1091571409, 1091571410, 674432572, 37928409, 1091571021], 0, 0),
        ("한남대교", "bridge", [870733633], 0, 0),
        ("동호대교", "rail", [972539092], 0, 0),
        ("성수대교", "truss", [1042090895], 0, 0),
        ("영동대교", "bridge", [842101798], 0, 0),
        ("청담대교", "rail", [1042090896, 202271434, 565664983, 46709876], 0, 0),
        ("잠실종합운동장", "stadium", [408436814], 143, 0),
        ("잠실대교", "bridge", [724657098], 0, 0),
        ("롯데월드타워", "lotte", [914963586], 65, 0),
        ("잠실철교", "truss", [1025707747], 0, 0),
        ("올림픽대교", "olympic", [1050460798, 85983767, 85983771], 0, 0),
        ("천호대교", "bridge", [872068122], 0, 0),
    ],
    "seoulwest": [
        ("국회의사당", "assembly", [270596342], 83, 0),
        ("더현대 서울", "mall", [874639191], 85, 0),
        ("63빌딩", "gold", [64989671], 43, 0),
    ],
    "bugak": [
        ("창의문", "changu", [382251765], 15, 0),
        ("북악 팔각정", "oct", [298518901, 405047296], 16, 0),
    ],
    "namsan": [
        ("국립극장", "theatre", [486317493], 60, 0),
        ("N서울타워", "tower", [370286010], 20, 0),
        ("남산팔각정", "pavilion", [1555991263], 12, 0),
    ],
}
target = {i for group in catalog.values() for _, _, ids, _, _ in group for i in ids}
ways = {}
blocks = []


def number(v):
    m = re.match(r"^\s*(\d+(?:\.\d+)?)", v or "")
    return float(m.group(1)) if m else None


def blocks_read():
    with open("work/seoul_osm.ndjson", encoding="utf-8") as stream:
        for row in stream:
            if '"building":' not in row and int(row[1 : row.index(",")]) not in target:
                continue
            i, t, p = json.loads(row)
            if i in target:
                ways[i] = np.array(p)[:, 1:]
                continue
            if (
                t.get("building") in ("roof", "no", "garage", "garages", "shed", "construction")
                or len(p) < 4
                or p[0][0] != p[-1][0]
            ):
                continue
            lv = number(t.get("building:levels"))
            known = number(t.get("height"))
            if not known and lv:
                known = lv * 3.28
            blocks.append((i, p, known, t.get("building", "")))


def prepare():
    blocks_read()
    han = []
    for i, t, p in get("work/parts.json"):
        if i in target:
            ways[i] = np.array(p)[:, 1:]
        if t["river"]:
            han.append(LineString(np.array(p)[:, 1:]))
    frame = box(126.81, 37.48, 127.145, 37.62)
    polygons = list(
        polygonize(unary_union([frame.boundary] + [edge.intersection(frame) for edge in han]))
    )
    print(
        "Han",
        [
            (round(p.area * 1e6), p.contains(sh.Point(127.01, 37.526)))
            for p in polygons
            if p.area > 1e-4
        ],
        flush=True,
    )
    water = [
        unary_union(
            [
                p
                for p in polygons
                if any(p.contains(sh.Point(*q)) for q in [(127.01, 37.526), (127.10, 37.536)])
            ]
        )
    ]
    assert set(ways) == target, target - set(ways)
    out(base / "seoul" / "anchors.json", {str(k): v.tolist() for k, v in ways.items()})
    print("buildings", len(blocks), flush=True)
    centres = np.array([a[1][0][1:] for a in blocks])
    for id, entries in catalog.items():
        stage = get(base / "stages" / ("kr-" + id + "-01.json"))
        pr = xyproj(*stage["origin"])
        lon, lat = stage["origin"]
        inv = Transformer.from_crs(
            f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m", 4326, always_xy=True
        )
        xy = np.array(stage["path"])
        alt = np.array(stage["pathElevation"])
        sta = np.r_[0, np.cumsum(np.linalg.norm(np.diff(xy, axis=0), axis=1))]
        s = np.arange(0, sta[-1], 2.0)
        pts = np.column_stack([np.interp(s, sta, c) for c in xy.T])
        tree = cKDTree(pts)

        def nearest(x, tree=tree, s=s, sta=sta, alt=alt):
            distance, k = tree.query(x)
            return round(distance, 2), int(s[k]), float(np.interp(s[k], sta, alt))

        landmarks = []
        omit = []
        view = []
        for name, kind, ids, r, adj in entries:
            # Use the separate polygon of the octagonal pavilion inside the park.
            ref = ids[-1:] if kind == "oct" else ids[:1] if name in ["청담대교", "올림픽대교"] else ids
            ll = np.concatenate([ways[i] for i in ref])
            a = pr(ll)
            uv = np.array(MultiPoint(a).minimum_rotated_rectangle.exterior.coords[:4])
            uvdir = uv[[1, 2]] - uv[[0, 1]]
            lens = np.linalg.norm(uvdir, axis=1)
            along = uvdir[np.argmax(lens)]
            ang = math.atan2(along[1], along[0]) % np.pi
            c = uv.mean(axis=0)
            deck = {}
            if kind in BRIDGES:
                line = axis(name, ids, ways, pr, ang)
                c = line[len(line) // 2]
                delta = line[-1] - line[0]
                ang = math.atan2(delta[1], delta[0]) % np.pi
                deck = {"axis": line.round(2).tolist()}
                length = np.linalg.norm(np.diff(line, axis=0), axis=1).sum()
                lens = [length, 25 if kind == "banpo" else min(lens)]
            gps = np.round(inv.transform(*c), 7).tolist()
            dist, d, y = nearest(c)
            if kind == "tower":
                y = max(245, y + 9)
            if kind == "pavilion":
                y = max(240, y)
            if kind == "oct":
                y += 4
            if kind in ("assembly", "mall", "gold", "lotte", "stadium"):
                y += 5
            if r:
                omit.append([*c, r])
                view.append(LineString([pts[min(d // 2, len(pts) - 1)], c]))
            print(
                id,
                name,
                np.round(ll.mean(axis=0), 5),
                d,
                dist,
                np.round(lens, 1),
                int(np.rad2deg(ang)),
                flush=True,
            )
            landmarks.append(
                dict(
                    name=name,
                    type=kind,
                    ways=ids,
                    xy=np.round(c, 2).tolist(),
                    gps=gps,
                    s=d,
                    base=round(y, 1),
                    distance=dist,
                    angle=round(ang, 5),
                    width=round(max(lens), 1),
                    depth=round(min(lens), 1),
                    **deck,
                )
            )
        mid = pr(centres)
        radii, _indices = tree.query(mid)
        b = []
        gaps = 0
        field = LineString(xy)
        for k in np.flatnonzero(radii < (450 if id == "city" else 880)):
            i, p, h, building = blocks[k]
            if (
                radii[k] > 270
                and (h or 0) < 38
                and building not in ("apartments", "office", "commercial")
            ):
                continue
            if id in ("namsan", "bugak") and radii[k] > 245 and (h or 0) < 45:
                continue
            coords = pr([x[1:] for x in p])
            poly = Polygon(coords)
            if poly.area < 37 or poly.area > 26000:
                continue
            rec = poly.minimum_rotated_rectangle
            if not isinstance(rec, Polygon):
                continue
            corners = np.array(rec.exterior.coords[:4])
            c = corners.mean(axis=0)
            A, B = corners[1] - corners[0], corners[2] - corners[1]
            W, D = np.linalg.norm([A, B], axis=1)
            if min(W, D) < 3 or max(W, D) > 185:
                continue
            if radii[k] < max(W, D) * 2 + 25 and field.distance(rec) < 10:
                continue
            if any(np.linalg.norm(c - [x, y]) < radius + 0.44 * max(W, D) for x, y, radius in omit):
                continue
            if any(a.distance(rec) < 17 for a in view):
                gaps += 1
                continue
            dist, _, y = nearest(c)
            if not isinstance(h, float) or h <= 1:
                h = 3.15 * (min(18, int(math.sqrt(poly.area) / 3.6)) + (i % 4) + 1)
                if building == "apartments":
                    h = max(29, h)
                if building in ("house", "residential"):
                    h = min(h, 17)
                heightSource = 0
            else:
                heightSource = 1
            if id == "city" and dist > 150 and h < 20:
                continue
            if id in ("namsan", "bugak"):
                y = min(y, 90 + 4 * (i % 8))
            y -= 2
            b.append(
                [
                    round(c[0], 1),
                    round(c[1], 1),
                    round(y, 1),
                    round(W * 0.95, 1),
                    round(D * 0.95, 1),
                    round(min(h + 2, 217), 1),
                    round(math.atan2(A[1], A[0]), 3),
                    i,
                    heightSource,
                ]
            )
        # Nested buildings and annexes may share a centre. A whole district
        # collapsing onto the final landmark is never a legitimate result.
        assert len({(record[0], record[1]) for record in b}) > 0.99 * len(b)
        river = []
        if id in ("river", "seoulwest"):
            for p in water:
                geo = p.intersection(
                    box(
                        *(np.min(get("work/" + id + ".json")["points"], 0) - [0.013, 0.016]).tolist(),
                        *(np.max(get("work/" + id + ".json")["points"], 0) + [0.013, 0.016]).tolist(),
                    )
                )
                for z in sh.get_parts(geo):
                    if isinstance(z, Polygon):
                        river.append(
                            np.round(
                                Polygon(pr(z.exterior.coords)).simplify(2).exterior.coords, 1
                            ).tolist()
                        )
        print(
            id,
            "building records",
            len(b),
            "height tags/levels",
            sum(x[-1] for x in b),
            "water lengths",
            [len(z) for z in river],
            flush=True,
        )
        out(base / "seoul" / (id + ".json"), {"landmarks": landmarks, "buildings": b, "river": river})


if __name__ == "__main__":
    prepare()
