"""Extract the landscape strips and actual roadside OSM building footprints.

Only construction dimensions, surrounding land-cover classes and the driving
tags of ways in the ride are retained. No addresses, business names, accounts
or user identifiers are selected. The filtered working records are temporary.
"""

import json
from collections import Counter
from pathlib import Path

import osmium as osm
import shapely as sh
from bake import base, get
from catalogue import GROUPS

PBF = "raw/korea.osm.pbf"
COVER = {
    "forest": {"natural": "wood scrub tree_row", "landuse": "forest"},
    "farm": {
        "landuse": "farmland farmyard orchard vineyard plant_nursery greenhouse_horticulture allotments"
    },
    "park": {
        "leisure": "park garden nature_reserve recreation_ground golf_course pitch playground",
        "landuse": "recreation_ground village_green meadow grass",
        "natural": "grassland heath wetland",
    },
    "homes": {"landuse": "residential"},
    "shops": {"landuse": "retail commercial institutional"},
    "industry": {"landuse": "industrial railway port quarry construction landfill"},
    "sand": {"natural": "beach sand shingle"},
    "rock": {"natural": "bare_rock scree cliff rock"},
}
MAPPING = {(k, v): name for name, tags in COVER.items() for k, vs in tags.items() for v in vs.split()}
TAGS = tuple(MAPPING)
META = [
    "highway",
    "lanes",
    "lanes:forward",
    "lanes:backward",
    "sidewalk",
    "sidewalk:left",
    "sidewalk:right",
    "sidewalk:both",
    "foot",
    "oneway",
    "shoulder",
    "width",
    "lit",
    "surface",
    "cycleway",
    "cycleway:left",
    "cycleway:right",
]


def cell(x, y):
    return int(x * 200), int(y * 200)


def context():
    keyset = set()
    roads = set()
    bands = []
    for name in GROUPS[5:]:
        route = get(base / "osm" / f"{name}.json")
        roads.update(route["ways"])
        points = route["points"]
        for start in range(0, len(points) - 1, 280):
            line = sh.LineString(points[start : start + 281]).simplify(0.00004)
            bands.append(line.buffer(0.0037, quad_segs=3))
        for pt in sh.LineString(points).segmentize(0.002).coords:
            a, b = cell(*pt)
            keyset.update((a + i, b + j) for i in (-1, 0, 1) for j in (-1, 0, 1))
    return keyset, roads, sh.STRtree(bands)


def emit(stream, record):
    stream.write(json.dumps(record, ensure_ascii=False, separators=(",", ":")) + "\n")


def extract_ways(keyset, roads):
    label = Counter()
    fp = (
        osm.FileProcessor(PBF)
        .with_locations("flex_mem")
        .with_filter(osm.filter.EntityFilter(osm.osm.WAY))
        .with_filter(osm.filter.KeyFilter("building", "highway"))
    )
    fields = {}
    with (
        Path("work/buildings.ndjson").open("w", encoding="utf-8") as blocks,
        Path("work/walk.ndjson").open("w", encoding="utf-8") as walks,
    ):
        for way in fp:
            if len(way.nodes) < 2:
                continue
            if way.id in roads:
                tags = dict(way.tags)
                fields[way.id] = [{k: tags[k] for k in META if k in tags}, [n.ref for n in way.nodes]]
                continue
            first = way.nodes[0].location
            if not first.valid() or cell(first.lon, first.lat) not in keyset:
                continue
            if "building" in way.tags and way.is_closed() and len(way.nodes) >= 4:
                tags = way.tags
                building = tags.get("building")
                if building in {
                    "no",
                    "roof",
                    "garage",
                    "garages",
                    "construction",
                    "shed",
                    "carport",
                    "ruins",
                    "greenhouse",
                }:
                    continue
                coords = [[n.lon, n.lat] for n in way.nodes if n.location.valid()]
                if len(coords) < 4 or coords[0] != coords[-1]:
                    continue
                emit(
                    blocks, [way.id, building, tags.get("height"), tags.get("building:levels"), coords]
                )
                label["building"] += 1
            elif way.tags.get("highway") in {"footway", "pedestrian", "path"}:
                t = way.tags
                if (
                    t.get("access") in ("private", "no")
                    or t.get("area") == "yes"
                    or t.get("footway") == "crossing"
                ):
                    continue
                if t.get("tunnel") or t.get("bridge"):
                    continue
                coords = [[n.lon, n.lat] for n in way.nodes if n.location.valid()]
                if len(coords) < 2:
                    continue
                emit(walks, [way.id, t.get("footway") == "sidewalk", coords])
                label["walk"] += 1
    assert fields.keys() == roads
    Path("work/road_tags.json").write_text(
        json.dumps(fields, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    print("Roads", len(fields), label, flush=True)


def extract_regions(tree):
    source = (
        osm.FileProcessor(PBF)
        .with_locations("flex_mem")
        .with_areas(osm.filter.TagFilter(*TAGS))
        .with_filter(osm.filter.EntityFilter(osm.osm.AREA))
        .with_filter(osm.filter.TagFilter(*TAGS))
    )
    reader = osm.geom.WKBFactory()
    count = Counter()
    with Path("work/regions.ndjson").open("w", encoding="utf-8") as out:
        for area in source:
            ref = ("w" if area.from_way() else "r") + str(area.orig_id())
            tags = dict(area.tags)
            match = next(tag for tag in TAGS if tags.get(tag[0]) == tag[1])
            try:
                shape = sh.from_wkb(reader.create_multipolygon(area))
            except RuntimeError as err:
                if "invalid area" not in str(err):
                    raise
                count["invalid"] += 1
                continue
            if shape.area < 0.00000003:
                continue
            ix = sorted(tree.query(shape, predicate="intersects"))
            if not ix:
                continue
            if not shape.is_valid:
                shape = sh.make_valid(shape)
            # Retain the actual nearby boundary but clip distant portions of
            # large provincial forest polygons before the review snapshot.
            if shape.area > 0.00009:
                window = sh.union_all(tree.geometries.take(ix))
                shape = shape.intersection(window)
            if shape.is_empty or shape.area < 0.00000003:
                continue
            count[MAPPING[match]] += 1
            emit(out, [ref, match, json.loads(sh.to_geojson(shape))])
    print("Cover polygons", count, flush=True)


def main():
    keys, roads, tree = context()
    extract_ways(keys, roads)
    extract_regions(tree)


if __name__ == "__main__":
    main()
