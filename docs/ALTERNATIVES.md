# 실내 자전거 게임의 AI와 오픈소스 대안

이 표는 각 프로젝트가 공개한 설명을 바탕으로 2026년 12월 27일에 정리했습니다. 다른 앱의 성능이나 KICKR 모델별 호환성을 이 컴퓨터에서 시험한 결과는 포함하지 않습니다.

| 프로젝트 | 공개 자료에서 확인한 기능 | 살펴볼 지점 |
| --- | --- | --- |
| [GlobeRide](https://github.com/masonwyatt23/globeride/blob/main/README.md) · [소스와 MIT 라이선스](https://github.com/masonwyatt23/globeride) | 브라우저에서 GPX와 지구 지형을 사용합니다. FTMS 시뮬레이션과 ERG, 경기 해설, AI 코치·운동 설계, 성향별 페이스 봇을 설명합니다. | 사용자가 처음 말한 AI 기반 실내 자전거 게임에 가장 가깝습니다. 온라인 지도와 모델을 이용하는 기능에는 외부 서비스의 조건도 확인해야 합니다. |
| [OpenRadlr](https://openradlr.com/) · [소스와 AGPL-3.0 라이선스](https://github.com/Lethonium/OpenRadlr) | 섬에서 다른 사람과 달리거나 봇과 함께 달립니다. 계절·시간대에 따른 풍경과 Bluetooth FTMS 또는 Cycling Power 연결을 안내합니다. | 상대의 드래프팅과 추월이 목표라면 좋은 비교 대상입니다. 봇이 사용자에게서 온라인 학습을 하는지는 확인하지 못했습니다. |
| [ORQWA](https://github.com/ORQWA/ORQWA/blob/main/README.md) · [소스와 GPL-3.0 라이선스](https://github.com/ORQWA/ORQWA) | GPX 기반의 3D 경로, 영상 코스와 개인 활동 기록, 중간 위치에서 이어 타기를 안내합니다. | 제작 과정에 AI를 사용했다고 밝힙니다. 그 설명만으로 달리는 동안의 학습 기능까지 판단할 수는 없습니다. |
| [Metacycle](https://github.com/tensorturtle/metacycle/blob/main/README.md) · [프로젝트 소스](https://github.com/tensorturtle/metacycle) | Unreal Engine 4 기반이며 스티어링 플레이트와 FTMS 스마트 트레이너 사용 조건을 설명합니다. | 조향 하드웨어를 중심으로 설계한 시뮬레이터와 웹 게임의 조작 방식을 비교할 때 참고할 수 있습니다. 엔진의 별도 조건을 확인하세요. |

## Pelagic에서의 선택

- **동료의 페이스**는 운동 중에 달라집니다. [Pacing](../src/pacing.js)이 직전 출력·변화량·경사·회전·제동·케이던스 등을 입력으로 쓰고, 다음 1초의 출력 관측값으로 계수 7개를 갱신합니다. 예측은 동료에게만 적용합니다. 기본 경로 조향, 점프, 제동은 물리 계산과 규칙입니다.
- **구름의 빛**은 제작 과정에서 학습합니다. [광수송 실험](cloud-light.md)에서 얻은 간접광 예측을 3차원 표로 만들었습니다. 주행 중에는 이 표를 기기에서 읽습니다.
- **기기와의 경계**는 명시적입니다. 학습이나 미리보기에서 트레이너를 제어하지 않습니다. 노면 저항을 켜면 [FTMS 어댑터](../src/ftms.js)가 지형과 반영 강도로 제한된 명령을 계산합니다.
- **환경과 비용**을 맞추려고 Pelagic을 오프라인 1인용으로 만들었습니다. 실시간 멀티플레이어, 개인 GPX 가져오기, 생성형 코치와 운동 처방 기능은 제공하지 않습니다. 위 프로젝트의 코드나 게임 자산을 배포본에 포함하지 않았습니다.

[시각 자료와 제작 과정](RESEARCH.md) · [검증 기록](VERIFY.md) · [게임으로 돌아가기](../README.md)
