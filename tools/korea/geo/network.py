import itertools
import json
from pathlib import Path

import numpy as np
import scipy.sparse as sp
from common import N, R, W, get, st
from pyproj import Transformer
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree

trans = Transformer.from_crs(4326, 5179, always_xy=True)


def xy(x):
    return np.column_stack(trans.transform(*np.array(x).T))


def members(rs):
    return {w for r in rs for k, w, _ in R[r][1] if k == "w"}


def eligible(t):
    h = t.get("highway")
    if h not in (
        "path",
        "cycleway",
        "pedestrian",
        "footway",
        "residential",
        "unclassified",
        "service",
        "living_street",
        "tertiary",
        "tertiary_link",
        "secondary",
        "secondary_link",
        "primary",
        "primary_link",
        "track",
    ):
        return False
    if (
        t.get("motorroad") == "yes"
        or t.get("access")
        in ("no", "private", "military", "customers", "permit", "agricultural", "forestry")
        or t.get("bicycle") in ("private", "no", "dismount", "use_sidepath", "destination")
    ):
        return False
    return not (
        h in ("footway", "pedestrian") and t.get("bicycle") not in ("yes", "designated", "permissive")
    )


def make():
    with open("work/local.ndjson", encoding="utf-8") as stream:
        for line in stream:
            i, t, p = json.loads(line)
            if eligible(t):
                W[i] = [[k for k, x, y in p], t]
                for k, x, y in p:
                    N[k] = [x, y]
    pairs = []
    mp = {}
    coords = []
    tags = {}
    for w, (ids, t) in W.items():
        if not eligible(t) or len(ids) < 2:
            continue
        q = []
        for i in ids:
            if i not in mp:
                mp[i] = len(coords)
                coords.append(N[i])
            q.append(mp[i])
        tags[w] = t
        oneway = t.get("oneway:bicycle", t.get("oneway", ""))
        forward = oneway not in ["-1", "reverse"] and t.get("bicycle:forward") != "no"
        back = oneway not in ["yes", "true", "1"] and t.get("bicycle:backward") != "no"
        for a, b in itertools.pairwise(q):
            if a == b:
                continue
            if forward:
                pairs.append((a, b, w))
            if back:
                pairs.append((b, a, w))
    raw = np.array(pairs, dtype=np.int64)
    ll = np.array(coords)
    pos = xy(ll)
    L = np.linalg.norm(pos[raw[:, 0]] - pos[raw[:, 1]], axis=1)
    print("coords", len(coords), "edges", len(raw), "ways", len(tags))
    np.savez("work/net.npz", ids=np.array(list(mp)), pos=pos, ll=ll, raw=raw, L=L)
    Path("work/tags.json").write_text(json.dumps(tags, ensure_ascii=False, separators=(",", ":")))


def read():
    global ids, pos, ll, raw, L, tags
    data = np.load("work/net.npz")
    ids, pos, ll, raw, L = [data[k] for k in ("ids", "pos", "ll", "raw", "L")]
    tags = get("tags")


def costs(t):
    h = t["highway"]
    if h == "cycleway":
        return 1.0
    if t.get("bicycle") in ("yes", "designated"):
        return 1.16
    return {
        "primary": 3,
        "primary_link": 3.5,
        "secondary": 2,
        "secondary_link": 2.2,
        "service": 1.4,
        "tertiary": 1.5,
        "tertiary_link": 1.6,
        "residential": 1.35,
        "unclassified": 1.5,
        "path": 2,
        "track": 2,
    }.get(h, 1.8)


def init():
    global pix, weights, ix
    read()
    pix, ix = np.unique(raw[:, 2], return_inverse=True)
    weights = np.array([costs(tags[i]) for i in pix])


class Road:
    def __init__(self, rs, match=None, priority=7):
        self.rs = rs
        self.main = members(rs) if match is None else {w for w, t in tags.items() if match(t)}
        inR = np.isin(pix, list(self.main))
        costs2 = np.where(inR, np.minimum(1.65, weights**0.6), weights * priority)
        a, b, w = raw.T
        score = costs2[ix] * np.maximum(0.01, L)
        unique = np.lexsort((score, b, a))
        a, b = a[unique], b[unique]
        u = unique[np.r_[True, (a[1:] != a[:-1]) | (b[1:] != b[:-1])]]
        a, b, w = raw[u].T
        q = inR[ix[u]]
        self.sub = np.unique(np.r_[a[q], b[q]])
        self.tree = cKDTree(pos[self.sub])
        self.g = sp.csr_matrix((score[u], (a, b)), shape=(len(ll), len(ll)))
        self.ws = w
        assert np.all(self.g.indices == b)

    def snap(self, point, k=1):
        loc = st[point][1] if isinstance(point, int) else point
        ds, ns = self.tree.query(xy([loc])[0], k=k)
        return ds, self.sub[ns]

    def path(self, a, b, limit=220000):
        if a == b:
            return [a]
        dst, src = dijkstra(self.g, indices=a, return_predecessors=True, limit=limit)
        if not np.isfinite(dst[b]):
            return []
        walk = [b]
        while walk[-1] != a:
            walk.append(int(src[walk[-1]]))
        return walk[::-1]

    def ways(self, walk):
        p = self.g.indptr
        q = self.g.indices
        return [
            int(self.ws[p[a] + np.searchsorted(q[p[a] : p[a + 1]], b)])
            for a, b in itertools.pairwise(walk)
        ]

    def stat(self, walk, detail=False):
        if not walk:
            return "DISCONNECTED"
        w = self.ways(walk)
        z = np.linalg.norm(np.diff(pos[walk], axis=0), axis=1)
        off = np.array([x not in self.main for x in w])
        d = np.r_[0, np.cumsum(z)]
        t = f"{d[-1] / 1000:.2f} km | {sum(z[off]):.0f} m connectors"
        if detail:
            changes = np.where(np.diff(np.r_[0, off, 0]))[0].reshape(-1, 2)
            for i, j in changes:
                t += (
                    f"\n   +{d[i] / 1000:.1f} {d[j] - d[i]:.0f}m "
                    + str(np.round(ll[walk[i]], 5))
                    + " "
                    + ",".join(str(k) + ":" + tags[k].get("name", "-") for k in dict.fromkeys(w[i:j]))[
                        :140
                    ]
                )
        return t


def stamps(i):
    return [n for k, n, _ in R[i][1]]


mainst = (
    stamps(20700627)
    + [5542663098, 5542663096, (127.24149, 37.54679)]
    + stamps(20700626)[3:-1]
    + stamps(20700623)
    + stamps(20700628)[1:]
)
if __name__ == "__main__":
    make()
