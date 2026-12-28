# Pelagic · Horizon preview · Player guide

[Play online](https://keeneye7.github.io/pelagic/) · [한국어](PLAY.ko.md) · [Production notes](https://keeneye7.github.io/)

Choose **Try without a trainer** to get moving. The bike steers for you. From Grand tour, press `N` for the ocean, `N` again for flight and once more for the snow. Press `C` twice from chase view on the water to see the wave from the side.

## Five new courses in Horizon

Select **Explore 5 new routes** on the home screen. New York, Seoul, Tokyo, Zion and Yosemite each include a 24-second tour. Use **Set start point**, then **Try without a trainer**. Press `N` for the next stop, `V` to change the light and `Space` to brake. Pause to switch courses without clearing the log. These are indoor simulations. Parts of the real Sumida terrace prohibit cycling. Open **Data and licences** for provenance and downloads.

For a direct start, open [the fountain in Seoul](https://keeneye7.github.io/pelagic/?route=seoul&scene=2) or append `?route=seoul&scene=2` to the local game address. The second of five Seoul scenes opens at the fountain. Replace `seoul` with `nyc`, `tokyo`, `zion` or `yosemite` and choose a scene from 1 to 5. Starting a ride still requires your selection. **Ride settings → Neural lighting & detail** is available on supported High and Native configurations.

## Where to play

- [Play Horizon](https://keeneye7.github.io/pelagic/) or [open the 1.0 archive](https://keeneye7.github.io/pelagic/v1/). English opens by default. Select **한국어** on the first screen to switch languages.
- For offline play, open the standalone `Pelagic.html` in desktop Chrome.
- For the local player, unzip `Pelagic-play.zip` completely. Use Node.js 22.12 or later and open `Play Pelagic.command` on macOS or `Play Pelagic.cmd` on Windows. No other packages are needed.
- From a terminal, run `node tools/serve.js` in the player folder and open [Grand tour](http://127.0.0.1:4865/?route=tour). Use the address shown in the terminal if the launcher selected another port. Stop the server with `Ctrl+C` after closing the tab.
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

Choose **Set start point** or press `Enter`. Back on the first screen, choose **Try without a trainer** or **Connect trainer**. The × beside the chosen start restores the default. The preview sends no resistance commands. Every new ride begins with zero speed and a fresh log.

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
| `C` | Switch between chase, handlebar and cinematic views. |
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
