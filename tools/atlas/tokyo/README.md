# Tokyo · Sumida River

This tool builds [the Tokyo database](../../../public/atlas/tokyo.json) for a 4.44 km northbound indoor ride. The path follows the west bank past Asakusa. **Cycling is prohibited on the real Sumida River Terrace.** The [Tokyo Metropolitan Government](https://www.spt.metro.tokyo.lg.jp/tosei/hodohappyo/press/2021/07/29/01_05.html) explains the restriction. Never use this game route for navigation.

## Verify or rebuild

The game already includes the data. For a reproducible check, start at the repository root with Python 3.12. The commands below use a POSIX shell. On Windows the virtual environment's interpreter is `.venv\Scripts\python.exe`.

```sh
cd tools/atlas/tokyo
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python build_tokyo.py --check --exact
```

After installing dependencies, that check runs offline. It reads the shipped file from any working directory and checks the path, water and islands, building separation, crossings, trees, landmarks, credits and reference digest. The Skytree percentages in its output estimate occlusion by building footprints. They omit bridges, trees and the camera's field of view.

To rebuild a **separate local copy**, stay in this directory.

```sh
.venv/bin/python build_tokyo.py --exact
.venv/bin/python build_tokyo.py --check city.json --exact
.venv/bin/python build_tokyo.py --offline --exact --output .tokyo-cache/replay.json
```

The default output is `city.json` beside the script. An explicit `--output` path is relative to the working directory. Rebuilding replaces that output after validation. Neither example writes to `public/`.

The first rebuild requests about 98.6 MB of ZIP ranges from the two public archives below. It requires no account or API key. The script checks range responses, archive sizes and ETags, then checks each member's size and CRC. It caches the ranges in `.tokyo-cache/`. A replay with `--offline` fails if any ranges are missing. Keep this cache out of releases.

With `--exact`, rebuilds also compare all 34 uncompressed inputs to [members.sha256](members.sha256). Both verification and rebuilding require the reference JSON digest in this mode. The reference is 929,716 bytes of UTF-8, including one trailing newline.

```text
2707feb588050ba93b64cb7f3ae85e0bce3d7b1b6a862a59f9d6e8416cc14dda
```

The reference run used CPython 3.12.16, [these Python packages](requirements.txt), GEOS 3.14.1 and PROJ 9.8.1. Other library versions can change polygon ordering or rounding. If a source changes, compare the official catalogue and terms before updating its URL, ETag, size or checksums. Use the **CityGML（v5）** resource, which refers to PLATEAU product specification v5.

## Sources and attribution

Japan's Ministry of Land, Infrastructure, Transport and Tourism (MLIT) publishes both FY2025 datasets through Project PLATEAU. The archive READMEs and catalogue entries reference [section 3 of the PLATEAU site policy](https://www.mlit.go.jp/plateau/site-policy/). Pelagic uses the CC BY 4.0 option for each source. Copyright in the source geodata belongs to the respective local public bodies.

| Official dataset | Extracted layers | Archive revision | License |
| --- | --- | --- | --- |
| [Taito · 台東区](https://www.geospatial.jp/ckan/dataset/plateau-13106-taito-ku-2025) | Buildings, bridges, water, road, vegetation and species codes | `13106_taito-ku_city_2025_citygml_1_op.zip` · 1,067,291,271 bytes | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Sumida · 墨田区](https://www.geospatial.jp/ckan/dataset/plateau-13107-sumida-ku-2025) | Buildings and rail bridge geometry | `13107_sumida-ku_pref_2025_citygml_1_op.zip` · 428,853,972 bytes | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Keep source and license links with the distributed database and derived bank mesh. State further changes when adapting the data. Suggested credit follows.

> Tokyo geodata © respective local public bodies. Japan MLIT, Project PLATEAU FY2025 [Taito](https://www.geospatial.jp/ckan/dataset/plateau-13106-taito-ku-2025) and [Sumida](https://www.geospatial.jp/ckan/dataset/plateau-13107-sumida-ku-2025), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) under the [PLATEAU site policy](https://www.mlit.go.jp/plateau/site-policy/). Pelagic selected, projected and simplified geometry, derived heights, riverbanks and bridge axes, and added an original fictional indoor course. No endorsement is implied.

The [MIT license](../../../LICENSE) covers the extraction code. The geodata license grants no rights to third-party logos or artwork. The script extracts no imagery or textures. The site policy also flags Japan's Survey Act for certain uses of public survey results. Review those provisions before using the source for survey work.

## What the game changes

- Coordinates are metres east and north of longitude 139.8°, latitude 35.71°. The tool projects the horizontal component of EPSG:6697 from JGD2011 to Japan Plane Rectangular CS IX (EPSG:6677). Open rings run counterclockwise.
- The extract includes 8,509 building outlines with heights, seven water polygons, 600 mapped trees including 283 cherries, nine landmarks, nine crossings ahead and one behind the start. It derives building heights from LOD1 solids and derives bridge axes from the models. [The Korean research notes](TOKYO.ko.md) document the bridge and landmark facts checked against engineering and operator publications.
- The riding line, clearances, scenery, business fronts, lighting and moving elements are game designs. The dataset provides no real-world passage or clearance guarantees.
- [The street scenery](../../../src/atlas/asakusa.js) uses selected building and edge indices. Preserve array order and review those placements after any source or geometry change. The [bank generator](../banks.py) separately produces `public/atlas/tokyo-bank.bin` from the reviewed JSON and the game's route spline. Rebuilding the JSON leaves that mesh unchanged.
