import json
from pathlib import Path


def get(n):
    return {int(k): v for k, v in json.loads(Path("work/" + n + ".json").read_text()).items()}


R, W, N = get("rel"), get("ways"), get("nodes")
St = json.loads(Path("work/stamps.json").read_text())
st = {i: (s, [lon, lat]) for i, s, lon, lat in St}
rels = [
    4145848,
    8280682,
    8280693,
    8281515,
    8283141,
    8286939,
    6374513,
    8374627,
    8377469,
    8381725,
    3868090,
    8288722,
    8288695,
]
