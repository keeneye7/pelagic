# SPDX-License-Identifier: MIT
# Geographic data is licensed under ODbL-1.0. See README.md and SEOUL.ko.md.
"""Verify or rebuild Pelagic's Seoul route from its pinned Hangang database."""

import gzip
import hashlib
import json
import math
import tempfile
from collections import Counter
from pathlib import Path

import shapely as sg
from pyproj import CRS, Transformer
from shapely.ops import split

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "hangang-source.json.gz"
PUBLIC = ROOT.parents[2] / "public" / "atlas" / "seoul.json"
RELEASE = "2026-12-16.0"
SOURCE_HASH = "be55e37990db2b403cd7b823df040aa9dd4aaccd1fca9159320c67f656e4d1c0"
CITY_HASH = "99a81737741f24bc865fbfd286e5f7b07445994aa2bba17e76763896079ed3fb"
BBOX = 126.905, 37.49, 127.026, 37.556
ORIGIN = [126.97, 37.52]
CRS_LOCAL = CRS.from_proj4("+proj=aeqd +lat_0=37.52 +lon_0=126.97 +ellps=WGS84 +units=m +no_defs")
TO_LOCAL = Transformer.from_crs(4326, CRS_LOCAL, always_xy=True)
CREDIT = {
    "license": "ODbL-1.0",
    "licenseUrl": "https://opendatacommons.org/licenses/odbl/1-0/",
    "credit": "© OpenStreetMap contributors via Overture Maps Foundation, adapted for Pelagic",
    "creditUrl": "https://www.openstreetmap.org/copyright",
    "release": RELEASE,
    "catalog": "https://stac.overturemaps.org/" + RELEASE + "/catalog.json",
    "scope": "Modified OSM-sourced geometry from base/water, buildings/building, transportation/segment. Height estimates and public landmark dimensions described in SEOUL.ko.md.",
}
# GERS prefixes below are unique within this release and window. Pin exact
# geometry IDs and upstream way versions in the local snapshot.
RIDE_KEYS = (
    "135c71e8 519127bf 93bd51b0 c24cafe5 8619013b cf9f2c86 025fba50 "
    "c05dcd35 1121507d ddf70d2c 3e390208 6cd41333 0d5a6b81 80c25bbc f25254cb"
).split()
RIDE_BACKWARDS = {"93bd51b0", "025fba50"}
BRIDGE_KEYS = {
    "hannam": ["5f754349", "68c8ba1a"],
    "banpo": ["16dda27a", "c9b93beb"],
    "dongjak": ["1e7981d6", "48502daa"],
    "hangang": ["eeb81dc2", "d02e4c22", "c37c7696", "f1de21b5"],
    "hangangRail": ["9677cff3", "725197cc", "4422284c", "8030f6f6", "cc12a85d", "ef78650e"],
    "wonhyo": ["22d92b14", "48ace995"],
    "mapo": ["d4476715", "948ba124"],
    "seogang": ["09fc8dea", "c2e2141d"],
}
WALKS = "2a9e6280 faf2819d 4737c79f 82a4f1f6 2349c78a b310375c 4efd9bd0".split()

# OSM object -> stable local ID, label, replacement or estimated height,
# source of that height. An empty value keeps OSM height.
FEATURES = {
    "w64989671": ("63", "63빌딩", 249.58, "Seoul Museum of History"),
    "w874639189": ("parc1", "파크원 타워 1", 318, "Parc.1"),
    "w874639190": ("parc2", "파크원 타워 2", None, "OSM"),
    "w621752526": ("ifc1", "원 IFC", 184.5, "IFC Seoul"),
    "w621752527": ("ifc2", "투 IFC", 175.5, "IFC Seoul"),
    "w621752528": ("ifc3", "쓰리 IFC", 284, "IFC Seoul"),
    "w500362301": ("conrad", "콘래드 서울", 199.4, "IFC Seoul"),
    "w414267182": ("gavit", "가빛섬", 19, "art estimate"),
    "w320797228": ("chavit", "채빛섬", 15, "art estimate"),
    "w320797229": ("solvit", "솔빛섬", 11, "art estimate"),
    "w813097034": ("nodeul", "노들섬 라이브하우스", 13, "art estimate"),
    "r16474080": ("namsan", "남산서울타워", 236.7, "Seoul Future Heritage"),
}


def local(geom):
    return sg.transform(geom, TO_LOCAL.transform, interleaved=False)


def coded(obj):
    return json.dumps(obj, ensure_ascii=False, allow_nan=False, separators=(",", ":")).encode("utf-8")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def pt(p, places=2):
    return [round(float(a), places) for a in p]


def polylist(g):
    if g.geom_type == "Polygon":
        yield g
    elif g.geom_type in ("MultiPolygon", "GeometryCollection"):
        for part in g.geoms:
            yield from polylist(part)


def line_for(key, segments):
    seq = segments[key]["xy"]
    return sg.LineString(seq[::-1] if key in RIDE_BACKWARDS else seq)


def ride_path(segments):
    vertices = []
    ranges = []
    station = 0
    for key in RIDE_KEYS:
        seg = line_for(key, segments)
        if segments[key]["class"] != "cycleway":
            raise ValueError("Check cycleway classification")
        if vertices and vertices[-1] != seg.coords[0]:
            raise ValueError("Disconnected source chain")
        ranges.append([round(station, 2), round(station + seg.length, 2)])
        station += seg.length
        vertices.extend(list(seg.coords)[bool(vertices) :])
    return sg.LineString(vertices), ranges


# Restrict this sample to OSM-sourced geometries, dimension labels and the
# classes needed for scenery. Do not retain arbitrary place names or addresses.
def extract():
    import re

    import overture_kr as ov

    not_scenery = re.compile(
        r"국방|군사|부대|보안|행정|기관|경찰|군용|안보|대사관|국가|육군|방위|영사관|공군|국회|법원|검찰|정부|대통령|미군|공관|군인|군무|국립|국영|공사관|사령|정수장|상수도|변전|발전소|소방|영내|국정|송전|구치소|관저|경비|청사|세관|secret|military|embassy|police|barracks|diplomat|garrison|command|defen[sc]e|ministry|substation|consulate|government",
        re.I,
    )
    if (ov.RELEASE, ov.BBOX) != (RELEASE, BBOX):
        raise ValueError("Catalog and region mismatch")
    selected = set(RIDE_KEYS + WALKS + [k for arr in BRIDGE_KEYS.values() for k in arr])
    segments = {}
    river = None
    houses = []

    def geo(f):
        return sg.from_wkb(f["geometry"])

    def sources(f):
        return [row["record_id"] for row in f["sources"]]

    for kind, part, j, table in ov.rows():
        for f in table.to_pylist():
            if not f["sources"] or any(
                s["dataset"] != "OpenStreetMap" or s["license"] != "ODbL-1.0" for s in f["sources"]
            ):
                continue
            ids = sources(f)
            if kind == "water" and "r152336@55" in ids:
                river = sg.set_precision(local(geo(f).intersection(ov.REGION)), 0.01)
            elif kind == "segment":
                k = f["id"][:8]
                if k not in selected:
                    continue
                if k in segments:
                    raise ValueError("Repeat GERS prefix")
                if k in RIDE_KEYS:
                    for rule in f.get("access_restrictions") or []:
                        filt = rule.get("when") or {}
                        if rule["access_type"] != "denied":
                            continue
                        if filt.get("mode") and "bicycle" not in filt["mode"]:
                            continue
                        if filt.get("heading") in (
                            None,
                            "backward" if k in RIDE_BACKWARDS else "forward",
                        ):
                            raise ValueError("Check direction or access restriction")
                line = local(geo(f))
                if k in BRIDGE_KEYS["hangangRail"]:
                    line = line.intersection(river)
                segments[k] = {
                    "id": f["id"],
                    "osm": sorted(set(ids)),
                    "class": f["class"],
                    "xy": [pt(p) for p in line.coords],
                }
            elif kind == "building":
                code = ids[0].split("@")[0]
                cls = f["class"] or ""
                h = f["height"] or 0
                if code not in FEATURES:
                    if f["is_underground"]:
                        continue
                    if cls not in (
                        "commercial",
                        "apartments",
                        "residential",
                        "office",
                        "hotel",
                        "retail",
                    ):
                        continue
                    if not_scenery.search((f["names"] or {}).get("primary") or ""):
                        continue
                houses.append((ids[0], cls, h, f["num_floors"] or 0, local(geo(f))))
    if set(segments) != selected:
        raise ValueError(f"Missing source segments: {selected - set(segments)}")
    if river is None or river.geom_type != "Polygon" or len(river.interiors) != 9:
        raise ValueError("Unexpected Hangang shoreline")
    trace, _ = ride_path(segments)
    sg.prepare(river)
    sg.prepare(trace)
    buildings = []
    # Include taller buildings farther back. Local coverage is denser near
    # the river. Preserve floor-count and height labels as separate attributes.
    for oid, cls, h, floor, g in sorted(houses, key=lambda e: e[0]):
        code = oid.split("@")[0]
        g = max(polylist(sg.make_valid(g)), key=lambda p: p.area, default=None)
        if g is None:
            continue
        if code not in FEATURES:
            if g.area < 56 or river.intersects(g) or trace.distance(g) < 9:
                continue
            if cls == "residential" and g.area < 120 and h < 15:
                continue
            d = river.distance(g)
            if h >= 66 or floor >= 20:
                dmax = 3800
            elif h >= 30 or floor >= 8:
                dmax = 2090
            elif h or floor:
                dmax = 1450
            elif g.area > 390:
                dmax = 1240
            elif g.area > 156:
                dmax = 890
            else:
                dmax = 540
            if d > dmax:
                continue
        g = sg.set_precision(sg.Polygon(g.exterior), 0.05)
        if not g.is_empty and g.geom_type == "Polygon":
            buildings.append([oid, cls, h, floor, [pt(c) for c in list(g.exterior.coords)[:-1]]])
    if not set(FEATURES).issubset({e[0].split("@")[0] for e in buildings}):
        raise ValueError("Missing city landmark")
    rings = [[pt(x) for x in list(ring.coords)[:-1]] for ring in [river.exterior, *river.interiors]]
    raw = {
        "license": CREDIT,
        "bbox": BBOX,
        "origin": ORIGIN,
        "waterOsm": "r152336@55",
        "river": rings,
        "segments": dict(sorted(segments.items())),
        "buildings": buildings,
    }
    data = coded(raw)
    if digest(data) != SOURCE_HASH:
        raise ValueError(
            "Snapshot differs, retaining the existing source. Check versions and original release."
        )
    # Reacquisition is an optional audit. Keep the distributed snapshot intact.
    copy = ov.CACHE / SOURCE.name
    with copy.open("wb") as f:
        with gzip.GzipFile(fileobj=f, filename="", mode="wb", mtime=0, compresslevel=9) as gz:
            gz.write(data)
    print("HTTP range payload", ov.bytes_read, "bytes excluding STAC index and cache hits")
    print(len(buildings), "selected footprints. Source sha256 (uncompressed)", digest(data))
    return copy


BRIDGES = {
    "hannam": ("한남대교", "road", 48),
    "banpo": ("반포대교·잠수교", "double-deck", 26),
    "dongjak": ("동작대교", "road-metro", 40),
    "hangang": ("한강대교", "twin-arch", 38),
    "hangangRail": ("한강철교", "rail-truss", 53),
    "wonhyo": ("원효대교", "box-girder", 20),
    "mapo": ("마포대교", "road", 44),
    "seogang": ("서강대교", "arch", 29),
}


def mean(points):
    n = len(points)
    return tuple(sum(v) / n for v in zip(*points))


def south_first(line):
    return line if line.coords[0][1] < line.coords[-1][1] else sg.reverse(line)


def extend(points, front, back):
    def extra(a, b, d):
        m = d / math.dist(a, b)
        return (a[0] + m * (a[0] - b[0]), a[1] + m * (a[1] - b[1]))

    return [extra(points[0], points[1], front), *points[1:-1], extra(points[-1], points[-2], back)]


def single_span(lines):
    lo = [g.coords[0] for g in lines]
    hi = [g.coords[-1] for g in lines]
    return [mean(lo), mean(hi)]


def bridge_records(river, trace, ranges, segments):
    for name, keys in BRIDGE_KEYS.items():
        title, kind, width = BRIDGES[name]
        lines = [south_first(line_for(k, segments)) for k in keys]
        wet = []
        for g in lines:
            a = river.intersection(g)
            if a.geom_type == "LineString":
                wet.append(south_first(a))
            elif a.geom_type == "MultiLineString":
                wet.append(south_first(max(a.geoms, key=lambda p: p.length)))
            else:
                raise ValueError("No river crossing")
        if name == "hangang":
            axis = single_span(lines[:2]) + single_span(lines[2:])
        elif name in ("hannam", "hangangRail"):
            axis = single_span(wet)
        else:
            axis = single_span(lines)
        # Extend centerlines onto the banks for visual continuity. The optional
        # deck width and style are art notes, not surveyed bridge dimensions.
        left, right = {
            "hangangRail": (102, 218),
            "wonhyo": (65, 205),
            "dongjak": (60, 96),
            "banpo": (51, 113),
            "mapo": (95, 222),
            "hangang": (45, 50),
        }.get(name, (104, 105))
        axis = [pt(p) for p in extend(axis, left, right)]
        line = sg.LineString(axis)
        record = dict(
            id=name,
            name=title,
            axis=axis,
            style=kind,
            width=width,
            waterSpan=round(line.intersection(river).length, 1),
        )
        if name == "banpo":
            nearest = trace.intersection(river)
            a, b = [trace.project(sg.Point(c)) for c in (nearest.coords[0], nearest.coords[-1])]
            record.update(
                lowerDeck=True,
                pathRange=ranges[2],
                crossesAt=round(sum(ranges[2]) * 0.5, 1),
                waterRange=[round(min(a, b), 2), round(max(a, b), 2)],
                lowerAxis=[pt(p) for p in line_for(RIDE_KEYS[2], segments).coords],
                lowerWidth=18,
            )
        else:
            hit = line.intersection(trace)
            if not hit.is_empty:
                if hit.geom_type != "Point":
                    raise ValueError("Unexpected repeated crossing")
                record.update(crossesAt=round(trace.project(hit), 1))
        if name == "hangangRail":
            record["railSpans"] = [
                [pt(p) for p in extend([g.coords[0], g.coords[-1]], 68, 210)] for g in wet
            ]
        yield record


ISLANDS = [
    ("seorae", "서래섬"),
    ("yebit", "예빛섬"),
    ("gavit", "가빛섬"),
    ("chavit", "채빛섬"),
    ("solvit", "솔빛섬"),
    ("nodeul", "노들섬"),
    ("bamseomEast", "밤섬 동쪽"),
    ("bamseomWest", "밤섬 서쪽"),
    ("sandbar", "하중도"),
]


def open_ring(polygon, places=2):
    return [pt(p, places) for p in list(sg.orient_polygons(polygon).exterior.coords)[:-1]]


def water_parts(river):
    # Divide each holed ring once along a meridian through open land. Internal
    # seams are not shoreline. Never triangulate across an island.
    todo = [river]
    result = []
    while todo:
        a = todo.pop()
        if not a.interiors:
            result.append(a)
            continue
        h = max((sg.Polygon(r) for r in a.interiors), key=lambda g: g.area)
        x = round(h.representative_point().x, 2)
        line = sg.LineString([(x, -12000), (x, 12000)])
        parts = list(polylist(split(a, line)))
        if len(parts) < 2:
            raise ValueError("Island cut failed")
        todo.extend(parts)
    out = []
    for g in sorted(result, key=lambda p: (*p.bounds, p.area)):
        p = sg.set_precision(g, 0.01)
        if p.geom_type != "Polygon" or p.interiors:
            raise ValueError("Bad water ring")
        out.append(open_ring(p))
    return out


def islands(river):
    for (key, name), r in zip(ISLANDS, river.interiors, strict=True):
        p = sg.Polygon(r)
        yield dict(id=key, name=name, xy=pt(p.centroid.coords[0]), ring=open_ring(p))


def densify(trace):
    # Preserve every junction and insert only points on longer source edges.
    return [pt(p) for p in sg.segmentize(trace, 24.0).coords]


def height_for(oid, cls, height, floors, area):
    if oid in FEATURES:
        unused, name, h, source = FEATURES[oid]
        if h is not None:
            return (h, "E" if source == "art estimate" else "P")
    if 2 <= height <= 450:
        return (round(height, 2), "H")
    if 1 <= floors <= 100:
        metres = {"apartments": 2.9, "office": 3.9, "retail": 4.0, "commercial": 3.75}.get(cls, 3.05)
        return (round(floors * metres, 1), "F")
    # Unlabelled building height is a visual approximation. Keep it
    # deterministic across geometry simplification and separate in metadata.
    u = int.from_bytes(hashlib.sha256(oid.encode("ascii")).digest()[:4], "little") / 2**32
    if cls == "apartments":
        h = 2.9 * round(9 + 8 * u + min(5, area / 180))
    elif cls in ("commercial", "retail", "office", "hotel"):
        h = 3.6 * round(2 + 3 * u + min(6, area / 205))
    else:
        h = 3.1 * round(1 + 2 * u + min(3, area / 210))
    return (round(h, 1), "E")


def stock(raw, river, trace):
    buildings = []
    tags = []
    types = []
    landmarks = []
    dropped = Counter()
    sg.prepare(river)
    sg.prepare(trace)
    # Main deck, not the tower structure, is covered by the mapped Namsan
    # footprint. Supply a point above a hill instead of extruding the entire lot.
    for osm, cls, h, floor, points in raw["buildings"]:
        oid = osm.split("@")[0]
        base = sg.Polygon(points)
        if not base.is_valid or base.area < 12:
            raise ValueError("Invalid source footprint")
        height, tag = height_for(oid, cls, h, floor, base.area)
        if oid in FEATURES:
            key, name, unused, source = FEATURES[oid]
            landmark = {
                "id": key,
                "name": name,
                "xy": pt(base.centroid.coords[0]),
                "height": height,
                "heightSource": source,
            }
            if h:
                landmark["mappedHeight"] = h
            landmarks.append(landmark)
            if key == "namsan":
                landmark["baseAltitudeM"] = 243
                landmark["tipAltitudeM"] = 479.7
                continue
            landmark["buildingIndex"] = len(buildings)
        polygon = base.simplify(0.05 if oid in FEATURES else 0.48, preserve_topology=True)
        polygon = sg.set_precision(polygon, 0.1)
        if (
            polygon.geom_type != "Polygon"
            or polygon.is_empty
            or polygon.interiors
            or not polygon.is_valid
        ):
            polygon = base
        if river.intersects(polygon) or trace.distance(polygon) < 8:
            if oid in FEATURES:
                raise ValueError("Landmark overlap")
            dropped["riverOrPath"] += 1
            continue
        buildings.append([height, open_ring(polygon)])
        tags.append(tag)
        types.append(
            {"apartments": "A", "commercial": "C", "retail": "C", "hotel": "H", "office": "O"}.get(
                cls, "R" if cls else "U"
            )
        )
    # Some footprints describe both podiums and taller towers. Keep those
    # combinations, but omit lower volumes completely enclosed by taller ones.
    polys = [sg.Polygon(q) for _, q in buildings]
    tree = sg.STRtree(polys)
    protected = {q["buildingIndex"] for q in landmarks if "buildingIndex" in q}
    keep = []
    for i, g in enumerate(polys):
        hidden = any(
            j != i and buildings[j][0] > buildings[i][0] and polys[j].covers(g) for j in tree.query(g)
        )
        if i not in protected and hidden:
            dropped["hidden"] += 1
        else:
            keep.append(i)
    mapped = {old: new for new, old in enumerate(keep)}
    for lm in landmarks:
        if "buildingIndex" in lm:
            lm["buildingIndex"] = mapped[lm["buildingIndex"]]
    return (
        [buildings[i] for i in keep],
        "".join(tags[i] for i in keep),
        "".join(types[i] for i in keep),
        landmarks,
        dict(dropped),
    )


def build(snapshot=SOURCE):
    source = gzip.decompress(snapshot.read_bytes())
    if digest(source) != SOURCE_HASH:
        raise ValueError("Unexpected source snapshot")
    raw = json.loads(source)
    if raw["origin"] != ORIGIN or raw["license"] != CREDIT:
        raise ValueError("Source revision mismatch")
    segments = raw["segments"]
    river = sg.Polygon(raw["river"][0], raw["river"][1:])
    trace, ranges = ride_path(segments)
    buildings, tags, kinds, landmarks, dropped = stock(raw, river, trace)
    water = water_parts(river)
    bridges = list(bridge_records(river, trace, ranges, segments))
    route = densify(trace)
    city = {
        "id": "seoul",
        "origin": ORIGIN,
        "projection": "WGS84 azimuthal equidistant (AEQD), centred on origin [longitude,latitude]. Coordinates [east,north] in metres. Path stations are horizontal metres.",
        "license": CREDIT,
        "sourceSha256": digest(source),
        "path": route,
        "length": round(sg.LineString(route).length, 2),
        "northBankStart": ranges[2][1],
        "northBankPreview": 1795,
        "pathSegments": [[*st, segments[k]["id"]] for k, st in zip(RIDE_KEYS, ranges)],
        "pathNote": "Virtual ride inspired by the mapped cycleway including the lower Jamsu crossing. Not a statement of current access or a navigation route.",
        "water": water,
        "islands": list(islands(river)),
        "bridges": bridges,
        "floatingWalks": [
            {"id": "sevit" + str(i + 1), "axis": segments[k]["xy"]} for i, k in enumerate(WALKS)
        ],
        "landmarks": landmarks,
        "buildings": buildings,
        "heightCodes": tags,
        "buildingClasses": kinds,
        "legend": {
            "heightCodes": {
                "H": "mapped height label, not survey-certified",
                "P": "published landmark dimension",
                "F": "estimated from floors",
                "E": "estimated for art",
            },
            "buildingClasses": {
                "A": "apartment",
                "C": "commercial or retail",
                "R": "residential",
                "H": "hotel",
                "O": "office",
                "U": "unknown",
            },
            "bridge": "Display centerlines estimated from mapped transport geometry. Width, extensions and style are visual guides. The ride follows the Banpo lower deck only between pathRange endpoints.",
            "water": "Open CCW polygon rings without repeated end point. Shared internal seams are not banks. Surface height and land relief are unspecified.",
        },
        "omitted": dropped,
    }
    check(city, river)
    return coded(city) + b"\n"


def check(city, river):
    water = [sg.Polygon(p) for p in city["water"]]
    trace = sg.LineString(city["path"])
    river2 = sg.union_all(water)
    pieces = [sg.Polygon(q) for h, q in city["buildings"]]

    def require(test, label):
        if not test:
            raise ValueError(label)

    require(trace.is_simple and 8674 < trace.length < 8676, "Trace")
    require(
        max(math.dist(p, q) for p, q in zip(trace.coords, trace.coords[1:])) < 24.02,
        "Path station gaps",
    )
    require(
        all(p.is_valid and p.exterior.is_ccw and p.area > 0 for p in water + pieces), "Ring validity"
    )
    require(
        all(r[0] != r[-1] for r in city["water"] + [q for h, q in city["buildings"]]), "Closed ring"
    )
    require(abs(sum(p.area for p in water) - river2.area) < 0.01, "Double water")
    require(river2.geom_type == "Polygon" and len(river2.interiors) == 9, "Lost islands")
    require(river2.symmetric_difference(river).area < 5, "Shoreline change")
    cross = river2.intersection(trace)
    b = next(q for q in city["bridges"] if q["id"] == "banpo")
    require(
        cross.geom_type == "LineString" and abs(cross.length - 751.42) < 0.25,
        "Unexpected water-crossing length",
    )
    for c in cross.coords:
        require(
            b["pathRange"][0] <= trace.project(sg.Point(c)) <= b["pathRange"][1],
            "Crossing outside lower deck",
        )
    require(
        sg.LineString(b["axis"]).buffer(4).covers(sg.LineString(b["lowerAxis"])), "Deck separation"
    )
    require(sum("crossesAt" in q for q in city["bridges"]) == 6, "Missing bridge crossing")
    require(all(not river2.covers(sg.Point(q["xy"])) for q in city["islands"]), "Island inundation")
    require(
        len(pieces) == len(city["heightCodes"]) == len(city["buildingClasses"]), "Building labels"
    )
    require(all(2 <= h <= 400 for h, q in city["buildings"]), "Height range")
    for m in city["landmarks"]:
        if "buildingIndex" not in m:
            continue
        key = m["buildingIndex"]
        require(city["buildings"][key][0] == m["height"], "Landmark height mismatch")
        require(pieces[key].distance(sg.Point(m["xy"])) < 0.5, "Landmark position mismatch")
    sg.prepare(river2)
    require(not any(sg.intersects(river2, pieces)), "Building over river")
    gap = min(sg.distance(trace, pieces))
    require(gap > 8, "Building on path")
    print(
        "Checked",
        len(city["path"]),
        "path vertices,",
        round(trace.length, 2),
        "m;",
        len(pieces),
        "buildings",
        dict(Counter(city["heightCodes"])),
        "closest",
        round(gap, 1),
        "m",
    )
    print(
        "Water area",
        round(river2.area),
        "m2,",
        len(water),
        "parts,",
        len(river2.interiors),
        "holes,",
        round(cross.length, 2),
        "m single crossing",
    )
    print("Bridge axes", [(q["id"], q.get("crossesAt")) for q in city["bridges"]])


def inspect_views(city):
    # Geometric estimates only. Do not infer line of sight from a bearing.
    path = sg.LineString(city["path"])
    targets = {m["id"]: sg.Point(m["xy"]) for m in city["landmarks"]}

    def station(d):
        return path.interpolate(max(0, min(d, path.length)))

    def azimuth(a, b):
        return math.degrees(math.atan2(b.x - a.x, b.y - a.y))

    for d, target in [
        (170, "gavit"),
        (1250, "namsan"),
        (3070, "63"),
        (4760, "nodeul"),
        (4760, "63"),
        (7030, "parc1"),
    ]:
        point = station(d)
        obj = targets[target]
        yaw = (azimuth(point, obj) - azimuth(station(d - 15), station(d + 15)) + 180) % 360 - 180
        print(d, "m", target, round(point.distance(obj)), "m", round(yaw), "deg")
    river = sg.union_all([sg.Polygon(p) for p in city["water"]])
    samples = [i for i in range(int(path.length) + 1) if i < 779 or i > 1740]
    crit = [i for i in samples if river.distance(station(i)) < 4]
    runs = list(zip([i for i in crit if i - 1 not in crit], [i for i in crit if i + 1 not in crit]))
    print("Within 4 m of water, 1 m spacing:", runs)
    print("Nearest shore sample", min((round(river.distance(station(i)), 3), i) for i in crit))


def main():
    import argparse

    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument(
        "--fetch",
        action="store_true",
        help="Re-extract the pinned Overture release in work/ instead of using the bundled snapshot",
    )
    group = cli.add_mutually_exclusive_group()
    group.add_argument(
        "--check",
        type=Path,
        nargs="?",
        const=PUBLIC,
        default=PUBLIC,
        metavar="FILE",
        help="Verify FILE byte for byte (default: public/atlas/seoul.json)",
    )
    group.add_argument(
        "--output",
        type=Path,
        metavar="FILE",
        help="Write the verified JSON to FILE instead of comparing it",
    )
    args = cli.parse_args()
    if args.output and args.output.resolve() in (SOURCE, ROOT / "work" / SOURCE.name):
        cli.error("Choose a JSON output separate from the source snapshot")
    if not args.output and not args.check.is_file():
        cli.error(f"Cannot read {args.check}. Use --output FILE to create a copy.")
    snapshot = SOURCE
    if args.fetch:
        try:
            snapshot = extract()
        except ModuleNotFoundError as exc:
            cli.error(f"{exc}. For --fetch install requirements-fetch.txt.")
        except OSError as exc:
            cli.error(f"Could not retrieve Overture {RELEASE}. Retry offline without --fetch. {exc}")
    raw = build(snapshot)
    if digest(raw) != CITY_HASH:
        raise ValueError(
            "Unexpected geometry output, retaining the existing city file. Check versions."
        )
    if not args.output:
        found = args.check.read_bytes()
        if found != raw:
            cli.error(
                f"{args.check} does not match. Expected SHA-256 {CITY_HASH}, got {digest(found)}"
            )
        inspect_views(json.loads(raw))
        print("Verified", args.check.name, len(raw), "bytes. SHA-256:", CITY_HASH)
    else:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=args.output.parent) as directory:
            staged = Path(directory) / "seoul.json"
            staged.write_bytes(raw)
            staged.replace(args.output)
        print("Wrote", args.output.name, len(raw), "bytes. SHA-256:", CITY_HASH)


if __name__ == "__main__":
    main()
