# SPDX-License-Identifier: MIT
"""성수대교에서 물 건너 보이는 OSM 건물의 경량 보조 자료를 만든다.

저장소 루트에서 tools/korea/geo/requirements.txt 환경을 사용한다.
    nice -n 14 python tools/korea/geo/seongsu-blocks.py --pbf /path/to/korea.osm.pbf
    nice -n 14 python tools/korea/geo/seongsu-blocks.py --pbf /path/to/korea.osm.pbf --check

원본 주소와 SHA-256은 data/korea/inputs.json에 있다. 웹 빌드에는 PBF가 필요 없다.
기존 서울 지도와 320개 원경 건물을 바꾸지 않고 별도 ODbL 자료 하나만 기록한다.
"""

import argparse
import hashlib
import json
import math
from collections import Counter
from pathlib import Path

import numpy as np
import osmium as osm
import shapely as sh
from bake import xyproj
from survey import number

ROOT = Path(__file__).resolve().parents[3]
DB = ROOT / "public/korea/db"
OUT = ROOT / "src/korea/places/seongsu-blocks.js"
LIMIT = 344


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def candidates(pbf):
    """Skip untagged heights. The visual roof comes from the measured height
    or the same 3.28 m per storey used by the wider Han survey."""
    ways = (
        osm.FileProcessor(pbf)
        .with_locations("flex_mem")
        .with_filter(osm.filter.EntityFilter(osm.osm.WAY))
        .with_filter(osm.filter.KeyFilter("height", "building:levels"))
    )
    for way in ways:
        if len(way.nodes) < 4 or not way.is_closed():
            continue
        at = way.nodes[0].location
        if not at.valid() or not (127.006 < at.lon < 127.091 and 37.512 < at.lat < 37.569):
            continue
        if way.tags.get("building") in (None, "construction", "ruins", "roof", "no"):
            continue
        metres = number(way.tags.get("height"), 0)
        height = metres or 3.28 * number(way.tags.get("building:levels"), 0)
        if not (17 <= height < 400 and all(q.location.valid() for q in way.nodes)):
            continue
        yield way.id, height, int(bool(metres)), [(q.lon, q.lat) for q in way.nodes]


def select(rows):
    """Use a shared world survey, tested against the actual water polygon.
    The budget favours legible profiles in the heading of the eastbound POV."""
    portal = read(DB / "seoul/river.json")
    stage = read(DB / "stages/kr-river-01.json")
    dem = read(DB / "terrain/kr-river-01.json")
    other = read(DB / "seoul/kr-cross-03.json")
    origin = next(p for p in portal["corridor"]["passages"] if p["name"] == "성수대교")
    project = xyproj(*stage["origin"])
    route = sh.LineString(stage["path"])
    camera = np.array(origin["xy"])
    along = np.array(route.interpolate(origin["s"] + 300).coords[0]) - camera
    along /= np.linalg.norm(along)
    north = np.array([-along[1], along[0]])
    used = {r[7] for p in (portal, other) for k in ("skyline", "buildings") for r in p[k]}
    han = max(
        (sh.Polygon(p["rings"][0], p["rings"][1:]) for p in dem["water"] if p["kind"] == "river"),
        key=lambda item: item.area,
    )
    sh.prepare(han)
    heights = np.array(dem["grid"]).reshape(dem["height"], dem["width"])
    options = []
    for way, h, measured, outline in rows:
        if way in used:
            continue
        polygon = sh.Polygon(project(outline))
        if not (polygon.is_valid and 100 <= polygon.area < 20000):
            continue
        rect = sh.oriented_envelope(polygon)
        p = np.array(rect.exterior.coords[:4])
        xy = p.mean(axis=0)
        x, n = xy
        u = (xy - camera) @ along
        v = (xy - camera) @ north
        if not (-1520 < u < 3260 and 460 < v < 2690):
            continue
        dist = math.hypot(u, v)
        if dist > 3320 or sh.intersects(han, rect):
            continue
        if sh.LineString([camera, xy]).intersection(han).length < 450:
            continue
        a, b = p[1] - p[0], p[2] - p[1]
        w, d = np.linalg.norm([a, b], axis=1)
        if min(w, d) < 5 or max(w, d) > 150:
            continue
        i, j = round((x - dem["x"]) / dem["dx"]), round((n - dem["n"]) / dem["dx"])
        if not (0 < i < dem["width"] - 1 and 0 < j < dem["height"] - 1):
            continue
        base = max(7.0, float(np.percentile(heights[j - 1 : j + 2, i - 1 : i + 2], 25)) - 8)
        bearing = math.degrees(math.atan2(u - 140, v))
        angular_height = h / (dist + 264)
        priority = angular_height * (1.8 if bearing > 36 else 1.0)
        record = [
            way,
            round(x * 10),
            round(n * 10),
            round(base * 10),
            round(w * 9.6),
            round(d * 9.6),
            round(h * 10),
            round(math.atan2(a[1], a[0]) * 1000),
            measured,
        ]
        options.append((math.floor(bearing / 2), -priority, way, record))
    ranks = Counter()
    ranked = []
    for direction, score, way, row in sorted(options):
        ranked.append((ranks[direction] // (3 if direction >= 18 else 2), score, way, row))
        ranks[direction] += 1
    chosen = []
    centres = [(r[0], r[1]) for r in portal["skyline"]]
    for _, _, _, row in sorted(ranked):
        x, n = row[1] / 10, row[2] / 10
        if any((x - a) ** 2 + (n - b) ** 2 < 15**2 for a, b in centres):
            continue
        chosen.append(row)
        centres.append((x, n))
        if len(chosen) == LIMIT:
            break
    return sorted(chosen)


def transform(records):
    """The two short-range AEQD frames agree after a local rotation and translation.
    Check each converted point against the exact cross-country projection."""
    from pyproj import Transformer

    lon, lat = read(DB / "stages/kr-river-01.json")["origin"]
    inverse = Transformer.from_crs(
        f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m", "EPSG:4326", always_xy=True
    )
    project = xyproj(*read(DB / "stages/kr-cross-03.json")["origin"])
    xy = np.asarray([row[1:3] for row in records]) * 0.1
    target = project(np.column_stack(inverse.transform(*xy.T)))
    a = xy - xy.mean(axis=0)
    b = target - target.mean(axis=0)
    angle = round(
        math.atan2(float(np.sum(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0])), float((a * b).sum())), 10
    )
    c, s = math.cos(angle), math.sin(angle)
    moved = xy @ np.array([[c, s], [-s, c]])
    t = np.round((target - moved).mean(axis=0), 4)
    error = float(np.linalg.norm(moved + t - target, axis=1).max())
    assert error < 0.02, error
    return [float(t[0]), float(t[1]), angle]


def generate(pbf):
    meta = next(r for r in read(ROOT / "data/korea/inputs.json") if r["file"] == "korea.osm.pbf")
    with pbf.open("rb") as f:
        digest = hashlib.file_digest(f, "sha256").hexdigest()
    if digest != meta["sha256"]:
        raise ValueError(f"Use {meta['url']} with SHA-256 {meta['sha256']}")
    records = select(candidates(pbf))
    assert len(records) == len({r[0] for r in records}) == LIMIT
    assert all(abs(r[1]) < 100000 and abs(r[2]) < 100000 for r in records)
    cross = transform(records)
    encode = lambda row: json.dumps(row, separators=(",", ":"))
    text = f"""// SPDX-License-Identifier: ODbL-1.0
// © OpenStreetMap contributors · https://www.openstreetmap.org/copyright
// https://opendatacommons.org/licenses/odbl/1-0/ · Geofabrik {meta["snapshotUTC"]}
// DEM datum from the public-domain Skadi terrain grid. Sources in data/korea/inputs.json.
// Regenerate with python tools/korea/geo/seongsu-blocks.py --pbf /path/to/korea.osm.pbf
// [east,north,yaw] in m,m,rad from the river AEQD frame to kr-cross-03.
export const seongsuTransform={encode(cross)}
// [OSM way, east dm, north dm, base dm, width dm, depth dm, height dm, yaw mrad, hasHeightTag]
export const seongsuBlocks=[
"""
    text += ",\n".join(encode(row) for row in records) + "\n]\n"
    assert len(text.encode()) < 20000
    print(
        f"{len(records)} buildings, {sum(r[-1] for r in records)} height tags, "
        f"{len(text.encode())} bytes, SHA-256 {hashlib.sha256(text.encode()).hexdigest()}"
    )
    return text


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--pbf", type=Path, required=True)
    args = parser.parse_args()
    result = generate(args.pbf)
    if args.check:
        if OUT.read_text(encoding="utf-8") != result:
            raise SystemExit("Seongsu OSM survey differs")
    else:
        OUT.write_text(result, encoding="utf-8")
