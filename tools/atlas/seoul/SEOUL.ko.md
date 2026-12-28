# 서울 한강 자전거길 데이터와 경관 연구

2026년 12월 28일 한국 시간 기준. [seoul.json](../../../public/atlas/seoul.json)은 **반포 남안에서 잠수교 하층으로 한강을 건너, 이촌에서 마포대교 너머까지 서쪽으로 달리는 8.675km의 가상 코스**다. [서울시의 교량 자전거도로 안내](https://news.seoul.go.kr/traffic/archives/507091)와 국제 공개 지도에 수록된 자전거길을 참고했다. 게임 코드, 영상, 지도 타일, 사용자 주행 기록은 포함하지 않는다.

서울시는 [잠수교 보행전용교 전환 공지](https://mediahub.seoul.go.kr/archives/2019683)에 2026년 10월 차량 통제와 2027년 5∼8월 중 포장 공사에 따른 보행·자전거 통제 계획을 밝혔다. [현장 안내 기사](https://love.seoul.go.kr/articles/10683)도 공사 단계에 따른 우회를 설명한다. 공개 지도에 남은 하층 자전거길을 활용한 연출이며, 실제 통행 가능 여부를 안내하는 자료로 사용하지 않는다.

## 코스와 시야

주행선은 `cycleway`로 분류된 Overture 구간 15개다. 양 끝이 정확히 이어지는 순서와 허용 방향을 확인했다. 원본 303점의 굴곡을 유지하고 긴 직선에 점을 더해 507점으로 만들었다. 주행선의 수평 길이는 8,675.06m다. 끝점에서 출발점으로 이어지는 직선은 없다. 아래 거리는 시작점에서 경로를 따라 잰 값이다.

| 거리 | 장면과 눈여겨볼 요소 |
|---|---|
| 0∼740m | 한강남자전거길. 170m에서 가빛섬 중심은 약 400m 앞 왼쪽 13°에 있다. [세빛섬의 세 부체와 예빛 야외무대](https://hangang.seoul.go.kr/www/contents/804.do?mid=528&tr_code=sweb) 사이를 잇는 보행교 7개 선형을 별도로 뒀다. [가빛·채빛·솔빛의 꽃 모양](https://mediahub.seoul.go.kr/archives/1174280)에 맞춰 같은 크기의 건물 세 채로 보이지 않도록 한다. |
| 779.78∼1,739.48m | 잠수교 자전거길 하층. 이 가운데 실제 지도상 하천을 가로지르는 구간은 969.42∼1,720.84m다. [잠수교의 낮은 상판과 선박 통과를 위해 올린 중앙부](https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=292), [반포대교 측면에서 아래로 떨어지는 물줄기](https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=308)가 이 구간의 특징이다. 1,250m에서 남산서울타워 방위는 약 4.10km 앞 오른쪽 11°지만 위층 다리가 시선을 막을 수 있다. |
| 1,739.48∼3,070m | 북안으로 나가며 큰 좌회전. 북안만 사용할 때 분기점은 `northBankStart`, 진행 방향이 안정된 지점은 `northBankPreview=1795`다. 2,871.4m에서 [도로와 전철교를 함께 둔 동작대교](https://archives.seoul.go.kr/authority/GEOL-00622) 아래를 지난다. 3,070m에서 63빌딩은 3.63km 앞 오른쪽 8°다. |
| 4,760∼5,511m | 4,760m에서 노들섬 라이브하우스는 약 474m 앞 왼쪽 46°, 63빌딩은 2.01km 앞 왼쪽 23°다. [한강대교](https://culture.seoul.go.kr/night/sub/viewSpot/view.do?pageIndex=&requestURI=%2Fnight%2Fmain%2Fmain.do&targetName=mainService&viewId=71)의 양쪽 다리가 노들섬에서 만나고, 자전거길은 4,981.9m에서 북단 아래를 지난다. 이어서 5,510.6m에 평행 철로가 포개지는 한강철교가 있다. |
| 6,411∼8,675m | 6,410.7m에 [원효대교](https://archives.seoul.go.kr/authority/GEOL-00651), 7,634.9m에 [마포대교](https://culture.seoul.go.kr/night/sub/viewSpot/view.do?listType=list&pageIndex=4&viewId=53)를 지난다. 7,030m에서 파크원 1은 1.91km 앞 왼쪽 35°다. 마포대교 이후 [밤섬의 두 녹지 덩어리](https://hangang.seoul.go.kr/www/contents/874.do?mid=868)와 뒤쪽 여의도 빌딩 사이에 거리 차를 둔다. |

출발점을 지도와 대조할 때는 WGS84 경도·위도 순으로 남안 0m `[126.991591, 37.507367]`, 북안 분기 1,739.48m `[126.994372, 37.518974]`, 북안 미리보기 1,795m `[126.993795, 37.518777]`를 사용한다.

방위는 주행선의 앞뒤 15m를 잇는 직선과 목표 중심을 비교한 평면 각도다. 이 계산에는 교량·건물·나무에 가리는 정도와 게임 카메라의 화각이 반영되지 않았다.

## 실제 자료와 연출의 경계

- **좌표.** 원점은 경도 126.97°, 위도 37.52°다. WGS84 타원체의 방위등거리 투영(AEQD)을 썼다. `[x,y]`는 동쪽과 북쪽이 양수인 미터 좌표다. 자료의 소수 자릿수는 인코딩 정밀도다. 현장 측량 정확도를 뜻하지 않는다. 지표 고도·노면 경사·수위·차선 폭은 이 추출본에 없다.
- **강폭과 섬.** OSM 수면 관계 `r152336@55`를 구역에 맞춰 잘랐다. 9개 섬과 부체를 덮지 않도록 내부 구멍을 가로질러 11개 다각형으로 나눴다. `water`는 끝점을 반복하지 않는 반시계 방향 외곽 링이다. **서로 맞닿는 절단면은 강변이 아니다.** 물가 표현은 합집합의 경계와 `islands`를 사용하고 구역 바깥의 인위적 절단선은 제외한다. 합계 약 11.27km²다. 잠수교 경로가 가로지르는 물은 751.42m이고, 동작대교 중심선을 따라서는 939.8m다. `waterSpan`은 경사와 섬을 뺀 교량 중심선의 수면 투영 길이다. 강의 최단 폭이나 교량 총연장과는 다르다.
- **교량.** `bridges` 8개의 `axis`는 지도상 양방향 도로·철로·보행로를 바탕으로 계산한 간략 중심선이다. 호안 위까지의 연장, 폭과 형식은 모델링 참고값이다. 한남·서강대교는 원경용이다. `crossesAt`은 주행선 교차 거리이며, 반포만 하층에 올라탄 구간의 중간점을 뜻한다. 반포의 주행선은 `pathRange`와 `lowerAxis`를 우선한다. `railSpans`는 한강철교의 선로별 방향 단서다. 실제 교각의 수나 위치를 복원한 값은 없다.
- **건물.** 5,581개 외곽선은 OSM의 아파트·주거·사무·상업·숙박 분류와 선별한 공개 명소에서 왔다. 하천과 거리가 멀어질수록 고층을 우선했다. 개별 명칭·주소는 일반 건물에 포함하지 않았다. 작은 중정과 다중 외곽은 주 외곽 위주로 단순화했다. 낮은 기단 위로 높은 동이 솟는 구성은 유지했다. 건물 수는 서울 전수 통계가 아니다.
- **높이.** `buildings[i]`는 `[높이m,외곽선]`이며 `heightCodes[i]`로 출처를 추적한다. `H` 2,945개는 원본 높이 표기다. 실측 여부는 보증하지 않는다. `P` 6개는 공개된 제원에 맞췄다. `F` 637개는 층수에 용도별 층고 2.9∼4.0m를 곱한 추정치다. `E` 1,993개는 면적·용도별 연출 추정치로 같은 식별자에는 항상 같은 값을 준다. `buildingClasses`는 용도 구분이며 `legend`에 각 문자의 뜻을 적었다.

### 별도 모델을 위한 12개 기준점

남산서울타워는 [서울미래유산 제원](https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=3084)에 따라 지반 해발 243m, 탑 높이 236.7m, 정상 해발 479.7m를 구분했다. 건물 전체를 탑 높이만큼 올리지 않도록 독립 기준점으로 뒀다. 나머지 11곳은 `landmarks[].buildingIndex`로 일반 외곽선과 연결했다. 별도 모델을 쓰면 같은 인덱스의 기본 건물은 제외한다.

| 대상 | 적용 높이와 근거 |
|---|---|
| 63빌딩 | [서울역사아카이브](https://museum.seoul.go.kr/archive/archiveNew/NR_archiveView.do?ctgryId=CTGRY489&fileId=H-TRNS-102535-491&fileSn=300&type=A&upperNodeId=CTGRY491)에 기록된 249.58m. 해발 높이 264.58m와 구분했다. |
| 파크원 1·2 | 1은 [운영사](https://www.parc1.com/ko/About/about.asp)와 [시공사](https://www.poscoenc.com/ko/business_areas/project.aspx?brpt=115)의 318m와 붉은 수직 기둥이 기준이다. 2는 지도 높이 256m를 유지했다. |
| IFC 1·2·3, 콘래드 | [IFC 서울 공식 제원](https://www.ifcseoul.com/ko/IS_02_01.asp) 순서대로 184.5m, 175.5m, 284.0m, 199.4m다. |
| 가빛·채빛·솔빛·노들섬 라이브하우스 | 건물 외곽과 위치는 지도에서 왔다. 각 19m, 15m, 11m, 13m는 연출용이다. |

## 연구 근거와 이용 조건

[Overture Maps 2026-12-16.0 카탈로그](https://stac.overturemaps.org/2026-12-16.0/catalog.json)의 [교통 선형](https://stac.overturemaps.org/2026-12-16.0/transportation/segment/collection.json), [수면](https://stac.overturemaps.org/2026-12-16.0/base/water/collection.json), [건물](https://stac.overturemaps.org/2026-12-16.0/buildings/building/collection.json) 가운데 모든 `sources` 항목이 OpenStreetMap과 ODbL-1.0을 가리키는 행만 남겼다. 해당 구역에서 확인한 다른 건물 데이터 공급자의 행은 제외했다. [Overture의 테마별 고지](https://docs.overturemaps.org/attribution/)에 맞춰 데이터와 처리 도구의 라이선스를 구분한다. [영문 안내](README.md)에 배포 파일과 명령어를 정리했다.

**공개용 고지 예시**

> Seoul Hangang scenery uses data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [Overture Maps Foundation](https://docs.overturemaps.org/attribution/). Modified geographic data is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Adapted database](../../../public/atlas/seoul.json) · [Source extract](hangang-source.json.gz).

1. `seoul.json`과 `hangang-source.json.gz`는 ODbL-1.0 파생 데이터다. 두 Python 파일의 코드에는 MIT 표기를 했다. [ODbL 3.1, 4.2∼4.6](https://opendatacommons.org/licenses/odbl/1-0/)은 데이터베이스 권리 범위에서 전 세계 및 상업적 이용을 허용한다. 고지 유지, 파생 데이터 동일 조건 공유와 접근 제공 요건이 있다. 인터넷으로 배포하는 경우 수신자가 기계 판독 가능한 파생 DB 또는 재현에 필요한 변경분을 무료로 받을 수 있게 한다. 후속 가공으로 좌표·높이 등이 달라지면 그 결과까지 반영한다. [강변 지형](../../../public/atlas/seoul-bank.bin)과 [생성 스크립트](../banks.py)도 함께 제공한다. [원경 산지](../skyline.py)는 [Mapzen Terrain Tiles를 통해 받은 USGS의 SRTM 고도](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)를 따로 다시 샘플링하고 다듬었다.
2. [OSM 재단의 게임·시뮬레이션 지침](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines#Computer_games_and_simulations)에 따라 게임 메뉴나 크레딧처럼 사용자가 찾을 수 있는 위치에 출처와 라이선스, 실제 다운로드 링크를 둔다. 위 예시의 상대 링크는 이 폴더용이다. 빌드와 게임 페이지에서는 실제 배포 경로로 연결한다. 작품 공개 시에도 출처를 밝힌다.
3. 한국 [공간정보의 구축 및 관리 등에 관한 법률 제2조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1029784463)는 기본·공공측량의 범위를, [제16조·제21조](https://www.law.go.kr/LSW/lsLinkProc.do?chrClsCd=010202&datClsCd=010102&gubun=admRul&joNo=001600%2C002100&lsNm=%EA%B3%B5%EA%B0%84%EC%A0%95%EB%B3%B4%EC%9D%98+%EA%B5%AC%EC%B6%95+%EB%B0%8F+%EA%B4%80%EB%A6%AC+%EB%93%B1%EC%97%90+%EA%B4%80%ED%95%9C+%EB%B2%95%EB%A5%A0&mode=10)는 해당 성과 중 지도·측량용 사진 등의 국외 반출 제한과 예외를 정한다. 이번 좌표는 해외 공개 Overture 배포본에서 재가공했다. 국내 기본·공공측량성과, 항공사진, 상용 지도·서울시 지도 타일은 가져오지 않았다. 서울시와 운영사의 텍스트 자료는 명소와 제원의 대조에만 썼다. ODbL이 별도 국내 규정의 허가를 대신하지 않는다. 원본 OSM 기여자별 자료 계보와 개별 국가의 모든 배포 요건까지 확정한 것은 아니다. 국내 측량 원본을 추가할 때에는 그 자료의 반출 근거를 별도로 확인해야 한다.

### 현지 경험과 추출 방식

- [한강 자전거길을 달려 본 이용자와 지역 주민의 대화](https://www.reddit.com/r/Living_in_Korea/comments/15406ie)는 반포의 세 부체와 시간대에 따라 달라지는 혼잡도를 언급한다. [한강을 건너 남산으로 오른 야간 라이딩 기록](https://www.reddit.com/r/CanyonBikes/comments/1g2s54x)도 있다. 장면 선택을 위한 사례로 활용했다. 이 코스에는 남산 등반이 포함되지 않는다. 게시물의 GPS·사진·영상은 저장하거나 사용하지 않았다.
- [Overture의 GitHub Python 문서](https://github.com/OvertureMaps/overturemaps-py/blob/main/docs/python-api.md)와 [공간 인덱스 기술 논의](https://github.com/orgs/OvertureMaps/discussions/219)를 참고했다. 이 추출기는 [STAC 공간 인덱스](https://docs.overturemaps.org/blog/2026/02/11/stac/)에서 후보 파일을 찾은 뒤 Parquet 행 그룹의 경계 통계와 열별 위치를 사용한다. X 공개 검색에서는 이 구간의 근거로 쓸 수 있는 원문을 확인하지 못했다.

## 재현과 검증

Python 3.12.16, Shapely 2.2.0 (GEOS 3.14.1), pyproj 3.8.0 (PROJ 9.8.1), NumPy 2.5.5에서 확인했다. 오프라인 재생성에는 [압축된 선별 원본](hangang-source.json.gz)과 [seoul.py](seoul.py)를 사용한다. 원본은 OSM 도형을 지역 좌표로 바꾸고 범위와 공개 용도에 맞춰 선별한 중간 데이터다. Overture 전체 자료를 복제하지 않는다.

저장소 최상위 경로에서 다음 명령을 실행한다.

```sh
cd tools/atlas/seoul
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python seoul.py --check
.venv/bin/python seoul.py --output work/seoul.json
.venv/bin/python seoul.py --check work/seoul.json
```

인자 없이 실행하거나 `--check`를 지정하면 결과를 메모리에서 다시 만들어 `public/atlas/seoul.json`과 비교한다. `--output`을 쓸 때만 지정한 출력 파일을 만든다. `--check 파일명`으로 그 파일과 비교할 수 있다. 온라인 원본과의 대조가 필요할 때만 같은 폴더에서 다음을 실행한다.

```sh
.venv/bin/python -m pip install -r requirements-fetch.txt
.venv/bin/python seoul.py --fetch --check
```

- 계정·API 키가 필요 없다. 2026-12-16.0 자료에서 STAC 인덱스 약 152KB, 데이터 파일에서 필요한 44개 바이트 범위 합계 30,295,935바이트가 대상이다. 같은 범위의 재실행은 `work/` 캐시를 활용한다. 통신 제한은 한 범위 16MiB, 정상 수신 총량 96MiB다. `work/`에는 선별 전의 부분 열이 들어가므로 배포 대상에서 제외한다. `--fetch`는 새로 추출해 검증한 자료를 `work/hangang-source.json.gz`에 기록한다. 보관 원본과 배포 JSON은 그대로 둔다.
- [Overture의 공개 원본 보존 기간](https://docs.overturemaps.org/release-calendar/)은 최대 60일이다. 이후에는 압축 원본과 오프라인 명령을 사용한다. 다른 릴리스로 자동 대체하지 않는다. 원본·결과 해시가 다르면 기존 파일을 유지한다. 새 릴리스에 맞출 때에는 구간 식별자와 방향, 육지와 물의 구분, 높이와 출처를 다시 검토한다.
- **결과 확인.** 온라인 범위 선택과 캐시에서 재추출한 원본, 오프라인 재생성의 `seoul.json`이 바이트 단위로 일치했다. 모든 수면·건물 링의 유효성, 수면 중복·누락, 9개 구멍, 건물과 주행선 간격, 랜드마크별 인덱스와 높이를 검사했다. 물과 겹친 건물은 없고 주행선에서 가장 가까운 건물 외곽은 39.9m다.

| 파일 | SHA-256 |
|---|---|
| `seoul.json` 784,471바이트 | `99a81737741f24bc865fbfd286e5f7b07445994aa2bba17e76763896079ed3fb` |
| `hangang-source.json.gz` 압축 해제 후 | `be55e37990db2b403cd7b823df040aa9dd4aaccd1fca9159320c67f656e4d1c0` |

## 게임 내 회귀 시험 지점

1. 779.78m 남단과 1,739.48m 북단에서 앞뒤 12m 방향을 비교하면 각각 약 67°·91°의 빠른 좌회전이다. 카메라와 주행선의 회전 완화가 상판과 교각을 통과하거나 하천으로 지름길을 만들지 않는지 본다. 하층 주행 중 상판의 그늘과 북쪽 출구의 밝기 회복도 비교한다.
2. 1m마다 표본을 추출한 결과 7,192∼7,277m와 7,289∼7,446m에서 물가가 중심선 4m 이내로 접근한다. 7,389m에서는 약 0.09m다. 도로 폭을 줄곧 같은 값으로 펼치면 가장자리가 수면에 걸릴 수 있다. 호안 또는 짧은 데크로 해석한 안을 비교한다.
3. 낮·일몰과 1인칭·추적 시점에서 노들섬과 철교가 각각 구분되는지, 63빌딩의 따뜻한 유리색과 파크원의 붉은 골조가 먼 곳에서도 읽히는지 본다. 건물 높이와 시야 거리를 함께 점검하고, 섬 주위에 내부 절단선을 따라 포말이 생기지 않는지 확인한다. 이 문서의 데이터 검증 범위에 렌더링·프레임 시간·실물 트레이너 시험은 포함되지 않는다.
