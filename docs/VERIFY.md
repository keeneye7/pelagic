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

## Motion capture

Install FFmpeg, FFprobe and Python 3. Use the same Vite server as above. The development harness advances the game frame by frame. It never invokes Bluetooth pairing.

```sh
node tools/replay.mjs --port 5173 --width 1920 --fps 60 --shot tour --audio --out recordings/tour
node tools/replay.mjs --port 5173 --width 1920 --fps 60 --shot compare --audio --out recordings/wave
node tools/replay.mjs --port 5173 --width 1920 --fps 60 --shot one-pass --audio --out recordings/road
python3 skills/webgl-motion-review/scripts/inspect_video.py recordings/wave/pelagic.mp4 --out recordings/check-wave --focus auto
```

The wave test holds the rider and camera still for nine seconds, then rides through the barrel. Inspect the lip and opening as well as the entire frame. Use the same source revision, camera, station, weather, clock, power and resolution in comparisons. A difference in camera tuning or physics can change the framing or final position.

## Physical hardware still to verify

Only simulated Bluetooth equipment was tested. The virtual adapter can check packets, stale signals, denial, losses, timeouts and release requests. It cannot demonstrate mechanical resistance or successful recovery on a real trainer.

Start with read-only power on a supported desktop browser. Check zero watts, a fresh reading, optional cadence and reconnect. For FTMS simulation, record equipment model and firmware, grade scale, the requested grade, any accessory motion and the actual response. The display shows game grade separately. Verify release with `R` and check the equipment directly on an unconfirmed reset. See [trainer details and limits](../README.md#connect-a-power-meter-or-trainer).

## Packaging

Run `npm run release` on a clean Git checkout. Verify `SHA256SUMS.txt` with `shasum -a 256 -c SHA256SUMS.txt` from the release directory. Test a fresh unpacked player and a fresh source install. Check that the portable HTML renders without network access, both languages are selectable and the credits are available.

The [0.9 archive](VERIFY-0.9.ko.md) documents the previous measurements and the original offline notebook workflow. Keep the release identifier alongside any new measurements.
