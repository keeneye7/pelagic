# 한국 코스 원선과 지형 자료

이 폴더의 입력 자료는 [실행용 데이터](../../public/korea/db/)와 분리되어 있다. [한국 코스 제작 기록](../../docs/KOREA-DATA.ko.md)에서 공식 거리, 한강 영상 대조, 지형 보정, 재현 명령을 확인할 수 있다. [변환 도구](../../tools/korea/geo/)는 원선과 구간 파일을 처음부터 다시 계산해 비교한다.

## 자료의 구분

| 파일 | 내용 |
| --- | --- |
| [inputs.json](inputs.json) | 원본 PBF 1개, Skadi 고도 타일 16개, 국가 윤곽 1개의 URL, 자료 시각, 내려받은 시각, 바이트 수, SHA-256, 라이선스 |
| [official.json](official.json) | 정부 안내 웹페이지 19건의 주소·확인 시각·해시와 해당 페이지에 표시된 거리 |
| [osm/](osm/) | 노드와 도로를 순서대로 선별한 원선 18개. 도로 그래프와 인증 지점을 기준으로 직접 경로를 계산했다. |
| [seoul.json.gz](seoul.json.gz) | 선택한 건물 윤곽과 높이·층수 태그, 명소가 되는 지물 및 한강 경계 |
| [field.json.gz](field.json.gz) | 시설물과 지형지물 1,663개를 지도 ID로 찾는 표. 각 항목은 `[선택 태그, 좌표]`이다. |
| [han.json.gz](han.json.gz) | 한강 맞은편 건물 320개와 연결부를 탐색한 도로·철도·보행로 146개의 선별 자료. 이들의 높이·층수, 원본 노드 순서와 WGS84 좌표를 확인할 수 있다. |
| [land.json.gz](land.json.gz) | 전국 13개 코스의 연선 자료. 도로별 원래 노드 순서와 좌우 태그, 보행로 367개, 건물 윤곽 8,870개, 토지 피복 2,302개를 포함한다. 큰 폴리곤은 길 주변만 잘라 보관했다. |
| [street.json.gz](street.json.gz) | 전국 77개 구간에 인접한 가로 시설 후보 1,995곳. OSM 노드 ID, WGS84 경도와 위도, 종류, 표시 정보 순이다. 정류장에는 지붕 유무, 지하철 출입구에는 숫자 번호, 횡단보도에는 신호 여부를 담았다. 0은 정보가 없을 때도 쓰므로 시설이 없다는 뜻으로 읽지 않는다. |
| [water.geojsonl.gz](water.geojsonl.gz) | 한 줄에 지물 하나를 담은 GeoJSON. 한국 추출본의 해안선과 코스 주변의 담수 지물 |
| [hydro.json](hydro.json) | 구간별로 수계 선별에 사용한 OSM ID. `coast`, `river`, `lake`로 나뉘며 새로 자른 수면과 일대일 대응하지 않는다. |
| [skadi.npz](skadi.npz) | 고도 보간에 쓰인 격자 꼭짓점 값. 전체 타일을 다시 받을 필요 없이 같은 위치의 보간을 재현한다. |
| [korea.geojson](korea.geojson) | Natural Earth 국가 경계에서 선택한 대한민국 도형. 전국 개요도에 사용한다. |
| [geometry.json](geometry.json) | 길이 기준별 차이와 구간 경계의 고도·방향·경사 변화 |
| [pov.json](pov.json) | 한강 영상의 초기 관찰 시각과 지도에서 대조할 지명. 영상으로 역산한 GPS 자료는 없다. |
| [audit.json](audit.json) | 지형·수면·원선·구간 경계를 독립적으로 계산한 통계 |
| [manifest.json](manifest.json) | 이 폴더의 선별 데이터 및 게임에 포함된 자료 파일의 바이트 수와 SHA-256. 문서·코드·장부 자체는 제외한다. |

## 좌표와 단위

원선 위치는 WGS84 `[경도, 위도]` 순서다. `points[i]`의 OSM 노드가 `nodes[i]`이고, `ways[i]`가 점 i에서 다음 점으로 가는 도로의 ID다. `edges[wayId]`에서 선택한 원본 태그와 관계 포함 여부 `in_route`를 확인할 수 있다. `m[i]`는 원선 시작부터 노드 i까지의 타원체 거리다. `marks`에는 해당 노드에 연결한 경유지, 인증점과의 이격 `offset_m`, 게임이 길이를 나눌 때 추가한 표식 `split`이 있다. 수계와 시설 자료에서 `n`은 노드, `w`는 선, `r`은 관계 ID 앞에 붙인다.

`public/korea/db` 아래의 길이·높이는 미터, 경사는 퍼센트, 곡률은 1/m, 회전각은 라디안이다. `geometry.json`의 `headingDelta`만 읽기 편한 도 단위다. 구간 내부의 지역 좌표는 `origin`을 중심으로 한 방위정거리도법의 `[동쪽 x, 북쪽 n]`이다. Three.js 장면의 z는 `−n`으로 대응한다. 다음 구간에 진입하면 지역 원점도 바뀐다. 이전 구간의 지역 x와 n을 다음 구간의 값과 직접 비교하면 안 된다.

| 실행용 경로 | 필드 |
| --- | --- |
| `index.json` | `groups[].stages[].preview`는 `[게임 구간 내 s, 경도, 위도, 고도, 경사]` 목록이다. `routeLength`는 엔진의 정수 위치 범위다. `coast`와 `han`은 개요도용 윤곽이다. |
| `groups/{코스}.json` | `stages[].first`, `last`는 원선의 양 끝을 포함한 인덱스다. `spans`는 `[종류, 원선 시작 거리, 원선 끝 거리, 도로 ID 배열, 이름 배열]`이다. `bridge`, `tunnel`, `link`, `primary`, `check`가 쓰인다. |
| `stages/{구간}.json` | `path`와 `pathElevation`은 수평 좌표와 고도가 같은 인덱스를 사용한다. `stations`는 약 25m마다 기록한 `[구간 내 원선 거리, 보정 후 거리]`다. 원선 거리에서 `info.start`를 뺀 뒤 두 값 사이를 보간한다. 마지막 두 거리의 반올림과 압축 차이는 각각 약 0.05m와 0.33m 이내다. |
| `terrain/{구간}.json` | `grid[row * width + col]`은 `x + col * dx`, `n + row * dx` 지점의 고도다. `water[].rings[0]`은 바깥 윤곽이고 그 뒤는 섬 등의 구멍이다. `sights`에는 주변 지물의 OSM ID, 종류, 이름, 거리, 지역 좌표, 경로 접점 s가 있다. |
| `terrain/{구간}.json`의 `roadside` | 서울 5개 외의 코스에서 `spans`는 `[구간 내 시작 s, 끝 s, 도로 종류, 라이더 왼쪽 풍경, 오른쪽 풍경, 보도 비트, 차선 수, 노면]`이다. 보도는 좌측 1, 우측 2, 양쪽 3, 단서 없음 0이다. 좌우 풍경 `open`은 미분류이고, 차선 0과 빈 노면 문자열은 미확인이다. `buildings`는 아래 서울과 동일한 배열 형식이다. |
| `seoul/{코스}.json` | `landmarks`의 `gps`와 `xy`는 지물 중심, `s`는 길에서 가까운 지점, `distance`는 길까지의 수평 거리다. 메뉴의 `approach`는 관찰을 시작하기 위해 접점보다 앞당긴 위치다. `buildings`는 `[x, n, 바닥 높이, 너비, 깊이, 모델 높이, 방향, OSM way ID, 높이·층수 태그 사용 여부]`다. |
| `seoul/river.json` 및 `seoul/kr-cross-03.json` | `corridor.passages`에 실제 남단 교차 위치와 도로 ID, `decks`에 추가 고가의 축선과 교차 거리들, `paths`에 근처 접근로와 보행로, `signs`에 시설물 위치가 있다. `order`는 같은 이름의 교량 아래를 여러 번 지나는 차례다. `layer`는 상대적 높이 순서이고, `width`가 없는 원본 도로에는 차로 수나 도로 종류를 기준으로 추정한 값을 썼다. |

한강 동쪽과 국토종주 03의 `skyline`은 `buildings`와 같은 형식이고 두 구간에서 건물 ID를 공유한다. `corridor.decks[].axis`는 OSM 도로 전체 축선이다. `approaches[]`의 `end`가 0이면 축선 시작점, −1이면 마지막 점에서 연장한다. 각 접근선은 원래 접점에서 바깥으로 뻗는다. `kind`의 `ground`는 지상 접근, `deck`은 고가 연결, `join`은 기존 지물에 직접 이어지는 한 점이다. `wayIds`는 그 노드에서 차례로 이어지는 OSM 선, `host`는 다른 구조물의 ID, `terminalWayId`는 별도로 그리지 않은 지상 합류로의 ID다. `raisedMetres`는 접근부에서 높이를 유지할 길이에 대한 추정치다. `atGrade`가 참이면 주행선과 같은 높이에서 만난다.

`skadi.npz`는 NumPy로 `allow_pickle=False`를 지정해 읽는다. 코스 ID 18개와 구간 ID 87개가 키다. 코스 키는 길을 따른 고도, 구간 키는 지형 격자에 쓰인다. 각 값은 리틀엔디언 부호 있는 16비트 정수 배열이고, 열마다 `[a, b−a, c−a, d−b−c+a]`를 저장한다. `a,b,c,d`는 원본 타일 북서·북동·남서·남동 꼭짓점 순서다. 표본 위치는 [주행선 준비](../../tools/korea/geo/bake.py)와 [지형 격자 생성](../../tools/korea/geo/terrain.py)에서 결정한다. 선을 편집하거나 표본 간격을 바꾸려면 원본 타일로 다시 추출한다.

## 사용 조건

**© OpenStreetMap contributors**. [OpenStreetMap 저작권 안내](https://www.openstreetmap.org/copyright)와 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)에 따라 OSM에서 가공한 선별 자료와 실행용 파생 데이터베이스를 ODbL 1.0으로 제공한다. 이 조건은 프로젝트 코드의 MIT 라이선스와 별개다. OSM ID는 위에 명시한 추출 시점의 판본을 가리킨다. 이후 OSM 실시간 페이지의 모양이나 태그가 변경될 수 있다.

고도는 [Mapzen Terrain Tiles 출처 안내](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)에 따라 USGS, NOAA의 퍼블릭 도메인 자료를 표시했다. [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 국가 윤곽 역시 퍼블릭 도메인이다. [게임 내 표시문](../../public/korea/db/CREDITS.txt)과 원본 장부를 함께 유지한다.
