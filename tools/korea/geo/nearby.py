import json

import osmium as o
from common import N, R, W, rels


def key(x, y):
    return int(x * 200), int(y * 200)


b = {key(*N[i]) for r in rels for typ, w, _ in R[r][1] if typ == "w" for i in W[w][0]}
adj = {(i + di, j + dj) for i, j in b for di in range(-2, 3) for dj in range(-2, 3)}
for x, y, dx, dy in [
    (126.98, 37.595, 0.045, 0.028),
    (126.99, 37.55, 0.025, 0.018),
    (128.80, 37.707, 0.135, 0.055),
    (128.433, 38.21, 0.10, 0.045),
    (128.41, 38.085, 0.16, 0.065),
    (127.487, 37.57, 0.075, 0.05),
    (127.45, 37.62, 0.08, 0.08),
    (127.55, 37.56, 0.06, 0.04),
]:
    u, v = key(x, y)
    adj.update(
        (i, j)
        for i in range(u - int(200 * dx), u + int(200 * dx) + 1)
        for j in range(v - int(200 * dy), v + int(200 * dy) + 1)
    )
print(len(adj), flush=True)
pbf = "raw/korea.osm.pbf"
tags = [
    "highway",
    "name",
    "bicycle",
    "bridge",
    "tunnel",
    "oneway",
    "oneway:bicycle",
    "access",
    "motorroad",
    "surface",
    "cycleway",
    "bicycle:forward",
    "bicycle:backward",
    "bicycle:conditional",
    "layer",
]
blocked = {
    "motorway",
    "motorway_link",
    "trunk",
    "trunk_link",
    "raceway",
    "bridleway",
    "construction",
    "proposed",
    "platforms",
    "platform",
    "elevator",
    "corridor",
    "busway",
    "rest_area",
    "services",
    "escape",
    "abandoned",
    "steps",
    "via_ferrata",
}
with open("work/local.ndjson", "w") as out:
    for w in (
        o.FileProcessor(pbf)
        .with_locations("flex_mem")
        .with_filter(o.filter.EntityFilter(o.osm.WAY))
        .with_filter(o.filter.KeyFilter("highway"))
    ):
        if w.tags["highway"] in blocked or len(w.nodes) < 2:
            continue
        coord = w.nodes[0].location
        if not coord.valid() or key(coord.lon, coord.lat) not in adj:
            coord = w.nodes[-1].location
            if not coord.valid() or key(coord.lon, coord.lat) not in adj:
                continue
        if w.id in W:
            continue
        t = dict(w.tags)
        row = [
            w.id,
            {k: t[k] for k in tags if k in t},
            [[n.ref, n.lon, n.lat] for n in w.nodes if n.location.valid()],
        ]
        out.write(json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "\n")
print("done")
