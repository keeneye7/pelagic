# Pelagic production workflows

Horizon adds notes on [mapped courses](ride-studio/references/atlas.md) and [testing learned renderers](webgl-motion-review/references/learned-renderer.md) in Korean. See [the 51 reference studies](../docs/HORIZON-LOG.ko.md).

[한국어](README.ko.md) · [Research log](../docs/RESEARCH.en.md) · [Game](https://keeneye7.github.io/pelagic/)

These five reusable Codex skills came out of building and testing Pelagic. Start with `$ride-studio` and a reference or use the smaller tools individually. A sample request for an agent follows.

> $ride-studio Build a playable transition from coastal road to surf. Compare the same camera path before and after, test trainer input using a virtual peripheral and check the next lap.

| Skill | What to ask for |
| --- | --- |
| [ride-studio](ride-studio/SKILL.md) | Coordinate research, road and water physics, scene capture, checks across laps and a release. |
| [x-reference-lab](x-reference-lab/SKILL.md) | Separate observations in a clip from an author's explanation. Keep sources and record a testable experiment. |
| [ride-worlds](ride-worlds/SKILL.md) | Define a continuous route, contact surfaces and camera. Find abrupt changes in the sampled path. |
| [webgl-motion-review](webgl-motion-review/SKILL.md) | Examine rendered frames around a freeze, a jump or a cut. Test whether a wave keeps moving at a fixed station. |
| [indoor-trainer-game](indoor-trainer-game/SKILL.md) | Test a virtual Cycling Power or FTMS peripheral, a stale signal and control release. Distinguish simulation from a hardware test. |

## Install

From the repository or the unzipped skills pack, use Python 3.10 or later.

```sh
python3 skills/install.py --check
python3 skills/install.py
```

The installer uses `$CODEX_HOME/skills` or `~/.codex/skills`. Pass `--dir PATH` for a separate location. A different skill under the same name is left in place. If your current session cannot see the skills, start a new one.

## Run the tools separately

- **Research** — `python3 skills/x-reference-lab/scripts/ledger.py docs/sources.csv` renders the [source ledger](../docs/sources.csv).
- **Route** — `node skills/ride-worlds/scripts/audit-route.mjs track.json --max-stretch 4 --max-turn 24` checks a sampled track. In the game repository, run `npm run audit:worlds` on the actual routes.
- **Continuity** — `node skills/ride-studio/scripts/audit-continuity.mjs --origins origins.json --session session.json` reads [boundary and lap samples](ride-studio/references/endurance.md).
- **Motion** — Install FFmpeg and FFprobe, then run `python3 skills/webgl-motion-review/scripts/inspect_video.py ride.mp4 --out review --focus auto` with a fresh output directory. Inspect candidate frames in context.
- **Equipment** — `node skills/indoor-trainer-game/scripts/virtual-trainer.mjs` uses a software peripheral. For the full adapter integration see `tests/virtual-ride.test.js` and `tools/audit-trainer.mjs` in the game source.

The original scripts and instructions are MIT licensed. No reference videos, browser sessions or third-party skills are included.
