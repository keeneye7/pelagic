import './style.css'
import {Engine} from './engine.js'
import {Ride} from './ride.js'
import {Route,chapters,LENGTH,clamp,smooth,mix} from './route.js'
import {Trainer} from './trainer.js'
import {RideSound} from './audio.js'
import {ko,en,btn,modal,menuHTML,hudHTML,icon} from './ui.js'

const byId=id=>document.getElementById(id)
const canvas=byId('ride'),ui=byId('ui')
const style=document.createElement('div')
ui.after(style)
const opts={language:'ko',quality:4,pov:0,alpinePov:1,sound:true,
  reference:165,assist:true,companion:true,collect:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
try{
  const v=JSON.parse(localStorage.getItem('pelagic.settings.v1')||'{}')
  for(const key of Object.keys(opts))if(typeof v[key]===typeof opts[key])opts[key]=v[key]
}catch{}
opts.reference=clamp(Math.round(opts.reference),30,550)
opts.quality=clamp(Math.round(opts.quality),0,4)
opts.pov=clamp(Math.round(opts.pov),0,2)
const query=new URLSearchParams(location.search)
if(['ko','en'].includes(query.get('lang')))opts.language=query.get('lang')
let t=opts.language==='ko'?ko:en
const modes=['voyage','coast','surf','sky','trail','bernard','winter'],preview=[218,381,743,1290,1675,518,518]
let mode=Math.max(0,modes.indexOf(query.get('route')))
const g=new Engine(),aud=new RideSound()
let ride,hardware=false,stats,screen='loading',panel='',panelFrom='',uiTime=0,lastUi=-.2
let demo=156,previous=0,msgUntil=0,infoUntil=0,hidden=false,sourceError='',ready=false,poster=true
let scale=opts.quality===4?2:opts.quality,counter=0,frames=0,timeUnder=0,touchBoost=0
let lastMenu=-100,timeout=0,forcedPower=null
const pressed=new Set(),pointers=new Map()
const isStart=()=>screen==='home'
const clock=s=>[...(s>=3600?[Math.floor(s/3600)]:[]),Math.floor(s/60)%60,Math.floor(s)%60].map(n=>String(n).padStart(2,'0')).join(':')
const short=x=>x.toFixed(2)
const safeName=s=>String(s).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';')
const trainer=new Trainer(x=>{
  if(!ready)return
  if(hardware&&screen==='ride'){
    if(x.state==='lost'){pause('disconnected');return}
    if(x.control?.state==='failed'){
      hint(x.control.reason==='release'?t.unconfirmed:t.simFail,9)
      if(x.control.reason==='release'){pause('unconfirmed');return}
    }
  }
  if(panel==='device'||panel==='pause')show(panel)
  else if(isStart()&&!panel)homeControls()
})
function settings(){
  try{localStorage.setItem('pelagic.settings.v1',JSON.stringify(opts))}catch{}
}
function options(){
  g.reduced=opts.reduced;g.companion=opts.companion;g.effects.collect=opts.collect
  g.pov=ride.alpine?opts.alpinePov:opts.pov;ride.assist=opts.assist;ride.reference=opts.reference
  ride.collect=opts.collect;ride.companion=opts.companion
  aud.active=opts.sound
  if(!opts.sound)aud.stop()
  document.documentElement.lang=t===ko?'ko':'en'
  const next=opts.quality===4?scale:opts.quality
  if(g.level!==next){g.level=next;g.resize()}
}
function soundBtn(){return btn('sound',opts.sound?t.soundOff:t.soundOn,opts.sound?'sound':'mute')}
function routeForMode(){
  if(mode<5)return null
  const route=g.alps.route
  route.snow=mode===6
  return route
}
function menuRide(){
  const start=preview[mode]
  ride=new Ride({mode:modes[mode],reference:opts.reference,start,route:routeForMode()})
  ride.crank=1.21;ride.guide.s=start+17
  options()
  g.render(ride,0,true)
}
function homeControls(){
  ui.innerHTML=menuHTML(t,mode,trainer.connected,soundBtn()+btn('fullscreen',t.full,'full')+btn('options',t.settings,'tuning'))
}
function home(){
  screen='home';hardware=false;hidePanel();aud.stop();hidden=false;poster=true
  menuRide();homeControls()
}
function controls(){
  ui.innerHTML=hudHTML(t,hardware,
    btn('camera',t.view+' (C)','view')+(ride.alpine?btn('season',t.weather+' (V)',ride.route.snow?'sun':'snow'):'')+
    (mode===0||ride.alpine?btn('skip',t.next+' (N)','nextLeg'):'')+
    btn('sound',opts.sound?t.soundOff:t.soundOn,opts.sound?'sound':'mute')+btn('pause',t.pause+' (Esc)','pause'),ride.alpine)
  if(ride.alpine){
    let line=''
    for(let i=0;i<=156;i++){
      const h=ride.route.axis(i/156*ride.route.length,2)
      line+=i+','+((2500-h)*.031+2).toFixed(1)+' '
    }
    byId('profile').innerHTML='<svg viewBox="-2 -2 160 41" width="151" height="36"><polygon fill="#ffffff26" points="0,37 '+line+'156,37"/><polyline fill="none" stroke="#d9f3ff" stroke-width="1.6" points="'+line+'"/><circle id="station" cx="1" cy="2" r="3.2" fill="#fd7943" stroke="white" stroke-width="1.5"/></svg>'
  }
  byId('hud').classList.toggle('hidden',hidden)
  byId('hud').classList.toggle('minimal',!opts.collect||ride.alpine)
  byId('hints').style.opacity=0
  readings()
}
function resetInput(){
  pressed.clear();pointers.clear()
  clearInterval(timeout);timeout=0
}
function begin(){
  hardware=trainer.connected
  if(hardware&&!trainer.read().valid){show('device');return}
  if(trainer.state==='connecting'||trainer.state==='scanning'){show('device');return}
  resetInput()
  hidePanel();screen='ride';poster=false;hidden=false;uiTime=0;demo=156;sourceError=''
  ride=new Ride({mode:modes[mode],reference:opts.reference,start:mode>=5?0:preview[mode],assist:opts.assist,route:routeForMode()})
  ride.crank=1.21
  options();aud.unlock()
  controls()
  if(hardware)trainer.control?.start()
  hint(ride.alpine?t.advice:hardware?t.tips:t.reminder+'  ·  C '+t.hint+'  ·  Esc '+t.pause,7)
  previous=performance.now()
}
function hint(text,sec=3.8){
  const node=byId('hints')
  if(!node)return
  node.textContent=text;node.style.opacity='1';infoUntil=uiTime+sec
}
function notify(text,dur=1.5){
  if(!byId('moment'))return
  byId('moment').textContent=text
  msgUntil=uiTime+dur
}
function pause(reason=''){
  if(screen!=='ride')return
  aud.stop();screen='paused';sourceError=reason;resetInput()
  if(hardware)trainer.control?.stop()
  show('pause')
}
function resume(){
  if(hardware&&!trainer.read().valid){show('device');return}
  sourceError='';hidePanel();resetInput();aud.unlock()
  screen='ride';previous=performance.now();hidden=false;controls()
  if(hardware)trainer.control?.start()
}
function save(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([ride.csv()],{type:'text/csv;charset=utf-8'}))
  a.download=`pelagic-${hardware?'power':'demo'}-${new Date(ride.startedAt).toISOString().slice(0,19).replaceAll(':','-')}.csv`
  a.click();const url=a.href;setTimeout(()=>URL.revokeObjectURL(url),1500)
}
function finish(){
  if(trainer.control){trainer.control.enabled=false;trainer.control.stop()}
  stats=ride.stats;screen='summary';ui.replaceChildren()
  aud.stop();show('summary')
}
function readings(){
  const data=hardware?trainer.read():null
  const w=hardware?data.watts:demo
  byId('watts').textContent=hardware&&!data.valid?'—':Math.round(w)
  byId('speed').textContent=(ride.speed*3.6).toFixed(1)
  byId('rpm').textContent=hardware?(data.cadence===null?'—':Math.round(data.cadence)):Math.round(ride.rpm)
  byId('km').textContent=short(ride.distance/1000)
  byId('watch').textContent=clock(ride.time)
  byId('leg').textContent=ride.alpine?t.legs[ride.r.ch]:t.modes[ride.r.ch+1]
  if(ride.alpine){
    const r=ride.r
    byId('grade').textContent=(r.grade>0?'+':'')+r.grade.toFixed(1)+'%'
    byId('alt').textContent=Math.round(r.y+2000).toLocaleString()
    byId('station').setAttribute('cx',156*r.p/ride.route.length)
    byId('station').setAttribute('cy',(500-r.y)*.031+2)
    byId('status').textContent=pressed.has('brake')?t.brake:ride.braking?t.ease:ride.draft?t.slip:''
  }
  byId('effort').style.transform=`scaleX(${clamp(w/(opts.reference*1.6))})`
  byId('effort').style.background=w<opts.reference?'var(--mint)':w>1.34*opts.reference?'#fd6633':'#ffdd87'
  byId('source').textContent=hardware?data.valid?(trainer.device?.name||'BLE')+' · '+data.source:t.lost:t.demo+' · '+t.ql[g.level]
  byId('source').parentNode.classList.toggle('fault',hardware&&!data.valid)
  const relay=hardware?trainer.control:null,off=byId('release')
  off.hidden=!relay||relay.state==='off'
  if(!off.hidden){
    off.dataset.state=relay.state
    off.textContent=relay.state==='starting'?t.ftStart:relay.state==='stopping'?t.returning:
      relay.state==='failed'?(relay.reason==='release'?t.unconfirmed:t.simFail):
      'SIM '+relay.sent.grade.toFixed(2)+'%  ·  '+t.offNow+' (R)'
    off.disabled=!relay.engaged
  }
  byId('combo').textContent=ride.combo?'×'+Math.min(ride.combo,5):''
  byId('score').textContent=ride.points.toLocaleString()
  if(uiTime>infoUntil)byId('hints').style.opacity='0'
  byId('moment').style.opacity=uiTime<msgUntil?'1':'0'
  byId('charge').style.transform=`scaleX(${ride.boost?ride.boost/3.25:ride.energy})`
}
function topRow(label,desc,inner){
  return `<label class="row"><span>${label}${desc?'<small>'+desc+'</small>':''}</span>${inner}</label>`
}
function select(label,key,choices){
  return topRow(label,'',`<select data-option="${key}">${choices.map((v,i)=>`<option value="${i}" ${opts[key]===i?'selected':''}>${v}</option>`).join('')}</select>`)
}
function toggle(key,label){
  return topRow(label,'',`<input type="checkbox" data-option="${key}" ${opts[key]?'checked':''}>`)
}
const large=(id,text,ico='',css='secondary')=>btn(id,text,ico,css,text)
function tracker(){
  const val=trainer.read(),name=safeName(trainer.device?.name||t.device)
  const state=trainer.reason||trainer.state
  const msg=trainer.connected?(val.valid?t.ready:val.age>5200?t.stale:t.waiting):t[state]||''
  return `<strong>${name}</strong><div class="live">${val.valid?Math.round(val.watts):'—'} <small>W</small>
    ${val.cadence===null?'—':Math.round(val.cadence)} <small>RPM</small></div>
    <small class="${val.valid?'':'caution'}">${msg} ${val.valid?val.source:''}</small>`
}
function controlCard(){
  if(!trainer.connected)return ''
  const relay=trainer.control
  if(!relay)return '<p><small>'+t.readOnly+' · '+t.noSim+'</small></p>'
  const busy=relay.busy||relay.reason==='release'
  const error=relay.state==='failed'?(relay.reason==='release'?t.unconfirmed:t.simFail):''
  return '<div class="ftms">'+
    topRow(t.slope+' · FTMS',busy?t.returning:'',`<input type="checkbox" data-sim="active" ${relay.enabled?'checked':''} ${busy?'disabled':''}>`)+
    (error?'<p class="caution">'+error+'</p>':'')+
    (relay.enabled?topRow(t.strength,'',`<select data-sim="strength" ${busy?'disabled':''}>`+
      [10,20,30,50,75,100].map(x=>`<option value="${x}" ${Math.round(relay.strength*100)===x?'selected':''}>${x}%</option>`).join('')+'</select>')+
      '<div class="safety">'+t.safety+'<span>'+t.limits+'</span></div>':'')+'</div>'
}
function releaseControl(){
  if(!hardware||!trainer.control?.engaged)return
  trainer.control.enabled=false;trainer.control.stop();hint(t.released,3.2)
}
function hidePanel(){
  style.replaceChildren();panel='';panelFrom='';ui.inert=false
}
function closePanel(){
  if(panel==='summary'){home();return}
  if(panel==='pause'){if(!hardware||trainer.read().valid)resume();else show('device');return}
  if(screen==='paused'){show('pause');return}
  if(panelFrom==='options'&&panel==='help'){show('options');return}
  hidePanel()
  if(isStart())homeControls()
}
function show(next){
  if(next!==panel)panelFrom=panel
  panel=next;ui.inert=true
  let heading,html=''
  if(panel==='options'){
    heading=t.settings
    html=select(t.quality,'quality',t.ql)+
      select(t.camera,ride.alpine?'alpinePov':'pov',t.views)+
      topRow(t.ref+' (W)',t.refHint,`<input type="number" min="30" max="550" step="5" value="${opts.reference}" data-option="reference">`)+
      toggle('assist',t.assist)+toggle('companion',t.friend)+(ride.alpine?'':toggle('collect',t.rings))+
      toggle('reduced',t.screen)+toggle('sound',t.sound)+
      topRow(t.lang,'',`<select data-option="language"><option value="ko" ${t===ko?'selected':''}>한국어</option><option value="en" ${t===en?'selected':''}>English</option></select>`)+
      large('close',t.back,'right','primary')+large('help',t.help,'help','back')
  }else if(panel==='routes'){
    heading=t.select
    html=t.modes.map((name,i)=>`<button class="route-pick ${i===mode?'selected':''}" data-action="route${i}"><span class="season">${icon(['journey','coast','surf','sky','trail','alps','snow'][i])}</span><span>${name}<small>${t.info[i]}</small></span>${icon('next')}</button>`).join('')
  }else if(panel==='help'){
    heading=t.help
    html='<p>'+(ride.alpine?t.descent:t.tips)+'</p><p>'+(ride.alpine?t.descendHelp:t.auto)+'</p>'+
      t.keys.map((v,i)=>topRow(i===2&&ride.alpine?t.brake:v,'',`<kbd>${['↑ / ↓','← / →','Space','C','N','H','Esc'][i]}</kbd>`)).join('')+large('close',t.back,'right','primary')
  }else if(panel==='device'){
    heading=t.pair
    const busy=trainer.state==='scanning'||trainer.state==='connecting'
    html=`<div class="note" id="tracker">${tracker()}</div><p>${t.pairing}</p>`+controlCard()
    if(busy)html+=`<small>${t[trainer.state]}</small>`
    else if(trainer.bt){
      if(trainer.connected)html+=large(isStart()?'go':'resume',isStart()?t.go:t.play,'play','primary')
      if(trainer.device)html+=large('reconnect',t.again,'connect',trainer.connected?'secondary':'primary')
      html+=large('pair',trainer.device?t.scan:t.connect,'connect',trainer.device?'secondary':'primary')
      if(trainer.device)html+=large('disconnect',t.unpair,'','back')
    }else html+='<p>'+t.unsupported+'</p>'
    if(!trainer.connected&&!busy&&isStart())html+=large('demo',t.test,'play','secondary')
  }else if(panel==='pause'){
    heading=t.paused
    const blocked=hardware&&!trainer.read().valid
    if(hardware&&trainer.control?.reason==='release')html+='<p class="note">'+t.unconfirmed+'</p>'
    if(hardware&&trainer.control?.state==='stopping')html+='<small>'+t.returning+'</small>'
    if(blocked)html+=`<p class="note">${t[sourceError]||t.stale}</p>`
    html+=`<div class="record"><div><small>${t.distance}</small><b>${short(ride.distance/1000)}</b>km</div><div><small>${t.elapsed}</small><b>${clock(ride.time)}</b></div></div>`
    html+=blocked?large('device',t.again,'connect','primary'):large('resume',t.play,'play','primary')
    html+=`<div class="pausebar">${large('options',t.settings,'tuning')+large('help',t.help,'help')}</div>`+
      (hardware&&!blocked?large('device',t.source,'connect'):'')+
      large('fullscreen',t.full,'full')+large('finish',t.end,'','back')
  }else if(panel==='summary'){
    heading=t.stats
    const values=[[t.distance,short(stats.distance/1000),'km'],[t.elapsed,clock(stats.time),''],[t.avg,stats.avgPower,'W'],[t.peak,stats.maxPower,'W'],
      ...(ride.alpine?[[t.fastest,stats.topSpeed.toFixed(1),'km/h'],[t.drop,Math.round(stats.drop),'m'],[t.alt,Math.round(ride.r.y+2000),'m']]:
        [[t.count,stats.gates,''],[t.best,stats.best,''],[t.boosts,stats.bursts,'']]),[t.effort,stats.kj.toFixed(1),'kJ']]
    html=`<p>${t.modes[mode]} · ${hardware?'BLE':t.simulation} · ${ride.alpine?'© swisstopo':stats.points.toLocaleString()+' PTS'}</p>
      <div class="record">${values.map(([label,n,u])=>`<div><small>${label}</small><b>${n}</b>${u}</div>`).join('')}</div>`+
      large('save',t.save,'download')+large('home',t.home,'right','primary')
  }
  const oldScroll=style.querySelector('.panel')?.scrollTop||0
  style.innerHTML=modal(heading,t,html)
  const body=style.querySelector('.panel')
  body.scrollTop=oldScroll
  body.querySelector('button')?.focus({preventScroll:true})
}

async function setMode(i){
  if(screen!=='home')return
  mode=(i+modes.length)%modes.length
  hidePanel()
  if(mode>=5&&!g.alps){
    screen='loading';ui.innerHTML='<div class="loading">'+t.geo+'</div>'
    try{await g.mountains()}catch(e){failure(e);return}
    screen='home'
  }
  menuRide();homeControls()
}
function season(){
  if(!ride.alpine||screen!=='ride')return
  mode=mode===5?6:5
  ride.route.snow=mode===6
  controls();notify(t.modes[mode])
}
function adjust(n){if(!hardware)demo=clamp(demo+n,0,900)}
function changeView(){
  const key=ride.alpine?'alpinePov':'pov'
  opts[key]=(g.pov+1)%3;g.pov=opts[key];settings();hint(t.views[g.pov],1.2)
}
function skip(){
  if(mode!==0&&!ride.alpine)return
  ride.skip((ride.r.ch+1)%4)
}
function fullscreen(){
  const f=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
  f?.catch(()=>{})
}
function action(id){
  if(id.startsWith('route')&&id!=='routes'){setMode(Number(id.slice(5)));return}
  switch(id){
    case 'go':begin();break
    case 'demo':trainer.disconnect();begin();break
    case 'next':setMode(mode+1);break
    case 'prev':setMode(mode-1);break
    case 'device':case 'routes':case 'help':case 'options':show(id);break
    case 'pair':case 'reconnect':trainer.connect(id==='reconnect');break
    case 'disconnect':trainer.disconnect();break
    case 'release':releaseControl();break
    case 'pause':pause();break
    case 'resume':resume();break
    case 'finish':finish();break
    case 'save':save();break
    case 'home':home();break
    case 'close':closePanel();break
    case 'camera':changeView();break
    case 'skip':skip();break
    case 'jump':ride.jump();break
    case 'season':season();break
    case 'fullscreen':fullscreen();break
    case 'sound':
      opts.sound=!opts.sound;options();settings()
      if(screen==='ride'){aud.unlock();controls()}else homeControls()
      break
    case 'reload':location.reload();break
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]')
  if(button){
    const id=button.dataset.action
    if(!button.classList.contains('hold'))action(id)
    else if(!e.detail)adjust(id==='up'?15:id==='down'?-15:0)
    if(button.isConnected&&e.detail)button.blur()
  }else if(e.target.classList.contains('veil'))closePanel()
  else if(screen==='ride'&&hidden){hidden=false;byId('hud').classList.remove('hidden')}
})
style.addEventListener('change',e=>{
  const el=e.target,key=el.dataset.option
  if(el.dataset.sim&&trainer.control&&!trainer.control.busy){
    if(el.dataset.sim==='active')trainer.control.enabled=el.checked
    if(el.dataset.sim==='strength')trainer.control.strength=clamp(Number(el.value)*.01,.1,1)
    show('device');return
  }
  if(!key)return
  if(key==='language'){
    opts.language=el.value;t=opts.language==='ko'?ko:en
    show('options')
  }else if(key==='reference'){
    opts[key]=clamp(Math.round(el.valueAsNumber||165),30,550);el.value=opts[key]
  }else opts[key]=el.type==='checkbox'?el.checked:Number(el.value)
  settings();options()
  if(isStart())homeControls()
  else if(screen==='paused')controls()
  g.render(ride,0,isStart())
})
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.hold')
  if(!b||screen!=='ride')return
  e.preventDefault();b.setPointerCapture(e.pointerId)
  const key=b.dataset.action
  pointers.set(e.pointerId,key);pressed.add(key)
  if(['up','down'].includes(key)){
    const d=key==='up'?15:-15;adjust(d)
    clearInterval(timeout);timeout=setInterval(()=>adjust(d),145)
  }
})
function release(e){
  const key=pointers.get(e.pointerId)
  if(!key)return
  pressed.delete(key);pointers.delete(e.pointerId)
  if(key==='up'||key==='down')clearInterval(timeout)
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,release)
addEventListener('keydown',e=>{
  if(!ready||e.metaKey||e.altKey||e.ctrlKey)return
  const code=e.code
  if(code==='Escape'&&!e.repeat){e.preventDefault();if(panel)closePanel();else pause();return}
  if(panel){
    if(code==='Tab'){
      const items=style.querySelectorAll('button:not([disabled]),input,select')
      const a=items[0],b=items[items.length-1]
      if(document.activeElement===(e.shiftKey?a:b)){e.preventDefault();(e.shiftKey?b:a).focus()}
    }
    return
  }
  if(code==='KeyF'&&!e.repeat){fullscreen();return}
  if(isStart()){
    if(['ArrowLeft','ArrowRight'].includes(code)&&!e.repeat)setMode(mode+(code==='ArrowRight'?1:-1))
    if(code==='Enter'&&e.target.tagName!=='BUTTON')begin()
    return
  }
  if(screen!=='ride')return
  if((code==='Space'||code==='Enter')&&e.target.tagName==='BUTTON')return
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(code))e.preventDefault()
  if(code==='ArrowUp'||code==='KeyW')adjust(15)
  if(code==='ArrowDown'||code==='KeyS')adjust(-15)
  if(e.repeat)return
  if(code==='ArrowLeft'||code==='KeyA')pressed.add('left')
  if(code==='ArrowRight'||code==='KeyD')pressed.add('right')
  if(code==='Space'){if(ride.alpine)pressed.add('brake');else ride.jump()}
  if(code==='KeyV')season()
  if(code==='KeyR')releaseControl()
  if(code==='KeyC')changeView()
  if(code==='KeyN')skip()
  if(code==='KeyM')action('sound')
  if(code==='KeyP')pause()
  if(code==='KeyH'){hidden=!hidden;byId('hud').classList.toggle('hidden',hidden)}
})
addEventListener('keyup',e=>{
  if(e.code==='Space')pressed.delete('brake')
  if(e.code==='ArrowLeft'||e.code==='KeyA')pressed.delete('left')
  if(e.code==='ArrowRight'||e.code==='KeyD')pressed.delete('right')
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resetInput();pause()}
  else previous=performance.now()
})
addEventListener('blur',()=>{
  resetInput()
  if(hardware&&trainer.control?.busy)pause()
})
addEventListener('pagehide',()=>{pause();aud.stop();trainer.disconnect()})
addEventListener('resize',()=>{
  if(ready){g.resize();g.render(ride,0,isStart())}
})
function playing(dt){
  if(hardware&&!trainer.connected){pause('disconnected');return}
  const input=hardware?trainer.read():{watts:demo,cadence:null}
  if(input.lost||hardware&&!input.valid&&trainer.control?.engaged){pause('stale');return}
  if(hardware)trainer.control?.update(ride)
  uiTime+=dt
  ride.step(dt,{...input,brake:pressed.has('brake'),steer:Number(pressed.has('right'))-Number(pressed.has('left'))})
  for(const [event,n] of ride.events){
    if(event==='chapter')notify(ride.alpine?t.legs[n]:t.modes[n+1],2.1)
    if(event==='surge')notify(t.surge+'  /  SURGE',1.25)
    if(event==='gate'&&opts.collect&&n%5===0)notify('×'+n+'  CHAIN',1.22)
    aud.accent(event)
  }
  ride.events.length=0
  if(uiTime-lastUi>.067||lastUi>uiTime){
    readings();lastUi=uiTime
  }
  aud.update(ride)
  g.render(ride,dt)
  counter+=dt;frames++
  if(counter>2.5){
    if(opts.quality===4&&frames/counter<43&&scale>0){
      scale--;options()
    }
    counter=frames=0
  }
}
function frame(now){
  const dt=clamp((now-previous)*.001,0,.14)
  previous=now
  if(!document.hidden){
    if(screen==='ride')playing(dt)
    else if(isStart()&&!panel&&!opts.reduced&&now-lastMenu>47){
      g.render(ride,Math.min(.1,(now-lastMenu)*.001),true);lastMenu=now
    }
    if(panel==='device'&&now-timeUnder>250){
      byId('tracker').innerHTML=tracker()
      const go=style.querySelector('[data-action="go"],[data-action="resume"]')
      if(go)go.disabled=!trainer.read().valid
      timeUnder=now
    }
  }
  requestAnimationFrame(frame)
}
function failure(err){
  ready=false;screen='error';aud.stop();trainer.disconnect();hidePanel()
  console.error(err)
  if(import.meta.env.DEV)window.pelagicError=err.stack||String(err)
  ui.innerHTML=`<div class="loading"><b>PELAGIC</b><p>${t.failed}</p>${large('reload',t.reload)}</div>`
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();failure('WebGL context lost')})
async function start(){
  ui.innerHTML='<div class="loading">PELAGIC</div>'
  await g.load(canvas)
  let shaderError=''
  g.ren.debug.onShaderError=(gl,program,v,f)=>{
    shaderError=gl.getShaderInfoLog(f)||gl.getShaderInfoLog(v)||gl.getProgramInfoLog(program)
    console.error(shaderError)
  }
  if(mode>=5){ui.innerHTML='<div class="loading">'+t.geo+'</div>';await g.mountains()}
  ready=true;home()
  if(shaderError)throw Error(shaderError)
  if(import.meta.env.DEV){
    window.lab={g,get ride(){return ride},trainer,get screen(){return screen},get shaderError(){return shaderError},
      view:(s)=>{ride.seek(s);g.render(ride,0,!!window.menu);return g.ren.info.render}}
  }
  requestAnimationFrame(frame)
}
start().catch(failure)
