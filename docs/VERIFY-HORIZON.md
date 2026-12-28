# Reproduce the Horizon preview

[Player guide](../PLAY.md) · [Methods and limitations](RENDERING.md) · [한국어 제작 노트](HORIZON.ko.md)

Use the [Horizon source](https://github.com/keeneye7/pelagic/tree/v1.1.0-preview.2) to reproduce the published preview. The stable 1.0 release predates these courses. Commands are relative to the project root in a POSIX shell. Use Node.js 22.12 or later. No GPU vendor SDK, paid map provider, game login or physical trainer is required. The shipped game contains the prepared geography and model coefficients.

## Build and offline checks

```sh
npm ci
npm run verify
npm run verify:atlas
npm start
```

The first check includes unit tests, simulated cycling power and FTMS, the original world audit and the production build. The second runs geography, trees, the Virgin River bank, city clearance and its stress case. `npm start` serves only the built game on loopback. For a file that can open independently, run `npm run portable` after a build. For local release archives use `npm run release` from a clean Git checkout. It reads HEAD and writes under `releases/`. It makes no push or deployment.

| Offline evidence | Coverage in this checkout |
| --- | --- |
| [Geography](qa/horizon/geography.json) | 4,028,460 road and terrain probes, 1,610,796 water candidates, five rides at 190 W, 602,881 independent wheel checks at 120 Hz. Maximum difference for a single wheel step was below 0.32 mm. |
| [Trees](qa/horizon/pines.json) | 101,131 Yosemite pines, including 72,371 infill trees. No overlaps with the tested water or wayside masks. Minimum crown allowance to the road 0.35 m. |
| [Virgin River](qa/horizon/zion.json) | The baseline had 1,416 shrub crowns intersecting 23,856 rendered water triangles. Testing the same generator with a shoreline mask left 59,147 plants, zero overlapping crowns and 89,450 unchanged rocks. Recheck with `npm run audit:zion`. |
| [City passes](qa/horizon/city.json) · [stress](qa/horizon/city-stress.json) | Three cities. At 225 W, centre and sustained left/right. At 420 W, these plus alternating steer. 21 passes covering 852,274 simulated steps. Simplified rider volumes and static solids. The pedestrian paths are checked separately. The test does not certify contact with every moving car, train, ferry, leaf or rider. |
| [Preview and log tests](../tests/atlas.test.js) · [telemetry gap](../tests/telemetry-gap.test.js) · [tour](../tests/ride.test.js) | Permitted launch parameters, partial CSV intervals, swaps while paused, repeated skips, season changes and invalid power at the instant of a pause. Simulated equipment cannot certify physical behaviour. |

For data reconstruction see [New York](../tools/atlas/nyc/README.md), [Seoul](../tools/atlas/seoul/README.md), [Tokyo](../tools/atlas/tokyo/README.md) and [Zion and Yosemite](../tools/atlas/parks/README.md). We regenerated New York and Seoul from their bounded snapshots and verified the Tokyo release digest and geometry. An independent second park bake matched all ten prepared park files. The [common guide](../tools/atlas/README.md) covers shore meshes, the skyline, attribution and separate database terms.

## Browser runs

Use a local Nabitab CLI and a WebGL 2 Chrome session. The tools use `NABITAB_BIN` if set and otherwise look under `~/.nabitab`. Start `npm run dev -- --port 5173 --strictPort`. Run the following commands in a second terminal. These audits use isolated, unpaired development tabs. They need the local development API, which is absent in production. Run timing passes one at a time with other render jobs stopped.

```sh
mkdir -p recordings/checks
for name in models reflections rivers atlas-ui history preview session origins surf atlas; do
  node "tools/audit-$name.mjs" --port 5173 > "recordings/checks/$name.json" || exit 1
done
PELAGIC_MOVING=1 node tools/audit-history.mjs --port 5173 > recordings/checks/movement.json
PELAGIC_FULL=1 node tools/audit-history.mjs --port 5173 > recordings/checks/full.json
PELAGIC_SECONDS=10 node tools/audit-cadence.mjs --port 5173 > recordings/checks/cadence.json
```

* [Shader parity](qa/horizon/models.json) runs 96 inputs through each network and compares with the Python fixture. [The reflection test](qa/horizon/reflections.json) has 179,934 expected valid hits and the same count of open rays across three resolutions. All expected hits survived. Open rays leaked zero wall hits.
* [Water](qa/horizon/rivers.json) checks repeatability at the same time and a two-second change with all clocks except the river frozen. [Surf](qa/horizon/surf.json) includes 72 crossing frames on each quality setting, and 180 frames at a fixed station over nine seconds.
* [Detail](qa/horizon/reconstruction.json), [motion](qa/horizon/movement.json) and [1080p](qa/horizon/full.json) use different camera paths. See [the equations and selection rules](RENDERING.md#what-happened-in-motion). These readbacks should never be used as GPU timings.
* [Course UI](qa/horizon/picker.json) uses all 25 new preview starts. It exercises held Enter, the credit link and fresh-start controls. It also preserves one workout through 18 route changes with a return to the coast after each round. [Classic preview](qa/horizon/classic.json) still contains 19 scenes.
* [Session](qa/horizon/session.json) traverses three Grand tour laps at 156 W. The simulation ran for 15,978 virtual seconds and about 265 km. Rendering took place every three virtual seconds. [Origin tests](qa/horizon/origins.json) exercise origin and clock boundaries separately. Neither run is a continuous real-time endurance benchmark.

### Live movement

Start a development server on a fresh loopback port with no saved preferences and run `npm run audit:live -- --port 5173` against it. This check starts each route with the demo button, emulates a visible 1920 × 1080 tab, leaves the instruments and Auto quality active, and suppresses audio initialisation. The simulated input is 156 W. It waits 1.5 seconds from rest, then examines 24 seconds of movement on each course. The [report](qa/horizon/live.json) has two separate counters. One observes browser callbacks after warmup. The other samples actual inputs to the render function once simulation time reaches 1.5 seconds, with positive frame time and speed above 0.5 m/s. The first eligible frame can differ.

| Course | Eligible render calls | Same physics tick as last render | Repeated display position | Longest browser interval |
| --- | ---: | ---: | ---: | ---: |
| New York | 2,867 | 422 | 0 | 66.6 ms |
| Seoul | 2,788 | 254 | 0 | 50.0 ms |
| Tokyo | 2,881 | 0 | 0 | 9.3 ms |
| Zion | 2,876 | 420 | 0 | 33.3 ms |
| Yosemite | 2,881 | 0 | 0 | 9.4 ms |

The camera input, odometer and tick are sampled together. The same-tick count is sensitive to a browser's phase, timestamp rounding and other activity. A zero means the tested interval had no repeats. The script also compares distance increments with elapsed time times the mean of endpoint speeds. This is a consistency check in metres against the simulator, with no physical wheel sensor. [Details and latency](RENDERING.md#a-moving-bike-on-a-fast-screen).

### Performance on the development Mac

Apple M5 Max, Chrome, WebGL 2. [GPU timer queries](qa/horizon/gpu.json) use 72 samples per station, four short warm-up steps and fixed 1/60 s simulation. The table gives the **range of three medians** at High for each course and the worst 90th percentile among those stations. The complete report also has Eco, Standard and Native checks. When the timer extension is absent or disjoint, check `skipped` rather than treating an absent result as zero.

| Course | High at 1920 × 1080, GPU median | Highest station p90 | Separate browser callback p95 |
| --- | ---: | ---: | ---: |
| New York | 11.80–14.07 ms | 24.26 ms | 9.3 ms |
| Seoul | 12.24–15.91 ms | 18.29 ms | 9.2 ms |
| Tokyo | 12.65–13.54 ms | 25.43 ms | 9.3 ms |
| Zion | 11.15–13.22 ms | 14.83 ms | 9.3 ms |
| Yosemite | 11.71–12.08 ms | 14.51 ms | 9.3 ms |

[The callback run](qa/horizon/cadence.json) follows different, moving scenes with a 190 W simulation, fixed High, no UI or audio, and development-tab focus emulation. It samples ten seconds per course after discarding 1.5 seconds. A non-blocking WebGL fence records unretired work. We observed at most one outstanding fence before submitting each new one. The GPU timer loop submits a batch without display synchronisation. The two sets measure different work. Neither measures physical display scan-out or guarantees performance on other devices. A short period of expensive frames remains possible.

## Train or evaluate the networks

The optional `Pelagic-samples.zip` contains features, targets, manifests, checksums in the associated reports and licensing notes. Unzip the archive alongside the source folder. The reference run used Python 3.12 and NumPy 2.3.5. Training the archived rows on the same machine reproduced the generated shader files and all four reports. Cross-platform math libraries can differ in their last digits.

```sh
python3.12 -m venv .venv-atlas
.venv-atlas/bin/python -m pip install numpy==2.3.5
py=.venv-atlas/bin/python
samples=../Pelagic-samples/data
mkdir -p recordings/weights
w=recordings/weights
"$py" tools/train_light.py "$samples/light" --out "$w/light.js" --report "$w/light.json"
"$py" tools/train_light.py "$samples/light-extra" --out "$w/light.js" --evaluate --report "$w/extra.json"
"$py" tools/train_light.py "$samples/light-atlas" --out "$w/light.js" --evaluate --report "$w/atlas.json"
"$py" tools/train_surface.py "$samples/surface" --out "$w/surface.js" --report "$w/surface.json"
cmp src/relightWeights.js "$w/light.js"
cmp src/surfaceWeights.js "$w/surface.js"
```

To create a **new** dataset instead, start the development server above. Pick new output folders. Captures taken now include changes to vegetation and materials since the initial fit. Train and assess the new rows separately. Running `python3 tools/probe_models.py` on an intentional new set of coefficients rewrites the parity fixture in `tests/`. Check the diff before including it.

```sh
PELAGIC_SAMPLES=recordings/light node tools/light-samples.mjs --port 5173
PELAGIC_SAMPLES=recordings/light-extra PELAGIC_UNSEEN=1 node tools/light-samples.mjs --port 5173
PELAGIC_SAMPLES=recordings/light-atlas PELAGIC_ATLAS=1 node tools/light-samples.mjs --port 5173
PELAGIC_SAMPLES=recordings/surface node tools/surface-samples.mjs --port 5173
```

## Check the final composite

The optional [LDR-FLIP](https://github.com/NVlabs/flip) evaluation runs outside the game. With the development server running, capture into two new directories. Use the Python environment above. These 36 triplets include 108 lossless 1920 × 1080 frames. The tools record SHA-256 hashes and pose metadata. Keep the reserved set separate from tuning. See [the exclusions and averaging rules](RENDERING.md#after-tone-mapping).

```sh
"$py" -m pip install flip-evaluator==1.7
PELAGIC_SAMPLES=recordings/flip-view npm run samples:flip -- --port 5173
PELAGIC_HOLDOUT=1 PELAGIC_SAMPLES=recordings/flip-test npm run samples:flip -- --port 5173
for name in view test; do
  for ppd in 67 38; do
    "$py" tools/compare_flip.py "recordings/flip-$name" --ppd "$ppd" > "recordings/flip-$name-$ppd.json" || exit 1
  done
done
```

To publish a new measurement, review the four reports before replacing their counterparts in `docs/qa/horizon/`. Then run `node tools/notebook/crop-detail.mjs recordings/flip-test`. The tool requires the corresponding report hashes, checks 54 crops and rebuilds the locator images. The notebook checks both reports and the sample hashes. Other drivers can change pixels, including the selected crop. The supplied images work with the original reports.

## Rebuild the two-minute film and bilingual field notes

The cut uses [the same 25 shots](../src/atlas/films.js) as the five live previews. The raw capture advances one frame at a time, with stereo sound synthesised by the game. Install FFmpeg and ffprobe with H.264, AAC and MJPEG support and reserve several gigabytes. Run with the development server and choose a fresh capture directory.

```sh
node tools/replay.mjs --port 5173 --shot atlas --width 3840 --fps 60 --audio --out recordings/raw
node tools/journal/cut.mjs recordings/raw/pelagic.mp4 recordings/final 4K60 --atlas
node tools/journal/cut.mjs recordings/raw/pelagic.mp4 recordings/final 1080p60 --atlas
npm run notes:horizon -- --out recordings/final/Horizon.html
cp public/atlas/seoul.json public/atlas/seoul-bank.bin recordings/final/
cp releases/Pelagic.html releases/Pelagic-source.zip releases/Pelagic-skills.zip recordings/final/
node tools/notebook/serve-horizon.mjs --dir recordings/final --port 4941
```

The copy step assumes you have also run the local release command. Put the optional `Pelagic-samples.zip` there for the sample download. Open [the field notes](http://127.0.0.1:4941/) or [the Korean edition](http://127.0.0.1:4941/?lang=ko). The standalone HTML embeds the maps, profiles, film thumbnails, 15 matched comparison pairs, 18 three-way detail views and the research index. Keep the video files and player beside it for playback and game links. The comparison manifest is [plates.json](../tools/notebook/plates.json). Each pair is a 1920 × 1080 in-engine JPEG after the first frame and 25 simulation steps at 1/60 s. For the left side we used the first Horizon preview for five pairs, an early development build for six and release 1.0 for four. These pairs include scene changes and should not be used to isolate the effect of a single pass.

Run `npm run audit:notes -- --port 4941` in a second terminal. [The checks](qa/horizon/notebook.json) include 320–1536 px layouts in English and Korean, 50 launch URLs, 25 thumbnails, every comparison pair, both PPD settings, all 54 sample windows and source filters. A muted playback check seeks from the Seoul fountain to Bridalveil Creek and compares the active title with the selected scene. The check also starts each scene from its poster in both languages and verifies that only its own subtitle appears. The player seeks 5 ms inside the first 60 fps frame of a nonzero chapter to keep the previous cue from appearing alongside the new one at a shared boundary in Chrome. The CC button uses the 25 chapters to generate a track per language. Matching VTT files accompany the downloads.

The cut verifies 7,200 frames, 120 seconds, 60 Hz, 25 chapters and a stereo track. Both encodes measured −19.6 LUFS integrated and −4.7 dB peak. The 1080p distribution cut was decoded end-to-end and checked for black intervals of at least 0.1 s at 90% coverage and pauses of 0.2 s at −48 dB. Review the start, midpoint and end of every shot as well. A threshold test alone will not catch a bad cut.

```sh
ffprobe -v error -show_streams -show_chapters -of json recordings/final/Pelagic-Horizon-4K60.mp4
ffmpeg -nostats -i recordings/final/Pelagic-Horizon-1080p60.mp4 -an \
  -vf 'blackdetect=d=0.1:pic_th=0.9,freezedetect=n=-48dB:d=0.2' -f null -
ffmpeg -nostats -i recordings/final/Pelagic-Horizon-1080p60.mp4 -vn -af ebur128=peak=true -f null -
```

Keep the [data notices](../public/credits.html#atlas), the two Seoul derivative files and their ODbL terms when sharing the film or notes. The game, skill pack and data carry different notices.
