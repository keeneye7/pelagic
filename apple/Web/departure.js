import {asset} from '../../src/assets.js'
import {btn,icon,logo,ko} from '../../src/ui.js'
import {rainMode} from '../../src/weather.js'

// Store only a known world ID. Workout state, a Bluetooth connection and
// consent to control a trainer are never restored on the way to the menu.
const routeKey='pelagic.mini.route.v1'
export function savedMode(modes){
  try{
    const i=modes.indexOf(localStorage.getItem(routeKey))
    if(i>=0)return i
  }catch{}
}
export function rememberMode(mode){
  try{localStorage.setItem(routeKey,mode)}catch{}
}
export function preset(id,available){
  if(!Number.isInteger(id)||id<0||id>4+available)return null
  return {quality:id>4?3:id,metal:id>4?id-4:0}
}

function picker(key,title,values,active){
  return `<label class="mini-pick"><span aria-hidden="true">${title}</span><b aria-hidden="true">${values[active]}</b>${icon('caret')}
    <select aria-label="${title}" data-option="${key}">${values.map((v,i)=>
      `<option value="${i}"${i===active?' selected':''}>${v}</option>`).join('')}</select></label>`
}

export function padHome({t,mode,ride,paired,opts,pad,pov,top,team,place,korea}){
  const kr=t===ko,L=(local,en)=>kr?local:en
  const title=korea?.title??t.modes[mode]
  const label=korea?.label??L('코스','Route')+' '+String(mode+1).padStart(2,'0')
  const preview=mode>=11?t.shortPreview:t.preview
  const pair=paired?t.source:t.pair,go=paired?t.go:t.test
  const camera=korea?'koreaView':ride.alpine||ride.powder?'alpinePov':'pov'
  const alpine=ride.mountain&&!ride.route.atlas
  const skies=L(['기본','노을','안개','맑음','비'],['Auto','Dusk','Mist','Clear','Rain'])
  const weather=alpine?[skies[0],skies[rainMode]]:skies
  const profiles=pad.supported?pad.choices(kr).slice(1):[]
  const quality=opts.quality===3&&profiles.length&&pad.mode>0?4+pad.mode:opts.quality
  const heading=title.length>15?'wide':title.length>8?'mid':''
  const all=L('전체 보기','All routes')
  return `<section id="home" class="departure mini-home">
    <header class="masthead">
      <div class="wordmark" aria-label="Pelagic">${logo}<span>PELAGIC</span></div>
      <div class="utilities">
        ${btn('language',t.switchLanguage,'','word',L('English','한국어'))}
        ${btn(korea?'korea-people':'rider',t.rider,'jersey','word outfit','<span>'+t.rider+'</span>')}
        <div class="utility-icons">${top}${btn('help',t.help,'help')}</div>
        ${btn('options',t.settings,'tuning','word mini-settings','<span>'+t.settings+'</span>')}
      </div>
    </header>
    <div class="launch">
      <div class="edition"><span>${label}</span><i></i>
        ${korea?btn('korea-map',L('출발지 변경','Change start'),'journey','',L('출발지 변경','Change start')):
        btn('preview',preview,'play','',preview)}</div>
      <h1 class="${heading}">${title}</h1>
      ${place&&!korea?btn('clearStart',t.clearStart,'close','place',t.customStart+' · '+place):'<p>'+(korea?.subtitle??t.info[mode])+'</p>'}
      <div class="mini-picks">
        ${picker(camera,t.camera,korea?.cameras??t.views,pov)}
        ${picker(alpine?'rainOn':'weather',L('날씨','Weather'),weather,alpine?Number(ride.skyMode===rainMode):ride.skyMode)}
        ${picker('miniPreset',t.quality,[...t.ql,...profiles.map(s=>'FX · '+s)],quality)}
      </div>
      <div class="depart-buttons">
        ${btn('go',go,'play','primary',go)}
        ${btn('device',pair,'connect','ghost'+(paired?' paired':''),pair)}
        ${korea?btn('korea-people',L('인물 선택','Choose riders'),'portrait','mini-party',L('인물 선택','Choose riders')):team}
      </div>
      ${korea?korea.credits:mode>=11?'<a class="mini-credit" href="'+asset('credits.html')+(kr?'#atlas-ko':'#atlas')+'" target="_blank" rel="noopener">© OpenStreetMap · '+t.credits+' ↗</a>':''}
    </div>
    <footer class="mini-dock">
      <div class="mini-rail">
        <h2>${L('코스 선택','Choose a route')}</h2>
        ${btn('korea',L('한국 라이딩','Ride Korea'),'journey','mini-region',L('한국 라이딩','Ride Korea')+'<em>18</em>')}
        ${btn('cross',L('국토종주','Incheon–Busan'),'','mini-region mini-through',L('국토종주','Incheon–Busan'))}
        ${btn('routes',t.select,'library','mini-atlas','<span>'+all+'</span>')}
        ${btn('prev',L('이전 코스','Previous route'),'prev','mini-arrow')}
        ${btn('next',L('다음 코스','Next route'),'next','mini-arrow')}
      </div>
      <div class="mini-strip" role="group" aria-label="${t.select}">
        ${t.modes.map((name,i)=>`<button type="button" data-action="route${i}" aria-pressed="${!korea&&i===mode}" aria-label="${name}">
          <img alt="" src="${asset('cards/'+i+'.webp')}" draggable="false"><span>${name}</span>${icon('check')}</button>`).join('')}
      </div>
    </footer>
  </section>`
}

export function revealRoute(parent){
  const rail=parent.querySelector('.mini-strip')
  const current=rail?.querySelector('[aria-pressed="true"]')
  if(rail&&current)rail.scrollLeft=current.offsetLeft-(rail.clientWidth-current.offsetWidth)*.5
}
