# Five virtual rides

The browser loads the [baked data](../../public/atlas/) from the same origin as the game. The portable build stores the same bytes in the HTML. No GIS credential, imagery subscription or network tile request is needed during a ride.

The coordinates describe a **fictional indoor ride**. Station zero is the start of each route. The city frames use a local east/north origin and metres above a stylised water surface. Both park frames use local projected metres and elevation. The renderer swaps north for negative Z, smooths the path, blends height across joins and measures wheel travel off the centreline. A rider cutting a corner will see a different distance from the nominal map length. The path is unsuitable for navigation, survey work or commanding real-world equipment directly.

| Database and preparation | What is measured | What we changed |
| --- | --- | --- |
| [New York](nyc/README.md) · [한국어](nyc/README.ko.md) | NYC DOT bike lines and OTI structures, water, heights and footprints | Joined a Brooklyn greenway to Manhattan Bridge. Estimated the profile and built the bridge, subway, warehouses, piers and ferries. |
| [Seoul](seoul/README.md) · [한국어](seoul/SEOUL.ko.md) | Overture release 2026-12-16.0, OpenStreetMap contributors. SRTM for distant relief. | Adapted the two levels at Banpo, placed towers and trains and animated the fountain. Heights are illustrative. |
| [Tokyo](tokyo/README.md) · [한국어](tokyo/TOKYO.ko.md) | MLIT Project PLATEAU FY2025 Taitō and Sumida geometry and selected vegetation | Estimated the path, removed overlaps and built bridge structures, blossom, trains and shops. [The real terrace prohibits cycling.](https://www.spt.metro.tokyo.lg.jp/tosei/hodohappyo/press/2021/07/29/01_05.html) |
| [Zion and Yosemite](parks/README.md) | USGS lidar and hydrography, USDA imagery, modified Utah SGID roads and NPS roads | Joined, resampled and graded roads. Constructed bridge decks, altered streams, derived terrain horizons and placed vegetation. |

## Rebuild a city

The three city guides specify their input sources and the exact scripts for rebuilding the JSON files. Each JSON is a separate dataset. Run the common steps **after** restoring or regenerating those files. The first command below installs the GIS packages used by the bank, ridge and park tools. Install the city's separate requirements if rebuilding the source JSON.

```sh
python3.12 -m venv .venv-atlas
.venv-atlas/bin/python -m pip install -r tools/atlas/requirements.txt
.venv-atlas/bin/python tools/atlas/banks.py
.venv-atlas/bin/python tools/atlas/skyline.py ../pelagic-surveys --fetch
npm run verify:atlas
```

The bank builder uses the game's smoothed route through Node and generates a triangulated mesh from each city's banks, deck margins, cutouts and trees. The target files are `public/atlas/*-bank.bin`. After gzip decompression their little-endian header comprises four unsigned 32-bit counts of vertices, faces, boundary segments and trees. The following planes contain five floats per vertex, three indices per triangle, two indices per edge and three floats per tree. [The loader](../../src/atlas/city.js) checks the full byte count.

The independent Seoul backdrop uses two height tiles via [Mapzen](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). SRTM data courtesy of the U.S. Geological Survey. The script verifies the compressed SHA-256 values, resamples, smooths and grades the relief. Omit `--fetch` after the first run.

## Redistribution

The original code is MIT. Keep the [data notices](../../public/credits.html#atlas) and applicable source links when distributing a game, film or extract. They also appear in the local player. Source agencies have not endorsed any route.

* Retain NYC attribution, update dates and [the six route inputs](nyc/README.md) and [the separate street source](nyc/EAST-RIVER.md). The data remain subject to NYC Open Data terms.
* © OpenStreetMap contributors via Overture Maps Foundation. Pelagic's modified Seoul route and riverbank databases are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Supply [the JSON](../../public/atlas/seoul.json) and [the bank mesh](../../public/atlas/seoul-bank.bin) free of charge. The credits page includes both downloads even in the single-file build.
* Tokyo geodata © respective local public bodies, Japan MLIT Project PLATEAU FY2025. Utah road centerlines © Utah Geospatial Resource Center. Both are adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Identify changes you make and retain the source and licence links.
* See the park and city guides for additional provenance. Numerical extracts are published separately from the rendering implementation. No third-party street photos, video frames, commercial map screenshots, survey-grade route files or logos were used as models.

한국어 안내는 위 각 도시의 문서와 [제작 노트](../../docs/HORIZON.ko.md)에 있습니다. 파일의 개별 이용 조건은 [자료 및 라이선스](../../public/credits.html#atlas-ko)에서 확인하세요.
