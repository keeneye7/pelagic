# From elevation surveys to two rideable valleys

The game reads ten files under [public/atlas](../../../public/atlas/). The Python and C++ steps below are for people changing the scenery. The browser does not run them.

## Inputs

| Source | Coverage and preparation |
| --- | --- |
| [USGS 3D Elevation Program](https://www.usgs.gov/3d-elevation-program/about-3dep-products-services) | Six one-metre DEM tiles. Utah Zion QL1 and QL2 from 2016 and four California Yosemite D19 tiles from 2019. The terrain builder mosaics them at two metres before making the four-metre runtime field. |
| USDA Farm Service Agency, Aerial Photography Field Office. [Utah NAIP 2021](https://www.fisheries.noaa.gov/inport/item/68235) · [California NAIP 2022](https://www.fisheries.noaa.gov/inport/item/70527) | 18 four-band overview extracts. RGB gives a coarse colour prior. Red and near-infrared give an approximate vegetation mask. A missing sliver near a California boundary is filled with a constant ground colour. |
| [Utah Geospatial Resource Center](https://gis.utah.gov/products/sgid/transportation/road-centerlines/) · [SGID terms](https://gis.utah.gov/documentation/policy/license/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Modified Utah road centerlines © UGRC. Selected, joined, reprojected and smoothed two road segments, changed the riding line and constructed a virtual bridge. Retain this notice with the Zion derivatives. |
| [National Park Service · Yosemite roads](https://services1.arcgis.com/fBc8EJBxQRMcHlei/ArcGIS/rest/services/YOSE_Roads/FeatureServer/0) · [data accuracy](https://www.nps.gov/subjects/gisandmapping/data-sources-and-accuracy.htm) | Matched the directions of 37 selected segments to build a periodic loop and added four crossing decks. |
| [USGS National Hydrography Dataset](https://www.usgs.gov/national-hydrography/national-hydrography-dataset) | Selected the North Fork Virgin River, Merced River, Bridalveil Creek and Yosemite Creek. We moved local sections to avoid water crossing a riding surface outside a bridge. |

[Input manifest](inputs.json) records the exact raster URLs and SHA-256 digests. For TIFFs the whole file is checked. For NPZ extracts the digest covers the raw four-band array. The compact, projected road and water extracts are [Zion](zion-survey.json) and [Yosemite](yosemite-survey.json). Source coordinates in these two files use local offsets in metres from NAD83 / UTM zone 12N (325000, 4125000) and zone 11N (269500, 4179800), respectively. The valley extents are 9,984 × 9,984 m and 15,360 × 11,264 m.

## Rebuild

Run from the repository root. The reference environment used CPython 3.12.16, [the pinned Python packages](../requirements.txt), FFmpeg 9.1, curl and a C++17 compiler. Set `CXX` to choose the compiler. Use a scratch directory with room for several gigabytes. The first run fetches public data.

```sh
python3.12 -m venv .venv-atlas
.venv-atlas/bin/python -m pip install -r tools/atlas/requirements.txt
.venv-atlas/bin/python tools/atlas/parks/survey.py ../pelagic-surveys --fetch
.venv-atlas/bin/python tools/atlas/parks/bake.py ../pelagic-surveys --out ../pelagic-review
for file in ../pelagic-review/*; do cmp "$file" "public/atlas/${file##*/}"; done
```

Omit `--fetch` for an offline rerun with cached inputs. Use `--park zion` or `--park yosemite` on the bake step to inspect one valley. Omitting `--out` writes to `public/atlas`. Library, compression or compiler changes can alter bytes. Recheck the source manifest and review changes before replacing files. In the preview build an independent second bake matched all ten files.

If refreshing the vector sources, request GeoJSON in WGS84 from the layers below. The normal build uses the committed extracts. `--vectors` explicitly replaces them using local query responses in the scratch directory.

| Input name | Layer | Longitude and latitude bounds |
| --- | --- | --- |
| `uzion.json` | [UtahRoads](https://services1.arcgis.com/99lidPhWCzftIe9K/ArcGIS/rest/services/UtahRoads/FeatureServer/0) | −112.986, 37.207, −112.928, 37.293 |
| `qyosemite.json` | [YOSE_Roads](https://services1.arcgis.com/fBc8EJBxQRMcHlei/ArcGIS/rest/services/YOSE_Roads/FeatureServer/0) | −119.774, 37.685, −119.519, 37.813 |
| `waterzion.json` | [NHD flowlines](https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/6) | −113.035, 37.196, −112.911, 37.308 |
| `wateryosemite.json` | [NHD flowlines](https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/6) | −119.707, 37.705, −119.530, 37.775 |

Keep `OBJECTID` on road features and `gnis_name` on flowlines. Check for service truncation. IDs and topology can change. [survey.py](survey.py) records the ordered IDs. A negative number reverses the segment. Joins farther apart than 12 cm halt extraction. Inspect the bridge stations in [bake.py](bake.py) again after any edit.

## What the runtime receives

* `*-height.bin` contains decimetres after horizontal and vertical prediction, sign folding, byte grouping and gzip. See [decodeRelief](../../../src/atlas/relief.js).
* `*-surface.jpg` contains landscape colour. `*-sky.jpg` packs solar horizon, hemispheric openness and vegetation response. [horizons.cpp](horizons.cpp) samples three directions near the sun and eleven around the sky. It cannot recover overhangs or unseen rock faces.
* `*-trees.bin` contains candidate positions and vegetation density. Species, height, branch arrangement and the final limits beside the road are synthetic. [The park renderer](../../../src/atlas/parks.js) animates water and streams tiles as the viewpoint moves.
* `*.json` contains the local path, river geometry, sun direction, grid and crossing intervals. Rideable slopes are smoothed. Never use the game for route finding or public-safety decisions.

After changing a valley, run `npm run audit:geography` and inspect both bridge approaches, the largest turn and the thinnest clearance in motion. Review the [coverage and limitations](../../../docs/VERIFY-HORIZON.md).
