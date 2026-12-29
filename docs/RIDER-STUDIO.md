# Rider Studio · developer notes

[English play guide](../PLAY.md) · [한국어 사용법](../PLAY.ko.md) · [Research ledger](RIDER-RESEARCH.ko.md) · [Bake the surfaces](../tools/rider/README.md)

![Yuna with two hairstyles at the same camera angle and crank position](qa/riders/yuna.jpg)

## From a card to a ride

With the local player running at its default port, open [a fitting session](http://127.0.0.1:4952/?route=tokyo&studio=fit&model=female&outfit=contour). In the Library, selecting a card sets a source. **Use rider** copies that rider and pose. Individual buttons copy only hair, kit, shoes, bike or pose. **Keep card** adds a snapshot. **Save** changes the active rider. Cancel restores the entering rider, retaining any explicitly kept cards.

The demo links start a silent simulation with a starter rider. Try [Yuna](http://127.0.0.1:4952/?route=tokyo&demo=yuna) and [Yuna with a sport tie](http://127.0.0.1:4952/?route=tokyo&demo=yuna&hair=cascade) in Tokyo. The demo uses simulated input and starts in the rider-facing camera. Use `C` for chase, handlebar, cinematic, front and close follow views. Add `view=follow` to the demo for a closer three-quarter view from behind. The camera adjusts to stature, speed, road width and bank. Choose the Korean UI with `lang=ko`.

## Avatar and motion

- Six face choices per model, four builds, eight skin tones and heights from 150 to 205 cm. The [fifth face](CAMELLIA.md) and [silhouette offsets](../src/sculpt.js) are independent. Head and clothing meet at 121 paired collar points. The hand and cleat targets follow the handlebar and cranks.
- [San Kim](SAN.md) starts in the Eclipse jersey with a short Ripple cut. His Face 06 has a distinct jaw, brow and eye contour. The controls for face, kit and hair work separately.
- Yuna starts in a V-Core top and Contour cycling shorts. The [riding simulation](RIDER-DYNAMICS.md) combines muscle activation, elastic skin, four fitted cloth panels and detailed folds from the existing cache. It reads the pose and never changes the workout. Select **Kit → Hardtop** to change just the garment. The complete **Tempo** look also styles the face, fringe, hair and fabric. A city outfit, a training set, a two-piece and a race jersey are separate choices.
- The two long styles share the same face. The standing mesh transports a front lock from head space to torso space. With a helmet, the nape follows the head, a narrow elastic follows the tie, and separate waves carry bends toward the tips as wind and lean change. During a ride each longer style has independent guides with pinned roots, gravity, drag, angular damping and back contact.
- **Under helmet** changes only the riding cut. [Preview a tie](http://127.0.0.1:4952/?route=tokyo&studio=ride&model=female&outfit=contour&helmet=tie) or [start with a braid](http://127.0.0.1:4952/?route=tokyo&demo=yuna&view=follow&helmet=plait). Use `helmet=tie`, `helmet=plait`, `helmet=bun` or `helmet=sameHair` on a studio draft or demo. The crop and bob ignore this choice. Library hair transfers carry it with the original cut.
- The strap follows a radial profile of the jaw sampled on the neutral face when the helmet is built. The rear coil sits under the adjuster. A braid and ponytail use the same moving elastic anchor as the sport tie. The tied waves fan out below the shoulder blades.
- Drop earrings, necklaces and cycling lenses can be changed separately. The powder helmet always includes goggles. A race kit adds a shell on cold or trail variants. The city skirt opens into separate panels over cycling shorts on the bike.
- All graphics use local assets. The cloth optimizer prepares the fine fold cache offline. Contact, slip and stretch are solved during each ride. Player height, build and cosmetics are visual settings and never set power, resistance or workout totals.

## Shape and lighting

Open [Yuna’s draft](http://127.0.0.1:4952/?route=tokyo&studio=shape) or choose **Rider → Sculpt rider** with any model. This link compares the starter with zero offsets. Opening the panel by hand records the current draft as the reference. Hold the comparison button with a pointer, Space or Enter to pause and check the reference. **Set reference** remembers the current shape and iris, or just the light on the Lighting page. **Undo** tracks the last 32 edits while the panel is open.

1. Start with a build. The shoulder, upper arm, waist, hip, thigh and calf controls adjust the silhouette over the same skeleton. Their values from −100 to +100 are relative offsets. They have no physical units.
2. Adjust cheekbones, jaw, nose, smile and iris in **Face**. In **Lighting** choose soft, side or rim light and rotate it independently of the camera. A saved card keeps the rig and its azimuth. **Clay** is temporary.
3. Use **Views** to capture six directions from the same pose. Pick a tile to stop on that frame. **Update views** takes another sample. Portraits include a low angle for the jaw. In full-body and riding scenes, that angle becomes a rear view for checking the helmet and hair.
4. Borrow body or face settings separately in **Library**. The original build, identity, height and kit stay on the receiving rider.

[Yorozu’s breakdown](https://x.com/eichiyorozu/status/2137189923937734704) identified the GNM starting surfaces. [Ahuang](https://x.com/handsomehuang01/status/2135493040777404497) described checking materials with three fixed lights and [KORO](https://x.com/korodesign/status/2136243192861483401) compared six uncolored views. Pelagic adapts these checks for real-time riding. The underlying [preparation script](../tools/rider/forms.py) fits sparse local fields offline. Each edit starts at the bind surface. Seams and fabric grain stay in pattern space. Four relative mesh corrections with matching normals follow elbow and knee flexion. Insulated shells grade their own patterns around the same anchors. These are visual approximations. No user photograph, face tracking, anatomy scan or runtime FEM solver is required.

## Power, cadence and posture

The road view samples two points ahead at distances scaled by current speed. The near line leads the neck. The iris picks up the next turn before the shoulders turn. Angles are computed from relative coordinates in the bike’s frame. The look stops at the end of an open descent or snow run. Returning to the studio resets the eye direction. Reduced motion limits the extra head rotation.

The freeride pitch and chase camera estimate touchdown from clearance and vertical speed relative to the moving trail. The rendering clock handles the velocity impulses at takeoff and landing separately. The 120 Hz ride, measured watts and session log are untouched.

Try the [pedaling preview](http://127.0.0.1:4952/?studio=ride&model=female&outfit=contour&hair=cascade). In automatic mode the studio shares the simulator’s power-to-cadence estimate. The manual range is 0–150 rpm and the preview power range is 0–500 W. The integrated crank and wheel clocks run independently of portrait time. A saved cycling pose may contain a manual cadence and a `spin` sample. Old cards use their original time-to-phase equation.

The renderer responds to reference power, cadence, surface, grade, lean, brake pressure and airborne travel. Standing load shifts the pelvis forward. The elbow and back positions change with cadence. Each toe stays constrained to the pedal. A higher load in the preview never changes the ride or trainer. These artist-tuned movements do not constitute a bike fit assessment.

## Local interchange

[SleepyZone’s post](https://x.com/zone__online/status/2134679154184634503) and the [studio workflow](https://github.com/sleepy-zone/sleepy-character-lab/tree/447b5132a03a0c4f7ee5bcda67415b244e775be0/skills/sleepy-character-studio) suggested reusable cards and parts. We implemented the workflow and file writer independently for WebGL. The upstream project has its [own terms](https://github.com/sleepy-zone/sleepy-character-lab/blob/main/LICENSE). No upstream code, templates, skills or assets are bundled. [Yuna’s reference](https://x.com/paipiange/status/2137141459908272455) guided the silhouette and sweep. All starter renderings come from this game.

| Local data | Contents |
| --- | --- |
| `pelagic.rider.v1` | The active 29-field rider profile, including ten signed offsets and an iris choice |
| `pelagic.wardrobe.v1` | Named cards and optional WebP thumbnails in this browser origin |
| `pelagic.json` | Version 1 Pelagic settings and studio pose. A 15-field profile gains default jewelry, visor and helmet hair. A 17-field profile keeps the existing hairstyle under the helmet. All 15-, 17- and 18-field profiles receive zero shape offsets and natural irises. Invalid explicit options are rejected. |
| `library.json` | Version 3 character, reference views, sheet and render entries |
| `library/index.json` | Version 1 part indexes for hair, outfit, shoes and pose |
| `pelagic-view.png` and `images/` | Scene, reference views and the selected studio or lineup sheet |

![Separately generated hair, clothing, shoes and warm-up mannequin](qa/riders/pieces-ko.png)

Each ZIP represents one character. Use a new directory if unpacking it. **Open settings** reads only a bounded, uncompressed `pelagic.json` entry or the standalone JSON. Limits are 64 MiB per ZIP and 32 KiB per settings file. An imported rider first becomes a draft. Files contain the name entered in the UI. They contain no device details, sensor stream or ride log. Browser storage is local to the origin, including its port.

## Checks

Run `npm ci`, `npm run verify` and `npm run verify:atlas`. Use a fresh development origin with no stored profile or paired device for the following checks. Keep the server running separately with `npm run dev -- --port 5173`. The audit commands need Nabitab.

```sh
npm run audit:trail-motion
npm run audit:pedaling -- --port 5173
npm run audit:rider -- --port 5173
node tools/audit-forms.mjs --port 5173
npm run audit:wardrobe -- --port 5173
npm run audit:rider-routes -- --port 5173
PELAGIC_RIDER=contour PELAGIC_SECONDS=5 npm run audit:cadence -- --port 5173
npm run audit:atlas-ui -- --port 5173
```

The form audit exercises both languages at four viewport sizes, reference comparison, insulated shell sizing, pose capture, transfer, cancel and export. The unit tests also sweep 384 body combinations and 160 facial combinations on the fitted meshes. These checks cover triangle orientation at the tested limits and fixed anchors. They do not prove contact-free motion for every pose.

The trail motion check is a numerical replay using Node alone. It sweeps all four freeride legs at 250 W under eight display clocks from 24 to 240 Hz. It checks angular motion of the bike and the relative motion of the chase camera. These values do not measure GPU frame rate.

The pedaling test sweeps both models, three heights, four rhythms and 120 crank positions, checking limb lengths, cleats, grips, coasting, sheet export and restore. The route pass renders 16 courses × 13 looks (six outfits with four hair choices each for Hardtop and Contour, plus San Kim) × 6 camera steps, including a return to chase. The wardrobe pass verifies save, restore, export and cancellation. Three successive outfit sweeps check resource counts and the neck seam. The cadence audit measures browser callback intervals with GPU fences at 1920 × 1080. It cannot measure panel scan-out. Trainer tests use a simulator. The five starter archives also passed separate PNG integrity and upstream JSON schema checks during preparation. Loading them in a third-party app remains untested.
