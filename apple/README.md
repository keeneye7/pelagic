# Pelagic for iPhone and iPad

[한국어 첫 라이딩 가이드](PLAY.ko.md) · [Game and controls](../PLAY.md) · [Pelagic source](../README.md)

**1.1.0 (13) · Korea** bundles offline rides and an optional client for private rooms on both device families. A new profile starts with Yuna and San as her partner. Existing riders, settings and saved places stay on the device. To choose the updated preset, open **Rider & bike → Library**, choose **Yuna**, then **Use rider → Save**.

The scene fills the display. The controls and ride data stay inside the visible area in portrait and landscape. Saved riders, training records and settings are local to each installation. Use a character sheet to move a look between devices.

## Set up a ride

Swipe the route photos or open **All routes** to pick one of the 16 original routes. For a Korean stage, open **Ride Korea**, choose a place and select **Select route**. You can change the camera, weather and graphics quality on the home screen before pairing. **Start ride** in the Korean chooser still departs directly. A course preview starts neither the clock nor trainer control.

The last original course is stored on the device. Save a Korean ride explicitly with a bookmark to resume it later. Pairing and resistance control require user input.

## Incheon–Busan on iPad

Select **Connect trainer → Connect**. After the watts change, close the panel with **×**. From home choose **Incheon–Busan → Start ride** to start at the west lock. **27 stages** opens every split. **Highlights** opens 14 approaches including the disused railway, the summit tunnel and the last kilometre. The national route, like the other Korean routes, is bundled. Choose **Camera → Drone** or **Bird’s eye** and **Weather → Rain** before starting. The camera lowers when the path goes under cover. Weather has no effect on resistance.

**Incheon to Busan · trainer speed** is on by default. When the HUD reads **Sensor speed**, a fresh FTMS speed guides the ride subject to acceleration and corner limits. **Power model** uses watts and grade if speed expires after two seconds, is unavailable, or the option is disabled. Gearing affects reported trainer speed. This setting never requests resistance or changes the measured watts. The moving chase and drone views sit closer to the road. **Reduce visual effects** disables this adjustment.

[Scenery and test conditions in Korean](../docs/korea/landscape.ko.md) · [27-stage visual guide](../docs/korea/cross-pov.ko.md)

**FM** on home and **Korean FM radio** on pause remember the selected station. The link opens the broadcaster’s player outside Pelagic. Begin playback there, then return to Pelagic. Background availability varies by station and device. There is no embedded broadcast. See the [route and visual references](../docs/korea/cross-pov.ko.md).

## Seongsu Bridge with a trainer

Choose **Connect trainer → Connect**. Leave terrain resistance off while checking power. Once watts update, close the sheet with **×** to keep the sensor and change course. Open the Korea menu, choose the Yuna shortcut at Seongsu Bridge, and start the ride. For a view of her face through the shadow, choose the front camera. See [Korean guide](PLAY.ko.md) and [Seongsu reference points](../docs/korea/han-crossings.json).

Build 13 includes the Korean atlas, its local models and the [Ihwaryeong landscape](../docs/korea/landscape.ko.md). Shader preparation visits the high and low landscape tiers before compiling Metal. All seven WebP maps are checked against the web assets when the app data is prepared. The course chooser uses a clipped WebKit view. The ride resumes on the full-screen Metal surface. The build collects shader variants from all 87 stages and exercises multiple camera, rider and detail combinations at Seongsu and moving, shadow-casting traffic at the 14 national stops. Use `PELAGIC_SHADER_JOBS=3 npm run ipad:prepare` to limit shader compilation to three parallel jobs.

The native client distinguishes display delays from missing power. It dates each packet at capture, preserves the 2.5 s expiry and keeps the resume and reconnect targets in place. A fresh start clears the display statistics. The finished ride reports the longest interval and the count above 50 ms using actual presentation timestamps. See the [display tests](Tests/RideDisplayTests.swift).

## Portrait and bike inspection

Open **Rider & bike** to compare Rest, Tempo and Sprint. The studio uses a separate WebGL context for portrait lighting, optical focus and exports. The native ride uses Metal, including the fitted face, kit and drivetrain. Choose **Bike → MTB → Test suspension** to move the fork and rear axle independently. The test position clears when you leave the view. Choose **Kit → On snow** to keep the current outfit or wear a thermal shell on snow.

For an isolated simulator check, launch with `--inspect --studio bike --mtb coil --travel test --paint flare` or `--inspect --course tokyo --demo san --team solo --view drive --bike arch`. See the [Atelier guide](../docs/ATELIER.md) for controls and limits. The tests in `UITests/Atelier.swift` sample the scene beneath the HUD.

## Ride together

Open **Tokyo → Ride together → Pair**. Pick **Lead** or **Follow**. Tap the arrows beside the partner to swap the lead. Tap the name for the camera. The new instrument colours and next landmark setting also work on touch screens. [Online classes](../docs/PACELINE.md#lead-a-class) require a compatible room server. The iOS target renders Tokyo with its existing Metal engine. The optional ThreeRT build targets WebGPU browsers and Apple Silicon Macs.

For a local ride choose **Ride together → Pair** or **Group**. Choose a club member to change one seat in the group. To join a private online ride paste the complete invitation into **Online → Invitation link or room code** and select **Join room**. To host, enter the trusted HTTPS root of a [private room server](../docs/GROUP-RIDE.md#private-multi-device-host) and choose **Create room**. In the lobby choose **Connect trainer** and return to the same room after pairing.

The signed page uses an ephemeral URLSession WebSocket. It requests no remote web content. Original rig data, power logs and Bluetooth identifiers stay on the device. The host and peers receive a rider preset, membership state and motion. The simulator-only UI fixture uses the Mac's loopback server with `PORT=4982 npm run rooms`. The GroupRide UI test opens an independent simulated guest using the invitation and checks that movement returns from the app. Physical devices require WSS.

## First ride

1. Open **Ride settings → Quality → Native → MetalFX**. Choose **Endurance** for a lower rendering load or **Performance** to prioritize direct rendering. A compatible device defaults to Endurance unless you have already chosen a mode. The home screen offers **한국어**.
2. Choose **Demo ride** to check the camera and route, or **Connect trainer → Connect** to open the Bluetooth picker. Allow Bluetooth and select the intended power meter or trainer. Only pairing starts discovery.
3. Pedal until the watts update. Leave **Terrain resistance · FTMS** off for the first ride. A meter without this option is read-only. Check that the display follows the pedals and that pause, reconnect and resume work before opting into any resistance.
4. **Terrain resistance** is available on compatible FTMS trainers only. Choose a low grade scale for the first test. Incline accessories can move. A power meter alone supplies measurements. Check the trainer directly if a release cannot be confirmed.
5. **Pause** shows the average presented frame rate over the active portions of the ride once at least two seconds of timing are available. It also shows the highest system thermal state observed while riding. When intermediate frames are used, **Display** counts all presented frames and **Rendered** counts the directly rendered subset. After two active minutes, compare the first and most recent minute of display timing. The category reflects thermal pressure. iPadOS does not provide a temperature reading here. These totals stay in memory and are cleared on the next ride.
6. **Pause → Finish ride → Save CSV** opens the share sheet. Choose **Save to Files** for a local copy. Finish and save before quitting. A saved place stores a starting location for a new ride.

## Build

Use Node.js 22.12 or later and full Xcode with the Metal toolchain. The deployment target is iOS 17. Build with Xcode 26 or newer for Endurance support. Install the offline shader translators on the build Mac. From the repository root run

```sh
brew install glslang spirv-cross
xcrun -f metal
npm ci
npm run ipad:prepare
open apple/Pelagic.xcodeproj
```

If the Metal compiler is missing, install Metal Toolchain in Xcode Components or run `xcodebuild -downloadComponent MetalToolchain`. Choose your iPhone or iPad and team in Signing & Capabilities. A separate fork needs its own bundle ID. For an in-place update keep the existing ID and team. Personal Team builds require periodic signing. Use Release for timing.

Rerun `npm run ipad:prepare` after game or shader changes. This builds both SDKs. Options after `--` include `--device`, `--sim`, `--rebuild` to discard cached shader compilation results and `--web` for compatibility testing without the generated libraries. The build unpacks local fields and bakes snow exposure. It regenerates the command definitions, shader catalog and Metal libraries under `apple/Generated` and `apple/PelagicData`. Keep those folders, signing material, captures, logs and trainer data out of Git. Regenerate shared detail indices only when the source geometry changes, using `npm run bake:trees` or `npm run bake:pass`.

## Rendering and heat

The original route generator, simulation, cameras, controls and localized HUD run locally in WKWebView. Three builds the scene. `Web/draw.js` encodes its draws and resources. `Sources/PelagicDraw.mm` submits native Metal commands with precompiled shaders. The native rider solver projects guide strands, tissue and kit panels onto the high-detail mesh. The studio uses the WebGL renderer. A missing native shader switches the ride to the WebGL compatibility path. No local server is required.

The MetalFX spatial scaler runs on the finished scene before the HUD. Performance targets 60 directly rendered frames per second, varying each scene dimension between 35%, 38.5% and 41.5% of the output. Balanced uses 56% and Quality uses 70%. Off keeps the Native scene at full dimensions. On the WebGL compatibility path Performance uses 50%. Unsupported hardware or the simulator can run without MetalFX. A panel-sized output does not recover all the fine detail of a full-resolution render.

**Endurance** targets 30 rendered frames per second and up to 60 displayed on devices with MetalFX frame interpolation. It uses a fixed 35% scene scale. The compute pass reconstructs motion from scene depth, lens mapping, camera movement and rider transforms. The interpolator works before spatial scaling. A new view or discontinuity resets history. HUD values and trainer messages are never interpolated. This mode adds presentation latency and may produce artifacts around fast limbs, spray and occlusion edges. Choose Performance for a more immediate response.

In Performance and Endurance a warm device reduces shadow and reflection updates and lighting work. A serious thermal state disables interpolation and caps the ride at about 30 fps. A critical state pauses the ride. The idle menu slows, then stops animating. Sustained frame rate depends on course, temperature, orientation and background activity.

The driver loads a small allowlist of locally bundled JPEGs directly from the signed app. The bridge sends only an index, dimensions and orientation. Other maps, including light and normal maps whose chroma decoding differs between WebKit and ImageIO, keep the original upload path. A tour prepares maps and road sections one at a time on the approach to a new leg.

## Sensors and control

The app uses CoreBluetooth for Cycling Power Measurement (1818 / 2A63) and FTMS Indoor Bike Data (1826 / 2AD2). Both feed the game’s existing telemetry model. The trainer must advertise indoor bike simulation support (2ACC) and expose a writable, indicating control point (2AD9). The native driver monitors the status characteristic (2ADA) when available.

A rider must explicitly opt in. Each operation needs both a write completion and a success indication. Grades are bounded to −1.5% through +3.0%, with a maximum normal change of 0.34 percentage points per second. Pausing, stale input, a missing heartbeat and backgrounding trigger release handling. A responsive link receives a flat command and FTMS Reset, which may reset the trainer timer. When acknowledgments or the connection are lost, the app cannot guarantee neutral resistance. Check the equipment, reconnect and opt in again.

## Verify

```sh
npm run verify
npm run ipad:poses
swift test --package-path apple
```

Run the Pelagic scheme's UI tests on iPhone and iPad simulators. The phone test checks the top row, rotates through both landscape orientations and returns to portrait during a ride. They use synthetic data and a temporary web store. For an installed simulator build, run `python3 apple/Tools/courses.py <simulator-id> <local-output-directory>` to check the 16 routes. The script saves local stills and diagnostic JSON. To compare the native JPEG path with WebKit, run `node apple/Tools/check-maps.mjs <simulator-id> <path-to-Release-iphonesimulator/Pelagic.app>` on a dedicated test simulator. It temporarily installs a test copy and reinstalls the supplied simulator build when done.

For a longer simulator test, pass `-only-testing:PelagicUITests/Endurance SWIFT_ACTIVE_COMPILATION_CONDITIONS=PELAGIC_SOAK` to `xcodebuild test` with the Pelagic scheme. It uses a simulated meter at 177 W and 86 rpm, pauses once and opens the share sheet after two minutes. The CSV is in the simulator app's temporary directory while the sheet is open. This test does not exercise Bluetooth.

For device timing, use Xcode launch arguments `--check --benchmark --course tour --duration 180 --fx 3`. These runs use an isolated demo without physical BLE access. `Documents/browser.json` includes separate display callback, render submission and drawable presentation metrics. Compare `presentation.fps`, frame intervals, five-second windows and the thermal trace across the same orientation and course. A run ending in `cooling` is incomplete. The test pauses on completion.

- `--fx 4` selects Endurance if available. Confirm `pad.mode` is 4 and inspect `drawFPS` separately from `presentation.fps`. The test can run up to 600 seconds. `--still --middle` requests a single interpolated scene image without the HUD.
- `--check --passes` samples vertex and fragment counters every 37th frame on devices with stage-boundary timestamps. Each entry contains a sample count and totals in GPU ticks. Stages may overlap.
- `--thermal 2` and `--thermal 3` test the 30 fps cap and critical pause respectively on the simulator.
- `--exercise --legs` switches views and skips between landscapes.
- `--web` selects the compatibility renderer. `--fault 1` exercises recovery.
- `--share` opens the demo CSV share sheet at the end of the benchmark.
- `--inspect --sensor --drop-signal` enables a simulated power source and a signal interruption on the simulator only.

Remove all launch arguments for a normal ride. A simulator pass cannot confirm pairing, real power accuracy or resistance on a specific physical trainer.
