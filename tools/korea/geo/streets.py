"""Select street furniture from the same Geofabrik snapshot as the roads.

The source layer holds node IDs and WGS84 positions, never names or tags
identifying private people. Per-stage local coordinates are only candidates.
A separate road-space check rejects tunnels, bridge decks and adjacent roads.
"""

import gzip
import hashlib
import json
from collections import Counter
from pathlib import Path

import numpy as np
import osmium as osm
import shapely as sh
from pyproj import Transformer
from scipy.spatial import cKDTree

SOURCE = Path(__file__).resolve().parents[3] / "data/korea"
DB = Path("release/db")
RAW = Path("raw/korea.osm.pbf")
KEYS = {
    "highway": ("traffic_signals", "bus_stop", "crossing", "street_lamp"),
    "railway": ("subway_entrance",),
    "amenity": ("bicycle_rental", "drinking_water", "bicycle_repair_station"),
    "tourism": ("viewpoint",),
    "natural": ("tree",),
}
RADIUS = {
    "crossing": 6,
    "traffic_signals": 8,
    "street_lamp": 10,
    "tree": 12,
    "bus_stop": 17,
    "subway_entrance": 26,
    "bicycle_rental": 21,
    "viewpoint": 19,
    "drinking_water": 16,
    "bicycle_repair_station": 19,
}


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def packed(obj):
    return json.dumps(
        obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ).encode()


def select():
    if not RAW.exists():
        return json.loads(gzip.decompress((SOURCE / "street.json.gz").read_bytes()))[
            "nodes"
        ]
    record = next(x for x in read(SOURCE / "inputs.json") if x["file"] == RAW.name)
    with RAW.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != record["sha256"]:
            raise ValueError("Wrong map snapshot")
    tags = [(key, value) for key, opts in KEYS.items() for value in opts]
    nodes = osm.FileProcessor(RAW, osm.osm.NODE).with_filter(
        osm.filter.TagFilter(*tags)
    )
    rows = []
    for n in nodes:
        kind = next(
            n.tags[k] for k, allowed in KEYS.items() if n.tags.get(k) in allowed
        )
        if not n.location.valid() or n.tags.get("access") in ("private", "no"):
            continue
        info = 0
        if kind == "crossing":
            if (
                n.tags.get("crossing") in ("no", "unmarked", "informal")
                or n.tags.get("crossing:markings") == "no"
            ):
                continue
            info = int(
                n.tags.get("crossing") == "traffic_signals"
                or n.tags.get("crossing:signals") == "yes"
            )
        if kind == "subway_entrance":
            number = n.tags.get("ref", "")
            if number.isascii() and number.isdecimal() and len(number) <= 2:
                info = int(number)
        if kind == "bus_stop":
            info = int(n.tags.get("shelter") == "yes")
        rows.append([n.id, n.location.lon, n.location.lat, kind, info])
    return rows


def main():
    rows = select()
    ll = np.array([(x, y) for _, x, y, *_ in rows])
    index = cKDTree(ll)
    keep = set()
    groups = {}
    count = 0
    for file in sorted((DB / "stages").glob("kr-*.json")):
        stage = read(file)
        lon, lat = stage["origin"]
        line = sh.LineString(stage["path"])
        projection = Transformer.from_crs(
            "EPSG:4326",
            f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m",
            always_xy=True,
        )
        reach = np.linalg.norm(np.asarray(stage["path"]), axis=1).max() + 30
        candidates = np.array(
            sorted(index.query_ball_point([lon, lat], reach / 80500)), dtype=np.int32
        )
        if candidates.size == 0:
            continue
        x, y = projection.transform(ll[candidates, 0], ll[candidates, 1])
        nearby = sh.dwithin(
            line, sh.points(x, y), [RADIUS[rows[j][3]] for j in candidates]
        )
        info = stage["info"]
        key = info["group"]
        if key not in groups:
            groups[key] = read(DB / "osm" / (key + ".json"))
        group = groups[key]
        # Only paint the road if the crossing shares an actual source node
        # with it. Distances alone confuse parallel quays and overhead roads.
        hosts = {}
        for k in range(info["first"], info["last"] + 1):
            s = group["m"][k] - info["start"]
            hosts.setdefault(group["nodes"][k], []).append(round(s, 3))
        a, b = info["first"], info["last"]
        px, py = np.array(group["points"][a:b + 1]).T
        original = sh.LineString(np.column_stack(projection.transform(px, py)))
        chain = np.r_[0., np.cumsum(np.linalg.norm(np.diff(original.coords, axis=0), axis=1))]
        found = []
        for i in np.flatnonzero(nearby):
            j = int(candidates[i])
            keep.add(j)
            node, _, _, kind, detail = rows[j]
            at = original.project(sh.Point(x[i], y[i]))
            segment = max(0, min(len(chain)-2, int(np.searchsorted(chain, at))-1))
            way = group["ways"][a + segment]
            road = group["edges"][str(way)]["highway"]
            found.append(
                [node, round(float(x[i]), 2), round(float(y[i]), 2),
                 kind, detail, way, road, *hosts.get(node, [])]
            )
        path = DB / "terrain" / file.name
        doc = read(path)
        doc.pop("street", None)
        if found:
            doc["street"] = sorted(found)
            count += len(found)
        path.write_bytes(packed(doc))
    selected = sorted(rows[i] for i in keep)
    (Path("work") / "street.json.gz").write_bytes(
        gzip.compress(
            packed(
                {
                    "credit": "© OpenStreetMap contributors · ODbL 1.0",
                    "keys": ["node", "longitude", "latitude", "kind", "detail"],
                    "nodes": selected,
                }
            ),
            compresslevel=6,
            mtime=0,
        )
    )
    print(
        "nodes",
        len(selected),
        "stage references",
        count,
        Counter(p[3] for p in selected),
    )


if __name__ == "__main__":
    main()
