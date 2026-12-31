"""Build small run-length encoded roadside profiles without changing physics.

Each profile samples the game’s actual forward direction. Left means a rider's
left; direction tags in source OSM ways are swapped when the course reverses.
An untagged or empty side is recorded as 'open', never asserted to be forest.
"""

import gzip
import itertools
import json
from collections import Counter
from pathlib import Path

import numpy as np
import shapely as sh
from bake import base, get, out, xyproj
from catalogue import GROUPS, inverse
from land_source import MAPPING
from scipy.spatial import cKDTree
from survey import number

SAMPLE = 50
OFFSETS = np.array([12.0, 34.0, 72.0, 135.0])
KINDS = {
    "cycleway": "cycleway",
    "footway": "path",
    "path": "path",
    "pedestrian": "path",
    "tertiary": "local",
    "secondary": "local",
    "secondary_link": "local",
    "tertiary_link": "local",
    "primary": "highway",
    "primary_link": "highway",
    "trunk": "highway",
    "trunk_link": "highway",
    "service": "lane",
    "unclassified": "lane",
    "living_street": "lane",
    "residential": "lane",
    "track": "lane",
}
SNAP = Path("work/land.json.gz")


def inputs():
    if not Path("work/regions.ndjson").is_file():
        with gzip.open(SNAP, "rt", encoding="utf-8") as stream:
            return json.load(stream)
    result = {"roads": get("work/road_tags.json")}
    for key in ("regions", "walk", "buildings"):
        with open("work/" + key + ".ndjson", encoding="utf-8") as stream:
            result[key] = sorted((json.loads(row) for row in stream), key=lambda row: row[0])
    return result


class Sources:
    def __init__(self, raw):
        self.raw = raw
        self.used = {k: set() for k in ("regions", "walk", "buildings")}
        self.blocks = sh.STRtree([sh.Point(r[-1][0]) for r in raw["buildings"]])
        self.paths = sh.STRtree([sh.LineString(r[-1]) for r in raw["walk"]])
        self.regions = sh.STRtree([sh.geometry.shape(r[-1]) for r in raw["regions"]])
        self.area = sh.area(self.regions.geometries)
        self.forward_pairs = {
            k: set(itertools.pairwise(nodes)) for k, (_, nodes) in raw["roads"].items()
        }

    def save(self):
        selected = {"roads": self.raw["roads"]}
        for key, ids in self.used.items():
            selected[key] = [self.raw[key][i] for i in sorted(ids)]
            print(key, len(ids))
        data = json.dumps(selected, ensure_ascii=False, separators=(",", ":")).encode()
        SNAP.write_bytes(gzip.compress(data, mtime=0, compresslevel=6))


class Profile:
    def __init__(self, doc, terrain, raw, source):
        self.source, self.raw, self.doc = source, raw, doc
        self.origin = doc["origin"]
        self.project = xyproj(*self.origin)
        self.inverse = inverse(self.origin)
        self.terrain = terrain
        path = np.asarray(doc["path"])
        self.axis = sh.LineString(path)
        self.stations = np.r_[0, np.linalg.norm(np.diff(path, axis=0), axis=1).cumsum()]
        self.length = self.stations[-1]
        self.edges = np.linspace(0, self.length, 1 + int(np.ceil(self.length / SAMPLE)))
        self.s = (self.edges[1:] + self.edges[:-1]) / 2
        self.points = self.position(self.s)
        tangent = self.position(self.s + 7) - self.position(self.s - 7)
        self.forward = tangent / np.linalg.norm(tangent, axis=1)[:, None]
        self.left = self.forward[:, ::-1] * [-1, 1]
        self.sides = (
            self.points[:, None, None, :]
            + np.array([1, -1])[None, :, None, None]
            * self.left[:, None, None, :]
            * OFFSETS[None, None, :, None]
        )
        # A coarse rectangle selects candidate objects before the final
        # distance test against the actual, winding stage centreline.
        lon, lat = self.inverse.transform(*path.T)
        self.box = sh.box(lon.min() - 0.004, lat.min() - 0.0035, lon.max() + 0.004, lat.max() + 0.0035)
        self.water = sh.STRtree([sh.Polygon(q["rings"][0], q["rings"][1:]) for q in terrain["water"]])

    def position(self, s):
        return np.column_stack([np.interp(s, self.stations, c) for c in np.array(self.axis.coords).T])

    def dem(self, xy):
        t = self.terrain
        p = (xy - [t["x"], t["n"]]) / t["dx"]
        cols, rows = np.floor(p).astype(int).T
        u, v = (p - np.floor(p)).T
        a = np.array(t["grid"]).reshape(t["height"], t["width"])
        return (1 - v) * ((1 - u) * a[rows, cols] + u * a[rows, cols + 1]) + v * (
            (1 - u) * a[rows + 1, cols] + u * a[rows + 1, cols + 1]
        )

    def buildings(self):
        ids = np.asarray(sorted(self.source.blocks.query(self.box)), dtype=int)
        if not len(ids):
            return []
        first = self.project(sh.get_coordinates(self.source.blocks.geometries[ids]))
        # Use the uniformly spaced sample points for the first broad-phase
        # test. Exact footprints are recovered below.
        distance, _ = cKDTree(self.points).query(first)
        ids = ids[distance < 315]
        if not len(ids):
            return []
        previous = base / "seoul" / (self.doc["id"] + ".json")
        omit = set()
        if previous.is_file():
            detail = get(previous)
            omit = {p[7] for p in detail["buildings"]}
        data = self.source.raw["buildings"]
        poly = np.array([sh.Polygon(self.project(data[i][-1])) for i in ids], dtype=object)
        area = sh.area(poly)
        mask = (area >= 31) & (area <= 20000) & sh.is_valid(poly)
        ids = ids[mask]
        if not len(ids):
            return []
        rectangles = sh.oriented_envelope(poly[mask])
        coords = sh.get_coordinates(rectangles).reshape(len(ids), 5, 2)[:, :4]
        c = coords.mean(axis=1)
        centres = sh.points(c)
        v1, v2 = coords[:, 1] - coords[:, 0], coords[:, 2] - coords[:, 1]
        w, d = np.linalg.norm(v1, axis=1), np.linalg.norm(v2, axis=1)
        nearest, _ix = cKDTree(self.points).query(c)
        safe = (np.minimum(w, d) > 3) & (np.maximum(w, d) < 140) & (nearest < 255)
        safe &= nearest > 5
        over_water = self.water.query(centres, predicate="within")[0]
        safe[over_water] = False
        mask_ids = np.flatnonzero(safe)
        if not len(mask_ids):
            return []
        close = sh.dwithin(self.axis, rectangles[mask_ids], 8.0)
        mask_ids = mask_ids[~close]
        if not len(mask_ids):
            return []
        s = sh.line_locate_point(self.axis, centres[mask_ids])
        y = np.interp(s, self.stations, self.doc["pathElevation"])
        grade = np.clip(self.dem(c[mask_ids]) - self.dem(self.position(s)), -24, 32)
        grade *= np.clip((nearest[mask_ids] - 20) / 95, 0, 1)
        y += grade - 1.6
        candidates = []
        for index, station, base_y in zip(mask_ids, s, y):
            i = ids[index]
            way, kind, raw_height, levels, _ = data[i]
            if way in omit:
                continue
            height = number(raw_height, 0) or 3.2 * number(levels, 0)
            measured = int(height >= 2)
            if not measured:
                floors = {
                    "apartments": 10,
                    "industrial": 2,
                    "commercial": 3,
                    "office": 5,
                    "retail": 2,
                    "school": 3,
                    "residential": 2,
                    "university": 4,
                }.get(kind, 1)
                height = 3.2 * (floors + (way % 3 if floors > 2 else way % 2)) + 1
            if nearest[index] > 150 and height < 9:
                continue
            x, n = c[index]
            record = [
                round(float(x), 1),
                round(float(n), 1),
                round(float(base_y), 1),
                round(float(w[index]) * 0.94, 1),
                round(float(d[index]) * 0.94, 1),
                round(min(185, height + 1.6), 1),
                round(float(np.arctan2(*v1[index][::-1])), 3),
                way,
                measured,
            ]
            candidates.append((int(station / 75), nearest[index] - 0.32 * height, way, i, record))
        # Keep a skyline and low buildings at each bend. Crowded apartment
        # complexes should not consume the complete budget before a village.
        order = Counter()
        pool = []
        for cell, score, way, i, record in sorted(candidates):
            pool.append((order[cell], score, way, i, record))
            order[cell] += 1
        selected = []
        occupied = set()
        for _, _, way, i, row in sorted(pool):
            coord = tuple(row[:2])
            if coord in occupied:
                continue
            occupied.add(coord)
            selected.append(row)
            self.source.used["buildings"].add(i)
            if len(selected) >= min(480, max(180, int(self.length / 48))):
                break
        return selected

    def cover(self, buildings):
        flat = self.sides.reshape(-1, 2)
        lon, lat = self.inverse.transform(*flat.T)
        point_ids, region_ids = self.source.regions.query(sh.points(lon, lat), predicate="within")
        cover = np.full(len(flat), "open", dtype=object)
        # A park or beach can be inside a much larger land-use polygon.
        # Resolve overlaps by the smallest original area, then by OSM id.
        ordered = np.lexsort((region_ids, -self.source.area[region_ids]))
        regions = self.source.raw["regions"]
        for i in ordered:
            ref = region_ids[i]
            self.source.used["regions"].add(ref)
            cover[point_ids[i]] = MAPPING[tuple(regions[ref][1])]
        wet, water_ids = self.water.query(sh.points(flat), predicate="within")
        for i, j in sorted(zip(wet, water_ids)):
            cover[i] = self.terrain["water"][j]["kind"]
        cover = cover.reshape(len(self.s), 2, -1)
        result = np.full((len(self.s), 2), "open", dtype=object)
        for k in range(len(self.s)):
            for side in (0, 1):
                hits = cover[k, side, :]
                if "sand" in hits[:3]:
                    result[k, side] = "sand"
                    continue
                if "rock" in hits[:2]:
                    result[k, side] = "rock"
                    continue
                # Keep the waterside visible behind narrow lawns and levees.
                water = next((v for v in hits[:3] if v in {"sea", "river", "lake"}), None)
                if water:
                    result[k, side] = water
                    continue
                votes = Counter()
                for weight, kind in zip((2, 3, 2, 1), hits):
                    if kind != "open":
                        votes[kind] += weight
                if votes:
                    result[k, side] = votes.most_common(1)[0][0]
        # A mapped cluster of buildings can indicate a settled edge where
        # OSM lacks an enclosing landuse polygon. Never infer a forest from
        # elevation alone, nor a village from an isolated farm building.
        if buildings:
            xy = np.asarray(buildings)[:, :2]
            probe = self.points[:, None, :] + self.left[:, None, :] * np.array([42, -42])[None, :, None]
            dense = cKDTree(xy).query_ball_point(probe, 55, return_length=True) >= 3
            result[dense & (result == "open")] = "homes"
        for side in (0, 1):
            row = result[:, side].copy()
            hole = np.flatnonzero((row[:-2] == row[2:]) & (row[1:-1] == "open")) + 1
            result[hole, side] = row[hole - 1]
        return result

    def walkers(self):
        candidates = sorted(self.source.paths.query(self.box))
        mask = np.zeros(len(self.s), dtype=int)
        if not candidates:
            return mask
        paths = sh.transform(self.source.paths.geometries.take(candidates), self.project)
        point_ids, local = sh.STRtree(paths).query(
            sh.points(self.points), predicate="dwithin", distance=16
        )
        for k, j in sorted(zip(point_ids, local)):
            i = candidates[j]
            labeled = self.source.raw["walk"][i][1]
            path = paths[j]
            station = path.project(sh.Point(self.points[k]))
            a = path.interpolate(max(0, station - 6))
            b = path.interpolate(min(path.length, station + 6))
            vector = np.array([b.x - a.x, b.y - a.y])
            size = np.linalg.norm(vector)
            if size < 5 or abs(vector @ self.forward[k]) < 0.90 * size:
                continue
            nearest = path.interpolate(station)
            offset = (np.asarray(nearest.coords[0]) - self.points[k]) @ self.left[k]
            if not 2.4 <= abs(offset) <= (16 if labeled else 11):
                continue
            mask[k] |= 1 if offset > 0 else 2
            self.source.used["walk"].add(i)
        return mask

    def road(self):
        raw = self.raw
        info = self.doc["info"]
        source, game = np.asarray(self.doc["stations"]).T
        chain = np.interp(self.s, game, source) + info["start"]
        index = np.searchsorted(raw["m"], chain, side="right") - 1
        index = np.clip(index, info["first"], info["last"] - 1)
        walkers = self.walkers()
        for k, i in enumerate(index):
            way = str(raw["ways"][i])
            t = self.source.raw["roads"][way][0]
            a, b = raw["nodes"][i : i + 2]
            pairs = self.source.forward_pairs[way]
            forward = (a, b) in pairs
            assert forward or (b, a) in pairs, (way, a, b)
            sidewalk = t.get("sidewalk", "")
            both = t.get("sidewalk:both", sidewalk)
            sides = walkers[k]
            for name, flag in (("left", 1 if forward else 2), ("right", 2 if forward else 1)):
                value = t.get("sidewalk:" + name, both)
                if value in ("yes", "both", "separate", name):
                    sides |= flag
                if value == "no":
                    sides &= ~flag
            yield KINDS[t["highway"]], int(sides), int(number(t.get("lanes"), 0)), t.get("surface", "")

    def build(self):
        buildings = self.buildings()
        land = self.cover(buildings)
        spans = []
        for k, (kind, walk, lanes, surface) in enumerate(self.road()):
            values = [kind, *land[k], walk, lanes, surface]
            end = round(float(self.edges[k + 1]), 1)
            if spans and values == spans[-1][2:]:
                spans[-1][1] = end
            else:
                spans.append([round(float(self.edges[k]), 1), end, *values])
        return {"buildings": buildings, "spans": spans}


def main():
    source = Sources(inputs())
    counts = Counter()
    for key in GROUPS[5:]:
        raw = get(base / "osm" / (key + ".json"))
        group = get(base / "groups" / (key + ".json"))
        for stage in group["stages"]:
            filename = stage["id"] + ".json"
            doc = get(base / "stages" / filename)
            path = base / "terrain" / filename
            terrain = get(path)
            result = Profile(doc, terrain, raw, source).build()
            terrain["roadside"] = result
            out(path, terrain)
            counts.update(v for a in result["spans"] for v in a[3:5])
            print(stage["id"], len(result["buildings"]), len(result["spans"]), flush=True)
    source.save()
    print(counts)


if __name__ == "__main__":
    main()
