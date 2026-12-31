import gzip
import itertools
import json
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from pyproj import Geod, Transformer
from scipy.ndimage import gaussian_filter1d, median_filter

G = Geod(ellps="WGS84")
sets = [
    "cross",
    "bukhan",
    "seomjin",
    "jeju",
    "gangwon",
    "gyeongbuk",
    "geum",
    "yeongsan",
    "ocheon",
    "bugak",
    "namsan",
    "misi",
    "jungmi",
    "daegwal",
    "hangye",
]
base = Path("release/db")


def out(p, data):
    p.parent.mkdir(exist_ok=True, parents=True)
    p.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False))


def get(p):
    return json.loads(Path(p).read_text())


def segs(flags):
    return np.nonzero(np.diff(np.r_[0, np.array(flags, dtype=np.int8), 0]))[0].reshape(-1, 2)


@lru_cache(maxsize=4)
def tile(x, y):
    p = Path(f"raw/N{int(y)}E{int(x)}.hgt.gz")
    z = np.frombuffer(gzip.decompress(p.read_bytes()), dtype=">i2").reshape(3601, 3601)
    return z


def elev(coord, key):
    # Keep the four raw signed HGT samples used by each bilinear lookup.
    # Delta coding applies to the integer samples only; expanded values
    # and fractional coordinates stay identical in an offline rebuild.
    from_snapshot = Path("work/skadi.npz").is_file()
    if from_snapshot:
        with np.load("work/skadi.npz", allow_pickle=False) as data:
            corners = data[key].T
        assert corners.shape == (len(coord), 4)
    else:
        corners = np.empty((len(coord), 4), dtype="<i2")
    ll = np.asarray(coord)
    kk = np.floor(ll).astype(int)
    h = np.zeros(len(ll))
    for x, y in np.unique(kk, axis=0):
        idx = (kk[:, 0] == x) & (kk[:, 1] == y)
        uv = (ll[idx] - [x, y]) * 3600
        uv[:, 1] = 3600 - uv[:, 1]
        i, j = np.floor(uv).astype(int).clip(0, 3599).T
        u, v = uv.T - [i, j]
        if from_snapshot:
            a, db, dc, dd = corners[idx].T
            b = a + db
            c = a + dc
            d = b + c - a + dd
        else:
            z = tile(x, y)
            a, b, c, d = z[j, i], z[j, i + 1], z[j + 1, i], z[j + 1, i + 1]
            corners[idx] = np.column_stack([a, b - a, c - a, d - b - c + a])
        h[idx] = (1 - v) * ((1 - u) * a + u * b) + v * ((1 - u) * c + u * d)
        assert np.min([a, b, c, d]) > -32000
    if not from_snapshot:
        np.save("work/posts/" + key + ".npy", corners.T, allow_pickle=False)
    return h


def xyproj(lon, lat):
    tr = Transformer.from_crs(
        "EPSG:4326", f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m", always_xy=True
    )
    return lambda coords: np.column_stack(tr.transform(*np.asarray(coords).T))


def route(rid):
    obj = get("work/" + rid + ".json")
    ll = np.array(obj["points"])
    e = [obj["edges"][str(w)] for w in obj["ways"]]
    dist = G.inv(*ll[:-1].T, *ll[1:].T)[2]
    sta = np.r_[0, dist.cumsum()]
    assert np.all(dist > 0) and len(e) == len(dist)
    stop = sta[-1]
    ma = obj["marks"]
    for m in ma:
        m["m"] = round(sta[m["point"]], 2)
    if rid == "cross":
        for title in ["박진교", "유등수문"]:
            i = next(i for i, v in enumerate(e) if v.get("name") == title and sta[i] > 450000)
            ma.append(
                {
                    "name": title,
                    "point": i,
                    "ref": None,
                    "offset_m": None,
                    "m": round(sta[i], 2),
                    "split": True,
                }
            )
        ma.sort(key=lambda m: m["point"])
    m0 = ma[0]
    # Main cut points coincide exactly with the original OSM nodes. Other courses use selected markers.
    bounds = [m0]
    for m in ma[1:]:
        length = m["m"] - bounds[-1]["m"]
        if (
            length < 3800
            or (m != ma[-1] and stop - m["m"] < 3800)
            or (
                rid
                in [
                    "hangye",
                    "namsan",
                    "bugak",
                    "misi",
                    "daegwal",
                    "jungmi",
                    "river",
                    "city",
                    "seoulwest",
                ]
                and m != ma[-1]
            )
        ):
            continue
        if length > 35200:
            j = int(np.argmin(abs(sta - (m["m"] + bounds[-1]["m"]) / 2)))
            bounds.append(
                {
                    "name": obj["title"] + " 중간점",
                    "point": j,
                    "ref": None,
                    "m": round(sta[j], 2),
                    "split": True,
                    "offset_m": None,
                }
            )
        bounds.append(m)
    assert bounds[-1] == ma[-1], (rid, bounds[-1], ma[-1])
    # Uniform sample grid on ellipsoidal station, independent of source vertex density.
    grid = np.linspace(0, stop, int(np.ceil(stop / 10)) + 1)

    def interp(ss):
        return np.stack([np.interp(ss, sta, y) for y in ll.T], axis=1)

    raw = elev(interp(grid), rid)

    def tag(t):
        return np.array([k.get(t, "no") not in ["no", "false", "0"] for k in e])

    bridge = tag("bridge")
    tunnel = tag("tunnel")
    islink = np.array([not k["in_route"] for k in e])
    review = np.array([k["highway"] in ["trunk", "trunk_link"] for k in e])
    urb = np.array([k["highway"] in ["primary", "primary_link"] for k in e])
    h = np.maximum(raw, 0)
    for i, j in segs(bridge | tunnel):
        if sta[j] - sta[i] < 15:
            continue
        left = max(0, np.searchsorted(grid, sta[i] - 15) - 1)
        right = min(len(h) - 1, np.searchsorted(grid, sta[j] + 15))
        h[left : right + 1] = np.linspace(h[left], h[right], right - left + 1)
    hm = median_filter(h, size=7, mode="nearest")

    def profile(sig):
        return gaussian_filter1d(hm, sig / (grid[1] - grid[0]), mode="nearest")

    spans = []
    for label, flags in [
        ("link", islink),
        ("check", review),
        ("bridge", bridge),
        ("tunnel", tunnel),
        ("primary", urb),
    ]:
        for i, j in segs(flags):
            spans.append(
                [
                    label,
                    round(sta[i], 2),
                    round(sta[j], 2),
                    list(dict.fromkeys(obj["ways"][i:j])),
                    [name for name in dict.fromkeys([k.get("name") for k in e[i:j]]) if name],
                ]
            )

    def gain(h):
        return round(float(np.maximum(np.diff(h), 0).sum()))

    profiles = [profile(x) for x in (40, 80, 150)]
    high = profiles[1]
    stages = []
    for n, (a, b) in enumerate(itertools.pairwise(bounds)):
        i, j = a["point"], b["point"]
        start, end = sta[i], sta[j]
        length = end - start
        assert 3700 < length < 36000, (rid, n, length)
        id = "kr-" + rid + "-" + str(n + 1).zfill(2)
        # Keep every original vertex even where the 10 m sample would cut a corner.
        z = np.unique(np.r_[sta[i : j + 1], grid[(grid > start + 0.1) & (grid < end - 0.1)]])
        z = z[np.r_[True, np.diff(z) > 0.00001]]
        p = interp(z)
        org = np.round(np.mean(p, axis=0), 7).tolist()
        axis = xyproj(*org)(p)
        samplez = np.interp(z, grid, high)
        axislen = np.r_[0, np.linalg.norm(np.diff(axis, axis=0), axis=1).cumsum()]
        assert np.all(np.diff(axislen) > 0)
        heights = [np.interp(z, grid, k) for k in profiles]

        def subtotal(flags, i=i, j=j):
            return round(float(dist[i:j][flags[i:j]].sum()), 1)

        item = {
            "id": id,
            "group": rid,
            "n": n + 1,
            "title": a["name"] + " → " + b["name"],
            "start": round(start, 2),
            "end": round(end, 2),
            "length": round(length, 2),
            "link": subtotal(islink),
            "check": subtotal(review),
            "primary": subtotal(urb),
            "bridge": subtotal(bridge),
            "tunnel": subtotal(tunnel),
            "gain": gain(samplez),
            "desc": gain(-samplez),
            "gainTest": [gain(q) for q in heights],
            "low": round(float(samplez.min()), 1),
            "high": round(float(samplez.max()), 1),
            "peak": round(z[samplez.argmax()] - start, 1),
            "first": i,
            "last": j,
        }
        stage = {
            "id": id,
            "origin": org,
            "loop": False,
            "park": False,
            "path": np.round(axis, 3).tolist(),
            "pathElevation": np.round(samplez, 3).tolist(),
            "stops": [0],
            "length": round(float(axislen[-1]), 4),
            "info": item,
            "credit": "© OpenStreetMap contributors · ODbL 1.0 | SRTM via Mapzen · USGS | Pelagic Korea study",
        }
        out(base / "stages" / (id + ".json"), stage)
        stages.append(item)
    summary = {
        "id": rid,
        "name": obj["title"],
        "length": round(stop, 2),
        "vertices": len(ll),
        "gain": gain(high),
        "gainTest": [gain(q) for q in profiles],
        "low": round(float(high.min()), 1),
        "high": round(float(high.max()), 1),
        "link": round(float(dist[islink].sum()), 2),
        "check": round(float(dist[review].sum()), 2),
        "primary": round(float(dist[urb].sum()), 2),
        "peaks": round(float(grid[high.argmax()]), 2),
        "stages": stages,
        "marks": ma,
        "relations": obj["relations"],
        "roads": obj["roads"],
        "bridgeCount": len(segs(bridge)),
        "tunnelCount": len(segs(tunnel)),
        "longestEdge": round(float(dist.max()), 1),
        "edgeCount300": int((dist > 300).sum()),
        "spans": spans,
    }
    out(base / "groups" / (rid + ".json"), summary)
    out(base / "osm" / (rid + ".json"), {**obj, "m": sta.round(3).tolist()})
    with (base / "groups" / (rid + ".geojson")).open("w") as f:
        f.write(
            json.dumps(
                {
                    "type": "FeatureCollection",
                    "name": rid,
                    "attribution": "© OpenStreetMap contributors. ODbL 1.0. Indoor route study only.",
                    "features": [
                        {
                            "type": "Feature",
                            "properties": stage,
                            "geometry": {
                                "type": "LineString",
                                "coordinates": ll[stage["first"] : stage["last"] + 1].tolist(),
                            },
                        }
                        for stage in stages
                    ],
                },
                ensure_ascii=False,
                separators=(",", ":"),
            )
        )
    # Independent visualisation profiles and audit references, no embedded HTML / API data.
    np.savez("work/profile-" + rid + ".npz", grid=grid, raw=raw, h=high, sta=sta, ll=ll)
    print(
        rid,
        round(stop / 1000, 3),
        len(stages),
        summary["gainTest"],
        summary["high"],
        summary["bridgeCount"],
        summary["tunnelCount"],
        flush=True,
    )


if __name__ == "__main__":
    for rid in sys.argv[1:] or sets + ["city", "river", "seoulwest"]:
        route(rid)
