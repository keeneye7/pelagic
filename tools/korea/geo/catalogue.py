"""Build the compact, language-neutral Korea selector data and survey archive."""

from pathlib import Path

import numpy as np
import shapefile
from bake import base, get, out
from pyproj import Transformer
from shapely.geometry import Polygon, shape
from shapely.ops import unary_union

GROUPS = [
    "city",
    "river",
    "seoulwest",
    "bugak",
    "namsan",
    "cross",
    "bukhan",
    "geum",
    "yeongsan",
    "seomjin",
    "ocheon",
    "jeju",
    "gangwon",
    "gyeongbuk",
    "daegwal",
    "misi",
    "hangye",
    "jungmi",
]


def inverse(origin):
    lon, lat = origin
    return Transformer.from_crs(
        f"+proj=aeqd +lat_0={lat} +lon_0={lon} +ellps=WGS84 +units=m", 4326, always_xy=True
    )


def coastline():
    source = Path("work/korea.geojson")
    if source.exists():
        korea = shape(get(source))
    else:
        with shapefile.Reader("raw/naturalearth.zip") as reader:
            country = next(r.oid for r in reader.iterRecords() if r.ADM0_A3 == "KOR")
            korea = shape(reader.shape(country).__geo_interface__)
        out(source, korea.__geo_interface__)
    return [
        np.array(region.simplify(0.00375).exterior.coords).round(5).tolist()
        for region in sorted(korea.geoms, key=lambda p: -p.area)
    ]


def station(stage):
    # Inverse azimuthal equidistant projection after the engine has smoothed
    # the curve. Station is relative to this stage and measured in game metres.
    sample = get("work/preview-" + stage["id"] + ".json")
    s, x, n, h, g = np.array(sample.pop("dataPoints")).T
    doc = get(base / "stages" / (stage["id"] + ".json"))
    lon, lat = inverse(doc["origin"]).transform(x, n)
    preview = [
        [int(a), round(b, 6), round(c, 6), round(z, 2), round(grade, 2)]
        for a, b, c, z, grade in zip(s, lon, lat, h, g)
    ]
    fields = [
        "id",
        "group",
        "n",
        "title",
        "start",
        "end",
        "length",
        "gameLength",
        "gameGain",
        "gameMax",
        "gameMin",
    ]
    return dict(
        **{k: stage[k] for k in fields}, preview=preview, routeLength=sample.pop("length"), **sample
    )


def list_groups():
    regions = []
    for key in GROUPS:
        info = get(base / "groups" / (key + ".json"))
        region = {k: info[k] for k in ("id", "name", "length", "gameLength", "gameGain")}
        region["stages"] = [station(stage) for stage in info["stages"]]
        regions.append(region)
    return regions


def sights():
    records = []
    river = []
    for key in GROUPS[:5]:
        district = get(base / "seoul" / (key + ".json"))
        doc = get(base / "stages" / f"kr-{key}-01.json")
        projection = inverse(doc["origin"])
        for ring in district["river"]:
            xy = np.array(ring)
            river.append(Polygon(np.column_stack(projection.transform(*xy.T))))
        for site in district["landmarks"]:
            # The catalog includes the point on the road closest to the
            # landmark and a second point suitable for approaching it.
            offset = min(380, max(74, 0.73 * site["distance"]))
            if "axis" in site:
                offset = min(450, max(220, site["distance"] * 0.81))
            offset = {
                "광화문": 68,
                "흥인지문": 136,
                "북악 팔각정": 157,
                "N서울타워": 245,
                "롯데월드타워": 464,
                "63빌딩": 201,
            }.get(site["name"], offset)
            record = {k: site[k] for k in ("name", "type", "gps", "s", "distance", "xy")}
            records.append(dict(group=key, approach=max(0, round(site["s"] - offset)), **record))
    han = unary_union(river)
    parts = [han] if isinstance(han, Polygon) else han.geoms
    return records, [
        np.array(p.simplify(0.0007).exterior.coords).round(6).tolist()
        for p in parts
        if p.area > 0.00001
    ]


if __name__ == "__main__":
    groups = list_groups()
    landmarks, han = sights()
    coast = coastline()
    assert len(groups) == 18 and sum(len(g["stages"]) for g in groups) == 87
    assert len({x["name"] for x in landmarks}) == 32
    out(
        base / "index.json",
        {
            "groups": groups,
            "landmarks": landmarks,
            "coast": coast,
            "han": han,
            "credit": "© OpenStreetMap contributors · ODbL 1.0 · USGS SRTM via Mapzen · Natural Earth",
        },
    )
    print(
        "Selector:",
        len(groups),
        "courses,",
        len(landmarks),
        "landmarks,",
        len(coast),
        "coast outlines,",
        len(han),
        "Han River outlines",
    )
