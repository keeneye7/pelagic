# Pelagic · Rider Studio

**1.1.0-preview.3 · Source preview** · [한국어](README.ko.md) · [Player guide](PLAY.md) · [iPhone & iPad · Metal and trainer setup](apple/README.md) · [Rider notes](docs/RIDER-STUDIO.md) · [Model pipeline](tools/rider/README.md)

Build a rider, save the instant a pedal turns or a squat begins, then take the same cyclist from Tokyo to the open ocean. All five starter cards, 16 routes and the portrait renders run on your device. English is the default. Choose **한국어** on the first screen for Korean.

[![Yuna in the library with her hair, kit, shoes, pose and bike](docs/qa/riders/wardrobe-en.png)](PLAY.md)

[Compare the two hairstyles](docs/qa/riders/yuna.jpg) · [Rider files and provenance](tools/rider/README.md)

### Run Rider Studio

- **iPhone and iPad** · Follow the [Xcode guide](apple/README.md) for build 5. The app includes the 16 routes, a native Bluetooth trainer connection and optional MetalFX on compatible hardware. A fresh install starts with Yuna.
- **Source** · Use Node.js 22.12 or later. Run `npm ci && npm run build && npm start`, then [open the rider library](http://127.0.0.1:4952/?route=tokyo&studio=library&model=female&outfit=tank).
- **Ride with Yuna** · With the local player running, open [Waves](http://127.0.0.1:4952/?route=tokyo&demo=yuna) or [Sport tie](http://127.0.0.1:4952/?route=tokyo&demo=yuna&hair=cascade). Both start in Tokyo in Rider front view. Press `C` for [Close follow](http://127.0.0.1:4952/?route=tokyo&demo=yuna&view=follow), then again for Chase. Yuna starts in V-Core + Contour. Also try the [Hardtop in the studio](http://127.0.0.1:4952/?route=tokyo&studio=fit&model=female&outfit=hardtop).
- **Under helmet** · [Preview a sport ponytail](http://127.0.0.1:4952/?route=tokyo&studio=ride&model=female&outfit=contour&helmet=tie) while keeping long waves for portraits. Pick **Same**, **Ponytail**, **Braid** or **Low bun** in **Rider**. Short cuts stay as styled.
- **Mix a look** · Pick Iris and try just her **Hair** and **Kit** on Mina. Select **Pose** to borrow her warm-up. **Keep card** saves a local snapshot. **Save** sets the rider for the road.
- **Move a card** · In **Character sheet**, export a PNG or ZIP. **Open settings** accepts a Pelagic ZIP or `pelagic.json` directly. Use a separate folder if you unpack a collection.

This checkout contains Rider Studio. The hosted game and downloads linked below still run Horizon preview 2. To try Yuna, run the local build or install the Apple app from source.

## Hosted game and earlier editions

**[Play Horizon](https://keeneye7.github.io/pelagic/)** · [Production notes](https://keeneye7.github.io/) · [Download v1.1.0-preview.2](https://github.com/keeneye7/pelagic/releases/tag/v1.1.0-preview.2) · [한국어](README.ko.md)

Ride alongside the subway on Manhattan Bridge, follow the lights beneath Banpo Bridge or catch the last of the cherry blossom on the Sumida. Then trade the city for Zion’s sandstone walls and the granite cliffs of Yosemite.

[![In-game views from Seoul, Tokyo, New York, Zion and Yosemite](docs/horizon.jpg)](https://keeneye7.github.io/#rides)

Pelagic is a free, open-source, single-player cycling game for WebGL 2. All 16 routes run in the browser. Use a keyboard, touch controls, a Bluetooth power meter or a compatible smart trainer. The ride, the adaptive lead rider and the sound run on your device. No account required.

[Two-minute film and 25 starting points](https://keeneye7.github.io/?route=nyc&scene=1#rides) · [4K60](https://github.com/keeneye7/pelagic/releases/download/v1.1.0-preview.2/Pelagic-Horizon-4K60.mp4) · [1080p60](https://github.com/keeneye7/pelagic/releases/download/v1.1.0-preview.2/Pelagic-Horizon-1080p60.mp4) · [Compare 15 views](https://keeneye7.github.io/#compare) · [51 studies](https://keeneye7.github.io/#reading)

## Horizon · 1.1.0-preview.2

Open [Tokyo at sunset](https://keeneye7.github.io/pelagic/?route=tokyo&scene=5) and select **Try without a trainer**. To pick another start, choose **Explore 5 new routes** on the home screen, open a course and select **24 sec preview**. Pick a moment with **Set start point**. Skip the preview to ride from the beginning.

| Ride | Centerline | Scene |
| --- | ---: | --- |
| [New York](https://keeneye7.github.io/pelagic/?route=nyc) | 5.98 km | Brooklyn piers, DUMBO warehouses, subway and Manhattan Bridge |
| [Seoul](https://keeneye7.github.io/pelagic/?route=seoul) | 8.68 km | Jamsu Bridge, the Banpo fountain, Ichon and Yeouido |
| [Tokyo](https://keeneye7.github.io/pelagic/?route=tokyo) | 4.44 km | Asakusa, the Tobu railway and Sumida Park in spring |
| [Zion](https://keeneye7.github.io/pelagic/?route=zion) | 9.89 km | Virgin River and the red sandstone corridor |
| [Yosemite](https://keeneye7.github.io/pelagic/?route=yosemite) | 20.34 km | Bridalveil Creek, granite cliffs, the Merced and a continuous loop |

Add `&scene=1` through `&scene=5` to choose a spot from that course's 24-second preview. For example, `?route=seoul&scene=2` opens the Moonlight Rainbow Fountain. Select **Try without a trainer** to ride. Speed, elapsed time and distance start at zero.

Use `C` for views, `V` for light and mist, `N` for the next section, `H` for a clean view and hold `Space` to brake. The five courses are separate choices. Switch between them when paused to keep a single workout. The first four restart with a brief transition. The other eleven choices and their original two-minute preview are still here.

**Indoor use only.** These are simulations. Grades, buildings, seasons, deck heights and access differ from reality. Parts of the Sumida terrace are pedestrian only. See the [data guide](tools/atlas/README.md) and [credits](public/credits.html#atlas).

Two small neural networks run in WebGL 2 on supported High and Native settings. They estimate indirect light and combine measured detail from the current and previous frame. We trained both networks on Pelagic's own render passes. The game uses no NVIDIA DLSS model or driver. Read the [rendering notes and measurements](docs/RENDERING.md), [reference log](docs/HORIZON.md) and [validation guide](docs/VERIFY-HORIZON.md).

## Your first minute

1. Choose **Try without a trainer**. Auto steer is on. Adjust the simulated 156 W with `↑` and `↓`. Press `0` to coast and again to pedal.
2. In **Grand tour**, press `N` once for surf, twice for flight or three times for the snow. Skipped distance stays out of your ride log.
3. Press `C` to move between chase, handlebar, cinematic, rider front and close follow views. Try the cinematic camera inside the wave. Press `V` for a change of weather or season and `H` to hide the gauges.
4. Pause with `P`. **Save spot** keeps one place in this browser. **Switch course and keep log** changes the route mid-ride. Finish the ride to export your CSV before closing the tab.

On the original courses, **2 min preview** runs through 19 live scenes. Use `←` and `→` to browse. **Set start point** or `Enter` puts you there for a new ride. The preview does not control a trainer.

English is the default. Select **한국어** in the top left or [start in Korean](https://keeneye7.github.io/pelagic/?lang=ko). See the [player guide](PLAY.md) for touch controls, offline play and equipment setup.

## The original eleven routes

[![Surf, clouds and two Alpine descents](docs/preview.jpg)](https://keeneye7.github.io/pelagic/?route=tour)

The Grand tour connects seven legs into a loop of about 88 km. Keep pedalling for another lap. The original 1.0 film has 19 scenes, including [the hairpin](https://keeneye7.github.io/pelagic-1.0.html#film-3), [the wave](https://keeneye7.github.io/pelagic-1.0.html#film-15) and [flight through the clouds](https://keeneye7.github.io/pelagic-1.0.html#film-17). Both films use frame-by-frame engine capture. Live frame rates depend on your device.

[Play 1.0](https://keeneye7.github.io/pelagic/v1/) · [Making of 0.9 → 1.0](https://keeneye7.github.io/pelagic-1.0.html) · [1.0 downloads](https://github.com/keeneye7/pelagic/releases/tag/v1.0.0) · [Astra Games](https://astra-games.ycombinator.com/g/pelagic-25a)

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

Open [the local player](http://127.0.0.1:4952/). Use `npm run play` to open a browser automatically, or `npm run dev` for the development server.

### [Horizon downloads](https://github.com/keeneye7/pelagic/releases/tag/v1.1.0-preview.2)

| File | Use |
| --- | --- |
| `Pelagic.html` | Open the single file in desktop Chrome for an offline ride. Use the served player for Bluetooth. |
| `Pelagic-play.zip` | Unzip and open `Play Pelagic.command` on macOS or `Play Pelagic.cmd` on Windows. Requires Node.js. No package installation. |
| `Pelagic-source.zip` | Unzip and run the npm commands above, starting with `npm ci`. |
| `Pelagic-skills.zip` | [Five reusable workflows](skills/README.md) for researching, building and testing rides. |
| `Horizon-offline.zip` | Unzip for the bilingual field notes, web film, mapped starts and offline game together. |
| `Pelagic-samples.zip` | Optional render samples for training the two networks. |
| `SHA256SUMS.txt` | SHA-256 hashes for the attached files. |

## Connect a power meter or trainer

Use [Web Bluetooth in desktop Chrome](https://developer.chrome.com/docs/capabilities/bluetooth) over HTTPS or localhost. Wake your device, choose **Connect trainer** and check the watt reading. Pelagic reads Cycling Power or FTMS Indoor Bike Data from one device. Support varies by model and firmware, including on the [KICKR CORE](https://support.wahoofitness.com/hc/en-us/articles/360000217839-KICKR-CORE-Firmware-Release-Notes). ANT+ is outside this build.

**Read only is the default. We tested simulated peripherals. A physical KICKR and actual resistance have yet to be verified.**

**Terrain resistance** requires FTMS indoor bike simulation and an acknowledged control point. Start with a low grade scale. Ordinary terrain updates are at least one second apart, limited to 0.34 percentage points per update and bounded between −1.5% and +3.0%. These are software limits. Gearing, firmware and accessories affect the result. A linked [KICKR CLIMB](https://support.wahoofitness.com/hc/en-us/articles/360000150379-KICKR-CLIMB-Grade-Simulator-Information-and-Setup) may move.

Press `R` to request release before quitting. Pausing or finishing also requests flat terrain and a reset when in control. This may reset the trainer timer. A disconnected device or closing tab can interrupt the request. Check the trainer directly if reset is unconfirmed.

## Inside the game

- [Ride physics](src/ride.js) runs at 120 Hz independently of rendering. [The pace partner](src/pacing.js) learns from your recent power to estimate the next second. It has no access to trainer control.
- [Wave geometry](src/breaker.js) depends on space and time. Board contact, spray and wake follow the moving surface. [Volumetric clouds](src/atmosphere.js) use a [learned approximation of indirect light](docs/cloud-light.md).
- Three.js and GLSL draw the world. Offline tools prepare [Alpine terrain](docs/TERRAIN.md), [Pacific ridges](docs/PACIFIC.md), vegetation and atmospheric data. See the [0.9 to 1.0 changes](CHANGELOG.md).
- Web Audio synthesises the ride. Settings, saved rider cards and one optional starting point stay in local storage. The workout stays in memory until you export it. The game sends no sensor data to a server.

## Test and remix

Run `npm run verify` for unit tests, a virtual trainer, route checks and a production build. Run `npm run portable` to generate `releases/Pelagic.html`. From a clean Git checkout with `zip` installed, `npm run release` assembles the four download files and checksums.

[Verification](docs/VERIFY.md) · [Research log](docs/RESEARCH.en.md) · [Reference data](docs/sources.csv) · [Workflow guide](skills/README.md) · [Contributing](CONTRIBUTING.md)

## Credits and licence

The prepared rider data includes derivatives of [GNM v4](public/licenses/gnm.txt) and cloth displacements computed with [NeDO](public/licenses/nedo.txt). The local ZIP tooling uses [fflate](public/licenses/fflate.txt). See the [asset notes](tools/rider/README.md) for inputs, changes and reproduction.

Original code, shaders, procedural models, tools and workflows are [MIT licensed](LICENSE). Source data, surface scans, fonts and libraries retain their own terms. **Derived from © swisstopo.** USGS 3DEP. Contains modified Copernicus Sentinel data 2021, 2023, 2025. The new scenery also credits © OpenStreetMap contributors via Overture Maps Foundation (ODbL 1.0), NYC Open Data, Japan MLIT Project PLATEAU and the respective local public bodies (CC BY 4.0), USDA FSA, NPS and modified Utah SGID roads © UGRC (CC BY 4.0). See the [full credits](public/credits.html) and [licence files](public/licenses). Reference videos are not distributed with the game.
