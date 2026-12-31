"""Reproduce the Korea course database in a scratch directory.

Default mode is offline. --raw-dir reads the original country and terrain files.
--download fetches the specific files in the public provenance ledger over HTTPS.
Neither mode writes to the checkout or to the source files.
"""

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

# The graph needs memory. Keep expensive native kernels sequential on laptops.
for setting in (
    "OPENBLAS_NUM_THREADS",
    "OMP_NUM_THREADS",
    "VECLIB_MAXIMUM_THREADS",
    "MKL_NUM_THREADS",
    "OSMIUM_POOL_THREADS",
):
    os.environ[setting] = "1"

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
SOURCE = REPO / "data/korea"
DB = REPO / "public/korea/db"
INPUTS = json.loads((SOURCE / "inputs.json").read_text(encoding="utf-8"))


def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def check_raw(origin, files):
    """Use the dated extract, never today's potentially different network."""
    for row in INPUTS:
        name = row["file"]
        if name != Path(name).name or not row["url"].startswith("https://"):
            raise ValueError("Unexpected input path")
        file = origin / name
        if files:
            shutil.copyfile(files / name, file)
        else:
            subprocess.run(
                [
                    "curl",
                    "--fail",
                    "--location",
                    "--silent",
                    "--show-error",
                    "--retry",
                    "2",
                    "--proto",
                    "=https",
                    "--max-time",
                    "900",
                    row["url"],
                    "--output",
                    str(file),
                ],
                check=True,
            )
        if file.stat().st_size != row["size"] or digest(file) != row["sha256"]:
            raise ValueError(f"{name} has changed. Supply the recorded snapshot or run offline.")


def run(script):
    print(f"  {script}", flush=True)
    executable = "node" if script.endswith(".mjs") else sys.executable
    with (Path("logs") / (script + ".log")).open("w", encoding="utf-8") as stream:
        result = subprocess.run(
            [executable, str(HERE / script)], stdout=stream, stderr=subprocess.STDOUT, check=False
        )
    if result.returncode:
        print((Path("logs") / (script + ".log")).read_text(encoding="utf-8")[-2400:], file=sys.stderr)
        raise RuntimeError(script)


def compare(expected, case):
    mismatched = []
    for file in sorted(expected):
        path = case / file.name
        if not path.exists() or digest(path) != digest(file):
            mismatched.append(str(file.relative_to(REPO)))
    return mismatched


def compare_folder(expected, built, count):
    source_files = sorted(expected.glob("*.json"))
    built_files = sorted(built.glob("*.json"))
    if len(source_files) != count or [p.name for p in built_files] != [p.name for p in source_files]:
        raise ValueError(f"Expected {count} matching files in {expected.name}")
    return compare(source_files, built)


def generate(folder, args):
    if not __debug__:
        raise RuntimeError("Assertions are required. Disable Python optimization.")
    previous = Path.cwd()
    try:
        os.chdir(folder)
        for key in ("raw", "logs", "work/posts"):
            Path(key).mkdir(parents=True, exist_ok=False)
        tiles = [x["file"] for x in INPUTS if x["file"].endswith(".hgt.gz")]
        Path("work/tiles.json").write_text(json.dumps(tiles), encoding="utf-8")
        full = bool(args.raw_dir or args.download)
        if full:
            check_raw(Path("raw"), args.raw_dir)
            for script in [
                "extract",
                "nearby",
                "network",
                "model",
                "seoul_scan",
                "seoul",
                "seoul_parts",
                "hydro_source",
                "survey_source",
            ]:
                run(script + ".py")
        else:
            from snapshot import restore

            restore(SOURCE)
        for script in (
            "bake.py",
            "condition.py",
            "terrain.py",
            "districts.py",
            "corridors.py",
            "water.py",
            "survey.py",
            "han.py",
            "land.py",
            "samples.mjs",
            "catalogue.py",
            "streets.py",
        ):
            if full and script == "land.py":
                run("land_source.py")
            run(script)
        if full:
            run("snapshot.py")
            shutil.copyfile("work/street.json.gz", "release/selected/street.json.gz")
        built = Path("release/db")
        bad = compare_folder(SOURCE / "osm", built / "osm", 18)
        bad += compare([SOURCE / "hydro.json"], built)
        for key, count in [("groups", 18), ("stages", 87), ("seoul", 8), ("terrain", 87)]:
            bad += compare_folder(DB / key, built / key, count)
        bad += compare([DB / "index.json"], built)
        if full:
            source_files = [
                "seoul.json.gz",
                "field.json.gz",
                "han.json.gz",
                "land.json.gz",
                "street.json.gz",
                "water.geojsonl.gz",
                "skadi.npz",
                "korea.geojson",
            ]
            bad += compare([SOURCE / key for key in source_files], Path("release/selected"))
        if bad:
            raise ValueError(
                f"{len(bad)} non-identical files, first differences: " + ", ".join(bad[:10])
            )
        print("Verified bytes: 18 alignments, 87 stages, 87 terrain grids, Seoul, water and catalogue.")
    finally:
        os.chdir(previous)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="Keep scratch files in this new directory.")
    remote = parser.add_mutually_exclusive_group()
    remote.add_argument(
        "--raw-dir", type=Path, help="Directory containing the 18 recorded input files."
    )
    remote.add_argument(
        "--download", action="store_true", help="Fetch the dated extract and all input tiles."
    )
    args = parser.parse_args()
    if hasattr(os, "nice"):
        os.nice(10)
    if args.raw_dir:
        args.raw_dir = args.raw_dir.resolve()
    if args.output:
        folder = args.output.resolve()
        folder.mkdir(exist_ok=False, parents=True)
        generate(folder, args)
    else:
        with tempfile.TemporaryDirectory(prefix="pelagic-geo-") as work:
            generate(Path(work), args)


if __name__ == "__main__":
    main()
