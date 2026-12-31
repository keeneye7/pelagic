"""Read untagged landmark footprints and the original Han River boundary."""

import json
from pathlib import Path

import osmium as osm

source = "raw/korea.osm.pbf"
# DDP + both halves of Sungnyemun Gate, with semantic tags on the parent.
sites = {607932370, 233625717, 1487802248}
han = set()
for relation in osm.FileProcessor(source, osm.osm.RELATION):
    if relation.id in (152336, 3769481, 3769500):
        han.update(m.ref for m in relation.members if m.type == "w" and m.role == "outer")

parts = []
ways = (
    osm.FileProcessor(source)
    .with_locations("flex_mem")
    .with_filter(osm.filter.EntityFilter(osm.osm.WAY))
    .with_filter(osm.filter.IdFilter(sorted(sites | han)))
)
for way in ways:
    points = [[q.ref, q.lon, q.lat] for q in way.nodes if q.location.valid()]
    if len(points) < 2:
        continue
    if way.id in han:
        xs, ys = zip(*[p[1:] for p in points])
        if max(xs) < 126.77 or min(xs) > 127.25 or max(ys) < 37.49 or min(ys) > 37.61:
            continue
    parts.append([way.id, {"river": way.id in han}, points])
Path("work/parts.json").write_text(json.dumps(parts, ensure_ascii=False))
print("Seoul outlines:", len(parts))
