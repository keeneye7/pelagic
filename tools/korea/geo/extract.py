import json
import re
from pathlib import Path

import osmium as o

pbf = "raw/korea.osm.pbf"
R = {}
W = {}
N = {}
stamps = []


def save(name, d):
    Path("work/" + name + ".json").write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))


fp = o.FileProcessor(pbf, o.osm.RELATION)
print(fp.header.get("osmosis_replication_timestamp"))
for r in fp:
    t = dict(r.tags)
    if (
        t.get("route") in {"bicycle", "mtb"}
        or "자전거" in t.get("name", "")
        or t.get("network") in ["ncn", "rcn", "lcn", "icn"]
    ):
        R[r.id] = [
            {
                k: v
                for k, v in t.items()
                if k
                in (
                    "type",
                    "network",
                    "route",
                    "name",
                    "name:en",
                    "name:ko",
                    "ref",
                    "distance",
                    "from",
                    "to",
                )
            },
            [(x.type, x.ref, x.role) for x in r.members],
        ]
save("rel", R)
for rid, (t, mem) in R.items():
    print(
        rid,
        len(mem),
        t.get("network"),
        t.get("name") or t.get("name:en"),
        t.get("ref"),
        t.get("distance", ""),
        t.get("from", ""),
        t.get("to", ""),
    )
wanted = {i for t, mem in R.values() for kind, i, role in mem if kind == "w"}
fp = o.FileProcessor(pbf, o.osm.WAY).with_filter(o.filter.IdFilter(list(wanted)))
keys = [
    "name",
    "name:ko",
    "bridge",
    "tunnel",
    "highway",
    "bicycle",
    "bicycle:conditional",
    "cycleway",
    "motorroad",
    "access",
    "surface",
    "oneway",
    "oneway:bicycle",
    "layer",
    "smoothness",
    "foot",
    "bicycle:forward",
    "bicycle:backward",
]
for w in fp:
    W[w.id] = [[n.ref for n in w.nodes], {k: w.tags[k] for k in keys if k in w.tags}]
nodes = {n for refs, t in W.values() for n in refs}
for n in o.FileProcessor(pbf, o.osm.NODE).with_filter(o.filter.IdFilter(list(nodes))):
    N[n.id] = [n.location.lon, n.location.lat]
for n in o.FileProcessor(pbf, o.osm.NODE).with_filter(o.filter.KeyFilter("name")):
    name = n.tags.get("name", "")
    if re.search(
        "인증센|인증부스|인증소|인증함|인증대|인증장|국토종주|이화령|화천산소|능내역|양수철교|자전거쉼터|아라서해|아라한강|정서진|미음나루|남산팔각정|북악팔각정|대관령옛|행주대교|팔당대교|이포보|광나루자전거|밝은광장|낙동강하구|낙동강하굿|송악산|신창풍차|정동진역|경포대|하늘공원|미시령|한계령|피암터널|화천댐|하오고개|남산도서관",
        name,
    ):
        stamps.append([n.id, name, n.location.lon, n.location.lat])
save("nodes", N)
save("ways", W)
save("stamps", stamps)
print("total", len(R), len(W), len(N), len(stamps), len(wanted) - len(W))
