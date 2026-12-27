const d={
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
const logo=`<svg viewBox="0 0 64 44" width="52" height="38" fill="currentColor" aria-hidden="true"><path d="M0 33 25 5h10L10 33zm14 0L39 5h10L24 33zm14 0L53 5h10L46 24c-3.7 4.1-1.1 7.7 3 7.7H61L53 40H38c-5.4 0-9-2.1-10-7z"/></svg>`
export const ko={
  go:'라이딩 시작',test:'장비 없이 체험',pair:'트레이너 연결',source:'연결 기기',name:'끝없는 자전거 여행',
  intro:'해안에서 파도 속으로, 구름 너머까지.',
  play:'계속 달리기',end:'라이딩 종료',home:'처음으로',connect:'기기 연결',again:'다시 연결',scan:'다른 기기 찾기',
  unpair:'연결 해제',device:'KICKR · 블루투스 파워미터',settings:'라이딩 설정',paused:'잠시 쉬는 중',help:'조작 방법',
  select:'코스 선택',full:'전체 화면',sound:'소리',mute:'음소거',close:'닫기',next:'다음 풍경',pause:'일시정지',view:'시점 전환',
  quality:'화질',ql:['절전','표준','높음','최대 해상도','자동'],screen:'화면 효과 줄이기',assist:'자동 조향',friend:'동반 라이더',rings:'빛의 고리',
  camera:'시점',views:['추적','핸들','시네마틱'],lang:'언어',ref:'기준 파워',refHint:'가속과 도약에 필요한 게임 내 기준값',
  ready:'준비 완료',waiting:'페달을 돌려 신호를 확인하세요',scanning:'블루투스 기기를 선택하세요',connecting:'파워 센서를 확인하는 중',
  unsupported:'이 환경에서는 Web Bluetooth를 사용할 수 없습니다. Mac 또는 Windows의 Chrome에서 localhost나 HTTPS로 여세요.',
  disconnected:'블루투스가 끊겨 주행을 멈췄어요. 기기를 다시 연결해 주세요.',stale:'파워 신호가 멈췄어요. 페달을 돌리거나 다시 연결해 주세요.',
  cancel:'기기 선택을 취소했습니다.',permission:'Chrome과 운영체제의 블루투스 권한을 확인해 주세요.',
  profile:'이 기기에서 사이클링 파워 또는 FTMS 알림을 찾지 못했습니다.',
  connection:'연결하지 못했습니다. 다른 앱에서 트레이너 연결을 끊고 다시 시도해 주세요.',
  timeout:'연결 시간이 초과됐어요. 기기를 깨운 뒤 다시 시도해 주세요.',
  pairing:'KICKR를 깨우고 기기 목록에서 선택하세요. 파워와 케이던스만 읽으며 트레이너 저항은 변경하지 않습니다.',
  modes:['끝없는 여정','햇살 해안','청록빛 파도','구름 항로','하늘 정원'],
  info:['네 개의 풍경이 한 길로 이어집니다.','바닷가 마을을 지나는 해안 도로','파도에 올라타는 수상 자전거','구름 사이를 가르는 글라이더','하늘 위 들꽃이 핀 산길'],
  keys:['체험 파워 조절','좌우 조향','도약','시점 전환','다음 풍경','계기판 숨기기','일시정지'],
  tips:'페달을 밟으면 앞으로 나아갑니다. 빛의 고리를 통과해 에너지를 채우면 자동으로 도약하고 가속합니다.',
  reminder:'체험 모드에서는 ↑ ↓ 키로 파워를 조절하세요.',auto:'자동 조향이 고리를 따라갑니다. 언제든 좌우로 움직일 수 있어요.',
  simulation:'체험',lost:'신호 대기',stats:'여정 기록',save:'CSV 저장',avg:'평균 출력',peak:'최대 출력',elapsed:'주행 시간',distance:'주행 거리',
  count:'통과한 고리',best:'최고 연속',boosts:'자동 가속',effort:'페달 에너지',surge:'가속',back:'돌아가기',skip:'이동',demo:'시뮬레이터',
  demoDetail:'장비 없이 자동으로 출발합니다.',resume:'다시 달리기',note:'키커와 파워미터를 연결하려면 Chrome을 사용하세요.',course:'코스',start:'바로 달리기',
  zero:'페달을 돌려 출발하세요',hint:'시점',more:'더 보기',failed:'장면을 불러오지 못했습니다. WebGL 2와 로컬 서버를 확인한 후 새로고침해 주세요.',
  reload:'다시 불러오기',ride:'라이딩',rest:'일시정지',controller:'트레이너',noChange:'기록의 정확성을 위해 한 세션에서는 입력 종류를 유지합니다.',rideAgain:'새 라이딩',soundOn:'소리 켜기',soundOff:'소리 끄기'
}
export const en={
  go:'Start ride',test:'Try without a trainer',pair:'Connect trainer',source:'Input',name:'An endless cycling adventure',
  intro:'Ride the coast, carve the surf and soar through the clouds.',
  play:'Resume',end:'Finish ride',home:'Home',connect:'Connect',again:'Reconnect',scan:'Choose another device',
  unpair:'Disconnect',device:'KICKR · Bluetooth power meter',settings:'Ride settings',paused:'Paused',help:'How to ride',
  select:'Select a route',full:'Fullscreen',sound:'Sound',mute:'Mute',close:'Close',next:'Next landscape',pause:'Pause',view:'Change camera',
  quality:'Quality',ql:['Eco','Standard','High','Native','Auto'],screen:'Reduce visual effects',assist:'Auto steer',friend:'Pace partner',rings:'Light gates',
  camera:'Camera',views:['Chase','Handlebar','Cinematic'],lang:'Language',ref:'Reference power',refHint:'Sets the effort for acceleration and jumps',
  ready:'Ready',waiting:'Pedal to check the signal',scanning:'Choose a Bluetooth device',connecting:'Checking sensors',
  unsupported:'Web Bluetooth is unavailable here. Try Chrome on macOS or Windows over HTTPS or localhost.',
  disconnected:'Bluetooth disconnected. Your ride has paused. Reconnect to continue.',stale:'No new power readings. Try pedalling or reconnecting.',
  cancel:'Device selection cancelled.',permission:'Check your OS and Chrome Bluetooth permissions.',
  profile:'No Cycling Power or FTMS notifications on this device.',connection:'Connection failed. Disconnect other training apps and try again.',
  timeout:'Connection timed out. Wake the trainer and try again.',
  pairing:'Wake your KICKR and select it in the device list. Pelagic reads power and cadence only. It never changes resistance.',
  modes:['Endless voyage','Sunlit coast','Glass breaker','Sea of clouds','Hanging gardens'],
  info:['Four landscapes, one continuous journey.','Follow the sun through coastal villages.','Ride the curling wall of a wave.','Glide between scattered clouds.','Ride the alpine crest above the sea.'],
  keys:['Adjust demo power','Steer','Jump','Change camera','Next landscape','Hide gauges','Pause'],
  tips:'Pedal to go. Ride through the gates to charge a burst of speed and launch into the air.',
  reminder:'Adjust demo power with ↑ ↓.',auto:'Auto steer follows the gates. You can steer manually at any time.',
  simulation:'Demo',lost:'Waiting for signal',stats:'Ride log',save:'Save CSV',avg:'Avg power',peak:'Peak power',elapsed:'Ride time',distance:'Distance',
  count:'Gates',best:'Best chain',boosts:'Surges',effort:'Energy',surge:'Surge',back:'Back',skip:'Skip',demo:'Simulator',
  demoDetail:'Pedal-free mode starts automatically.',resume:'Resume',note:'Use Chrome to pair a KICKR or power meter.',course:'Route',start:'Ride now',
  zero:'Pedal to start',hint:'View',more:'More',failed:'The world could not load. Check WebGL 2 and your local server, then refresh.',
  reload:'Reload',ride:'Ride',rest:'Pause',controller:'Trainer',noChange:'Input type stays fixed during a session for consistent records.',rideAgain:'New ride',soundOn:'Enable audio',soundOff:'Disable audio'
}
export const btn=(id,title,name='',css='round',label='')=>`<button type="button" class="${css}" data-action="${id}" title="${title}" aria-label="${title}">${name?icon(name):''}${label}</button>`
export const menuHTML=(t,mode,connected,top)=>`
  <section id="home">
    <nav>${top}</nav>
    <div class="lead">
      <div class="kicker">${logo}<span>INFINITE CYCLING</span></div>
      <h1>PELAGIC</h1>
      <p>${t.intro}</p>
      <div class="actions">
        ${btn('go',connected?t.go:t.test,'play','primary',connected?t.go:t.test)}
        ${btn('device',connected?t.source:t.pair,'connect','ghost',(connected?'KICKR / BLE':t.pair))}
      </div>
    </div>
    <div class="routes">
      ${btn('prev',t.select,'prev','tiny')}
      <button class="course" data-action="routes" aria-label="${t.select}">
        <span class="season">${icon(['journey','coast','surf','sky','trail'][mode])}</span>
        <span><small>ROUTE &nbsp; 0${mode+1} / 05</small><b>${t.modes[mode]}</b></span>
      </button>
      ${btn('next',t.select,'next','tiny')}
    </div>
    <div class="dots">${Array.from({length:5},(_,i)=>`<i class="${i===mode?'current':''}"></i>`).join('')}</div>
    <button data-action="help" class="how">${icon('help')}${t.help}</button>
  </section>`
export const hudHTML=(t,hardware,top)=>`
  <section id="hud">
    <div class="gauges">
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
      <div class="signal"><i></i><span id="source"></span></div>
    </div>
    <div class="boost"><i id="charge"></i></div>
    <div id="moment"></div>
    <div class="phone">
      ${btn('left',t.keys[1],'prev','round hold')}${btn('right',t.keys[1],'next','round hold')}
    </div>
    <div id="hints"></div>
    <div class="pad">
      ${hardware?'':btn('down',t.keys[0],'minus','tiny hold')+btn('up',t.keys[0],'plus','tiny hold')}
      ${btn('jump',t.keys[2],'jump','round')}
    </div>
  </section>`
export const modal=(heading,t,body)=>`<div class="veil"><section class="panel" role="dialog" aria-modal="true" aria-label="${heading}">
  <div class="title"><h2>${heading}</h2>${btn('close',t.close,'close','tiny')}</div>${body}</section></div>`

