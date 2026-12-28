# Manhattan waterfront scenery

## Credit line

Derived from [City of New York, NYC Open Data, OTI Citywide Street Centerline (CSCL), inkn-q76z](https://data.cityofnewyork.us/d/inkn-q76z). Dataset metadata last updated 2026-12-20 UTC. Accessed 2026-12-28 UTC. Selected, reprojected, averaged, simplified, rounded and adapted for a fictional background scene. The city does not endorse this work or guarantee its accuracy, completeness or fitness for a particular purpose. For simulation only.

The new source is in addition to the NYC building footprints, shore and bank data already credited for the New York route. The [NYC Open Data FAQ](https://www.nyc.gov/opendata/get-started/FAQs) and [technical standards manual, page 6](https://www.nyc.gov/content/dam/nycgov/opendata/downloads/open-data-coordinators/NYC_OpenData_TechnicalStandardsManual.pdf#page=6) describe use of published datasets. The code license covers the implementation. Original city data retains its own source terms. No photographs, logos, video, maps or third-party assets are embedded.

## Source and adaptation

The [CSCL catalog entry](https://catalog.data.gov/dataset/centerline) describes road-bed geometry. The public API subset used for the study can be obtained with the command below. The service is live and later edits can change the results.

```sh
curl -fsSL --get 'https://data.cityofnewyork.us/resource/inkn-q76z.json' \
  --data-urlencode '$select=the_geom,stname_label,streetwidth,number_travel_lanes,number_park_lanes,physicalid,posted_speed,from_level_code,to_level_code' \
  --data-urlencode '$where=within_box(the_geom,40.7164,-73.998,40.7078,-73.976)' \
  --data-urlencode '$limit=1600' -o streets.json
```

The response contained 600 records. Original response SHA-256 was `248163e5c26e2a0c8761ae3a470f7d8b0f8c6894f00dbcf25d65743782770930`. The game does not fetch data or require this response at runtime. Only the adapted local-metre control points appear in the source.

1. Convert MultiLineString coordinates from longitude, latitude in WGS84 to `+proj=aeqd +lat_0=40.700 +lon_0=-73.999 +ellps=WGS84 +units=m +no_defs` with longitude first. Use the NYC route's east, north, up convention.
2. Select FRANKLIN D ROOSEVELT DR, particularly elevated segments with 3 lanes each way. Average the carriageways, simplify at bends and follow the transition from level 17 to 13 near Montgomery. These are city level codes. The model's deck elevations are artistic heights in metres. The western approach and eastern ends are extended for visual continuity.
3. Preserve the two separate Pike Street and Pike Slip axes. Simplify South, Cherry, Madison, Henry, East Broadway, Rutgers, Clinton and Montgomery. Trim the scenery near the in-game Manhattan Bridge foundations. Align the walk to E RIVER ESPL and approximate the centre mall between the carriageways.
4. Use the project's existing NYC bank triangles as terrain heights. Test against the building polygons and the bridge support volumes. The industrial shed and low roof details use footprint dimensions already in the NYC route.

The [NYCEDC waterfront project](https://edc.nyc/project/east-river-waterfront-esplanade) and [AIA New York's Pier 35 description](https://www.aiany.org/architecture/featured-projects/view/pier-35/) inform the promenade and inclined planted screen. The folded screen is compressed to the available shoreline polygon. The pier cladding, numbers, roof plant, lamp positions, road paint, grass, trees, traffic, clearances, road widths and elevated profiles are original approximations. They do not depict current closures, legal access or navigation. The cycling route, trainer control and navigation remain unchanged.
