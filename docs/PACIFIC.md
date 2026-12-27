# 태평양의 능선

카우아이섬 북서쪽 나팔리 해안의 굴곡을 가상 섬에 이식했다. 해안에 도로가 있다고 가정하고 만들었다. 실제 지도와 달리 산의 높이와 간격을 줄였고, 가상의 외딴섬과 산호초, 다리, 마을을 배치했다. 실제 통행 가능성이나 토지 이용을 보여 주지 않는다.

## 재료와 가공

- [USGS 3DEP](https://www.usgs.gov/3d-elevation-program/about-3dep-products-services)의 1 m 지형 네 장에서 경계 중복 6 m를 자르고 4 m 격자로 평균을 냈다. `HI_FEMAR9Kauai_2019_D19` 중 UTM 4N, 동서 타일 42·43, 남북 타일 245·246을 썼다. 빈 곳은 2026년 3월 24일자 `n23w160` 1/3각초 지형을 같은 좌표계로 변환해 채웠다. 경계의 가중치를 좁은 범위에서 바꿔 높이가 갑자기 꺾이지 않게 했다.
- **Contains modified Copernicus Sentinel data 2021, 2023, 2025.** [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/) 관측 네 번에서 녹색·적색·근적외선 반사율 창만 읽었다. 구름처럼 밝거나 그늘처럼 어두운 부분의 가중치를 줄인 식생지수와 주변 대비를 계산했다. 해상도와 계절이 다른 자료를 합쳐 만든 미술용 값이다. 실제 산림 판정에 쓰면 안 된다.
- [출처와 관측 ID](../public/licenses/windward.txt)와 [원본 링크·검증·변환 코드](../tools/geo/windward.py)가 배포본에 들어 있다. 도로의 위치는 게임이 정하고 옆 사면의 고도와 식생은 **같은 좌표 변환**을 거친다. 주행 축 방향으로 8,192 m마다 겹치는 두 지형 구간을 혼합했다. 자전거의 진행 거리나 동선을 초기화하지 않는다.
- 높이를 압축하기 전에 사면의 법선, 가까운 골과 넓은 산줄기에서 주변보다 얼마나 솟았는지, 바다 쪽 햇빛이 어느 능선에 막히는지 계산한다. 정오의 직사광 가림은 낮에 맞춘 근사치다. 바다와 장비에는 현재의 태양을 사용한다.

## 재생성

게임 실행에는 아래 원본이나 Python이 필요 없다. 저장소 루트에서 C++17, FFmpeg, Python 3.12로 재생성할 수 있다. 출력 경로를 새로 잡는다. GeoTIFF 네 장과 보완용 한 장을 받는 데 약 730 MB가 든다.

```bash
python3.12 -m venv .geo
source .geo/bin/activate
python -m pip install -r tools/geo/requirements.txt
mkdir -p scratch/usgs scratch/pacific
python tools/geo/windward.py --urls | while IFS= read -r url
do
  curl -fLsS --retry 2 "$url" -o "scratch/usgs/${url##*/}"
done
bash tools/bake.sh scratch/procedural
python tools/geo/windward.py --input scratch/usgs \
  --base scratch/procedural/tropic.bin \
  --cache scratch/sentinel --fetch --out scratch/pacific/tropic.bin
```

마지막 명령은 원본 해시를 확인하고 `scratch/pacific`에 게임용 `tropic.bin`, `wind-slope.jpg`와 `wind-field.jpg`를 만든다. `--fetch`는 공개 COG 데이터에서 대상 범위만 가져온다. 캐시가 있으면 생략할 수 있다. `tools/bake.sh`만 실행하면 측정 자료를 합치기 전의 가상 지형까지만 생성된다. JPEG 인코더에 따라 반올림에 차이가 날 수 있다.
