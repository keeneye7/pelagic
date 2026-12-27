# Pelagic 제작 스킬

다음 프로젝트에서는 필요한 스킬의 이름을 바로 불러 주세요. 링크를 받으면 관찰 내용을 실험으로 바꾸고, 실제 주행 시점에서 결과를 검증하는 네 가지 작업을 분리했습니다. 각 폴더에 사용 지침, 참고 문서, 독립 실행 도구와 Codex 표시 정보가 있습니다.

| 하고 싶은 일 | 시작할 때 쓸 문장 | 결과물 |
| --- | --- | --- |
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

기본 설치 위치는 `$CODEX_HOME/skills`이며 변수가 비어 있으면 `~/.codex/skills`입니다. 이름이 같고 내용이 다르면 설치를 중단하고 기존 폴더를 보존합니다. 다른 위치를 원하면 `--dir 경로`를 사용하세요. 대화에서 새 스킬을 찾을 수 없으면 설치한 뒤 새 대화를 엽니다. 네 폴더 중 하나만 복사해도 됩니다.

## 실행과 판독

- **조사** — `python3 skills/x-reference-lab/scripts/ledger.py docs/sources.csv`를 실행합니다. 전체 소스에 [입력 자료와 작성 예](../docs/RESEARCH.md)가 있습니다. 독립 팩은 [필드 설명](x-reference-lab/references/search.md)에 따라 입력 파일을 준비합니다. 소셜 링크의 공유 추적값을 제거하고 확인한 시점과 관찰 범위를 남깁니다. 공개 데모를 볼 수 있어도 원작 영상이나 타인의 자산을 배포할 권리는 별개입니다.
- **경로** — Node.js 20 이상에서 `node skills/ride-worlds/scripts/audit-route.mjs track.json --max-stretch 4 --max-turn 24`를 실행합니다. 게임 저장소에서는 `node tools/audit-worlds.mjs`로 실제 고도와 경로를 검사하고 `node tools/audit-verge.mjs voyage 42000`으로 나뭇가지와 사물이 시야를 가릴 후보를 찾습니다. 의심 좌표의 앞뒤도 주행합니다.
- **영상** — FFmpeg와 FFprobe를 설치한 뒤 `python3 skills/webgl-motion-review/scripts/inspect_video.py ride.mp4 --out review --focus auto`를 실행합니다. `review`는 새 폴더여야 합니다. 자체 렌더링에서 60fps 기준 9초 동안 수면만 확인하려면 `--start-frame 0 --end-frame 540 --roi 0.1,0.2,0.35,0.45`를 더합니다. 물보라, UI, 카메라 이동이 지표를 바꿀 수 있어 반드시 프레임도 직접 확인합니다.
- **실내 장치** — `node skills/indoor-trainer-game/scripts/virtual-trainer.mjs`로 가상 장치만 실행합니다. 실제 게임 어댑터와 함께 사용하는 예는 전체 소스의 [통합 테스트](../tests/virtual-ride.test.js)에 있습니다. 실물 확인 시에는 장치 모델·펌웨어·브라우저와 출력 수신, 초기화 응답을 별도로 기록합니다.

위 네 스킬은 이 프로젝트의 연구와 시험에서 작성했습니다. 외부 스킬, 개인 브라우저 세션, 영상이나 게임 자산이 들어 있지 않습니다. 원본 문서와 스크립트에는 팩에 함께 제공하는 MIT 라이선스를 적용합니다.
