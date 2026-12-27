# Pelagic 검증과 배포

0.9.0 기준으로 2026년 12월 27일 확인했습니다. macOS 27.3.1, Apple M5 Max, 데스크톱 Chrome 159.0.8154.113, Node.js 26.14.0을 사용했습니다. 테스트용 Bluetooth 장치는 소프트웨어 모형입니다.

## 소스와 주행

저장소 최상위 폴더에서 실행합니다. 일반 게임에는 Node.js 22.12 이상이 필요하고, 단일 HTML 파일만 열 때는 브라우저만 있으면 됩니다.

```sh
npm ci
npm run verify
npm audit
```

- `npm test`의 113개 테스트가 통과했습니다. 입력, 물리, 트레이너 제어, 코스 전환, 출발점 저장, AI 동료, 광학 효과, 패킷 해석, 정적 서버, 녹화 프레임 순서와 스킬 팩 실행 경로 검사를 포함합니다.
- `npm run audit:trainer`에서 FTMS 플래그 조합 8,192개와 Cycling Power 4,096개, 잘린 패킷 208,896개를 확인했습니다. 연결·제어권 상실 24개 조건과 200회의 연결 주기를 모의 시험했습니다.
- `npm run audit:worlds`에서 8종 경로의 348,552개 표본을 검사했습니다. 경로 검사기의 허용 범위를 벗어난 표본은 없었습니다. 첫 두 바퀴의 계산 길이는 약 88.26km와 88.39km입니다. 측정한 거리는 매개변수와 다를 수 있습니다. 산악 지형에는 실제로 자전거로 내릴 수 없는 가상 경사와 점프도 있습니다.
- `node tools/audit-verge.mjs voyage 126000`을 `coast`, `trail`에도 실행했습니다. 각각 126km 범위에서 검사한 나무·돌 등의 형상이 추적 카메라 중앙 통로를 가리는 후보는 없었습니다. 수동 조향으로 옆으로 벗어나는 상황과 모든 시점을 보장하지 않습니다.
- `npm audit` 결과는 실행 시점에 알려진 취약점 0건입니다. 향후 의존성 변경 시 다시 확인하세요.

## 실제 브라우저 검사

나비탭이 연결된 Chrome과 나비탭 CLI를 사용했습니다. CLI 경로 기본값은 `~/.nabitab/nabitab`입니다. 별도 위치는 `NABITAB_BIN` 환경 변수로 지정할 수 있습니다. 실제 게임과 일반 빌드에는 필요하지 않습니다. 검수용 객체 `window.lab`은 개발 빌드에서만 사용합니다.

첫 터미널에서 `npm run dev -- --port 5173 --strictPort`를 실행합니다. 두 번째 터미널에서 아래 명령을 실행합니다. 개발 서버에서 진행 중인 검사를 마칠 때까지 소스 수정을 피하세요. 이 도구들은 Bluetooth 기기 선택이나 제어를 하지 않습니다.

```sh
mkdir -p recordings
node tools/audit-preview.mjs --port 5173 > recordings/preview.json
node tools/audit-surf.mjs --port 5173 > recordings/surf.json
node tools/audit-origins.mjs --port 5173 > recordings/origins.json
node tools/audit-session.mjs --port 5173 --laps 3 > recordings/session.json
node skills/ride-studio/scripts/audit-continuity.mjs --origins recordings/origins.json --session recordings/session.json
```

| 기록 | 확인한 동작 | 결과 |
| --- | --- | --- |
| [출발점](qa/preview-release.json) | 19개 장면에서 각각 1.2초 재생하고 일시정지 후 현재 위치 선택 | 위치·시점·하늘을 복원하고 시간·속도·운동량·학습 이력을 초기화했습니다. 각 첫 번째 1초 샘플은 새 입력 155W였습니다. |
| [파도](qa/surf-release.json) | 화질 4단계 × 하늘 3종 × 카메라 3종 × 8개 좌표 | 288개 전환에서 WebGL 오류가 없었습니다. 카메라와 보드를 고정하고 9초 동안 180프레임을 읽었을 때 카메라 이동은 0, 파도 영역의 명도 변화 중앙값은 10.61/255였습니다. |
| [장거리 이음새](qa/boundaries-release.json) | 같은 경계를 가로지르는 두 장면과 양옆의 차이를 각각 측정 | 좌표 경계 34건, 시계 정밀도 경계 84건을 비교했습니다. 상단 42%에서 한 채널이라도 20/255 넘게 변화한 픽셀 비율은 최대 0.096% 미만이었습니다. |
| [세 바퀴](qa/session-release.json) | 156W, 120Hz 물리, 3초 간격 렌더링 | 265.153km, 가상 시간 16,164초, 5,388개 렌더 표본, 21구간 통과. 1초 기록 수는 16,164개였습니다. 건너뛰기 없이 네 번째 바퀴에 진입했습니다. |
| [자원 비교](qa/continuity-release.json) | 바퀴별 Three.js 자원 최대 개수 비교 | 지오메트리 1,146 / 1,145 / 1,150개, 텍스처 57개와 프로그램 77개를 관찰했습니다. 활성 해안 블록 최대 38개, 산악 파크 17개입니다. 이 개수로 GPU 메모리 전체의 누수를 판단할 수는 없습니다. |

### 수치 읽기

- 전체 2분 미리보기를 실제로 실행해 19개 장면 전환과 처음 화면 복귀를 확인했습니다. 지형을 미리 만드는 변경을 전후로 한 차례씩 측정했습니다. 해당 실행에서 설산 파크에서 해안으로 전환할 때 최대 프레임 간격이 약 125ms에서 25ms로 줄었습니다. 수정 후에도 75ms에 이른 다른 프레임이 있어 전환이 느껴질 수 있습니다.
- 개발용 GPU 타이머로 1920×1080 서핑을 시점별 72프레임씩 측정했습니다. 추적·핸들·시네마틱의 중앙값은 각각 5.89ms, 6.23ms, 3.35ms입니다. CPU·화면 표시·기기 입력을 포함한 전체 프레임 시간과는 다릅니다. 타이머가 없는 환경에서는 이 항목을 생략합니다.
- 92,160m에서 하늘 원점이 바뀌는 경우와 184,320m의 서핑, 6시간·24시간·160시간 부근 등으로 위치나 시계를 직접 옮긴 정밀도 검사입니다. 160시간 연속 실행을 의미하지 않습니다. [경계 검사 방법](../skills/ride-studio/references/endurance.md)에 판단식을 적었습니다.
- 데스크톱에서 세로형 모바일 화면을 에뮬레이션했습니다. 모바일 실기기, 저사양 GPU, Windows 실행기는 별도 검증 대상입니다.

## 실제 엔진에서 녹화하기

위 개발 서버와 FFmpeg, ffprobe를 사용합니다. 각 출력 디렉터리는 새 이름을 고르세요. `--audio`는 게임의 환경음과 기계음을 스테레오 48kHz로 합성합니다. 시스템 소리와 마이크를 녹음하지 않습니다.

녹화할 때만 `127.0.0.1` 임시 주소를 열고, 개발용 렌더러가 보낸 JPEG 프레임을 순서대로 FFmpeg에 전달합니다. 브라우저에는 한 번에 최대 1초 분량을 요청합니다. 인코더가 다음 프레임을 받을 수 있을 때까지 전송을 기다리며, 누락이나 중복이 있으면 녹화를 중단합니다. 이 경로는 실행용 배포본에 들어가지 않습니다.

```sh
node tools/replay.mjs --port 5173 --shot compare --width 1920 --fps 60 --audio --out recordings/compare
node tools/replay.mjs --port 5173 --shot tour --width 1920 --fps 60 --audio --out recordings/tour
node tools/replay.mjs --port 5173 --shot one-pass --width 1920 --fps 60 --audio --out recordings/descent
node tools/cards.mjs --port 5173 --out recordings/cards
python3 skills/webgl-motion-review/scripts/inspect_video.py recordings/compare/pelagic.mp4 --out recordings/compare-qa --start-frame 0 --end-frame 540 --roi 0.05,0.1,0.34,0.42 --focus auto
```

[촬영표](../src/takes.js)를 게임 내 미리보기와 공유합니다. `tour`는 120초, 60fps에서 7,200프레임입니다. `compare`는 9초 동안 카메라·보드 위치를 고정한 뒤 6초간 주행합니다. `one-pass`는 고갯길에서 핸들 시점으로 48초를 컷 없이 담습니다. 결과는 `pelagic.mp4`와 프레임·속도·시점을 담은 `timeline.json`입니다. 파일의 60fps는 오프라인 녹화 조건입니다. 출력 하드웨어의 동작 속도를 뜻하지 않습니다.

## 오프라인 영상 제작 노트

위의 세 녹화와 Python 3.10 이상, FFmpeg, ffprobe로 만들 수 있습니다. 아래 경로는 새 이름이어야 합니다. 일반 게임 설치에는 영상 파일이 필요 없습니다.

```sh
python3 tools/notebook/make.py clips --tour recordings/tour/pelagic.mp4 --wave recordings/compare/pelagic.mp4 --downhill recordings/descent/pelagic.mp4 --media recordings/excerpts
python3 tools/notebook/make.py page --media recordings/excerpts --out recordings/Pelagic-notes.html
```

- `clips`는 0.9.0의 120초 투어와 15초 수면 실험, 48초 고갯길에서 5개 무음 클립을 만듭니다. 검토용 발췌본은 960×540, 30fps입니다. 수치 검증에는 원본 녹화를 사용합니다.
- `page`는 [조사표](sources.csv)와 [노트 구성](../tools/notebook/chapters.json), 클립을 HTML 한 파일에 담습니다. 표의 각 주제는 하나의 고유한 이름을 가지며 하나 이상의 장면에 속해야 합니다. 출처를 바꿨다면 `python3 skills/x-reference-lab/scripts/ledger.py docs/sources.csv > docs/RESEARCH.md`로 조사 문서를 갱신하세요. 녹화 순서가 달라지면 [영상 구간](../tools/notebook/make.py)의 `CUTS`, 노트의 시간과 검증 설명도 다시 확인합니다.
- Chrome에서 HTML을 열고 파도·설산·고갯길·해안·구름 중 하나를 고릅니다. 영상 아래의 버튼은 표시된 초로 이동합니다. 왼쪽의 배속 버튼은 1배, 0.5배, 0.25배를 순환합니다. **다음 작업에 쓰기**에서 스킬과 참고 주소를 고르면 요청문을 만듭니다. 브라우저의 복사 권한이 없으면 선택된 문장을 직접 복사하세요.
- 동영상, 조사 내용과 요청문 생성은 로컬에서 동작합니다. 외부 출처는 링크로만 연결합니다. **로컬 코스 열기**는 같은 컴퓨터에서 4865 포트로 실행한 게임을 엽니다. 코스의 기본 출발점과 촬영 지점은 다를 수 있습니다.
- 노트의 클립과 원본 녹화는 소스 ZIP에서 제외했습니다. 이 컴퓨터에서는 HTML 파일을 직접 열고, 로컬 서버에서도 장면 5개와 관찰 지점 20개, 조사 기록 25건과 스킬 요청문 전환을 확인했습니다.

## 실물 트레이너 확인 범위

현재 실물 KICKR로 확인한 항목은 없습니다. 모델·펌웨어·운영체제·브라우저에 따라 지원 기능과 반응이 다를 수 있습니다. [시작 가이드](../PLAY.md)와 제조사의 기기 설명을 먼저 확인하세요.

1. 모델과 펌웨어, 브라우저 버전, 연결 액세서리를 적습니다. 다른 제어 앱이 연결돼 있는지 확인합니다. 측정 전용으로 연결하고 페달을 돌릴 때와 멈출 때 출력에 차이가 있는지 기록합니다.
2. 수신한 실제 0W와 알림이 끊긴 상태가 구분되는지 검사합니다. 측정값이 2.5초 만료되면 게임이 일시정지하며 공백을 0W로 기록하지 않아야 합니다.
3. FTMS 노면 시뮬레이션을 지원하는 기기에서 사용자가 제어를 선택한 경우에만 저항 명령을 보냅니다. [KICKR CLIMB](https://support.wahoofitness.com/hc/en-us/articles/360000150379-KICKR-CLIMB-Grade-Simulator-Information-and-Setup) 등 경사 액세서리가 움직일 수 있습니다.
4. `R`과 일시정지에서 평지와 초기화 응답을 구분해 확인합니다. 기기의 운동 타이머가 초기화될 수 있습니다. 연결이 끊기거나 탭이 닫히면 제어 해제 요청을 전달하지 못할 수 있습니다. 이때는 실제 기기의 상태를 직접 확인해야 합니다.

## 배포와 재현

- `npm run portable`은 `releases/Pelagic.html`을 만듭니다. 오프라인으로 열어 장면을 고르고 미리보기·주행·코스 변경을 시험할 수 있습니다.
- macOS 또는 Linux에서 독립된 깨끗한 Git 저장소와 `zip`을 준비하고 `npm run release`를 실행합니다. 현재 커밋으로 소스와 스킬 팩을 만들고 실행 팩과 단일 파일, `SHA256SUMS.txt`를 생성합니다. 네트워크에 게시하지 않습니다.
- 소스 ZIP을 내려받은 뒤 새로 패키징하려면 압축을 풀고 해당 폴더에서 별도의 로컬 저장소를 초기화하여 소스와 자료를 커밋하세요. 게임 실행과 웹 빌드에는 Git이 필요 없습니다.
- `cd releases && shasum -a 256 -c SHA256SUMS.txt`로 배포 파일의 전송 오류를 확인합니다. 실행 팩과 소스 ZIP은 서로 다른 폴더에 풀어 주세요.
- C++17 컴파일러와 FFmpeg가 있으면 `bash tools/bake.sh`로 절차 생성 자료 6개를 새 폴더에 생성합니다. 지형은 [스위스 원본 재생성](TERRAIN.md), 학습 모델은 [구름 간접광](cloud-light.md)을 따릅니다. 이 환경에서 절차 자료 6개와 지형 파일 8개가 각각 기존 파일과 바이트 단위로 일치했습니다.
- [스킬 팩](../skills/README.md)에는 조사와 검증에 쓴 도구, 사용 설명과 재현 가능한 입력 예시가 있습니다. 원본 참고 영상과 비공개 세션 정보는 포함하지 않습니다.
