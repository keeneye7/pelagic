import itertools
import json
import sys
from pathlib import Path

import network as n
import numpy as np
from common import rels as primary_relations
from pyproj import Geod
from scipy.spatial import cKDTree

geod = Geod(ellps="WGS84")
s = n.stamps
roster = [
    ("cross", "인천에서 부산까지", primary_relations[:5], n.mainst),
    ("bukhan", "북한강", [8286939], s(20700624)),
    ("seomjin", "섬진강", [6374513], s(20700620)),
    ("jeju", "제주환상", [8374627], s(20700521) + s(20700521)[:1]),
    ("gangwon", "동해안 강원", [8377469], s(20700454)[1:]),
    ("gyeongbuk", "동해안 경북", [8381725], s(20700522)),
    ("geum", "금강", [8288722], [(127.4763041, 36.4726342)] + s(20700622)[1:]),
    ("yeongsan", "영산강", [3868090], s(20700621)),
    ("ocheon", "오천", [8288695], s(20700619)),
    ("bugak", "북악스카이웨이", ["북악산로"], [(126.96656, 37.59311), (127.01099, 37.60117)]),
    (
        "namsan",
        "남산 남측순환로",
        ["장충단로", "남산남측순환로", "남산공원길"],
        [(127.0058, 37.55904), (126.99888, 37.5508), (126.982, 37.55221)],
    ),
    ("misi", "미시령 옛길", ["미시령옛길"], [(128.49689, 38.20764), (128.40756, 38.22010)]),
    ("jungmi", "중미산", ["중미산로"], [(127.35222, 37.60368), (127.45795, 37.57926)]),
    ("daegwal", "대관령 옛길", ["경강로"], [(128.82501, 37.71547), (128.70048, 37.67873)]),
    (
        "hangye",
        "한계령",
        ["설악로"],
        [(128.52007, 38.07843), (128.4056, 38.0974), (128.367319, 38.109818)],
    ),
]
manual = {
    "cross": ["팔당대교"],
    "geum": ["대청로 연결점"],
    "bugak": ["창의문 부근", "북악산로 동쪽"],
    "namsan": ["장충단로", "남산 남측 진입", "남산도서관 부근"],
    "misi": ["고성 쪽 기점", "인제 쪽 기점"],
    "jungmi": ["중미산로 서쪽", "중미산로 동쪽"],
    "daegwal": ["강릉 쪽 기점", "평창 쪽 기점"],
    "hangye": ["양양 쪽 기점", "한계령 휴게소", "인제 쪽 기점"],
}


def select(rid, title, rels, points):
    named = isinstance(rels[0], str)
    r = n.Road([] if named else rels, match=(lambda t: t.get("name") in rels) if named else None)
    marks = []
    walk = []
    custom = iter(manual.get(rid, []))
    for j, m in enumerate(points):
        dist, idx = r.snap(m)
        name = n.st[m][0].split(" 인증센터")[0] if isinstance(m, int) else next(custom)
        name = {
            "양평군립미술관": "양평 쉼터 일대",
            "낙동강하구둑": "낙동강하굿둑",
            "섬진강댐": "섬진강 생활체육공원 일대",
            "통일전망대": "고성 출입신고소 일대",
            "영산강하구둑황포돛배": "영산강하굿둑",
        }.get(name, name)
        if j:
            p = r.path(walk[-1], idx, limit=260000)
            if not p:
                raise ValueError(f"No route to {name} in {rid}, offset {dist}")
            walk.extend(p[1:])
        else:
            walk = [idx]
        marks.append(
            {
                "name": name,
                "ref": m if isinstance(m, int) else None,
                "point": len(walk) - 1,
                "offset_m": round(float(dist), 1),
            }
        )
    print(rid, "anchored", r.stat(walk), "repeated", len(walk) - len(set(walk)))
    # remove short station spurs, keeping endpoints intact and logging nearest-point positions
    if rid not in ("jeju", "cross"):
        unique = {}
        path = []
        for a in walk:
            if a in unique:
                while path[-1] != a:
                    del unique[path.pop()]
            else:
                unique[a] = len(path)
                path.append(a)
        walk = path
    if rid == "cross":
        # Retain Tangeumdae's access spur. Start a new stage at its turnaround.
        first = marks[11]["point"]

        def simplify(spur):
            m = {}
            result = []
            for a in spur:
                if a in m:
                    while result[-1] != a:
                        del m[result.pop()]
                else:
                    m[a] = len(result)
                    result.append(a)
            return result

        walk = simplify(walk[: first + 1]) + simplify(walk[first:])[1:]
        print("  retained shared nodes between two independent stages", len(walk) - len(set(walk)))
    ways = r.ways(walk)
    xy = n.ll[walk]
    pos = n.pos[walk]
    tree = cKDTree(pos)
    for mark, m in zip(marks, points):
        a = n.st[m][1] if isinstance(m, int) else m
        if rid == "jeju" and mark is marks[-1]:
            mark["point"] = len(walk) - 1
            continue
        ds, z = tree.query(n.xy([a])[0])
        mark.update(point=int(z), offset_m=round(float(ds), 1))
    print(
        "  final",
        r.stat(walk, rid == "cross"),
        "worst offsets",
        [(m["name"], m["offset_m"]) for m in marks if m["offset_m"] > 80],
    )
    assert all(a["point"] < b["point"] for a, b in itertools.pairwise(marks)), marks
    print(
        "  source",
        np.round(xy[0], 6),
        np.round(xy[-1], 6),
        "min/max",
        np.round(xy.min(axis=0), 5),
        np.round(xy.max(axis=0), 5),
    )
    points = xy.tolist()
    obj = {
        "id": rid,
        "title": title,
        "relations": [] if named else rels,
        "roads": rels if named else [],
        "points": points,
        "nodes": n.ids[walk].tolist(),
        "ways": ways,
        "edges": {int(w): {**n.tags[w], "in_route": bool(w in r.main)} for w in dict.fromkeys(ways)},
        "marks": marks,
    }
    Path("work/" + rid + ".json").write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")))


if __name__ == "__main__":
    n.init()
    # Six bicycle-designated relation members in Mungyeong only. These are subject to human review.
    # This is a virtual course. Flag every such edge for review and keep its tags.
    extra = {126334037, 126333935, 126333912, 561756251, 126333931, 586632132}
    assert extra <= n.members([8281515])
    idx = {int(k): i for i, k in enumerate(n.ids)}
    links = []
    for w in sorted(extra):
        ids, t = n.W[w]
        assert (
            t.get("bicycle") == "designated"
            and t.get("motorroad") != "yes"
            and t.get("access") not in ("private", "no")
            and t.get("oneway") == "yes"
        )
        n.tags[w] = t
        for k in ids:
            if k not in idx:
                idx[k] = len(idx)
        for a, b in itertools.pairwise(ids):
            links.append([idx[a], idx[b], w])
    new_ids = list(idx)[len(n.ids) :]
    n.ids = np.r_[n.ids, new_ids].astype(np.int64)
    n.ll = np.vstack([n.ll, [n.N[k] for k in new_ids]])
    n.pos = np.vstack([n.pos, n.xy([n.N[k] for k in new_ids])])
    e = np.array(links)
    n.raw = np.vstack([n.raw, e])
    n.L = np.r_[n.L, np.linalg.norm(n.pos[e[:, 1]] - n.pos[e[:, 0]], axis=1)]
    n.pix, n.ix = np.unique(n.raw[:, 2], return_inverse=True)
    n.weights = np.array([n.costs(n.tags[i]) for i in n.pix])
    for params in roster:
        if len(sys.argv) == 1 or params[0] in sys.argv[1:]:
            select(*params)
