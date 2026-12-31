"""Save the selected OSM and terrain observations for network-free rebuilds.

The country PBF and the 1-degree DEM tiles remain in the scratch folder.
No contributor names, history, private annotations or API keys are carried.
"""

import gzip
import json
import shutil
from pathlib import Path

import numpy as np
import shapely as sh
from bake import base, get, out
from catalogue import GROUPS
from districts import target

# The script is called only with a new output directory in a scratch area.
snapshot = Path("release/selected")


def save_json_gzip(path, obj):
    data = json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()
    path.write_bytes(gzip.compress(data, compresslevel=6, mtime=0))


def selected_seoul():
    keys = set(target)
    for key in GROUPS[:5]:
        keys.update(row[7] for row in get(base / "seoul" / f"{key}.json")["buildings"])
    buildings = []
    with Path("work/seoul_osm.ndjson").open(encoding="utf-8") as stream:
        for line in stream:
            if int(line[1 : line.index(",")]) in keys:
                way, tags, coords = json.loads(line)
                # Only construction dimensions are needed during replay.
                keep = ("building", "building:levels", "height")
                buildings.append([way, {k: tags[k] for k in keep if k in tags}, coords])
    parts = [
        [way, {"river": t["river"]}, p]
        for way, t, p in get("work/parts.json")
        if t["river"] or way in target
    ]
    save_json_gzip(snapshot / "seoul.json.gz", {"parts": parts, "ways": buildings})


def selected_water():
    # All coastline edges remain to close the sea and preserve offshore islands.
    # Only the individual freshwater features near the routes are needed.
    groups = get(base / "hydro.json")
    ids = {ref for region in groups.values() for values in region.values() for ref in values}
    with (
        Path("work/hydro.tsv").open(encoding="utf-8") as stream,
        (snapshot / "water.geojsonl.gz").open("wb") as raw,
        gzip.GzipFile(fileobj=raw, filename="", mode="wb", compresslevel=5, mtime=0) as sink,
    ):
        for row in stream:
            kind, ref, wkb = row.strip().split("\t")
            if kind != "coast" and ref not in ids:
                continue
            geom = sh.to_geojson(sh.from_wkb(wkb))
            feature = (
                '{"type":"Feature","id":"'
                + ref
                + '","properties":{"kind":"'
                + kind
                + '"},"geometry":'
                + geom
                + "}\n"
            )
            sink.write(feature.encode("utf-8"))


def export():
    snapshot.mkdir(parents=True, exist_ok=False)
    shutil.copytree(base / "osm", snapshot / "osm")
    shutil.copyfile(base / "hydro.json", snapshot / "hydro.json")
    shutil.copyfile("work/korea.geojson", snapshot / "korea.geojson")
    posts = {
        file.stem: np.load(file, allow_pickle=False)
        for file in sorted(Path("work/posts").glob("*.npy"))
    }
    assert len(posts) == 18 + 87
    np.savez_compressed(snapshot / "skadi.npz", **posts)
    shutil.copyfile("work/field.json.gz", snapshot / "field.json.gz")
    shutil.copyfile("work/han.json.gz", snapshot / "han.json.gz")
    shutil.copyfile("work/land.json.gz", snapshot / "land.json.gz")
    selected_seoul()
    selected_water()


def restore(source):
    for key in GROUPS:
        obj = get(source / "osm" / f"{key}.json")
        obj.pop("m")
        obj["marks"] = [m for m in obj["marks"] if not m.get("split")]
        for m in obj["marks"]:
            m.pop("m")
        out(Path("work") / (key + ".json"), obj)
    shutil.copyfile(source / "field.json.gz", "work/field.json.gz")
    shutil.copyfile(source / "han.json.gz", "work/han.json.gz")
    shutil.copyfile(source / "land.json.gz", "work/land.json.gz")
    shutil.copyfile(source / "skadi.npz", "work/skadi.npz")
    shutil.copyfile(source / "korea.geojson", "work/korea.geojson")
    with gzip.open(source / "seoul.json.gz", "rt", encoding="utf-8") as inp:
        data = json.load(inp)
    out(Path("work/parts.json"), data["parts"])
    with Path("work/seoul_osm.ndjson").open("w", encoding="utf-8") as sink:
        sink.writelines(
            json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "\n" for row in data["ways"]
        )
    with (
        gzip.open(source / "water.geojsonl.gz", "rt", encoding="utf-8") as src,
        Path("work/hydro.tsv").open("w", encoding="utf-8") as dst,
    ):
        for line in src:
            feat = json.loads(line)
            geom = sh.geometry.shape(feat["geometry"])
            dst.write(
                feat["properties"]["kind"] + "\t" + feat["id"] + "\t" + sh.to_wkb(geom, hex=True) + "\n"
            )


if __name__ == "__main__":
    export()
