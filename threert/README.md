# Pelagic Tokyo

[한국어](README.ko.md) · [Player guide](../PLAY.md) · [Field notes](../docs/PACELINE.md) · [Main project](../README.md)

![Cycling towards the railway with Tokyo Skytree behind it](../docs/qa/paceline/skyline.jpg)

Ride a 4.44 km virtual terrace on the Sumida. The browser and the Mac player share the same course, paired cyclists and 120 Hz ride simulation. The browser can also take you to the other 15 courses. Its key bindings differ from the dedicated app.

## Build from source

Run these commands **from the root of Pelagic**, using Git and Node.js 24 or newer. The standard WebGL player has no dependency on this SDK.

```sh
npm ci
npm run tokyo:setup
npm run build:tokyo
npm run tokyo:play
```

1. Setup fetches [ThreeRT at ef37e1b](https://github.com/meshy-dev/ThreeRT/tree/ef37e1b73975e2f86ffa4ed3725b2a88318b4283) into `.threert-sdk`, then installs its locked packages. An existing checkout at this revision can be used by setting `THREERT_ROOT` to its absolute path after running `npm ci` there. The SDK and the main WebGL player both use Three.js r188. They keep separate dependency trees and exchange plain ride data.
2. `tokyo:pack` builds `threert/assets` from Pelagic’s data, including the PLATEAU building plots. `tokyo:check` checks byte ranges, indices, placement and checksums. The generated files total about 234 MiB. Source, tools and notices are tracked in Git. The cache and generated binaries stay local.
3. `build:tokyo` includes both steps, builds the normal game and adds `dist/sumida`. A later `npm run build` replaces `dist`. After editing only a renderer module, run `npm run tokyo:web` to refresh the extension.
4. `tokyo:play` opens a [local Tokyo pair](http://127.0.0.1:4952/?route=tokyo&team=pair&renderer=threert). Choose **Demo ride** or connect your trainer. A fresh pair starts at the park. Use `&start=origin` to begin at the first terrace.

Use a WebGPU-capable browser on loopback or HTTPS. A compatible build adds the **ThreeRT** switch to Tokyo settings. The ordinary player draws until the streamed geometry is ready. The WebGPU path uses ThreeRT virtual geometry and raster rendering. Online rooms, solo, groups and non-Tokyo routes use the regular player. The app can fall back to WebGL during a ride. Pause to switch manually. Use `&renderer=webgl` to start with the extension off.

For a clean committed source tree with the SDK installed, `npm run release -- --tokyo` builds the offline and browser archives under `releases/`. The browser archive includes the extension. The single HTML and ordinary `npm run release` use WebGL only. The native Mac app builds separately.

Use the supplied server for byte ranges and WebAssembly support. A custom static host should serve `.bin` as binary, support HTTP 206 for single ranges, allow same-origin assets and allow WebAssembly compilation for the two mesh decoders. If it returns the whole file, the browser keeps one buffer. A file opened directly from disk cannot use the extension.

## Static hosting

[The public player](https://keeneye7.github.io/pelagic/?route=tokyo&team=pair) uses WebGL 2. Run `npm ci` and `npm run build:pages`, then publish `dist/`. The public build requires no ThreeRT SDK and includes no streaming geometry pack.

### ThreeRT comparison only

After `npm ci` and `npm run tokyo:setup`, run `npm run build:pages:research`. Serve the resulting `dist/` over loopback or a separate HTTPS origin. Choose `?route=tokyo&team=pair&renderer=threert` to opt in. This target works in a subdirectory on a static server without byte ranges. Serve the binary files as ordinary bytes, without an extra gzip content-encoding header. The browser uses DecompressionStream to unpack them.

The packer groups mesh steps by detail level, cuts them into files of up to 2 MiB before compression, and verifies the restored bytes against the original. The browser shares requests in flight and keeps a 24 MiB cache of decoded pages. WebGL keeps drawing until ThreeRT is ready. A static host offers simulated teammates. For live rooms, serve the regular `npm run build:tokyo` build with the [room server](../docs/PACELINE.md#lead-a-class).

## Mac app

Use an Apple Silicon Mac with Xcode command-line tools, Metal and Rust via rustup. The pinned SDK requests Rust 1.100.0. Plan for additional space for Cargo and its build products. The first build needs network access. This player was exercised on an M5 Max. [ThreeRT’s hybrid host](https://github.com/meshy-dev/ThreeRT/blob/ef37e1b73975e2f86ffa4ed3725b2a88318b4283/webgpu/HYBRID.md) handles ray queries and reconstruction on supported hardware.

```sh
# After setup and packing
npm run tokyo:mac
open "releases/Atelier/Pelagic Tokyo.app"
```

The build signs the bundle locally with the [JIT entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.security.cs.allow-jit) for JavaScriptCore. It is an ad hoc development build without Apple notarization. To keep a prior build, pass a fresh path such as `npm run tokyo:mac -- "releases/Tokyo Test.app"`. Keep the application bundle intact. A first launch may spend a few seconds compiling shaders.

| Mac input | Action |
| --- | --- |
| `I` | Open the controls. The on-screen values are clickable. |
| `L` · `T` | Switch English / Korean or cycle four colour themes. |
| `R` · `Q` · `K` | Change rider, swap the lead or change both jerseys. The position readout also swaps the lead. |
| `W` / `S` or ↑ / ↓ · `X` | Change simulated output by 20 W or coast. |
| `A` / `D` or ← / → · `B` | Steer or brake. |
| `C` or `1`–`6` | Chase, handlebar, cinematic, rider front, close follow and drive side. |
| `N` · `V` · `G` | Move to the next part of the course, change light or toggle route directions. |
| `P` or Space · `H` · `F` | Pause, hide instruments or reduce motion. |
| `M` | Switch between simulated power and a local read-only power meter. |

### Power on the Mac

1. Start `npm run tokyo:meter` or double-click `Open Power Meter.command` in the packaged player. Open the [local bridge](http://127.0.0.1:4896/) in desktop Chrome if necessary.
2. Click **Pair device** and select a Cycling Power or FTMS Indoor Bike device. Keep the tab open. Verify incoming watts.
3. In Pelagic Tokyo press `M`. Missing or stale readings give zero input. The bike can still roll. Press `M` again to return to the keyboard at zero watts.
4. Choose **Disconnect** in the browser, then stop the bridge with Ctrl+C.

The bridge listens on IPv4 loopback only. It forwards power and cadence to local clients. A disconnect sends a stop signal. The app discards data older than 1.8 seconds. It never requests trainer control. Use the [standard player's trainer controls](../PLAY.md#use-a-trainer-or-power-meter) for opt-in FTMS resistance or workout exports.

## Verify

```sh
npm test
npm run tokyo:check
npm run audit:tokyo
```

The last command is a Mac-only test. Free port 4896 first. It uses a temporary signed player and synthetic 227 W / 92 rpm readings, tests DOM controls and checks four GPU vertex streams in three poses. The headless check omits the WebKit overlay from the frame. It cannot validate a physical trainer, display timing or sustained thermals.

## Credits

The [course credits](../public/credits.html), [licence files](../public/licenses/) and the SDK notices accompany the game. MLIT Project PLATEAU supplied the city data. The terrace, plants, lighting, moving vessels, gaps, clearance and riding rules are part of a fictional indoor course. Never use the route or the river traffic for navigation.
