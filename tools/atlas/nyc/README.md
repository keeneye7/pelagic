# Brooklyn waterfront and Manhattan Bridge

[한국어 자료·설계 노트](README.ko.md) · [Published geometry](../../../public/atlas/nyc.json) · [Bounded vector inputs](sources/)

Pelagic uses approximately 5.98 km of cycling centerlines from Columbia Street through Brooklyn Bridge Park and DUMBO, then across the East River. All heights and sight lines are estimates for visual simulation. Do not use this route for navigation or its grades as direct trainer commands.

## Reproduce the published file

Run these commands at the repository root. The release used CPython 3.12.16, GEOS 3.14.1 and PROJ 9.8.1. The native libraries shipped with other builds can change polygon ordering or rounding.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r tools/atlas/nyc/requirements.txt
.venv/bin/python tools/atlas/nyc/extract.py --verify --sights
.venv/bin/python tools/atlas/nyc/extract.py --offline --output build/nyc.json
cmp build/nyc.json public/atlas/nyc.json
```

- The default `--verify` reads the game's existing JSON, checks its geometry and compares its SHA-256 with the release value. `--sights` adds bearings and approximate building occlusion.
- `--offline` rebuilds from all six local files. It checks query identities, data fields, geometry and the release digest before writing. Omit `--output` for an in-memory test. No credentials, maps or live services are needed after dependency installation.
- To restore the published file, pass `--offline --output public/atlas/nyc.json`. The separate terrain mesh `nyc-bank.bin` is produced by [banks.py](../banks.py). The game does not load the source snapshots.

Expected output is 911,548 bytes with SHA-256 `8e8c923524a9c259b256cb14c53a46a78e2bd25b584e51b86a6c03fd8e243d88`. The release contains 281 ground-route points, 150 bridge approach and crossing points, 7,722 footprints, 13 named landmarks, two bridges, 40 water polygons and 131 shore structures.

### Optional data update

```sh
.venv/bin/python tools/atlas/nyc/extract.py --refresh build/nyc-candidate
```

Only this mode contacts NYC Open Data. It requests metadata and one ordered, bounded query per dataset, and requires a new directory. It stages six files under `build/nyc-candidate/sources/` and, on successful geometry validation, `build/nyc-candidate/nyc.json`. Live data may change IDs, topology, heights and dates. Review the fields, terms, grade profile and bridge alignment before adopting a new release. Update both snapshots and generated geometry with their matching digest and attribution.

## The other bank

A seventh, independent [street centerline study](EAST-RIVER.md) informs the moving traffic, elevated expressway and Lower East Side streets seen from the Manhattan Bridge. Its simplified coordinates live in [the scenery module](../../../src/atlas/eastRiver.js). The six offline inputs below rebuild the separate route database.

## NYC Open Data snapshot

Collected on 2026-12-27 UTC. Dates below are the portal's `rowsUpdatedAt` timestamps in UTC, which may differ from survey dates. The Department of Transportation (DOT) supplies the cycling data. The Office of Technology and Innovation (OTI) supplies the other five datasets.

| Agency | Dataset | Updated | Rows | Fields in addition to `the_geom` |
| --- | --- | --- | ---: | --- |
| DOT | [New York City Bike Routes](https://data.cityofnewyork.us/d/mzxg-pwib) | 2026-07-24 | 116 | street, bikeid, bikedir, segmentid, facilitycl |
| OTI | [BUILDING (footprints)](https://data.cityofnewyork.us/d/5zhs-2jue) | 2026-12-21 | 7,841 | doitt_id, height_roof, ground_elevation, feature_code |
| OTI | [Hydrography](https://data.cityofnewyork.us/d/pjs3-c3z5) | 2024-04-24 | 13 | source_id, feat_code, name |
| OTI | [Hydrography Structures](https://data.cityofnewyork.us/d/6hbv-tek4) | 2024-04-25 | 129 | source_id, feat_code, sub_code |
| OTI | [Transportation Structures](https://data.cityofnewyork.us/d/r9cu-9r7b) | 2024-04-25 | 2 | source_id, feat_code |
| OTI | [Elevation Points](https://data.cityofnewyork.us/d/9uxf-ng6q) | 2024-04-24 | 3,842 | source_id, sub_code, elevation |

The 11,943 rows occupy 1,708,768 bytes compressed. Each `sources/<dataset-id>.json.gz` contains just the selected rows (`data`), `updatedUTC` and `queryHash`. The rows contain public geography, numeric identifiers, classifications, street and water names. There are no owner, address, contact or account records. One bike row has empty geometry and contributes no points.

[queries()](extract.py) defines the exact columns, filters, sort order and row ceilings. Each query hash covers the compact UTF-8 JSON encoding of the dataset ID and request parameters as a two-element array. The output's `sources` records each dataset ID, date, row count and SHA-256 of the compact, ordered JSON row array before compression.

## Derivation and credit

The extraction converts feet to meters, projects to local east/north meters on WGS84 about 73.999° W, 40.700° N, joins directed segments, estimates elevations and bridge axes, cuts piers from water and simplifies, filters and rounds polygons. Join the ride with `path + extension[1:]`. Preserve the ramp crossing at `extension[26]` where the same horizontal point is 5.88 m higher.

Supplementary numerical references include NYC DOT's [Brooklyn](https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml) and [Manhattan](https://www.nyc.gov/html/dot/html/infrastructure/manhattan-bridge.shtml) bridge spans, [HAER](https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1234/data/ny1234data.pdf#page=3) and [SIA](https://www.sia-web.org/wordpress/wp-content/uploads/2022/12/SIA-Brooklyn-2002-Pt-1.pdf#page=36) tower heights, [bridge clearance](https://www.nyc.gov/html/om/html/96/sp413-96.html), [One World Trade Center](https://wtc.com/work-place/1wtc/) and [Empire State Building](https://www.esbnyc.com/about/facts-figures) tip heights. No photos, map tiles, drawings, logos or community media are included.

The code uses the repository's [MIT license](../../../LICENSE). For the City of New York data and derivatives, retain this source, version and modification record. The City's [Open Data FAQ](https://www.nyc.gov/opendata/get-started/FAQs) and [public data policies](https://cityofnewyork.github.io/opendatatsm/publicpolicies.html) describe reuse and attribution. The [City terms](https://www.nyc.gov/main/terms-of-use) and applicable provider terms remain in effect. The six source records specify no separate license identifier. This project assigns no MIT or CC0 license to the City data.

This independent visualization has no City affiliation or endorsement. The data carry no warranty of accuracy, completeness or fitness for any purpose.
