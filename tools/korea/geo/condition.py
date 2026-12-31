import numpy as np
from bake import base, get, out
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.optimize import minimize
from scipy.spatial import cKDTree
from shapely import LineString, simplify


def blur(x, s):
    k = int(3 * s + 1)
    return gaussian_filter1d(
        np.pad(x, [(k, k), (0, 0)], mode="reflect", reflect_type="odd"), s, axis=0, truncate=3
    )[k:-k]


def sta(p):
    return np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]


def bound(h, d, max_slope):
    # Length-based bounded slope, with exactly preserved heights at seams.
    low = np.minimum(
        np.minimum.accumulate(h - max_slope * d) + max_slope * d,
        np.minimum.accumulate((h + max_slope * d)[::-1])[::-1] - max_slope * d,
    )
    high = np.maximum(
        np.maximum.accumulate(h + max_slope * d) - max_slope * d,
        np.maximum.accumulate((h - max_slope * d)[::-1])[::-1] + max_slope * d,
    )
    assert abs(h[0] - h[-1]) < max_slope * d[-1]
    return np.clip(
        (low + high) / 2,
        np.maximum(h[0] - d * max_slope, h[-1] - (d[-1] - d) * max_slope),
        np.minimum(h[0] + d * max_slope, h[-1] + (d[-1] - d) * max_slope),
    )


def fix_curve(q):
    # Limit discrete acceleration (vector change between successive
    # equally spaced chords). Avoid a cusp by penalizing short chords.
    sp = 3.0
    d = sta(q)
    t = np.linspace(0, d[-1], round(d[-1] / sp) + 1)
    sp = t[1]
    raw = np.column_stack([np.interp(t, d, c) for c in q.T])
    p = raw.copy()

    def objective(x):
        p[2:-2] = x.reshape((-1, 2))
        loss = p - raw
        vel = p[1:] - p[:-1]
        acc = vel[1:] - vel[:-1]
        lv = np.sqrt((vel * vel).sum(axis=1) + 1e-12)
        la = np.sqrt((acc * acc).sum(axis=1) + 1e-12)
        excess = np.maximum(la - sp * sp * 0.082, 0)
        speed = np.minimum(lv - 0.97 * sp, 0) + np.maximum(lv - sp * 1.08, 0)
        val = (
            (loss * loss).sum()
            + 1200 * (speed @ speed)
            + 1300 * (excess @ excess)
            + 4 * (acc * acc).sum()
        )
        ga = acc * (4 + 1300 * excess / la)[:, None]
        gv = vel * (1200 * speed / lv)[:, None]
        gv[:-1] -= ga
        gv[1:] += ga
        loss[:-1] -= gv
        loss[1:] += gv
        return val, 2 * loss[2:-2].ravel()

    a = minimize(
        objective, p[2:-2].ravel(), method="L-BFGS-B", jac=True, options={"maxiter": 390, "ftol": 1e-8}
    )
    p[2:-2] = a.x.reshape(-1, 2)
    return q + np.column_stack([np.interp(d, t, c) for c in (p - raw).T])


def preserve_crest(profile, source, metres, safe, side):
    """Remove a cusp introduced by separately grade-limiting open stages.

    A nearly flat summit on the provisional elevation trace can become two
    slopes of opposite sign at the clamp limit. A smooth upper bound on the
    height difference keeps the surveyed summit fixed. The shape is level for
    the longitudinal sampling kernel, then reaches the slope cap gradually.
    """
    origin = metres[side]
    sample = origin + (12 if side == 0 else -12)
    before = abs(np.interp(sample, metres, source) - source[side]) / 12
    after = abs(np.interp(sample, metres, profile) - profile[side]) / 12
    if before > 0.03 or after < 0.08:
        return profile
    t = np.maximum(0, abs(safe - safe[side]) - 16)
    ramp = 44
    envelope = 0.107 * np.where(t < ramp, t**2 / (2 * ramp), t - ramp / 2)
    residual = profile - profile[side]
    delta = np.abs(residual)
    edge = np.maximum(0, 1.2 - abs(envelope - delta))
    limited = np.maximum(0, np.minimum(envelope, delta) - edge**2 / 4.8)
    fitted = profile[side] + np.sign(residual) * limited
    assert np.max(np.abs(fitted[[0, -1]] - profile[[0, -1]])) < 1e-8
    return fitted


def prepare(file):
    data = get(file)
    info = data["info"]
    group = info["group"]
    xy = np.array(data["path"])
    h = np.array(data["pathElevation"])
    s = sta(xy)
    fine = np.linspace(0, s[-1], round(s[-1]) + 1)
    x = np.column_stack([np.interp(fine, s, c) for c in xy.T])
    z = np.interp(fine, s, h)
    initial = x.copy()
    # Use the original alignment whenever its one-metre curvature is appropriate.
    for magnitude in (3, 4, 5, 6):
        q = blur(x, 3.89)
        derivatives = np.gradient(q, axis=0)
        rate = np.linalg.norm(derivatives, axis=1)
        theta = np.unwrap(np.arctan2(*derivatives.T))
        k = np.abs(np.gradient(theta)) / np.maximum(rate, 0.05)
        bad = (k > 0.103) | (rate < 0.72)
        if not bad.any():
            break
        mask = maximum_filter1d(bad.astype(float), int(magnitude * 7 + 1))
        f = gaussian_filter1d(mask, magnitude * 1.1)[:, None]
        x += f * (blur(x, magnitude) - x)
        x[[0, -1]] = initial[[0, -1]]
    # Surface resampling prevents a heavily smoothed corner from amplifying slope.
    for repeat in range(3):
        d = sta(x)
        g = np.linspace(0, d[-1], 1 + round(d[-1]))
        u = np.column_stack([np.interp(g, d, c) for c in x.T])
        q = blur(u, 3.89)
        v = np.gradient(q, axis=0)
        speed = np.linalg.norm(v, axis=1)
        theta = np.unwrap(np.arctan2(v[:, 1], v[:, 0]))
        k = np.abs(np.gradient(theta)) / np.maximum(speed, 0.05)
        danger = (k > 0.112) | (speed < 0.8)
        if not danger.any():
            break
        ix = np.flatnonzero(maximum_filter1d(danger, 111))
        for run in np.split(ix, np.where(np.diff(ix) > 1)[0] + 1):
            lo, hi = np.searchsorted(d, g[run[[0, -1]]])
            x[lo : hi + 1] = fix_curve(x[lo : hi + 1])
    d = sta(x)
    g = np.linspace(0, d[-1], 1 + round(d[-1]))
    q = blur(np.column_stack([np.interp(g, d, c) for c in x.T]), 4.4)
    safe = np.interp(d, g, sta(q))
    if group in ["city", "river", "seoulwest"]:
        # High city and tree returns often exceed the actual road by tens of metres.
        z = gaussian_filter1d(z, 225, mode="nearest")
        if group != "city":
            z = 6.3 + 0.16 * z
        else:
            z = 22 + 0.4 * (z - 30)
    zfit = bound(z, safe, 0.107)
    # A shared start/end on Jeju needs a common altitude across the timing mat.
    if group == "jeju" and (info["n"] == 1 or info["n"] == 10):
        tilez = np.load("work/profile-jeju.npz")["h"]
        edge = 0 if info["n"] == 1 else -1
        target = (tilez[0] + tilez[-1]) * 0.5
        zfit += (target - zfit[edge]) * np.maximum(0, 1 - np.abs(d - d[edge]) / 120)
        zfit = bound(zfit, safe, 0.107)
    # Decimate to a sub-decimetre tolerance. Keep intermediate samples on grades.
    pts = simplify(LineString(np.column_stack([d, zfit])), 0.015, preserve_topology=False)
    hs = np.array(pts.coords)[:, 0]
    simp = np.array(simplify(LineString(x), 0.035, preserve_topology=False).coords)
    subset = cKDTree(x).query(simp)[1]
    ix = np.unique(np.r_[subset, np.searchsorted(d, hs), np.arange(0, len(x), 25), 0, len(x) - 1])
    ix = ix[np.r_[True, np.diff(d[ix]) > 0.004]]
    # Preserve the fitted horizontal polyline, subdivision and the shared
    # WGS84 seam. Only the vertical profile is permitted to change here.
    count = len(get(base / "groups" / (group + ".json"))["stages"])
    if info["n"] > 1:
        zfit = preserve_crest(zfit, z, d, safe, 0)
    if info["n"] < count:
        zfit = preserve_crest(zfit, z, d, safe, -1)
    x2 = x[ix]
    z2 = zfit[ix]
    dc = sta(x2)
    shift = np.linalg.norm(x - initial, axis=1)
    info.update(
        gameLength=round(float(dc[-1]), 2),
        gameGain=round(float(np.maximum(0, np.diff(z2)).sum()), 1),
        gameMin=round(float(z2.min()), 1),
        gameMax=round(float(z2.max()), 1),
        shiftMax=round(float(shift.max()), 2),
        shiftOver5=int((shift > 5).sum()),
        heightAdjust=round(float(np.abs(zfit - np.interp(fine, s, h)).max()), 2),
    )
    data.update(
        path=x2.round(3).tolist(), pathElevation=z2.round(3).tolist(), length=round(float(dc[-1]), 3)
    )
    ix2 = np.unique(np.r_[0, np.arange(0, len(fine), 25), len(fine) - 1])
    data["stations"] = [[round(float(fine[i]), 1), round(float(d[i]), 1)] for i in ix2]
    out(base / "stages" / file.name, data)
    return info


if __name__ == "__main__":
    # Always start from an unmodified stage in the scratch folder.
    files = sorted((base / "stages").glob("*.json"))
    if any("gameGain" in get(f)["info"] for f in files):
        raise ValueError("Stage already conditioned. Regenerate it with bake.py first.")
    summary = [prepare(f) for f in files]
    for fn in (base / "groups").glob("*.json"):
        group = get(fn)
        group["stages"] = [it for it in summary if it["group"] == group["id"]]
        group["gameLength"] = round(sum(x["gameLength"] for x in group["stages"]), 1)
        group["gameGain"] = round(sum(x["gameGain"] for x in group["stages"]))
        out(fn, group)
    print(
        "stages",
        len(summary),
        "max horizontal changes",
        [
            (x["id"], x["shiftMax"], x["shiftOver5"])
            for x in sorted(summary, key=lambda x: -x["shiftMax"])[:8]
        ],
    )
