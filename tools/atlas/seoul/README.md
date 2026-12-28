# Seoul · Hangang

[**Seoul route database**](../../../public/atlas/seoul.json) · [Selected source snapshot](hangang-source.json.gz) · [Korean route and field notes](SEOUL.ko.md)

Pelagic follows 8,675.06 horizontal metres from the south bank at Banpo across the lower Jamsu deck and west past Ichon and Mapo Bridge. This virtual ride preserves a mapped alignment. [Construction can change access](https://mediahub.seoul.go.kr/archives/2019683). Do not use it for navigation.

## Verify the shipped database

From the repository root, run these commands in a POSIX shell. Python 3.12 and the three packages in [requirements.txt](requirements.txt) suffice. After installation, the default check works offline.

```sh
cd tools/atlas/seoul
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python seoul.py --check
```

The check reconstructs the JSON in memory, verifies source and output hashes and compares every byte with `public/atlas/seoul.json`. It also checks the path, shoreline, islands, bridge crossings, building clearance and landmark indices. Running without arguments does the same. Use these commands in the same directory to generate and test a separate copy.

```sh
.venv/bin/python seoul.py --output work/seoul.json
.venv/bin/python seoul.py --check work/seoul.json
```

Only an explicit `--output FILE` replaces a route file. Paths supplied on the command line are relative to the current working directory. To rebuild the game's copy intentionally, use `--output ../../../public/atlas/seoul.json`. Separate scripts generate the [riverbank mesh](../banks.py) and [mountain relief](../skyline.py).

| Verified payload | SHA-256 |
| --- | --- |
| `hangang-source.json.gz` after decompression | `be55e37990db2b403cd7b823df040aa9dd4aaccd1fca9159320c67f656e4d1c0` |
| `seoul.json` including final newline, 784,471 bytes | `99a81737741f24bc865fbfd286e5f7b07445994aa2bba17e76763896079ed3fb` |

The reference build used Python 3.12.16, Shapely 2.2.0 with GEOS 3.14.1, pyproj 3.8.0 with PROJ 9.8.1, and NumPy 2.5.5. If geometry differs, check the native library versions and ring ordering before accepting any new hashes.

## Source and transformations

The snapshot is a filtered, projected extract from [Overture Maps 2026-12-16.0](https://stac.overturemaps.org/2026-12-16.0/catalog.json). The selection box is 126.905–127.026° E and 37.490–37.556° N. Every retained input row had a nonempty `sources` list with only `OpenStreetMap` and `ODbL-1.0` entries. Other providers listed for the complete Overture themes were excluded. We verified the metadata supplied by Overture. Individual contributors’ upstream sources were not independently audited.

- **Transportation** uses 15 contiguous `transportation/segment` cycleway records, resampled to 507 path vertices. Eight simplified bridge axes and seven footbridges guide the scenery. Deck widths and extensions are approximations.
- **Water** uses `base/water` relation `r152336@55`. Clipping and splitting produce 11 polygons surrounding nine islands and floating platforms. Merge adjacent polygons before treating their edges as banks.
- **Buildings** use selected `buildings/building` footprints. We simplify exteriors and omit some small, hidden or overlapping structures. Of 5,581 final heights, 2,945 are map labels (`H`), 637 are estimated from floor counts (`F`), 1,993 are visual estimates (`E`) and six are published dimensions (`P`).
- **Landmark facts** for those six heights come from [Seoul Museum of History](https://museum.seoul.go.kr/archive/archiveNew/NR_archiveView.do?ctgryId=CTGRY489&fileId=H-TRNS-102535-491&fileSn=300&type=A&upperNodeId=CTGRY491), [Parc.1](https://www.parc1.com/ko/About/about.asp) and [IFC Seoul](https://www.ifcseoul.com/ko/IS_02_01.asp). [Seoul Future Heritage](https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=3084) provides the separate Namsan tower height and base elevation. Only individual measurements were used. No text, photos, logos, map tiles or media from these sites are bundled.

Coordinates are local WGS84 azimuthal equidistant metres `[east, north]` about `[126.97, 37.52]` in longitude, latitude order. Polygon rings omit the repeated endpoint. The JSON omits a terrain model, road grades and water levels.

## Optional source audit

[Overture retains releases for at most 60 days](https://docs.overturemaps.org/release-calendar/). Keep the compressed snapshot with the scripts. While that release is available, run this check from `tools/atlas/seoul` to compare a fresh extract against the game database.

```sh
.venv/bin/python -m pip install -r requirements-fetch.txt
.venv/bin/python seoul.py --fetch --check
```

[The range reader](overture_kr.py) uses the [public STAC index](https://stac.overturemaps.org/2026-12-16.0/collections.parquet) and selected GeoParquet ranges on AWS without credentials. The reference extraction read 44 ranges totalling 30,295,935 bytes plus the 151,715-byte index. It caches data under the ignored `work/` directory, including unfiltered partial columns. **Do not distribute that cache.** The command writes a verified snapshot copy under `work/`, leaving the bundled snapshot intact. Existing ranges are reused. No newer release is substituted. A new release needs another review of source licences, segment IDs, travel direction, geometry and checksums.

## Credits and redistribution

> Seoul Hangang uses data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Overture Maps Foundation](https://docs.overturemaps.org/attribution/). Adapted for Pelagic. The [adapted database](../../../public/atlas/seoul.json) and [source extract](hangang-source.json.gz) are available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

- The [MIT licence](../../../LICENSE) covers these Python scripts. Keep the ODbL notices and licence links with the geographic databases. Share adapted databases under ODbL 1.0.
- Place legible credit in the [game menu or credits](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines#Computer_games_and_simulations). For a hosted game replace repository links with direct, free downloads of the matching build's database, for example `atlas/seoul.json` relative to the deployed game. For public videos put the same notice in the credits or description.
- [ODbL §§4.2–4.7](https://opendatacommons.org/licenses/odbl/1-0/) cover notices, share-alike and access. Offer the actual machine-readable derivative database or everything needed to reproduce the changes, including any added contents. Include further derived data such as the [bank geometry](../../../public/atlas/seoul-bank.bin) and [its build method](../banks.py) in that offer. Keep the online copy free of charge and free of extra restrictions. A temporary upstream catalog link alone will not reproduce this release.
- [Mountain relief](../skyline.py) is generated independently from [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). SRTM data courtesy of the U.S. Geological Survey. The model resamples and smooths elevation and adjusts the transition into the city.
- The route extractor imports no Korean government survey products, aerial photographs or commercial basemaps directly. ODbL governs database rights. It does not determine compliance with separate local rules. See the [Korean notes](SEOUL.ko.md) for links to the surveying law and scope of the review.
