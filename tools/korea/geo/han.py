"""Carry the elevated road network beyond the riding line and survey the far bank.

Main bridge footprints, bike positions, grades and video observations are
untouched. Distinct layers can share an x,n coordinate, so a road may join a
ramp only at an actual OSM node. A visually close road is not a connection.
"""

import gzip
import json
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import shapely as sh
from bake import base, get, out, xyproj
from scipy.spatial import cKDTree
from shapely.ops import substring
from survey import PASSAGES, number, samples

FILE = Path("work/han.json.gz")
STAGES = {"river": "kr-river-01", "kr-cross-03": "kr-cross-03"}
MAIN = {w: name for name, ways in PASSAGES.items() for w in ways}


def road_mode(t):
    if t.get("railway") in {"rail", "subway"}:
        return "rail"
    h = t.get("highway")
    if h in {"footway", "cycleway", "pedestrian", "steps", "path"}:
        return "walk"
    if h in {
        "motorway",
        "motorway_link",
        "trunk",
        "trunk_link",
        "primary",
        "primary_link",
        "secondary",
        "secondary_link",
        "tertiary",
        "tertiary_link",
        "service",
        "residential",
    }:
        return "road"
    return None


def source():
    if FILE.exists():
        with gzip.open(FILE, "rt", encoding="utf-8") as f:
            obj = json.load(f)
            return obj["towers"], {way: (t, p) for way, t, p in obj["network"]}
    towers = []
    network = {}
    with open("work/seoul_osm.ndjson", encoding="utf-8") as stream:
        for row in stream:
            way, t, p = json.loads(row)
            x, y = p[0][1:]
            if road_mode(t) and 126.895 < x < 127.165 and 37.477 < y < 37.59:
                keys = ("highway", "railway", "layer", "bridge", "tunnel", "oneway")
                network[way] = ({k: t[k] for k in keys if k in t}, p)
            if not 126.938 < x < 127.151 or not 37.504 < y < 37.57:
                continue
            if (
                t.get("building") in (None, "no", "construction", "roof", "ruins")
                or len(p) < 4
                or p[0] != p[-1]
            ):
                continue
            h = number(t.get("height"), 0) or 3.28 * number(t.get("building:levels"), 0)
            if 28 <= h <= 400:
                towers.append([way, t.get("height"), t.get("building:levels"), [pt[1:] for pt in p]])
    return towers, network


def skyline(raw, doc, city):
    """Choose tall buildings beyond an actual stretch of the Han, using its
    shoreline as a visibility test. Avoid taking a few precincts exclusively."""
    project = xyproj(*doc["origin"])
    dem = get(base / "terrain/kr-river-01.json")
    heights = np.array(dem["grid"]).reshape(dem["height"], dem["width"])
    near = {b[7] for b in city["buildings"]}
    water = sh.union_all([sh.Polygon(r) for r in city["river"]])
    route = sh.LineString(doc["path"])
    ss = np.arange(0, route.length, 4)
    points = sh.get_coordinates(sh.line_interpolate_point(route, ss))
    tangents = np.gradient(points, axis=0)
    tree = cKDTree(points)
    d, _idx = tree.query(project([q[3][0] for q in raw]))
    options = []
    for i in np.flatnonzero((d > 770) & (d < 2200)):
        way, h, levels, ll = raw[i]
        if way in near:
            continue
        shape = sh.Polygon(project(ll))
        if not shape.is_valid or shape.area < 65 or shape.area > 27000:
            continue
        p = sh.oriented_envelope(shape)
        corners = np.array(p.exterior.coords[:4])
        c = corners.mean(axis=0)
        x, n = c
        distance, j = tree.query(c)
        if not 865 <= distance <= 2100:
            continue
        direction = tangents[j]
        delta = c - points[j]
        if direction[0] * delta[1] - direction[1] * delta[0] <= 0:
            continue
        ray = sh.LineString([points[j], c])
        if ray.intersection(water).length < 310 or sh.Point(c).within(water):
            continue
        a, b = corners[1] - corners[0], corners[2] - corners[1]
        w, depth = np.linalg.norm([a, b], axis=1)
        if min(w, depth) < 5 or max(w, depth) > 160:
            continue
        height = number(h, 0) or 3.28 * number(levels, 0)
        col = round((x - dem["x"]) / dem["dx"])
        row = round((n - dem["n"]) / dem["dx"])
        z = max(7, float(np.percentile(heights[row - 1 : row + 2, col - 1 : col + 2], 25)) - 8)
        base_y = round(z - 2, 1)
        record = [
            round(float(x), 1),
            round(float(n), 1),
            base_y,
            round(float(w) * 0.96, 1),
            round(float(depth) * 0.96, 1),
            round(height + 2, 1),
            round(float(np.arctan2(*a[::-1])), 3),
            way,
            1,
        ]
        score = height * 1000 / (distance + 300)
        options.append((int(ss[j] / 160), -score, way, i, record))
    # Prefer the strongest skyline silhouette in each station bin. A
    # minimum 34 m centre separation keeps neighbouring roof masses legible.
    rank = Counter()
    ranked = []
    for station, score, way, i, row in sorted(options):
        ranked.append((rank[station], score, way, i, row))
        rank[station] += 1
    selected = []
    records = []
    for _, _, way, i, row in sorted(ranked):
        if any((row[0] - o[0]) ** 2 + (row[1] - o[1]) ** 2 < 34**2 for o in records):
            continue
        selected.append(raw[i])
        records.append(row)
        if len(records) == 320:
            break
    assert 150 <= len(records) <= 350
    order = np.argsort([r[0] for r in selected])
    return [records[i] for i in order], [selected[i] for i in order]


def reproject_towers(rows, selected, doc):
    project = xyproj(*doc["origin"])
    result = []
    for row, raw in zip(rows, selected, strict=True):
        shape = sh.Polygon(project(raw[-1]))
        original = sh.oriented_envelope(shape)
        points = np.array(original.exterior.coords[:4])
        x, n = points.mean(axis=0)
        a, b = points[1] - points[0], points[2] - points[1]
        w, depth = np.linalg.norm([a, b], axis=1)
        result.append(
            [
                round(float(x), 1),
                round(float(n), 1),
                row[2],
                round(float(w) * 0.96, 1),
                round(float(depth) * 0.96, 1),
                row[5],
                round(float(np.arctan2(*a[::-1])), 3),
                *row[7:],
            ]
        )
    return result


def layer(tags):
    try:
        return int(tags.get("layer", 0))
    except ValueError:
        return 0


class Junctions:
    def __init__(self, network, doc, corridor, used):
        self.network = network
        self.project = xyproj(*doc["origin"])
        self.ways = {}
        self.used = used
        self.nodes = defaultdict(list)
        for way, (t, points) in network.items():
            for i, (node, x, y) in enumerate(points):
                self.nodes[node].append((way, i))
        self.owned = {r["wayIds"][0] for r in corridor["decks"]}
        self.walks = {r["wayIds"][0] for r in corridor["paths"]}
        self.ridden = set(get(base / "osm" / (doc["info"]["group"] + ".json"))["ways"])
        self.known = set(MAIN) | self.owned | self.ridden | self.walks

    def axis(self, way):
        if way not in self.ways:
            _t, p = self.network[way]
            xy = self.project([q[1:] for q in p])
            self.ways[way] = xy
        return self.ways[way]

    def continuation(self, way, end):
        # The candidate leaving the node is ranked by the dot product of
        # its tangent and the incoming one. Already rendered roads are hosts.
        tags, points = self.network[way]
        last = self.axis(way)
        if end == 0:
            last = last[::-1]
        tangent = last[-1] - last[-2]
        tangent = tangent / max(0.001, np.linalg.norm(tangent))
        node = points[end][0]
        choices = []
        for nxt, k in self.nodes[node]:
            if nxt == way:
                continue
            t, p = self.network[nxt]
            if road_mode(t) != road_mode(tags):
                continue
            self.used.add(nxt)
            if 0 < k < len(p) - 1:
                if nxt in self.known:
                    return ("join", nxt, None)
                # A future approach may own this road once the adjacent
                # parent deck is processed. Keep the actual OSM node.
                choices.append((0.10, nxt, k))
                continue
            xy = self.axis(nxt)
            if k == len(p) - 1:
                xy = xy[::-1]
            delta = xy[1] - xy[0]
            score = delta @ tangent / max(0.001, np.linalg.norm(delta))
            if t.get("highway") == tags.get("highway"):
                score += 0.12
            choices.append((score, nxt, k))
        if not choices:
            return None
        _, nxt, k = max(choices)
        if nxt in self.known or 0 < k < len(self.network[nxt][1]) - 1:
            return ("join", nxt, None)
        return ("continue", nxt, -1 if k == 0 else 0)

    def approach(self, way, end, anchor):
        at = way
        edge = end
        pts = [self.axis(way)[end].tolist()]
        visited = {way}
        ways = []
        elevated = 0.0
        runout = 0.0
        height = layer(self.network[way][0])
        host = None
        terminal = None
        kind = "deck"
        for _ in range(5):
            choice = self.continuation(at, edge)
            if choice is None:
                break
            action, nxt, next_edge = choice
            if nxt in visited:
                break
            tags = self.network[nxt][0]
            if action == "join":
                if nxt not in self.known and ways and layer(tags) <= 0:
                    # A mapped surface merge. Do not ask the renderer to
                    # match the altitude of a motorway it does not draw.
                    terminal = nxt
                    kind = "ground"
                    height = 0
                    if not runout:
                        elevated = max(0, elevated - 80)
                else:
                    host = nxt
                    if kind != "ground":
                        height = layer(tags)
                    if not ways:
                        kind = "join"
                break
            visited.add(nxt)
            q = self.axis(nxt)
            if next_edge == 0:
                q = q[::-1]
            if np.linalg.norm(q[0] - pts[-1]) > 0.02:
                raise ValueError("Disconnected approach")
            line = sh.LineString(q)
            is_high = tags.get("bridge") in {"yes", "viaduct"} or layer(tags) > 0
            if not is_high:
                kind = "ground"
                height = 0
                line = substring(line, 0, min(152 - runout, line.length))
                runout += line.length
            else:
                if runout > 0:
                    break
                height = max(1, layer(tags))
                elevated += line.length
            pts.extend(line.coords[1:])
            ways.append(nxt)
            self.known.add(nxt)
            if runout >= 115 or elevated > 430:
                break
            at = nxt
            edge = next_edge
        if not ways and host is None:
            return None
        axis = samples(sh.LineString(pts)) if ways else [anchor]
        axis[0] = anchor
        data = {
            "end": end,
            "kind": kind,
            "wayIds": ways,
            "axis": axis,
            "layer": height,
            "raisedMetres": round(elevated, 2),
        }
        if host is not None:
            data["host"] = host
        if terminal is not None:
            data["terminalWayId"] = terminal
        return data

    def extend(self, doc):
        for row in doc["corridor"]["decks"]:
            way = row["wayIds"][0]
            self.used.add(way)
            xy = self.axis(way)
            row["axis"] = samples(sh.LineString(xy))
            approaches = []
            for end in (0, -1):
                entry = self.approach(way, end, row["axis"][end])
                if entry:
                    approaches.append(entry)
                    if entry.get("host") in self.ridden:
                        row["atGrade"] = True
            row["approaches"] = approaches


def main():
    raw, network = source()
    used = set()
    for key, stage in STAGES.items():
        path = base / "seoul" / (key + ".json")
        city = get(path)
        doc = get(base / "stages" / (stage + ".json"))
        if key == "river":
            towers, selected = skyline(raw, doc, city)
            city["skyline"] = towers
        else:
            city["skyline"] = reproject_towers(towers, selected, doc)
        graph = Junctions(network, doc, city["corridor"], used)
        graph.extend(city)
        out(path, city)
        print(
            key,
            len(city["skyline"]),
            Counter(link["kind"] for row in city["corridor"]["decks"] for link in row["approaches"]),
        )
    packed = {"towers": selected, "network": [[way, *network[way]] for way in sorted(used)]}
    data = json.dumps(packed, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    FILE.write_bytes(gzip.compress(data, mtime=0, compresslevel=7))


if __name__ == "__main__":
    main()
