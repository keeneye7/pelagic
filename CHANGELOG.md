# Pelagic release notes

[Web player](https://pelagic-ride.vercel.app/) · [Production notes](https://keeneye7.github.io/) · [한국어 제작 노트](https://keeneye7.github.io/?lang=ko)

## Across Korea · 2026-12-31

- Ride Incheon to Busan in 27 consecutive stages. The Korea browser includes 18 courses, 87 stages, 32 Seoul landmarks and a club of 24 people across five roles.
- Compare the [Ihwaryeong descent, Jeju coast and Bukhan reservoir](docs/korea/wayside.ko.md). The original cycling worlds use selected parts of the road and lighting work. Wave and cloud looks are preserved.
- Use WebGPU on supported devices or WebGL 2. The home screen, trainer controls, bookmarks, rain and aerial cameras are included. See [the iPad guide](apple/README.md).
- [Render checks and limitations](docs/korea/landscape.ko.md) · [Map data and credits](docs/KOREA-DATA.ko.md)

## 1.1.0-preview.6 · Paceline · 2026-12-29

[Tokyo and pair riding](docs/PACELINE.md) · [한국어](docs/PACELINE.ko.md) · [Build ThreeRT](threert/README.md)

- Tokyo tracks each rider and the rotation of the spokes in the WebGL and Metal players. Depth samples keep passing railings and road markings from bleeding across the wheels. Reduced motion skips the effect.
- On [Surf](https://keeneye7.github.io/pelagic/?route=surf&team=pair&as=san&order=follow&kit=tide&renderer=webgl&lang=en), each board leaves a wake at its own speed. As a rider slows, foam stays where the board passed and disperses over the next two seconds. Changing partners or jumping to a new location clears the affected trail.
- [GitHub Pages](https://keeneye7.github.io/pelagic/?route=tokyo&team=pair&renderer=webgl) uses Three.js r188 with WebGL 2 throughout each ride. The ThreeRT browser comparison is a separate build. Older links and stored preferences cannot enable it on the public site. The [journal](https://keeneye7.github.io/#pair) shares the rider, position and matching kit.
- Ride Tokyo from Sumida Park. Add optional streaming geometry on WebGPU or build a dedicated ThreeRT player for Apple Silicon with a read-only power meter bridge. The standard 16-course WebGL player remains available.
- Set the riding order for San and Yuna, match their jerseys and change the lead with the arrows or `Q`. A virtual follower traces your turns by distance. The preview and the chase camera show the same order.
- Choose four instrument colours and see the distance to the next landmark. The English and Korean controls resize for touch, narrow screens and larger numbers.
- Run three timed classes on the room server with optional instructor and club registration, preset cues, responses and reconnects. Class controls leave trainer control and workout recording with each rider.
- Apple build 8 brings the new pair, controls, class client and Tokyo route refinements to the existing iPhone and iPad Metal renderer.

## 1.1.0-preview.5 · Atelier

- Compare resting, tempo and sprint expressions. Choose from seven original frames, keep separate road and mountain bikes and inspect the drivetrain and suspension.
- Apple build 7 includes the studio, drive-side camera and seasonal kit. [Atelier notes](docs/ATELIER.md)

## 1.1.0-preview.4 · Riding together

- Match San and Yuna, build a group of up to eight with 24 selectable club members and join six-person rooms on a self-hosted server. Apple build 6 supports the room client. [Group riding](docs/GROUP-RIDE.md)

- Added [San Kim](docs/SAN.md), Face 06, Ripple hair and the Eclipse colorway. Starter previews are independent of the saved rider.
- Added [a rendering study](docs/RENDERING.md#snow-surf-and-ravine) with fixed-camera comparisons, GPU samples and separate foam, snow and Yosemite waterfall experiments. These experiments stay out of the default game.

## 1.1.0-preview.3 · Rider Studio

- Build 5 for iPhone and iPad runs the same 16 routes offline with a Metal renderer, a MetalFX Endurance mode on supported devices and an optional native Bluetooth trainer connection. The HUD and ride controls follow the safe area as the phone rotates. Read the [first ride guide](apple/README.md).
- Build a rider from five starter cards. Try hair, kit, shoes, poses and bikes separately. Store snapshots locally and move a draft with a Pelagic ZIP or JSON file.
- Ride with Yuna in a cross-back Hardtop and cycling shorts. Compare loose waves and a sport tie on the same 3D head. Use Rider front and Close follow on all 16 courses.
- Keep a separate helmet hairstyle. Ride with a ponytail, braid or low bun and keep the original portrait. The strap fits the selected jaw. Existing rider files keep their original choices.
- Shift weight out of the saddle under load and lower the torso at sprint cadence. Compare matched crank angles with independent power and cadence in the studio.
- Look through approaching bends and down towards landings. Blend the freeride bike and trailing camera onto the runout. Keep takeoff and landing impulses out of interpolated air frames.
- Keep the camera, rider profile, animations and local rendering independent of trainer control. See [the studio guide](docs/RIDER-STUDIO.md) and [the surface bake](tools/rider/README.md).

## 1.1.0-preview.2 · Horizon · 2026-12-28

[Horizon journal](https://keeneye7.github.io/pelagic-horizon.html) · [Download this build](https://github.com/keeneye7/pelagic/releases/tag/v1.1.0-preview.2) · [Play 1.0](https://keeneye7.github.io/pelagic/v1/) · [0.9 → 1.0 notes](https://keeneye7.github.io/pelagic-1.0.html)

- Give DUMBO two open shops, add droplets and mist to Banpo, and follow the Sumida lanterns at sunset. Add fractures and runoff to Yosemite, vary the sandstone beds in Zion and clear shrubs from the Virgin River.
- Fit a 1,384-parameter detail model on 201 views. Measure the post-processed frame against a supersampled reference at two viewing distances. [See the results](docs/RENDERING.md#after-tone-mapping) including where error increased.
- Update the two-minute film and add selectable English and Korean titles. The companion now includes 15 matched pairs, 18 three-way detail comparisons and 51 searchable studies.
- Smooth live camera and wheel motion between 120 Hz physics ticks. The picture follows by one tick. Trainer input, workout distance and CSV keep their original timing.
- Include reproducible checks for the riverbank, chapter links, captions, language changes, small screens and final colour output. [Repeat the tests](docs/VERIFY-HORIZON.md).

[한국어 제작 노트](docs/HORIZON.ko.md) · [Field notes](docs/HORIZON.md)

## 1.1.0-preview.1 · Horizon · 2026-12-28

This development build was local. Preview 2 is the first public Horizon build.

- Add five mapped rides in New York, Tokyo, Seoul, Zion and Yosemite. Their 41 sections span 49.329 km of centreline. Every course has five selectable scenes and a 24-second preview.
- Render moving river reflections, bridge traffic, passing trains, ferries, pedestrians, blossom, a fountain, rock strata and a larger forest. Use positional game sound and atmospheric light in the same scene clock.
- Train two small WebGL 2 networks for indirect light and fine detail. Include source, generated coefficients, reference measurements and parity tests. This preview uses no NVIDIA DLSS components.
- Keep repeated Enter presses and credit links from starting a ride. Preserve the last ridden segment and grade across a paused switch. Clear resistance opt-in when an expired sensor feed and a pause coincide.
- Add a bilingual film companion, data preparation tools, a [research log](docs/HORIZON-LOG.ko.md), [field notes](docs/HORIZON.md), [test procedures](docs/VERIFY-HORIZON.md) and two new guides in the existing skill pack.

[한국어 제작 노트](docs/HORIZON.ko.md) · [Data notices](public/credits.html#atlas)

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
