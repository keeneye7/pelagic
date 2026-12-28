#!/usr/bin/env python3
"""Prepare NYC bike scenery from bounded NYC Open Data vector queries.

Run from the repository root with --verify to check the bundled city,
--offline to rebuild it from the local snapshot, or --refresh DIR for a
new independent extraction. Only --refresh makes network requests.
"""
import argparse
import gzip
import hashlib
import json
import math
import time
from datetime import datetime, timezone
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from pyproj import Transformer
import shapely as sh
from shapely.geometry import Point, LineString, Polygon, box, shape
from shapely.geometry.polygon import orient
from shapely.ops import linemerge

HERE = Path(__file__).resolve().parent
SOURCES = HERE / "sources"
PUBLIC = HERE.parents[2] / "public" / "atlas" / "nyc.json"
RELEASE_SHA256 = "8e8c923524a9c259b256cb14c53a46a78e2bd25b584e51b86a6c03fd8e243d88"
API = "https://data.cityofnewyork.us"
ORIGIN = [-73.999, 40.700]
CRS = "+proj=aeqd +lat_0=40.700 +lon_0=-73.999 +ellps=WGS84 +units=m +no_defs"
TO_LOCAL = Transformer.from_crs(4326, CRS, always_xy=True)
TO_WGS = Transformer.from_crs(CRS, 4326, always_xy=True)
FT = 0.3048
ROUTE = [1091, 6419, 981, 6020, 6522, 1034, 1033, 6438, 6437, 6420,
         7739, 6421, 8387, 8388, 8389, 8390, 8400, 1242, 6215, 6532, 1245]
EXTENSION = [1277, 423]
# Only these directed subsegments of Front St and Jay St are on our itinerary.
SUBSET = {8387: {"0024078"}, 8400: {"0024324"}}


def spatial(bounds):
    return "intersects(the_geom, '" + box(*bounds).wkt + "')"


def local(x1, y1, x2, y2):
    a, b = TO_WGS.transform(x1, y1), TO_WGS.transform(x2, y2)
    return spatial([round(v, 6) for v in (*a, *b)])


def queries():
    # Height thresholds are in feet. Keep the near field, Lower Manhattan,
    # Downtown Brooklyn and the distant Midtown skyline in a single query.
    near = local(-660, -1680, 1530, 1720)
    city = local(-1750, -260, 1470, 2120)
    mid = local(-2530, -1860, 2390, 2680)
    far = local(-2040, 1900, 2330, 6080)
    buildings = (f"(height_roof > 0 AND {near}) OR (height_roof >= 38 AND {city}) "
                 f"OR (height_roof >= 106 AND {mid}) OR (height_roof >= 320 AND {far})")
    shore = spatial([-74.043, 40.679, -73.976, 40.723])
    ids = ",".join(f"'{n}{suffix}'" for n in ROUTE + EXTENSION for suffix in ("", ".0"))
    bike = f"status='Current' AND bikeid IN ({ids})"
    elev = (f"sub_code IN (300020,300000) AND ("
            f"{local(-590, -1620, 80, -480)} OR {local(-670, -600, 1300, 1880)})")
    return {
        "bike": ("mzxg-pwib", "the_geom,street,bikeid,bikedir,segmentid,facilitycl",
                 bike, "segmentid,bikeid", 320),
        "water": ("pjs3-c3z5", "the_geom,source_id,feat_code,name",
                  shore, "source_id", 120),
        "shore": ("6hbv-tek4", "the_geom,source_id,feat_code,sub_code",
                  shore, "source_id,shape_area,shape_leng", 440),
        "bridges": ("r9cu-9r7b", "the_geom,source_id,feat_code",
                    "source_id IN (21230000001,21230000011)", "source_id", 10),
        "elevation": ("9uxf-ng6q", "the_geom,source_id,sub_code,elevation",
                      elev, "source_id,elevation", 10500),
        "buildings": ("5zhs-2jue", "the_geom,doitt_id,height_roof,ground_elevation,feature_code",
                      buildings, "doitt_id,objectid", 13000),
    }


def packed(data):
    return json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":")).encode()


def sha(b):
    return hashlib.sha256(b).hexdigest()


def request(url, params=None):
    import requests

    for attempt in range(3):
        try:
            response = requests.get(url, params=params, timeout=(15, 90))
            if response.ok:
                return response.json()
            if response.status_code < 500 and response.status_code != 429:
                raise ValueError(f"{response.status_code}: {response.text[:280]}")
            response.raise_for_status()
        except requests.RequestException:
            if attempt == 2:
                raise
            time.sleep(3 * (attempt + 1))


def require(condition, message):
    """Keep data and topology checks active even when Python optimizes code."""
    if not condition:
        raise ValueError(message)


def read_sources(folder, *, refresh=False):
    """Read the checked-in subset, or stage a new bounded snapshot on request."""
    tables, versions = {}, {}
    for key, (source, fields, where, order, limit) in queries().items():
        params = {"$select": fields, "$where": where, "$order": order, "$limit": limit}
        query_hash = sha(packed([source, params]))
        srcfile = folder / f"{source}.json.gz"
        if refresh:
            meta = request(f"{API}/api/views/{source}.json")
            data = request(f"{API}/resource/{source}.json", params)
            updated = datetime.fromtimestamp(meta["rowsUpdatedAt"], tz=timezone.utc).isoformat()
            cache = {"queryHash": query_hash, "updatedUTC": updated, "data": data}
        else:
            with gzip.open(srcfile, "rb") as stream:
                cache = json.load(stream)
            require(set(cache) == {"queryHash", "updatedUTC", "data"}, f"Unexpected keys in {source}")
            require(cache["queryHash"] == query_hash, f"Source query changed for {source}")
            data = cache["data"]
        require(0 < len(data) < limit, f"{source} returned {len(data)} records. Check query bounds.")
        # Keep public geography only. Never save the metadata or response headers.
        allowed = set(fields.split(","))
        for row in data:
            require(row.keys() <= allowed, f"Unexpected field in {source}")
            require(set(row["the_geom"]) == {"type", "coordinates"}, f"Unexpected geometry in {source}")
        if refresh:
            srcfile.write_bytes(gzip.compress(packed(cache), compresslevel=6, mtime=0))
        tables[key] = data
        versions[key] = dict(id=source, updatedUTC=cache["updatedUTC"], n=len(data),
                             sha256=sha(packed(data)))
        print(f"{key:12s} {source}  {len(data):5}   {cache['updatedUTC']}", flush=True)
    return tables, versions


def geom(obj):
    return sh.transform(shape(obj["the_geom"]), TO_LOCAL.transform, interleaved=False)


def rounded(x, d=2):
    return round(float(x), d) or 0


def xy(c, d=2):
    return [rounded(v, d) for v in c[:2]]


def to_int(s):
    return int(float(s))



def routes(table):
    """Join existing contiguous links, orient from Columbia north, keep road corners."""
    route, ext, labels = [], [], []
    directed_count = 0
    for ident in ROUTE + EXTENSION:
        rows = [r for r in table if to_int(r["bikeid"]) == ident and
                (ident not in SUBSET or r["segmentid"] in SUBSET[ident])]
        pieces = []
        for r in rows:
            if r["bikedir"] not in ("2", "R", "L"):
                raise ValueError(r["segmentid"])
            for part in sh.get_parts(geom(r)):
                pieces.append(part)
                if r["bikedir"] != "2":
                    directed_count += 1
        merged = linemerge(pieces)
        legs = list(sh.get_parts(merged))
        if ident == 1277:
            # The loop starts at street level, turns back high over itself,
            # then continues north on the outside of the lower bridge deck.
            require(len(legs) == 2, 'Sands St ramp should have two legs')
            legs.sort(key=lambda g: not g.is_ring)
            require(legs[0].is_ring, 'Missing loop at the Manhattan Bridge approach')
        else:
            require(len(legs) == 1, f'Bike route {ident} is disconnected')
        if ident in EXTENSION and not ext:
            ext.append(route[-1])
        chain = ext if ident in EXTENSION else route
        for n, leg in enumerate(legs):
            if leg.is_ring:
                # First go east along Sands. Return on the high part of the ramp.
                if leg.interpolate(20).x < leg.coords[0][0] + 12:
                    leg = leg.reverse()
                require(leg.interpolate(20).x > leg.coords[0][0] + 12, 'Wrong loop direction on Sands St')
            elif not chain:
                if leg.coords[-1][0] < leg.coords[0][0]:
                    leg = leg.reverse()
            elif Point(chain[-1]).distance(Point(leg.coords[-1])) < Point(chain[-1]).distance(Point(leg.coords[0])):
                leg = leg.reverse()
            # Validate one-way directions independently of GEOS merge orientation.
            if not leg.is_ring:
                for row in rows:
                    if row["bikedir"] not in ("L", "R"):
                        continue
                    for part in sh.get_parts(geom(row)):
                        s0, s1 = [leg.project(Point(c)) for c in (part.coords[0], part.coords[-1])]
                        require((s1 > s0) == (row["bikedir"] == "R"),
                                f'Wrong direction on route segment {row["segmentid"]}')
            points = [xy(c) for c in leg.simplify(0.32).segmentize(18).coords]
            if chain:
                delta = math.dist(points[0], chain[-1])
                require(delta < 0.08, f'Bike route {ident} has a gap of {delta:.3f} m')
                start = len(chain)-1
                chain.extend(points[1:])
            else:
                start = 0
                chain.extend(points)
            labels.append({"piece": "extension" if ext else "path", "from": start,
                           "to": len(chain)-1, "bike": ident, "name": rows[0]["street"]})
    print(f"Joined route with {directed_count} one-way segments")
    return route, ext, labels


def frames(ends):
    a, b = np.array(ends)
    u = (b - a) / np.linalg.norm(b - a)
    n = np.array([u[1], -u[0]])  # right, looking towards Manhattan
    return (lambda s, t=0: a+s*u+t*n, lambda xy: ((xy-a)@u, (xy-a)@n))


def bridge_shape(row, elevations):
    """Use polygon widenings for tower centres and surveyed spots for road level."""
    man = to_int(row["source_id"]) == 21230000001
    poly = geom(row)
    reference = ([[1079, -69], [343, 1660]] if man else [[795, 42], [-435, 1320]])
    at, st = frames(reference)

    def cross(s):
        section = poly.intersection(LineString([at(s, -35), at(s, 35)]))
        segment = max(sh.get_parts(section), key=lambda p: p.length)
        a, b = sorted(st(c)[1] for c in (segment.coords[0], segment.coords[-1]))
        return a, b

    # Narrow windows on each enlargement exclude the wider anchor blocks.
    candidates = (689, 1138) if man else (577, 1063)
    stations = []
    for rough in candidates:
        offsets = []
        for s in np.arange(rough-16, rough+16, .20):
            x, y = cross(s)
            if y-x > (38.5 if man else 33.0):
                offsets.append(s)
        stations.append((min(offsets)+max(offsets))/2)
    axis_len = 1890 if man else 1766
    widths, sections = [], []
    for s in range(300, 1450, 12):
        a, b = cross(s)
        if (35 < b-a < 38 if man else 24 < b-a < 28):
            widths.append(b-a)
            sections.append((s, (a+b)/2))
    # Local road width varies. Fit the longitudinal axis from unexpanded sections.
    fit = np.polyfit(*np.transpose(sections), 1)
    centre = lambda s: at(s, np.polyval(fit, s))
    axis = [xy(centre(s)) for s in [0,axis_len]]
    towers = [xy(centre(s)) for s in stations]
    official_span = FT*(1470 if man else 1595.5)
    require(abs(math.dist(*towers) - official_span) < 2.0,
            'Measured span differs from the reference by at least 2 m')
    axis_at, station = frames(axis)
    deck, top = [], []
    for p, z, code in elevations:
        if code != 300020 or not poly.covers(p):
            continue
        s, t = st(p.coords[0])
        d = station(p.coords[0])[0]
        if d < 0 or d > axis_len:
            continue
        if man:
            if abs(t) < 5:
                deck.append([rounded(d), rounded(z)])
            elif 8 < t < 17:
                top.append([rounded(d), rounded(z)])
        else:
            # Keep a single strand through the junctions. Reject the lower
            # crossing streets and flyovers even when coded as bridge spots.
            east = s < 960 and -6 < t < -.5 and z > 20
            west = s >= 960 and 4 < t < 10 and z > 13
            if east or west:
                deck.append([rounded(d), rounded(z)])
    deck.sort()
    top.sort()
    require(len(deck) >= 28 and all(abs(b[1]-a[1]) < .09*(b[0]-a[0]) for a,b in zip(deck,deck[1:])),
            'Missing or discontinuous bridge heights')
    identifier = "manhattan" if man else "brooklyn"
    data = dict(id=identifier, name=identifier.title()+" Bridge", axis=axis,
                towers=towers, mainSpan=rounded(official_span), width=rounded(np.median(widths)),
                towerHeight=rounded((322 if man else 276.6)*FT), clearance=rounded(135*FT),
                deck=deck)
    if man:
        data["upperDeck"] = top
    print(identifier, "towers", towers, "measured span", rounded(math.dist(*towers)),
          "width", data['width'], "deck points", len(deck))
    return data


def z_at(stations, s):
    # Interpolate piecewise. Extrapolate only at short ends.
    xp, yp = np.transpose(stations)
    i = max(1, min(len(stations)-1, np.searchsorted(xp, s)))
    return yp[i-1] + (yp[i]-yp[i-1])*(s-xp[i-1])/(xp[i]-xp[i-1])


def chainage(points):
    return np.r_[0, np.cumsum(np.linalg.norm(np.diff(points, axis=0), axis=1))]


def road_z(path, elevations):
    """Ground-level estimate from nearby non-bridge spots. Not a DEM."""
    obs = np.array([[p.x,p.y,h] for p,h,k in elevations if k == 300000])
    dist = chainage(path)
    z = []
    for coord, d in zip(path, dist):
        # Cross under bridges in Front and Plymouth. The approach along Jay
        # climbs from the river to Sands St. Reject overlying carriageways.
        ceiling = np.interp(d, [0,3310,3480,3630,3800],[8,8,10,16,20])
        pts = obs[(obs[:,2] < ceiling) & (obs[:,2] > .2)]
        r = np.linalg.norm(pts[:,:2] - coord, axis=1)
        nearest = np.argsort(r)[:7]
        require(r[nearest[0]] < 75, f'No nearby ground observations at {d:.1f} m')
        select = nearest[np.abs(pts[nearest,2] - np.median(pts[nearest,2])) < 2.4]
        if not len(select):
            select = nearest[:3]
        weights = 1 / (r[select]**2 + 9)
        z.append(np.average(pts[select,2], weights=weights))
    # Average by arc length rather than point count at short corners.
    dz = np.gradient(dist)
    return [rounded(np.average(z, weights=dz*np.exp(-.5*((dist-s)/19)**2))) for s in dist]


def ext_z(ext, labels, ground, mb):
    """Estimate ramp heights, then follow the lower-deck spot profile."""
    dist = chainage(ext)
    turn = next(t for t in labels if t["piece"] == "extension")["to"]
    _, station = frames(mb["axis"])
    deck = mb["deck"]
    h = lambda i: z_at(deck, station(ext[i])[0])
    # The loop overlaps itself in plan. Join the elevated approach on its
    # SECOND visit. The first and final approaches have no bike-level survey.
    ramp = [[0, ground], [71,15.6], [98,15.85], [158,18.15], [dist[turn],h(turn)]]
    exit_start = np.searchsorted(dist, dist[-1]-105)
    ending = [[dist[exit_start], h(exit_start)], [dist[-1]-48,16.05], [dist[-1],14.25]]
    heights = []
    for i, s in enumerate(dist):
        if i < turn:
            z = z_at(ramp, s)
        elif i > exit_start:
            z = z_at(ending, s)
        else:
            z = h(i)
        heights.append(rounded(z))
    return heights


def polygons(g):
    if g.is_empty:
        return
    if g.geom_type == "Polygon":
        yield g
    elif hasattr(g, "geoms"):
        for sub in g.geoms:
            yield from polygons(sub)


def no_holes(p):
    """Split at a grid-aligned position inside each void, never fill islands."""
    if not p.interiors:
        yield p
        return
    hole = Polygon(p.interiors[0])
    centre = hole.representative_point()
    x0, y0, x1, y1 = p.bounds
    if hole.bounds[2]-hole.bounds[0] > .3:
        m = round(centre.x, 1)
        masks = [box(x0-1,y0-1,m,y1+1), box(m,y0-1,x1+1,y1+1)]
    else:
        m = round(centre.y, 1)
        masks = [box(x0-1,y0-1,x1+1,m), box(x0-1,m,x1+1,y1+1)]
    for mask in masks:
        for child in polygons(sh.intersection(p, mask, grid_size=.1)):
            require(child.area < p.area - 1e-4, 'Shoreline split did not reduce area')
            yield from no_holes(child)


def ring(poly):
    return [xy(c,1) for c in list(orient(poly, sign=1).exterior.coords)[:-1]]


def shoreline(water, shore):
    # The river geometry extends under open piers. Cut pier and jetty decks
    # out explicitly so downstream terrain can render them even without props.
    clip = box(-3510, -2180, 1870, 2500)
    water_mask = sh.union_all([sh.make_valid(geom(r)) for r in water], grid_size=.1)
    water_mask = sh.union_all(list(polygons(sh.intersection(water_mask, clip, grid_size=.1))), grid_size=.1)
    pieces, cuts = [], []
    for r in shore:
        kind = {"2800":"pier", "2810":"jetty","2820":"seawall"}[r["feat_code"]]
        local_shape = sh.intersection(sh.make_valid(geom(r)), clip, grid_size=.1)
        if kind != "seawall":
            cuts.extend(polygons(local_shape))
        for p in polygons(local_shape):
            if p.area < 15:
                continue
            for q in polygons(sh.set_precision(p.simplify(.45), .1)):
                for exterior in no_holes(q):
                    if exterior.area > 10:
                        pieces.append([kind, ring(exterior)])
    masked = sh.difference(water_mask, sh.union_all(cuts, grid_size=.1), grid_size=.1)
    simplified = sh.set_precision(masked.simplify(.72),.1)
    result = [p for piece in polygons(simplified) if piece.area > 5
              for p in no_holes(piece) if p.area > 1]
    result.sort(key=lambda p: -p.area)
    geometry = sh.union_all(result)
    require(all(geometry.disjoint(Point(pt)) for pt in ((-1600,-1200),(-840,1420),(810,380))),
            'Water spills onto land at a control point')
    require(all(geometry.contains(Point(pt)) for pt in ((-500,-240),(260,651),(730,815))),
            'A river control point is dry')
    changed = masked.symmetric_difference(geometry).area/masked.area
    require(changed < .002, 'Shoreline error exceeds the 0.2% area tolerance')
    print(f"Visible water {geometry.area/1e6:.3f} km², {len(result)} parts, "
          f"change {100*changed:.4f}% incl. rounding. Waterfront structures {len(pieces)}")
    return [ring(q) for q in result], pieces


# Keys refer to OTI building footprint IDs. Heights remain NYC roof values
# except where a separate architectural tip height is given in feet below.
LANDMARKS = {
    1114961: ("one-wtc", "One World Trade Center", 1776),
    1255672: ("three-wtc", "3 World Trade Center", None),
    1255932: ("four-wtc", "4 World Trade Center", None),
    401853: ("woolworth", "Woolworth Building", None),
    77845: ("forty-wall", "40 Wall Street", None),
    178750: ("chase-plaza", "One Chase Manhattan Plaza", None),
    1283684: ("one-manhattan-square", "One Manhattan Square", None),
    540645: ("brooklyn-tower", "Brooklyn Tower", None),
    521929: ("empire-stores", "Empire Stores", None),
    1263701: ("pier-two", "Pier 2 roof", None),
    778052: ("empire-state", "Empire State Building", 1454),
    464793: ("chrysler", "Chrysler Building", None),
    1284912: ("one-vanderbilt", "One Vanderbilt", None),
}


def footprints(table, road, extension):
    """Use complete exterior envelopes, not footprints of tiny placeholders."""
    buildings, ground, landmarks, ignored = [], [], [], []
    corridor = sh.union_all([road, extension])
    for row in table:
        if row.get("feature_code") != "2100":
            continue
        h = rounded(float(row["height_roof"])*FT, 1)
        base = rounded(float(row["ground_elevation"])*FT,1) if "ground_elevation" in row else None
        ident = to_int(row["doitt_id"])
        pieces = list(polygons(sh.make_valid(geom(row))))
        for j, p in enumerate(sorted(pieces, key=lambda part: -part.area)):
            if p.area < 25 or len(p.exterior.coords) < 5:
                continue
            # Omit canopies crossing the path and low under-bridge buildings.
            # Neither has a reliable volume in this flattened representation.
            raw = Polygon(p.exterior)
            d = corridor.distance(raw)
            if d < 2.5:
                ignored.append(ident)
                continue
            tol = .22 if d < 130 or ident in LANDMARKS else .7 if d < 550 or h > 130 else 1.25
            simplified = sh.set_precision(raw.simplify(tol), .1)
            if simplified.geom_type != "Polygon" or simplified.area < 20:
                continue
            if abs(simplified.area/raw.area - 1) > .10:
                simplified = sh.set_precision(raw.simplify(.15), .1)
            if simplified.geom_type != "Polygon" or simplified.is_empty:
                continue
            outline = ring(simplified)
            outer = Polygon(outline)
            if len(outline) < 4 or not outer.is_valid or outer.distance(corridor) < 2.5:
                continue
            if j == 0 and ident in LANDMARKS:
                key, title, spire = LANDMARKS[ident]
                landmarks.append(dict(id=key, name=title, xy=xy(raw.centroid.coords[0]),
                                      height=rounded(spire*FT,1) if spire else h,
                                      roof=h, building=len(buildings)))
            buildings.append([h, outline])
            ground.append(base)
    require(len(landmarks) == len(LANDMARKS), 'Missing footprint for a named landmark')
    print(f"Buildings {len(buildings)}, landmarks {len(landmarks)}, "
          f"omitted near centreline {len(ignored)}")
    return buildings, ground, landmarks


def build(tables, versions):
    path, extension, sections = routes(tables["bike"])
    elevations = [(geom(r).centroid, float(r["elevation"])*FT, to_int(r["sub_code"]))
                  for r in tables["elevation"]]
    bridges = sorted((bridge_shape(r, elevations) for r in tables["bridges"]),
                     key=lambda b: b["id"])
    path_z = road_z(path, elevations)
    ext_height = ext_z(extension, sections, path_z[-1], bridges[1])
    water, shore = shoreline(tables["water"], tables["shore"])
    buildings, ground, landmarks = footprints(tables["buildings"], LineString(path),
                                             LineString(extension))
    return {
        "id":"nyc", "origin":ORIGIN,
        "projection":"WGS84 azimuthal equidistant centred at origin, metres east/north. "+CRS,
        "path":path, "extension":extension,
        "pathElevation":path_z, "extensionElevation":ext_height,
        "sections":sections, "water":water, "shore":shore,
        "buildings":buildings, "buildingGround":ground,
        "bridges":bridges, "landmarks":landmarks,
        "sources":versions,
        "notice":("Derived from NYC Open Data, NYC DOT and OTI. Cropped, reprojected, "
                  "merged, filtered, simplified and rounded. Ride elevations are estimated. "
                  "Bridge and landmark dimensions include historical reference values. "
                  "Unaffiliated with the City of New York. No warranty. For visual simulation "
                  "only. See the accompanying data notes for sources and limitations."),
    }


def validate(city):
    require(city["id"] == "nyc", 'Unexpected city identifier')
    require(city["path"][-1] == city["extension"][0], 'Disconnected extension')
    require(city["pathElevation"][-1] == city["extensionElevation"][0], 'Height step at the extension')
    for key in ("path", "extension"):
        seq, z = city[key], city[key+"Elevation"]
        require(len(seq) == len(z), f'Missing heights along {key}')
        ds = np.diff(chainage(seq))
        require(min(ds) > .1 and max(ds) < 18.02, f'Unexpected vertex spacing along {key}')
        slope = np.diff(z)/ds
        require(abs(slope).max() < .08, f'Grade exceeds 8% along {key}')
        print(f"{key}: {len(seq)} vertices, {sum(ds):.2f} m, heights "
              f"{min(z):.2f} - {max(z):.2f} m, max absolute slope {abs(slope).max()*100:.2f}%")
    leg = next(sec for sec in city["sections"] if sec["piece"] == "extension")
    k = leg["to"]
    require(city["extension"][0] == city["extension"][k], 'Missing ramp crossing')
    require(city["extensionElevation"][k] - city["extensionElevation"][0] > 5,
            'Ramp clearance is too low')
    require(city["path"][0] != city["path"][-1], 'Ground route has closed onto itself')
    for arr in (city["water"], (r for h,r in city["buildings"]), (r for typ,r in city["shore"])):
        for r in arr:
            require(len(r) >= 3 and r[0] != r[-1], 'Invalid or closed ring')
            p = Polygon(r)
            require(p.is_valid and p.exterior.is_ccw and p.area > 0, 'Invalid polygon or winding')
    require(len(city["buildingGround"]) == len(city["buildings"]),
            'Building grounds and footprints are out of sync')
    for point in city["landmarks"]:
        h, ring_xy = city["buildings"][point["building"]]
        require(point["roof"] == h and point["height"] >= h, 'Landmark height mismatch')
        require(Polygon(ring_xy).distance(Point(point["xy"])) < 1,
                'Landmark center displaced from its footprint')
    main, extension = LineString(city["path"]), LineString(city["extension"])
    solids = [Polygon(p) for h,p in city["buildings"]]
    for line in (main, extension):
        require(min(sh.distance(solids, line)) > 2.5, 'Building too close to the ride line')
    water = sh.union_all([Polygon(p) for p in city["water"]])
    require(main.disjoint(water) and extension.intersection(water).length > 570,
            'Unexpected road or bridge intersection with river')
    for b in city["bridges"]:
        require(abs(math.dist(*b["towers"])-b["mainSpan"]) < 2, 'Inconsistent bridge span')
        require(b["deck"][-1][0] <= math.dist(*b["axis"]) + .01,
                'Deck heights extend past the bridge axis')


def sightlines(city):
    """Report bearings and building-only occlusion, not guaranteed visibility."""
    footprints = [Polygon(ring) for h,ring in city["buildings"]]
    heights = [(ground or 0) + building[0]
               for ground, building in zip(city["buildingGround"],city["buildings"])]
    tree = sh.STRtree(footprints)
    targets = {}
    for b in city["bridges"]:
        for i, q in enumerate(b["towers"]):
            targets[b["id"] + str(i)] = (q, b["towerHeight"], -1)
    for mark in city["landmarks"]:
        i = mark["building"]
        if mark["id"] in ("one-wtc", "empire-state", "one-manhattan-square"):
            targets[mark["id"]] = (mark["xy"], mark["height"]+(city["buildingGround"][i] or 0), i)
    azimuth = lambda vector: math.degrees(math.atan2(*vector)) % 360
    for key, stations in [("path",[1065,1420,1900,2355,2701,2980,3170]),
                          ("extension",[810,870,1067,1450])]:
        line = LineString(city[key])
        profile = list(zip(chainage(city[key]), city[key+"Elevation"]))
        def location(s):
            return np.array(line.interpolate(s).coords[0])
        for s in stations:
            p = location(s)
            z = z_at(profile,s) + 1.52
            heading = azimuth(location(s+5)-location(s-5))
            clear = []
            for label, (q,h,i) in targets.items():
                ray = LineString([p,q])
                angle = (azimuth(q-p)-heading+180) % 360 - 180
                if abs(angle) > 110:
                    continue
                for j in tree.query(ray,predicate="intersects"):
                    if j == i:
                        continue
                    r = ray.intersection(footprints[j]).distance(Point(p))
                    if heights[j] > z+(h-z)*r/ray.length:
                        break
                else:
                    clear.append(f"{label} {angle:+.0f}°/{ray.length:.0f}m")
            print(f"{key} {s}m bearing {heading:.1f}°", ", ".join(clear))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--verify", action="store_true", help="Check public/atlas/nyc.json (default)")
    mode.add_argument("--offline", action="store_true", help="Rebuild from bundled source rows")
    mode.add_argument("--refresh", type=Path, metavar="NEW_DIR",
                      help="Query NYC Open Data and stage new sources and nyc.json in a new directory")
    parser.add_argument("-o", "--output", type=Path, help="Write a verified --offline rebuild to this file")
    parser.add_argument("--sights", action="store_true", help="Also report approximate landmark bearings")
    args = parser.parse_args()
    if args.output and not args.offline:
        parser.error("--output is only valid with --offline")
    output = args.output
    if args.refresh:
        if args.refresh.resolve().is_relative_to(SOURCES):
            parser.error("Keep --refresh outside the source directory")
        if args.refresh.exists():
            parser.error("--refresh requires a new directory")
        output = args.refresh / "nyc.json"
        folder = args.refresh / "sources"
        folder.mkdir(parents=True)
        payload = packed(build(*read_sources(folder, refresh=True)))
    elif args.offline:
        if output and output.resolve().is_relative_to(SOURCES):
            parser.error("Keep --output outside the source directory")
        payload = packed(build(*read_sources(SOURCES)))
    else:
        payload = PUBLIC.read_bytes()
    city = json.loads(payload)
    validate(city)
    digest = sha(payload)
    if not args.refresh:
        require(digest == RELEASE_SHA256,
                f"NYC release checksum mismatch: {digest}. Check source versions and dependencies.")
    if args.sights:
        sightlines(city)
    if output:
        output.parent.mkdir(parents=True, exist_ok=True)
        with TemporaryDirectory(dir=output.parent, prefix=".nyc-") as staging:
            candidate = Path(staging) / "nyc.json"
            candidate.write_bytes(payload)
            candidate.replace(output)
    label = output or ("nyc.json (in memory)" if args.offline else "public/atlas/nyc.json")
    print(label, len(payload), "bytes, SHA-256", digest)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, EOFError) as error:
        raise SystemExit(f"NYC extraction failed: {error}") from error
