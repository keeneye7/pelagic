"""Collect public navigation and scenery features from the same OSM edition.

The intermediate file stays in scratch space. Only the features used by the
reviewed routes are retained. No member IDs beyond OSM geometry identifiers,
contributor details, addresses, URLs, shop names or contact fields are saved.
"""

import json
from pathlib import Path

import osmium as osm
from survey import ACCESS, assign, river_feature

SOURCE = "raw/korea.osm.pbf"
NODE_TAGS = (
    ("natural", "peak"),
    ("natural", "saddle"),
    ("natural", "spring"),
    ("natural", "beach"),
    ("natural", "waterfall"),
    ("waterway", "waterfall"),
    ("waterway", "weir"),
    ("waterway", "dam"),
    ("man_made", "lighthouse"),
    ("man_made", "pier"),
    ("man_made", "tower"),
    ("man_made", "windmill"),
    ("power", "generator"),
    ("tourism", "viewpoint"),
    ("tourism", "information"),
    ("tourism", "camp_site"),
    ("tourism", "picnic_site"),
    ("tourism", "attraction"),
    ("information", "guidepost"),
    ("information", "map"),
    ("information", "board"),
    ("highway", "rest_area"),
    ("highway", "milestone"),
    ("highway", "pass"),
    ("railway", "station"),
    ("railway", "halt"),
    ("historic", "fort"),
    ("historic", "castle"),
    ("historic", "monument"),
    ("historic", "city_gate"),
    ("historic", "archaeological_site"),
    ("historic", "memorial"),
    ("amenity", "drinking_water"),
    ("amenity", "bicycle_repair_station"),
    ("amenity", "shelter"),
    ("leisure", "marina"),
    ("leisure", "park"),
    ("mountain_pass", "yes"),
)
RIVER_KEYS = (
    "traffic_sign",
    "crossing",
    "direction",
    "barrier",
    "highway",
    "information",
    "emergency",
    "bench",
    "bicycle_parking",
    "natural",
    "leisure",
    "amenity",
    "railway",
    "traffic_calming",
)
WAY_TAGS = (
    ("highway", "steps"),
    ("highway", "path"),
    ("highway", "footway"),
    ("highway", "cycleway"),
    ("highway", "pedestrian"),
    ("highway", "trunk_link"),
    ("highway", "motorway_link"),
    ("highway", "primary_link"),
    ("highway", "secondary_link"),
    ("highway", "tertiary_link"),
    ("highway", "service"),
    ("railway", "rail"),
    ("railway", "subway"),
    ("man_made", "bridge"),
    ("man_made", "pier"),
    ("bridge", "yes"),
    ("bridge", "viaduct"),
)
PUBLIC = {
    "name",
    "name:ko",
    "bridge",
    "bridge:name",
    "railway",
    "bridge:structure",
    "tunnel",
    "access",
    "ramp",
    "ramp:bicycle",
    "lanes",
    "maxheight",
    "height",
    "clearance",
    "highway",
    "layer",
    "incline",
    "surface",
    "foot",
    "footway",
    "bicycle",
    "cycleway",
    "width",
    "bicycle_parking",
    "information",
    "tourism",
    "natural",
    "historic",
    "leisure",
    "waterway",
    "man_made",
    "amenity",
    "mountain_pass",
    "crossing",
    "junction",
    "traffic_sign",
    "barrier",
    "traffic_calming",
    "emergency",
    "power",
    "generator:source",
    "direction",
    "generator:method",
    "tower:type",
    "ele",
    "covered",
    "area",
    "sport",
    "shelter_type",
}


def river_point(p):
    return p.valid() and 126.95 <= p.lon <= 127.14 and 37.497 <= p.lat <= 37.56


def collect():
    log = Path("work/field.ndjson")
    with log.open("w", encoding="utf-8") as stream:

        def emit(ref, tags, xy):
            if tags.get("access") in ACCESS or not (assign(tags) or river_feature(ref, tags)):
                return
            fields = {k: v for k, v in tags.items() if k in PUBLIC}
            if tags.get("name:ko"):
                fields["name"] = tags["name:ko"]
            fields.pop("name:ko", None)
            stream.write(
                json.dumps([ref, fields, xy], ensure_ascii=False, separators=(",", ":")) + "\n"
            )

        # Nodes with national topographic tags and points of interest.
        for p in osm.FileProcessor(SOURCE, osm.osm.NODE).with_filter(osm.filter.TagFilter(*NODE_TAGS)):
            if p.location.valid():
                emit("n" + str(p.id), dict(p.tags), [p.lon, p.lat])
        # The short pilot corridor includes even unnamed crossings and bollards.
        for p in osm.FileProcessor(SOURCE, osm.osm.NODE).with_filter(osm.filter.KeyFilter(*RIVER_KEYS)):
            if river_point(p.location):
                emit("n" + str(p.id), dict(p.tags), [p.lon, p.lat])
        ways = (
            osm.FileProcessor(SOURCE)
            .with_locations("flex_mem")
            .with_filter(osm.filter.EntityFilter(osm.osm.WAY))
            .with_filter(osm.filter.TagFilter(*(NODE_TAGS + WAY_TAGS)))
        )
        for way in ways:
            ns = way.nodes
            if len(ns) < 2:
                continue
            nearby = river_point(ns[0].location) or river_point(ns[-1].location)
            if not nearby and all(way.tags.get(k) != v for k, v in NODE_TAGS):
                continue
            coords = [[pt.lon, pt.lat] for pt in ns if pt.location.valid()]
            if len(coords) > 1:
                emit("w" + str(way.id), dict(way.tags), coords)
    print("Collected public OSM scenery", log.stat().st_size)


if __name__ == "__main__":
    collect()
