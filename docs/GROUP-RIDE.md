# Riding with San and Yuna

**Pelagic 1.1.0-preview.6 · Apple build 8** · [한국어와 연구 기록](GROUP-RIDE.ko.md) · [Controls](../PLAY.md)

![Yuna leads San into a bend](qa/paceline/tokyo.jpg)

[Tokyo pair and cameras](PACELINE.md) · [Guide a class or register instructors](PACELINE.md#lead-a-class)

This guide began with preview.4. Earlier images show the original group layout. The current Pair control keeps the riders in line.

## Pick a ride

Open **Ride together** on the home screen. Choose **한국어** first to switch languages. The local shortcuts below assume the player is running on port 4952. They select a setup and wait for you to start.

| Mode | Who is on the road | First ride |
| --- | --- | --- |
| [Pair](http://127.0.0.1:4952/?route=coast&team=pair&as=san&kit=tide&pace=social&lang=en) | You and a virtual partner | Choose San Kim, Yuna or My rider. Tide, Coral and Eclipse dress both cyclists in the same race kit. |
| [Group](http://127.0.0.1:4952/?route=coast&team=group&as=yuna&size=8&kit=coral&lang=en) | 4, 6 or 8 total, including the pair | Tap a face to replace one companion. Choosing a numbered rider swaps positions. **New group** draws another lineup. Size 2 returns to Pair. |
| [Online](http://127.0.0.1:4952/?route=coast&team=online&lang=en) | A private room for up to six human riders | Choose your route, kit and pace, then **Create room**. A single host can start while waiting. |
| Solo | Just you or the original pacer | Ride in your own studio clothes. |

Pick **Lead** or **Follow** and check the riding order. Tap the arrows next to your partner’s name or press `Q` to switch. **Easy**, **Steady** and **Surges** vary the gap without changing order. Group riders can still pass. The 24 club riders use deterministic rules, an estimate of recent effort and four riding styles. Each keeps a name, face, build, clothing, bike, preferred cadence and specialty. The roster contains no other players' profiles.

Choose **Save setup & return** or start from the sheet to remember your local lineup on this device. The matching kit is temporary. Your personal studio card stays intact. While riding, tap the rider's name below power to switch between the pair camera and the group chase view. The front view prioritizes the pair. **Pause → Ride together** changes a local lineup without resetting the ride. Finish to see time together and to export your own CSV.

[Choose a companion](qa/group/club-en.jpg) · [Local lineup](qa/group/partners-kr-crew.jpg) · [Eight on the coast](qa/group/group-crew-run.jpg)

![A pair rides along the Han River](qa/group/seoul.jpg)

In a front-facing shot the road behind the start is visible. Scenic extensions carry the paving over the riverbank and a channel at the Tokyo start. These vertices are outside the rideable data. They change neither the course length nor its grade. [New York](qa/group/nyc.jpg) · [Tokyo](qa/group/tokyo.jpg)

## Join a private room

1. Open **Ride together → Online** in the served player. The host chooses one of the 16 routes from home before creating the room. The room fixes the course, matching kit and pace for everyone.
2. Choose one of the six local presets. To ride as a pair, request San and Yuna. If two people request the same rider, the server assigns the next available preset. Confirm the **You** label.
3. The host chooses **Copy link** and shares it privately. Open it in the served game and select **Join room**. A link alone does not connect you. A browser can also paste the code into the same host. In the Apple app enter a trusted HTTPS host to create, or paste the entire invitation to join. No live room is included with this source tree.
4. From the joined lobby use **Connect trainer → Connect** for local power, then **Return to lobby**. Check fresh measurements. Terrain control has its own opt-in. Without a paired trainer use simulated power. Each person starts independently. A late arrival starts near an active rider when a recent position is available.
5. To catch up, choose **Pause → Ride together → Regroup at a rider** and resume. This changes your route position. It credits no extra distance, time or energy. The group cannot change your course, pause you or operate your trainer. Course changes and segment skipping are unavailable during a live ride.
6. A disconnected rider keeps the local session. Choose **Reconnect** from the paused room sheet, or **Leave and ride solo** to keep riding. A room disappears after the last connection leaves. Closing the lobby before departure also leaves it. Do not reload an unsaved workout.

![Six riders negotiate the first descent](qa/group/online-six.jpg)

**Group pace** helps nearby pedaling riders stay together. A bounded adjustment follows median motion on the same leg and surface. The limit is 2.4 m/s² in either direction. Pedaling, braking, speed, flight and the terrain limit determine when it applies. It disengages when coasting, braking or airborne. It does not pull a distant group back from beyond 72 route metres. Drafting is off in this mode.

**Free pace** leaves the terrain and effort model in charge. Riding in line behind an active rider at a gap between 1.8 and 9 route metres and under 1.1 m of lateral offset can give a virtual drafting benefit. The check uses the received position before visual spacing. Game speed and distance can differ by mode. Time, power, cadence samples and work come from the local session. The new group modes never pass a peer's power or a group adjustment into FTMS. Terrain commands still follow your own position.

## Run the player

The offline `Pelagic.html` contains Pair, Group, Solo and the studio. Open it directly in desktop Chrome. For rooms use the unzipped player with Node.js 22.12 or newer. Double-click `Play Pelagic.command` on macOS or `Play Pelagic.cmd` on Windows. The archive already includes the pinned WebSocket dependency and license. From a **source checkout** run the following first.

```sh
npm ci
npm run build
npm start
```

Open [the local game](http://127.0.0.1:4952/). For a same-computer trial, create a room and open the invitation in a second window on the same computer. Keep both windows visible. A hidden client can pause. A loopback address on a phone refers to that phone. For cross-device rides use the private host below. The Vite dev server is for local development only.

## Private multi-device host

Use a host reachable by the invited devices through a private network, with a DNS name and a valid HTTPS certificate trusted by those devices. Limit access to the entire game and the room endpoint at the network edge. Do not make the private game public. No deployment or third-party relay is required for local modes.

Start the bundled Node process on the proxy machine. Replace the example host with your own. The origin must match exactly, including any non-default port, and have no path or trailing slash.

```sh
PELAGIC_ORIGIN=https://ride.example.com PORT=4953 npm run rooms
```

The listener stays on `127.0.0.1`. Route the whole HTTPS origin, including the `/pelagic/live` WebSocket upgrade, to it. A minimal [Caddy reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy) on a private, TLS-configured host looks like this.

```caddyfile
ride.example.com {
    reverse_proxy 127.0.0.1:4953
}
```

Keep the original Host, Origin and upgrade headers. The browser uses the game's HTTPS origin. The signed app uses `pelagic://game` and a separate [URLSession WebSocket](https://developer.apple.com/documentation/foundation/urlsession/websockettask%28with%3A%29-mtks) with no shared cookie storage or redirects. The native client requires WSS outside the simulator fixture. Browser login redirects in front of this socket will break the native connection. Keep one Node instance behind the proxy because rooms live in that process. Verify HTTPS in a browser and check for `X-Pelagic-Rooms: 1` on the root response before inviting anyone. Stop with Ctrl+C.

### Data and boundaries

- An invitation is a bearer credential. Anyone able to reach the service and holding the link can enter while a seat is open. A random 128-bit code goes in the URL fragment and is submitted to the relay on join. Do not put it in public posts, logs or screenshots. There are no accounts, chat, public discovery, identity verification or competitive results.
- The relay knows the connection address, room settings, preset and status. It forwards route position, lateral position, speed, crank and wheel phase, lean, airborne height and velocity, leg and lap. People can infer motion and activity from these. No raw watts, heart rate, cadence sample, Bluetooth identifier, profile file or workout CSV is in the protocol. The host and other participants see plaintext after TLS terminates. The protocol is not end-to-end encrypted.
- For a class, the host also handles the optional instructor key, name, club, shared plan, cues, responses and short-lived reconnect permission. Store the directory outside the game. Do not record credentials or message bodies.
- The relay keeps active room state in memory. A reverse proxy or operating system can keep its own access logs. Do not enable frame logging. Lobby and paused connections expire after about 30 minutes without client messages. No persistent room recovery is provided.
- The server accepts at most 64 live rooms by default. It checks origin, schema, member limit, message size and rate, and drops slow peers. An Origin check is not authentication. Use trusted participants. [WebSocket guidance](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html) and [ws](https://github.com/websockets/ws) informed these choices.

## Reproduce the checks from source

```sh
npm run verify
npm run audit:formation -- --long
npm run audit:rooms -- --all
npm run audit:room-tls
swift test --package-path apple
npm run ipad:poses
```

The TLS audit uses a temporary test certificate and loopback proxy. It needs OpenSSL and the built game. In the simulator, the host creates a private invitation and an independent test client joins the same server. The test checks movement in both directions, mock power, pause, regroup, departure and the save screen. For simulator UI checks, keep `PORT=4982 npm run rooms` running on the Mac and run the Controls and GroupRide test suites with Xcode. These are simulated rides. They cannot establish real trainer behavior, physical device thermals or reliability across independent home networks.

See the [research log and measurements](GROUP-RIDE.ko.md) for the route audit, assumptions and known limits.
