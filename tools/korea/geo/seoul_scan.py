"""Select Seoul ways used by the city road graph and building survey."""

import json
from pathlib import Path

import osmium as osm
from districts import target


def in_area(location):
    return location.valid() and 126.897 <= location.lon <= 127.172 and 37.477 <= location.lat <= 37.631


def collect():
    keys = [
        "name",
        "name:ko",
        "name:en",
        "building",
        "building:part",
        "building:levels",
        "roof:shape",
        "roof:height",
        "height",
        "bridge",
        "tunnel",
        "highway",
        "bicycle",
        "access",
        "oneway",
        "oneway:bicycle",
        "surface",
        "cycleway",
        "area",
        "natural",
        "place",
        "water",
        "waterway",
        "landuse",
        "layer",
        "junction",
        "service",
        "railway",
        "leisure",
        "man_made",
        "amenity",
        "historic",
        "motorroad",
        "bicycle:forward",
        "bicycle:backward",
        "barrier",
    ]
    features = 0
    ways = (
        osm.FileProcessor("raw/korea.osm.pbf")
        .with_locations("flex_mem")
        .with_filter(osm.filter.EntityFilter(osm.osm.WAY))
        .with_filter(
            osm.filter.KeyFilter(
                "highway",
                "building",
                "building:part",
                "waterway",
                "water",
                "landuse",
                "natural",
                "leisure",
                "name",
                "railway",
                "bridge",
                "historic",
            )
        )
    )
    with Path("work/seoul_osm.ndjson").open("w", encoding="utf-8") as output:
        for way in ways:
            if len(way.nodes) < 2:
                continue
            if not (in_area(way.nodes[0].location) or in_area(way.nodes[-1].location)):
                continue
            tags = dict(way.tags)
            if (
                way.id not in target
                and "highway" not in tags
                and "building" not in tags
                and tags.get("railway") not in {"rail", "subway"}
            ):
                continue
            selected = {k: tags[k] for k in keys if k in tags}
            if "highway" not in selected:
                for key in ("name", "name:ko", "name:en"):
                    selected.pop(key, None)
            coords = [[n.ref, n.lon, n.lat] for n in way.nodes if n.location.valid()]
            if len(coords) < 2:
                continue
            output.write(
                json.dumps([way.id, selected, coords], ensure_ascii=False, separators=(",", ":")) + "\n"
            )
            features += 1
    print("Seoul ways:", features)


if __name__ == "__main__":
    collect()
