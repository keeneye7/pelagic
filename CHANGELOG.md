# Pelagic release notes

[Play](https://keeneye7.github.io/pelagic/) · [Compare the two builds](https://keeneye7.github.io/) · [한국어 제작 노트](https://keeneye7.github.io/?lang=ko)

## 1.0.0 · 2026-12-27

The first public release. Pelagic runs entirely in the browser and includes an offline build. The focus of this update is how a ride feels in motion.

### From 0.9 to 1.0

- **Alpine road** — The chest camera looks through bends and settles as the rider brakes. A wider mountain shell, new ground imagery and directional lighting extend the view past the first ridge. The gallery casts shade across the road, rider and bike. The lead rider takes a line through a bend and unweights the inside pedal.
- **Snow** — Verbier and the freeride park use more detailed ridge lighting, trees, ski tracks, snow cover and spray. Follow the other rider through the firs or switch to clear weather.
- **Coast** — Elevation from Kauaʻi and vegetation estimates from several Sentinel-2 observations shape a fictional volcanic island. New plants and rock surfaces sit along the winding road. Canopies are tested against the road at bends and tile boundaries.
- **Surf** — The breaking lip thins into sheets and spray. The rails, foam, wake and impact splash respond to the moving surface. Hold the camera and station still to see the barrel open and close.
- **Flight** — As the frame unfolds, the cinematic camera falls back to keep the wing tips visible. The higher sky, cool cloud shadows and warm lit edges use separate lighting. Passing through a bank changes the light reaching the rider.
- **Equipment** — Fabric, gloves, bars and articulated brake levers share the rider's grip positions. The fingers follow brake travel.
- **First launch** — English is the default across the game, player guides, README and credits. The home screen has a Korean switch. The release includes a standalone HTML file, a local player, the source and a pack of five reusable skills.

### What stays local

The adaptive pace partner learns within a ride. Settings and one optional saved start live in browser storage. Workout samples stay in memory until CSV export or page close. The 19-scene preview is rendered live. The game has no account system.

### Known limits

The coast and snow lines are adaptations of measured terrain. The road and snow sections recur as the tour loops. WebGL 2 performance varies by GPU and resolution. Bluetooth support depends on the browser, trainer and firmware. Power and resistance paths have been exercised with virtual devices only. Test in read-only mode before enabling terrain feedback. See [the player guide](PLAY.md).

## 0.9.0 · comparison build

[Source snapshot](https://github.com/keeneye7/pelagic/tree/v0.9.0). The previous local build introduced the connected tour, power input, optional FTMS simulation, cloud-light approximation, saved starts and a live preview. Its verification measurements are archived separately so they cannot be mistaken for new release results.
