# Pelagic · Paceline · Player guide

[Web player](https://keeneye7.github.io/pelagic/?route=tokyo&team=pair&as=san&order=follow&kit=tide&renderer=threert&lang=en) · [Local player](http://127.0.0.1:4952/) · [한국어](PLAY.ko.md) · [Production notes](https://keeneye7.github.io/)

In the [public player](https://keeneye7.github.io/pelagic/?route=tokyo&team=pair&as=san&order=follow&kit=tide&renderer=threert&lang=en), select **Demo ride** or **Connect trainer**. For shared rooms, use a [separate room server](docs/PACELINE.md#lead-a-class).

For a downloaded **Tokyo** build, open `Ride Tokyo.command` on macOS or `Ride Tokyo.cmd` on Windows in the unpacked player. The launchers use Node.js 22.12 or newer. Choose **Demo ride**. The optional ThreeRT build uses WebGPU when available. [Build and run Tokyo](threert/README.md) · [Ride notes](docs/PACELINE.md)

For the separate **Pelagic Tokyo.app** on Apple Silicon, open the app and press `I` for controls. Press `M` after pairing in `Open Power Meter.command` to use read-only watts and cadence. Use the browser player for resistance, recording and online rooms.

Run `Open Atelier.command` on macOS or `Open Atelier.cmd` on Windows. Open [Atelier](http://127.0.0.1:4952/atelier.html) in the packaged player to compare faces, select a frame and start a test ride. For the offline edition, keep `index.html` and `Pelagic.html` together and open `index.html`.

Choose **Demo ride** to get moving. The bike steers for you. From Grand tour, press `N` for the ocean, `N` again for flight and once more for the snow. Press `C` twice from chase view on the water to see the wave from the side.

## Fit a rider and two bikes

1. Open **Rider & bike → Library**. Choose San Kim or Yuna and tap **Use rider**. In **Portrait**, compare **Rest**, **Tempo** and **Sprint**. Try [Yuna at effort](http://127.0.0.1:4952/?studio=portrait&rider=yuna&expression=sprint).
2. In **Bike**, choose one road frame and one MTB. These choices are independent. **Bike for paved roads** determines which one appears on the city and coastal routes. Use **Drive** to watch the chain and **Fork** to examine the front end. Tap **Save**.
3. Select **Demo ride**. Press `C` or use the camera button to reach **Drive side**. One more tap returns to **Chase**. In a group this angle isolates the local rider. Other riders keep moving.
4. Try [San in Tokyo](http://127.0.0.1:4952/?route=tokyo&demo=san&bike=arch&paint=cobalt&view=drive) or [Yuna on a trail](http://127.0.0.1:4952/?route=trail&demo=yuna&mtb=coil&paint=flare&view=drive). These demos use simulated power and leave your saved look in place.

**Try the fork and linkage** in [the suspension test](http://127.0.0.1:4952/?studio=bike&mtb=coil&paint=flare&travel=test). Drag **Fork** and **Rear** independently, or choose **Full** and **Extend**. XC has a rigid rear triangle. Close **Test suspension** to return to automatic movement. The sliders only affect this preview.

**Kit → On snow** defaults to **Thermal shell**. The original outfit returns on the next warm section. Choose **Keep my kit** to wear it in winter.

[All seven frames, portrait controls and model notes](docs/ATELIER.md)

## Ride together

Open **Ride together** on the first screen. In **Pair** pick San Kim, Yuna or My rider and one of three matching kits. Pick **Lead** or **Follow**. To change places on the road tap the two arrows or press `Q`. Change the instrument colour in settings. On a mapped course, **Next landmark** shows the next stop and distance. **Group** adds virtual riders for a total of four, six or eight. Tap a teammate's face to choose from 24 club riders. Tap the name below power during a ride to change between the portrait and chase cameras. **Solo** restores your studio clothes.

For up to six people choose **Online → Create room → Copy link** in the served player. Open the link and choose **Join room**. Connect a trainer in the lobby or try simulated power. **Group pace** helps while pedaling. **Free pace** allows virtual drafting. Use **Pause → Ride together → Regroup at a rider** if you lose contact. The course and segment shortcuts are locked while online.

To run a shared 6, 12 or 20-minute session select **Online → Lead a class**. See [class setup, cues and instructor keys](docs/PACELINE.md#lead-a-class).

The default server only accepts local connections. Use a [private HTTPS host for separate devices](docs/GROUP-RIDE.md). The invitation gives access to your room. Send it only to people you trust. The standalone HTML supports offline modes.

## Try San Kim

[See San in the studio](http://127.0.0.1:4952/?studio=portrait&rider=san) or [start a simulated surf ride](http://127.0.0.1:4952/?route=surf&demo=san). His card pairs a 183 cm sprint build and Face 06 with a short Ripple cut, Eclipse race jersey and pearl aero bike.

Choose **Rider & bike → Library → San Kim → Use rider**. Adjust the fit, then choose **Save** to keep it. **Cancel** returns to your saved rider. Select **Hair** or **Kit** on the card to borrow one item. [See the model and export instructions](docs/SAN.md).

## Try Yuna

In the running local player open [Tokyo with loose waves](http://127.0.0.1:4952/?route=tokyo&demo=yuna) or [the same start with a sport tie](http://127.0.0.1:4952/?route=tokyo&demo=yuna&hair=cascade). The demo starts silently with simulated power in **Rider front**. Press `C` for [Close follow](http://127.0.0.1:4952/?route=tokyo&demo=yuna&view=follow), again for **Drive side** and once more for **Chase**. Your stored rider stays unchanged.

To customize the V-Core top and Contour shorts, open [Yuna in the studio](http://127.0.0.1:4952/?route=tokyo&studio=fit&model=female&outfit=contour). **Rider** offers **Sculpt**, **Waves**, **Sport tie** and **Side-swept** fringe. In **Kit** choose **V-Core + Contour** or the original **Hardtop**, set shorts color and length, then **On bike** to see the fit in motion. The portrait uses the same head as the helmet view. Snow goggles stay on in powder.

In [Under helmet](http://127.0.0.1:4952/?route=tokyo&studio=ride&model=female&outfit=contour&helmet=tie), select **Ponytail**, **Braid** or **Low bun** to gather your hair on the bike. Switch to **Portrait** to see the original cut. **Same** follows your main hairstyle. The setting hides for a bob or short cut and returns with longer hair. **Hair** in the library transfers both choices. Try [a braid in Close follow](http://127.0.0.1:4952/?route=tokyo&demo=yuna&view=follow&helmet=plait).

## Compare a fit

Open [Yuna’s draft](http://127.0.0.1:4952/?route=tokyo&studio=shape) or go to **Rider → Sculpt rider**. Start with the six **Body** sliders, then try **Face** to adjust cheekbones, jaw, nose, smile and iris color. Tap a number to reset that value. **Reset** affects just the visible section.

Select **Set reference**, make an edit and hold **Hold to compare** to see the reference without advancing the pedals. In **Lighting**, rotate the light or try the side and rim presets. **Clay** shows the shape in grayscale. **Views** shows the same moment from six directions. Pick a tile to pause there. The fourth tile looks up at the jaw in a portrait or shows the back in a full-body view. Save a card to keep the light and pose. Only your rider settings go into a ride.

## Try four pedal rhythms

[Open the riding preview](http://127.0.0.1:4952/?studio=ride&model=female&outfit=contour&hair=cascade). In **Kit → On bike** try **Coast**, **Tempo**, **Big gear** and **Sprint**. Set the power and cadence separately, or press **Auto RPM** to estimate cadence from power. With Auto RPM on, the crank slows to rest at zero watts and the wheel coasts. Press pause to compare the same crank angle at different loads. These controls only animate the preview. They send no trainer commands.

Hold cadence at **76 rpm** and switch from **55 W** to **275 W**. Watch the front of the thigh load first, then the back of the thigh and calf. Switch to **Coast** while moving. Tension fades as the wheel and loose hair continue moving. [How the rider simulation works](docs/RIDER-DYNAMICS.md)

## Make your first rider

Open **Rider & bike → Library** at home or while paused. In the local player, [start with Mina](http://127.0.0.1:4952/?route=tokyo&studio=library&model=female&outfit=tank). The game opens a draft. Your saved rider stays available if you cancel.

1. Pick **Iris** in the card row. Select **Hair** to try her ponytail on Mina. Add **Kit** and **Shoes** separately. Each item keeps Mina’s face, build, height and skin tone. **Use rider** loads the complete card.
2. Pick **Pose** for the saved warm-up. Drag **Movement** or press play. In **Kit → On bike**, you can preview 0–500 W and stop the pedals at any crank angle. The preview runs independently of your trainer and ride log.
3. Give the draft a name and select **Keep card**. This creates a copy in this browser. The arrows above the portraits switch pages. **Remove** asks for a second click. **Save** at the bottom changes the rider for your rides. **Cancel** restores the previous rider and keeps any cards you explicitly added.
4. Open **Character sheet**. Choose **Studio** or **Lineup** for a PNG, pick any image under **Items**, or save the current **Scene**. **Export ZIP** includes the selected sheet, views, parts, local indexes and `pelagic.json`. Use **Open settings** with the ZIP or JSON to restore the draft. Unpacking is optional.

The browser stores cards per address. Save a file before switching devices, ports or browsers. A card contains a name you choose, appearance, gear and studio pose. It does not contain workouts or device identifiers. Check the name before sharing a file.

## Five new courses in Horizon

Select **Routes** on the home screen. New York, Seoul, Tokyo, Zion and Yosemite each include a 24-second tour. Use **Set start point**, then **Demo ride**. Press `N` for the next stop, `V` to change the light and `Space` to brake. Pause to switch courses without clearing the log. These are indoor simulations. Parts of the real Sumida terrace prohibit cycling. Open **Data and licences** for provenance and downloads.

For a direct start, open [the fountain in Seoul](http://127.0.0.1:4952/?route=seoul&scene=2) or append `?route=seoul&scene=2` to the local game address. The second of five Seoul scenes opens at the fountain. Replace `seoul` with `nyc`, `tokyo`, `zion` or `yosemite` and choose a scene from 1 to 5. Starting a ride still requires your selection. **Ride settings → Neural lighting & detail** is available on supported High and Native configurations.

## Where to play

- **Previous public editions** · [Play Horizon](https://keeneye7.github.io/pelagic/) or [open the 1.0 archive](https://keeneye7.github.io/pelagic/v1/). English opens by default. Select **한국어** on the first screen to switch languages.
- For offline play, open the standalone `Pelagic.html` in desktop Chrome.
- For the local player, unzip `Pelagic-Group.zip` or `Pelagic-play.zip` completely. Use Node.js 22.12 or later and open `Play Pelagic.command` on macOS or `Play Pelagic.cmd` on Windows. No other packages are needed.
- From a terminal, run `node tools/serve.js` in the player folder and open [Grand tour](http://127.0.0.1:4952/?route=tour). Use the address shown in the terminal if the launcher selected another port. Stop the server with `Ctrl+C` after closing the tab.
- A source checkout needs `npm ci` and `npm run build` first. Serve `dist/` through the local server.

WebGL 2 is required. For a steadier ride, lower the quality and enable **Reduce visual effects** in **Ride settings**. Ride audio starts after your input.

## Choose a starting point

**2 min preview** moves through 19 scenes in the game. Select a scene on the strip, or use `←` and `→`. Pause with `Space` or `P`, change the camera with `C` and toggle the controls by pressing `H` or tapping the scenery. `Esc` returns home.

| Scene | Landscape |
| --- | --- |
| 1–3 | Verbier powder, the pass and a hairpin |
| 4–7 | Forest turn, village, protective gallery and winter road |
| 8–11 | Freeride, a snow jump, the volcanic island and a bridge at sunset |
| 12–15 | Water entry, sunset barrel, marine mist and a view inside the wave |
| 16–19 | Takeoff, clouds, high sunset and the return to land |

Choose **Set start point** or press `Enter`. Back on the first screen, choose **Demo ride** or **Connect trainer**. The × beside the chosen start restores the default. The preview sends no resistance commands. Every new ride begins with zero speed and a fresh log.

## Use a trainer or power meter

1. In desktop Chrome, open the HTTPS game or the local server. Wake the device, select **Connect trainer** and choose it in the browser. The game reads one Bluetooth Cycling Power or FTMS Indoor Bike Data source. A physical KICKR has not been tested.
2. Leave **Read only** selected while you check that power changes as you start and stop pedalling. A measured zero is different from signal loss. Cadence stays blank when unavailable.
3. Compatible FTMS simulation devices can opt into **Terrain resistance**. Start at a low grade scale. The game bounds commanded grade to −1.5% through +3.0%. Load varies with gearing and equipment. A grade accessory such as [KICKR CLIMB](https://support.wahoofitness.com/hc/en-us/articles/360000150379-KICKR-CLIMB-Grade-Simulator-Information-and-Setup) may move.
4. Use `R` or **Disable resistance** to request release before leaving. Pausing or ending a controlled ride requests flat terrain and a reset, which can clear the trainer timer. Closing the tab or losing Bluetooth can interrupt delivery. If the reset is unconfirmed, check the trainer directly.

## Controls

| Input | Action |
| --- | --- |
| `↑ ↓`, `W S` or `＋ −` | Adjust demo watts. Press `0` or tap the watts to coast, then repeat to restore power. |
| `← →` or `A D` | Move across the line, including with auto steer on. |
| `Space` | Jump on the coast, trail or surf. Hold to brake on road, freeride and snow descents. |
| `C` | Switch between chase, handlebar, cinematic, rider front, close follow and drive side views. |
| `V` | Change the light, mist, season or snowfall where available. |
| `N` | Advance to the next landscape on multi-section routes. |
| `H` or tap the scenery | Hide or restore the gauges. Resistance release stays accessible. |
| `F` · `M` | Toggle fullscreen or audio. |
| `P` or `Esc` | Pause to review settings, change route or finish a ride. |

**Switch course and keep log** continues your session. After **Finish ride**, choose **Save CSV** before closing or reloading the page. Speed, grade and distance are simulated.

## Return tomorrow

Pause and use **Save spot**. Next time, open **Select a route → Saved spot** from the same browser at the same address. It restores lap, section, location, camera and weather. **Replace spot** updates it. Use the bin icon to remove it. A local file may have browser-specific storage restrictions.

A saved spot contains no workout or Bluetooth connection. Export today's CSV separately.

Original code © 2026 Pelagic contributors · MIT. Derived from © swisstopo. USGS 3DEP. Contains modified Copernicus Sentinel data 2021, 2023, 2025. [Full credits](https://keeneye7.github.io/pelagic/credits.html) are also in `dist/credits.html` in the player.
