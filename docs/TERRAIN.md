# 스위스 지형 데이터 재생성

게임은 `public/bernard`와 `public/verbier`의 가공된 지형을 읽습니다. 일반 실행과 웹 빌드에는 Python이나 원본 지리 데이터가 필요 없습니다. 아래 절차는 두 지역의 지형을 처음부터 다시 만드는 개발자용입니다.

**© swisstopo** · [공공 지리 데이터 이용 조건](https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices) · [출처 표시 안내](https://www.swisstopo.admin.ch/en/faq-free-geodata)

게임에 쓴 지형을 공개하거나 재배포할 때 이 출처를 표시하세요. 지형 데이터에는 swisstopo의 이용 조건이 적용됩니다. 도로 주변 높이와 눈, 숲, 주행 경로를 게임에 맞게 편집했으므로 실제 항법이나 산악 주행에 사용할 수 없습니다.

## 고정한 원본

[manifest.json](../tools/geo/manifest.json)은 원본 URL, 캐시 파일명, 바이트 수, SHA-256을 기록합니다. 두 지역 모두 [swissALTI3D](https://www.swisstopo.admin.ch/en/height-model-swissalti3d) 2024년판의 높이 자료와 [SWISSIMAGE](https://www.swisstopo.admin.ch/en/orthoimage-swissimage-10) 2023년판의 정사영상을 사용합니다. 한 타일의 실제 크기는 1 km × 1 km입니다. LV95(`EPSG:2056`) 격자 간격은 2 m이며, 500 × 500픽셀에 높이는 단일 float32 밴드, 정사영상은 8비트 RGB 세 밴드로 저장됩니다.

| 지역 옵션 | 대상 | 동쪽 좌표 E (m) | 북쪽 좌표 N (m) | 타일 쌍 |
| --- | --- | --- | --- | ---: |
| `pass` | Grand-Saint-Bernard 고갯길과 주변 산 | 2,576,000 이상 2,586,000 미만 | 1,078,000 이상 1,094,000 미만 | 146 |
| `powder` | Val de Bagnes 계곡과 세 개의 설원 코스 | 2,577,000 이상 2,589,000 미만 | 1,100,000 이상 1,110,000 미만 | 120 |

`pass`의 직사각형 160칸 중 원본 목록에 없는 경계 14칸은 `omitted_cells`에 명시했습니다. 이 위치는 생성기가 주변 지형으로 보완합니다. 다른 연도나 해상도의 파일로 빈칸을 채우면 결과가 달라질 수 있어 수집 도구가 검사를 중단합니다.

도로는 [swissTLM3D](https://www.swisstopo.admin.ch/en/landscape-model-swisstlm3d) **2026-02 SHP**의 `TLM_STRASSE` 레이어를 사용합니다. `pass.py`가 이 판본의 레코드 순서로 도로와 터널을 잇기 때문에 최신판으로 자동 교체하지 않습니다.

## 준비

다음 명령은 프로젝트 루트에서 같은 POSIX 셸로 실행합니다. Python 3.12와 `PATH`에서 실행 가능한 FFmpeg가 필요합니다. Python 3.12.16과 FFmpeg 9.1에서 검증했습니다. `CACHE`와 `OUT`에는 원하는 절대 경로를 지정할 수 있습니다.

```sh
PROJECT="$PWD"
VENV="$HOME/.cache/pelagic/geo-venv"
CACHE="$HOME/.cache/pelagic/terrain"
OUT="$CACHE/rendered"
python3.12 -m venv "$VENV"
PY="$VENV/bin/python"
"$PY" -m pip install -r "$PROJECT/tools/geo/requirements.txt"
ffmpeg -version
```

## 수집과 검증

기본 실행은 네트워크에 접속하거나 파일을 쓰지 않습니다. 기존 파일의 크기와 SHA-256을 확인하고 부족한 전송량과 저장 공간을 표시합니다. `--list`를 덧붙이면 누락된 파일명을 볼 수 있습니다.

```sh
"$PY" tools/geo/fetch.py --cache "$CACHE"
```

빈 캐시에서 전체를 받으면 **537개 파일에 약 3.63 GB**가 필요합니다. 전송량은 HTTP 및 ZIP 헤더를 제외하고 약 883 MB입니다. 수집기는 3.59 GB의 전국 도로 ZIP에서 필요한 멤버 5개만 HTTP Range로 읽고, 서버가 범위 요청을 무시하면 중단합니다. 캐시는 저장소 바깥에 두세요.

```sh
"$PY" tools/geo/fetch.py --cache "$CACHE" --fetch
"$PY" tools/geo/fetch.py --cache "$CACHE" --check
```

- `--fetch`는 누락된 파일만 내려받습니다. 임시 파일을 검증한 후 최종 이름으로 저장합니다. 전송이 중단되면 같은 명령을 다시 실행하세요.
- `--check`는 네트워크를 사용하지 않고 파일 무결성과 TIFF의 좌표, 해상도, 픽셀 수, 밴드를 확인합니다. 파일이 빠졌거나 검증이 실패하면 종료 코드 1을 반환합니다.
- 기존 파일이 잘못된 경우 도구는 해당 파일을 덮어쓰지 않습니다. 경로와 판본을 확인한 뒤 잘못된 파일을 캐시 밖에 보관하거나 다른 캐시를 지정하세요.
- 지역 하나만 받으려면 두 명령에 `--area pass` 또는 `--area powder`를 추가합니다. `--layer height`, `--layer ortho`, `--layer roads`로 원본 종류도 선택할 수 있습니다. `powder`에서는 도로를 사용하지 않습니다.

## 게임 파일 생성

`pass.py`와 `range.py`는 캐시 루트의 `tiles/`를 읽습니다. `pass.py`는 같은 위치의 `pass.shp`, `pass.shx`, `pass.dbf`도 읽습니다. `powder.py`는 `powder/tiles/`에서 자료를 가져옵니다. 각 타일 이름은 `height-EEEE-NNNN.tif` 또는 `ortho-EEEE-NNNN.tif`이며 숫자는 남서쪽 모서리 좌표를 km 단위로 표시합니다.

아래 명령은 원본을 다시 검증한 뒤 별도 출력 폴더에 생성합니다. 같은 출력 경로로 다시 실행하면 이전의 생성 결과가 교체됩니다. `POWDER_CACHE`와 `TRACE_ONLY`는 기존 배열을 우회하고 전체 지형을 생성하기 위해 해제합니다.

```sh
(
  set -e
  unset POWDER_CACHE TRACE_ONLY
  "$PY" "$PROJECT/tools/geo/fetch.py" --cache "$CACHE" --check
  cd "$CACHE"
  "$PY" "$PROJECT/tools/geo/pass.py" "$OUT/bernard"
  "$PY" "$PROJECT/tools/geo/range.py" "$OUT/bernard"
  cd "$CACHE/powder"
  "$PY" "$PROJECT/tools/geo/powder.py" "$OUT/verbier"
)
```

| 생성기 | 필요한 입력 | 출력 폴더 | 결과 |
| --- | --- | --- | --- |
| `pass.py` | `pass` 전체 | `bernard/` | `road.bin`, `relief.bin`, `solar.jpg`, `albedo.jpg` |
| `range.py` | `pass`의 `height` | `bernard/` | `freeride.bin` |
| `powder.py` | `powder` 전체 | `verbier/` | `arcs.bin`, `valley.bin`, `silva.jpg` |

검증한 판본에서는 고갯길 15,906 m, 설원 코스 3,485 m·3,144 m·3,210 m가 생성됩니다. 아래 명령은 출력물 8개를 현재 게임 파일과 바이트 단위로 비교합니다. 라이브러리나 FFmpeg 버전이 달라지면 압축 결과가 달라질 수 있습니다.

```sh
(
  set -e
  for name in bernard/road.bin bernard/relief.bin bernard/solar.jpg bernard/albedo.jpg \
              bernard/freeride.bin verbier/arcs.bin verbier/valley.bin verbier/silva.jpg
  do
    cmp "$OUT/$name" "$PROJECT/public/$name"
  done
)
```

수정한 지형을 게임에 반영하려면 검토한 출력물만 `public/bernard/` 또는 `public/verbier/`의 같은 이름으로 교체하고 웹 빌드를 다시 실행하세요.
