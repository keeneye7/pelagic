import {places,atlasNames} from './atlas/route.js'
import {asset} from './assets.js'
const d={
  rain:'M6 14a4.5 4.5 0 0 1-.4-8.97A6.3 6.3 0 0 1 17 6a4 4 0 0 1 .9 7.97M9 13l-2 4m6-4-4 8m7-5-2 4',
  library:'M5 6V3h14v3M3 10V7h18v3M2 11h20v10H2ZM9 15h6',
  sheet:'M2 4h20v16H2ZM10 4v16m4-16v16m4-16v16M5 10a1 1 0 1 0 2 0 1 1 0 0 0-2 0ZM4 16q2-5 4 0',
  saveFile:'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',
  openFile:'M4 16v4h16v-4M12 15V3M7 8l5-5 5 5',
  jersey:'M8 3 2 6l1.5 5L7 10v11h10V10l3.5 1L22 6 16 3a4 4 0 0 1-8 0ZM12 7v5',
  bike:'M9 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm14 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 16l4-8 4 8H5Zm8 0 4-9H9M7 5h3m9 11L16 4h3',
  male:'M4 20q4-3 4-6L4 9V5l5-2q3 5 6 0l5 2v4l-4 5q0 3 4 6ZM12 6v5',
  female:'M5 20q5-5 3-9L6 6l3-3q3 6 6 0l3 3-2 5q-2 4 3 9ZM12 7v4',
  check:'M4 12l5 5L20 6',caret:'M5 9l7 7 7-7',
  orbit:'M6 18h5l-3-4M11 18C-2 18-1 7 12 7s14 10 3 11',
  zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M7 10h6m-3-3v6',
  shrink:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6M7 10h6',
  portrait:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 20a8 6 0 0 1 16 0',
  undo:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  pin:'M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5Z',
  snow:'M12 1v22M2 6l20 12M2 18 22 6M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  brake:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M4 5Q-2 12 4 19M20 5q6 7 0 14M12 8v5m0 2v1',
  alps:'M2 19 9 4l4 8 3-6 6 13ZM7 10l3 2 2-1',
  connect:'M6 6l12 12-6 4V2l6 4L6 18',
  full:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
  sound:'M11 4L5.5 9H2v6h3.5l5.5 5V4ZM15 8q4 4 0 8m3-11q7 7 0 14',
  mute:'M11 4L5.5 9H2v6h3.5l5.5 5V4ZM16 9l6 6m0-6-6 6',
  play:'M6 3.7L20 12 6 20.3Z',
  right:'M4 12h16m-7-7 7 7-7 7',
  prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  view:'M2 9Q12 1 22 9v9Q12 12 2 18ZM9.7 11a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 1 0-4.6 0',
  pause:'M7 5v14M17 5v14',
  close:'M6 6l12 12M18 6 6 18',
  tuning:'M3 6h5m5 0h8M3 17h10m5 0h3M13 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m5 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .3-1 2v.1M12 17h.01',
  nextLeg:'M4 5v14l10-7ZM19 5v14',
  jump:'M12 21V4m-7 7 7-7 7 7', plus:'M12 4v16M4 12h16',minus:'M4 12h16',
  download:'M12 2v13M7 10l5 5 5-5M4 16v5h16v-5',
  journey:'M2 15q6-11 12-4t6 2q-2-8-11 0T2 15',
  coast:'M2 17q3-2 5 0t5 0 5 0 5 0M6 13a6 6 0 0 1 12 0M12 2v2m-8 2 2 2m14-2-2 2',
  surf:'M2 17c6 2 6-12 14-12q6 0 6 6c-4-4-8 1-5 4m-15 3q3 2 6 0t6 0 6 0',
  sky:'M19 18H6a4 4 0 1 1 0-8 6 6 0 0 1 12 0 4 4 0 1 1 1 8',
  trail:'M2 19 10 4l5 9 3-5 5 11H2ZM7 10l4 1 2-2'
}
export const icon=name=>`<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='pause'?3.6:1.95}" stroke-linejoin="round" stroke-linecap="round"><path d="${d[name]}"/></svg>`
export const logo=`<svg viewBox="0 0 64 44" width="52" height="38" fill="currentColor" aria-hidden="true"><path d="M0 33 25 5h10L10 33zm14 0L39 5h10L24 33zm14 0L53 5h10L46 24c-3.7 4.1-1.1 7.7 3 7.7H61L53 40H38c-5.4 0-9-2.1-10-7z"/></svg>`
export const ko={
  rider:'라이더 · 자전거',
  preparing:'해안과 하늘을 준비하고 있습니다',notes:'제작 노트',readCode:'소스 코드',switchLanguage:'영어로 전환',
  pin:'지점 저장',replace:'지점 덮어쓰기',restore:'저장 지점',forget:'저장한 위치 삭제',noStorage:'이 브라우저에 위치를 저장할 수 없습니다.',
  pinInfo:'이 브라우저에 출발점 한 곳을 저장할 수 있어요. 운동 기록은 종료 후 CSV로 저장하세요.',
  stored:'출발점을 저장했어요. 다음에 첫 화면의 코스 선택에서 불러오세요.',
  preview:'2분 미리보기',prevCut:'이전 풍경',previewResume:'미리보기 계속',fromHere:'출발점으로 선택',customStart:'선택한 출발점',clearStart:'기본 출발점으로 돌아가기',
  go:'라이딩 시작',test:'장비 없이 체험',pair:'트레이너 연결',source:'연결 기기',name:'끝없는 자전거 여행',
  intro:'해안에서 파도 속으로, 구름 너머까지.',
  play:'계속 달리기',end:'라이딩 종료',home:'처음으로',connect:'기기 연결',again:'다시 연결',scan:'다른 기기 찾기',
  unpair:'연결 해제',device:'KICKR · 블루투스 파워미터',settings:'라이딩 설정',paused:'잠시 쉬는 중',help:'조작 방법',
  select:'코스 선택',full:'전체 화면',sound:'소리',mute:'음소거',close:'닫기',next:'다음 풍경',pause:'일시정지',view:'시점 전환',
  relight:'신경망 간접광 · 잔상 억제 (높음 이상)',quality:'화질',ql:['절전','표준','높음','최대 해상도','자동'],screen:'화면 효과 줄이기',assist:'자동 조향',friend:'동반 라이더',rings:'빛의 고리',
  camera:'시점',views:['추적','핸들','시네마틱','라이더 정면','근접 추적','구동계 측면','드론뷰','버드뷰'],lang:'언어',ref:'기준 파워',refHint:'가속과 도약에 필요한 게임 내 기준값',
  ready:'준비 완료',waiting:'페달을 돌려 신호를 확인하세요',scanning:'블루투스 기기를 선택하세요',connecting:'파워 센서를 확인하는 중',
  unsupported:'이 환경에서는 Web Bluetooth를 사용할 수 없습니다. Mac 또는 Windows의 Chrome에서 localhost나 HTTPS로 여세요.',
  disconnected:'블루투스가 끊겨 주행을 멈췄어요. 기기를 다시 연결해 주세요.',stale:'파워 신호가 멈췄어요. 페달을 돌리거나 다시 연결해 주세요.',
  padPermission:'설정에서 Pelagic의 Bluetooth 사용을 허용해 주세요.',padBluetooth:'iPad의 Bluetooth를 켜고 다시 시도해 주세요.',
  cancel:'기기 선택을 취소했습니다.',permission:'Chrome과 운영체제의 블루투스 권한을 확인해 주세요.',
  profile:'이 기기에서 사이클링 파워 또는 FTMS 알림을 찾지 못했습니다.',
  connection:'연결하지 못했습니다. 다른 앱에서 트레이너 연결을 끊고 다시 시도해 주세요.',
  timeout:'연결 시간이 초과됐어요. 기기를 깨운 뒤 다시 시도해 주세요.',
  pairing:'KICKR를 깨우고 목록에서 선택하세요. 기본값은 측정 전용입니다. 노면 저항은 FTMS 시뮬레이션을 지원하는 기기에서 켤 수 있습니다.',
  slope:'노면 저항',strength:'경사 반영',readOnly:'측정 전용',noSim:'이 연결에서는 저항 제어를 사용할 수 없어요.',
  safety:'처음에는 낮은 강도로 시작하세요. CLIMB 등 경사 장치가 움직일 수 있습니다. 주행 중 R을 누르면 저항 제어를 끕니다.',
  limits:'전송 경사 −1.5% ~ +3.0% · 일시정지 시 평지와 FTMS 초기화를 요청합니다. 기기 운동 타이머가 초기화될 수 있습니다.',
  released:'저항 제어를 껐습니다.',returning:'기기 제어를 종료하는 중',ftStart:'기기 제어 요청 중',simFail:'저항 제어 응답이 없어 측정 모드로 전환했습니다. 장비 상태를 확인하세요.',
  unconfirmed:'저항 초기화를 확인하지 못했습니다. 트레이너에서 직접 상태를 확인하고 다시 연결하세요.',
  offNow:'저항 끄기',
  modes:['끝없는 여정','햇살 해안','청록빛 파도','구름 항로','하늘 정원','그랑 생베르나르','한겨울의 알프스','산악 프리라이드','글레이셔 파크','베르비에 파우더','그랜드 투어','뉴욕','서울','도쿄','자이언 캐니언','요세미티 밸리'],
  info:['네 개의 풍경이 한 길로 이어집니다.','바닷가 마을을 지나는 해안 도로','파도에 올라타는 수상 자전거','구름 사이를 가르는 글라이더','하늘 위 들꽃이 핀 산길','스위스 고갯길 15.9km · 고도차 1,026m','같은 다운힐 코스를 설경으로 즐겨요','점프대와 뱅크가 이어지는 7.2km 급경사','깊은 계곡과 하얀 스노파크 위를 날아보세요','안개 낀 침엽수림 · 세 갈래의 설원 9.84km','바다부터 알프스까지 · 약 88km마다 새 여정','브루클린에서 맨해튼까지 · 5.98km','잠수교에서 여의도 전망까지 · 8.68km','스미다강을 따라 달리는 벚꽃길 · 4.44 km','버진강을 따라 펼쳐진 붉은 절벽 · 9.89km','머세드강을 따라 도는 순환 코스 · 20.34km'],
  tour:'일곱 구간, 약 88km · 해안에서 알프스까지 끝없이',
  roomKeys:'이름을 누르면 시점 전환  ·  일시정지에서 일행에게 합류',
  roomHelp:'출력 아래의 이름을 누르면 파트너와 그룹 시점이 바뀝니다. 뒤처졌다면 일시정지 후 함께 달리기에서 일행 위치로 이동하세요.',
  tourHelp:'N으로 다음 풍경을 미리 만나세요. 바다와 산을 넘는 동안 주행 기록은 계속 이어집니다.',
  changeCourse:'기록 유지하고 코스 변경',mixed:'이어 달린 코스',
  coastKey:'페달 멈추기 / 다시 밟기',sceneTap:'풍경을 누르면 계기판을 숨기거나 다시 표시합니다.',powerTap:'체험 중에는 W 표시를 눌러 페달을 멈추거나 다시 밟을 수 있습니다.',credits:'자료 및 라이선스',
  powder:'베르비에 · 깊은 눈을 가르며 전나무 숲에서 마을까지',
  snowLegs:['눈구름 고개','바람 골짜기','전나무 숲','베르비에 마을'],
  snowHelp:'Space 브레이크  ·  V 날씨 전환  ·  N 구간 이동  ·  H 계기판',
  lightMode:'하늘과 빛 바꾸기',skyOptions:['길을 따라 변하는 하늘','황금빛 노을','해무와 구름','맑은 하늘','비'],
  skyChange:'설산 날씨 바꾸기',blizzard:'눈 내리는 숲',bluebird:'맑은 설원',
  xtLegs:['바람 절벽','전나무 숲길','글레이셔 파크','푸른 협곡'],
  xt:'스위스 산맥을 배경으로 달리는 점프와 급강하 코스',
  pass:'그랑 생베르나르 · 스위스의 고갯마루에서 계곡까지',
  ski:'알프스 설원 · 눈 쌓인 고갯길을 따라 15.9km',
  weather:'여름과 겨울 전환',brake:'브레이크',ease:'자동 감속',slip:'드래프팅',
  legs:['고갯마루','헤어핀 계곡','눈사태 방호 갤러리','전나무 숲'],
  drop:'내려온 높이',fastest:'최고 속도',alt:'해발 고도',gradient:'경사',
  descent:'페달로 출발하면 내리막에서 관성으로 달리고 커브 앞에서 자동 감속합니다.',
  advice:'Space 브레이크  ·  V 계절 전환  ·  N 구간 이동  ·  H 계기판',
  geo:'코스를 불러오는 중',
  atlasHelp:'공개 지리 자료에서 출발해 만든 가상 코스입니다. 스미다강에는 보행자 전용 구간이 포함됩니다. 실제 길 안내에는 사용할 수 없습니다.',
  atlasKeys:'Space 브레이크  ·  V 빛과 안개  ·  N 다음 구간  ·  H 계기판',
  atlasRide:'Space를 누르고 있으면 감속합니다. V로 빛과 안개를 바꾸고 N으로 다음 구간을 미리 보세요. 도시의 높이는 강 수면을 기준으로 표시합니다.',
  shortPreview:'24초 미리보기',newRides:'새 코스 5곳 둘러보기',regions:'도시와 국립공원',originals:'바다에서 알프스까지',waterLevel:'강 수면 기준 높이',
  atlasLight:['지역별 하늘','황금빛 노을','안개','맑은 하늘','비'],
  descendHelp:'산악 코스에서 Space를 누르고 있으면 감속합니다. V로 여름과 겨울을 바꿀 수 있어요.',
  keys:['체험 파워 조절','좌우 조향','도약','시점 전환','다음 풍경','계기판 숨기기','일시정지'],
  tips:'페달을 밟으면 앞으로 나아갑니다. 파워를 높이면 가속하고, 에너지가 차면 파도와 산길에서 자동으로 도약합니다.',
  reminder:'체험 모드에서는 ↑ ↓ 키로 파워를 조절하세요.',auto:'자동 조향 중에도 좌우로 움직일 수 있어요. 설정에서 고리 수집을 켤 수 있습니다.',
  simulation:'체험',lost:'신호 대기',stats:'여정 기록',save:'CSV 저장',avg:'평균 출력',peak:'최대 출력',elapsed:'주행 시간',distance:'주행 거리',
  count:'통과한 고리',best:'최고 연속',boosts:'자동 가속',effort:'페달 에너지',surge:'가속',back:'돌아가기',skip:'이동',demo:'시뮬레이터',
  demoDetail:'장비 없이 자동으로 출발합니다.',resume:'다시 달리기',note:'키커와 파워미터를 연결하려면 Chrome을 사용하세요.',course:'코스',start:'바로 달리기',
  zero:'페달을 돌려 출발하세요',hint:'시점',more:'더 보기',failed:'장면을 불러오지 못했습니다. WebGL 2 지원과 네트워크 연결을 확인한 뒤 다시 시도하세요.',
  reload:'다시 불러오기',ride:'라이딩',rest:'일시정지',controller:'트레이너',noChange:'기록의 정확성을 위해 한 세션에서는 입력 종류를 유지합니다.',rideAgain:'새 라이딩',soundOn:'소리 켜기',soundOff:'소리 끄기'
}
export const en={
  rider:'Rider & bike',
  preparing:'Preparing the coast and sky',notes:'Production notes',readCode:'Source code',switchLanguage:'Switch to Korean',
  pin:'Save spot',replace:'Replace spot',restore:'Saved spot',forget:'Remove saved location',noStorage:'Local storage is unavailable.',
  pinInfo:'Keep one starting point in this browser. Export the workout separately as CSV when you finish.',
  stored:'Start saved. Find it in Select a route on the home screen.',
  preview:'2 min preview',prevCut:'Previous scene',previewResume:'Continue preview',fromHere:'Set start point',customStart:'Chosen start',clearStart:'Restore default start',
  go:'Start ride',test:'Demo ride',pair:'Connect trainer',source:'Input',name:'An endless cycling adventure',
  intro:'Ride the coast, carve the surf and soar through the clouds.',
  play:'Resume',end:'Finish ride',home:'Home',connect:'Connect',again:'Reconnect',scan:'Choose another device',
  unpair:'Disconnect',device:'KICKR · Bluetooth power meter',settings:'Ride settings',paused:'Paused',help:'How to ride',
  select:'Select a route',full:'Fullscreen',sound:'Sound',mute:'Mute',close:'Close',next:'Next landscape',pause:'Pause',view:'Change camera',
  relight:'Neural lighting & detail (High and Native)',quality:'Quality',ql:['Eco','Standard','High','Native','Auto'],screen:'Reduce visual effects',assist:'Auto steer',friend:'Pace partner',rings:'Light gates',
  camera:'Camera',views:['Chase','Handlebar','Cinematic','Rider front','Close follow','Drive side','Drone','Bird’s eye'],lang:'Language',ref:'Reference power',refHint:'Sets the effort for acceleration and jumps',
  ready:'Ready',waiting:'Pedal to check the signal',scanning:'Choose a Bluetooth device',connecting:'Checking sensors',
  unsupported:'Web Bluetooth is unavailable here. Try Chrome on macOS or Windows over HTTPS or localhost.',
  disconnected:'Bluetooth disconnected. Your ride has paused. Reconnect to continue.',stale:'No new power readings. Try pedalling or reconnecting.',
  padPermission:'Allow Bluetooth for Pelagic in Settings.',padBluetooth:'Turn on Bluetooth on this iPad and try again.',
  cancel:'Device selection cancelled.',permission:'Check your OS and Chrome Bluetooth permissions.',
  profile:'No Cycling Power or FTMS notifications on this device.',connection:'Connection failed. Disconnect other training apps and try again.',
  timeout:'Connection timed out. Wake the trainer and try again.',
  pairing:'Wake your KICKR and choose it from the list. The default is read-only. Trainers with FTMS bike simulation can also follow the terrain.',
  slope:'Terrain resistance',strength:'Grade scale',readOnly:'Read only',noSim:'Simulation control is unavailable on this connection.',
  safety:'Start low. Accessories such as CLIMB may move. Press R during a ride to turn resistance control off.',
  limits:'Sent grades stay between −1.5% and +3.0%. Pausing requests flat terrain and an FTMS reset, which may clear the trainer timer.',
  released:'Terrain control off',returning:'Releasing control',ftStart:'Requesting control',simFail:'Control unavailable. Switched to readings only. Check the trainer.',
  unconfirmed:'Trainer reset was not confirmed. Check your equipment and reconnect.',
  offNow:'Disable resistance',
  modes:['Endless voyage','Sunlit coast','Glass breaker','Sea of clouds','Hanging gardens','Grand St Bernard','Alpine winter','Mountain freeride','Glacier park','Verbier powder','Grand tour','New York','Seoul','Tokyo','Zion Canyon','Yosemite Valley'],
  info:['Four landscapes, one continuous journey.','Follow the sun through coastal villages.','Ride the curling wall of a wave.','Glide between scattered clouds.','Ride the alpine crest above the sea.','Swiss descent · 15.9 km · 1,026 m drop','The same winding pass under fresh snow.','7.2 km of banks, drops and jumps.','Ride fresh snow through the glacier park.','Three descents through snowy forests · 9.84 km','Ocean to Alps · a new journey every ~88 km','Brooklyn to Manhattan · 5.98 km','Jamsu Bridge to Yeouido views · 8.68 km','Cherry trees along the Sumida · 4.44 km','Red cliffs along the Virgin River · 9.89 km','Follow the Merced · 20.34 km loop'],
  tour:'Seven legs · about 88 km from the sea to the Alps and back',
  roomKeys:'Tap the rider name to change views · Pause to regroup',
  roomHelp:'Tap the name below power to switch between the pair and group views. To catch up, pause and choose Ride together, then Regroup at a rider.',
  tourHelp:'Press N for the next landscape. Your ride log continues through each region.',
  changeCourse:'Switch course and keep log',mixed:'Mixed ride',
  coastKey:'Coast / restore demo power',sceneTap:'Tap the scenery to hide or restore the gauges.',powerTap:'In the demo, tap the watt reading to coast or restore power.',credits:'Data and licences',
  powder:'Verbier · From the snow-covered firs to the village below',
  snowLegs:['White saddle','Wind bowl','Fir forest','Verbier village'],
  snowHelp:'Space Brake  ·  V Weather  ·  N Section  ·  H Gauges',
  skyChange:'Change snow conditions',blizzard:'Snowfall',bluebird:'Clear skies',
  xtLegs:['Windwall','Fir Run','Glacier park','Blue Ravine'],xt:'Drop into a mountain run of jumps, berms and steep turns',
  pass:'Grand St Bernard · from the Swiss pass to the valley',
  ski:'15.9 kilometres of alpine winter',
  lightMode:'Light and sky',skyOptions:['Sky follows the route','Golden hour','Ocean mist','Clear sky','Rain'],
  weather:'Switch season',brake:'Brake',ease:'Auto brake',slip:'Drafting',
  legs:['Summit','Switchbacks','Avalanche gallery','Fir valley'],
  drop:'Descent',fastest:'Top speed',alt:'Altitude',gradient:'Grade',
  descent:'Pedal to start. Coast downhill with automatic braking before turns.',
  advice:'Space Brake  ·  V Season  ·  N Section  ·  H Gauges',
  geo:'Loading the course',
  atlasHelp:'These are virtual rides inspired by open geographic data. The Sumida terrace includes pedestrian-only paths. The game is not a navigation map.',
  atlasKeys:'Space Brake  ·  V Light & mist  ·  N Next section  ·  H Gauges',
  atlasRide:'Hold Space to brake. Use V to change the light or add mist and N to jump to the next section. City heights are relative to the river.',
  shortPreview:'24 sec preview',newRides:'Explore 5 new routes',regions:'Cities and national parks',originals:'From ocean to Alps',waterLevel:'Height above river',
  atlasLight:['Local light','Golden hour','Mist','Clear sky','Rain'],
  descendHelp:'On the Alpine descent, hold Space to brake. V changes the season mid-ride.',
  keys:['Adjust demo power','Steer','Jump','Change camera','Next landscape','Hide gauges','Pause'],
  tips:'Pedal to go. Add power to charge a burst and launch on the waves or trails.',
  reminder:'Adjust demo power with ↑ ↓.',auto:'Steer manually at any time. Switch on gate collection in settings.',
  simulation:'Demo',lost:'Waiting for signal',stats:'Ride log',save:'Save CSV',avg:'Avg power',peak:'Peak power',elapsed:'Ride time',distance:'Distance',
  count:'Gates',best:'Best chain',boosts:'Surges',effort:'Energy',surge:'Surge',back:'Back',skip:'Skip',demo:'Simulator',
  demoDetail:'Pedal-free mode starts automatically.',resume:'Resume',note:'Use Chrome to pair a KICKR or power meter.',course:'Route',start:'Ride now',
  zero:'Pedal to start',hint:'View',more:'More',failed:'The world could not load. Check WebGL 2 support and your connection, then try again.',
  reload:'Reload',ride:'Ride',rest:'Pause',controller:'Trainer',noChange:'Input type stays fixed during a session for consistent records.',rideAgain:'New ride',soundOn:'Enable audio',soundOff:'Disable audio'
}
export const btn=(id,title,name='',css='round',label='')=>`<button type="button" class="${css}" data-action="${id}" title="${title}" aria-label="${title}">${name?icon(name):''}${label}</button>`
export function routeGallery(t,mode){
  const regions=atlasNames.map((_,i)=>11+i)
  const classics=[10,0,1,2,3,4,5,6,7,8,9]
  const tile=i=>`<button class="route-pick ${i===mode?'selected':''}" data-action="route${i}" aria-pressed="${i===mode}">
    <img alt="" src="${asset('cards/'+i+'.webp')}" draggable="false">
    <span class="tile-id">${i===mode?'✓ ':''}${i===10?'∞':String(i+1).padStart(2,'0')}</span>
    <span class="tile-text"><b>${t.modes[i]}</b><small>${t.info[i]}</small></span>
  </button>`
  return `<h3 class="catalog-title">${t.regions}</h3>
    <div class="route-grid regions">${regions.map(tile).join('')}</div>
    <div class="map-note">${t.atlasHelp} <a href="${asset('credits.html')}${t===ko?'#atlas-ko':'#atlas'}" rel="noopener" target="_blank">${t.credits} ↗</a></div>
    <h3 class="catalog-title">${t.originals}</h3>
    <div class="route-grid classics">${classics.map(tile).join('')}</div>
    <div class="map-note">© swisstopo · © OpenStreetMap contributors via Overture · NYC Open Data · PLATEAU · USGS · USDA · NPS · UGRC</div>`
}
export function menuHTML(t,mode,connected,top,place='',team=''){
  const korean=t===ko,course=t.modes[mode],section=korean?
    ['여정','해안','파도','하늘','정원','다운힐','다운힐','트레일','트레일','설원','투어','도시','도시','도시','자연','자연']:
    ['Voyage','Coast','Surf','Flight','Alpine','Descent','Descent','Trail','Trail','Powder','Tour','City','City','City','Nature','Nature']
  const number=String(mode+1).padStart(2,'0')
  const preview=mode>=11?t.shortPreview:t.preview
  const length=course.length
  return `<section id="home" class="departure">
    <header class="masthead">
      <div class="wordmark" aria-label="Pelagic">${logo}<span>PELAGIC</span></div>
      <div class="utilities">
        <button class="word" data-action="language" title="${t.switchLanguage}" aria-label="${t.switchLanguage}" lang="${korean?'en':'ko'}">${korean?'English':'한국어'}</button>
        <button class="word outfit" data-action="rider" title="${t.rider}" aria-label="${t.rider}">${icon('jersey')}<span>${t.rider}</span></button>
        <div class="utility-icons">${top}</div>
      </div>
    </header>
    <div class="launch">
      <div class="edition">
        <span>${section[mode]}</span><i></i>
        <button data-action="preview" title="${preview}" aria-label="${preview}">${icon('play')}${preview}</button>
      </div>
      <h1 class="${length>13?'long':length>8?'medium':length<=4?'short':''}">${course}</h1>
      ${place?'<button class="place" data-action="clearStart" title="'+t.clearStart+'">'+t.customStart+' · '+place+icon('close')+'</button>':
        '<p>'+t.info[mode]+'</p>'}
      <div class="depart-buttons">
        ${btn('go',connected?t.go:t.test,'play','primary',connected?t.go:t.test)}
        ${btn('device',connected?t.source:t.pair,'connect','ghost',connected?t.source:t.pair)}
      </div>
      <div class="lead-links">${team}</div>
    </div>
    <footer class="shelf">
      <div class="route-switcher">
        ${btn('prev',korean?'이전 코스':'Previous route','prev','tiny')}
        <button class="route-index" data-action="routes" aria-label="${t.select}">
          <b>${korean?t.select:'Routes'}</b><span>${number} / ${t.modes.length}</span>
          <span class="track" aria-hidden="true">${t.modes.map((_,i)=>`<i class="${i===mode?'on':''}"></i>`).join('')}</span>
        </button>
        ${btn('next',korean?'다음 코스':'Next route','next','tiny')}
      </div>
      <div class="help-links">
        <button data-action="help">${icon('help')}<span>${t.help}</span></button>
        ${mode>=11?'<a class="credit" target="_blank" rel="noopener" href="'+asset('credits.html')+(korean?'#atlas-ko':'#atlas')+'">'+places[atlasNames[mode-11]].credit+'</a>':''}
      </div>
    </footer>
  </section>`
}
export const hudHTML=(t,hardware,top,alpine=false,region=null)=>`
  <section id="hud">
    <div class="gauges">
      ${hardware?'':'<button class="coast" title="'+t.coastKey+' (0)" aria-label="'+t.coastKey+'" data-action="coast"></button>'}
      <div class="power"><strong id="watts">0</strong><b>W</b></div>
      <div class="meter"><i id="effort"></i></div>
      <div class="below"><span><b id="rpm">—</b> RPM</span><span><b id="speed">0.0</b> KM/H</span></div>
    </div>
    <div class="stage">
      <div class="course-label"><i></i><b id="leg"></b><i></i></div>
      <div class="values"><span><b id="km">0.00</b> KM</span><em></em><b id="watch">00:00</b></div>
    </div>
    <nav>${top}</nav>
    <div class="bottom-left">
      <div class="combo"><b id="combo"></b><span id="score">0</span> PTS</div>
      <button data-action="release" id="release" hidden></button>
      <div class="signal"><i></i><span id="source"></span></div>
    </div>
    ${alpine?`<div class="gradient"><span id="grade"></span><b id="alt"></b> m<div id="profile"></div><i id="status"></i></div>`:''}
    ${region?`<a class="in-ride-credit" href="${asset('credits.html')}${t===ko?'#atlas-ko':'#atlas'}" target="_blank" rel="noopener">${places[region].credit}</a>`:''}
    <div class="boost"><i id="charge"></i></div>
    <div id="moment"></div>
    <div class="phone">
      ${btn('left',t.keys[1],'prev','round hold')}${btn('right',t.keys[1],'next','round hold')}
    </div>
    <div id="hints"></div>
    <div class="pad">
      ${hardware?'':btn('down',t.keys[0],'minus','tiny hold')+btn('up',t.keys[0],'plus','tiny hold')}
      ${alpine?btn('brake',t.brake,'brake','round hold'):btn('jump',t.keys[2],'jump','round')}
    </div>
  </section>`
export const modal=(heading,t,body)=>`<div class="veil"><section class="panel" role="dialog" aria-modal="true" aria-label="${heading}">
  <div class="title"><h2>${heading}</h2>${btn('close',t.close,'close','tiny')}</div>${body}</section></div>`
