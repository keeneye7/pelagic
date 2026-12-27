# Pelagic

**[Play in your browser](https://keeneye7.github.io/pelagic/)** · [Making of 0.9 → 1.0](https://keeneye7.github.io/) · [Downloads](https://github.com/keeneye7/pelagic/releases/tag/v1.0.0) · [한국어](README.ko.md)

Take a bike down a Swiss mountain pass, lean into a breaking wave and unfold a pair of wings. Pelagic is a single-player cycling game with an adaptive riding partner. The Grand tour connects seven legs in a roughly 88 km loop. Keep pedalling and another lap begins.

[![Four frames from Pelagic, showing a surf bike inside a wave, a glider in the clouds, the Grand St Bernard road and snow near Verbier](docs/preview.jpg)](https://keeneye7.github.io/pelagic/)

Play for free in a WebGL 2 browser. A keyboard or the on-screen controls are enough. You can also connect a Bluetooth power meter or compatible smart trainer. The game draws each frame on your device. No account, video stream or remote AI service is required.

[Watch the two-minute ride](https://keeneye7.github.io/#film) · [4K60](https://github.com/keeneye7/pelagic/releases/download/v1.0.0/Pelagic-1.0-4K60.mp4) · [1080p60](https://github.com/keeneye7/pelagic/releases/download/v1.0.0/Pelagic-1.0-1080p60.mp4) · [Astra Games](https://astra-games.ycombinator.com/g/pelagic-25a)

The film uses the game engine, with 19 scenes and original ride sounds. Jump to the [hairpin](https://keeneye7.github.io/#film-3), the [inside of the wave](https://keeneye7.github.io/#film-15) or the [flight through the clouds](https://keeneye7.github.io/#film-17). The capture advances one frame at a time. Live frame rates depend on your device.

## Your first minute

1. Choose **Try without a trainer**. Auto steer is on. Adjust the simulated 156 W with `↑` and `↓`. Press `0` to coast and again to pedal.
2. In **Grand tour**, press `N` once for surf, twice for flight or three times for the snow. Skipped distance stays out of your ride log.
3. Press `C` to move between chase, handlebar and cinematic views. Try the cinematic camera inside the wave. Press `V` for a change of weather or season and `H` to hide the gauges.
4. Pause with `P`. **Save spot** keeps one place in this browser. **Switch course and keep log** changes the route mid-ride. Finish the ride to export your CSV before closing the tab.

For a shorter visit, **2 min preview** runs through 19 live scenes. Use `←` and `→` to browse. **Set start point** or `Enter` puts you there for a new ride. The preview does not control a trainer.

English is the default. Select **한국어** in the top left or [start in Korean](https://keeneye7.github.io/pelagic/?lang=ko). See the [player guide](PLAY.md) for touch controls, offline play and equipment setup.

## Pick a route

| Start a ride | What to look for |
| --- | --- |
| [Grand tour](https://keeneye7.github.io/pelagic/?route=tour) | Cross the island, sea, sky and Alps in a single workout. |
| [Endless voyage](https://keeneye7.github.io/pelagic/?route=voyage) | Watch wheels give way to a board, then wings, then wheels again. |
| [Sunlit coast](https://keeneye7.github.io/pelagic/?route=coast) · [Hanging gardens](https://keeneye7.github.io/pelagic/?route=trail) | Ride past villages and bridges or jump from a dirt ridge. |
| [Glass breaker](https://keeneye7.github.io/pelagic/?route=surf) · [Sea of clouds](https://keeneye7.github.io/pelagic/?route=sky) | Use power to climb the wave face or glide between cloud banks. |
| [Grand St Bernard](https://keeneye7.github.io/pelagic/?route=bernard) · [Alpine winter](https://keeneye7.github.io/pelagic/?route=winter) | Brake before a hairpin and follow the galleries along a 15.9 km descent. |
| [Mountain freeride](https://keeneye7.github.io/pelagic/?route=freeride) · [Glacier park](https://keeneye7.github.io/pelagic/?route=snowpark) | Carry speed through banks and over jumps on a 7.2 km course. |
| [Verbier powder](https://keeneye7.github.io/pelagic/?route=powder) · [From the summit](https://keeneye7.github.io/pelagic/?route=powder&start=summit) | Three imagined lines over real relief span 9.84 km. The default start is near the firs. |

The road and snow lines repeat. The sea evolves with time, and the coastal terrain varies from lap to lap. Some changes of region use short transitions. Game routes, grades and speeds are for play.

## Run it locally

Use **Node.js 22.12 or newer** and npm. The checkout includes the prepared data, so you can run the game without a C++ toolchain or model training.

```sh
git clone https://github.com/keeneye7/pelagic.git
cd pelagic
npm ci
npm run build
npm start
```

Open [the local player](http://127.0.0.1:4865/). Use `npm run play` to open a browser automatically, or `npm run dev` for the development server. To host the game, publish the contents of `dist/` under HTTPS. The build uses relative asset paths.

### [Version 1.0.0 downloads](https://github.com/keeneye7/pelagic/releases/tag/v1.0.0)

| File | Use |
| --- | --- |
| `Pelagic.html` | Open the single file in desktop Chrome for an offline ride. Use the served player for Bluetooth. |
| `Pelagic-play.zip` | Unzip and open `Play Pelagic.command` on macOS or `Play Pelagic.cmd` on Windows. Requires Node.js. No package installation. |
| `Pelagic-source.zip` | Unzip and run the npm commands above, starting with `npm ci`. |
| `Pelagic-skills.zip` | [Five reusable workflows](skills/README.md) for researching, building and testing rides. |
| `SHA256SUMS.txt` | Checksums for the four files above. |

## Connect a power meter or trainer

Use [Web Bluetooth in desktop Chrome](https://developer.chrome.com/docs/capabilities/bluetooth) over HTTPS or localhost. Wake your device, choose **Connect trainer** and check the watt reading. Pelagic reads Cycling Power or FTMS Indoor Bike Data from one device. Support varies by model and firmware, including on the [KICKR CORE](https://support.wahoofitness.com/hc/en-us/articles/360000217839-KICKR-CORE-Firmware-Release-Notes). ANT+ is outside this build.

**Read only is the default. We tested simulated peripherals. A physical KICKR and actual resistance have yet to be verified.**

**Terrain resistance** requires FTMS indoor bike simulation and an acknowledged control point. Start with a low grade scale. Ordinary terrain updates are at least one second apart, limited to 0.34 percentage points per update and bounded between −1.5% and +3.0%. These are software limits. Gearing, firmware and accessories affect the result. A linked [KICKR CLIMB](https://support.wahoofitness.com/hc/en-us/articles/360000150379-KICKR-CLIMB-Grade-Simulator-Information-and-Setup) may move.

Press `R` to request release before quitting. Pausing or finishing also requests flat terrain and a reset when in control. This may reset the trainer timer. A disconnected device or closing tab can interrupt the request. Check the trainer directly if reset is unconfirmed.

## Inside the game

- [Ride physics](src/ride.js) runs at 120 Hz independently of rendering. [The pace partner](src/pacing.js) learns from your recent power to estimate the next second. It has no access to trainer control.
- [Wave geometry](src/breaker.js) depends on space and time. Board contact, spray and wake follow the moving surface. [Volumetric clouds](src/atmosphere.js) use a [learned approximation of indirect light](docs/cloud-light.md).
- Three.js and GLSL draw the world. Offline tools prepare [Alpine terrain](docs/TERRAIN.md), [Pacific ridges](docs/PACIFIC.md), vegetation and atmospheric data. See the [0.9 to 1.0 changes](CHANGELOG.md).
- Web Audio synthesises the ride. Settings and one optional starting point stay in local storage. The workout stays in memory until you export it. The game sends no sensor data to a server.

## Test and remix

Run `npm run verify` for unit tests, a virtual trainer, route checks and a production build. Run `npm run portable` to generate `releases/Pelagic.html`. From a clean Git checkout with `zip` installed, `npm run release` assembles the four download files and checksums.

[Verification](docs/VERIFY.md) · [Research log](docs/RESEARCH.en.md) · [Reference data](docs/sources.csv) · [Workflow guide](skills/README.md) · [Contributing](CONTRIBUTING.md)

## Credits and licence

Original code, shaders, procedural models, tools and workflows are [MIT licensed](LICENSE). Source data, surface scans, fonts and libraries retain their own terms. **Derived from © swisstopo.** USGS 3DEP. Contains modified Copernicus Sentinel data 2021, 2023, 2025. See the [full credits](https://keeneye7.github.io/pelagic/credits.html) and [licence files](public/licenses). Reference videos are not distributed with the game.
