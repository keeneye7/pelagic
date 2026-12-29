# How Yuna moves on the bike

[Studio](RIDER-STUDIO.md) · [Player guide](../PLAY.md) · [연구 기록](RIDER-RESEARCH.ko.md)

Open [the live preview](http://127.0.0.1:4952/?route=tokyo&studio=ride&model=female&outfit=contour&hair=wave) in the private local player. Set **76 rpm** and switch between **55 W** and **275 W**. View the rider from the side, then pause and rotate the camera. Try **Sprint** followed by **Coast**. The pedals slow before the wheel. Hair still responds to the remaining speed.

This is a real-time approximation for animation. It estimates loads from the game and uses the game's own meshes. A power meter provides no individual muscle measurements. The model has no rider calibration, measured EMG, clinical validation or full volumetric tissue solve. It never sets trainer resistance or changes power, speed, workout totals or profile data.

## What each step solves

1. [Posture](../src/rider.js) resolves lateral support, trunk counter-rotation and shoulder load as the steady response of damped springs to alternating pedal torque. The exact phase response keeps saved poses reproducible. The joint solver then pins the hands and feet.
2. [Muscles](../src/pedalDynamics.js) read the final joint angles and crank phase. Power divided by angular speed estimates torque with a low-speed floor and a zero-cadence gate. Each side has a knee extensor group, hamstrings, calf, hip extensors, shin, shoulder and upper arm. The activation filter uses the 10 and 40 ms starting constants discussed in [OpenSim’s first-order activation notes](https://opensimconfluence.atlassian.net/wiki/spaces/OpenSim/pages/53090590/First-Order%20Activation%20Dynamics). The effect of cadence on excitation timing takes inspiration from [Neptune, Kautz and Hull](https://pubmed.ncbi.nlm.nih.gov/9391872/). The envelopes, gains and force curves are tuned for this model.
3. Each contractile element works against a series spring. The force balance includes length, shortening speed and passive resistance. Approximate volume conservation couples shortening to radial expansion. A second damped layer carries that movement to the skin. Each of 14 elastic strips has seven sites. Fixed endpoints surround five coupled moving sites solved implicitly. Their displacement gradient adds partial transverse recovery. [Surface bindings](../src/rideSurface.js) project the slide into each vertex's tangent plane. Breathing, local tension and slower exertion modulate the skin and its highlights.
4. [Four cloth panels](../src/knit.js) cover the thighs, pelvis and torso. They use 344 nodes in local garment coordinates. Distance constraints with compliance and accumulated multipliers follow [XPBD](https://mmacklin.com/xpbd.pdf). Each substep runs three passes over the seams, warp, weft, diagonals, second neighbours and skin contact. Supported areas move with the body. The free areas slip with friction and react to air pressure. The [material](../src/raceSuit.js) adds stretch-dependent folds and the existing baked fine detail. Local contact planes approximate the body. There is no global self-collision pass.
5. [Helmet hair](../src/rideStrands.js) samples the authored locks. Both wavy styles have 129 guides. Each segment rotates under elastic return, gravity, body acceleration and relative airflow. A forward length projection informed by [Müller, Chentanez and Kim](https://matthias-research.github.io/pages/publications/FTLHairFur.pdf) integrates a back or pack envelope. The swept cross sections, shading normals and highlight directions follow the new tangents. The envelope approximates the torso. Loose strands can still intersect. Short crops and buns keep their fitted shapes.

These are independent implementations. No external solver, research checkpoint, footage or third-party character is loaded. The shared fitted rider path also supports Hardtop. The guide and the standing portrait keep their own representations.

## Timing and saved poses

Distances use metres and time uses seconds. The renderer subdivides elapsed time into steps of at most 1/120 s. Slope, bank, corner acceleration, braking and flight affect apparent gravity in the bicycle frame. World origin shifts and camera changes never become impulses. Duplicate times with an unchanged pose hold the simulation. Scrubbing, reversing, a long gap over 150 ms or a large crank discontinuity starts from a fresh pose.

[Card capture](../src/characterCard.js) temporarily saves the current solver state in memory and restores it even when export throws. The card file keeps its existing pose format. Reopening a card reproduces skeletal contact and pose. Transient skin, fabric and hair velocities start fresh.

## Reproduce the checks

Run these commands from the private checkout, using an unused development port and an unpaired browser. Start Vite in one terminal and run the browser checks in another. The browser tools use the local Nabitab CLI.

```sh
node --test tests/dynamics.test.js tests/tempo.test.js
npm run dev -- --port 4985 --strictPort
```

```sh
node tools/audit-dynamics.mjs --port 4985
node tools/audit-pedaling.mjs --port 4985
node tools/audit-rider-routes.mjs --port 4985
```

The dynamics audit runs 1,572 pose evaluations across four controlled strokes and an independent simulator ride. Its controlled comparison holds forward speed at 8 m/s for both 76 rpm cases. The values below are peaks of simulated channels. They describe the model in this test and have no physiological interpretation.

| Power | Cadence | Left front thigh | Left hamstrings | Left calf | Largest panel lift |
| --- | --- | --- | --- | --- | --- |
| 55 W | 76 rpm | 1.84 mm | 1.26 mm | 1.17 mm | 0.95 mm |
| 275 W | 76 rpm | 4.25 mm | 3.20 mm | 3.08 mm | 0.64 mm |
| 315 W | 57 rpm | 4.79 mm | 3.64 mm | 3.65 mm | 1.06 mm |
| 445 W | 111 rpm | 4.76 mm | 3.54 mm | 3.21 mm | 1.87 mm |

The [unit tests](../tests/dynamics.test.js) compare a controlled stroke at 30, 60 and 120 Hz, verify pinned tendons and sewn edges, sample both Yuna garments at three body settings, and check hair length, seam closure and restored state. The winding test covers the deformed bind surface before skeleton transport. The browser checks separately test the actual joint solver, WebGL rendering and workout invariants. Pose CPU timings exclude rendering and GPU work.
