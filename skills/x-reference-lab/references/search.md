# 제작자를 따라가는 검색

- 원문을 열고 검색 도중 대상이 바뀌지 않게 글 ID, 작성자, 영상 길이를 먼저 적는다. 같은 글의 답글과 인용이 섞이면 해당 게시물에 연결된 시간 링크를 기준으로 선별한다.
- 작성자명이 보이면 `from:작성자 (breakdown OR writeup OR shader OR skill OR github)`, `from:작성자 filter:links`를 시도한다. 사이트의 검색 문법이 바뀌면 단순한 단어 검색으로 되돌아간다.
- 수면은 `barrel wave foam shader`, `ocean spectrum WebGL`, 구름은 `neural volumetric clouds`, `light transport LUT`, 카메라는 `downhill chase cam roll stabilization`, 지형은 `DEM terrain lod`, 품질 검토는 `three.js visual critique skill`처럼 검색 범위를 나눈다.
- 외부 저장소의 적용 규칙, 라이선스, 예제 실행에 필요한 입력 데이터, 실제 출력 한계를 읽는다. 광고 문구와 재현 가능한 자료를 구분한다.
- 대화에 포함된 이름과 영상은 일반적인 구도와 물리 현상을 파악하는 데 사용한다. 독립적인 캐릭터·코스·모델을 만든다.

## 최소 기록 예시

```csv
topic,source,evidence,time,observed,experiment,result,primary
물벽,https://x.com/JasonMichalas/status/2136863450777125064,author,,제작자는 개별 프레임 렌더를 명시함,카메라를 고정해 게임 시간만 전진,실시간 성능은 별도 측정,
```

주목할 출처 경로는 [제작 후기](https://x.com/Dimillian/status/2136888376188170682)에서 [기술 글](https://developers.openai.com/blog/building-afterlight-with-astra)로, [게임 제작 사례](https://x.com/prasenx/status/2131815679796052441)에서 [공개 스킬](https://github.com/StarKnightt/world-taste)로, [구름 실험](https://x.com/charles_grassi/status/2117186273513287833)에서 [학습 방법](https://charlesgrassi.dev/blog/neural-volumetric-clouds/)으로 이어지는 구조다. 다음 작업에서는 링크 상태와 데이터 이용 조건을 다시 확인한다.
