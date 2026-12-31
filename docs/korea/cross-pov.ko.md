# 국토종주에서 눈앞에 보이는 길

[미니 주행 안내](../../apple/PLAY.ko.md) · [27구간과 주요 풍경 선택](https://pelagic-ride.vercel.app/?lang=ko&korea=cross) · [지도 출처와 거리](../KOREA-DATA.ko.md)

국토종주 27구간의 길을 영상 속 장소와 대조한 장면 안내다. 가장 쉽게 비교할 수 있는 곳은 **01 출발 직후의 덩굴길**, **06 철교**, **13 이화령 오르막**, **22 도동터널**, **27 마지막 1 km**다. 난간을 지나는 간격과 바닥 이음매는 주행 시간 대신 실제 이동한 거리로 결정한다. 멈추면 해당 지점에 머무른다.

## 맞춘 기준과 오차

- 게임 진행 방향으로 [RealRide 리얼라이드의 2024 가을 국토종주](https://www.youtube.com/watch?v=VZMWMVYvI84)와 구간별 공개 영상에서 10초 간격으로 제공된 미리보기를 표본 대조했다. 아래 시간은 확인한 화면을 다시 찾는 단서다. 두 영상에서 같은 이름의 장소가 보여도 이동 시간, 편집, 카메라 높이가 달라질 수 있다.
- 기준선은 [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 자료를 가공한 기존 27구간이다. 지도 선은 590.785 km, 게임 주행선은 589.236 km다. 교량과 터널은 지도 범위를 우선했다. 표의 거리는 **해당 구간 출발부터 게임 중심선을 따른 근삿값**이다. 영상에 GPS를 붙이거나 모든 프레임을 좌표와 정합한 결과는 아니다.
- 측면, 색, 반복 간격과 전환 순서를 관찰했다. 목재·철망·나무 등 중간 지점은 지형과 차선 여유를 확인해 수작업으로 배치했다. 공사 가림막, 사람 얼굴, 차량번호 등은 옮기지 않았다. 코스에서 보이는 건물과 식생에는 여전히 절차적으로 만든 요소가 있다.
- 첫 구간은 [강변의 포장](https://www.youtube.com/watch?v=fvoAxOUZhk0&t=600s), [오른쪽 철망](https://www.youtube.com/watch?v=fvoAxOUZhk0&t=1300s), [산업 지대](https://www.youtube.com/watch?v=fvoAxOUZhk0&t=2500s)도 대조했다. 한강 03은 같은 남단을 달리는 [교량 관찰 지점과 근거](han-crossings.json)를 우선했다. 촬영 시점과 현장 상태는 다를 수 있다.
- 영상 재생, 네트워크 접속, 외부 사진 없이 주행한다. 시간 링크 외에 영상 원본, 미리보기 이미지, 소리, 자막은 빌드와 저장소에 포함하지 않는다.

## 구간별 대조

| 구간 출발 | 영상의 관찰 지점 | 화면에서 찾은 특징 | 게임에서 확인할 위치와 처리 |
| --- | --- | --- | --- |
| 01 아라서해갑문 | [00:30](https://www.youtube.com/watch?v=VZMWMVYvI84&t=30s) · [01:20](https://www.youtube.com/watch?v=VZMWMVYvI84&t=80s) · [02:00](https://www.youtube.com/watch?v=VZMWMVYvI84&t=120s) · [02:30](https://www.youtube.com/watch?v=VZMWMVYvI84&t=150s) | 남색 받침의 은빛 START 아치, 붉은 길, 두 번의 덩굴 지붕, 왼쪽 회색 벽, 오른쪽 목재 난간 | 출발선과 약 381–461 m, 575–651 m, 721–862 m. 첫 굽이 뒤 순서를 우선했다. |
| 02 아라한강갑문 | [02:30](https://www.youtube.com/watch?v=oBRhg_pY7cg&t=150s) · [07:10](https://www.youtube.com/watch?v=oBRhg_pY7cg&t=430s) · [15:10](https://www.youtube.com/watch?v=oBRhg_pY7cg&t=910s) | 가로수, 왼쪽 물가, 풀밭, 다리와 나란히 이어지는 길 | 오른쪽 생울타리, 왼쪽의 목재 난간과 금속 울타리. 보도와 물길은 기존 지도를 따른다. |
| 03 여의도 | [01:02:15](https://www.youtube.com/watch?v=H-yIy8rNl0s&t=3735s) · [01:03:40](https://www.youtube.com/watch?v=H-yIy8rNl0s&t=3820s) · [01:06:10](https://www.youtube.com/watch?v=H-yIy8rNl0s&t=3970s) · [01:11:00](https://www.youtube.com/watch?v=H-yIy8rNl0s&t=4260s) | 한남 녹색, 동호 청색, 성수 적색, 영동 청색 하부 구조 | 기존 한강 남단 교량 관측값을 유지했다. 뚝섬 쪽으로 건너가는 촬영 경로를 끼워 넣지 않는다. |
| 04 광나루 | [34:40](https://www.youtube.com/watch?v=lTRruB_ZQnY&t=2080s) · [36:10](https://www.youtube.com/watch?v=lTRruB_ZQnY&t=2170s) | 팔당대교의 밝은 난간과 붉은 계열 판재 | 16,076–16,822 m의 교량 바닥. 임시 가림막은 제외했다. |
| 05 팔당대교 | [45:50](https://www.youtube.com/watch?v=lTRruB_ZQnY&t=2750s) · [46:20](https://www.youtube.com/watch?v=lTRruB_ZQnY&t=2780s) | 봉안터널의 입구와 통과 순서 | 4,046–4,316 m 터널과 양쪽 연결로의 포장 전환. |
| 06 능내역 | [09:30](https://www.youtube.com/watch?v=YfOD7mKgbkA&t=570s) · [10:10](https://www.youtube.com/watch?v=YfOD7mKgbkA&t=610s) · [15:00](https://www.youtube.com/watch?v=YfOD7mKgbkA&t=900s) | 어두운 철골 트러스, 나무판 데크, 이어지는 터널 | 4,036–4,622 m 교량 중 약 4,180–4,360 m에 상부 철골. 6,372–6,837 m에는 용담터널. |
| 07 양평 | [08:40](https://www.youtube.com/watch?v=dgsPEeRHXOk&t=520s) · [14:50](https://www.youtube.com/watch?v=dgsPEeRHXOk&t=890s) · [15:10](https://www.youtube.com/watch?v=dgsPEeRHXOk&t=910s) | 수림 가장자리 난간과 흰 교량 | 5,916–6,154 m 현덕교 양쪽의 난간과 접근로. |
| 08 이포보 | [22:40](https://www.youtube.com/watch?v=V6kQaW5RS-4&t=1360s) · [27:40](https://www.youtube.com/watch?v=V6kQaW5RS-4&t=1660s) | 여주보의 붉은 바닥과 탁 트인 수면 | 12,027–13,015 m에 붉은 마감. |
| 09 여주보 | [07:20](https://www.youtube.com/watch?v=rKnv972rGbY&t=440s) · [18:50](https://www.youtube.com/watch?v=rKnv972rGbY&t=1130s) · [23:10](https://www.youtube.com/watch?v=rKnv972rGbY&t=1390s) | 왼쪽 하천, 오른쪽 녹지, 붉은 길과 경계 | 제방과 산책길을 나누고 울타리를 일부 구간에 한정했다. |
| 10 강천보 | [01:10](https://www.youtube.com/watch?v=mtwBPt0Vxlk&t=70s) · [02:20](https://www.youtube.com/watch?v=mtwBPt0Vxlk&t=140s) · [42:30](https://www.youtube.com/watch?v=mtwBPt0Vxlk&t=2550s) | 강천보를 벗어나며 보이는 난간과 갈색 울타리 | 239–724 m의 교량과 이후의 목재 난간. |
| 11 비내섬 | [43:40](https://www.youtube.com/watch?v=NyhAt2B-MJY&t=2620s) · [01:05:40](https://www.youtube.com/watch?v=NyhAt2B-MJY&t=3940s) · [01:06:30](https://www.youtube.com/watch?v=NyhAt2B-MJY&t=3990s) | 청록색 계열과 탄금호 목재 진입부 | 18,884–20,296 m의 데크. 충주댐으로 더 들어가는 장면은 제외했다. |
| 12 충주탄금대 | [26:40](https://www.youtube.com/watch?v=5YjehBGeRUY&t=1600s) · [01:13:40](https://www.youtube.com/watch?v=5YjehBGeRUY&t=4420s) | 일반 도로 가장자리 보호대, 붉은 계열 난간 | 차도와 자전거길 마감, 도로 방호물과 수안보 쪽 접근로. |
| 13 수안보온천 | [02:21:40](https://www.youtube.com/watch?v=5YjehBGeRUY&t=8500s) · [02:28:10](https://www.youtube.com/watch?v=5YjehBGeRUY&t=8890s) · [02:29:20](https://www.youtube.com/watch?v=5YjehBGeRUY&t=8960s) | 이화령 절개지, 오른쪽 목재 울타리, 푸른 유도선, 정상 부스 | 오르막의 푸른 선과 오른쪽 난간, 왼쪽 보호망. 정상 터널은 다음 구간이다. |
| 14 이화령 | [02:29:30](https://www.youtube.com/watch?v=5YjehBGeRUY&t=8970s) · [02:30:40](https://www.youtube.com/watch?v=5YjehBGeRUY&t=9040s) · [02:34:00](https://www.youtube.com/watch?v=5YjehBGeRUY&t=9240s) | 정상 통과, 오른쪽 철망과 붉은 갓길 | 25–70 m의 터널, 102 m부터 오른쪽 울타리와 도로 갓길. |
| 15 문경불정역 | [03:38:00](https://www.youtube.com/watch?v=5YjehBGeRUY&t=13080s) · [03:43:20](https://www.youtube.com/watch?v=5YjehBGeRUY&t=13400s) · [03:50:00](https://www.youtube.com/watch?v=5YjehBGeRUY&t=13800s) | 시가지의 붉은 길에서 농지로 이동 | 도시와 둑길 사이의 포장과 경계 재질 변화. |
| 16 상주상풍교 | [04:43:20](https://www.youtube.com/watch?v=5YjehBGeRUY&t=17000s) · [04:55:10](https://www.youtube.com/watch?v=5YjehBGeRUY&t=17710s) · [04:56:00](https://www.youtube.com/watch?v=5YjehBGeRUY&t=17760s) | 청색 유도선, 상주보 구간의 붉은색 | 10,039–10,584 m 교량 포장. |
| 17 상주보 | [05:01:40](https://www.youtube.com/watch?v=5YjehBGeRUY&t=18100s) · [05:24:10](https://www.youtube.com/watch?v=5YjehBGeRUY&t=19450s) · [05:24:50](https://www.youtube.com/watch?v=5YjehBGeRUY&t=19490s) | 제방과 중동교의 도로 | 11,011–11,461 m의 교량과 전후 제방의 마감. |
| 18 낙단보 | [05:55:20](https://www.youtube.com/watch?v=5YjehBGeRUY&t=21320s) · [05:57:40](https://www.youtube.com/watch?v=5YjehBGeRUY&t=21460s) · [06:01:10](https://www.youtube.com/watch?v=5YjehBGeRUY&t=21670s) | 교량과 붉은 계열 데크 | 9,348–9,444 m 부근의 짧은 교량과 접근부. |
| 19 구미보 | [06:48:00](https://www.youtube.com/watch?v=5YjehBGeRUY&t=24480s) · [06:56:00](https://www.youtube.com/watch?v=5YjehBGeRUY&t=24960s) · [07:24:00](https://www.youtube.com/watch?v=5YjehBGeRUY&t=26640s) | 밝은 금속 난간과 들판의 황색 중앙선 | 금속 경계, 제방 구간 연속선과 둑 상단 포장. |
| 20 칠곡보 | [57:40](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=3460s) · [59:40](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=3580s) | 밝은 아치형 상부 프레임과 보 진입부 | 25,418–26,421 m 교량 안에 약 25,932–26,016 m의 연속 아치. |
| 21 강정고령보 | [01:00:00](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=3600s) · [01:11:10](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=4270s) · [01:13:00](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=4380s) | 진한 황색 차선과 철길을 건너는 망, 적갈색 판재 | 교량과 제방의 연속선, 붉은 판재 및 난간. |
| 22 달성보 | [02:14:10](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=8050s) · [02:15:30](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=8130s) · [02:16:10](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=8170s) | 붉은 자전거길과 어두운 도동터널, 왼쪽 난간, 오른쪽 녹색 띠 | 11,363–11,742 m. 터널 벽의 띠를 실제 단면에 넣고 조명과 바닥 반사를 구분했다. |
| 23 합천창녕보 | [04:06:00](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=14760s) · [04:11:30](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=15090s) | 붉은 갓길과 철망 구간 | 제방과 차도 구간의 갓길, 철망과 진입부 난간. |
| 24 박진교 | [04:19:10](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=15550s) · [04:19:50](https://www.youtube.com/watch?v=lPSVq5QPwZQ&t=15590s) | 다리를 건너며 일반 차도로 연결 | 시작부터 약 826 m의 교량 뒤 제방 연결부. 남지에서 5일차 영상으로 바뀐다. |
| 25 창녕함안보 | [24:00](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=1440s) · [25:30](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=1530s) · [31:40](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=1900s) | 밝은 난간과 수평선, 이어지는 나무 그늘 | 보와 아스팔트에서 자전거길로 이어지는 포장 변화. |
| 26 유등수문 | [01:44:20](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=6260s) · [02:36:40](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=9400s) · [02:39:30](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=9570s) | 식재된 저지대와 오르막 데크, 녹색 가림막 | 평지의 제방길, 철망, 마지막 데크와 난간. |
| 27 양산물문화관 | [03:18:20](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=11900s) · [03:36:40](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=13000s) · [03:40:20](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=13220s) · [03:42:20](https://www.youtube.com/watch?v=q0XpteGhrZQ&t=13340s) | 수관 아래 붉은 길, 생울타리, 하굿둑 오른쪽 파랑·흰색 물결 문양과 왼쪽 수면 | 27,257–27,973 m의 교량 내부 방풍벽과 마지막 광장. |

## 다시 확인하는 방법

[마감](../../src/korea/places/cross-section.js)은 기존 도로 정점의 속성으로, [시설물](../../src/korea/places/cross-details.js)은 구간 안의 고정된 미터 지점에서 만든다. 터널은 [기존 벽체](../../src/korea/places/ribbon.js)에 선을 넣어 겹침을 피했다. 아치가 있는 곳에서 높은 시점은 통과 전에 낮아지며, 열린 아치를 터널로 판정하거나 경사와 트레이너 저항을 바꾸지 않는다.

`node --test tests/korea-cross-pov.test.js tests/korea-speed.test.js tests/korea-views.test.js tests/traverse.test.js`로 위치, 시설물, 시점, 센서 및 구간 연결을 재현할 수 있다. 이 테스트는 형상이 참조 사진과 몇 퍼센트 닮았는지를 평가하지 않는다.
