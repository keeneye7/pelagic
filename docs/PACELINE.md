# Along the Sumida

**Pelagic 1.1.0-preview.6 · Apple build 8**　[한국어](PACELINE.ko.md) · [Play](../PLAY.md) · [Build Tokyo](../threert/README.md) · [Earlier studio work](ATELIER.md)

![Yuna and San following the curve of the Sumida riverbank](qa/paceline/tokyo.jpg)

Start at Sumida Park. The path pulls away from the water under the cherry trees, then opens up by the railway. On a fresh [Tokyo pair ride](https://keeneye7.github.io/pelagic/?route=tokyo&team=pair&as=san&order=follow&kit=tide&renderer=webgl&lang=en), Yuna sets the pace in front of San. Pick **Demo ride** or connect a trainer. When you see the water through the branches, press `Q` and watch the bend again with San in front.

## Two wheels to follow

![Pair setup with a choice of lead, outfit and pace](qa/paceline/pair.jpg)

- In **Ride together → Pair**, choose your rider and **Lead** or **Follow**. The preview puts the leader first. **Tide**, **Coral** and **Eclipse** each dress both riders.
- Watch the distance beside your partner’s name. **Ahead** changes to **Draft** when the simulation gives you shelter. **Behind** means you lead. On Mac the equivalent readings describe your own position. The partner only switches ends on request. Tap the arrows or use `Q`. This repositions the virtual partner immediately and preserves your speed, route station, workout and power source.
- Tap the name or press `C` to change the view. Try the front view for faces and the close follow view to see the gap open on a descent. On mapped courses, turn on **Next landmark** in settings to see the next place and distance.
- Choose **Lagoon**, **Persimmon**, **Iris** or **Glacier** for the instruments. Theme, team kit and lighting are independent. The [standalone Mac controls](../threert/README.md#mac-app) include `K` for the jerseys and `T` for the instruments.

![The Coral kit in a front-facing shot](qa/paceline/coral.jpg)

The local pair follows one line. When you lead, [the follower](../src/paceline.js) stores 192 points along your path at intervals of at least 8 cm. It looks up the line at its own station. That keeps the entry to a corner in memory even if you stop. The gap changes gradually with pace, speed, bends and terrain. We limit how much the gap can change per metre so that a following wheel cannot reverse under braking. Open route ends get a brief regroup if a rider would wrap through the opposite end of the course. Larger local groups still pass. Online riders control their own positions.

## Inside the Tokyo renderer

![River traffic under the evening sky in the Mac player](qa/paceline/river.jpg)

The [ThreeRT announcement](https://x.com/ThreeRT3D/status/2137559650044358949) described streaming a very large Tokyo scene by meshlet. The author’s text was available. We could not inspect the video frames. To test the idea we used [ThreeRT’s virtual geometry implementation](https://github.com/meshy-dev/ThreeRT/blob/ef37e1b73975e2f86ffa4ed3725b2a88318b4283/packages/three/README.md#virtual-geometry) on Pelagic’s own 4.44 km terrace and [PLATEAU district data](../public/credits.html#atlas). The city and the route are an indoor interpretation. Some real river paths are pedestrian only.

| Component | What the player does |
| --- | --- |
| District | The [packer](../tools/threert/pack.mjs) turns 8,509 building plots and the riverside into 73 districts plus 11 reusable canopy meshes. The streamer can load the high-detail parts near the camera independently. |
| Trees and light | 2,702 trees include 283 flowering cherries. The park, river and skyline have their own light and colour balance along the route. |
| Riders | [GPU deformation](../threert/src/streams.js) updates four streams covering 63,104 head and garment vertices. The native ray queries use the posed surfaces. |
| Water and rail | Two train cars cross the river. Four boats use two hull designs. A moving wake follows the vessels. We checked the hull edges through ten bridge crossings in each direction in this model. |

The packed geometry contains 1,187,184 triangles at its finest source levels. Expanding every tree at that level gives 48,845,022 triangles. This is a measure of model content. The actual work in a frame varies with the view, streaming state and level of detail.

![The web player drawing the park with the riding instruments visible](qa/paceline/webgpu.jpg)

The **public browser game** uses WebGL 2 for the entire ride, including local pairs in Tokyo. The screenshot above documents a separate ThreeRT WebGPU experiment. The comparison build can load the district alongside WebGL and switch after warm-up. The dedicated **Apple Silicon Mac app** uses the SDK’s hybrid Metal renderer on supported hardware. The **iOS app** keeps its separate Metal renderer and receives the pair behaviour, instruments and classes. See [setup and limits](../threert/README.md) and the [source log](paceline-sources.csv).

[Yuna leading on the iPad mini simulator](qa/paceline/ipad.jpg) · [After the swap on the iPhone simulator](qa/paceline/iphone.jpg)

## Lead a class

![Running a timed class in an online room](qa/paceline/coach.jpg)

Use **Ride together → Online → Lead a class** on the room server. Invite up to five other riders. Leave the instructor key blank to use your rider name. A host can also register instructors and a club or brand. The host decides who may represent each name.

| Plan | Blocks | Structure |
| --- | ---: | --- |
| Easy spin · 6 min | 6 | Start easy, settle, alternate tempo and recovery, cool down |
| Rolling hills · 12 min | 8 | Three 90-second climbs, two recovery blocks and an easy finish |
| Tempo intervals · 20 min | 13 | Five 90-second efforts with 60-second recoveries |

To try one registered instructor, run the following in a built checkout or the packaged player. Use an unused file outside the game folder. The command creates a new list and prints only the count. Additional entries take another name, club and colour. The accepted club colours are `lagoon`, `sunset`, `iris` and `glacier`.

```sh
npm run instructors -- "$HOME/pelagic-coaches.json" "Mina" "Sumida Club" iris
PELAGIC_COACHES="$HOME/pelagic-coaches.json" PORT=4953 npm run rooms
```

1. Keep the list private. Give each instructor only their own key. Open the [room host](http://127.0.0.1:4953/?team=online), select a course and plan, then use **Instructor key** when creating the room. Only the registered display name, club and colour appear to guests. Share the invitation separately.
2. Each rider starts their own workout. The instructor runs the shared clock with **Start class**, **Hold**, **Continue**, **Next block** and **End class**. Late arrivals see the current block. A hold affects the class clock only. Nobody else can change a rider’s power, brake, resistance or workout.
3. During a block, send an eight-second cue such as **Relax your shoulders**. Riders can choose **Ready**, **All good**, **Ease up** or **Thanks**. The board counts the latest response per rider and resets on a new block. Each player reads the same cue in their own language.
4. If the instructor disconnects while other riders remain, the class holds the seat for 90 seconds. Reconnect from the same running game and choose **Continue**. After expiry the room can carry on without the class. The last connection leaving removes the room.

By default this runs on one computer. For other devices, follow [HTTPS and WebSocket hosting](GROUP-RIDE.md#private-multi-device-host). This preview supplies a self-hosted class clock, preset instructions and registered labels. It does not operate a public matchmaking service, verify professional credentials, broadcast audio or handle payments.

## What we measured

| Check | Observation |
| --- | --- |
| `npm run audit:formation -- --long` | 48 runs on 16 courses, 8,726,400 simulation steps. Of those, 5,817,600 were pair steps. The longitudinal gap ranged from 2.903 to 8.818 m with zero overlaps in this test. |
| `npm run audit:tokyo` | Three poses across all four streams stayed within 0.000001 m of the CPU reference. Synthetic 227 W and 92 rpm reached the native player through the loopback bridge. |
| Mac frame time | M5 Max, hidden Metal window, 1,920 × 1,080, WebKit instruments excluded. After 60 warm-up frames the next 720 averaged 71.8 fps. Median 13.58 ms, 95th percentile 15.38 ms. 17 frames exceeded 16.67 ms. |
| Class rehearsal | Three browser clients, English and Korean. Tested a registered instructor, shared cues, replies, hold, a late arrival and class completion. A separate rehearsal covered instructor reconnect. |
| Apple touch controls | iPad mini and iPhone simulators exercised the Korean Tokyo ride and lead swap. [Apple build notes](../apple/README.md) |

These short checks cover simulation, rendering and controls. Sustained frame rate, power consumption and physical trainer behaviour still need measurement on the intended devices.
