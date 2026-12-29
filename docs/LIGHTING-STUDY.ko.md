# 눈길에서 물보라까지 · Pelagic 그래픽 연구

[장면 비교 열기](light-lab/index.html?lang=ko) · [영상 관찰 기록](LIGHTING-LOG.ko.md) · [측정 원본](light-lab/measurements/) · [English summary](RENDERING.md#snow-surf-and-ravine)

**가장 먼저 시험 주행할 변화는 눈 위의 바퀴 자국과 파도의 기포다.** 눈길에서는 앞바퀴가 곧 닿을 부분의 반사가 달라진다. 파도에서는 아래에 머무르는 기포와 먼저 찢어지는 포말이 서로 다른 속도 단서가 된다. 이 둘은 라이더의 위치, 저항, 노면 높이를 건드리지 않고 시험할 수 있었다. 폭포는 실제 주행 화면에서 차지하는 면적이 작았다. 가까이 지나갈 수 있는 길을 먼저 찾는 편이 좋다.

이번 시안은 개발 도구와 비교 자료에만 있다. 배포판의 주행 셰이더와 iOS 그래픽 설정은 그대로다. 비교 화면의 경계선을 움직이고 **표면만 → 색보정만 → 둘 다** 순으로 보면 재질의 변화와 화면 전체의 색 변화를 구분할 수 있다. 폭포에서는 **관찰 시점**과 **주행 시점**을 모두 살펴보자.

## 영상의 열두 용어는 어디에 쓸 수 있나

[Julien Brevalun의 설원 랠리](https://x.com/JulienBrevalun/status/2137212620511817939)에서 약 3.6초의 단순한 설원부터 43.6초의 완성 장면까지 화면에 뜬 명칭을 순서대로 기록했다. 시각은 해당 글자가 보이는 표본 지점이다. 영상에는 지형과 나무, 속도까지 바뀌는 구간이 있어 한 장면의 차이를 특정 효과 하나에 귀속하기 어렵다. 제작자의 실제 프롬프트와 구현 코드는 확인되지 않았다. 아래는 Pelagic용 해석이다.

| 시각 | 화면에 뜬 용어 | 주행에서 볼 곳 | Pelagic의 상태와 실험 |
| --- | --- | --- | --- |
| 08.0초 | Procedural noise · 절차적 노이즈 | 횡풍을 맞는 눈길의 결 | [도로 좌표](../src/passV1Paving.js)에 맞춰 기존 얼음과 돌 무늬를 다른 방향으로 읽었다. [노이즈 개념](https://thebookofshaders.com/11/) |
| 10.9초 | Normal maps · 노멀 맵 | 핸들 양쪽으로 스치는 자국의 음영 | [눈길](../src/alps.js)에서 높이의 미분값으로 표면 기울기를 바꿨다. 별도 노멀 맵 파일 없이 같은 조명 효과를 냈다. |
| 13.7초 | Roughness map · 거칠기 맵 | 짓눌린 자국은 좁게 반짝이고 새 눈은 빛이 퍼진다 | 두 층의 [거칠기](https://threejs.org/docs/pages/MeshStandardMaterial.html)를 따로 계산했다. 1~3번은 한 재질 묶음으로 실험했다. |
| 16.4초 | Ambient occlusion · 주변광 차폐 | 타이어, 나무 밑과 눈 턱의 접점 | 기존 [간접광](../src/irradiance.js)과 [조명 보정](../src/relight.js)을 유지했다. 중복 차폐로 검은 띠가 생기는지 먼저 본다. |
| 20.7초 | HDRI sky · 고명암 하늘 환경맵 | 하늘과 젖은 도로에 비친 태양의 방향 | [동적 하늘 프로브](../src/skyProbe.js)가 이미 [환경광을 거칠기에 맞게 필터링](https://threejs.org/docs/pages/PMREMGenerator.html)한다. 실사 HDRI는 같은 태양 고도로 색과 밝기를 맞출 때 유용하다. |
| 23.2초 | Soft shadows · 부드러운 그림자 | 도로를 가로지르는 나무 그림자의 경계 | 기존 그림자를 유지했다. 거리에 따른 필터 폭과 주행 중 잔떨림을 다음에 함께 측정한다. |
| 27.0초 | Planar reflection · 평면 반사 | 강 위의 교량과 도시 윤곽 | [도시의 강](../src/atlas/river.js)에 반사 카메라가 있다. 서울에서 재사용 가능성을 실험했다. 말려 올라가는 파도에는 단일 [반사 평면](https://threejs.org/docs/pages/Reflector.html)이 맞지 않는다. |
| 28.8초 | Subsurface scattering · 표면 아래 산란 | 역광의 눈 턱과 녹청색 기포 | 햇빛과 가림에 반응하는 국소 투과색을 더했다. [물질 내부 산란](https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering)을 근사한 시각 효과다. |
| 31.3초 | Particles · 입자 | 바퀴에서 날리는 눈가루와 물이 부딪치는 지점 | 기존 [분설](../src/powder.js)에 더해 폭포 실험에서 낙하하는 물줄기와 [안개 입자](https://threejs.org/docs/pages/Points.html)의 수명을 분리했다. |
| 33.8초 | Volumetric light · 체적광 | 안개 속 빛줄기와 그늘 | [공기](../src/airLight.js)와 [구름](../src/atmosphere.js)의 기존 산란을 유지했다. 새 물안개는 국소 입자로 처리했다. 전조등의 [광선 효과](https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-13-volumetric-light-scattering-post-process)는 별도 검토 대상이다. |
| 38.5초 | Motion blur · 모션 블러 | 바깥쪽 수목의 속도감과 손의 가독성 | 기존 [카메라 흐름](../src/shutter.js)을 유지했다. 나중에 같은 속도에서 [노출 길이](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-27-motion-blur-post-processing-effect)만 바꾸고 핸들 가장자리 잔상도 살핀다. |
| 40.8초 | Color grade · 색보정 | 따뜻한 밝은 면과 푸른 그늘 | [마지막 화면 처리](../src/atmosphere.js)에 중간 밝기 위주로 분할 색보정을 시험했다. [색공간 처리](https://threejs.org/manual/pages/color-management.html)와 UI를 구분하고 색만 바꾼 화면도 저장했다. |

## Ravine의 물이 살아 보이는 이유

[konstipaulus의 영상](https://x.com/konstipaulus/status/2137244696971760101)에서는 0.5초에 잎과 바위가 폭포를 둘러싸고, 6.1초에는 수면을 통과한 수관이 일그러진다. 11.65초에는 물줄기가 충돌하는 곳에 옅은 안개가 남는다. [제작자 답글](https://x.com/konstipaulus/status/2137244698712383719)을 통해 [Ravine 저장소](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/README.md)와 [실행 장면](https://ravine.diffusion-0070.chatgpt.site/)을 확인했다. 아래 소스 링크는 모두 `0aa45e9ddb3008472da2518be7f75d680aa9022c`에 고정했다.

| 소스에서 확인한 구조 | 자전거 시점에 옮길 부분 |
| --- | --- |
| Rust와 WebAssembly로 [절벽](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/geology.rs)과 [식생](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/flora.rs)을 만들고 [WebGPU](https://www.w3.org/TR/webgpu/)로 계산한다. | 주행 방향, 도로 옆 수분, 경사와 일조량으로 바위와 잎이 모이는 자리를 먼저 정한다. 시야를 가리는 거목과 급커브 안쪽은 제외한다. |
| [얕은 수로와 웅덩이](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/hydraulics.rs#L7-L19)를 분리한다. [상류 계산](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/render/stream.rs#L148-L170)과 [수중 계산](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/render/aeration.rs#L171-L198)은 시간 간격도 다르다. | 물이 흐르는 방향, 떨어진 시간, 충돌 후 퍼지는 수명을 분리한다. 파도에서는 수면 아래 기포와 흰 막이 서로 다른 속도로 이동한다. |
| 수중 흐름은 60Hz 기준으로 이송, 발산, 완화 5회, 투영까지 한 단계에 8회 계산을 발행한다. [합성](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/shaders/compose.wgsl#L707-L845)과 [후처리](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/shaders/post.wgsl#L6-L34)도 별도로 수행한다. | 라이딩에서 잠수 구간이 없는 동안은 국소적인 물빛과 물보라를 먼저 쓴다. 물리 계산이 필요한 상호작용은 독립 실험으로 둔다. |
| [수관 격자](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/lighting.rs#L7-L13)와 [간접광 셰이더](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/shaders/irradiance.wgsl#L65-L198)로 가림과 반사색을 함께 다룬다. | 여러 km에 이르는 산길을 작은 구간으로 나눠 수관 밀도와 숲의 녹색 반사광을 미리 계산할 수 있다. 실제 비용과 경계는 미검증이다. |

[라이선스](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/LICENSE)는 MIT다. 코드의 상당 부분을 향후 가져올 때는 `Copyright (c) 2026 DIffusion Studio Inc.`와 허가문을 보존한다. 이번 비교는 Pelagic 코드와 렌더링만 사용했다. 외부 영상 프레임과 Ravine 소스는 포함하지 않았다.

### 메모리와 시간 예산

Ravine의 [브라우저 제어 코드](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/public/main.js#L6-L71)는 `targetMs = 30`을 두고 단계적으로 해상도를 조절한다. 직접 열었을 때 1280×757 창, 기기 배율 2에서 캔버스는 진입 전 2239×1324, 진입 후 1493×883이었다. 두 시점의 관찰로 실제 프레임 속도를 추론할 수는 없다.

| 소스의 일부 자원 | 계산식 | 논리 용량 |
| --- | --- | ---: |
| [고정·가변 그림자](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/render.rs#L1361-L1380) | 2 × 4096 × 4096 × 4바이트 | 128 MiB |
| [기포와 수면 캡](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/render/aeration.rs#L4-L72) | (460,800 + 36,000) × 64바이트 | 30.32 MiB |
| [웅덩이 격자 4개](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/render/aeration.rs#L52-L67) | 4 × 64 × 40 × 60 × 8바이트 | 4.69 MiB |

[자료 형식](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/render.rs#L38-L40)에 따라 **세 항목만 약 163.01 MiB**다. 정렬·압축·공유와 다른 텍스처 및 지형을 제외한 산술 합계다. 기기의 실제 점유량은 별도 측정이 필요하다.

Pelagic 웹판은 [WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext)와 Three.js를 쓰고 iOS판은 [사용한 재질을 수집](../apple/Tools/harvest.mjs)해 [Metal용으로 번역](../apple/Tools/compile.mjs)한다. Ravine의 WGSL 컴퓨트 파이프라인을 통째로 도입하려면 GPU 버퍼와 렌더 패스, 동기화까지 새로 연결해야 한다. [MetalFX 공간 업스케일러](https://developer.apple.com/documentation/metalfx/mtlfxspatialscaler)는 낮은 해상도로 그린 결과를 확대한다. 유체 격자나 그림자 맵의 계산량은 직접 줄여주지 않는다.

### 고속 주행에서 반사를 재사용할 수 있는가

Ravine의 [반사 판정](https://github.com/diffusionstudio/procedural-webgpu-vegitation/blob/0aa45e9ddb3008472da2518be7f75d680aa9022c/src/render.rs#L1182-L1205)은 이전 프레임과의 간격이 3프레임 미만이고 45ms 이내일 때도 회전량, 수면 위아래의 위치와 이동 거리를 검사한다. 가장 느슨한 거리 한도도 √0.003m² ≈ 5.48cm 미만이고 수면 가까이에서는 2cm 미만이다. 60Hz에 매 프레임 검사해도 일정 속도로 전진하는 카메라는 약 11.83km/h부터 첫 한도를 넘는다.

[서울 1,370m부터 후방 카메라로 검사](light-lab/measurements/reflections.json)했다. 각 속도에서 1초 동안 61개 시점으로 인접한 60쌍을 만들었다. 느슨한 거리 조건만 통과한 수는 차례로 0km/h에서 60쌍, 10.8km/h에서 60쌍, 14.4km/h에서 0쌍, 54km/h에서 0쌍이었다. 통과 수는 실제 재사용 가능 횟수의 상한이다. 다음에는 먼 하늘과 다리의 가까운 난간을 분리하고, 화면상 오차가 큰 픽셀이나 새로 드러난 영역에서 반사를 다시 그리는 방식을 시험할 가치가 있다.

## 같은 주행 조건에서 바꾼 것

- **눈길** · [실험 코드](../tools/lighting-study.mjs)에서 차량 자국, 횡풍이 쌓은 결정, 녹은 얼음의 반사를 결합했다. 횡풍 무늬와 눈 턱의 투과색은 그늘과 거리를 따른다.
- **파도** · [기존 수면](../src/polarSeaFace.js)의 말리는 부분, 착수부, 자전거 뒤에 흰 막을 집중하고 중앙은 투명하게 남겼다. 고화질은 같은 텍스처를 좌표 두 곳에서 더 읽고 장거리용은 기존 표본만 재사용한다. [물의 시간](../src/surfLight.js)은 코스 진도와 독립적이다. [수면의 큰 움직임과 작은 무늬를 분리하는 원리](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models)도 참고했다.
- **폭포** · [요세미티 하천](../src/atlas/cascade.js)의 급경사 네 구간에 [낙하 막 실험](../tools/fall-study.mjs)을 적용했다. 구간당 반투명 막 여섯 겹과 280개의 안개 입자, 총 46,944개 삼각형과 1,120개 입자다. 중력에 따른 낙하 시간과 충돌 후 안개를 따로 그렸다. 실제 상류 수량과 하류의 유체 압력은 계산하지 않는다.

### 파도가 멈췄는지 판별하는 방법

765m에서 파워와 속도를 0으로 고정하고 라이더, 카메라 행렬, 하늘과 지면을 그대로 둔 채 물의 시계만 진행했다. 압축 전 한 픽셀의 RGB 세 채널 절대 차이 평균이 4/255 이상이면 바뀐 것으로 셌다. 두 해상도 모두 시간을 되돌리자 평균 절대 오차가 0이었다.

| 정지 후 0.5초 | 기존 | 표면 시안 |
| --- | ---: | ---: |
| [1280×720](light-lab/measurements/motion-1280.json) | 88.01% | 88.74% |
| [794×521](light-lab/measurements/motion-794.json) | 86.36% | 87.27% |

기존 물도 움직였다. 이 검사는 시간에 따른 차이만 보여준다. 파도가 더 자연스럽다고 판정하려면 포말이 능선에서 생성되고 아래로 흘러 사라지는 방향과 수명을 실제 주행에서 비교해야 한다.

### 폭포는 어디서 보이나

[두 구도](light-lab/measurements/falls.json)에서 원본, 시안, 다시 원본의 순으로 1600×900 프레임을 비교했다. 복귀 오차는 두 경우 모두 0이었다. 도로 밖으로 옮긴 확대 관찰 카메라와 실제 주행 카메라는 서로 다른 위치이므로 두 행의 차이는 순수한 거리 효과로 해석할 수 없다.

| 카메라 | 바뀐 픽셀 | 화면 비율 |
| --- | ---: | ---: |
| 1,650m 부근에서 절벽에 접근한 관찰용 구도 · 정지 | 59,511 | 4.13% |
| 7,400m 도로 위 · 1인칭 · 57.6km/h | 3,012 | 0.21% |

[0~20,200m를 200m마다 검사](light-lab/measurements/coverage.json)한 384×216 주행 시점 102개 중 26개에서만 기준 이상의 픽셀 변화가 있었다. 최댓값도 1,400m의 305픽셀로 0.368%였다. 정해진 지점에서 두 차례 같은 결과를 얻었다. 연속 주행 시간 비율이나 폭포가 차지하는 정확한 면적은 아니다. 가까이 볼 수 있는 전망 구간에서만 상세 표현을 켜는 편이 합리적이다.

## 비용과 해석

Mac의 같은 브라우저에서 고화질과 장거리용 셰이더를 WebGL 2로 실행했다. 각 행에서 원본과 세 시안의 위치·카메라 행렬·시각·속도·파워를 맞췄다. 설산은 4,660m의 1인칭 57.6km/h, 파도는 765m의 후방 54km/h이며 둘 다 153W였다. [GPU 타이머](https://developer.mozilla.org/en-US/docs/Web/API/EXT_disjoint_timer_query)로 각 조건을 12회씩 8묶음, 총 96회 측정했다. 실행 순서를 회전하고 역순으로도 돌렸다. 타이머가 단절되거나 카메라가 다르면 측정을 중단한다.

각 셀은 **중앙값 / 95백분위수**, 단위는 ms다. 비교 화면과 같은 첫 측정 1,536개의 원자료를 행마다 연결했다. 낮을수록 시간이 적게 든다.

| 코스와 해상도 | 원본 | 표면만 | 색보정만 | 둘 다 |
| --- | ---: | ---: | ---: | ---: |
| [설산 1280×720](light-lab/measurements/timing-winter-1280.json) | 8.61 / 12.12 | 7.83 / 12.23 | 7.98 / 11.95 | 8.58 / 12.09 |
| [파도 1280×720](light-lab/measurements/timing-surf-1280.json) | 28.29 / 33.43 | 28.89 / 36.70 | 28.66 / 34.42 | 29.30 / 33.73 |
| [설산 794×521](light-lab/measurements/timing-winter-794.json) | 4.84 / 8.04 | 5.51 / 9.26 | 4.86 / 8.19 | 4.73 / 8.97 |
| [파도 794×521](light-lab/measurements/timing-surf-794.json) | 4.09 / 7.49 | 3.61 / 7.16 | 3.08 / 7.26 | 4.05 / 8.38 |

그림자를 포함한 정지 프레임을 다시 그리는 GPU 구간을 쟀다. 자바스크립트 실행, 화면 표시 동기화, 기기 발열, MetalFX의 비용은 빠져 있다. 작은 해상도에서는 [장거리 설정](../apple/Web/pacing.js)의 셰이더 분기를 사용했다. 해상도와 셰이더가 동시에 바뀌어 두 행의 차이를 해상도 한 가지로 설명할 수 없다. 원본으로 돌아왔을 때 네 경우 모두 픽셀 평균 절대 오차가 0이었다.

**고화질 파도는 원본부터 60Hz의 16.67ms를 넘는다.** 작은 해상도에서는 두 시안의 95백분위수가 원본보다 각각 약 0.9ms 높았다. 짧은 측정에서 낮게 나온 중앙값만 보고 최적화됐다고 결론 내리지 않는다.

### 반복 검증과 비용을 줄인 파도

[이후 세 차례](light-lab/measurements/repeats.json)는 같은 4개 조건을 한 묶음씩 다른 순서로 방문해 4,608개 구간을 더 측정했다. 시안에서 원본을 뺀 값으로, 양수면 비용이 늘었다. 반복 세트끼리는 각 화면의 픽셀 차이 통계가 모두 일치했다. 최초 측정과 반복 세트의 파도 렌더링에는 삼각형 수가 조금 달라진 부분이 있어 최초 측정값을 이 표에 합치지 않았다.

| 표면과 색보정 적용 시 차이 | 중앙값 차이의 범위 | P95 차이의 범위 |
| --- | ---: | ---: |
| 설산 1280×720 | −0.39~+0.29ms | −0.43~−0.23ms |
| 파도 1280×720 | +0.87~+1.23ms | +1.06~+2.52ms |
| 설산 794×521 | +0.01~+0.28ms | −2.39~+0.78ms |
| 파도 794×521 | +0.19~+0.66ms | −0.77~+1.54ms |

파도에서는 기포용 좌표를 두 번 더 읽는 비용을 덜어낼 수 있는지 [별도 검사](light-lab/measurements/foam.json)를 했다. 고화질 1280×720에서 색보정을 끄고 원본, 독립 기포, 기존 무늬 재사용의 세 가지를 여섯 순열로 12회씩, 이 과정을 세 번 반복했다. 시안의 계산식은 유지하고 기포와 얇은 막을 만드는 값만 각각 `stream`과 `foamTex`에서 가져왔다.

| 반복 | 원본 중앙값 | 독립 기포 중앙값 | 재사용 중앙값 | 재사용 − 독립 P95 |
| --- | ---: | ---: | ---: | ---: |
| 1 | 24.83 | 27.76 | 26.31 | −0.71ms |
| 2 | 26.19 | 27.68 | 26.50 | +0.24ms |
| 3 | 26.15 | 27.62 | 26.62 | −1.77ms |

재사용 방식의 중앙값이 매번 0.99~1.45ms 낮았다. P95는 두 번째 실험에서 높아졌다. 두 시안 사이에 차이가 난 픽셀은 낮 45.77%, 노을 45.03%다. **파도 → 재사용**에서 왼쪽은 기존 무늬를 쓴 결과, 오른쪽은 독립 좌표를 쓴 결과다. 비교 화면에서 직접 포말의 간격을 보며 결정할 수 있다. 낮과 노을의 정지 화면만으로 두 무늬가 주행 중 똑같이 자연스럽다고 판정할 수는 없다.

## 적용 순서와 다음 검증

1. **설산 재질부터** · 그늘 진 숲과 고갯길에서 앞바퀴가 갈 곳을 더 잘 읽을 수 있는지 비교한다. 오래된 눈의 반사가 코너의 바깥 경계와 겹치면 강도를 낮춘다. 충돌면과 FTMS 저항 계산은 그대로 둔다.
2. **파도는 화질별로 비교** · 장거리 설정에서는 기존 무늬를 쓰고 고화질에서는 두 방식을 비교한다. 포말의 흐름이 끊기는 지점, 2km 좌표 경계와 물 시계가 되감기는 지점을 확인한다. 먼 수면을 그리는 비용도 따로 분석한다. 색보정은 독립 옵션으로 평가한다.
3. **폭포는 보이는 거리에서만** · 1,400m와 7,400m 주변에서 라이더 시점의 실제 화면 점유율에 따라 물줄기 단계를 줄인다. 도로 밖 관찰용 카메라는 별도 시점으로 남긴다.
4. **iPad mini 실기기 승인 전** · 셰이더를 [네이티브 수집 경로](../apple/Tools/harvest.mjs)에 넣고 같은 기기·밝기·전원·출발 온도에서 원본과 후보의 순서를 바꿔 각각 30분씩 달린다. 첫 5분과 마지막 5분의 렌더링 및 화면 표시 FPS, 프레임 간격 P95, 끊김, 해상도 단계, 메모리와 열 상태를 분리해서 비교한다. 이 문서에는 실기기 주행 결과가 없다.

## 다시 실행하기

프로젝트 루트에서 `npm ci`와 `npm run dev`를 실행한다. [한국어 비교 화면](http://127.0.0.1:5173/docs/light-lab/index.html?lang=ko)은 저장된 프레임으로 동작한다. `node tools/pack-light-lab.mjs`를 실행하면 `releases/Light-Lab`에 네트워크 없이 열 수 있는 영문과 한글 HTML이 만들어진다.

새 개발 탭에서 [설산](http://127.0.0.1:5173/?route=winter), [파도](http://127.0.0.1:5173/?route=surf), [요세미티](http://127.0.0.1:5173/?route=yosemite), [서울](http://127.0.0.1:5173/?route=seoul) 중 하나를 연다. 트레이너를 연결하지 않은 첫 화면에서 개발자 콘솔로 [측정 모듈](../tools/repeat-lighting.mjs)을 호출한다. 각 호출은 코스 위치와 시각을 바꾸므로 다음 실행 전에 탭을 새로 고친다. 원본 측정 파일은 덮어쓰지 않는다.

```js
await (await import('/tools/repeat-lighting.mjs')).repeatLighting()
```

설산과 파도에서는 `repeatLighting({lightweight:true})`로 장거리용 셰이더를 시험한다. GPU 질의를 지원하지 않는 브라우저는 `repeatLighting({timers:false})`로 픽셀 차이만 확인할 수 있다. 파도의 두 기포 표현을 비교할 때는 새 파도 탭에서 아래 호출을 쓴다.

```js
await (await import('/tools/repeat-lighting.mjs')).compareFoam()
```

모든 장면은 Pelagic으로 렌더링했다. 알프스 지형은 © swisstopo 자료에서 파생됐고 요세미티에는 USGS·USDA·NPS 자료를 사용했다. [자료와 크레딧](../public/credits.html)
