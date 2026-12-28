# Pelagic · 라이더 스튜디오

**1.1.0-preview.3 · 소스 프리뷰** · [English](README.md) · [시작 가이드](PLAY.ko.md) · [iPhone과 iPad 첫 라이딩 및 KICKR 연결](apple/PLAY.ko.md) · [연구 기록](docs/RIDER-RESEARCH.ko.md) · [모델 제작 과정](tools/rider/README.md)

기본 라이더 다섯 명 중 유나를 고르면 검은 V-Core 탑과 Contour 사이클 쇼츠를 입고 출발합니다. 머리를 어깨 아래로 풀거나 높게 묶을 수 있어요. 스쿼트 중 한 순간이나 페달의 각도까지 보관한 뒤 같은 라이더로 도쿄, 서울과 바다를 달릴 수 있습니다.

[![유나의 모습과 헤어, 의상, 슈즈, 포즈, 자전거를 보여 주는 보관함](docs/qa/riders/wardrobe-ko.png)](PLAY.ko.md)

[웨이브와 웨이브 묶음 비교](docs/qa/riders/yuna.jpg) · [기술 노트](docs/RIDER-STUDIO.md)

### 라이더 스튜디오 실행하기

- **iPhone과 iPad** · [Xcode 빌드 안내](apple/README.md)를 따라 빌드 5를 설치합니다. 16개 코스와 블루투스 트레이너 연결을 지원하며 호환 기기에서 MetalFX를 쓸 수 있습니다. 새로 설치하면 유나로 시작합니다.
- **소스** · Node.js 22.12 이상에서 `npm ci && npm run build && npm start`를 실행하고 [한국어 보관함](http://127.0.0.1:4952/?route=tokyo&studio=library&model=female&outfit=tank&lang=ko)을 엽니다. 기본 언어는 영어입니다.
- **유나로 주행** · 로컬 플레이어에서 [웨이브](http://127.0.0.1:4952/?route=tokyo&demo=yuna&lang=ko) 또는 [웨이브 묶음](http://127.0.0.1:4952/?route=tokyo&demo=yuna&hair=cascade&lang=ko)을 열면 도쿄에서 정면 시점으로 달립니다. `C`를 한 번 누르면 [근접 추적](http://127.0.0.1:4952/?route=tokyo&demo=yuna&view=follow&lang=ko)으로, 한 번 더 누르면 추적 시점으로 전환합니다. [스튜디오에서 하드탑 보기](http://127.0.0.1:4952/?route=tokyo&studio=fit&model=female&outfit=hardtop&lang=ko)
- **헬멧 착용 시** · [묶음 미리보기](http://127.0.0.1:4952/?route=tokyo&studio=ride&model=female&outfit=contour&helmet=tie&lang=ko)에서 헬멧을 쓴 모습과 벗은 모습을 비교해 보세요. **라이더**에서 **그대로**, **묶음**, **브레이드**, **로우 번** 중 하나를 고르세요. 짧은 머리는 항상 원래 모양을 유지합니다.
- **보관함** · 카드 선택 후 항목을 하나씩 가져옵니다. **카드 보관**으로 복사본을 만들고 아래 **저장**으로 주행할 라이더를 정합니다.
- **파일** · **캐릭터 시트**에서 여러 각도의 PNG와 ZIP을 만들 수 있습니다. **설정 열기**에서 Pelagic ZIP이나 `pelagic.json`을 고르세요.

이 저장소에는 라이더 스튜디오가 들어 있습니다. 아래 웹 게임과 다운로드는 호라이즌 프리뷰 2입니다. 유나는 로컬에서 실행하거나 Apple 앱을 직접 빌드하면 만날 수 있습니다.

## 웹 게임과 이전 버전

**[호라이즌 바로 타기](https://keeneye7.github.io/pelagic/?lang=ko)** · [제작 노트](https://keeneye7.github.io/?lang=ko) · [v1.1.0-preview.2 다운로드](https://github.com/keeneye7/pelagic/releases/tag/v1.1.0-preview.2) · [English](README.md)

뉴욕에서는 지하철과 나란히 맨해튼교를 건넙니다. 서울 잠수교에서는 분수의 불빛 아래를 지나고, 도쿄 스미다강에서는 흩날리는 벚꽃을 따라갑니다. 도시를 벗어나면 자이언의 붉은 사암과 요세미티의 화강암 절벽이 기다립니다.

[![서울, 도쿄, 뉴욕, 자이언, 요세미티의 게임 화면](docs/horizon.jpg)](https://keeneye7.github.io/?lang=ko#rides)

Pelagic은 브라우저에서 16개 코스를 달리는 무료 오픈소스 실내 자전거 게임입니다. WebGL 2 환경에서 키보드, 화면 버튼, 블루투스 파워미터 또는 호환 트레이너로 즐길 수 있습니다. 화면과 동료 라이더의 페이스, 주행음은 기기에서 실시간으로 계산합니다. 계정이나 구독은 필요 없습니다.

[2분 영상과 출발점 25곳](https://keeneye7.github.io/?lang=ko&route=nyc&scene=1#rides) · [4K60](https://github.com/keeneye7/pelagic/releases/download/v1.1.0-preview.2/Pelagic-Horizon-4K60.mp4) · [1080p60](https://github.com/keeneye7/pelagic/releases/download/v1.1.0-preview.2/Pelagic-Horizon-1080p60.mp4) · [전후 비교 15쌍](https://keeneye7.github.io/?lang=ko#compare) · [연구 기록 51건](https://keeneye7.github.io/?lang=ko#reading)

## 호라이즌 프리뷰 · 1.1.0-preview.2

[도쿄의 저녁 벚꽃길](https://keeneye7.github.io/pelagic/?route=tokyo&scene=5&lang=ko)에서 **장비 없이 체험**을 선택하세요. 다른 출발점을 찾으려면 첫 화면의 **새 코스 5곳 둘러보기**에서 코스를 고르세요. **24초 미리보기** 중 원하는 순간에 **출발점으로 선택**을 누르면 됩니다. 처음부터 타려면 미리보기를 건너뛰고 체험을 시작하세요.

| 바로 타기 | 중심선 길이 | 풍경 |
| --- | ---: | --- |
| [뉴욕](https://keeneye7.github.io/pelagic/?route=nyc&lang=ko) | 5.98km | 브루클린 부두, 덤보 벽돌 창고, 맨해튼교와 지하철 |
| [서울](https://keeneye7.github.io/pelagic/?route=seoul&lang=ko) | 8.68km | 잠수교와 반포대교 분수, 이촌, 여의도 전망 |
| [도쿄](https://keeneye7.github.io/pelagic/?route=tokyo&lang=ko) | 4.44km | 아사쿠사, 도부 철교, 스미다 공원의 벚꽃길 |
| [자이언](https://keeneye7.github.io/pelagic/?route=zion&lang=ko) | 9.89km | 버진강과 붉은 사암 협곡 |
| [요세미티](https://keeneye7.github.io/pelagic/?route=yosemite&lang=ko) | 20.34km | 브라이덜베일 크리크, 화강암 절벽과 머세드강 |

`C`로 시점, `V`로 빛과 안개를 바꿉니다. `N`은 다음 구간, `H`는 계기판 표시, `Space`를 길게 누르면 감속합니다. 코스는 다섯 개로 나뉘며 일시정지 중 운동 기록을 유지한 채 옮길 수 있습니다. 요세미티는 순환형이고 다른 네 곳은 끝에서 화면을 잠깐 전환해 처음으로 이어집니다. 기존 11개 선택지와 2분 미리보기도 남아 있습니다.

**실내 주행 전용입니다.** 경사와 건물, 계절, 교량 높이와 통행 조건은 현실과 다릅니다. 스미다강 테라스에는 보행자 전용 구간이 있습니다. [지형 자료 안내](tools/atlas/README.md)와 [출처 및 이용 조건](public/credits.html#atlas-ko)을 확인하세요.

각 코스 주소에 `&scene=1`부터 `&scene=5`를 붙이면 24초 미리보기 속 장면을 출발점으로 고를 수 있습니다. `?route=seoul&scene=2&lang=ko`는 서울 달빛무지개분수에서 열립니다. **장비 없이 체험**을 누르면 시간과 거리, 속도가 0부터 시작합니다.

지원하는 WebGL 2 기기에서 높음과 최대 해상도 설정을 사용하면 자체 신경망 두 개가 간접광을 계산하고 연속된 화면의 세부를 복원합니다. 게임에서 생성한 조명과 영상 표본으로 학습했습니다. NVIDIA DLSS 모델이나 드라이버는 포함하지 않습니다. [제작 및 연구 노트](docs/HORIZON.ko.md) · [렌더링 실측](docs/RENDERING.md) · [검증 절차](docs/VERIFY-HORIZON.md)

## 1.0의 여정

[![파도, 구름과 두 알프스 코스](docs/preview.jpg)](https://keeneye7.github.io/pelagic/?route=tour&lang=ko)

그랜드 투어는 해안, 파도, 구름, 설산을 일곱 구간으로 잇습니다. 한 바퀴에 약 88km를 달립니다. 1.0의 19개 장면 중 [헤어핀](https://keeneye7.github.io/pelagic-1.0.html?lang=ko#film-3), [파도 안쪽](https://keeneye7.github.io/pelagic-1.0.html?lang=ko#film-15), [구름 사이](https://keeneye7.github.io/pelagic-1.0.html?lang=ko#film-17)를 골라 보세요. 두 영상 모두 게임 엔진에서 한 프레임씩 그렸습니다. 실시간 속도는 기기에 따라 달라집니다.

[1.0 게임](https://keeneye7.github.io/pelagic/v1/?lang=ko) · [제작 노트 0.9 → 1.0](https://keeneye7.github.io/pelagic-1.0.html?lang=ko) · [1.0 다운로드](https://github.com/keeneye7/pelagic/releases/tag/v1.0.0) · [Astra Games](https://astra-games.ycombinator.com/g/pelagic-25a)

[한국어로 시작하기](PLAY.ko.md) · [English guide](PLAY.md) · [X와 영상 연구](docs/RESEARCH.md) · [오픈소스 대안](docs/ALTERNATIVES.md) · [재사용 스킬](skills/README.ko.md) · [기술 검증](docs/VERIFY.md) · [영상 제작 노트 만들기](docs/VERIFY-0.9.ko.md#오프라인-영상-제작-노트)

## 실행 방법

기본 언어는 영어입니다. 첫 화면에서 **한국어**를 선택하거나 [한국어 링크](https://keeneye7.github.io/pelagic/?lang=ko)를 열어도 됩니다.

| 받은 파일 | 시작 |
| --- | --- |
| `Pelagic.html` | Chrome에서 파일을 열고 **장비 없이 체험**을 선택합니다. 인터넷 없이도 동작합니다. |
| `Pelagic-play.zip` | 압축을 풀고 Node.js 22.12 이상이 설치된 환경에서 `Play Pelagic.command` 또는 `Play Pelagic.cmd`를 엽니다. Bluetooth 연결에 권장합니다. |
| `Pelagic-source.zip` 또는 Git 저장소 | 아래 명령으로 라이브러리를 설치하고 빌드합니다. 생성한 파일은 `dist/`에 있습니다. |
| `Pelagic-skills.zip` | [스킬 실행 가이드](skills/README.ko.md)를 참고하세요. 코스 제작, 조사, 영상 검수, 가상 트레이너 시험에 쓸 수 있습니다. |
| `Horizon-offline.zip` | 압축을 풀어 오프라인 제작 노트, 지도와 2분 영상, 게임을 함께 엽니다. |
| `Pelagic-samples.zip` | 신경망 학습을 재현할 때 쓰는 선택 자료입니다. |
| `SHA256SUMS.txt` | 첨부 파일의 SHA-256 해시입니다. |

```sh
git clone https://github.com/keeneye7/pelagic.git
cd pelagic
npm ci
npm run build
npm start
```

서버를 시작한 뒤 [로컬 게임](http://127.0.0.1:4952/?lang=ko&route=tour)을 엽니다. `npm run play`로 시작하면 브라우저도 엽니다. `npm run dev`는 개발 서버를 실행하며 `npm run portable`은 오프라인 파일 `releases/Pelagic.html`을 만듭니다. HTTPS로 직접 호스팅할 때는 `dist/` 내용만 올리면 됩니다.

## 처음 타는 1분

첫 화면에서 **2분 미리보기**를 누르면 실제 게임에서 설산부터 구름 항로까지 19개 장면을 둘러볼 수 있습니다. 아래 막대로 장면을 고르거나 `← →`로 이동하고, `Space`로 멈춰 보세요. **출발점으로 선택**을 누르면 현재 위치·시점·하늘로 새 주행을 준비합니다. 미리보기 중에는 트레이너에 저항 명령을 보내지 않습니다.

1. **장비 없이 체험**으로 출발해 보세요. 기본값은 156W와 자동 조향입니다. `↑ ↓`로 파워를 올리고 내립니다. `0` 또는 W 표시를 누르면 0W로 굴러갑니다. 다시 누르면 이전 출력으로 돌아옵니다.
2. **그랜드 투어**에서 `N`을 한 번 누르면 서핑, 두 번 누르면 구름 비행, 세 번 누르면 설산으로 이동합니다. 건너뛴 거리는 운동량에 더하지 않습니다.
3. `C`로 추적·핸들·시네마틱·라이더 정면·근접 추적 시점을 바꿉니다. 파도에서 시네마틱을 선택하면 카메라가 수면 위에서 라이더를 추월합니다. `V`로 하늘과 계절을 바꾸고 `H` 또는 풍경을 눌러 계기판을 감춥니다.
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
- 소리는 Web Audio로 합성합니다. 영상, 음악, 원격 AI 서비스 또는 외부 에셋 서버에 의존하지 않습니다. 브라우저에는 언어·화질·시점 등 선택한 설정, 라이더 카드와 직접 저장한 출발점 하나를 보관합니다. 파워와 운동 기록을 원격으로 전송하지 않습니다.
- `npm run verify`로 테스트·가상 장비 시험·경로 검사·빌드를 실행합니다. [검증과 배포](docs/VERIFY.md)에 60fps 녹화, 실제 GPU 측정, 스킬 확인 방법이 있습니다.

## 다음 프로젝트에서 재사용하기

`$ride-studio`에 영상 링크와 구현 목표를 함께 보내세요. 장면 조사, 연속 지형과 카메라 제작, 기기 연동, 고정 시점 영상과 장거리 경계 검사를 이어서 실행할 수 있습니다. [다섯 스킬의 설치와 예시](skills/README.ko.md)에서 각 도구를 따로 실행하는 방법도 확인할 수 있습니다.

## 라이선스

라이더 데이터에는 [GNM v4](public/licenses/gnm.txt)에서 가공한 형상과 [NeDO](public/licenses/nedo.txt)로 계산한 옷의 변위가 들어갑니다. ZIP 파일은 [fflate](public/licenses/fflate.txt)로 처리합니다.

직접 작성한 코드·셰이더·절차 모델·제작 도구와 다섯 스킬은 [MIT](LICENSE)입니다. **Derived from © swisstopo.** USGS 3DEP. Contains modified Copernicus Sentinel data 2021, 2023, 2025. 서울의 © OpenStreetMap 기여자 및 Overture 가공 데이터베이스에는 ODbL 1.0, 일본 국토교통성 PLATEAU 및 해당 지자체와 유타 UGRC 도로 자료에는 CC BY 4.0을 적용합니다. NYC Open Data, USDA FSA, NPS의 지형 및 항공사진, Poly Haven 재질, Three.js와 서체에는 각 제공 조건이 적용됩니다. [제작자와 이용 조건](public/credits.html) 및 [라이선스 파일](public/licenses)을 배포본에 함께 넣었습니다. 참고한 원본 영상과 다른 게임의 자산은 배포본에 포함하지 않았습니다.
