# 연결과 해제 시험표

## 원문 확인

[Web Bluetooth](https://developer.chrome.com/docs/capabilities/bluetooth), [Bluetooth SIG Fitness Machine Service](https://www.bluetooth.com/specifications/specs/fitness-machine-service-1-0/), [Cycling Power Service](https://www.bluetooth.com/specifications/specs/cycling-power-service-1-1/), [Wahoo KICKR CORE 펌웨어 안내](https://support.wahoofitness.com/hc/en-us/articles/360000217839-KICKR-CORE-Firmware-Release-Notes)를 참조한다. 대상 모델의 최신 문서도 확인한다. 구현 대상이 바뀌면 아래 축약표와 현재 규격을 대조한다.

| 항목 | 구현에서 확인할 것 |
| --- | --- |
| CPS 0x1818 · 측정값 0x2A63 | 순간 파워의 부호, 플래그별 선택 필드, 크랭크 누적 횟수와 시각의 16비트 래핑 |
| FTMS 0x1826 · Indoor Bike Data 0x2AD2 | More Data 플래그가 0일 때의 속도 필드, 케이던스의 0.5 RPM 단위, 파워 앞의 선택 필드 길이 |
| Feature 0x2ACC | 두 번째 32비트 필드의 비트 13에서 실내자전거 시뮬레이션 지원 여부 확인 |
| Control Point 0x2AD9 | 한 번에 하나의 명령, 0x80 응답의 원 요청 번호와 성공 여부, 시간 초과 |
| Status 0x2ADA | 기기 정지나 제어권 회수 후 대기 중이던 자동 재개 취소 |

## 가상 장치 사용

```js
import {virtualTrainer} from './scripts/virtual-trainer.mjs'
const rig = virtualTrainer({cps:true, ftms:true, simulation:true})
// 애플리케이션 연결 어댑터에 rig.bluetooth와 rig.clock을 전달하고 연결 완료 후 실행한다.
rig.power(215,65535,65024)
rig.advance(750)
rig.power(224,0,256)
rig.indoor(224,80)
```

`rig.clock`은 밀리초를 반환하는 함수다. `getPrimaryService`와 `getCharacteristic`은 `ids`로 내보내는 숫자형 ID를 받는다. 연결이 끊기면 대기 중이던 응답을 폐기한다.

이 예의 크랭크는 0.75초 동안 1회전한다. 80 RPM이 나와야 한다. `rig.log`는 제어 명령과 시각을 수집한다. 읽기 전용이면 비어 있어야 한다. `rig.advance(ms)`는 어댑터가 읽는 단조 시간만 전진시키므로 실제 타이머를 쓰는 코드는 별도 타이머 모의가 필요하다.

- `rig.responses.push('late')`로 다음 응답을 지연시키고 제어 해제 후 `rig.reply()`를 호출한다. 취소한 제어가 뒤늦게 시작되지 않아야 한다.
- `rig.responses.push('silent')`는 쓰기만 성공시키고 indication은 생략한다. `'error'`는 쓰기 실패, 숫자 5는 제어권 거부 응답이다.
- `rig.frames.status.feed([2,1])`로 정지 신호를 보내고 `rig.drop()`으로 연결을 끊는다. 끊긴 뒤에는 추가 쓰기와 이전 측정값 소비가 없어야 한다.
- `virtualTrainer({ftms:false})`와 `virtualTrainer({simulation:false})`에서 읽기 전용 동작을 확인한다. 이 더블은 실제 무선 지연·특성 캐시·트레이너 기계 동작을 흉내 내지 않는다.

## 제어 정책 기록

프로젝트별로 제어 허용 조건, 경사 압축 공식, 명령 간 최소 시간과 한 번의 최대 변화량을 기록한다. 예시인 Pelagic은 일반 주행 중 1초 이상 간격, 경사당 최대 0.34%p 변화, 전송 경사 −1.5~+3.0%를 사용한다. 이는 게임의 구현 선택이다. 특정 사용자나 기기의 안전 한계는 별도로 판단해야 한다.

제어권이 남아 있고 전송 가능한 경우 일시정지와 해제에서 평지 요청 후 초기화를 시도한다. 초기화가 기기 내부의 세션 기록을 지울 수 있고, 연동 액세서리가 움직일 수 있다는 점을 시작 전에 알린다. 페이지 종료나 무선 단절 시 브라우저가 전송을 완료한다는 보장은 없다. 확인받지 못하면 장치 상태 점검이 필요함을 표시한다.
