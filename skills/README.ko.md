# Pelagic 제작 스킬

Horizon에서 추가한 [지도 기반 코스 제작](ride-studio/references/atlas.md) · [신경망 렌더러 검증](webgl-motion-review/references/learned-renderer.md) · [연구 51건](../docs/HORIZON-LOG.ko.md)

[English](README.md)

한 번에 진행하려면 아래 문장과 함께 참고 링크나 프로젝트를 보내 주세요.

> `$ride-studio` 참고 영상의 움직임과 제작 과정을 조사해서 실제로 달릴 수 있게 구현해 줘. 같은 시점에서 전후를 비교하고 기기 입력과 장거리 전환까지 검증해 줘.

종합 스킬 하나와 전문 스킬 네 개로 구성했습니다. 각 폴더에 사용 지침, 참고 문서, 독립 실행 도구와 Codex 표시 정보가 있습니다.

| 하고 싶은 일 | 시작할 때 쓸 문장 | 결과물 |
| --- | --- | --- |
| [처음부터 배포까지](ride-studio/SKILL.md) | `$ride-studio 이 게임에 새로운 코스를 만들고 장거리 경계까지 검증해 줘.` | 근거 자료, 주행 가능한 빌드, 장거리 비교와 배포 검증 |
| [X 제작 과정 조사](x-reference-lab/SKILL.md) | `$x-reference-lab 이 X 글의 영상을 보고 제작자가 공개한 기술 원문을 대조해 줘.` | 관찰과 작성자 설명, 검증 가능한 구현 실험을 구분한 표 |
| [연속 주행 월드 제작](ride-worlds/SKILL.md) | `$ride-worlds 해안 도로 끝에서 파도 위로 자연스럽게 올라가도록 만들어 줘.` | 연속 경로와 접촉 기준, 급변 구간 목록 |
| [실제 렌더링 검사](webgl-motion-review/SKILL.md) | `$webgl-motion-review 카메라를 고정한 채 수면이 계속 움직이는지 확인하고 이상 프레임을 찾아 줘.` | 프레임별 차이, 의심 구간 주변의 연속 사진, 검수 보고서 |
| [파워미터와 저항](indoor-trainer-game/SKILL.md) | `$indoor-trainer-game 가상 FTMS 트레이너로 신호 단절과 저항 해제를 재현해 줘.` | 기기 어댑터 시험, 읽기·제어·실물 확인 범위 |

## 설치

저장소 또는 스킬 팩의 최상위 폴더에서 실행합니다. Python 3.10 이상을 권장합니다.

```sh
python3 skills/install.py --check
python3 skills/install.py
```

기본 설치 위치는 `$CODEX_HOME/skills`이며 변수가 비어 있으면 `~/.codex/skills`입니다. 이름이 같고 내용이 다르면 설치를 중단하고 기존 폴더를 보존합니다. 다른 위치를 원하면 `--dir 경로`를 사용하세요. 대화에서 새 스킬을 찾을 수 없으면 설치한 뒤 새 대화를 엽니다. 필요한 전문 스킬만 골라 복사해도 됩니다.

## 실행과 판독

- **장거리 경계** — `node skills/ride-studio/scripts/audit-continuity.mjs --origins origins.json --session session.json`으로 [경계 전후와 바퀴별 표본](ride-studio/references/endurance.md)을 비교합니다. 게임 저장소에서 `node tools/audit-origins.mjs > origins.json`과 `node tools/audit-session.mjs > session.json`을 사용합니다. 두 검사에는 개발 서버와 나비탭이 필요합니다. 검증 결과만 재현하려면 팩 최상위에서 `node skills/ride-studio/scripts/audit-continuity.mjs --origins docs/qa/boundaries-release.json --session docs/qa/session-release.json`을 실행합니다.
- **조사** — `python3 skills/x-reference-lab/scripts/ledger.py docs/sources.csv`를 실행합니다. [입력 자료](../docs/sources.csv)와 [완성 예시](../docs/RESEARCH.md)를 함께 제공합니다. 새 조사는 [필드 설명](x-reference-lab/references/search.md)에 따라 별도 입력 파일을 준비합니다. 소셜 링크의 공유 추적값을 제거하고 확인한 시점과 관찰 범위를 남깁니다. 공개 데모를 볼 수 있어도 원작 영상이나 타인의 자산을 배포할 권리는 별개입니다.
- **경로** — Node.js 20 이상에서 `node skills/ride-worlds/scripts/audit-route.mjs track.json --max-stretch 4 --max-turn 24`를 실행합니다. 게임 저장소에서는 `node tools/audit-worlds.mjs`로 실제 고도와 경로를 검사하고 `node tools/audit-verge.mjs voyage 42000`으로 나뭇가지와 사물이 시야를 가릴 후보를 찾습니다. 의심 좌표의 앞뒤도 주행합니다.
- **영상** — FFmpeg와 FFprobe를 설치한 뒤 `python3 skills/webgl-motion-review/scripts/inspect_video.py ride.mp4 --out review --focus auto`를 실행합니다. `review`는 새 폴더여야 합니다. 자체 렌더링에서 60fps 기준 9초 동안 수면만 확인하려면 `--start-frame 0 --end-frame 540 --roi 0.1,0.2,0.35,0.45`를 더합니다. 물보라, UI, 카메라 이동이 지표를 바꿀 수 있어 반드시 프레임도 직접 확인합니다.
- **실내 장치** — `node skills/indoor-trainer-game/scripts/virtual-trainer.mjs`로 가상 장치만 실행합니다. 실제 게임 어댑터와 함께 사용하는 예는 전체 소스의 `tests/virtual-ride.test.js`와 `tools/audit-trainer.mjs`에 있습니다. 실물 확인 시에는 장치 모델·펌웨어·브라우저와 출력 수신, 초기화 응답을 별도로 기록합니다.

위 다섯 스킬은 이 프로젝트의 연구와 시험에서 작성했습니다. 외부 스킬, 개인 브라우저 세션, 영상이나 게임 자산이 들어 있지 않습니다. 원본 문서와 스크립트에는 팩에 함께 제공하는 MIT 라이선스를 적용합니다.
