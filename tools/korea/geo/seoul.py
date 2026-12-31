import itertools
import json
import math
from collections import Counter
from pathlib import Path

import networkx as nx
import numpy as np
from network import eligible
from pyproj import Geod

geod = Geod(ellps="WGS84")
names = [
    "세종대로",
    "사직로",
    "율곡로",
    "우정국로",
    "종로",
    "장충단로",
    "을지로",
    "을지로1가",
    "태평로",
    "청계천로",
    "남대문로",
    "퇴계로",
    "삼일대로",
]


def create():
    wd = {}
    ll = {}
    g = nx.DiGraph()
    with open("work/seoul_osm.ndjson", encoding="utf-8") as stream:
        for row in stream:
            if '"highway":' not in row:
                continue
            w, t, p = json.loads(row)
            # Classic street circuit at city centre. Traffic is not modelled in this closed virtual event.
            if (
                not eligible(t)
                or t.get("area") == "yes"
                or t.get("service") in ("parking_aisle", "driveway")
                or t.get("tunnel") == "yes"
            ):
                continue
            if not any(126.965 < x < 127.017 and 37.550 < y < 37.581 for k, x, y in p):
                continue
            h = t["highway"]
            if h not in [
                "primary",
                "primary_link",
                "secondary",
                "secondary_link",
                "tertiary",
                "tertiary_link",
                "unclassified",
                "residential",
                "cycleway",
                "living_street",
            ]:
                continue
            if h == "cycleway" and t.get("name") not in names:
                continue
            name = t.get("name")
            prefer = name in names
            wd[w] = {**t, "in_route": prefer}
            one = t.get("oneway:bicycle", t.get("oneway", ""))
            for a, b in itertools.pairwise(p):
                ll[a[0]] = a[1:]
                ll[b[0]] = b[1:]
                z = math.hypot((a[1] - b[1]) * 88000, (a[2] - b[2]) * 111000)
                wt = z * (
                    1
                    if prefer
                    else 2
                    if h
                    in (
                        "primary",
                        "secondary",
                        "tertiary",
                        "primary_link",
                        "secondary_link",
                        "tertiary_link",
                    )
                    else 5
                )
                if one != "-1" and t.get("bicycle:forward") != "no":
                    g.add_edge(a[0], b[0], weight=wt, way=w)
                if one not in ("1", "true", "yes") and t.get("bicycle:backward") != "no":
                    g.add_edge(b[0], a[0], weight=wt, way=w)

    def nearest(x, y, name):
        choices = [k for a, b, w in g.edges(data="way") if wd[w].get("name") == name for k in (a, b)]
        return min(choices, key=lambda i: math.hypot((ll[i][0] - x) * 88000, (ll[i][1] - y) * 111000))

    aa = [
        ("서울역", 126.97281, 37.55712, "세종대로"),
        ("숭례문", 126.9751684, 37.5603701, "세종대로"),
        ("서울광장", 126.9772128, 37.564928, "세종대로"),
        ("광화문광장", 126.97731, 37.57162, "세종대로"),
        ("광화문", 126.9771766, 37.5751898, "세종대로"),
        ("안국동", 126.98289, 37.57546, "율곡로"),
        ("보신각", 126.982955, 37.5701487, "우정국로"),
        ("종로", 126.999, 37.5707, "종로"),
        ("흥인지문", 127.008998, 37.5712311, "종로"),
        ("동대문디자인플라자", 127.0081, 37.56668, "장충단로"),
        ("을지로입구", 126.9825868, 37.5660851, "을지로"),
        ("서울광장 남동쪽", 126.97745, 37.5656, "을지로"),
    ]
    path = []
    marks = []
    for label, x, y, street in aa:
        node = nearest(x, y, street)
        if path:
            nodes = nx.shortest_path(g, path[-1], node, weight="weight")
            print(
                label,
                node,
                ll[node],
                list(
                    dict.fromkeys(
                        wd[g[a][b]["way"]].get("name", "-") for a, b in itertools.pairwise(nodes)
                    )
                ),
            )
            path += nodes[1:]
        else:
            path = [node]
        marks.append({"name": label, "ref": None, "point": len(path) - 1, "offset_m": None})
    ways = [g[a][b]["way"] for a, b in itertools.pairwise(path)]
    points = np.array([ll[k] for k in path])
    dist = geod.inv(*points[:-1].T, *points[1:].T)[2]
    print(
        "city",
        round(sum(dist)),
        len(path),
        len(set(path)),
        [(k, v) for k, v in Counter(path).items() if v > 1][:5],
    )
    print("city stops", [(m["name"], round(sum(dist[: m["point"]]))) for m in marks])
    obj = {
        "id": "city",
        "title": "서울 도성길",
        "points": points.tolist(),
        "nodes": path,
        "ways": ways,
        "edges": {k: wd[k] for k in dict.fromkeys(ways)},
        "relations": [],
        "roads": names,
        "marks": marks,
    }
    Path("work/city.json").write_text(json.dumps(obj, ensure_ascii=False))


def han():
    # Reuse the same ordered route sample for two Seoul time-trial courses. No made-up water crossings.
    with open("work/cross.json", encoding="utf-8") as stream:
        d = json.load(stream)
    ll = np.array(d["points"])
    ds = geod.inv(*ll[:-1].T, *ll[1:].T)[2]
    ss = np.r_[0, np.cumsum(ds)]
    for id, title, locations in [
        (
            "river",
            "한강 동쪽 · 잠실",
            [
                (39600, "동작대교 서쪽"),
                (45800, "동호대교 방면"),
                (52000, "잠실종합운동장"),
                (57700, "광나루"),
            ],
        ),
        (
            "seoulwest",
            "한강 서쪽 · 여의도",
            [(25600, "강서 한강변"), (33700, "여의도"), (38300, "한강대교 일대")],
        ),
    ]:
        marks = []
        for m, name in locations:
            j = int(np.argmin(abs(ss - m)))
            print(id, name, j, ss[j], ll[j])
            marks.append({"name": name, "point": j, "ref": None, "offset_m": None})
        a, b = marks[0]["point"], marks[-1]["point"]
        for mark in marks:
            mark["point"] -= a
        ways = d["ways"][a:b]
        obj = {
            "id": id,
            "title": title,
            "points": d["points"][a : b + 1],
            "nodes": d["nodes"][a : b + 1],
            "ways": ways,
            "edges": {w: d["edges"][str(w)] for w in dict.fromkeys(ways)},
            "relations": [8280682],
            "roads": [],
            "marks": marks,
        }
        Path("work/" + id + ".json").write_text(json.dumps(obj, ensure_ascii=False))


if __name__ == "__main__":
    create()
    han()
