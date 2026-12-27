# Pelagic · 시작 가이드

**바로 타려면** 첫 화면의 **장비 없이 체험**을 누르세요. 자동 조향이 켜져 있어 손을 놓아도 달립니다. 그랜드 투어에서 `N`을 세 번 누르면 차례로 파도, 구름, 베르비에 설산에 도착합니다. 각 장면에서 잠시 달려 보세요. 파도에서는 카메라 버튼을 두 번 눌러 옆에서 물벽을 볼 수 있습니다.

## 실행

- 단일 파일판은 `Pelagic.html` 하나를 데스크톱 Chrome에서 여세요. 다운로드 후 오프라인으로 플레이할 수 있습니다.
- 실행 팩은 압축을 완전히 풀고 Node.js 22.12 이상이 설치된 환경에서 macOS의 `Play Pelagic.command` 또는 Windows의 `Play Pelagic.cmd`를 엽니다. 패키지를 추가 설치할 필요가 없습니다.
- 터미널에서는 이 파일이 있는 폴더에서 `node tools/serve.js`를 실행하고 Chrome에서 [그랜드 투어](http://127.0.0.1:4865/?route=tour)를 여세요. 더블클릭 실행 중 포트가 이미 사용 중이면 터미널에 표시된 주소를 이용하세요. 탭을 닫은 뒤 터미널에서 `Ctrl+C`로 종료합니다.
- `dist/index.html`은 로컬 서버를 통해 여세요. 소스 저장소에서 시작한다면 먼저 `npm ci`와 `npm run build`를 실행합니다.
- WebGL 2가 필요합니다. 화면이 버벅거리면 **라이딩 설정**에서 화질을 낮추고 화면 효과를 줄여 보세요. 소리는 주행을 시작하면 재생됩니다.

## 좋아하는 장면에서 시작하기

첫 화면의 **2분 미리보기**는 실제 게임을 자동으로 조작해 19개 장면을 보여 줍니다. 아래 막대나 `← →`로 장면을 고르고 `Space`나 `P`로 멈춥니다. `C`로 시점을 바꿀 수도 있습니다. `H` 또는 화면을 누르면 조작부가 사라지고 한 번 더 누르면 돌아옵니다. `Esc`로 취소합니다.

**출발점으로 선택**이나 `Enter`를 누르면 해당 지점이 첫 화면에 표시됩니다. **장비 없이 체험**이나 **트레이너 연결**을 선택하세요. 출발점 이름 옆의 ×를 누르면 기본 출발점으로 돌아갑니다. 미리보기 중에는 기기를 제어하지 않으며 출발할 때 속도와 운동 기록은 0에서 시작합니다.

| 미리보기 위치 | 장면 |
| --- | --- |
| 1~3 | 베르비에의 가루눈, 고갯길, 헤어핀 |
| 4~7 | 숲의 급회전, 마을, 방호 갤러리와 겨울 도로 |
| 8~11 | 프리라이드와 눈길 점프, 화산섬 내려가기, 노을빛 다리 |
| 12~15 | 도로에서 바다로, 노을 속 배럴, 해무, 파도 안쪽 시네마틱 |
| 16~19 | 수면 이륙, 구름 사이 비행, 하늘 위의 일몰과 능선 착륙 |

## 몸으로 조작하기

1. 로컬 서버판 또는 HTTPS에서 **트레이너 연결**을 선택합니다. Bluetooth 기기를 깨우고 목록에서 선택하세요. 연결과 저항 처리는 가상 장치에서만 시험했습니다.
2. 먼저 **측정 전용**에서 페달을 밟고 멈추며 W 표시를 보세요. 실제 신호의 0W와 신호 공백은 구분됩니다. 파워미터에 케이던스 값이 없으면 RPM은 비워 둡니다.
3. 지원되는 FTMS 자전거 시뮬레이션 기기에서만 **노면 저항**을 선택할 수 있습니다. 처음에는 반영 강도를 낮게 두세요. 경사 명령에 반응하는 [KICKR CLIMB](https://support.wahoofitness.com/hc/en-us/articles/360000150379-KICKR-CLIMB-Grade-Simulator-Information-and-Setup) 등이 움직일 수 있습니다. 전송 경사는 게임에서 −1.5%에서 +3.0%로 제한했습니다. 실제 트레이너 부하에는 장비 동작과 기어도 영향을 줍니다.
4. **R** 또는 **저항 끄기**를 누르면 제어 해제를 요청합니다. 일시정지할 때도 평지와 초기화를 요청하며 기기 운동 타이머가 초기화될 수 있습니다. 무선 연결이 끊기거나 탭을 닫으면 해제 전송이 끝나지 않을 수 있습니다. 초기화를 확인하지 못했다는 안내가 뜨면 기기 상태를 직접 확인하세요.

## 화면과 단축키

| 조작 | 반응 |
| --- | --- |
| `↑ ↓` 또는 `W S`, 화면의 `＋ −` | 체험 출력 조절. `0` 또는 W 표시를 누르면 페달을 멈추고 다시 누르면 이전 출력을 복원합니다. |
| `← →` 또는 `A D` | 자동 조향 중에도 좌우 위치를 바꿉니다. |
| `Space` | 해안·서핑·하늘 정원에서 도약합니다. 고갯길·프리라이드·설산에서는 누르는 동안 제동합니다. |
| `C` | 추적, 핸들, 시네마틱 시점으로 전환합니다. |
| `V` | 해안 여행의 빛과 해무, 산악의 여름과 겨울, 파우더의 강설과 맑은 날을 바꿉니다. |
| `N` | 그랜드 투어·끝없는 여정·산악 코스에서 다음 풍경으로 건너뜁니다. |
| `H` 또는 풍경 클릭 | 계기판을 숨기거나 다시 표시합니다. 저항 해제는 계속 보입니다. |
| `F` · `M` | 전체화면 · 소리 전환 |
| `P` 또는 `Esc` | 일시정지한 뒤 코스 변경, 장비 확인, 설정 변경이나 주행 종료를 선택합니다. |

**기록 유지하고 코스 변경**을 누르면 세션이 이어집니다. 주행을 종료한 뒤 **CSV 저장**을 누르세요. 페이지를 새로 고치면 내보내지 않은 기록은 사라집니다. 화면의 거리·속도·경사는 게임 안에서 계산한 값입니다.

## 다음 날 같은 자리에서 타기

주행 중 `P`를 누르고 **지점 저장**을 선택합니다. 이 브라우저의 같은 주소에서 첫 화면의 **코스 선택 → 저장 지점**을 눌러 불러오세요. 바퀴와 구간, 위치, 시점과 날씨를 복원합니다. **지점 덮어쓰기**로 새 위치를 지정하고 저장 지점 옆 휴지통으로 삭제할 수 있습니다. 다른 주소나 브라우저에서는 공유되지 않습니다. 파일로 열면 브라우저별로 로컬 저장소가 제한될 수 있습니다.

다음에 시작할 때 기기 연결과 운동 기록은 새로 시작합니다. 오늘의 기록을 남기려면 주행을 종료한 뒤 **CSV 저장**을 눌러 주세요.

## Quick start in English

Open the standalone `Pelagic.html` in a WebGL 2 browser. For a trainer use the unpacked player with Node.js 22.12 or later. Run `node tools/serve.js` and open [Grand tour in English](http://127.0.0.1:4865/?route=tour&lang=en) in Chrome. Choose the demo to ride immediately, or try the 2 min preview and Set start point. Save spot in the pause menu keeps one starting location in this browser. Use Select a route on the home screen to restore it and begin a fresh ride. Tap the scenery to hide the instruments and tap again to show them. Use N for the next scene, C for the camera, V for weather, 0 to coast in the demo and P to pause. Export your CSV before closing the page.

Bluetooth is read-only by default. Real KICKR hardware has not been tested. Simulation is optional and may move grade accessories or reset the trainer timer. Press R to request release before quitting. If release is unconfirmed, check the equipment directly.

Pelagic original code © 2026 Pelagic contributors · MIT. Derived from © swisstopo. See [the credits](dist/credits.html) for data, texture, engine and font notices.
