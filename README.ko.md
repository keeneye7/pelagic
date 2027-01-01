# Pelagic

[English](README.md) · [조작법](PLAY.ko.md) · [변경 기록](CHANGELOG.md) · [☕ 커피 한 잔 후원하기](https://buymeacoffee.com/pelagic)

**[게임 시작](https://pelagic-ride.vercel.app/?lang=ko) · [국토종주 열기](https://pelagic-ride.vercel.app/?lang=ko&korea=cross) · [이화령 내리막 출발](https://pelagic-ride.vercel.app/?lang=ko&korea=kr-cross-14&m=1405&camera=chase&person=yuna&bike=road)**

인천에서 부산까지 27구간을 이어 달리거나, 성수대교 아래 강변과 유나가 달리는 이화령 숲길을 둘러보세요. Pelagic은 기존 도쿄·알프스·파도·구름 등을 포함한 16개 모드와 한국 18코스 87구간을 담은 오픈소스 실내 자전거 게임입니다. 지원하는 블루투스 파워미터, 스마트 트레이너 또는 키보드로 달릴 수 있습니다.

[![유나가 문경 쪽으로 내려가는 이화령 숲길](docs/korea/wayside/ihwa-after.webp)](https://pelagic-ride.vercel.app/?lang=ko&korea=kr-cross-14&m=1405&camera=chase&person=yuna&bike=road)

## 국토종주와 한국 코스

구간과 인물, 카메라를 고른 뒤 **라이딩 시작**을 누르세요. 다음 구간으로 넘어가도 누적 거리와 시간, 에너지가 이어집니다. 중간에 멈출 때는 책갈피를 저장하세요. 같은 브라우저의 같은 사이트에서 이어 달릴 수 있습니다.

- **고갯길**　[기존 풍경으로 같은 굽이 열기](https://pelagic-ride.vercel.app/?lang=ko&korea=kr-cross-14&m=1405&camera=chase&person=yuna&bike=road&scenery=classic)에서 난간과 낙석 방지망, 햇빛 아래의 포장과 숲의 깊이를 비교해 보세요.
- **물가**　[북한강](https://pelagic-ride.vercel.app/?lang=ko&korea=kr-bukhan-02&m=10803&camera=chase&person=yuna&bike=road), [제주](https://pelagic-ride.vercel.app/?lang=ko&korea=kr-jeju-01&m=14800&camera=chase&person=yuna&bike=road), [성수대교](https://pelagic-ride.vercel.app/?lang=ko&korea=seongsu)에서 출발할 수 있습니다.
- **인물과 명소**　[인물 도감](https://pelagic-ride.vercel.app/?lang=ko&korea=people)에서 회원 24명의 다섯 가지 역할을 살펴보세요. 서울 코스에는 명소 32곳이 있습니다.

[전후 비교](docs/korea/wayside.ko.md) · [그리기 비용과 검증](docs/korea/landscape.ko.md) · [지도 데이터와 출처](docs/KOREA-DATA.ko.md) · [iPad 사용법](apple/PLAY.ko.md)

## 도쿄와 파도

<a href="https://pelagic-ride.vercel.app/?route=tokyo&amp;team=pair&amp;as=san&amp;order=follow&amp;kit=tide&amp;renderer=webgl&amp;lang=ko"><img width="49%" src="docs/qa/paceline/sumida-webgl.jpg" alt="스미다강 노을 속에서 유나를 따라가는 김산"></a>
<a href="https://pelagic-ride.vercel.app/?route=surf&amp;team=pair&amp;as=san&amp;order=follow&amp;kit=tide&amp;renderer=webgl&amp;lang=ko"><img width="49%" src="docs/qa/paceline/surf-webgl.jpg" alt="두 사람이 파도 안쪽을 달리며 남긴 물자국"></a>

## 시작하기

[도쿄에서 출발](https://pelagic-ride.vercel.app/?route=tokyo&team=pair&as=san&order=follow&kit=tide&renderer=webgl&lang=ko) · [파도에서 출발](https://pelagic-ride.vercel.app/?route=surf&team=pair&as=san&order=follow&kit=tide&renderer=webgl&lang=ko) · [파트너와 출발 지점 선택](https://keeneye7.github.io/?lang=ko#pair)

**장비 없이 체험**을 누르면 바로 달릴 수 있습니다. 웹에서 가상 동료와 함께 달릴 수 있습니다. 지원 기기에서는 WebGPU를 쓰며, 호환이 필요할 때는 WebGL 2를 사용합니다. [온라인 수업](docs/PACELINE.ko.md#수업-열기)은 서버를 따로 열어야 합니다.

도쿄에서는 `C`로 옆 시점을 골라 바퀴살과 난간이 스쳐 지나가는 모습을 보세요. 파도에서는 체험 중에 `0`을 누르거나 파워 숫자를 누르면 페달을 멈춥니다. 두 보드가 각자의 속도로 남긴 거품이 흩어집니다. 한 번 더 누르면 다시 페달을 밟습니다.

### 로컬에서 실행하기

아래 명령은 Node.js 24에서 실행하세요. 처음에는 영어로 열립니다. 상단에서 **한국어**를 선택하세요.

```sh
git clone https://github.com/keeneye7/pelagic.git
cd pelagic
npm ci
npm run build
npm run play
```

**장비 없이 체험** 또는 **트레이너 연결**을 선택합니다. 아래 링크는 [기본 로컬 플레이어](http://127.0.0.1:4952/?lang=ko)에서 열립니다. 자동 조향이 켜져 있습니다. 브라우저에서 화살표로 체험 출력과 방향을 조절합니다. `C`는 시점 전환, `V`는 빛, `H`는 계기판 표시, `Esc`는 일시정지입니다.

| 주행 방식 | 먼저 해 볼 일 |
| --- | --- |
| [도쿄 커플 라이딩](http://127.0.0.1:4952/?route=tokyo&team=pair&as=yuna&kit=coral&order=lead&lang=ko) | 유나로 앞에서 출발하세요. `Q` 또는 파트너 이름 옆 화살표를 누르면 김산이 선두로 갑니다. |
| [가상 그룹](http://127.0.0.1:4952/?route=coast&team=group&size=6&lang=ko) | 24명의 동료 가운데 함께 달릴 사람을 고릅니다. 내 라이더를 포함해 최대 8명입니다. |
| [친구 초대](http://127.0.0.1:4952/?team=online&lang=ko) | 최대 6명이 한 방에서 달립니다. 수업을 열면 강사의 안내와 구간 시간을 함께 보고 네 가지 응답을 보낼 수 있습니다. [다른 기기와 연결](docs/GROUP-RIDE.ko.md#실행과-비공개-운영) |
| [라이더 스튜디오](http://127.0.0.1:4952/?studio=portrait&rider=yuna&lang=ko) | 운동 강도별 표정을 비교하고 커플 룩과 자전거를 고릅니다. [로드 4종과 MTB 3종](docs/ATELIER.ko.md) |

[![커플 라이딩의 주행 순서와 의상을 고르는 화면](docs/qa/paceline/pair-ko.jpg)](docs/PACELINE.ko.md)

한국 코스가 들어 있는 단일 파일은 `npm run portable:korea`로 만듭니다. 로컬에서 한국 코스를 바로 열려면 `npm run build` 후 `npm run korea -- --ko`를 실행합니다. 포트가 바뀌면 저장한 책갈피가 보이지 않을 수 있습니다.

## 별도 실험 빌드에서 ThreeRT로 달리기

기본 게임에서 별도 SDK 없이 도쿄를 달릴 수 있습니다. 아래 명령으로 [ThreeRT](https://github.com/meshy-dev/ThreeRT/tree/ef37e1b73975e2f86ffa4ed3725b2a88318b4283)의 지형 스트리밍 기능을 더합니다. 같은 폴더에서 Node 24 이상과 Git으로 실행하세요. 첫 실행 때 SDK를 받고 저장소에 있는 자료로 도쿄를 만듭니다.

```sh
npm run tokyo:setup
npm run build:tokyo
npm run tokyo:play
```

| 실행 환경 | 도쿄 렌더링 | 실행 방법 |
| --- | --- | --- |
| 브라우저 | 로컬 파트너 주행 중 WebGPU로 지형을 읽습니다. 다른 모드나 지원하지 않는 환경에서는 WebGL로 이어집니다. | [스미다 공원](http://127.0.0.1:4952/?route=tokyo&team=pair&renderer=threert&lang=ko)에서 **장비 없이 체험**을 선택합니다. |
| Apple Silicon Mac | 지원 GPU에서 Metal 레이 쿼리를 쓰는 ThreeRT 하이브리드 앱입니다. 도쿄 전용이며 키보드나 읽기 전용 파워미터로 달립니다. | [Mac 앱 만들기](threert/README.ko.md#mac-앱). `I`로 설정을 열고 `L`로 언어를 바꿉니다. |
| [iPad와 iPhone](apple/PLAY.ko.md) | 기존 오프라인 Metal 렌더러와 기기별 MetalFX를 사용합니다. | 빌드 8은 커플 시점, 테마, 강사 수업을 지원합니다. |
| 단일 HTML | 기존 16개 모드에서 오프라인 주행과 가상 동료를 지원합니다. | `npm run portable`로 `releases/Pelagic.html`을 만듭니다. 온라인 방에는 서버가 필요합니다. |

[![석양에 물든 스미다강과 다가오는 유람선](docs/qa/paceline/river.jpg)](docs/PACELINE.ko.md)

[도쿄와 주행 제작 노트](docs/PACELINE.ko.md) · [수업 열기](docs/PACELINE.ko.md#수업-열기) · [아틀리에](docs/ATELIER.ko.md) · [라이더 자료 출처](tools/rider/README.md)

## 코스

[![뉴욕, 서울, 도쿄, 자이언과 요세미티](docs/horizon.jpg)](PLAY.ko.md)

| 바로 타기 | 중심선 길이 | 풍경 |
| --- | ---: | --- |
| [뉴욕](http://127.0.0.1:4952/?route=nyc&lang=ko) | 5.98km | 브루클린 부두, 덤보 벽돌 창고, 맨해튼교와 지하철 |
| [서울](http://127.0.0.1:4952/?route=seoul&lang=ko) | 8.68km | 잠수교와 반포대교 분수, 이촌, 여의도 전망 |
| [도쿄](http://127.0.0.1:4952/?route=tokyo&lang=ko) | 4.44km | 아사쿠사, 도부 철교, 스미다 공원의 벚꽃길 |
| [자이언](http://127.0.0.1:4952/?route=zion&lang=ko) | 9.89km | 버진강과 붉은 사암 협곡 |
| [요세미티](http://127.0.0.1:4952/?route=yosemite&lang=ko) | 20.34km | 브라이덜베일 크리크, 화강암 절벽과 머세드강 |

지도 기반 코스는 주소에 `&scene=1`부터 `&scene=5`를 붙여 24초 미리보기의 장면에서 출발할 수 있습니다. 도쿄 커플 주행에서 `&start=origin`을 붙이면 첫 구간으로 갑니다. 일시정지 후 출발점을 저장하거나 기록을 유지하면서 코스를 바꿀 수 있습니다.

**실내 주행 전용입니다.** 경사와 건물, 계절, 교량 높이와 통행 조건은 현실과 다릅니다. 스미다강 테라스에는 보행자 전용 구간이 있습니다. [지형 자료 안내](tools/atlas/README.md)와 [출처 및 이용 조건](public/credits.html#atlas-ko)을 확인하세요.

### 1.0의 여정

| 길 | 주행 방식 |
| --- | --- |
| [그랜드 투어](http://127.0.0.1:4952/?lang=ko&route=tour) | 해안과 서핑·비행, 설산, 고갯길, 여름과 겨울 파크, 맑은 설원, 능선 복귀를 한 세션에 담습니다. |
| [끝없는 여정](http://127.0.0.1:4952/?lang=ko&route=voyage) | 타이어가 바다에서 보드로, 큰 물결 위에서 날개로 바뀌고 다시 능선에 착지합니다. |
| [햇살 해안](http://127.0.0.1:4952/?lang=ko&route=coast) · [하늘 정원](http://127.0.0.1:4952/?lang=ko&route=trail) | 항구와 교량을 지나거나 급한 흙 능선을 탑니다. 에너지를 모아 가속하고 `Space`로 도약합니다. |
| [청록빛 파도](http://127.0.0.1:4952/?lang=ko&route=surf) · [구름 항로](http://127.0.0.1:4952/?lang=ko&route=sky) | 파워에 따라 물벽을 타는 높이가 바뀝니다. 구름 사이에서는 글라이더로 활공합니다. |
| [그랑 생베르나르](http://127.0.0.1:4952/?lang=ko&route=bernard) · [한겨울의 알프스](http://127.0.0.1:4952/?lang=ko&route=winter) | 스위스 15.9km 내리막의 헤어핀과 방호 갤러리를 통과합니다. 커브 전에 자동 감속하고 `Space`로 추가 제동합니다. |
| [산악 프리라이드](http://127.0.0.1:4952/?lang=ko&route=freeride) · [글레이셔 파크](http://127.0.0.1:4952/?lang=ko&route=snowpark) | 7.2km 구간에 배치한 뱅크와 점프대를 통과합니다. 속도에 따라 이륙과 착지 지점이 달라집니다. |
| [베르비에 파우더](http://127.0.0.1:4952/?lang=ko&route=powder) · [첫 정상에서 출발](http://127.0.0.1:4952/?lang=ko&route=powder&start=summit) | 실제 고도 위에 만든 가상 설원 세 코스의 총길이는 9.84km입니다. 기본 출발점은 침엽수 숲을 볼 수 있는 세 번째 코스입니다. |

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
- 소리는 Web Audio로 합성합니다. 영상, 음악, 원격 AI 서비스 또는 외부 에셋 서버에 의존하지 않습니다. 브라우저에는 언어·화질·시점 등 선택한 설정, 라이더 카드와 직접 저장한 출발점 하나를 보관합니다. 온라인에서는 프리셋, 상태, 동작을 공유합니다. [주행 정보와 초대 링크 처리](docs/GROUP-RIDE.ko.md#실행과-비공개-운영)를 확인해 주세요.
- `npm run verify`로 테스트·가상 장비 시험·경로 검사·빌드를 실행합니다. [검증과 배포](docs/VERIFY.md)에 60fps 녹화, 실제 GPU 측정, 스킬 확인 방법이 있습니다.


## 검증과 재사용

- `npm run build:vercel`은 가공 지도 다운로드와 출처를 포함한 정적 파일을 만듭니다. 배포는 별도입니다.
- `node tools/korea/audit-wayside.mjs`로 87구간에서 두 품질 단계로 도로의 경계를 검사할 수 있습니다.
- `npm run verify`로 단위 테스트, 가상 트레이너, 코스 검사, 기본판 빌드를 실행합니다. `dist`를 다시 만들면 `npm run tokyo:web`으로 도쿄 렌더러를 붙여 주세요.
- `npm run audit:formation -- --long`은 모든 코스에서 그룹, 선두, 후미를 검사합니다. `npm run audit:rooms -- --all`은 온라인 주행을 검사합니다.
- `npm run build:pages`로 [공개 웹판](threert/README.ko.md#정적-호스팅)을 만듭니다. 기본 빌드에는 도쿄 실험용 SDK가 필요 없습니다.
- `npm run tokyo:check`로 생성한 도쿄 데이터를 검사합니다. `npm run audit:tokyo`는 Mac에서 라이더 자세, 조작, 모의 파워미터 연결을 검사합니다.

[검증 기록](docs/VERIFY.md) · [조사 자료](docs/paceline-sources.csv) · [재사용할 스킬](skills/README.ko.md) · [기여 방법](CONTRIBUTING.md)

[호라이즌 제작 노트](https://keeneye7.github.io/pelagic-horizon.html?lang=ko) · [호라이즌 다운로드](https://github.com/keeneye7/pelagic/releases/tag/v1.1.0-preview.2) · [1.0 플레이](https://pelagic-ride.vercel.app/v1/?lang=ko)

## 라이선스

한국 지도 데이터베이스는 [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 자료로 만들었으며 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)으로 제공합니다. [가공 데이터 내려받기](https://pelagic-ride.vercel.app/korea/database.zip) · [출처](public/korea/db/CREDITS.txt) · [CMU 보행 자료와 조건](public/korea/models/people/GAIT.txt) · [외부 자산 고지](public/credits.html)

라이더 데이터에는 [GNM v4](public/licenses/gnm.txt)에서 가공한 형상과 [NeDO](public/licenses/nedo.txt)로 계산한 옷의 변위가 들어갑니다. ZIP 파일은 [fflate](public/licenses/fflate.txt)로 처리합니다.

직접 작성한 코드·셰이더·절차 모델·제작 도구와 다섯 스킬은 [MIT](LICENSE)입니다. **Derived from © swisstopo.** USGS 3DEP. Contains modified Copernicus Sentinel data 2021, 2023, 2025. 서울의 © OpenStreetMap 기여자 및 Overture 가공 데이터베이스에는 ODbL 1.0, 일본 국토교통성 PLATEAU 및 해당 지자체와 유타 UGRC 도로 자료에는 CC BY 4.0을 적용합니다. NYC Open Data, USDA FSA, NPS의 지형 및 항공사진, Poly Haven 재질, Three.js와 서체에는 각 제공 조건이 적용됩니다. [제작자와 이용 조건](public/credits.html) 및 [라이선스 파일](public/licenses)을 배포본에 함께 넣었습니다. 참고한 원본 영상과 다른 게임의 자산은 배포본에 포함하지 않았습니다.

도쿄 빌드에 [ThreeRT 고지문](https://github.com/meshy-dev/ThreeRT/blob/ef37e1b73975e2f86ffa4ed3725b2a88318b4283/THIRD_PARTY_NOTICES.md)을 포함합니다. 도쿄는 일본 국토교통성 PLATEAU 자료를 가공했습니다. 자료별 출처와 변경 내용은 [게임 크레딧](public/credits.html)을 확인하세요.
