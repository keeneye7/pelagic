"""Check geodesics, elevation joins, source provenance and wet-area topology.

The default mode checks the recorded, readable reports and never writes.
Use --report or --manifest to emit a replacement to stdout after review.
"""

import argparse
import gzip
import hashlib
import json
import os
from collections import Counter
from pathlib import Path

import numpy as np
import shapely as sh
from pyproj import Geod, Transformer
from shapely.geometry import LineString, Point, Polygon, box

REPO = Path(__file__).resolve().parents[3]
SOURCE = REPO / "data/korea"
DB = REPO / "public/korea/db"
EARTH = Geod(ellps="WGS84")


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def inventory():
    data = [
        p
        for p in SOURCE.rglob("*")
        if p.is_file()
        and p.name != "manifest.json"
        and p.suffix in {".json", ".geojson", ".gz", ".npz"}
    ]
    data.extend(p for p in DB.rglob("*") if p.suffix in {".json", ".txt"} and p.is_file())
    rows = {}
    for path in sorted(data):
        with path.open("rb") as stream:
            sha = hashlib.file_digest(stream, "sha256").hexdigest()
        rows[path.relative_to(REPO).as_posix()] = {"bytes": path.stat().st_size, "sha256": sha}
    return rows


def wgs84(origin):
    lon, lat = origin
    spec = f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m"
    return Transformer.from_crs(spec, 4326, always_xy=True)


def check_landmarks(key, transform, anchors):
    district = DB / "seoul" / f"{key}.json"
    if not district.is_file():
        return 0.0
    data = read(district)
    errors = []
    for item in data["landmarks"]:
        assert all(str(way) in anchors for way in item["ways"]), item["name"]
        point = transform.transform(*item["xy"])
        gap = EARTH.inv(*item["gps"], *point)[2]
        assert gap < 0.04, (key, item["name"], gap)
        errors.append(gap)
        if "axis" in item:
            arr = np.asarray(item["axis"])
            assert np.linalg.norm(arr[len(arr) // 2] - item["xy"]) < 0.025
            spacing = np.linalg.norm(np.diff(arr, axis=0), axis=1)
            assert 13 < spacing.min() <= spacing.max() < 21
    return max(errors)


def water(key, tile, stats):
    x, n, dx, width, height = (tile[k] for k in ("x", "n", "dx", "width", "height"))
    assert dx == 105 and width * height == len(tile["grid"]) and tile["missing"] == 0, key
    rect = box(x, n, x + dx * (width - 1), n + dx * (height - 1))
    stats["gridSamples"] += width * height
    flags = set()
    for area in tile["water"]:
        rings = area["rings"]
        assert all(len(r) >= 4 and r[0] == r[-1] for r in rings)
        shape = Polygon(rings[0], rings[1:])
        assert shape.is_valid and rect.covers(shape), key
        assert shape.exterior.is_ccw and all(not r.is_ccw for r in shape.interiors)
        name = area["kind"]
        assert name in {"sea", "river", "lake"}
        if name == "sea":
            assert area["y"] == 0
        flags.add(name)
        stats["holes"] += len(rings) - 1
        stats[name + "Polygons"] += 1
    for name in sorted(flags):
        stats[name + "Stages"] += 1
    if key.split("-")[1] in {"jeju", "gangwon", "gyeongbuk"}:
        assert "sea" in flags, key


def check_sights(tile, field, curve, summary):
    limits = {
        "lighthouse": 500,
        "viewpoint": 500,
        "peak": 1500,
        "weir": 1500,
        "stop": 120,
        "guidepost": 120,
    }
    rows = tile["sights"]
    assert 1 <= len(rows) <= 20
    for spot in rows:
        assert spot["id"] in field
        q = Point(spot["xy"])
        assert 0 <= spot["s"] <= curve.length + 0.01
        distance = q.distance(curve.interpolate(spot["s"]))
        assert distance < limits[spot["kind"]] + 0.02
        assert abs(spot["distance"] - distance) <= 0.065
        summary["sights"] += 1


def check_network(rows, curve, projection, network):
    # The primary segment follows the full original OSM way. Neighbouring
    # roads may meet only at an actual shared node, even on stacked decks.
    for deck in rows:
        points = network[deck["wayIds"][0]]
        for end in (0, -1):
            exact = Point(projection.transform(*points[end][1:]))
            assert exact.distance(Point(deck["axis"][end])) < 0.008
        assert [a["end"] for a in deck["approaches"]] == [0, -1]
        for link in deck["approaches"]:
            end = link["end"]
            assert link["axis"][0] == deck["axis"][end]
            node = points[end][0]
            raw = []
            for way in link["wayIds"]:
                section = network[way]
                if section[-1][0] == node:
                    section = section[::-1]
                assert section[0][0] == node, way
                node = section[-1][0]
                raw.extend(q[1:] for q in section)
            host = link.get("host", link.get("terminalWayId"))
            if host is not None:
                assert node in {q[0] for q in network[host]}
            if link["kind"] == "join":
                assert not raw and len(link["axis"]) == 1 and host is not None
                continue
            axis = LineString(link["axis"])
            assert axis.distance(curve) > 6, deck["wayIds"]
            mapped = LineString(np.column_stack(projection.transform(*np.asarray(raw).T)))
            assert np.max(sh.distance(mapped, sh.points(link["axis"]))) < 0.315


def check_skyline(doc, projection, curve, towers):
    south = {q[7] for q in doc["buildings"]}
    blocks = doc["skyline"]
    assert len(blocks) == len(towers) and set(towers).isdisjoint(south)
    assert {r[7] for r in blocks} == set(towers)
    water = sh.union_all([Polygon(r) for r in doc["river"]])
    footprints = [Polygon(towers[r[7]]) for r in blocks]
    projected = sh.transform(footprints, lambda xy: np.column_stack(projection.transform(*xy.T)))
    centres = sh.get_coordinates(sh.centroid(sh.oriented_envelope(projected)))
    assert np.max(np.linalg.norm(centres - np.asarray(blocks)[:, :2], axis=1)) < 0.071
    for row in blocks:
        assert row[8] == 1
        point = Point(row[:2])
        observer = curve.interpolate(curve.project(point))
        ray = LineString([observer, point])
        assert 865 < ray.length <= 2101
        assert not point.within(water) and ray.intersection(water).length > 310


def check_river(filename, field, curve, origin, summary, towers, network):
    doc = read(DB / "seoul" / filename)
    segment = doc["corridor"]
    lon, lat = origin
    projection = Transformer.from_crs(
        4326, f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m", always_xy=True
    )
    assert len({tuple(b[:2]) for b in doc["buildings"]}) == len(doc["buildings"])
    assert len(segment["passages"]) == 18
    check_network(segment["decks"], curve, projection, network)
    check_skyline(doc, projection, curve, towers)
    summary["networkConnections"] += sum(len(r["approaches"]) for r in segment["decks"])
    if filename == "river.json":
        for r in segment["decks"]:
            for link in r["approaches"]:
                summary["river" + link["kind"].capitalize() + "Links"] += 1
    for row in segment["passages"]:
        xy = Point(projection.transform(*row["gps"]))
        assert xy.distance(curve.interpolate(row["s"])) < 0.01
        assert len(row["wayIds"]) == len(row["crossings"])
        for way, station in zip(row["wayIds"], row["crossings"], strict=True):
            raw = field["w" + str(way)][1]
            coords = np.column_stack(projection.transform(*np.asarray(raw).T))
            assert LineString(coords).distance(curve.interpolate(station)) < 0.006
    for deck in segment["decks"]:
        axis = LineString(deck["axis"])
        for s in deck["crossings"]:
            assert axis.distance(curve.interpolate(s)) < 0.325
    for path in segment["paths"]:
        assert LineString(path["axis"]).distance(curve) < 95
    for sign in segment["signs"]:
        assert sign["id"] in field
        assert Point(sign["xy"]).distance(curve.interpolate(sign["s"])) <= 72.02
    if filename == "river.json":
        for name, rows in segment.items():
            summary["river" + name.capitalize()] = len(rows)


def check_land(roadside, doc, curve, blocks, summary, regions):
    # Recompute each centre from its WGS84 footprint alone. The renderer
    # stores it in decimetres, so 0.071 m bounds the two-axis rounding.
    lon, lat = doc["origin"]
    project = Transformer.from_crs(
        4326, f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m", always_xy=True
    )
    items = roadside["buildings"]
    assert len(items) <= 480
    assert len({p[7] for p in items}) == len(items)
    group = regions.setdefault(doc["info"]["group"], Counter())
    group["buildings"] += len(items)
    summary["roadsideBuildings"] += len(items)
    summary["roadsideTaggedHeights"] += sum(p[8] for p in items)
    if items:
        footprints = [Polygon(blocks[p[7]]) for p in items]
        local = sh.transform(footprints, lambda q: np.column_stack(project.transform(*q.T)))
        envelopes = sh.oriented_envelope(local)
        centres = sh.get_coordinates(sh.centroid(envelopes))
        observed = np.array(items)[:, :2]
        assert np.max(np.linalg.norm(centres - observed, axis=1)) < 0.071
        assert not sh.dwithin(curve, envelopes, 8).any()
    summary["roadsideStages"] += 1
    sections = roadside["spans"]
    summary["roadsideRuns"] += len(sections)
    summary["roadsideSamples"] += int(np.ceil(curve.length / 50))
    previous = 0
    for a, b, road, left, right, walk, lanes, surface in sections:
        assert a == previous and a < b
        assert walk in (0, 1, 2, 3) and lanes >= 0 and isinstance(surface, str)
        assert road in {"cycleway", "path", "lane", "local", "highway"}
        previous = b
        size = round((b - a) * 10)
        group["metres"] += size
        if walk:
            group["sidewalkMetres"] += size
        for kind in (left, right):
            group[kind] += size
    assert abs(previous - curve.length) <= 0.051


def compact_landscape(rows):
    result = {}
    for key, counts in rows.items():
        length = counts["metres"]
        objects = counts["buildings"]
        walks = counts["sidewalkMetres"]
        covers = {
            name: round(n / (2 * length) * 100, 2)
            for name, n in sorted(counts.items())
            if name not in {"metres", "buildings", "sidewalkMetres"}
        }
        result[key] = {
            "metres": length / 10,
            "buildings": objects,
            "sidewalkMetres": walks / 10,
            "sideCoveragePct": covers,
        }
    return result


def report():
    summary = Counter()
    anchors = read(DB / "seoul/anchors.json")
    with gzip.open(SOURCE / "field.json.gz", "rt", encoding="utf-8") as stream:
        field = json.load(stream)
    summary["fieldSources"] = len(field)
    with gzip.open(SOURCE / "han.json.gz", "rt", encoding="utf-8") as stream:
        han = json.load(stream)
    towers = {q[0]: q[-1] for q in han["towers"]}
    network = {q[0]: q[-1] for q in han["network"]}
    summary["oppositeBankTowers"] = len(towers)
    summary["hanNetworkWays"] = len(network)
    with gzip.open(SOURCE / "land.json.gz", "rt", encoding="utf-8") as stream:
        land = json.load(stream)
    blocks = {r[0]: r[-1] for r in land["buildings"]}
    summary["buildingSources"] = len(blocks)
    summary["landPolygons"] = len(land["regions"])
    summary["walkSources"] = len(land["walk"])
    summary["roadSources"] = len(land["roads"])
    regions = {}
    extreme = Counter()
    totals = Counter()
    points = []
    index = read(DB / "index.json")
    expected_skadi = set()
    for course in index["groups"]:
        key = course["id"]
        expected_skadi.add(key)
        raw = read(SOURCE / "osm" / f"{key}.json")
        line = np.asarray(raw["points"])
        points.append(line)
        legs = EARTH.inv(*line[:-1].T, *line[1:].T)[2]
        assert np.min(legs) > 0, key
        metres = np.r_[0, legs.cumsum()]
        sourceError = np.max(np.abs(metres - raw["m"]))
        assert sourceError < 0.00051 and abs(course["length"] - metres[-1]) <= 0.0051, key
        extreme["stationMetres"] = max(extreme["stationMetres"], sourceError)
        totals["rawMetres"] += course["length"]
        totals["conditionedMetres"] += course["gameLength"]
        summary["courses"] += 1
        summary["osmVertices"] += len(line)
        tail = None
        finish = 0
        for stage in course["stages"]:
            stage_id = stage["id"]
            expected_skadi.add(stage_id)
            doc = read(DB / "stages" / f"{stage_id}.json")
            summary["stages"] += 1
            first, last = doc["info"]["first"], doc["info"]["last"]
            assert first == finish and first < last
            finish = last
            transform = wgs84(doc["origin"])
            xyz = np.asarray(doc["path"])
            gps_error = check_landmarks(
                key if key in {"city", "river", "seoulwest", "bugak", "namsan"} else stage_id,
                transform,
                anchors,
            )
            extreme["landmarkMetres"] = max(extreme["landmarkMetres"], gps_error)
            for i, raw_i in [(0, first), (-1, last)]:
                xy = transform.transform(*xyz[i])
                err = EARTH.inv(*line[raw_i], *xy)[2]
                assert err <= 0.00072, (stage_id, err)
                extreme["endpointMetres"] = max(extreme["endpointMetres"], err)
                previewErr = EARTH.inv(*stage["preview"][i][1:3], *xy)[2]
                assert previewErr <= 0.085, (stage_id, previewErr)
                extreme["previewMetres"] = max(extreme["previewMetres"], previewErr)
            if tail is not None:
                summary["seams"] += 1
                assert tail == doc["pathElevation"][0], stage_id
            tail = doc["pathElevation"][-1]
            tile = read(DB / "terrain" / f"{stage_id}.json")
            water(stage_id, tile, summary)
            check_sights(tile, field, LineString(xyz), summary)
            if key not in {"city", "river", "seoulwest", "bugak", "namsan"}:
                check_land(tile["roadside"], doc, LineString(xyz), blocks, summary, regions)
            if stage_id in ("kr-river-01", "kr-cross-03"):
                filename = "river.json" if stage_id == "kr-river-01" else stage_id + ".json"
                check_river(filename, field, LineString(xyz), doc["origin"], summary, towers, network)
        assert finish == len(line) - 1
    assert (summary["courses"], summary["stages"], summary["seams"]) == (18, 87, 69)
    with np.load(SOURCE / "skadi.npz", allow_pickle=False) as dem:
        assert set(dem.files) == expected_skadi
        for k in sorted(expected_skadi):
            data = dem[k]
            assert data.dtype == np.dtype("<i2") and data.shape[0] == 4
            a, b, c, d = data.astype(np.int32)
            corners = np.asarray([a, a + b, a + c, a + b + c + d])
            assert corners.min() > -32000 and corners.max() < 32000
            summary["terrainLookups" if k.startswith("kr-") else "profileLookups"] += data.shape[1]
    coords = np.concatenate(points)
    return {
        "counts": dict(summary),
        "landscape": compact_landscape(regions),
        "lengthsMetres": {k: round(v, 2) for k, v in totals.items()},
        "wgs84Bounds": [*coords.min(axis=0), *coords.max(axis=0)],
        "maxError": {key: round(float(v), 8) for key, v in extreme.items()},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--manifest", action="store_true")
    group.add_argument("--report", action="store_true")
    args = parser.parse_args()
    if not __debug__:
        raise RuntimeError("Assertions are required. Disable Python optimization.")
    if hasattr(os, "nice"):
        os.nice(10)
    if args.report or args.manifest:
        print(json.dumps(report() if args.report else inventory(), indent=2, ensure_ascii=False))
    else:
        digests = inventory()
        stored = read(SOURCE / "manifest.json")
        changed = sorted(p for p in (stored.keys() | digests.keys()) if stored.get(p) != digests.get(p))
        assert not changed, changed
        results = report()
        assert results == read(SOURCE / "audit.json"), results
        print("OK", len(digests), "files", results["counts"])


if __name__ == "__main__":
    main()
