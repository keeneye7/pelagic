# Pelagic 한국 코스 데이터

이 게임에는 서울 5개 코스, 인천·부산 국토종주, 강변·해안·산악 12개 코스가 있다. [코스 색인](../public/korea/db/index.json)에 18개 코스의 구간 87개와 서울 명소 32곳이 들어 있다. 구간 ID는 `kr-`로 시작한다. 거리와 장면은 실내 시뮬레이션을 위한 값이다. 실외 길 안내나 인증에는 사용할 수 없다.

## 인천 아라서해갑문에서 부산 낙동강하굿둑까지

[국토종주 27구간](../public/korea/db/groups/cross.json)을 이어 달리면 한강과 남한강에서 새재와 이화령을 거쳐 낙동강에 도달한다. 구간의 시작점, 주행선과 계측 방식을 구분해야 한다.

| 기준 | 거리 | 근거 |
|---|---:|---|
| 안내 거리 | 633km | [행정안전부의 2012년 개통 발표](https://www.mois.go.kr/frt/bbs/type010/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000008&nttId=28915) |
| 이 게임에 선별한 지도 원선 | 590,784.71m | [OSM 원선](../data/korea/osm/cross.json)의 노드 18,065개를 순서대로 이은 WGS84 타원체 거리 |
| 보정한 경로의 길이 인덱스 | 589,235.8m | 급격한 방향 변화를 다듬고 구간별로 압축한 [게임 중심선](../data/korea/geometry.json) |
| 게임 주행계 | 588,476.4~588,479.2m | 90W, 120W, 180W로 각각 27구간을 달린 [검증 결과](korea/journeys.json) |

공식 안내의 기준선과 게임에서 고른 도로는 같지 않다. 게임은 인증점 순서와 연결 가능성을 따라 지도 그래프에서 경로를 골랐다. 인증센터와 주행선의 이격, 지선·우회로 선택, 시기에 따른 노선 변동이 거리 차이를 만들 수 있다. 633km와 지도 원선 사이의 42.22km를 원인별로 정확히 배분할 근거는 없다. 원선을 보정하는 과정에서 생긴 차이는 약 1.55km다. [주행 계산](../src/ride.js)과 [바퀴 이동량](../src/wheelPath.js)은 속도·경사·차선·방향 변화를 반영한다. 구간 진행 거리는 표본을 찾기 위한 인덱스라서 주행계와 다를 수 있다.

## 자료를 따라가는 순서

1. [입력 파일 사전](../data/korea/README.ko.md)에서 좌표계와 단위를 확인한다. [입력 출처](../data/korea/inputs.json), [공식 코스 안내 목록](../data/korea/official.json), [해시 목록](../data/korea/manifest.json)은 원선과 가공본을 구분한다.
2. `public/korea/db/stages/`는 중심선, 경사와 도로 속성을 담고 `public/korea/db/terrain/`은 주위 지형과 물가를 담는다. 교량과 터널에서 지형의 고도를 자전거의 고도로 사용할 수 없다. 구간을 건너갈 때는 [주행 상태](../src/korea/journey.js)를 유지한 채 좌표 원점을 바꾼다.
3. 서울과 한강의 [교량 표본](korea/han-crossings.json), [가로 시설 대조](korea/streets.json), [국토종주 장면 안내](korea/cross-pov.ko.md)에는 위치 근거를 표시했다. 국토종주 03의 13,501.68m와 한강 동쪽의 7,614.60m는 같은 성수대교 남단을 가리킨다. [건물 데이터](../src/korea/places/seongsu-blocks.js)와 [재생성 도구](../tools/korea/geo/seongsu-blocks.py)는 분리돼 있다.
4. [지형과 도로 재질](korea/landscape.ko.md)은 실제 지도에서 얻은 위치와 가상으로 연출한 수목·시설물을 조합한다. [실행 화면 비교](korea/wayside.ko.md)에서 세 장소의 변화를 확인할 수 있다.

## 재현과 배포

Node 24에서 `npm ci` 후 아래 명령을 실행한다. 첫 명령은 데이터 해시와 경로를, 두 번째는 각 구간의 화면 경계를, 세 번째는 120Hz 주행과 복원을 검사한다.

```sh
node --test tests/korea-data.test.js
node tools/korea/audit-wayside.mjs
node tools/korea/audit-journey.mjs
```

지도부터 다시 만들 때는 [지리 데이터 도구](../tools/korea/geo/README.ko.md)를 따른다. 일반 웹 플레이에는 원본 타일을 다시 받을 필요가 없다.

- 지도와 수계, 도로와 시설 자료는 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)의 가공본이다. 파생 데이터베이스에는 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 적용한다. [배포용 데이터 내려받기](https://pelagic-ride.vercel.app/korea/database.zip)에는 성수대교 건너편 건물 344동도 포함된다.
- 고도는 Mapzen과 USGS 등에서 제공한 자료를 썼고, 전국 외곽선에는 Natural Earth를 썼다. 자세한 출처와 표기 조건은 [지도 고지](../public/korea/db/CREDITS.txt)에 있다. 정적 웹사이트를 만들 때는 `npm run build:vercel`로 가공 데이터 다운로드와 고지를 함께 생성할 수 있다.
- 인물 가공에는 [GNM](../public/licenses/gnm.txt), [NeDO](../public/licenses/nedo.txt)와 [CMU 보행 자료](../public/korea/models/people/GAIT.txt)의 조건이 적용된다. [외부 자산 출처](../public/credits.html)를 함께 보존한다.
