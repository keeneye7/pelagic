# Verification · Pelagic 1.0

[Player guide](../PLAY.md) · [Production notes](https://keeneye7.github.io/) · [0.9 verification archive in Korean](VERIFY-0.9.ko.md)

## Reproduce the checks

Use Node.js 22.12 or later. A clean checkout contains the prepared scene data.

```sh
npm ci
npm run verify
npm run audit:verge -- voyage 42000
npm run audit:verge -- coast 42000
npm run audit:verge -- trail 42000
```

The verification script runs unit tests, exercises a virtual trainer through the real adapter, samples routes and creates the production build. The separate verge scans transform actual vegetation vertices and test them against the road corridor. A clear sample set cannot guarantee that every possible view is clear.

For optional browser checks, start `npm run dev` and pass the actual loopback port. These tools use the Nabitab CLI in isolated tabs. Use a fresh output path and keep the measurement tab visible when timing frames.

```sh
node tools/audit-preview.mjs --port 5173 > preview.json
node tools/audit-surf.mjs --port 5173 > surf.json
node tools/audit-origins.mjs --port 5173 > origins.json
node tools/audit-session.mjs --port 5173 > session.json
node skills/ride-studio/scripts/audit-continuity.mjs --origins origins.json --session session.json
RIDE_FRAMES=180 RIDE_WIDTH=1920 RIDE_LEVEL=3 node tools/audit-motion.mjs --port 5173 > motion.json
```

The preview audit starts new rides from the 19 scenes. The origin and session checks cover rebasing and lap transitions by sampling. The timing tool uses a fixed simulation step and reports actual frame intervals separately from GPU queries. Do not infer real-time performance from a rendered movie.

## What we measured in 1.0

- The [scene check](qa/v1/preview.json) started a fresh ride from each of the 19 preview shots. The [continuity check](qa/v1/continuity.json) found no warnings across [118 shifts of the world origin](qa/v1/origins.json). A separate [accelerated session](qa/v1/session.json) covered 265,149 metres over three laps at a simulated 156 W. We sampled a 704 × 396 view at quality level 1 every three simulated seconds for 15,999 seconds. This check looks for discontinuities and growth in renderer resources.
- The [surf test](qa/v1/surf.json) sampled 72 frames at each of four quality levels through the breaking wave. Over a separate nine-second fixed view the rider stayed at the same station and median frame-to-frame luma difference was 8.92. The [upper section of the wave](qa/v1/wave-area.json) kept moving in the 540-frame crop test. The GPU section of the surf test ran under concurrent load.
- Three independent 42 km scans found no sampled vegetation entering the riding corridor on [the voyage](qa/v1/verge-voyage.json), [the coast](qa/v1/verge-coast.json) and [the trail](qa/v1/verge-trail.json).
- [Frame timings](qa/v1/motion.json) cover 15 views at 1920 × 1080, level 3, with 180 measured frames per view on one Apple M5 Max system. Median GPU time ranged from 2.294 to 6.406 ms per view. The 95th percentile of browser frame intervals ranged from 8.4 to 16.7 ms. One interval exceeded 25 ms. None exceeded 50 ms. These samples exclude loading and use the development harness. Browser, hardware and thermal conditions affect the results.
- We [decoded all 7,200 frames](qa/v1/tour-4K60.json) of the [two-minute film](https://keeneye7.github.io/#film). The check flagged no extended still runs or nearly black or white frames. This checks timing and missing frames. Review the actual images for visual flaws.

## Motion capture

Install FFmpeg, FFprobe and Python 3. Use the same Vite server as above. The development harness advances the game frame by frame. It never invokes Bluetooth pairing.

```sh
node tools/replay.mjs --port 5173 --width 1920 --fps 60 --shot tour --audio --out recordings/tour
node tools/replay.mjs --port 5173 --width 1920 --fps 60 --shot compare --audio --out recordings/wave
node tools/replay.mjs --port 5173 --width 1920 --fps 60 --shot one-pass --audio --out recordings/road
python3 skills/webgl-motion-review/scripts/inspect_video.py recordings/wave/pelagic.mp4 --out recordings/check-wave --focus auto
```

The wave test holds the rider and camera still for nine seconds, then rides through the barrel. Inspect the lip and opening as well as the entire frame. Use the same source revision, camera, station, weather, clock, power and resolution in comparisons. A difference in camera tuning or physics can change the framing or final position.

### Reproduce the release film and the corner study

The release film uses a native 3840 × 2160 capture with synchronised ride audio. Start all three cuts from that same raw capture. The distribution script adds the 19 chapters, checks frame and audio counts, and adjusts the level for this recording. The web cut also creates English and Korean scene labels. Other recordings may need different gain.

```sh
node tools/replay.mjs --port 5173 --width 3840 --fps 60 --shot tour --audio --out recordings/full
node tools/journal/cut.mjs recordings/full/pelagic.mp4 recordings/films 4K60
node tools/journal/cut.mjs recordings/full/pelagic.mp4 recordings/films 1080p60
node tools/journal/cut.mjs recordings/full/pelagic.mp4 recordings/films web
```

For the [corner comparison](https://keeneye7.github.io/#test), run `npm ci` in separate checkouts of `v0.9.0` and `v1.0.0`. From the latter run `node tools/journal/corner.mjs ../path-to-0.9-checkout > runs.json`. Both rides start at metre 673 on Grand St Bernard, at 67 km/h without drafting. The script records 0 W, 160 W and 300 W separately. Six seconds into the 160 W run, speed was 28.14 km/h in 0.9 and 37.15 km/h in 1.0. These are simulated values.

## Physical hardware still to verify

Only simulated Bluetooth equipment was tested. The virtual adapter can check packets, stale signals, denial, losses, timeouts and release requests. It cannot demonstrate mechanical resistance or successful recovery on a real trainer.

Start with read-only power on a supported desktop browser. Check zero watts, a fresh reading, optional cadence and reconnect. For FTMS simulation, record equipment model and firmware, grade scale, the requested grade, any accessory motion and the actual response. The display shows game grade separately. Verify release with `R` and check the equipment directly on an unconfirmed reset. See [trainer details and limits](../README.md#connect-a-power-meter-or-trainer).

## Packaging

Run `npm run release` on a clean Git checkout. Verify `SHA256SUMS.txt` with `shasum -a 256 -c SHA256SUMS.txt` from the release directory. Test a fresh unpacked player and a fresh source install. Check that the portable HTML renders without network access, both languages are selectable and the credits are available.

The [0.9 archive](VERIFY-0.9.ko.md) documents the previous measurements and the original offline notebook workflow. Keep the release identifier alongside any new measurements.
