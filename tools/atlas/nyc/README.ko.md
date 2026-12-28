# 뉴욕 강변 코스를 위한 공개 지리 자료

2026년 12월 27일 UTC 추출 · [English](README.md) · [배포 데이터](../../../public/atlas/nyc.json) · [원본 행](sources/) · [추출·검증 스크립트](extract.py)

이 자료는 실내 라이딩용 경관과 가상의 고도 변화를 구성하기 위해 뉴욕시 공개 벡터 자료를 가공한 것이다. 현장 측량이나 실시간 도로 안내에 쓰지 않는다.

## 왜 브루클린에서 북쪽으로 가나

**같은 다리를 세 번 만난다.** Pier 1에 닿기 직전에는 강 위 두 다리가 서로 다른 크기로 겹친다. DUMBO에서는 두 다리 밑을 지나고, 마지막에는 조금 전 머리 위로 지나갔던 맨해튼 브리지에 올라 강을 건넌다. 로어맨해튼 강변을 택하면 두 교량의 하부를 연속해서 볼 수 있지만 금융지구 고층군을 강 건너에서 한눈에 보기 어렵다.

[뉴욕시 교통국의 자전거 경로](https://data.cityofnewyork.us/d/mzxg-pwib)에서 현재 운영 상태의 구간을 골라 기하가 끊기지 않도록 연결했다. Columbia St에서 Atlantic Ave로 접어들고, Pier 6에서 Pier 1까지 공원 그린웨이 동측을 따라간다. Old Fulton St, Front St, Main St, Plymouth St, Jay St와 Prospect St를 거쳐 Sands St 부근에서 마친다. 연장 구간은 진입 램프를 돌아 맨해튼 브리지의 자전거길로 건너간다.

- [공원 공식 자전거 안내](https://brooklynbridgepark.org/things-to-do/biking/)와 [Greenway 설명](https://brooklynbridgepark.org/places-to-see/greenway/)에 따라 부두의 바깥 산책로·공원 내 일반 보행로·Squibb Bridge는 제외했다. 실도로의 혼용 차로와 횡단 지점이 포함된다. 공원에서는 횡단 보행자가 우선이다.
- 13개 일방향 세그먼트의 진행 방향을 자전거 데이터의 방향 필드와 대조했다. 교통국의 [2026년 DUMBO 자전거망 공사 안내](https://www.nyc.gov/html/dot/downloads/pdf/dumbo-bike-network-whh2026.pdf)는 Front St 일부 차로 구성을 바꾸는 계획을 포함한다. 이 추출본만으로 노면 표시나 당일 통행 가능성을 보증할 수 없다.
- 공원·DUMBO·교량은 속도와 소리의 차이를 만드는 세 공간이다. 물가를 따라 달린다는 이유로 모든 구간에서 수면과 고층 건물을 정면에 놓으면 거리의 압축과 강으로 나오는 순간의 개방감이 사라진다.

## 좌표와 연결

| 필드 | 해석 |
|---|---|
| `origin`, `projection` | 원점은 경도 −73.999°, 위도 40.700°. WGS84 방위정거리 투영. 모든 평면 좌표는 동쪽 +x, 북쪽 +y의 미터 단위다. |
| `path`, `pathElevation` | 지상 281점, 평면 3,803.88m. 추정 고도 1.79~16.45m. 시작 −74.004520°, 40.686398°. 마지막 −73.986288°, 40.699856°. |
| `extension`, `extensionElevation` | 연결부 150점, 평면 2,177.45m. 추정 고도 14.25~44.50m. 도착 −73.994272°, 40.715621°. 두 구간의 평면길이 합은 약 5.981km다. |
| `sections` | 구간별 `piece`, 해당 배열의 0부터 시작하는 양 끝점 번호, 시의 자전거 경로 ID와 도로명. 경로 ID가 같아도 거리상 다른 조각일 수 있다. |
| `water`, `shore` | 수면 40조각, 약 8.794km². 섬 주변은 구멍이 없는 조각으로 잘랐다. 물 아래로 이어지는 부두와 돌제는 수면에서 제외했다. `shore`는 [종류, 외곽선]으로 부두 `pier` 80조각, 돌제 `jetty` 11조각, 호안 `seawall` 40조각이다. 개별 시설 수와는 다르다. |
| `buildings`, `buildingGround` | [지면에서 지붕까지 높이 m, 외곽선] 7,722개와 같은 순서의 지면 고도 m. 누락된 고도 9개는 `null`이다. 외곽선은 모두 끝점 중복 없이 반시계 방향이다. 건물 중정은 생략했다. |
| `bridges` | `axis` 두 점은 브루클린에서 맨해튼 방향의 긴 중심축이다. **주탑 위치는 `towers` 두 점**이다. `deck`과 맨해튼 브리지의 `upperDeck`은 [중심축 첫 점부터의 거리 m, 도로 고도 m]다. `towerHeight`는 고수위 위 탑 높이, `clearance`는 중앙의 공칭 통과 높이다. |
| `landmarks` | 13개. `building`은 원본 `buildings`의 0부터 시작하는 인덱스다. `xy`는 외곽의 면적 중심이다. `roof`는 시의 지붕 높이, `height`는 One WTC와 Empire State에만 별도 첨탑 높이를 적용한 값이다. 건물 정렬·선별 전에 매핑한다. |
| `sources`, `notice` | 원자료별 데이터셋 ID, 갱신 시각, 질의 반환 건수, 선택한 열과 행을 압축 전 JSON으로 직렬화한 SHA-256, 사용 안내. |

**연결 시 `extension[0]`만 생략한다.** `extension[26]`은 234.24m를 돌아 동일한 xy를 약 5.88m 더 높게 지나는 램프다. 평면 중복을 일괄 제거하거나 최근접 xy만으로 코스상의 지점을 찾으면 하부와 상부가 붙는다. 경로 순서와 높이를 함께 보존한다. 종점에서 처음으로 돌아가는 구간은 시 데이터에 없다.

지상 높이는 일반 도로 관측점에서 국지적으로 보간하고 고가도로 이상치를 배제한 뒤 길이 기준으로 평활화했다. 교량은 하층 중앙부 관측값을 자전거길 높이의 근사치로 썼다. 램프의 양 끝은 인접 도로와 다리의 관측 범위에 맞춘 추정이다. 경사의 최대 절댓값은 지상 5.95%, 연장 6.16%다. 이 수치를 그대로 트레이너 명령으로 사용하지 않는다. 수직 기준과 조사 시점이 다른 공식 통과 높이, 도로 표고, 건물 최저점에는 수 m 차이가 생길 수 있다.

## 어디에서 무엇이 보이나

거리 기준은 각 배열의 시작이다. `--sights`는 눈높이 1.52m, 전후 5m의 진행 방향과 목표 꼭대기를 잇는 선을 구하고, 건물 외곽을 지붕까지 수직으로 세워 가림을 검사한다. 오른쪽은 양수다. 수목·펜스·트러스·열차·케이블은 이 계산에 없다. 아래 장면은 렌더링 때 확인할 가설이다.

| 지점 | 현장 근거와 장면 제안 |
|---|---|
| 지상 0.88~1.35km | [Pier 5](https://brooklynbridgepark.org/places-to-see/pier-5/)의 경기장과 수변 시설을 스쳐 간다. 1,065m에서 One WTC는 정면 왼쪽 43°, 약 2.5km 밖이다. 긴 수평선과 가까운 난간의 속도 차이를 살린다. |
| 1.35~2.05km | [Pier 3의 방음 둔덕과 화강암](https://brooklynbridgepark.org/places-to-see/pier-3-greenway-terrace/)으로 육지 쪽 고속도로를 가린다. 약 1,964m에 가장 가까운 [Pier 2](https://brooklynbridgepark.org/press-releases/bbp-opens-second-major-active-recreation-pier-and-pier-4-beach/)는 항만 창고 골조와 금속 지붕, 채광창을 남긴 운동장이다. `pier-two` 외곽 전체를 막힌 건물로 세우면 강을 가린다. |
| **2,355m** | 북쪽에서 시계 방향으로 17.5° 진행한다. 브루클린 주탑 두 개가 −39°와 +18°, 맨해튼 주탑은 +10°와 +45°에 있다. 가까운 돌탑까지 215m다. 두 다리를 담는 약 84°의 구도에서 좌측 −69° One WTC는 별도 시선으로 나눌 만하다. [염습지와 갈대](https://brooklynbridgepark.org/places-to-see/gardens/salt-marsh/)가 물과 포장 사이에 들어온다. |
| 2,701m | Front St와 브루클린 브리지 중심축이 교차한다. 도로 5.7m, 다리 도로면 29.3m 추정이다. 아치 아래의 명암 전환을 확인한다. [뉴욕시의 복원 기록](https://www.nyc.gov/html/dot/html/pr2024/brooklyn-bridge-glow-up.shtml)대로 화강암·석회석, 밝은 줄눈과 야간 아치 조명을 구분한다. |
| 2,850~3,170m | Main St에서 [Empire Stores의 붉은 벽돌 창고](https://brooklynbridgepark.org/articles/the-storied-past-of-empire-stores/)를 지나 Plymouth St로 돈다. [복원된 자갈 포장과 평탄한 화강암 자전거 띠](https://www.nyc.gov/html/dot/html/pr2025/city-completes-historic-street-restoration-dumbo.shtml)를 구별한다. 2,980m에서 맨해튼의 가까운 철탑은 오른쪽 34°, 약 189m 앞이다. 3,170m의 교차점은 도로 3m, 다리 도로면 37.2m다. |
| 연장 873~1,322m | 맨해튼 브리지의 두 주탑을 차례로 지난다. 1,067m에서 고도 44.5m, 하층 자전거길은 축의 북동쪽 약 16~18m다. [교량 계측 연구의 단면](https://pmc.ncbi.nlm.nih.gov/articles/PMC9145541/)과 [교통국의 차로 설명](https://www.nyc.gov/html/dot/html/infrastructure/manhattan-bridge.shtml)을 참고했다. 전방 +7°의 One Manhattan Square, +27°의 Empire State는 핸들 시점 후보다. −48°의 One WTC와 −63° 브루클린 탑은 차량·열차에 가릴 수 있어 다리 남서편에서 바라보는 별도 카메라가 유리하다. |
| 연장 1,450~1,490m | [One Manhattan Square](https://onemanhattansquare.com/building/)의 유리 외벽까지 평면 최단거리는 약 37m다. 모서리의 반사 방향과 창문 깊이가 가장 눈에 띈다. 이 건물은 `height`가 243.8m다. |

### 수치의 출처와 한계

- 다리 탑 위치는 교량 평면 외곽이 넓어지는 구간의 중심으로 구했다. 두 탑 사이 거리는 브루클린 **486.0m**, 맨해튼 **448.7m**다. [브루클린 공식 주경간](https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml) 1,595.5ft를 미터로 바꾼 486.31m, [맨해튼 공식 주경간](https://www.nyc.gov/html/dot/html/infrastructure/manhattan-bridge.shtml) 1,470ft를 바꾼 448.06m와 차이는 각각 1m 미만이다. `width` 26.10m와 36.72m는 넓어지는 부분을 제외한 외곽 폭의 중앙값이다.
- [미 의회도서관의 Brooklyn Bridge HAER 기록](https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1234/data/ny1234data.pdf#page=3)은 탑 높이를 276.6ft, 아치 개구부 높이를 차도 위 117ft로 기재한다. [미국 산업고고학회 조사](https://www.sia-web.org/wordpress/wp-content/uploads/2022/12/SIA-Brooklyn-2002-Pt-1.pdf#page=36)는 맨해튼의 네 강철 기둥을 두 쌍으로 묶은 높이 322ft의 탑을 설명한다. [시의 기록](https://www.nyc.gov/html/om/html/96/sp413-96.html)은 맨해튼의 중앙 통과 높이도 135ft로 둔다.
- [OTI의 건물 수집 규칙](https://github.com/CityOfNewYork/nyc-geo-metadata/blob/main/Metadata/Metadata_BuildingFootprints.md)에 따라 지붕은 지면에서 위로 잰 값이다. [One WTC](https://wtc.com/work-place/1wtc/) 1,776ft와 [Empire State](https://www.esbnyc.com/about/facts-figures) 1,454ft는 별도 꼭대기 기준이다. 두 건물 모두 전체 높이에서 본체 높이를 빼면 첨탑에 할당할 수직 여유가 나온다. [설계사의 One WTC 설명](https://www.som.com/projects/one-world-trade-center/)을 참고해 모서리와 첨탑을 별도 처리하는 편이 좋다.
- [뉴욕시 3D 자료](https://data.cityofnewyork.us/d/u5j4-zxpn)는 [2014년 항공사진으로 한 차례 제작](https://github.com/CityOfNewYork/nyc-geo-metadata/blob/main/Metadata/Metadata_3DBuildingModel.md)되어 최근에 완성된 건물의 반영이 어렵다. 이번 추출은 최신 평면 외곽과 지붕 높이를 택했다. 지상부 외곽을 그대로 지붕까지 올리면 층단·첨탑·유리벽의 후퇴가 생략된다. 건물은 기본 부피와 위치 자료로 취급한다.
- 현지 정성 자료로 [공원 보행자와 자전거 동선 논의](https://www.reddit.com/r/Brooklyn/comments/1uie5iw), [DUMBO 포장·교차로 경험](https://www.reddit.com/r/NYCbike/comments/1v5xeq4), [다리 위 열차 소리 체험](https://www.reddit.com/r/NYCbike/comments/1o2i4kk)을 참고했다. 표지판·횡단부와 간헐적 열차 통과음을 확인할 근거다. 개인의 경험을 통행 규정·교통량·소음 측정치로 쓰지 않았다. 커뮤니티 사진·영상·문구는 데이터에 포함하지 않았다.

## 원본과 재배포 기록

다음 항목은 NYC Open Data의 데이터 행만 사용했다. URL은 원본 데이터셋으로 연결된다. 날짜는 실행 당시 메타데이터 `rowsUpdatedAt`의 UTC 날짜다. 같은 날짜의 행이 모두 그날 측량되었다는 뜻은 아니다.

| 기관 | 공개 데이터셋 | 갱신일 | 선택 행 |
|---|---|---|---:|
| NYC DOT | [자전거 경로 mzxg-pwib](https://data.cityofnewyork.us/d/mzxg-pwib) | 2026-07-24 | 116 |
| NYC OTI | [건물 5zhs-2jue](https://data.cityofnewyork.us/d/5zhs-2jue) | 2026-12-21 | 7,841 |
| NYC OTI | [수면 pjs3-c3z5](https://data.cityofnewyork.us/d/pjs3-c3z5) | 2024-04-24 | 13 |
| NYC OTI | [부두·호안 6hbv-tek4](https://data.cityofnewyork.us/d/6hbv-tek4) | 2024-04-25 | 129 |
| NYC OTI | [교통 구조물 r9cu-9r7b](https://data.cityofnewyork.us/d/r9cu-9r7b) | 2024-04-25 | 2 |
| NYC OTI | [표고점 9uxf-ng6q](https://data.cityofnewyork.us/d/9uxf-ng6q) | 2024-04-24 | 3,842 |

**가공 내용**  좌표, 공공 지물 식별값, 방향·종류, 도로명·수역명과 필요한 높이만 범위를 제한해 받았다. 원본 피트에 0.3048을 곱하고 로컬 미터 좌표로 바꿨다. 자전거선 방향 정렬·부분 선택·연결·보간, 표고 평활화, 교량 축과 탑 위치 추정, 수면 결합·분할, 근거리와 고층 건물 선별, 외곽 단순화·반올림을 적용했다. `feature_code=2100`, 양수 높이, 최소 면적 등을 적용하고 평면 경로에 근접한 건물 9개는 제외했다. 지붕의 돌출부 하나와 다리 아래의 낮은 건물 여덟 개가 2D에서 경로와 겹쳤다. [OTI의 GitHub 지침](https://github.com/CityOfNewYork/nyc-planimetrics/blob/main/Capture_Rules.md)에 따라 표고점은 `300000` 일반 노면과 `300020` 교량만 사용했다. 지붕 표고점은 제외했다.

**권리와 면책**  [시 공식 FAQ](https://www.nyc.gov/opendata/get-started/FAQs)와 [NYC Open Data 기술표준서 6쪽](https://www.nyc.gov/content/dam/nycgov/opendata/downloads/open-data-coordinators/NYC_OpenData_TechnicalStandardsManual.pdf#page=6)은 공개 데이터의 재사용 원칙을 설명한다. [공개 데이터 정책](https://cityofnewyork.github.io/opendatatsm/publicpolicies.html)에 따르면 시가 출처·버전·변경 내역을 명시하도록 요구할 수 있다. 시는 정확성·완전성·목적 적합성을 보증하지 않는다. [시 웹사이트 일반 약관](https://www.nyc.gov/main/terms-of-use)과 해당 자료 제공기관의 이용 조건을 확인하고 이 기록을 데이터와 함께 유지한다. 여섯 데이터셋의 메타데이터에는 별도 라이선스 식별자가 없었다. 코드에는 [MIT 라이선스](../../../LICENSE)가 적용된다. 원본 행과 시 자료에는 MIT 또는 CC0 표시를 하지 않는다.

> Derived from NYC Open Data, City of New York. NYC DOT Bike Routes (mzxg-pwib, 2026-07-24), NYC OTI Building Footprints (5zhs-2jue, 2026-12-21), Hydrography and Elevation Points (pjs3-c3z5, 9uxf-ng6q, 2024-04-24), Hydrography and Transportation Structures (6hbv-tek4, r9cu-9r7b, 2024-04-25). Selected, cropped, reprojected, converted to metres, merged, simplified and rounded. Elevations and tower positions include estimates. See accompanying source notes for supplementary dimensions. This independent visualization is unaffiliated with the City of New York. No warranty of accuracy, completeness or fitness for a particular purpose. For simulation only.

## 재현과 검증

저장소 루트에서 다음 명령을 실행한다. 검증 당시 환경은 CPython 3.12.16, GEOS 3.14.1, PROJ 9.8.1이다. 다른 빌드에서는 다각형 순서나 반올림 결과가 달라질 수 있다.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r tools/atlas/nyc/requirements.txt
.venv/bin/python tools/atlas/nyc/extract.py --verify --sights
.venv/bin/python tools/atlas/nyc/extract.py --offline --output build/nyc.json
cmp build/nyc.json public/atlas/nyc.json
```

- 기본 명령 `--verify`는 배포 JSON의 지형과 SHA-256을 검사한다. `--sights`는 건물에 의한 가림과 방위를 대략 계산한다. 두 명령 모두 파일을 변경하지 않는다.
- `--offline`은 [sources](sources/)에 보관한 gzip 파일 여섯 개로 배포본을 재현한다. 질의, 반환 필드, 지형, 배포본 해시를 확인한 뒤에만 지정 파일을 쓴다. `--output`을 생략하면 메모리에서만 검증한다. `nyc-bank.bin` 지형은 [별도 도구](../banks.py)로 생성한다.
- 보관한 11,943개 행은 총 1,708,768바이트다. 파일마다 질의 해시 `queryHash`, UTC 갱신 시각 `updatedUTC`, 선택한 행 `data`가 들어 있다. 자전거길 원본 중 한 행은 빈 도형이라 경로에 점을 추가하지 않는다. [영문 표](README.md#nyc-open-data-snapshot)에 열 이름을 정리했다. 소유자 정보·주소 레코드·연락처·계정 정보와 웹페이지 이미지·지도 타일은 포함하지 않았다.
- 새 자료를 실험할 때만 `.venv/bin/python tools/atlas/nyc/extract.py --refresh build/nyc-candidate`를 실행한다. 존재하지 않는 폴더를 지정해야 한다. 시 공개 API에 자료별 메타데이터와 일부 행을 요청하고 새 폴더 안에 `sources/`와 검증을 통과한 `nyc.json`을 둔다. 실제 도로·다리·건물 갱신 시 데이터셋 ID, 출처 조건, 경로 연결과 높이를 검토한 뒤 원본 행·재생성 파일·해시·문서를 함께 갱신한다.
- 저장 전 검증과 캐시 기반 재생성 결과가 일치했다. `public/atlas/nyc.json`은 911,548바이트, SHA-256 `8e8c923524a9c259b256cb14c53a46a78e2bd25b584e51b86a6c03fd8e243d88`이다. 모든 외곽은 유효하고 반시계 방향이며 건물까지 평면 최단거리는 지상 4.58m, 연장 6.57m다. 지상선은 수면과 교차하지 않는다. 다리 자전거선의 수면 횡단 길이는 570m를 넘는다.

### 렌더링 회귀 검사

1. 경로 평활화와 LOD 적용 뒤 지상 2,355m, 2,701m, 3,170m에서 주탑의 좌우 순서와 위·아래 도로가 그대로인지 확인한다. 2,355m에서 주탑의 상대방위가 기하 기준과 3° 이상 차이 나면 좌표축, 원점 이동과 카메라 회전을 점검한다.
2. 램프의 교차점 두 높이에서 각각 시작하고, 0W 관성 주행과 재개 시 다리 위·아래가 뒤바뀌지 않는지 검사한다. 연장 873~1,322m의 길을 탑 중앙으로 끌어당기면 실제 자전거길의 횡위치가 사라진다.
3. 연장 1,067m를 핸들·외부 카메라로 각각 본다. 핸들 시점은 우측 외부 경관과 좌측 차폐가 공존하는지, 외부 시점은 브루클린 교량과 고층군의 원근이 유지되는지 본다. 1,486m 부근 One Manhattan Square 외벽이 갑자기 사라지거나 화면을 뚫으면 실패다.
4. 실제 주행 해상도에서 부두의 흰 경계선, 섬 안쪽의 수면 누출, Pier 2의 막힌 벽, 특정 고층 빌딩의 중복 첨탑, 램프 삼각형 접힘을 검사한다. 이번 단계에서는 게임의 렌더링·프레임 성능·실기 주행을 시험하지 않았다.


## 맨해튼 쪽 풍경

맨해튼교에서 내려다보이는 고가도로와 파이크 스트리트의 기준은 일곱 번째 자료인 뉴욕시 [도로 중심선](https://data.cityofnewyork.us/d/inkn-q76z)입니다. 2026년 12월 20일 갱신 자료에서 600개 레코드를 따로 조회해 [풍경 코드](../../../src/atlas/eastRiver.js)에 좌표를 간추렸습니다. 차로 폭과 교량 높이, 부두 외장, 교통과 조경은 연출했습니다. [추출 방법과 출처](EAST-RIVER.md)에 과정을 남겼습니다. 앞서 설명한 여섯 파일은 자전거 경로와 주변 지형의 원자료입니다.
