# Pelagic 1.0

[바로 타기](https://keeneye7.github.io/pelagic/?lang=ko) · [제작 노트 0.9 → 1.0](https://keeneye7.github.io/?lang=ko) · [다운로드](https://github.com/keeneye7/pelagic/releases/tag/v1.0.0) · [English](README.md)

바닷가 능선을 내려가 파도 위로 올라타고, 자전거의 날개를 펼쳐 구름 사이를 날아보세요. 그랜드 투어는 베르비에 설원과 그랑 생베르나르 고갯길까지 일곱 구간을 한 번에 잇습니다. 한 바퀴에 약 88km를 달린 뒤 다음 바퀴로 이어집니다.

![파도를 타는 자전거, 구름 사이의 글라이더, 한여름 고갯길과 베르비에 설산에서 캡처한 네 게임 화면](docs/preview.jpg)

[2분 주행 영상](https://keeneye7.github.io/?lang=ko#film) · [4K60](https://github.com/keeneye7/pelagic/releases/download/v1.0.0/Pelagic-1.0-4K60.mp4) · [1080p60](https://github.com/keeneye7/pelagic/releases/download/v1.0.0/Pelagic-1.0-1080p60.mp4) · [Astra Games](https://astra-games.ycombinator.com/g/pelagic-25a)

실제 게임 엔진으로 렌더링한 19개 장면에 게임의 주행음을 담았습니다. [헤어핀](https://keeneye7.github.io/?lang=ko#film-3), [파도 안쪽](https://keeneye7.github.io/?lang=ko#film-15), [구름 사이](https://keeneye7.github.io/?lang=ko#film-17)에서 바로 볼 수도 있습니다. 영상은 한 프레임씩 계산해 녹화했고, 실시간 주행의 화면 속도는 기기에 따라 다릅니다.

[한국어로 시작하기](PLAY.ko.md) · [English guide](PLAY.md) · [X와 영상 연구](docs/RESEARCH.md) · [오픈소스 대안](docs/ALTERNATIVES.md) · [재사용 스킬](skills/README.ko.md) · [기술 검증](docs/VERIFY.md) · [영상 제작 노트 만들기](docs/VERIFY-0.9.ko.md#오프라인-영상-제작-노트)

Pelagic은 WebGL 2에서 실시간으로 그리는 1인용 실내 사이클링 게임입니다. 영상을 재생하지 않습니다. 입력, 120Hz 물리 계산, 동료 라이더의 페이스 학습, 오디오 합성, 기록 저장이 모두 기기에서 이루어집니다. 계정이나 구독은 필요 없습니다.

처음에는 영어로 열립니다. 첫 화면 왼쪽 위 **한국어**를 선택하면 언어 설정을 기억합니다. [한국어 링크](https://keeneye7.github.io/pelagic/?lang=ko)로도 바로 열 수 있습니다.

## 실행 방법

| 받은 파일 | 시작 |
| --- | --- |
| `Pelagic.html` | Chrome에서 파일을 열고 **장비 없이 체험**을 선택합니다. 인터넷 없이도 동작합니다. |
| `Pelagic-play.zip` | 압축을 풀고 Node.js 22.12 이상이 설치된 환경에서 `Play Pelagic.command` 또는 `Play Pelagic.cmd`를 엽니다. Bluetooth 연결에 권장합니다. |
| `Pelagic-source.zip` 또는 Git 저장소 | 아래 명령으로 라이브러리를 설치하고 빌드합니다. 생성한 파일은 `dist/`에 있습니다. |
| `Pelagic-skills.zip` | [스킬 실행 가이드](skills/README.ko.md)를 참고하세요. 코스 제작, 조사, 영상 검수, 가상 트레이너 시험에 쓸 수 있습니다. |

```sh
npm ci
npm run build
npm start
```

서버를 시작한 뒤 [로컬 게임](http://127.0.0.1:4865/?lang=ko&route=tour)을 엽니다. `npm run play`로 시작하면 브라우저도 엽니다. `npm run dev`는 개발 서버를 실행하며 `npm run portable`은 오프라인 파일 `releases/Pelagic.html`을 만듭니다. HTTPS로 직접 호스팅할 때는 `dist/` 내용만 올리면 됩니다.

## 처음 타는 1분

첫 화면에서 **2분 미리보기**를 누르면 실제 게임에서 설산부터 구름 항로까지 19개 장면을 둘러볼 수 있습니다. 아래 막대로 장면을 고르거나 `← →`로 이동하고, `Space`로 멈춰 보세요. **출발점으로 선택**을 누르면 현재 위치·시점·하늘로 새 주행을 준비합니다. 미리보기 중에는 트레이너에 저항 명령을 보내지 않습니다.

1. **장비 없이 체험**으로 출발해 보세요. 기본값은 156W와 자동 조향입니다. `↑ ↓`로 파워를 올리고 내립니다. `0` 또는 W 표시를 누르면 0W로 굴러갑니다. 다시 누르면 이전 출력으로 돌아옵니다.
2. **그랜드 투어**에서 `N`을 한 번 누르면 서핑, 두 번 누르면 구름 비행, 세 번 누르면 설산으로 이동합니다. 건너뛴 거리는 운동량에 더하지 않습니다.
3. `C`로 추적·핸들·시네마틱 시점을 바꿉니다. 파도에서 시네마틱을 선택하면 카메라가 수면 위에서 라이더를 추월합니다. `V`로 하늘과 계절을 바꾸고 `H` 또는 풍경을 눌러 계기판을 감춥니다.
4. `P`로 쉬거나 **기록 유지하고 코스 변경**을 눌러 다른 길로 갑니다. 주행을 종료한 다음 **CSV 저장**을 누르세요. 새로고침이나 탭 닫기 전까지 기록은 메모리에 있습니다. **지점 저장**은 같은 브라우저에서 다음에 탈 장소 하나를 기억합니다. 첫 화면의 **코스 선택 → 저장 지점**에서 불러오세요. 세부 조작은 [시작 가이드](PLAY.ko.md)에 정리했습니다.

### 코스 선택

메인 화면 왼쪽 아래 코스 이름을 누르거나 아래 바로가기를 이용하세요.

| 길 | 주행 방식 |
| --- | --- |
| [그랜드 투어](https://keeneye7.github.io/pelagic/?lang=ko&route=tour) | 해안과 서핑·비행, 설산, 고갯길, 여름과 겨울 파크, 맑은 설원, 능선 복귀를 한 세션에 담습니다. |
| [끝없는 여정](https://keeneye7.github.io/pelagic/?lang=ko&route=voyage) | 타이어가 바다에서 보드로, 큰 물결 위에서 날개로 바뀌고 다시 능선에 착지합니다. |
| [햇살 해안](https://keeneye7.github.io/pelagic/?lang=ko&route=coast) · [하늘 정원](https://keeneye7.github.io/pelagic/?lang=ko&route=trail) | 항구와 교량을 지나거나 급한 흙 능선을 탑니다. 에너지를 모아 가속하고 `Space`로 도약합니다. |
| [청록빛 파도](https://keeneye7.github.io/pelagic/?lang=ko&route=surf) · [구름 항로](https://keeneye7.github.io/pelagic/?lang=ko&route=sky) | 파워에 따라 물벽을 타는 높이가 바뀝니다. 구름 사이에서는 글라이더로 활공합니다. |
| [그랑 생베르나르](https://keeneye7.github.io/pelagic/?lang=ko&route=bernard) · [한겨울의 알프스](https://keeneye7.github.io/pelagic/?lang=ko&route=winter) | 스위스 15.9km 내리막의 헤어핀과 방호 갤러리를 통과합니다. 커브 전에 자동 감속하고 `Space`로 추가 제동합니다. |
| [산악 프리라이드](https://keeneye7.github.io/pelagic/?lang=ko&route=freeride) · [글레이셔 파크](https://keeneye7.github.io/pelagic/?lang=ko&route=snowpark) | 7.2km 구간에 배치한 뱅크와 점프대를 통과합니다. 속도에 따라 이륙과 착지 지점이 달라집니다. |
| [베르비에 파우더](https://keeneye7.github.io/pelagic/?lang=ko&route=powder) · [첫 정상에서 출발](https://keeneye7.github.io/pelagic/?lang=ko&route=powder&start=summit) | 실제 고도 위에 만든 가상 설원 세 코스의 총길이는 9.84km입니다. 기본 출발점은 침엽수 숲을 볼 수 있는 세 번째 코스입니다. |

풍경의 변화는 거리, 날씨, 파도의 시간과 다음 바퀴의 지형 변화로 만듭니다. 실측 고갯길과 설원의 주행선은 유한하며 다시 등장합니다. 산악 구간과 별개의 지역으로 넘어갈 때는 짧은 전환 효과가 있습니다. 화면의 고도·속도·진행 방향은 가상의 주행 경험을 위한 값입니다.

## 트레이너와 파워미터

데스크톱 Chrome의 [Web Bluetooth](https://developer.chrome.com/docs/capabilities/bluetooth)를 사용합니다. `127.0.0.1`에서 시작하거나 HTTPS를 사용하세요. 게임의 **트레이너 연결**에서 선택한 기기의 Cycling Power Service 또는 FTMS Indoor Bike Data를 읽습니다. KICKR라는 이름만으로 지원 여부를 결정하지 않습니다. 모델과 펌웨어에 따라 제공하는 기능이 달라질 수 있습니다. [KICKR CORE 펌웨어 기록](https://support.wahoofitness.com/hc/en-us/articles/360000217839-KICKR-CORE-Firmware-Release-Notes)

- **기본값은 측정 전용**입니다. FTMS 자전거 시뮬레이션 기능과 제어점 쓰기 및 응답을 지원하는 연결에서만 **노면 저항**을 선택할 수 있습니다. 처음에는 신호 확인부터 진행하세요. 한 번에 한 기기를 사용하며 ANT+나 외부 브리지는 사용하지 않습니다.
- 게임에서 전송하는 경사는 −1.5%~+3.0%입니다. 일반 지형 명령을 1초 이상 간격으로 보내며 매번 최대 0.34%p씩 변경합니다. 화면에는 게임 안의 실제 경사를 표시합니다. 전송 제한은 장비나 사람의 안전 한계를 뜻하지 않습니다. 경사와 연동된 [KICKR CLIMB](https://support.wahoofitness.com/hc/en-us/articles/360000150379-KICKR-CLIMB-Grade-Simulator-Information-and-Setup) 등은 움직일 수 있습니다.
- `R`로 저항 제어를 끌 수 있습니다. 일시정지나 종료 시 제어권이 있으면 평지 및 FTMS 초기화를 요청합니다. 기기 타이머가 초기화될 수 있습니다. 연결이 끊기거나 브라우저가 종료되면 전송이 완료되지 않을 수 있습니다. **초기화 미확인 안내가 뜨면 기기의 상태를 직접 확인하세요.**
- 실제 KICKR의 무선 연결과 저항은 검증하지 않았습니다. [가상 시험과 실물 확인 항목](docs/VERIFY.md)을 따로 기록했습니다.

## 엔진과 데이터

- [물리](src/ride.js)와 [구간 전환](src/tour.js)은 렌더링 주기와 별개로 계산합니다. 동료는 [온라인 학습](src/pacing.js)으로 다음 1초의 노력을 추정해 페이스를 바꿉니다. 학습한 가중치는 세션 안에서 쓰이며 기기에 저항 명령을 보내지 않습니다.
- [파도](src/breaker.js)는 공간과 시간에 따라 접히는 3차원 표면입니다. 보드 양쪽의 접촉, 테두리 물보라, 착수와 후류를 같은 높이에서 계산합니다. [구름](src/atmosphere.js)은 시선을 따라 밀도장을 적분합니다. [간접광 학습과 재현](docs/cloud-light.md)을 참고하세요.
- Three.js와 GLSL로 화면을 렌더링합니다. C++17 도구로 미리 만든 대기·해양·식생 자료와 [스위스 지형](docs/TERRAIN.md)과 [태평양의 능선](docs/PACIFIC.md)을 저장소에 넣었습니다. 게임 실행에는 C++ 컴파일러나 GPU 학습 환경이 필요 없습니다.
- 소리는 Web Audio로 합성합니다. 영상, 음악, 원격 AI 서비스 또는 외부 에셋 서버에 의존하지 않습니다. 브라우저에는 언어·화질·시점 등 선택한 설정과 직접 저장한 출발점 하나를 보관합니다. 파워와 운동 기록을 원격으로 전송하지 않습니다.
- `npm run verify`로 테스트·가상 장비 시험·경로 검사·빌드를 실행합니다. [검증과 배포](docs/VERIFY.md)에 60fps 녹화, 실제 GPU 측정, 스킬 확인 방법이 있습니다.

## 다음 프로젝트에서 재사용하기

`$ride-studio`에 영상 링크와 구현 목표를 함께 보내세요. 장면 조사, 연속 지형과 카메라 제작, 기기 연동, 고정 시점 영상과 장거리 경계 검사를 이어서 실행할 수 있습니다. [다섯 스킬의 설치와 예시](skills/README.ko.md)에서 각 도구를 따로 실행하는 방법도 확인할 수 있습니다.

## 라이선스

직접 작성한 코드·셰이더·절차 모델·제작 도구와 다섯 스킬은 [MIT](LICENSE)입니다. **Derived from © swisstopo.** USGS 3DEP. Contains modified Copernicus Sentinel data 2021, 2023, 2025. 지형 및 항공사진, Poly Haven 재질, Three.js와 서체에는 각 제공 조건이 적용됩니다. [제작자와 이용 조건](public/credits.html) 및 [라이선스 파일](public/licenses)을 배포본에 함께 넣었습니다. 참고한 원본 영상과 다른 게임의 자산은 배포본에 포함하지 않았습니다.
