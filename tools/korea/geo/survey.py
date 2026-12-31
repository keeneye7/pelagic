"""Position physical riverside features and national sights from the dated PBF.

There are two different kinds of distance: 's' is a station on the conditioned
horizontal game route, 'distance' is lateral distance to that route. Neither
comes from video timing. Geometry identifiers give an audit trail back to OSM.
"""

import gzip
import json
import re
from collections import Counter
from pathlib import Path

import numpy as np
import shapely as sh
from bake import base, get, out, xyproj
from catalogue import inverse
from shapely.ops import substring
from shapely.strtree import STRtree

# Only the paired road or rail centre lines are used here. The centre of a
# bridge footprint is out over the river and is not the point a rider passes.
PASSAGES = {
    "동작대교": (931397910, 931397909),
    "반포대교": (674432572, 37928409),
    "한남대교": (524280032, 59054221),
    "동호대교": (59054230, 174699387),
    "성수대교": (59079493, 59079477),
    "영동대교": (475470487, 46676455),
    "청담대교": (565664983, 202271434),
    "탄천2고가교": (59228755, 46709843),
    "청담2교": (46709880,),
    "청담1교": (46709878,),
    "잠실대교": (844484886, 86096529),
    "잠실철교": (628671356, 176922091),
    "올림픽대교": (85983771, 85983767),
    "천호대교": (37928440, 172203061),
    "구천면로": (629984107,),
}
# Additional elevated roads, separated rail lines and service walks. The ten
# original Han bridge axes are rendered by the existing landmark meshes.
MAIN_DECK = {
    way
    for name, ways in PASSAGES.items()
    if name not in {"동작대교", "탄천2고가교", "청담2교", "청담1교", "구천면로"}
    for way in ways
}
DOUBLE_RAIL = {640794437, 640473001, 787102145}
RIVERSIDE = {
    "information": {"guidepost": "guidepost", "map": "guidepost", "board": "guidepost"},
    "highway": {"crossing": "crossing", "street_lamp": "lamp", "elevator": "elevator", "stop": "stop"},
    "amenity": {
        "bench": "bench",
        "toilets": "restroom",
        "drinking_water": "water",
        "shelter": "shelter",
        "bicycle_parking": "bicycle_parking",
        "bicycle_rental": "rental",
        "bicycle_repair_station": "repair",
    },
    "leisure": {"picnic_table": "table"},
    "natural": {"tree": "tree"},
    "barrier": {"bollard": "bollard"},
}
LIMITS = {
    "lighthouse": 500,
    "viewpoint": 500,
    "peak": 1500,
    "weir": 1500,
    "stop": 120,
    "guidepost": 120,
}
ACCESS = {"private", "no", "customers", "military", "permit"}


def assign(t):
    if t.get("access") in ACCESS:
        return None
    if t.get("man_made") == "lighthouse":
        return "lighthouse"
    if t.get("natural") in {"peak", "saddle"} and t.get("name"):
        return "peak"
    if t.get("waterway") in {"dam", "weir"}:
        return "weir"
    if t.get("information") in {"guidepost", "board", "map"}:
        return "guidepost"
    if t.get("tourism") == "viewpoint":
        return "viewpoint"
    if (
        t.get("amenity") in {"drinking_water", "shelter", "bicycle_repair_station"}
        or t.get("highway") == "rest_area"
        or t.get("tourism") == "picnic_site"
    ):
        return "stop"
    return None


def category(tags):
    for k, items in RIVERSIDE.items():
        if tags.get(k) in items:
            return items[tags[k]]
    return None


def number(tag, default):
    m = re.fullmatch(r"\s*(\d+(?:\.\d+)?)\s*(?:m)?\s*", str(tag))
    return float(m[1]) if m else default


def point(q):
    return [round(q.x, 2), round(q.y, 2)]


def samples(line, spacing=15):
    # Densify long approaches without moving measured curvature controls.
    axis = line.simplify(0.3).segmentize(spacing)
    p = np.asarray(axis.coords).round(2)
    return p[np.r_[True, np.linalg.norm(np.diff(p, axis=0), axis=1) > 0.05]].tolist()


def river_feature(i, tags):
    if i.startswith("n"):
        return category(tags) is not None
    return "highway" in tags or "railway" in tags


def geo(ref, coords):
    return sh.Point(coords) if ref.startswith("n") else sh.LineString(coords)


def public_data():
    source = Path("work/field.ndjson")
    if not source.is_file():
        with gzip.open("work/field.json.gz", "rt", encoding="utf-8") as stream:
            return json.load(stream)
    places = {}
    with source.open(encoding="utf-8") as stream:
        for row in stream:
            ref, tags, coords = json.loads(row)
            if tags.get("access") in ACCESS:
                continue
            x, y = coords if ref.startswith("n") else coords[0]
            riverside = 126.935 < x < 127.15 and 37.492 < y < 37.565 and river_feature(ref, tags)
            if not (riverside or assign(tags)):
                continue
            keep = (
                "name",
                "highway",
                "bridge",
                "bridge:name",
                "tunnel",
                "layer",
                "railway",
                "lanes",
                "width",
                "surface",
                "crossing",
                "barrier",
                "leisure",
                "natural",
                "amenity",
                "tourism",
                "information",
                "waterway",
                "man_made",
                "ele",
                "ramp",
                "ramp:bicycle",
                "incline",
                "area",
            )
            selected = {k: tags[k] for k in keep if k in tags}
            if (
                category(tags)
                and not assign(tags)
                and category(tags) not in {"elevator", "guidepost", "crossing"}
            ):
                selected.pop("name", None)
            if ref.startswith("w") and selected.get("highway") == "service":
                selected.pop("name", None)
            places[ref] = [selected, coords]
    return places


def crossing_table(doc, field):
    line = sh.LineString(doc["path"])
    project, inv = xyproj(*doc["origin"]), inverse(doc["origin"])
    rows = []
    for name, ways in PASSAGES.items():
        crossings = []
        for w in ways:
            route = sh.LineString(project(field["w" + str(w)][1]))
            p = route.intersection(line)
            assert p.geom_type in {"Point", "MultiPoint"} and not p.is_empty, (name, w, p.wkt)
            crossings.append(sorted(round(line.project(a), 2) for a in sh.get_parts(p)))
        # The stream bends around the Tancheon viaduct. Both crossings of a
        # single way matter. Averaging them would put a bridge on empty land.
        for order, spans in enumerate(zip(*crossings, strict=True), 1):
            s = round(sum(spans) / len(spans), 2)
            p = line.interpolate(s)
            gps = [round(a, 7) for a in inv.transform(p.x, p.y)]
            rows.append(
                {
                    "name": name,
                    "order": order,
                    "s": s,
                    "xy": point(p),
                    "gps": gps,
                    "wayIds": list(ways),
                    "crossings": spans,
                }
            )
    return sorted(rows, key=lambda row: row["s"])


def overpass(ref, t, q, line):
    if (
        t.get("bridge") not in {"yes", "viaduct"}
        or t.get("tunnel") not in (None, "no")
        or t.get("layer", "").startswith("-")
    ):
        return None
    way = int(ref[1:])
    if way in MAIN_DECK or way in DOUBLE_RAIL:
        return None
    if q.is_ring or t.get("area") == "yes":
        return None
    intersection = q.intersection(line)
    if intersection.is_empty or intersection.geom_type not in {"Point", "MultiPoint"}:
        return None
    if t.get("railway") in {"rail", "subway"}:
        if way not in {787102146, 65370644}:
            return None
        kind = "rail"
    elif t.get("highway", "").endswith("_link"):
        kind = "ramp"
    elif t.get("highway") in {"primary", "secondary", "trunk", "tertiary"}:
        kind = "road"
    elif t.get("highway") in {"footway", "path", "steps", "cycleway", "pedestrian"}:
        # Sidewalks crossing in the carriageway envelope are already rendered.
        if way not in {1419166020, 1419166021}:
            return None
        kind = "footbridge"
    else:
        return None
    defaults = {"rail": 7.8, "footbridge": 3.1, "road": 10.8, "ramp": 5.2}
    lanes = number(t.get("lanes"), 0)
    width = number(t.get("width"), 3.25 * lanes + 1.15 if lanes else defaults[kind])
    points = sh.get_parts(intersection)
    positions = [q.project(p) for p in points]
    stations = sorted(round(line.project(p), 2) for p in points)
    segment = substring(q, max(0, min(positions) - 126), min(max(positions) + 126, q.length))
    if segment.length < 6:
        return None
    name = t.get("bridge:name", t.get("name", ""))
    return {
        "name": name,
        "kind": kind,
        "wayIds": [way],
        "s": stations[0],
        "crossings": stations,
        "axis": samples(segment),
        "width": round(width, 1),
        "layer": int(number(t.get("layer"), 1)),
    }


def local_path(ref, t, q, band):
    h = t.get("highway")
    if h not in {"footway", "path", "cycleway", "pedestrian", "steps"} or t.get("area") == "yes":
        return
    if t.get("layer", "").startswith("-") or t.get("tunnel") not in (None, "no"):
        return
    if t.get("bridge") not in (None, "no") and t.get("layer") not in (None, "0"):
        return
    kind = {"path": "footway", "pedestrian": "footway"}.get(h, h)
    if (
        t.get("ramp") == "yes"
        or t.get("ramp:bicycle") == "yes"
        or t.get("incline")
        or t.get("bridge") == "yes"
    ) and h != "steps":
        kind = "ramp"
    if int(ref[1:]) in {1419166020, 1419166021}:
        return
    fallback = {"steps": 2, "footway": 2.1, "cycleway": 3.3, "ramp": 2.6}[kind]
    width = round(min(7.0, max(0.9, number(t.get("width"), fallback))), 1)
    for part in sh.get_parts(q.intersection(band)):
        if part.geom_type != "LineString" or part.length < 7:
            continue
        yield {"kind": kind, "width": width, "axis": samples(part), "wayIds": [int(ref[1:])]}


def urban(doc, field, refs, ids, used):
    project = xyproj(*doc["origin"])
    base_line = sh.LineString(doc["path"])
    band = base_line.simplify(0.5).buffer(94)
    source_ways = set(get(base / "osm" / (doc["info"]["group"] + ".json"))["ways"])
    passages = crossing_table(doc, field)
    used.update("w" + str(w) for row in passages for w in row["wayIds"])
    signs = []
    decks = []
    paths = []
    for i in ids:
        ref = refs[i]
        t, p = field[ref]
        if ref.startswith("n"):
            kind = category(t)
            if not kind:
                continue
            a = sh.Point(project([p])[0])
            distance = a.distance(base_line)
            if distance > (17 if kind in {"crossing", "stop", "bollard"} else 72):
                continue
            station = base_line.project(a)
            signs.append(
                {
                    "kind": kind,
                    "id": ref,
                    "xy": point(a),
                    "s": round(station, 2),
                    "name": t.get("name", ""),
                }
            )
            used.add(ref)
            continue
        if int(ref[1:]) in source_ways or not river_feature(ref, t):
            continue
        q = sh.LineString(project(p))
        if not q.intersects(band):
            continue
        deck = overpass(ref, t, q, base_line)
        if deck:
            decks.append(deck)
            used.add(ref)
        for entry in local_path(ref, t, q, band):
            paths.append(entry)
            used.add(ref)
    return {
        "passages": passages,
        "decks": sorted(decks, key=lambda r: r["s"]),
        "paths": paths,
        "signs": sorted(signs, key=lambda r: r["s"]),
    }


def sight_candidates(doc, field, refs, ids):
    route = sh.LineString(doc["path"])
    project = xyproj(*doc["origin"])
    candidates = []
    for i in ids:
        ref = refs[i]
        tags, coords = field[ref]
        kind = assign(tags)
        if kind is None:
            continue
        q = sh.transform(geo(ref, coords), project)
        pt = q.centroid
        axis = None
        if kind == "weir" and q.geom_type == "LineString":
            if q.is_ring:
                # A closed outline describes a dam polygon. Keep its centre
                # for signage. Never draw the polygon as a second water edge.
                pt = sh.Polygon(q).centroid
            elif 8 < q.length < 1800:
                axis = samples(q, 32)
                pt = q.interpolate(0.5, normalized=True)
        if kind == "weir" and q.geom_type == "Point" and not tags.get("name"):
            continue
        distance = route.distance(pt)
        if distance > LIMITS[kind]:
            continue
        s = route.project(pt)
        name = tags.get("name", "")
        row = {
            "id": ref,
            "name": name,
            "kind": kind,
            "distance": round(distance, 1),
            "s": round(s, 2),
            "xy": point(pt),
        }
        if axis:
            row["axis"] = axis
        if kind == "peak" and tags.get("ele"):
            altitude = number(tags["ele"], None)
            if altitude is not None:
                row["elevation"] = altitude
        candidates.append(row)
    # Give scarce landforms a turn before filling the remaining local budget.
    ranked = sorted(
        candidates, key=lambda t: (not bool(t["name"]), t["distance"] / LIMITS[t["kind"]], t["id"])
    )
    selected = []
    priorities = ["lighthouse", "weir", "viewpoint", "peak", "guidepost", "stop"]
    for quota in range(1, 21):
        for kind in priorities:
            same = [q for q in selected if q["kind"] == kind]
            if len(same) >= quota:
                continue
            choice = next(
                (
                    c
                    for c in ranked
                    if c["kind"] == kind
                    and not any(
                        abs(c["s"] - q["s"]) < 70
                        or (c["name"] and c["name"] == q["name"] and abs(c["s"] - q["s"]) < 800)
                        for q in same
                    )
                ),
                None,
            )
            if choice:
                selected.append(choice)
            if len(selected) == 20:
                break
        if len(selected) == 20:
            break
    return sorted(selected, key=lambda q: q["s"])


def main():
    field = public_data()
    refs = sorted(field)
    geos = STRtree([geo(r, field[r][1]) for r in refs])
    used = set()
    counts = Counter()
    for filename in sorted((base / "stages").glob("*.json")):
        doc = get(filename)
        inv = inverse(doc["origin"])
        xy = np.asarray(doc["path"])
        x, y = inv.transform(*xy.T)
        rect = sh.box(x.min() - 0.021, y.min() - 0.018, x.max() + 0.021, y.max() + 0.018)
        ids = sorted(geos.query(rect, predicate="intersects"))
        sights = sight_candidates(doc, field, refs, ids)
        used.update(row["id"] for row in sights)
        counts.update(r["kind"] for r in sights)
        terrain_path = base / "terrain" / filename.name
        terrain = get(terrain_path)
        terrain["sights"] = sights
        out(terrain_path, terrain)
        if doc["id"] in {"kr-river-01", "kr-cross-03"}:
            name = "river" if doc["id"] == "kr-river-01" else doc["id"]
            path = base / "seoul" / f"{name}.json"
            pack = get(path)
            detail = urban(doc, field, refs, ids, used)
            pack["corridor"] = detail
            out(path, pack)
            print(name, {k: len(v) for k, v in detail.items()})
    selected = {i: field[i] for i in sorted(used)}
    blob = json.dumps(selected, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    Path("work/field.json.gz").write_bytes(gzip.compress(blob, mtime=0, compresslevel=7))
    print("National sights", counts, "unique OSM references", len(used))


if __name__ == "__main__":
    main()
