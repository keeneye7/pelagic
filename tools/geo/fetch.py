"""Collect only the swisstopo OGD inputs used by the Pelagic terrain bakers.

Default: offline dry run. Use --fetch to obtain missing files or --check to
require a complete cache. See docs/TERRAIN.md. Source: © swisstopo.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sys
from zipfile import BadZipFile
from tempfile import NamedTemporaryFile
from urllib.parse import urlsplit

CATALOG = Path(__file__).with_name("manifest.json")
TILE = re.compile(r"(height|ortho)-([0-9]{4})-([0-9]{4})\.tif")
BASES = {"pass": Path("."), "powder": Path("powder")}
SIDECARS = {"pass." + ext for ext in ("cpg", "dbf", "prj", "shp", "shx")}
TIMEOUT = (15, 120)


def safe_url(url):
    parsed = urlsplit(url)
    if (parsed.scheme != "https" or parsed.netloc != "data.geo.admin.ch"
            or parsed.query or parsed.fragment or not parsed.path.startswith("/ch.swisstopo.")):
        raise ValueError("Expected an HTTPS asset from data.geo.admin.ch")
    return url


def inputs(catalog, cache, area, layer):
    """Construct local paths only from checked IDs, never from a ZIP path."""
    if (catalog["format"] != 1 or catalog["crs"] != "EPSG:2056"
            or catalog["resolution_m"] != 2 or catalog["tile_size_px"] != [500, 500]):
        raise ValueError("Unsupported manifest grid")
    result = {}
    for zone, base in BASES.items():
        if area not in ("all", zone) or layer == "roads":
            continue
        region = catalog["regions"][zone]
        west, south, east, north = (v // 1000 for v in region["bounds_lv95_m"])
        omitted = set(region["omitted_cells"])
        cells = {f"{x}-{y}" for x in range(west, east) for y in range(south, north)}
        expected = {f"{k}-{cell}.tif" for cell in cells - omitted for k in ("height", "ortho")}
        folder = cache / base / "tiles"
        if not omitted <= cells:
            raise ValueError(f"Invalid omitted cell in {zone}")
        for entry in region["tiles"]:
            name = entry["name"]
            match = TILE.fullmatch(name)
            if not match or name not in expected:
                raise ValueError(f"Unexpected or duplicate tile: {name}")
            expected.remove(name)
            safe_url(entry["url"])
            if layer in ("all", match[1]):
                result[folder / name] = entry
        if expected:
            raise ValueError(f"Incomplete {zone} manifest: {min(expected)}")
        # pass.py scans a rectangle. A stray border tile would change the bake.
        for cell in omitted:
            for kind in ("height", "ortho"):
                path = folder / f"{kind}-{cell}.tif"
                if layer in ("all", kind) and path.exists():
                    raise ValueError(f"Unlisted border tile in cache: {path}")
    if area != "powder" and layer in ("all", "roads"):
        roads = catalog["roads"]
        safe_url(roads["url"])
        members = roads["members"]
        if len(members) != len(SIDECARS) or {e["name"] for e in members} != SIDECARS:
            raise ValueError("Expected five TLM_STRASSE files")
        for entry in members:
            result[cache / entry["name"]] = entry
    for path, entry in result.items():
        if path.is_symlink() or not path.resolve().is_relative_to(cache):
            raise ValueError(f"Unsafe cache destination: {path}")
        if entry["bytes"] <= 0 or not re.fullmatch("[0-9a-f]{64}", entry["sha256"]):
            raise ValueError(f"Invalid manifest record: {entry['name']}")
    return result


def check_grid(path, name):
    import rasterio

    kind, x, y = TILE.fullmatch(name).groups()
    expected = (2, 0, int(x) * 1000, 0, -2, (int(y) + 1) * 1000)
    bands = ("float32",) if kind == "height" else ("uint8",) * 3
    with rasterio.Env(GDAL_PAM_ENABLED="NO"), rasterio.open(path) as tile:
        if (tile.driver != "GTiff" or not tile.crs or tile.crs.to_epsg() != 2056
                or tile.shape != (500, 500) or tile.dtypes != bands
                or tuple(tile.transform)[:6] != expected):
            raise ValueError(f"Unexpected LV95 grid or bands: {name}")


def verify(path, entry, grid):
    if not path.is_file() or path.stat().st_size != entry["bytes"]:
        raise ValueError(f"Wrong file type or byte count: {path}")
    with path.open("rb") as file:
        digest = hashlib.file_digest(file, "sha256").hexdigest()
    if digest != entry["sha256"]:
        raise ValueError(f"SHA-256 mismatch: {path}")
    if grid and "member" not in entry:
        check_grid(path, entry["name"])


def store(stream, path, entry):
    """Bound decompressed bytes and validate a sibling temp file before publishing."""
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = NamedTemporaryFile(dir=path.parent, prefix=".pelagic-", suffix=".part", delete=False)
    scratch = Path(temp.name)
    try:
        with temp:
            written = 0
            digest = hashlib.sha256()
            while block := stream.read(1024 * 1024):
                written += len(block)
                if written > entry["bytes"]:
                    raise ValueError(f"Oversize response for {entry['name']}")
                digest.update(block)
                temp.write(block)
        if written != entry["bytes"] or digest.hexdigest() != entry["sha256"]:
            raise ValueError(f"Downloaded byte count or SHA-256 mismatch: {entry['name']}")
        if "member" not in entry:
            check_grid(scratch, entry["name"])
        if path.exists() or path.is_symlink():
            raise FileExistsError(f"Cache destination appeared while downloading: {path}")
        os.replace(scratch, path)
    finally:
        scratch.unlink(missing_ok=True)


def fetch_roads(http, roads, pending):
    from remotezip import RemoteZip, RemoteZipError

    # The national ZIP is several GB. Reject full-body responses before reading
    # them, even if a proxy or origin silently ignores the Range request.
    def require_range(response, *args, **kwargs):
        bounds = response.headers.get("Content-Range", "")
        match = re.fullmatch(r"bytes (\d+)-(\d+)/(\d+)", bounds)
        requested = response.request.headers.get("Range", "")
        if response.status_code != 206 or not match:
            response.close()
            raise OSError("Server did not return an HTTP byte range")
        first, last, total = map(int, match.groups())
        length = last - first + 1
        allowed = {f"bytes={first}-{last}"}
        if last == total - 1:
            allowed.add(f"bytes=-{length}")
        if (requested not in allowed or total != roads["archive_bytes"]
                or not 0 < length < total
                or length > max(m["compressed_bytes"] for m in roads["members"]) + 65536):
            response.close()
            raise OSError("Expected HTTP 206 and the pinned swissTLM3D archive size")

    http.hooks["response"].append(require_range)
    try:
        with RemoteZip(roads["url"], session=http, allow_redirects=False, timeout=TIMEOUT) as archive:
            # The official ZIP uses backslashes. Normalize for lookup only.
            index = {item.filename.replace("\\", "/"): item for item in archive.infolist()}
            for path, entry in pending:
                member = index.get(entry["member"])
                if (member is None or member.file_size != entry["bytes"]
                        or member.compress_size != entry["compressed_bytes"]):
                    raise ValueError(f"Changed archive member: {entry['member']}")
                print(f"Extracting {path.name}", flush=True)
                with archive.open(member) as source:
                    store(source, path, entry)
    except (RemoteZipError, BadZipFile) as exc:
        raise OSError(f"Cannot read the pinned swissTLM3D ZIP: {exc}") from exc
    finally:
        http.hooks["response"].remove(require_range)


def fetch(catalog, missing):
    import requests

    with requests.Session() as http:
        http.trust_env = False
        http.headers.update({"Accept-Encoding": "identity", "User-Agent": "Pelagic-terrain/1"})
        roads = [(path, entry) for path, entry in missing if "member" in entry]
        if roads:
            fetch_roads(http, catalog["roads"], roads)
        for path, entry in missing:
            if "member" in entry:
                continue
            print(f"Fetching {path.name}", flush=True)
            with http.get(entry["url"], stream=True, allow_redirects=False, timeout=TIMEOUT) as response:
                if response.status_code != 200:
                    raise OSError(f"HTTP {response.status_code} for {path.name}")
                store(response.raw, path, entry)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, default=Path.home() / ".cache" / "pelagic" / "terrain",
                        help="root containing tiles/, pass.* and powder/tiles/")
    parser.add_argument("--area", choices=("all", "pass", "powder"), default="all")
    parser.add_argument("--layer", choices=("all", "height", "ortho", "roads"), default="all")
    parser.add_argument("--list", action="store_true", help="show every missing destination")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--dry-run", action="store_true", help="offline inventory only (default)")
    mode.add_argument("--check", action="store_true", help="check hashes and grids offline, fail if incomplete")
    mode.add_argument("--fetch", action="store_true", help="download missing inputs after verifying existing files")
    args = parser.parse_args()
    if args.area == "powder" and args.layer == "roads":
        parser.error("powder does not use swissTLM3D")
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    cache = args.cache.expanduser().resolve()
    if cache.exists() and not cache.is_dir():
        raise ValueError(f"Cache root is not a directory: {cache}")
    selected = inputs(catalog, cache, args.area, args.layer)
    missing = []
    for path, entry in selected.items():
        if path.exists():
            verify(path, entry, grid=args.check or args.fetch)
        else:
            missing.append((path, entry))
            if args.list:
                print(path.relative_to(cache))
    payload = sum(e.get("compressed_bytes", e["bytes"]) for _, e in missing)
    space = sum(e["bytes"] for _, e in missing)
    print(f"Cache: {cache}")
    print(f"Verified {len(selected) - len(missing)}/{len(selected)} files. Missing: {len(missing)}")
    print(f"Missing payload: {payload:,} bytes. Additional disk space: {space:,} bytes.")
    if args.fetch and missing:
        from urllib3.exceptions import HTTPError
        try:
            fetch(catalog, missing)
        except HTTPError as exc:
            raise OSError(f"Transfer failed: {exc}") from exc
        print(f"Verified {len(selected)}/{len(selected)} files.")
    elif args.check and missing:
        return 1
    elif not args.check and not args.fetch:
        print("Dry run. No files written or network requests sent.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (ImportError, OSError, ValueError, KeyError) as exc:
        print(f"Terrain inputs: {exc}", file=sys.stderr)
        raise SystemExit(1)
