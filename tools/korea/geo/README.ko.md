# 한국 지도 제작 도구

[전체 제작 기록](../../../docs/KOREA-DATA.ko.md) · [데이터 사전](../../../data/korea/README.ko.md) · [출처 표시](../../../public/korea/db/CREDITS.txt)

일반 게임 빌드에는 Python과 전국 지도 다운로드가 필요 없다. 지리 데이터 자체를 검토하거나 같은 판본에서 다시 만들 때 아래 절차를 쓴다. 명령은 저장소 루트 기준이다.

## 확인만 할 때

```sh
node --version
node --test tests/korea-data.test.js
```

Node 24에서 바로 실행할 수 있다. 기본 검증은 원선과 실행 데이터의 SHA-256을 읽고, 87개 구간에 게임의 실제 경로 계산기를 적용한다. 추가로 좌표·토지·수계의 기하학적 검증을 실행하려면 Python 3.12 환경을 준비한다.

```sh
python3.12 -m venv ../pelagic-map-env
source ../pelagic-map-env/bin/activate
python -m pip install -r tools/korea/geo/requirements.txt
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
python tools/korea/geo/audit.py
```

## 같은 자료로 다시 만들 때

```sh
python tools/korea/geo/rebuild.py
```

기본 실행은 저장소의 선별 자료만 사용한다. 같은 노드 순서와 고도 표본을 이용해 지형과 게임 곡선, 명소, 연선, 수면 및 탐색 화면을 다시 계산한다. 저장소와 비교해 결과가 다르면 처음 달라진 파일들을 출력한다. 원자료부터 대응하는 경로를 새로 탐색하려면 아래 두 방법 중 하나를 선택한다.

| 입력 | 실행 방법 |
| --- | --- |
| [장부](../../../data/korea/inputs.json)에 맞춘 로컬 파일 18개 | `python tools/korea/geo/rebuild.py --raw-dir ../map-inputs` |
| 장부의 HTTPS 주소에서 직접 받기 | `python tools/korea/geo/rebuild.py --download` |

로컬 파일 이름은 장부의 `file`을 따른다. 국가 지도는 `korea.osm.pbf`, 지형은 `N33E126.hgt.gz` 같은 원래 타일 이름, 전국 윤곽은 `naturalearth.zip`이다. 자동 다운로드에는 `curl`이 필요하다. 발행처에서 날짜별 파일을 내리거나 교체했을 때는 기록한 로컬 파일 또는 기본 실행을 쓴다. 다른 날짜의 지도로 바꾸면 도로 ID, 수면 및 고도 위치가 달라질 수 있다.

어느 방법이든 `--output ../map-review`를 덧붙이면 새 디렉터리에 중간 자료와 단계별 로그를 보관한다. 출력 디렉터리는 생성된 적 없는 이름을 쓴다. 지정하지 않으면 검증 후 임시 작업 자료가 정리된다. 기존 저장소를 덮어쓰거나 공개 서버로 보내는 단계는 없다.

## 단계별로 볼 파일

| 단계 | 코드 | 주요 검토 사항 |
| --- | --- | --- |
| 도로 추출 | `extract.py`, `nearby.py`, `network.py` | 원본 관계, 도로 태그, 방향과 연결 가능성 |
| 경유지 | `model.py`, `seoul_scan.py`, `seoul.py`, `seoul_parts.py` | 인증점·기종점, 회차 지점, 도심에서 따라갈 도로 |
| 주행선 | `bake.py`, `condition.py` | WGS84 거리, 고도 표본, 게임 중심선, 원선 대응표 |
| 서울 | `districts.py`, `bridge.py`, `corridors.py` | 명소 위치, 한강 교량 축, 건물과 재사용 구간 |
| 지형 | `terrain.py`, `hydro_source.py`, `water.py` | 격자 범위, 교량 아래 수면, 섬의 구멍 |
| 시설물 | `survey_source.py`, `survey.py` | 실제 고가 교차 횟수, 주변 길과 가로 시설물, 전국 6개 지물 유형 |
| 한강 양안 | `han.py` | 맞은편 스카이라인, 고가와 주행선의 실제 연결 노드, 접속로 방향 |
| 도로 주변 | `land_source.py`, `land.py` | 도로 태그, 진행 방향을 고려한 좌우 피복·인접 보행로, 건물 |
| 지도와 고도 그래프 | `samples.mjs`, `catalogue.py` | 게임 엔진의 최대·최소·곡률 표본, 전국 국가 윤곽 |
| 재현 | `snapshot.py`, `rebuild.py` | 오프라인 입력 선별과 복원, 양쪽 빌드의 바이트 비교 |
| 가로 시설 | [streets.py](streets.py) | 노드 추출·주행선 위상 확인, 구간별 국지 좌표와 가장 가까운 원선의 도로 종류 기록 |
| 검증 | `audit.py`, `measure.mjs` | 지리 오차·고도 접점·교량·건물 검증, 게임 내부 거리 분석 |

도로를 편집한다면 새 원선 위의 고도와 토지 표본도 추출해야 한다. 선별본만 둔 채 경로 길이를 바꾸면 기존 표본과 맞지 않는다. 전체 원본을 입력한 경우 `release/selected`에 선별 자료, `release/db`에 실행 자료가 생성된다. `release/db/osm`과 `release/db/hydro.json`은 선별 자료와 중복되므로 웹 배포용이 아니다. `CREDITS.txt`는 사람이 출처를 검토해 작성한 별도 파일이다.

변경 결과를 검토할 때는 다음 명령으로 새 보고서를 저장소 밖에 출력할 수 있다. `--manifest`는 검사 대상 데이터와 보고서가 확정된 뒤 마지막으로 실행한다. 목록 자체를 자기 자신의 해시에 포함하지 않는다.

```sh
node tools/korea/places/check-streets.mjs > ../street-inventory.json
node tools/korea/geo/measure.mjs > ../geo-lengths.json
python tools/korea/geo/audit.py --report > ../geo-audit.json
python tools/korea/geo/audit.py --manifest > ../geo-manifest.json
```

전체 입력 판본, 지형 표본과 실행 데이터의 권리는 [자료별 출처](../../../data/korea/README.ko.md)에 따른다.
