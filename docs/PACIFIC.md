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

## 가까운 잎과 먼 숲

가까이 보이는 두 나무는 [Island Tree 01](https://polyhaven.com/a/island_tree_01)과 [Island Tree 02](https://polyhaven.com/a/island_tree_02)의 줄기와 가지를 줄여서 사용한다. 원본의 잎 삼각형 1,060,032개와 714,744개는 각각 폭 21.6 cm와 19 cm의 공간으로 나눴다. 잎이 모인 위치마다 방향이 다른 두 장의 잔가지를 놓고, 위쪽 반구를 향해 24번 이웃을 읽어 잎이 겹치는 정도를 추정했다. 해안 나무는 미술용으로 원본보다 더 크게 심었다.

[양치식물](https://polyhaven.com/a/fern_02)과 [관목](https://polyhaven.com/a/shrub_02)은 두 가지 형태씩을 가까이 배치했다. 지면의 삼각형에 닿는 위치에서 자라며 나무 그늘과 경사를 따른다. 더 멀리서는 같은 수관을 C++로 투영한 그림으로 바꾼다. Poly Haven의 CC0 자산을 이용했고 원작자는 [크레딧](../public/credits.html)에 기록했다.

```bash
python tools/geo/flora.py --cache scratch/plants --fetch \
  --base scratch/procedural/canopy.png --out scratch/grove
node --test tests/flora.test.js
npm run audit:verge -- voyage 42000
```

[입력 목록](../tools/geo/plant-sources.json)에는 파일별 SHA-256이 있다. 새 결과의 `grove.bin`, `canopy.png`, `fern_02.png`와 `shrub_02.png`를 `public/art`와 대조한다. 게임은 변환된 데이터만 사용한다. 원본 모델 또는 외부 서버 접속은 필요 없다. `audit:verge`는 실제로 배치한 나뭇잎 정점까지 좌표를 변환해 주행선 중앙에서 지상 0.6~3.9 m 사이에 들어오는지 검사한다. 픽셀 전체나 충돌을 판정하는 검사는 아니므로 운동 중 화면 검사도 함께 한다.

## 절벽과 도로

첫 버전의 해안 절벽은 먼 곳에서 보면 한 가지 회색으로 뭉쳤다. [Coastal Cliff 02](https://polyhaven.com/a/coastal_cliff_02), [Namaqualand Cliff 02](https://polyhaven.com/a/namaqualand_cliff_02), [Rock Face 01](https://polyhaven.com/a/rock_face_01) 모델의 표면, 색상, 미세 법선과 가림 정보를 C++로 투영했다. 4,096×2,048개 지점을 채우고 주변 깊이 차이를 계산한 뒤 2×2로 줄인다. 지형은 골에 따라 굴곡지고, 셰이더는 사면 방향에 따라 두 평면의 색과 굴곡을 섞는다. 주변 산과 절벽은 같은 곳을 측량한 자료가 아니다.

도로 옆 세 가지 바위는 [Rock Moss Set 01](https://polyhaven.com/a/rock_moss_set_01)에서 가져왔다. 좌표가 가까운 정점을 합치되 재질이 접히는 선의 양쪽은 따로 보존했다. 울타리의 덤불은 [Pachira Aquatica 01](https://polyhaven.com/a/pachira_aquatica_01) 14그루를 묶어 투영한 뒤 원래 꽃잎을 남겼다. 원본은 CC0이다. `tools/geo/plant-sources.json`과 `tools/geo/rock-sources.json`이 입력을 고정한다.

```bash
python tools/geo/escarpment.py --cache scratch/rock --fetch --out scratch/strata
npm run audit:verge -- coast 42000
npm run audit:verge -- trail 42000
```

재생성한 다섯 파일은 `public/art`의 `pali.bin`, `pali-diff.jpg`, `pali-nor_gl.jpg`, `strata.jpg`, `strata-slope.jpg`와 비교한다. 식생과 암벽 자료를 만드는 컴파일러는 게임 실행 경로에 포함되지 않는다. 새 지형을 적용할 때는 이동 중의 그림자, 가파른 길 바깥쪽의 나무, 저녁에 다리 위에서 보이는 절벽까지 확인한다.

해안 도로는 `tools/paving.cpp`에서 포장 균열·보수층·골재를 한 장에 기록한다. 직선과 곡선에서 페인트가 도로 폭을 따라가며, 수집을 끄면 오른쪽 차로에서 출발하고 앞선 동료는 곡률과 속도에 따라 기울어진다. 이 동작은 가상 코스 연출이며 실제 안전 주행선이나 타이어의 한계를 추정하지 않는다.
