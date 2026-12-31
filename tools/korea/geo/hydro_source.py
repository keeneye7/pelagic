"""Read only water-related ways and multipolygons from the national OSM file.

Keep the finite-area water and the oriented sea boundary separate. Clips
must not turn an island into an inland lake or fill the land side of a bay.
Temporary geometries contain no contributor or user metadata.
"""

from collections import Counter
from pathlib import Path

import osmium
import shapely as sh
from osmium import filter as osm_filter

TAGS = (("natural", "water"), ("waterway", "riverbank"), ("landuse", "reservoir"))
PBF = "raw/korea.osm.pbf"


def collect():
    writer = Path("work/hydro.tsv")
    file = (
        osmium.FileProcessor(PBF)
        .with_locations("flex_mem")
        .with_areas(osm_filter.TagFilter(*TAGS))
        .with_filter(osm_filter.EntityFilter(osmium.osm.WAY | osmium.osm.AREA))
        .with_filter(osm_filter.TagFilter(*TAGS, ("natural", "coastline")))
    )
    reader = osmium.geom.WKBFactory()
    stats = Counter()
    with writer.open("w", encoding="utf-8") as out:
        for obj in file:
            tags = obj.tags
            if obj.is_way() and tags.get("natural") == "coastline":
                if not all(q.location.valid() for q in obj.nodes) or len(obj.nodes) < 2:
                    stats["missing"] += 1
                    continue
                wkb = reader.create_linestring(obj)
                ref, kind = "w" + str(obj.id), "coast"
            elif obj.is_area() and tags.get("natural") != "coastline":
                if tags.get("intermittent") == "yes" or tags.get("water") in {
                    "wastewater",
                    "swimming_pool",
                    "basin",
                    "fishpond",
                    "ditch",
                    "reflecting_pool",
                }:
                    continue
                wkb = reader.create_multipolygon(obj)
                # Retain only substantial surfaces. Small ponds cause z-fighting
                # with the coarser DEM, especially near agricultural roads.
                if sh.from_wkb(wkb).area < 0.00000022:
                    continue
                ref = ("w" if obj.from_way() else "r") + str(obj.orig_id())
                kind = (
                    "river"
                    if tags.get("water") in {"river", "canal", "stream"} or "waterway" in tags
                    else "lake"
                )
            else:
                continue
            stats[kind] += 1
            out.write(f"{kind}\t{ref}\t{wkb}\n")
    print("Hydrography source", dict(stats))
    if not all(stats[k] for k in ("river", "coast", "lake")):
        raise RuntimeError("Empty water table")


if __name__ == "__main__":
    collect()
