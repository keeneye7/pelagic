# Pelagic

[한국어](README.ko.md) · [Player guide](PLAY.md) · [Release notes](CHANGELOG.md) · [☕ Buy me a coffee](https://buymeacoffee.com/pelagic)

**[Play Pelagic](https://pelagic-ride.vercel.app/) · [Cross Korea](https://pelagic-ride.vercel.app/?korea=cross&lang=en) · [Ride the Ihwaryeong descent](https://pelagic-ride.vercel.app/?lang=en&korea=kr-cross-14&m=1405&camera=chase&person=yuna&bike=road)**

Ride from Incheon to Busan in 27 stages, take the waterfront past Seongsu Bridge or follow Yuna through the woods. Pelagic is an open-source indoor cycling game. It includes 18 Korean courses with 87 stages alongside the original Tokyo, alpine, surf and cloud rides. Use a supported Bluetooth power meter, a smart trainer or the keyboard.

[![Yuna on the descent through the hills of Mungyeong](docs/korea/wayside/ihwa-after.webp)](https://pelagic-ride.vercel.app/?lang=en&korea=kr-cross-14&m=1405&camera=chase&person=yuna&bike=road)

## Ride across Korea

Choose a stage, adjust the camera, then start the ride. Select a club member or one of the featured riders. Save a bookmark before you stop. Stay in the same browser and on the same site to restore it. You can cross stage boundaries without resetting your distance, elapsed time or work.

- **Mountain pass** · Open [the same bend with the previous scenery](https://pelagic-ride.vercel.app/?lang=en&korea=kr-cross-14&m=1405&camera=chase&person=yuna&bike=road&scenery=classic) to compare the fence, the sun on the road and the depth of the wooded slope.
- **Waterfront** · Explore [Bukhan River](https://pelagic-ride.vercel.app/?lang=en&korea=kr-bukhan-02&m=10803&camera=chase&person=yuna&bike=road), [Jeju](https://pelagic-ride.vercel.app/?lang=en&korea=kr-jeju-01&m=14800&camera=chase&person=yuna&bike=road) or [Seongsu Bridge](https://pelagic-ride.vercel.app/?lang=en&korea=seongsu).
- **People and places** · Visit the [club gallery](https://pelagic-ride.vercel.app/?lang=en&korea=people). There are 24 club profiles with five roles each and 32 Seoul landmarks.

[Before and after](docs/korea/wayside.ko.md) · [Render costs and tests](docs/korea/landscape.ko.md) · [Route data and attribution](docs/KOREA-DATA.ko.md) · [iPad setup](apple/README.md)

## Tokyo and surf

<a href="https://pelagic-ride.vercel.app/?route=tokyo&amp;team=pair&amp;as=san&amp;order=follow&amp;kit=tide&amp;renderer=webgl&amp;lang=en"><img width="49%" src="docs/qa/paceline/sumida-webgl.jpg" alt="San following Yuna along the Sumida at sunset"></a>
<a href="https://pelagic-ride.vercel.app/?route=surf&amp;team=pair&amp;as=san&amp;order=follow&amp;kit=tide&amp;renderer=webgl&amp;lang=en"><img width="49%" src="docs/qa/paceline/surf-webgl.jpg" alt="Two separate wakes inside a curling wave"></a>

## Start riding

[Ride Tokyo](https://pelagic-ride.vercel.app/?route=tokyo&team=pair&as=san&order=follow&kit=tide&renderer=webgl&lang=en) · [Ride the waves](https://pelagic-ride.vercel.app/?route=surf&team=pair&as=san&order=follow&kit=tide&renderer=webgl&lang=en) · [Choose a pair and a starting point](https://keeneye7.github.io/#pair)

Choose **Demo ride** to ride without equipment. Local companions are available on the web. The player uses WebGPU on supported devices and keeps WebGL 2 as a fallback. [Live rooms](docs/PACELINE.md#lead-a-class) need a separate server.

In Tokyo, cycle through the views with `C` to watch the spokes turn against the passing railings. In the Surf demo, press `0` or tap the watts to coast. Each board leaves its own trail of foam that breaks up as you slow down. Repeat to pedal again.

### Run locally

Use Node.js 24 for the commands below. English is the default. Choose **한국어** in the top bar to switch languages.

```sh
git clone https://github.com/keeneye7/pelagic.git
cd pelagic
npm ci
npm run build
npm run play
```

Choose **Demo ride** or **Connect trainer**. The links below use the [default local player](http://127.0.0.1:4952/). Auto-steer is on. In the browser, use the arrow keys to adjust demo power and steering, `C` to cycle through cameras, `V` for light, `H` to hide the instruments and `Esc` to pause.

| Ride | First thing to try |
| --- | --- |
| [Tokyo for two](http://127.0.0.1:4952/?route=tokyo&team=pair&as=yuna&kit=coral&order=lead) | Lead out of Sumida Park. Press `Q` or tap the two arrows by your partner’s name to change places. |
| [Choose a group](http://127.0.0.1:4952/?route=coast&team=group&size=6) | Choose up to eight riders from a club of 24. Select a face to make a substitution. |
| [Invite a friend](http://127.0.0.1:4952/?team=online) | Create a room for up to six people. Try a guided class with an instructor, shared blocks and four quick responses. [Hosting guide](docs/GROUP-RIDE.md#private-multi-device-host) |
| [Rider Studio](http://127.0.0.1:4952/?studio=portrait&rider=yuna) | Compare effort expressions, match outfits and fit one road bike and one MTB. [All seven frames](docs/ATELIER.md) |

[![Choose who leads, a matching kit and pace](docs/qa/paceline/pair.jpg)](docs/PACELINE.md)

To build the offline edition with all Korean courses, run `npm run portable:korea`. For the Korean course browser on localhost, run `npm run korea` after `npm run build`. Bookmarks are specific to the site and port.

## Optional ThreeRT research build

The standard game includes Tokyo without a separate SDK. The commands below add the pinned [ThreeRT](https://github.com/meshy-dev/ThreeRT/tree/ef37e1b73975e2f86ffa4ed3725b2a88318b4283) geometry pipeline. Run them from the same checkout with Node 24+ and Git. The first build downloads the SDK and creates the district from the data in this repository.

```sh
npm run tokyo:setup
npm run build:tokyo
npm run tokyo:play
```

| Player | Tokyo renderer | How to run |
| --- | --- | --- |
| Browser | WebGPU with streamed geometry during a local **Pair** ride. WebGL resumes on unsupported devices or in other modes. | Open [Sumida Park](http://127.0.0.1:4952/?route=tokyo&team=pair&renderer=threert) and choose **Demo ride**. |
| Apple Silicon Mac | Dedicated ThreeRT hybrid player with Metal ray queries on supported GPUs. One course, two riders, keyboard or read-only power. | [Build the Mac app](threert/README.md#mac-app). Open the controls with `I`. |
| [iPad and iPhone](apple/README.md) | Offline Metal course renderer with optional MetalFX on supported devices. | Build 8 includes the new pair cameras, theme controls and instructor rooms. |
| Standalone HTML | Original courses and local companions. | `npm run portable` creates `releases/Pelagic.html`. Online rooms require a server. |

[![Sunset on the Sumida with an approaching boat](docs/qa/paceline/river.jpg)](docs/PACELINE.md#inside-the-tokyo-renderer)

[Renderer and riding notes](docs/PACELINE.md) · [Controller and class setup](docs/PACELINE.md#lead-a-class) · [Development gallery](docs/ATELIER.md) · [Rider assets and provenance](tools/rider/README.md)

## Routes

[![New York, Seoul, Tokyo, Zion and Yosemite](docs/horizon.jpg)](PLAY.md)

| Ride | Centerline | Scene |
| --- | ---: | --- |
| [New York](http://127.0.0.1:4952/?route=nyc) | 5.98 km | Brooklyn piers, DUMBO warehouses, subway and Manhattan Bridge |
| [Seoul](http://127.0.0.1:4952/?route=seoul) | 8.68 km | Jamsu Bridge, the Banpo fountain, Ichon and Yeouido |
| [Tokyo](http://127.0.0.1:4952/?route=tokyo) | 4.44 km | Asakusa, the Tobu railway and Sumida Park in spring |
| [Zion](http://127.0.0.1:4952/?route=zion) | 9.89 km | Virgin River and the red sandstone corridor |
| [Yosemite](http://127.0.0.1:4952/?route=yosemite) | 20.34 km | Bridalveil Creek, granite cliffs, the Merced and a continuous loop |

Add `&scene=1` through `&scene=5` for starts from a mapped course’s 24-second preview. On Tokyo, `&start=origin` starts a pair at the first terrace. Pause to **Save spot** or **Switch course and keep log**.

**Indoor use only.** These are simulations. Grades, buildings, seasons, deck heights and access differ from reality. Parts of the Sumida terrace are pedestrian only. See the [data guide](tools/atlas/README.md) and [credits](public/credits.html#atlas).

### The original eleven routes

The Grand tour connects seven legs into a loop of about 88 km. Keep pedalling for another lap. The original 1.0 film has 19 scenes, including [the hairpin](https://keeneye7.github.io/pelagic-1.0.html#film-3), [the wave](https://keeneye7.github.io/pelagic-1.0.html#film-15) and [flight through the clouds](https://keeneye7.github.io/pelagic-1.0.html#film-17). Both films use frame-by-frame engine capture. Live frame rates depend on your device.

| Start a ride | What to look for |
| --- | --- |
| [Grand tour](http://127.0.0.1:4952/?route=tour) | Cross the island, sea, sky and Alps in a single workout. |
| [Endless voyage](http://127.0.0.1:4952/?route=voyage) | Watch wheels give way to a board, then wings, then wheels again. |
| [Sunlit coast](http://127.0.0.1:4952/?route=coast) · [Hanging gardens](http://127.0.0.1:4952/?route=trail) | Ride past villages and bridges or jump from a dirt ridge. |
| [Glass breaker](http://127.0.0.1:4952/?route=surf) · [Sea of clouds](http://127.0.0.1:4952/?route=sky) | Use power to climb the wave face or glide between cloud banks. |
| [Grand St Bernard](http://127.0.0.1:4952/?route=bernard) · [Alpine winter](http://127.0.0.1:4952/?route=winter) | Brake before a hairpin and follow the galleries along a 15.9 km descent. |
| [Mountain freeride](http://127.0.0.1:4952/?route=freeride) · [Glacier park](http://127.0.0.1:4952/?route=snowpark) | Carry speed through banks and over jumps on a 7.2 km course. |
| [Verbier powder](http://127.0.0.1:4952/?route=powder) · [From the summit](http://127.0.0.1:4952/?route=powder&start=summit) | Three imagined lines over real relief span 9.84 km. The default start is near the firs. |

The road and snow lines repeat. The sea evolves with time, and the coastal terrain varies from lap to lap. Some changes of region use short transitions. Game routes, grades and speeds are for play.

## Connect a power meter or trainer

Use [Web Bluetooth in desktop Chrome](https://developer.chrome.com/docs/capabilities/bluetooth) over HTTPS or localhost. Wake your device, choose **Connect trainer** and check the watt reading. Pelagic reads Cycling Power or FTMS Indoor Bike Data from one device. Support varies by model and firmware, including on the [KICKR CORE](https://support.wahoofitness.com/hc/en-us/articles/360000217839-KICKR-CORE-Firmware-Release-Notes). ANT+ is outside this build.

**Read only is the default. We tested simulated peripherals. A physical KICKR and actual resistance have yet to be verified.**

**Terrain resistance** requires FTMS indoor bike simulation and an acknowledged control point. Start with a low grade scale. Ordinary terrain updates are at least one second apart, limited to 0.34 percentage points per update and bounded between −1.5% and +3.0%. These are software limits. Gearing, firmware and accessories affect the result. A linked [KICKR CLIMB](https://support.wahoofitness.com/hc/en-us/articles/360000150379-KICKR-CLIMB-Grade-Simulator-Information-and-Setup) may move.

Press `R` to request release before quitting. Pausing or finishing also requests flat terrain and a reset when in control. This may reset the trainer timer. A disconnected device or closing tab can interrupt the request. Check the trainer directly if reset is unconfirmed.

## Inside the game

- [Ride physics](src/ride.js) runs at 120 Hz independently of rendering. [The pace partner](src/pacing.js) learns from your recent power to estimate the next second. It has no access to trainer control.
- [Wave geometry](src/breaker.js) depends on space and time. Board contact, spray and wake follow the moving surface. [Volumetric clouds](src/atmosphere.js) use a [learned approximation of indirect light](docs/cloud-light.md).
- Three.js and GLSL draw the world. Offline tools prepare [Alpine terrain](docs/TERRAIN.md), [Pacific ridges](docs/PACIFIC.md), vegetation and atmospheric data. See the [0.9 to 1.0 changes](CHANGELOG.md).
- Web Audio synthesises the ride. Settings, saved rider cards and one optional starting point stay in local storage. The workout stays in memory until you export it. An online room shares a preset, status and motion with the host and other participants. [See the exact data and limits](docs/GROUP-RIDE.md#data-and-boundaries).

## Test and remix

- `npm run build:vercel` builds the static player with the Korean map download and credits. It does not publish the site.
- `node tools/korea/audit-wayside.mjs` compares the streamed road with a direct seek at two quality settings on each of the 87 stages.
- `npm run verify` runs the tests, trainer simulation and world checks, then builds the standard player. Run `npm run tokyo:web` again after rebuilding `dist` to include the Tokyo extension.
- `npm run audit:formation -- --long` checks the pack and both pair positions across the route library. `npm run audit:rooms -- --all` checks online rides.
- `npm run build:pages` builds the [static site](threert/README.md#static-hosting) and Atelier. No Tokyo SDK is needed.
- `npm run tokyo:check` verifies the generated district. `npm run audit:tokyo` exercises the Mac host, poses, controls and a simulated local power meter.

[Verification](docs/VERIFY.md) · [Research](docs/RESEARCH.en.md) · [Sources](docs/paceline-sources.csv) · [Reusable workflows](skills/README.md) · [Contributing](CONTRIBUTING.md)

[Horizon journal](https://keeneye7.github.io/pelagic-horizon.html) · [Horizon downloads](https://github.com/keeneye7/pelagic/releases/tag/v1.1.0-preview.2) · [Play version 1.0](https://pelagic-ride.vercel.app/v1/)

## Credits and licence

The Korean map database is derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Download the derived data](https://pelagic-ride.vercel.app/korea/database.zip) · [Sources](public/korea/db/CREDITS.txt) · [CMU locomotion and terms](public/korea/models/people/GAIT.txt) · [Third-party notices](public/credits.html)

The prepared rider data includes derivatives of [GNM v4](public/licenses/gnm.txt) and cloth displacements computed with [NeDO](public/licenses/nedo.txt). The local ZIP tooling uses [fflate](public/licenses/fflate.txt). See the [asset notes](tools/rider/README.md) for inputs, changes and reproduction.

Original code, shaders, procedural models, tools and workflows are [MIT licensed](LICENSE). Source data, surface scans, fonts and libraries retain their own terms. **Derived from © swisstopo.** USGS 3DEP. Contains modified Copernicus Sentinel data 2021, 2023, 2025. The new scenery also credits © OpenStreetMap contributors via Overture Maps Foundation (ODbL 1.0), NYC Open Data, Japan MLIT Project PLATEAU and the respective local public bodies (CC BY 4.0), USDA FSA, NPS and modified Utah SGID roads © UGRC (CC BY 4.0). See the [full credits](public/credits.html) and [licence files](public/licenses). Reference videos are not distributed with the game.

The Tokyo build carries separate [ThreeRT notices](https://github.com/meshy-dev/ThreeRT/blob/ef37e1b73975e2f86ffa4ed3725b2a88318b4283/THIRD_PARTY_NOTICES.md). Tokyo data is adapted from MLIT Project PLATEAU. See the [in-game credits](public/credits.html) for the datasets, licences and changes.
