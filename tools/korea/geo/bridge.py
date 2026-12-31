"""Derive only virtual deck centre lines from tagged OSM ways.

The lines are scenery. Pelagic never follows an upper carriageway with
bicycle=no. Jamsu's built outline fixes the end points of the Banpo span.
"""

import itertools
import math

import numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely.geometry import LineString, Polygon

BRIDGES = {"truss", "rail", "bridge", "olympic", "banpo"}
# Deliberately avoid the ramp branches of the deck polygons. Each pair
# contains the OSM ways on the east and west sides of a single bridge.
LANES = {
    "반포대교": ((674432572, 1091571409), (37928409, 1091571410)),
    "청담대교": ((202271434,), (565664983, 46709876)),
    "올림픽대교": ((85983767,), (85983771,)),
}


def ordered(p):
    return p if p[0, 1] < p[-1, 1] else p[::-1]


def tracks(name, ways, project):
    curves = []
    for ids in LANES[name]:
        parts = [ordered(project(ways[i])) for i in ids]
        for start, end in itertools.pairwise(parts):
            assert np.linalg.norm(start[-1] - end[0]) < 0.05
        curves.append(np.concatenate(parts))
    cut = project(ways[1091571021]) if name == "반포대교" else None
    first = max(q[0, 1] for q in curves)
    last = min(q[-1, 1] for q in curves)
    if cut is not None:
        first, last = np.min(cut[:, 1]), np.max(cut[:, 1])
    lat = np.linspace(first, last, round((last - first) / 15) + 1)
    for q in curves:
        assert (np.diff(q[:, 1]) >= 0).all(), (name, q)
    pair = [np.interp(lat, q[:, 1], q[:, 0]) for q in curves]
    line = np.column_stack([np.mean(pair, axis=0), lat])
    return line


def from_polygon(p, angle):
    # Intersect cross-sections with the mapped deck. Narrow service roads
    # branching away from the main deck never alter these centre points.
    a = np.array([math.cos(angle), math.sin(angle)])
    b = np.array([-a[1], a[0]])
    matrix = np.stack([a, b], axis=0)
    q = p @ matrix.T
    shape = Polygon(q)
    assert shape.is_valid
    x0, y0, x1, y1 = shape.bounds
    line = []
    for x in np.linspace(x0 + 5, x1 - 5, round((x1 - x0) / 17) + 1):
        segment = LineString([(x, y0 - 10), (x, y1 + 10)]).intersection(shape)
        if segment.geom_type == "MultiLineString":
            segment = max(segment.geoms, key=lambda s: s.length)
        if segment.length > 5:
            line.append((x, segment.centroid.y))
    v = np.asarray(line)
    v[:, 1] = gaussian_filter1d(v[:, 1], 1.4, mode="nearest")
    return v @ matrix


def axis(name, ids, ways, project, angle):
    p = tracks(name, ways, project) if name in LANES else from_polygon(project(ways[ids[0]]), angle)
    p = ordered(p)
    step = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    samples = np.linspace(0, step[-1], 1 + 2 * round(step[-1] / 38))
    result = np.column_stack([np.interp(samples, step, c) for c in p.T])
    widths = np.linalg.norm(np.diff(result, axis=0), axis=1)
    assert widths.max() < 21 and widths.min() > 13
    return result
