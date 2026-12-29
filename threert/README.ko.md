# Pelagic Tokyo

[English](README.md) · [플레이 가이드](../PLAY.ko.md) · [제작 노트](../docs/PACELINE.ko.md) · [프로젝트 홈](../README.ko.md)

![스카이트리와 철교를 향해 달리는 두 라이더](../docs/qa/paceline/skyline.jpg)

스미다강 서쪽 테라스를 따라 4.44km를 달립니다. 브라우저와 Mac 앱은 같은 코스, 커플 라이더, 초당 120회의 운동 계산을 사용합니다. 나머지 15개 코스와 온라인 방은 기본 게임에서 실행합니다. 두 버전의 단축키는 아래와 같이 다릅니다.

## 소스에서 만들기

Pelagic 프로젝트 최상위 폴더에서 Git과 Node.js 24 이상으로 실행합니다. 기본 WebGL판은 ThreeRT SDK 없이 실행할 수 있습니다.

```sh
npm ci
npm run tokyo:setup
npm run build:tokyo
npm run tokyo:play
```

1. 설치 명령이 [ThreeRT ef37e1b](https://github.com/meshy-dev/ThreeRT/tree/ef37e1b73975e2f86ffa4ed3725b2a88318b4283)를 `.threert-sdk`에 받고 고정한 의존성을 설치합니다. 같은 버전을 이미 받았다면 SDK 폴더에서 `npm ci`를 실행하고 `THREERT_ROOT`에 그 절대 경로를 지정해도 됩니다. ThreeRT와 기본 WebGL 게임은 모두 Three.js r188을 사용합니다. 두 렌더러는 별도로 빌드하며 주행 데이터만 주고받습니다.
2. `tokyo:pack`이 PLATEAU의 건물 구획 등 저장소의 데이터를 읽어 `threert/assets`에 약 234MiB의 지형과 라이더 데이터를 생성합니다. `tokyo:check`로 파일 범위, 인덱스, 배치와 체크섬을 검사합니다. SDK 캐시와 생성한 대용량 파일은 로컬에만 둡니다.
3. `build:tokyo`는 두 단계와 기본 게임 빌드를 마치고 `dist/sumida`를 만듭니다. 이후 `npm run build`를 실행하면 `dist`가 교체됩니다. `npm run tokyo:web`으로 렌더러를 다시 추가하세요.
4. `tokyo:play`로 [도쿄 파트너 모드](http://127.0.0.1:4952/?route=tokyo&team=pair&renderer=threert&lang=ko)를 엽니다. **장비 없이 체험** 또는 **트레이너 연결**을 누르면 스미다 공원에서 출발합니다. 코스 첫 구간에서 타려면 주소에 `&start=origin`을 붙이세요.

웹에서는 로컬 주소 또는 HTTPS로 접속하고 WebGPU 지원 브라우저를 사용하세요. 도쿄의 설정에 **ThreeRT**가 표시됩니다. 먼저 기본판으로 달리다 지형이 준비되면 ThreeRT 가상 지오메트리를 쓰는 WebGPU 래스터 렌더러로 전환합니다. 온라인 방, 솔로, 그룹 및 다른 코스는 기존 렌더러로 실행합니다. WebGPU를 쓸 수 없으면 WebGL로 계속 달립니다. 일시정지 후 설정에서 바꾸거나 `&renderer=webgl`로 시작할 수 있습니다.

기본 서버는 바이너리 파일의 일부만 반환하는 HTTP 206과 두 메시 디코더의 WebAssembly 실행을 지원합니다. 직접 호스팅할 때도 이 조건과 동일 출처 에셋 접근을 허용하세요. 부분 요청에 파일 전체를 돌려주면 브라우저에 버퍼 한 개를 보관합니다. HTML 파일을 직접 여는 형태에서는 ThreeRT가 비활성화됩니다.

소스를 커밋하고 SDK를 설치한 뒤 `npm run release -- --tokyo`를 실행하면 `releases/`에 오프라인판과 브라우저용 압축 파일을 만듭니다. 브라우저 실행 팩에 ThreeRT 확장이 포함됩니다. 단일 HTML과 기본 `npm run release`는 WebGL을 사용합니다. Mac 앱은 따로 빌드합니다.

## 정적 호스팅

[공개 웹판](https://keeneye7.github.io/pelagic/?route=tokyo&team=pair&lang=ko)은 WebGL 2를 사용합니다. `npm ci`와 `npm run build:pages`를 실행한 뒤 `dist/`를 배포합니다. ThreeRT SDK와 추가 지형 파일은 포함하지 않습니다.

### ThreeRT 비교 실험

`npm ci`와 `npm run tokyo:setup`을 마친 뒤 `npm run build:pages:research`를 실행합니다. 기본 배포와 분리된 로컬 서버나 별도 HTTPS 주소에서 `dist/`를 제공하고 `?route=tokyo&team=pair&renderer=threert`로 실행하세요. 하위 경로로 배포하거나 HTTP 부분 요청을 지원하지 않는 서버를 써도 됩니다. 바이너리에 gzip 인코딩 헤더를 따로 붙이지 마세요. 브라우저의 DecompressionStream이 압축을 풉니다.

건물과 나무의 메시를 디테일 단계별로 모아 압축 전 최대 2MiB씩 나눕니다. 복원된 모든 바이트를 원본과 대조합니다. 브라우저는 같은 조각을 동시에 요청하면 한 번만 받고 복원된 조각을 최대 24MiB까지 캐시합니다. ThreeRT가 준비되는 동안에는 WebGL로 달립니다. 정적 웹판에서는 가상 파트너와 그룹을 지원합니다. 실시간 방은 `npm run build:tokyo`로 만든 기본 배포본을 [방 서버](../docs/PACELINE.ko.md#수업-열기)에서 실행하세요.

## Mac 앱

Apple Silicon Mac과 Xcode 명령줄 도구, Metal, rustup이 필요합니다. 고정한 SDK가 Rust 1.100.0을 요청합니다. 처음에는 네트워크와 Cargo 빌드용 여유 공간이 필요합니다. M5 Max에서 확인했습니다. [ThreeRT 하이브리드 호스트](https://github.com/meshy-dev/ThreeRT/blob/ef37e1b73975e2f86ffa4ed3725b2a88318b4283/webgpu/HYBRID.md)가 지원 기기에서 레이 쿼리와 화면 복원을 맡습니다.

```sh
# 위 설치와 도쿄 데이터 생성 이후 실행
npm run tokyo:mac
open "releases/Atelier/Pelagic Tokyo.app"
```

빌드 과정에서 JavaScriptCore용 [JIT 권한](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.security.cs.allow-jit)을 설정하고 임시 로컬 서명을 합니다. Apple 공증을 받지 않은 개발 빌드입니다. 기존 앱이 있으면 `npm run tokyo:mac -- "releases/Tokyo Test.app"`처럼 새 경로를 지정하세요. 앱 내부 파일은 함께 유지하세요. 첫 실행 시 셰이더 컴파일 때문에 오래 걸릴 수 있습니다.

| Mac 앱 단축키 | 동작 |
| --- | --- |
| `I` | 설정 열기. 각 항목을 눌러도 바뀝니다. |
| `L` · `T` | 영어와 한국어 전환, 네 가지 색상 테마 변경 |
| `R` · `Q` · `K` | 라이더 교체, 선두 교대, 두 사람의 옷 변경. 위치 표시를 눌러도 선두가 바뀝니다. |
| `W` / `S` 또는 ↑ / ↓ · `X` | 체험 출력을 20W씩 조절하거나 0W로 놓기 |
| `A` / `D` 또는 ← / → · `B` | 조향, 제동 |
| `C` 또는 `1`–`6` | 추적, 핸들바, 시네마틱, 라이더 정면, 근접 후방, 구동계 측면 |
| `N` · `V` · `G` | 다음 구간, 채광 전환, 다음 지점 안내 켜기 및 끄기 |
| `P` 또는 스페이스 · `H` · `F` | 일시정지, 계기판 숨기기, 동작 줄이기 |
| `M` | 체험 출력과 읽기 전용 파워미터 전환 |

### Mac에서 파워미터 연결하기

1. `npm run tokyo:meter`를 실행하거나 플레이어 패키지에서 `Open Power Meter.command`를 엽니다. 필요하면 데스크톱 Chrome에서 [로컬 연결 화면](http://127.0.0.1:4896/)을 엽니다.
2. **기기 연결**을 눌러 Cycling Power 또는 FTMS Indoor Bike 장치를 선택합니다. 측정값을 확인하고 탭은 열어 둡니다.
3. Mac 앱으로 돌아와 `M`을 누릅니다. 연결이 끊기거나 값이 오래되면 입력은 0W가 됩니다. 자전거는 관성으로 더 움직일 수 있습니다. `M`을 다시 누르면 키보드 입력 0W로 돌아갑니다.
4. 브라우저에서 **연결 해제**를 누르고 터미널에서 Ctrl+C로 종료합니다.

블루투스 연결 서버는 이 기기의 IPv4 루프백으로만 열립니다. 출력과 케이던스만 앱으로 보냅니다. 연결이 끊기면 출력 해제 신호가 전달되고, 앱은 1.8초가 지난 값을 버립니다. 이 경로는 저항 제어 권한을 요청하지 않습니다. FTMS 지형 저항이나 운동 내보내기는 [기본 게임](../PLAY.ko.md)에서 사용하세요.

## 검증하기

```sh
npm test
npm run tokyo:check
npm run audit:tokyo
```

마지막 명령은 Mac 전용입니다. 4896번 포트를 먼저 비워 주세요. 임시로 서명한 앱에 227W와 92rpm을 모의 전송하고, 설정 버튼과 네 개의 GPU 정점 버퍼를 세 자세에서 대조합니다. 자동 렌더 캡처에는 WebKit 계기판이 빠집니다. 실제 트레이너, 디스플레이 표시 간격, 장기 발열은 별도의 실기기 확인이 필요합니다.

## 출처

[코스 크레딧](../public/credits.html), [이용 조건](../public/licenses/), SDK 고지문을 함께 제공합니다. 도시 자료는 일본 국토교통성 PLATEAU가 출처입니다. 테라스, 식생, 채광, 배의 경로, 교각 여유 공간과 주행 규칙은 실내 체험용으로 구성했습니다. 실제 도로나 수상 교통의 길 안내에 쓸 수 없습니다.
