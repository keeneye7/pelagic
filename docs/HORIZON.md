# Pelagic Horizon · Five rides through changing light

**1.1.0-preview.2 · 28 December 2026**   [한국어](HORIZON.ko.md) · [Rendering](RENDERING.md) · [Verification](VERIFY-HORIZON.md) · [Source ledger](horizon-sources.csv)

![Seoul and Tokyo above New York, Zion and Yosemite](horizon.jpg)

Start under Banpo Bridge. The concrete ceiling fills your view, a line of coloured water opens to the right and the far bank appears between the piers. When you ride out from underneath the deck, the road catches the sky again. This was our test for Horizon. Could a bridge feel like a place even if you turned the gauges off?

## Choose a view

[Play Horizon in your browser](https://keeneye7.github.io/pelagic/), open the standalone player from the [release](https://github.com/keeneye7/pelagic/releases/tag/v1.1.0-preview.2) or build the checkout. Pick **Explore 5 new routes**, select a course, then **24 sec preview** and **Set start point**. Start a fresh demo with **Try without a trainer**. To ride from the trailhead, go straight from the course selector to the demo.

[The interactive field notes](https://keeneye7.github.io/#rides) (also available as `Horizon.html`) pair the film with the game's own course geometry. Choose a thumbnail to change the starting scene. The graph lets you inspect the grade at other points without changing that start. The **CC** button follows the language you select. The comparison slider covers five changes since the first preview, six early studies and four views from 1.0. The left and right cameras share their station, clip, clock, power and number of simulation steps. Changes include scenery and post-processing.

| Film | Ride | Centreline | Sections | Append to the local game URL |
| --- | --- | ---: | ---: | --- |
| 00:00 | New York · alongside the subway | 5.981 km | 7 | `?route=nyc&scene=4` |
| 00:24 | Tokyo · a train across the Sumida | 4.441 km | 10 | `?route=tokyo&scene=3` |
| 00:48 | Zion · red sandstone from the bars | 9.894 km | 6 | `?route=zion&scene=2` |
| 01:12 | Yosemite · granite walls | 20.338 km | 8 | `?route=yosemite&scene=2` |
| 01:36 | Seoul · Moonlight Rainbow Fountain | 8.675 km | 10 | `?route=seoul&scene=2` |

`scene=1` through `scene=5` selects a shot from that route. Use `&lang=ko` for Korean. The link picks a location, view, atmosphere and scene clock. Workout time, distance, speed, power and trainer state do not come from the film. Hold `Space` to brake. `C` changes camera, `V` changes light and weather, `N` jumps to the next section and `H` hides the gauges. Pause with `P` before switching courses to keep one workout.

These are **five separate choices** totalling 49.329 km on the map. Yosemite joins its own end. The other four use a short transition to restart. The existing Grand tour keeps its seven legs. The new rides use the same 120 Hz cycling simulation, adaptive lead rider and optional power input. A line through a bend can be shorter than the map centreline. [At 190 W](qa/horizon/geography.json) the sum of five independently integrated wheel paths was about 49.236 km.

## Five details to look for in the second preview

| Place | First preview | Current | Watch for |
| --- | --- | --- | --- |
| Jamsu Bridge | [Before](plates/banpo-before.jpg) | [After](plates/banpo-after.jpg) | The water breaks apart at the top of its arc. Finer drops fall short of the jet and drift across the railing. |
| Plymouth Street | [Before](plates/shops-before.jpg) | [After](plates/shops-after.jpg) | A wheel hangs in a bike workshop. Across the street, bread lines the illuminated shelves. Both interiors are fictional. |
| Sumida Park | [Before](plates/spring-before.jpg) | [After](plates/spring-after.jpg) | Ride into the sunset with `?route=tokyo&scene=5`. Look for lanterns reflected in the puddles among the petals. |
| Three Brothers | [Before](plates/granite-before.jpg) | [After](plates/granite-after.jpg) | Fractures cut across darker streaks left by seasonal runoff. |
| Zion Canyon | [Before](plates/strata-before.jpg) | [After](plates/strata-after.jpg) | The slope of the sandstone beds changes at each outcrop. The [riverbank mask](qa/horizon/zion.json) leaves the water clear of shrubs. |

## What made each place different

**[New York](../tools/atlas/nyc/README.md)**. Follow the piers to DUMBO. Streets narrow into a canyon of brick, loading bays, lintels and metal shutters. The subway follows Manhattan Bridge and the ferry cuts a moving trail across the river. From the bridge the first study left the far bank too empty. We used a separate [street centreline extract](../tools/atlas/nyc/EAST-RIVER.md) to place the viaduct, Pike Street and the planted waterfront. The traffic, interiors and street furniture are authored. [Early study](plates/nyc-before.jpg) · [New view](plates/nyc-after.jpg)

**[Tokyo](../tools/atlas/tokyo/README.md)**. The silhouettes of Asakusa and the Skytree stand on opposite sides of the Sumida. We used Project PLATEAU geometry from Taitō and Sumida, then built the railway, bridgework and flowering canopies. The position of the passing train drives the rail sound. Location and timing of petals vary with wind and the game clock. [Early study](plates/tokyo-before.jpg) · [New view](plates/tokyo-after.jpg)

**[Zion](../tools/atlas/parks/README.md)**. The road follows the Virgin River. Red mineral layers, long erosion marks and the direction of light distinguish sandstone from the grey walls of Yosemite. A directional horizon field computed by [a C++ tool](../tools/atlas/parks/horizons.cpp) lets a neighbouring ridge cast shade without modelling every distant rock. [From the handlebars](plates/zion-after.jpg)

**[Yosemite](../tools/atlas/parks/README.md)**. The continuous loop joins 37 selected road segments. Across both parks, six one-metre USGS elevation tiles feed four-metre runtime fields. Eighteen four-band NAIP extracts supply colour and a vegetation prior. The forest has 101,131 conifers including 72,371 procedural additions. We [checked their placement](qa/horizon/pines.json) against streams, the riding surface and wayside structures. The count describes the simulation. [Early forest](plates/yosemite-before.jpg) · [New view](plates/yosemite-after.jpg)

**[Seoul](../tools/atlas/seoul/README.md)**. An Overture and OpenStreetMap route crosses the lower Jamsu deck and turns west towards Ichon. We based the fountain on [the city's description](https://hangang.seoul.go.kr/www/contents/856.do?mid=536). Its 380 jets take their launch speed and direction from 38 pump groups. A pressure change affects newly emitted water. Earlier droplets keep their trajectory. The upper deck, changing illumination and staged jets give a different view from the riverside path. [Early study](plates/seoul-before.jpg) · [New view](plates/seoul-after.jpg)

**Indoor simulation only.** Seasons, building materials, bridge grades, passage rights and train movements are adapted. Parts of the real [Sumida terrace prohibit cycling](https://www.spt.metro.tokyo.lg.jp/tosei/hodohappyo/press/2021/07/29/01_05.html). City heights are relative to the modelled river. Park heights follow the adapted terrain. No route is a navigation aid.

## Research that changed the game

The [51-entry research ledger](HORIZON-LOG.ko.md) separates direct observation, creators' descriptions and technical documentation. Its [machine-readable version](horizon-sources.csv) records the source, test and limitation for each entry. Examples include the [window study on X](https://x.com/quaternius/status/2039116069650956458), [a developer's interior mapping discussion](https://www.reddit.com/r/threejs/comments/1tnh4ib/pbr_interior_mapping_shader/) and [Arm's guide to aligned reference captures](https://github.com/arm/neural-graphics-model-gym/blob/main/docs/nss/nss_data_capture_guide.md). Community comments helped form questions. We checked access, datasets and technical behaviour against primary sources or local tests.

* The [renderer](RENDERING.md) has two original networks trained exclusively on our own render passes. They estimate occlusion, bounced colour and how much existing detail to reuse. No NVIDIA DLSS 5 software or weights ship with Pelagic. We found no public integration for an ordinary Mac WebGL 2 browser.
* At 1080p the [detail pass](qa/horizon/full.json) reduced luminance RMSE by 7.25% against a matched 4K reference. Thin edges sometimes softened. In [480 lower-resolution frames](qa/horizon/movement.json) the change from one frame to the next had 7.62% less error. These are errors relative to a more expensive render of our own game. They cannot establish resemblance to photographs.
* In the field notes, open **One frame, three ways** to inspect lossless crops of 18 views reserved for testing. After tone mapping, [LDR-FLIP at 67 pixels per degree](qa/horizon/flip-test-67.json) decreased 2.68% on average. At the breaking wave it increased 0.12%. [The experiment](RENDERING.md#after-tone-mapping) also includes a second viewing distance.
* At high refresh rates, rounded timestamps could present the same bike position twice. We [sampled between simulation ticks](RENDERING.md#a-moving-bike-on-a-fast-screen) and checked 14,293 calls to the renderer with the dashboard on. The picture follows by about 8.33 ms. The workout stays on its original clock.
* A [wet-road test](qa/horizon/reflections.json) rejects false reflections in open sky. A [water-only test](qa/horizon/rivers.json) advances the clock for two seconds with the camera, ferry, train and reflection view held still. Absolute changes above 0.25 on a 0–255 luminance scale occurred in 92.2%, 92.4% and 94.1% of the New York, Seoul and Tokyo masks.
* We checked 25 preview starts and 18 switches within a workout. Enter key repeats and credit links no longer start a ride. The last partial CSV row retains the last ridden grade and course through a switch. Loss of telemetry clears the resistance opt-in even when a blur or pause arrives first. Equipment tests use a virtual trainer. Physical KICKR hardware remains unverified.

[Rebuild and audit](VERIFY-HORIZON.md) · [Geodata terms](../tools/atlas/README.md) · [Credits and source downloads](../public/credits.html#atlas) · [Reusable route study](../skills/ride-studio/references/atlas.md) · [Reusable rendering check](../skills/webgl-motion-review/references/learned-renderer.md)
