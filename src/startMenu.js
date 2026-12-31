import './startMenu.css'
import './radio.css'
import {openRadio,fmName} from './radio.js'
import {ko,en,icon} from './ui.js'
import {asset} from './assets.js'
import {selection,detailLabels} from './graphics.js'
import {storedRider} from './fit.js'
import {starterByName} from './wardrobe.js'
import {entrance,entrySettings,routesByGroup,firstWorld,wantsMenu} from './launchState.js'

const ui=document.getElementById('ui')
const template=document.getElementById('game-start')
const url=new URL(location.href)
function importGame(){
  if(template?.isConnected)template.replaceWith(template.content)
  return import('./main.js')
}
if(wantsMenu(url))mount()
else importGame().catch(()=>{
  const message=document.getElementById('loadText')
  if(message)message.textContent=url.searchParams.get('lang')==='ko'?'게임을 불러올 수 없습니다. 새로고침해 주세요.':'Game unavailable. Refresh to try again.'
})

function read(key){
  try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function mount(){
  const palettes={aero:"Aero",arch:"Arch",summit:"Summit",gravel:"Gravel",hardtail:"Hardtail",linkage:"Linkage",coil:"Coil"}
  const root=document.createElement('section')
  root.id='ride-menu'
  document.body.append(root)
  const key='pelagic.settings.v1',routeKey='pelagic.home.route'
  const prefs=entrySettings(read(key),url.searchParams.get('lang'),matchMedia('(prefers-reduced-motion:reduce)').matches)
  // Probing support doesn't initialize an adapter or fetch any shaders.
  let gpu=selection({renderer:url.searchParams.get('renderer'),secure:isSecureContext,api:navigator.gpu})==='webgpu'
  const saved=read(routeKey)
  let selected=routesByGroup.all.includes(saved)?saved:2
  let group='all',ready=false,pending=false,connected=false,fit=storedRider()??starterByName('Yuna').fit
  let t,kr,tx,position=0,marker=null,notice=''
  const get=s=>root.querySelector(s)
  function persist(){
    try{
      const old=read(key)
      localStorage.setItem(key,JSON.stringify({...old,...prefs}))
      localStorage.setItem(routeKey,JSON.stringify(selected))
    }catch{}
  }
  function gear(){
    const mountain=fit.pavement==='mtbPaved',bike=mountain?fit.mtb:fit.bike
    const yuna=fit.model==='female'&&fit.face==='five',san=fit.model==='male'&&fit.face==='six'
    const name=yuna?tx('유나','Yuna'):san?tx('김산','San Kim'):tx('내 라이더','My rider')
    const head=yuna?'portrait-4':san?'portrait-5':fit.model==='female'?'portrait-0':'portrait-2'
    const gearRow=(id,title,value,media)=>`<button data-do="${id}">${media}<span><small>${title}</small><strong>${value}</strong></span>${icon('next')}</button>`
    return gearRow('rider',tx('캐릭터 설정','Character'),name+' · '+fit.height+' cm',yuna||san?`<img class="rm-face" src="${asset('rider/'+head+'.webp')}" alt="">`:`<i>${icon('portrait')}</i>`)+
      gearRow('bike',tx('자전거 설정','Bike'),(mountain?'MTB':tx('로드','Road'))+' · '+palettes[bike],`<img class="rm-bike" src="${asset('rider/frame-'+bike+'.webp')}" alt="">`)+
      gearRow('graphics',tx('그래픽 설정','Graphics'),t.ql[prefs.quality],`<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M9 21h6M12 18v3M5 14l4-5 4 4 2-2 4 4"/></svg></i>`)
  }
  function preferences(){
    const detail=gpu?`<label>${tx('WebGPU 정밀도','WebGPU detail')}<select name="detail">
      ${detailLabels(kr).map((n,i)=>`<option value="${i}" ${i===prefs.detail?'selected':''}>${n}</option>`).join('')}
    </select></label>`:''
    const checks=[['relight',tx('고급 간접광','Advanced lighting')],['reduced',t.screen],['sound',tx('게임 사운드','Game audio')]]
    return `<dialog aria-labelledby="rm-settings"><form method="dialog">
      <div><h2 id="rm-settings">${tx('그래픽 설정','Graphics')}</h2><button aria-label="${t.close}">${icon('close')}</button></div>
      <label>${t.quality}<select name="quality">${t.ql.map((n,i)=>`<option value="${i}" ${i===prefs.quality?'selected':''}>${n}</option>`).join('')}</select></label>
      ${detail}
      <p>${gpu?tx('자동은 프레임 여유에 맞춰 선명도를 조절합니다. 정밀 모드는 높음 이상에서 화면 크기에 따라 적용됩니다.','Auto keeps frames smooth. Fine depends on window size and needs High or Native quality.'):
      tx('WebGL 2로 실행합니다. 자동은 프레임에 맞춰 화질을 조절합니다.','Using WebGL 2. Auto adjusts quality to keep frames smooth.')}</p>
      ${checks.map(([k,label])=>`<label>${label}<input type="checkbox" name="${k}" ${prefs[k]?'checked':''}></label>`).join('')}
      <div><button type="button" data-do="options">${tx('모든 설정','All settings')}</button><button class="rm-cta">${tx('완료','Done')}</button></div>
    </form></dialog>`
  }
  function routeCards(){
    const strip=get('.rm-strip')
    strip.innerHTML=routesByGroup[group].map((i,n)=>`<button type="button" data-course="${i}" aria-pressed="${selected===i}">
      <img src="${asset('cards/'+i+'.webp')}" alt="" draggable="false" loading="${n<6?'eager':'lazy'}">
      <span>${t.modes[i]}</span>${icon('check')}</button>`).join('')
    strip.scrollLeft=position
  }
  function reflect(){
    const hero=get('.rm-view')
    const path=asset(selected===2?'cover.jpg':'cards/'+selected+'.webp')
    if(hero.getAttribute('src')!==path)hero.src=path
    get('h1').textContent=t.modes[selected]
    get('.rm-info').textContent=t.info[selected]
    if(marker?.mode===selected)get('.rm-info').textContent=tx('저장한 출발점','Saved start')+' · '+marker.title
    const tag=selected===10?tx('그랜드 투어','Grand tour'):selected===0?tx('자유 주행','Free ride'):
      selected>=11?tx('도시와 국립공원','Cities & parks'):selected>=5?tx('다운힐','Downhill'):tx('판타지 라이딩','Fantasy ride')
    get('.rm-type').textContent=tag
    for(const b of root.querySelectorAll('[data-course]'))b.setAttribute('aria-pressed',String(+b.dataset.course===selected))
  }
  function draw(){
    kr=prefs.language==='ko';t=kr?ko:en;tx=(a,b)=>kr?a:b
    document.documentElement.lang=prefs.language
    document.title='Pelagic · '+tx('라이딩 홈','Ride home')
    const tags=[tx('전체','All'),tx('도시','Cities'),tx('산과 계곡','Mountains'),tx('판타지','Fantasy')]
    const device=connected?tx('연결됨','Paired'):tx('기기 연결','Pair device')
    root.innerHTML=`<img class="rm-view" alt="" fetchpriority="high">
      <header><div class="rm-logo"><img src="${asset('logo.svg')}" alt="">PELAGIC</div>
        <nav><button data-do="korea">${tx('한국 라이딩','Ride Korea')}<em>18</em></button><button data-do="cross">${tx('국토종주','Incheon–Busan')}</button><button data-do="team">${tx('함께 달리기','Ride together')}</button></nav>
        <div class="rm-tools"><button data-do="device" aria-label="${device}" class="${connected?'rm-connected':''}">${icon('connect')}<span>${device}</span></button>
        <button data-do="fm" aria-label="${fmName(kr)}" title="${fmName(kr)}">FM</button>
        <button data-do="language" aria-label="${t.switchLanguage}">${kr?'EN':'한국어'}</button>
        <button data-do="options" aria-label="${t.settings}" title="${t.settings}">${icon('tuning')}</button></div></header>
      <div class="rm-main">
        <div class="rm-copy">
          <div class="rm-type"></div>
          ${notice}
          <div aria-live="polite"><h1></h1><p class="rm-info"></p></div>
          <div class="rm-actions"><button class="rm-cta" data-do="go">${tx('라이딩 시작','Start ride')}${icon('right')}</button>
            <button class="rm-film" data-do="preview">${icon('play')}${tx('3D 미리보기','3D preview')}</button></div>
        </div>
        <aside aria-label="${tx('라이딩 준비','Ride setup')}">${gear()}</aside>
      </div>
      <section class="rm-courses"><div class="rm-heading">
        <h2>${tx('코스 선택','Choose a route')}</h2>
        <div class="rm-tags">${Object.keys(routesByGroup).map((k,i)=>`<button data-group="${k}" aria-pressed="${k===group}">${tags[i]}</button>`).join('')}</div>
        <button class="rm-gallery" data-do="routes" aria-label="${t.select}">${icon('library')}<span>${tx('코스와 책갈피','Routes & bookmark')}</span></button>
        <div class="rm-more"><button data-do="back" aria-label="${t.prevCut}">${icon('prev')}</button><button data-do="forward" aria-label="${t.next}">${icon('next')}</button></div>
      </div><div class="rm-strip"></div></section>
      <div class="rm-status" role="status" hidden><span></span><progress></progress><button data-do="cancel">${tx('취소','Cancel')}</button></div>
      ${preferences()}`
    reflect();routeCards()
    const dialog=get('dialog')
    dialog.addEventListener('change',e=>{
      const input=e.target
      prefs[input.name]=input.type==='checkbox'?input.checked:+input.value
      persist();get('aside').innerHTML=gear()
    })
    dialog.addEventListener('close',()=>get('[data-do="graphics"]')?.focus({preventScroll:true}))
    get('.rm-strip').onscroll=e=>{position=e.target.scrollLeft}
    if(!position)get('[data-course="'+selected+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function choose(i){
    selected=i;reflect();persist()
    get('[data-course="'+i+'"]')?.scrollIntoView({behavior:prefs.reduced?'instant':'smooth',block:'nearest',inline:'nearest'})
  }
  function hide(){
    entrance.visible=false
    root.hidden=true;ui.inert=false
    pending=false
  }
  function refresh(state){
    if(state&&!pending){
      connected=state.connected;fit=state.fit
      gpu=state.gpu
      Object.assign(prefs,entrySettings(state.opts,state.opts.language,prefs.reduced))
      marker=state.marker
      notice=state.notice
    }
    if(pending||!root.hidden&&get('dialog')?.open)return
    root.hidden=false;ui.inert=true;entrance.visible=true
    draw()
  }
  function progress(){
    const bar=ui.querySelector('#boot progress')
    if(!bar||!pending)return
    const p=get('progress')
    if(bar.hasAttribute('value'))p.value=bar.value/bar.max
    else p.removeAttribute('value')
  }
  const observer=new MutationObserver(progress)
  observer.observe(ui,{subtree:true,attributes:true,attributeFilter:['value','max']})
  function failed(){
    observer.disconnect()
    if(document.getElementById('boot'))document.getElementById('boot').style.visibility='visible'
    hide()
  }
  async function run(intent){
    if(pending)return
    pending=true
    get('dialog').close()
    persist()
    get('.rm-status').hidden=false
    const trigger=get('[data-do="'+intent+'"]')
    const label=trigger.querySelector('small')?.textContent||trigger.getAttribute('aria-label')||trigger.textContent.trim()
    get('.rm-status span').textContent=tx('준비 중','Preparing')+' · '+label
    get('progress').removeAttribute('value')
    for(const el of root.querySelectorAll('button:not([data-do="cancel"])'))el.disabled=true
    entrance.intent=intent
    entrance.mode=firstWorld(intent,selected)
    if(!ready){
      try{await importGame()}catch{
        get('.rm-status span').textContent=tx('연결을 확인하고 다시 시도해 주세요.','Check your connection and try again.')
      }
    }else await entrance.run(intent,selected,prefs)
  }
  Object.assign(entrance,{hide,refresh,failed,
    select(i){
      if(pending)return
      selected=i;group='all';position=0;persist()
    },
    connect(fn){
      ready=true;entrance.run=fn;observer.disconnect()
      return fn(entrance.intent,selected,prefs)
    }})
  root.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b||b.disabled)return
    const {course,group:filter,do:action}=b.dataset
    if(pending){if(action==='cancel')location.reload();return}
    if(course!==undefined)return choose(+course)
    if(filter){
      group=filter;position=0
      for(const el of root.querySelectorAll('[data-group]'))el.setAttribute('aria-pressed',String(el===b))
      routeCards();choose(routesByGroup[group][0]);return
    }
    if(action==='back'||action==='forward'){
      const strip=get('.rm-strip')
      strip.scrollBy({left:strip.clientWidth*.8*(action==='back'?-1:1),behavior:prefs.reduced?'instant':'smooth'});return
    }
    if(action==='language'){
      prefs.language=kr?'en':'ko'
      if(url.searchParams.has('lang')){
        url.searchParams.set('lang',prefs.language)
        history.replaceState(history.state,'',url)
      }
      persist();draw();get('[data-do="language"]').focus();return
    }
    if(action==='fm'){
      openRadio(kr,prefs.sound,sound=>{prefs.sound=sound;persist();get('[name="sound"]').checked=sound})
      return
    }
    if(action==='graphics'){get('dialog').showModal();return}
    if(action)run(action)
  })
  window.addEventListener('keydown',e=>{
    if(!entrance.visible||get('dialog').open||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
    if(pending){if(e.key==='Escape')location.reload();return}
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      const list=routesByGroup[group]
      choose(list[(list.indexOf(selected)+list.length+(e.key==='ArrowLeft'?-1:1))%list.length])
      if(e.target.matches?.('[data-course]'))get('[data-course="'+selected+'"]').focus({preventScroll:true})
    }else if(e.key==='Enter'&&!e.repeat&&e.target===document.body){e.preventDefault();run('go')}
  })
  refresh()
}
