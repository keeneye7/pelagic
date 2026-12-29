# Pelagic · Atelier

**Studio archive · 1.1.0-preview.5 · Apple build 7** · [한국어](ATELIER.ko.md) · [Paceline](PACELINE.md) · [Player guide](../PLAY.md) · [Riding together](GROUP-RIDE.md)

![San Kim and Yuna, captured in the game](qa/atelier/portraits.jpg)

Watch the lower lids tighten as a rider accelerates. Look for the loose hair just above the brow. On the trail, follow the small wheel at the bottom of the derailleur as the suspension moves. These are useful ways to inspect this build while it runs.

## Take it for a spin

- **On a desktop** open `index.html` beside `Pelagic.html`. The first page is a lightweight gallery of game captures. **Customize in 3D**, **Inspect in 3D** and the ride links open the live game.
- **In the packaged local player** run `Open Atelier.command` on macOS or `Open Atelier.cmd` on Windows to start the server and open [Atelier](http://127.0.0.1:4952/atelier.html). The other localhost links here use that player's default port.
- **On the app** open **Rider & bike**. Choose a rider from **Library**. Use **Portrait** for lighting and expressions, **Kit** for clothing, or **Bike** for the garage. Existing saved profiles keep their settings.

| Try this | What to check |
| --- | --- |
| [Yuna at sprint effort](http://127.0.0.1:4952/?studio=portrait&rider=yuna&expression=sprint) | Switch to Rest and Tempo. Rotate to the profile and watch the jaw, lashes and cheek. |
| [San's Twin arch in Tokyo](http://127.0.0.1:4952/?route=tokyo&demo=san&bike=arch&paint=cobalt&view=drive) | Look between the two spars. Press `0` to coast. Press the up arrow to pedal again. |
| [Yuna on the Coil enduro](http://127.0.0.1:4952/?route=trail&demo=yuna&mtb=coil&paint=flare&view=drive) | Watch the fork open on a jump and compress on landing. |
| [Tour the coast together](http://127.0.0.1:4952/?route=coast&demo=san&team=pair&as=san&kit=tide) | Stay in front view to see the matching outfits and a passing glance on open stretches. |
| [Winter kit in powder](http://127.0.0.1:4952/?route=powder&demo=yuna&mtb=coil&paint=cobalt&view=drive) | Check the raised collar and folded sleeves. Choose **Kit → On snow → Keep my kit** to keep the base outfit. |

Demo links use simulated power. They do not pair a trainer or save a new rider. **Drive side** is camera six. It isolates the local rider for a clear view of the chain. Press `C` once from there to return to Chase. The others continue riding.

## Faces in motion

![From left to right, San in preview 4 and Atelier, then Yuna in preview 4 and Atelier](qa/atelier/faces.jpg)

Each adjacent pair shows the same character preset and camera angle. The first and third images are preview 4. Illumination and the lens changed along with the models. This comparison shows the overall effect of the release.

![San above Yuna. Each row runs from rest through tempo to sprint](qa/atelier/expressions.jpg)

**Rest · Tempo · Sprint** keep the studio light and camera fixed. The ride responds to effort over time. The face can stay warm after power drops. A hard effort changes the jaw, brow and lip opening, while the lens follows the eyes. These expressions are a visual interpretation of exertion. There is no camera, face tracking or biometric inference.

- **Shape and motion.** The existing fictional adult riders use a [GNM head](https://github.com/google/GNM/blob/main/gnm/shape/README_HEAD.md) fitted for Pelagic. Three sparse expression fields include surface strain along two axes. Their combined asset is 52,064 bytes. Smiles, blinking, breathing, muscle tension and small gaze shifts can occur together. Local partners can briefly acknowledge one another on suitable terrain. Reduced motion suppresses the gesture.
- **Skin.** The [dynamic wrinkle study](https://studios.disneyresearch.com/2024/04/26/fast-dynamic-facial-wrinkles/) informed the compression model. A 6 mm neighbourhood supplies a local tangent frame. Skin folds react to strain. The pore field also controls oil and microrelief. Anisotropic lip grooves, sweat, stubble and variation in cheek colour respond separately. The [skin lighting literature](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-14-advanced-techniques-realistic-real-time-skin) informed a depth-aware, 16-sample estimate of diffuse light spread in the studio.
- **Eyes.** Each fitted eye has its own focus vector. Refraction places the iris below the highlight. The bright crescent follows the key light. A 40-point loop per eye drives the tear line and lashes. See [eye capture](https://studios.disneyresearch.com/2014/11/19/high-quality-capture-of-eyes/) and [eye rigging](https://studios.disneyresearch.com/2019/05/06/practical-person-specific-eye-rigging/).
- **Silhouette.** In a full-colour portrait at 684 render pixels high or greater, [curved point-normal edges](https://www.cs.jhu.edu/~misha/ReadingSeminar/Papers/Vlachos01.pdf) smooth the cheeks, ears, jaw and nose. The eyelids and collar retain their landmark positions. Fine brow hair, the roots of exposed parts and [vellus hair](https://vgl.ict.usc.edu/Research/PeachFuzz/) follow the moving skin. The eye plane remains sharp while the 14-sample lens gently defocuses more distant strands.
- **Riding.** The head, expression controls, skin and eyes travel with the rider. The studio's extra surface samples, facial fibres and depth-of-field pass switch off. Hair follows the shoulder in a vertex shader with the same deformation for colour and shadow. The Apple app renders the ride through Metal and uses WebGL in the editor.

Epic's [mobile detail guidance](https://dev.epicgames.com/documentation/en-US/metahuman/platform-support-and-lod-specifications-for-metahumans) informed the separation of portrait and ride costs. The implementation is Pelagic's. No Epic assets, runtime, scanned person or private photo are included. Hair clumps and the region around the mouth can still look synthetic, especially in profile. Visual equivalence to live footage has not been established.

## Two bikes per rider

Pick a road frame and an MTB in **Bike**. Save them together. Choose **Bike for paved roads** to ride an MTB through town. Trail and transformation routes automatically use the MTB rig. Older cards start with the Air trail and keep the saved road model. In a private room your choices remain local. Peers see a preset rider. No face file or custom measurements are sent.

![Four road frames, three mountain frames and a close-up of the drivetrain](qa/atelier/frames.jpg)

| Frame | What changes | Front / rear travel | MTB crank |
| --- | --- | --- | --- |
| Aero | Shaped tubes, dropped stays and deep rims | Rigid | — |
| Summit | Slender tubes and low-profile climbing wheels | Rigid | — |
| Gravel | Wider tires, tan sidewalls, straps and frame bag | Rigid | — |
| Twin arch | Split upper structure, open centre and five-blade wheels | Rigid | — |
| XC hardtail | Compact rigid rear triangle and a short fork | 101 / 0 mm | 170 mm |
| Air trail | Low pivot and horizontal damper | 128 / 102 mm | 165 mm |
| Coil enduro | Tall fork, upright spring, deeper tread | 158 / 133 mm | 155 mm |

The seven models use original profiles, swept in millimetres. The frame, wheel and drivetrain geometry carry no brand markings. Pelagic remains in the interface and team kit. The material distinguishes painted tubes, brushed alloy, carbon, fabric and rubber.

![The same Coil enduro extended and at full travel](qa/atelier/travel.jpg)

**[Open the suspension bench](http://127.0.0.1:4952/?studio=bike&mtb=coil&paint=flare&travel=test)** and move the two sliders independently. The rear triangle rotates around its pivot. One end of the shock follows that arc. The fork slides along its axis. Chassis tilt, rider and crank move together while the tires meet the local ground plane. XC has no rear slider travel. Close the bench to restore automatic response. This control only affects the preview.

The [suspension geometry](https://enduro-mtb.com/en/mtb-suspension-kinematics/) and [shorter cranks](https://canfieldbikes.com/pages/mtb-crank-chainring-faq-canfield-bikes) informed the visual rig. These dimensions describe the game model. They have no effect on trainer resistance, rider power or scoring.

**Drive** shows the chain, two pulleys and twelve rear sprockets. The cage keeps the visual path aligned to an even number of links at 12.7 mm pitch while the wheel moves. Teeth and rollers are phase matched. Coasting disengages the chain from the spinning wheel. The current gear stays fixed.

![Drive side in Tokyo, on a trail, on a coastal road and on the snow](qa/atelier/side.jpg)

## Checks and limits

The source checkout includes `npm run verify` and `npm run audit:frames`. The latter checks the modeled frame, fork and moving link against a rotating tire envelope and the chain path. It checks four rigid bikes once each, then 17 simultaneous compression levels at 17 steering angles on each MTB. Across 871 poses the smallest reported tire gap was 5.37 mm on Gravel and the smallest chain gap was 3.60 mm on Aero and Summit. These tests cover specific contacts in the model, not a structural or safety assessment.

- **Face.** A sweep of 12 fitted heads and 16 combinations of the cheek, jaw, nose and smile extremes, with all three expression fields applied, showed no reversed triangles. Packing mobile vertices together reduced Yuna's high-detail position and normal update from 455,568 to 146,520 bytes. The four matched captures of both riders at rest and effort were byte-identical before and after that packing change.
- **Rides.** The browser checks rendered 1,477 frames across all 16 courses with camera, bike and clothing changes. Three repeated editor cycles settled at 299 geometries, 87 textures and 93 programs on the test browser. These are resource counts, not a frame rate.
- **Apple.** Both Metal targets compiled 328 programs. Nine pose comparisons agreed within 0.00000006 m. Separate simulator tests exercise portrait editing, manual suspension travel, the side camera, thermal kit, pause, save and language controls. The screenshot check rejects an empty central image even when the HUD is visible. No physical-device performance or live trainer session is claimed for this preview.

The [research register](atelier-sources.csv) records the references, the experiment and its limits for each decision. The only images in this note are renders of the game's own fictional people and original equipment.
