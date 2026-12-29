import {download} from './download.js'
import {places,atlasNames} from './atlas/route.js'
import {films,filmStart} from './atlas/films.js'
import {locationTitle} from './atlas/titles.js'
import './style.css'
import './group.css'
import {RoomClient} from './roomClient.js'
import {parseInvite,pilots,nativeOrigin} from './roomWire.js'
import {RoomRide} from './roomRide.js'
import {prepareField} from './nearbyRiders.js'
import {onlineSheet} from './roomMenu.js'
import {blocks} from './lesson.js'
import {refreshBoard,classHUD} from './lessonMenu.js'
import './lesson.css'
import {colours,palettes,palette,applyTheme} from './themes.js'
import {pairStart} from './atlas/sumidaRide.js'
import {TokyoPlayer,tokyoPack} from './tokyoPlayer.js'
import {nextPlace,metres} from './guide.js'
import './instrument.css'
import {plan,readPlan,savePlan,partners,equipment,replaceMember,Formation,teamKits} from './formation.js'
import {teamSheet,togetherButton,hudTeam,teamReadings,groupSummary,riderName} from './groupMenu.js'
import {catalog,starterByName} from './wardrobe.js'
import {cameraCount,frontView,followView,driveView} from './riderCamera.js'
import {readRider,storedRider,styling,choices} from './fit.js'
import {openStudio} from './studio.js'
import {DefaultLoadingManager as loading} from 'three'
import {asset} from './assets.js'
import {Engine} from './engine.js'
import {FrameBudget} from './quality.js'
import {Ride} from './ride.js'
import {stepForDisplay} from './displayPose.js'
import {Preview} from './preview.js'
import {titles,setupTake} from './takes.js'
import {modes,atMarker,bookmark,readPlace,writePlace} from './places.js'
import {GrandTour} from './tour.js'
import {Freeride,prepareFreeride} from './freeride.js'
import {Route,chapters,clamp} from './route.js'
import {Trainer} from './trainer.js'
import {RideSound} from './audio.js'
import {ko,en,btn,modal,menuHTML,hudHTML,icon,routeGallery} from './ui.js'

import {nativeRoomSocket} from '../apple/Web/roomSocket.js'
import {createUpscaler} from '../apple/Web/upscale.js'
const pad=import.meta.env.MODE==='ipad'&&globalThis.pelagicSurface?createUpscaler(globalThis.pelagicSurface):null

const byId=id=>document.getElementById(id)
const canvas=byId('ride'),ui=byId('ui')
const style=document.createElement('div')
ui.after(style)
const opts={language:'en',theme:'lagoon',guidance:true,tokyoRT:false,quality:4,relight:true,pov:0,alpinePov:1,sound:true,
  reference:165,assist:true,companion:true,collect:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
try{
  const v=JSON.parse(localStorage.getItem('pelagic.settings.v1')||'{}')
  for(const key of Object.keys(opts))if(typeof v[key]===typeof opts[key])opts[key]=v[key]
}catch{}
opts.reference=clamp(Math.round(opts.reference),30,550)
opts.quality=clamp(Math.round(opts.quality),0,4)
opts.alpinePov=clamp(Math.round(opts.alpinePov),0,cameraCount-1)
opts.pov=clamp(Math.round(opts.pov),0,cameraCount-1)
const query=new URLSearchParams(location.search)
// The public page never installs the research bundle. Do not let a
// stored preview preference or an old link trigger a renderer hand-off.
opts.tokyoRT=tokyoPack()&&query.get('renderer')==='threert'
opts.theme=applyTheme(query.has('theme')?palette(query.get('theme')):opts.theme)
// The optional offline character edition offers a draft until the first
// save. Later launches honor the saved rider and explicit preview links.
if(typeof __PELAGIC_RIDER__!=='undefined'&&__PELAGIC_RIDER__&&
    !query.has('demo')&&!query.has('studio')&&!storedRider()){
  query.set('rider',__PELAGIC_RIDER__)
  query.set('studio','portrait')
}
if(['ko','en'].includes(query.get('lang')))opts.language=query.get('lang')
let t=opts.language==='ko'?ko:en
const studioURL=()=>'https://keeneye7.github.io/'+(t===ko?'?lang=ko':'')
function localizePage(){
  document.documentElement.lang=t===ko?'ko':'en'
  document.title='Pelagic · '+t.name
  canvas.setAttribute('aria-label',t.name)
}
function switchLanguage(lang){
  opts.language=lang==='ko'?'ko':'en'
  t=opts.language==='ko'?ko:en
  if(query.has('lang')){
    query.set('lang',opts.language)
    const url=new URL(location.href)
    url.searchParams.set('lang',opts.language)
    try{history.replaceState(history.state,'',url)}catch{}
  }
  localizePage()
}
localizePage()
const preview=[146,406,765,17340,24638,518,518,81,476,7214,17340,...atlasNames.map(id=>places[id].entry)]
let mode=Math.max(0,modes.indexOf(query.get('route')||'tour'))
const g=new Engine(),aud=new RideSound()
if(!pad&&tokyoPack()&&!(typeof __PELAGIC_PACKED__!=='undefined'&&__PELAGIC_PACKED__))g.tokyo=new TokyoPlayer(canvas)
let ride,hardware=false,stats,screen='loading',panel='',panelFrom='',uiTime=0,lastUi=-.2
let studio=null
let team,teamDraft,personal=null,mate=null
const nativeRooms=!!(pad&&globalThis.webkit?.messageHandlers?.rooms)
const offlineFile=typeof __PELAGIC_PACKED__!=='undefined'&&__PELAGIC_PACKED__
const staticSite=!!document.querySelector('meta[name="pelagic-host"][content="static"]')
const client=new RoomClient(offlineFile||staticSite?'':location.href,roomChanged,nativeRooms?nativeRoomSocket:undefined)
let live=null,leadId='',roomBusy=false,roomRequest=0
const lobby={staticSite,teach:false,programme:'spin',native:nativeRooms,host:'',together:true,rider:'san',kit:'tide',code:'',loading:false,notice:''}
const inviteCode=parseInvite(location.href,client.origin)
if(location.hash.startsWith('#room=')){
  try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
}
// Pasting another invite for the same route can change only the fragment
// in an already open tab. Do not interrupt a ride or join on navigation.
window.addEventListener('hashchange',()=>{
  const code=parseInvite(location.href,client.origin)
  if(!code||!ready||!isStart()||studio||client.socket||client.data||panel&&panel!=='team')return
  try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
  lobby.code=code
  openTeam(true)
})
function showLesson(now=performance.now()){
  if(panel==='team'&&teamDraft.kind==='online')refreshBoard(style.querySelector('[data-lesson]'),client,t===ko,now)
  if(live)refreshBoard(byId('hud')?.querySelector('[data-lesson]'),client,t===ko,now)
}
function roomChanged(event){
  if(event==='lesson'){showLesson();return}
  if(event==='error')showLesson()
  if(event==='room'){
    lobby.rider=client.data.rider
    lobby.kit=client.data.kit
    lobby.code=client.data.code
    lobby.notice=''
    if(live){
      g.hero.configure(equipment(live.fit(lobby.rider),personal))
      live.clear()
      leadId=''
    }
  }
  if(event==='error'&&live){live.clear();ride.liveDraft=false;ride.paceGroup=null}
  if(panel==='team'&&teamDraft?.kind==='online'){
    const focus=style.contains(document.activeElement)?document.activeElement.dataset.action:null
    show('team')
    if(focus)style.querySelector('[data-action="'+focus+'"]')?.focus({preventScroll:true})
  }
  if(event==='error'&&screen==='ride')hint(t===ko?'방 연결 끊김 · 일시정지 후 다시 연결':'Room offline · Pause to reconnect',7)
}
function leaveRoom(){
  roomRequest++
  client.end()
  live=null;leadId='';roomBusy=false
  Object.assign(lobby,{loading:false,code:'',notice:''})
}
function openTeam(online=false){
  teamDraft={...team}
  if(ride?.alone)teamDraft.kind='solo'
  if(!live){
    lobby.rider=team.who==='yuna'||team.who==='self'&&g.hero.profile.model==='female'?'yuna':'san'
    lobby.kit=team.kit
    lobby.notice=''
  }
  if(live||online)teamDraft.kind='online'
  show('team')
}
function roomNotice(key){
  lobby.notice=key
  show('team')
}
function roomView(){
  if(!isStart()&&!live)return ''
  if(teamDraft.kind!=='online')return 'available'
  return onlineSheet(client,lobby,t===ko,t.modes,modes[mode],screen==='paused',trainer.connected)
}
function roomReadings(){
  const koUI=t===ko
  const current=live.primary
  const label=(en,kr)=>koUI?kr:en
  let message=''
  if(!client.connected)message=label('Offline','연결 끊김')
  else if(live.stalled)message=label('Syncing…','동기화 중…')
  else if(live.distant)message=label('Other leg','다른 구간')
  else if(!current&&client.peers.some(([id,s])=>id!==client.data.rider&&s==='paused'))
    message=label('Paused','일시정지 중')
  else if(!current&&client.peers.length>1)message=label('In lobby','대기실')
  else if(live.pace&&Math.abs(ride.paceForce)>.48)message=label('Group pace','페이스 맞춤')
  teamReadings(ride,koUI,current&&{...current,displayName:riderName(current.rider,koUI)},
    live.others,{message,count:client.connected?client.peers.length:null})
}
function onlinePose(pose,dt,publish=true){
  const now=performance.now()
  if(publish)client.publish(ride,now)
  const shown=live.project(pose,now)
  ride.liveDraft=live.draft
  ride.paceGroup=live.pace
  if(ride.paceForce&&live.pace)ride.teamStats.paced+=dt
  if(live.companion&&leadId!==live.companion){
    leadId=live.companion
    g.partner(live.fit(leadId))
  }
  if(ride.speed>.55&&live.primary&&!live.stalled&&Math.abs(live.primary.s-ride.s)<12){
    ride.teamStats.together+=dt
    if(ride.draft)ride.teamStats.drafting+=dt
  }
  return shown
}
function startRoomRide(session){
  personal=g.hero.profile
  live=session
  leadId=live.initialPartner
  g.partner(live.fit(leadId))
  // Frame choices are local appearance. Never add a private profile
  // field to an invite or a network sample.
  g.hero.configure(equipment(live.fit(client.data.rider),personal))
  ride.networkRide=true
  ride.teamStats={together:0,drafting:0,paced:0,social:client.data.together}
  ride.startView=client.peers.length>2?followView:frontView
  live.meet(ride)
}
function trainerReady(){
  return !['connecting','scanning'].includes(trainer.state)&&(!trainer.connected||trainer.read().valid)
}
async function roomStart(){
  if(!client.connected||roomBusy||!isStart())return
  if(!trainerReady()){roomNotice('trainer');return}
  const next=modes.indexOf(client.data.course)
  if(next<0)return
  const request=++roomRequest
  roomBusy=lobby.loading=true
  show('team')
  try{
    if(next!==mode)await prepareMode(next)
    if(request!==roomRequest||!isStart()||panel!=='team'||!client.connected)return
    const session=new RoomRide(client)
    const other=client.peers.map(([id])=>id).filter(id=>id!==client.data.rider)
    const mate=client.data.rider==='san'?'yuna':'san'
    session.initialPartner=other.includes(mate)?mate:other[0]??mate
    const field=other.filter(id=>id!==session.initialPartner).map(rider=>({rider,fit:session.fit(rider)}))
    const valid=()=>request===roomRequest&&isStart()&&panel==='team'&&client.connected
    await prepareField(g,field,valid)
    if(!valid())return
    if(!trainerReady()){lobby.notice='trainer';return}
    mode=next;place=null
    begin(false,session)
  }catch(error){
    if(isStart())lobby.notice='course'
    else failure(error)
  }finally{
    if(request===roomRequest){
      roomBusy=lobby.loading=false
      if(panel==='team')show('team')
    }
  }
}
async function liveAction(id){
  if(panel!=='team'||teamDraft.kind!=='online')return
  const [,key,value]=id.split('-')
  lobby.notice=''
  if(key==='leave'){
    leaveRoom()
    if(screen==='paused'){
      ride.alone=true
      delete ride.networkRide;delete ride.liveDraft;delete ride.paceGroup;delete ride.startView
      ride.draft=false;ride.resetGuide()
      releasePair();options();controls()
      g.render(ride,0,false);show('pause')
    }else openTeam(true)
    return
  }
  if(key==='copy'&&client.connected){
    const url=client.link
    try{
      await navigator.clipboard.writeText(url)
      if(panel==='team'&&client.link===url)roomNotice('copied')
    }catch{
      if(panel!=='team'||client.link!==url)return
      roomNotice('select')
      byId('room-share')?.select()
    }
    return
  }
  if(roomBusy||client.state==='connecting')return
  if(key==='retry'&&client.data&&!client.connected){
    client.reconnect()
    return
  }
  if(key==='meet'&&live&&client.connected&&screen==='paused'){
    if(!live.meet(ride)){roomNotice('position');return}
    ride.draft=false;ride.liveDraft=false;ride.paceGroup=null
    options();controls()
    g.render(onlinePose(ride,0,false),0,false)
    show('pause')
    return
  }
  if(key==='device'&&isStart()&&client.connected){show('device');return}
  if(key==='start'){await roomStart();return}
  if(client.data||!isStart())return
  if(lobby.native&&(key==='create'||key==='join')){
    const invitation=key==='join'?byId('room-code')?.value?.trim():''
    const address=invitation?.includes('://')?invitation:byId('room-host')?.value
    const destination=nativeOrigin(address,globalThis.pelagicSurface?.qa===true)
    if(!destination){roomNotice('host');return}
    client.origin=lobby.host=destination
  }
  if(key==='rider'&&pilots.includes(value))lobby.rider=value
  else if(key==='pace')lobby.together=value==='social'
  else if(key==='format')lobby.teach=value==='guide'
  else if(key==='plan'&&blocks.includes(value))lobby.programme=value
  else if(key==='kit'&&teamKits.includes(value))lobby.kit=value
  else if(key==='create'){
    const request={op:'create',course:modes[mode],rider:lobby.rider,kit:lobby.kit,together:lobby.together}
    if(lobby.teach){
      const field=byId('class-access')
      const access=(field?.value??'').trim()
      if(field)field.value=''
      Object.assign(request,{op:'teach',programme:lobby.programme,access})
    }
    client.connect(request)
    return
  }else if(key==='join'){
    const raw=byId('room-code')?.value
    const code=parseInvite(raw,client.origin)
    if(!code){roomNotice('invalid');return}
    client.connect({op:'join',code,rider:lobby.rider})
    return
  }else return
  client.error=''
  show('team')
  style.querySelector('[data-action="'+id+'"]')?.focus({preventScroll:true})
}
style.addEventListener('input',e=>{
  if(e.target.id==='room-host')lobby.host=e.target.value.slice(0,320)
  if(e.target.id==='room-code'){
    lobby.code=e.target.value.slice(0,512)
    if(lobby.native&&lobby.code.includes('://')){
      const host=nativeOrigin(lobby.code,globalThis.pelagicSurface?.qa===true)
      if(host)byId('room-host').value=lobby.host=host
    }
  }
})
window.addEventListener('pagehide',()=>{
  if(client.socket)client.end('offline')
})
const paired=()=>team?.kind==='pair'||team?.kind==='group'
function releasePair(){
  if(personal){
    g.hero.configure(personal)
    personal=null;mate=null
    g.partner(null)
  }
}
function connectPair(view=false){
  delete ride.alone
  if(!opts.companion||!paired()){
    if(ride.formation){
      ride.teamStats=ride.formation
      delete ride.formation;ride.resetGuide();ride.draft=false
      if(view&&!place)delete ride.startView
    }
    releasePair()
    return
  }
  personal??=g.hero.profile
  const {other,hero,partner}=partners(team,personal)
  mate=other
  g.hero.configure(hero)
  g.partner(partner)
  const previousTeam=ride.formation??ride.teamStats
  const f=ride.formation=new Formation(team)
  f.reset(ride)
  if(previousTeam){f.together=previousTeam.together;f.drafting=previousTeam.drafting}
  if(view&&!place)ride.startView=team.kind==='pair'?0:followView
}
function teamAction(id){
  if(id==='team-swap'){
    if(screen!=='ride'||panel||!ride.formation?.swap(ride))return
    team.order=ride.formation.config.order
    savePlan(team)
    const first=team.order==='lead'
    readings()
    hint(first?(t===ko?'내가 선두':'You lead'):(t===ko?'파트너가 선두':'Partner leads'),1.8)
    return
  }
  if(id==='team-view'){
    if(screen==='ride'){
      ride.startView=g.pov===frontView?(ride.formation?.config.kind==='pair'?0:followView):frontView
      g.pov=ride.startView
    }
    return
  }
  if(id==='team'){
    if(!isStart()&&panel!=='pause')return
    openTeam()
    return
  }
  if(panel!=='team'||client.data||client.state==='connecting')return
  const [,key,value]=id.split('-')
  if(teamDraft.kind==='online'&&key!=='kind')return
  if(key==='kind'&&value!=='online')client.end()
  if(key==='start'||key==='apply'){
    team=plan(teamDraft)
    opts.companion=team.kind!=='solo'
    savePlan(team);settings()
    if(screen==='paused'){
      connectPair(true);options();controls()
      g.render(ride,0,false)
      show('pause')
    }else{
      closePanel();options()
      if(key==='start')begin()
    }
    return
  }
  const slot=teamDraft.editSlot
  delete teamDraft.editSlot
  if(key==='shuffle'){
    teamDraft.seed=(teamDraft.seed+1)%100000
    teamDraft.picks=[]
  }else if(key==='slot'&&teamDraft.kind==='group')teamDraft.editSlot=Number(value)
  else if(key==='pick'||key==='cancel'){
    if(key==='pick')teamDraft=replaceMember(teamDraft,slot,Number(value))
    id='team-slot-'+slot
  }else if(['who','kind','size','kit','pace','order'].includes(key)){
    teamDraft[key]=key==='size'?Number(value):value
    if(key==='size'&&teamDraft.size===2)teamDraft.kind='pair'
    if(key==='kind'&&value==='group'&&teamDraft.size===2)teamDraft.size=6
  }else return
  show('team')
  const target=key==='slot'?style.querySelector('.club-roster [aria-pressed="true"]'):
    style.querySelector('[data-action="'+id+'"]')
  if(key==='slot')style.querySelector('.panel').scrollTop=0
  target?.focus({preventScroll:true})
  if(key==='cancel'||key==='pick')target?.scrollIntoView({block:'nearest'})
}
let longestTick=0
let lastPedal=156,demo=156,previous=0,msgUntil=0,infoUntil=0,hidden=false,sourceError='',ready=false,poster=true
const budget=new FrameBudget()
let silentTrial=false
let timeUnder=0,previewSession=null,place=filmStart(query),storageNote=''
let lastMenu=-100,timeout=0,forcedPower=null
const pressed=new Set(),pointers=new Map()
const isStart=()=>screen==='home'
if(pad)document.addEventListener('pelagic-export-error',()=>{
  const note=document.createElement('p')
  note.className='caution'
  note.role='alert'
  note.textContent=t===ko?'저장할 수 없습니다. 잠시 후 다시 시도해 주세요.':'Could not open the share sheet. Please try again.'
  const owner=style.querySelector('.panel,dialog[open]')||ui
  owner.prepend(note)
  setTimeout(()=>note.remove(),6000)
})
const clock=s=>[...(s>=3600?[Math.floor(s/3600)]:[]),Math.floor(s/60)%60,Math.floor(s)%60].map(n=>String(n).padStart(2,'0')).join(':')
const short=x=>x.toFixed(2)
const safeName=s=>String(s).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';')
const trainer=pad?.trainer(trainerChanged)??new Trainer(trainerChanged)
function trainerChanged(x){
  if(!ready)return
  if(hardware&&screen==='ride'){
    if(x.state==='lost'){pause('disconnected');return}
    if(x.control?.state==='failed'){
      hint(x.control.reason==='release'?t.unconfirmed:t.simFail,9)
      if(x.control.reason==='release'){pause('unconfirmed');return}
    }
  }
  if(panel==='device'||panel==='pause'||panel==='summary'||panel==='team')show(panel)
  else if(isStart()&&!panel)homeControls()
}
function settings(){
  try{localStorage.setItem('pelagic.settings.v1',JSON.stringify(opts))}catch{}
}
function options(){
  g.tokyo?.sync(opts.tokyoRT,personal??g.hero.profile)
  g.optics.relight=opts.relight
  g.reduced=opts.reduced;g.companion=!!ride.networkRide||!ride.alone&&opts.companion;g.effects.collect=opts.collect
  g.pov=ride.startView??(ride.alpine||ride.powder?opts.alpinePov:opts.pov);ride.assist=opts.assist;ride.reference=opts.reference
  ride.collect=opts.collect;ride.companion=!ride.networkRide&&g.companion
  aud.active=opts.sound&&!silentTrial
  if(!aud.active)aud.stop()
  const next=opts.quality===4?budget.level:opts.quality
  const scale=pad?.scale(opts.quality)??1
  const profile=pad?.profile(ride.route.atlas)
  if(g.level!==next||(g.pixelScale??1)!==scale||g.profile!==profile){
    g.profile=profile;g.level=next;g.pixelScale=scale;g.resize()
  }
}
function soundBtn(){return btn('sound',aud.active?t.soundOff:t.soundOn,aud.active?'sound':'mute')}
function routeForMode(i=mode){
  if(i>=11)return g.atlas.route
  if(i===10)return new Route('voyage')
  if(i<5)return null
  if(i===9){g.powder.route.storm=true;return g.powder.route}
  if(i>=7)return new Freeride(i===8)
  const route=g.alps.route
  route.snow=i===6
  return route
}
function menuRide(){
  const start=place?.s??preview[mode]
  ride=place&&mode===10?newRide():atMarker(new Ride({mode:modes[mode],reference:opts.reference,start,route:routeForMode()}),place)
  if(place)g.clock=place.clock
  ride.crank=1.21;ride.guide.s=start+17
  options()
  g.render(ride,0,true)
  g.preload(mode===10&&!place?new Route('voyage'):null,0)
}
function releaseWarning(){
  if(trainer.releaseIssue||trainer.control?.reason==='release')return '<p class="attention" role="alert">'+t.unconfirmed+'</p>'
  if(trainer.control?.state==='stopping')return '<p class="attention" role="status">'+t.returning+'</p>'
  return ''
}
function pointName(p){
  if(p.index!==undefined)return (films[p.mode]?.titles||titles)[p.index][Number(t!==ko)]
  return t.modes[modes.indexOf(p.mode)]+(p.mode==='tour'?'  ·  '+(p.leg+1)+'/7':'')
}
function homeControls(){
  ui.innerHTML=menuHTML(t,mode,trainer.connected,soundBtn()+btn('fullscreen',t.full,'full')+btn('options',t.settings,'tuning'),
    place?pointName(place):'',togetherButton(team,t===ko))+releaseWarning()
  if(modes[mode]==='tokyo'&&g.tokyo?.available){
    const label=opts.tokyoRT?'ThreeRT':'WebGL'
    const chip=btn('tokyo',t===ko?'도쿄 렌더러 선택':'Choose Tokyo renderer','','renderer-tag',label)
    ui.querySelector('.lead-links').insertAdjacentHTML('beforeend',chip)
  }
}
function home(staged=false){
  silentTrial=false
  releasePair()
  if(place&&place.mode!==modes[mode])place=null
  pad?.home()
  screen='home';hardware=false;hidePanel();aud.stop();hidden=false;poster=true
  if(!staged)menuRide()
  homeControls()
}
function controls(){
  ui.innerHTML=hudHTML(t,hardware,
    btn('camera',t.view+' (C)','view')+(ride.mountain&&!ride.route.atlas?btn('season',(ride.powder?t.skyChange:t.weather)+' (V)',(ride.powder?ride.route.storm:ride.route.snow)?'sun':'snow'):btn('season',t.lightMode+' (V)',ride.skyMode===1?'sky':'sun'))+
    (!ride.networkRide&&(mode===0||ride.tour||ride.mountain)?btn('skip',t.next+' (N)','nextLeg'):'')+
    btn('sound',aud.active?t.soundOff:t.soundOn,aud.active?'sound':'mute')+btn('pause',t.pause+' (Esc)','pause'),ride.mountain,ride.route.atlas?ride.route.mode:null)
  if(ride.mountain){
    let line=''
    let hi=ride.route.axis(0,2),lo=ride.route.axis(ride.route.length,2)
    if(ride.route.atlas){
      if(!ride.route.park)byId('alt').title=t.waterLevel
      lo=hi
      for(let s=0;s<=ride.route.length;s+=4){
        const h=ride.route.axis(s,2)
        hi=Math.max(hi,h);lo=Math.min(lo,h)
      }
      hi+=.36;lo-=.36
    }
    ride.profileY=h=>3+31*clamp((hi-h)/Math.max(hi-lo,1))
    for(let i=0;i<=156;i++){
      const h=ride.route.axis(i/156*ride.route.length,2)
      line+=i+','+ride.profileY(h).toFixed(1)+' '
    }
    byId('profile').innerHTML='<svg viewBox="-2 -2 160 41" width="151" height="36"><polygon fill="#ffffff26" points="0,37 '+line+'156,37"/><polyline fill="none" stroke="#d9f3ff" stroke-width="1.6" points="'+line+'"/><circle id="station" cx="1" cy="2" r="3.2" fill="#fd7943" stroke="white" stroke-width="1.5"/></svg>'
  }
  byId('hud').querySelector('.gauges').insertAdjacentHTML('beforeend',hudTeam(ride,t===ko))
  if(ride.route.atlas&&opts.guidance)byId('hud').querySelector('.stage').insertAdjacentHTML('beforeend','<div id="ahead-place"></div>')
  byId('hud').classList.toggle('hidden',hidden)
  byId('hud').classList.toggle('minimal',!opts.collect||ride.mountain)
  byId('hints').style.opacity=0
  if(live)byId('hud').insertAdjacentHTML('beforeend',classHUD())
  readings()
}
function resetInput(){
  pressed.clear();pointers.clear()
  clearInterval(timeout);timeout=0
}
function newRide(localPair=false){
  budget.reset();pad?.restart()
  const config={reference:opts.reference,assist:opts.assist}
  if(mode===10)return atMarker(new GrandTour({pass:g.alps.route,powder:g.powder.route},config),place)
  const name=modes[mode],start=mode===9?(query.get('start')==='summit'?0:7174):mode>=5?0:preview[mode]
  return atMarker(new Ride({...config,mode:name,
    start:pairStart(name,start,localPair&&!place,query.get('start')==='origin'),route:routeForMode()}),place)
}
function begin(trial=false,online=false){
  if(trial&&(trainer.connected||trainer.device))return
  hardware=trainer.connected
  if(hardware&&!trainer.read().valid){show('device');return}
  if(trainer.state==='connecting'||trainer.state==='scanning'){show('device');return}
  resetInput()
  hidePanel();screen='ride';poster=false;hidden=false;uiTime=0;demo=156;sourceError=''
  lastPedal=demo
  ride=newRide(!online&&(!trial||query.has('team'))&&opts.companion&&team.kind==='pair')
  if(place)g.clock=place.clock
  ride.crank=1.21
  silentTrial=trial
  if(online)startRoomRide(online)
  else if(!trial||query.has('team'))connectPair(true)
  if(!place&&query.get('view')==='drive')ride.startView=driveView
  else if(!place&&query.get('view')==='chase')ride.startView=0
  else if(trial)ride.startView=query.get('view')==='follow'?followView:frontView
  options()
  if(!trial)aud.unlock()
  // Commit the departure scene before the hardware clock and controller
  // start. Building the first coast tiles must never become riding time.
  if(trial||pad||online||ride.formation){
    pad?.mark('depart')
    g.render(online?onlinePose(ride,0,false):ride,0,false)
    pad?.mark('departed')
  }
  controls()
  pad?.riding(true,true,!hardware&&!online)
  if(hardware)trainer.control?.start()
  const pair=ride.formation?.config.kind==='pair'&&!ride.networkRide
  const touch=!!pad||matchMedia('(pointer: coarse)').matches
  const tips=ride.networkRide?t.roomKeys:
    touch?(pair?(t===ko?'이름을 눌러 시점 전환 · 화살표로 선두 교대':'Tap the name for views · Arrows swap the lead'):t.sceneTap):
    pair?(t===ko?'Q 선두 교대  ·  C 시점 전환  ·  Esc 일시정지':'Q  Swap lead   ·   C  Camera   ·   Esc  Pause'):
    ride.tour?t.tourHelp:ride.powder?t.snowHelp:ride.route.atlas?t.atlasKeys:ride.mountain?t.advice:
    hardware?t.tips:t.reminder+'  ·  C '+t.hint+'  ·  Esc '+t.pause
  const waiting=hardware&&!ride.launched&&!trainer.read().watts
  hint(waiting?t.zero:tips,waiting||!touch?7:4)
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
  pad?.riding(false)
  aud.stop();screen='paused';sourceError=reason;storageNote='';resetInput()
  if(hardware){
    // Blur or a manual pause can get here before the stale-feed frame.
    if(!trainer.read().valid)trainer.control?.disable()
    else trainer.control?.stop()
  }
  if(ride.networkRide){
    client.pause();ride.liveDraft=false;ride.paceGroup=null
  }
  show('pause')
}
function resume(){
  if(pad?.critical){show('pause');return}
  budget.restart();pad?.restart()
  if(hardware&&!trainer.read().valid){show('device');return}
  sourceError='';hidePanel();resetInput();aud.unlock()
  screen='ride';previous=performance.now();hidden=false;controls()
  pad?.riding(true)
  if(hardware)trainer.control?.start()
}
function save(){
  const filename=`pelagic-${hardware?'power':'demo'}-${new Date(ride.startedAt).toISOString().slice(0,19).replaceAll(':','-')}.csv`
  download(ride.csv(),'text/csv;charset=utf-8',filename)
}
function finish(){
  pad?.riding(false)
  trainer.control?.disable()
  if(ride.networkRide)leaveRoom()
  stats=ride.stats;screen='summary';ui.replaceChildren()
  aud.stop();show('summary')
}
function chapterTitle(index){
  if(ride.route?.atlas)return locationTitle(ride.route.mode,index,t===ko)
  const biome=ride.mountain?'':chapters[index]?.[t===ko?'ko':'en']
  if(ride.tour)return (ride.leg+1)+'/7  ·  '+(ride.powder?t.modes[9]:ride.extreme?t.modes[ride.route.snow?8:7]:ride.alpine?t.modes[ride.route.snow?6:5]:biome)
  if(ride.powder)return t.snowLegs[index%4]+'  ·  '+(1+Math.floor(index/4))+'/3'
  return ride.mountain?(ride.extreme?t.xtLegs:t.legs)[index]:biome
}
function readings(){
  if(ride.formation)teamReadings(ride,t===ko,mate)
  else if(ride.networkRide&&live){roomReadings();if(client.lesson)showLesson()}
  const data=hardware?trainer.read():null
  const w=hardware?data.watts:demo
  byId('watts').textContent=hardware&&!data.valid?'—':Math.round(w)
  byId('speed').textContent=(ride.speed*3.6).toFixed(1)
  byId('rpm').textContent=hardware?(data.cadence===null?'—':Math.round(data.cadence)):Math.round(ride.rpm)
  byId('km').textContent=short(ride.distance/1000)
  byId('watch').textContent=clock(ride.time)
  byId('leg').textContent=chapterTitle(ride.r.ch)
  const ahead=byId('ahead-place')
  if(ahead){
    const next=nextPlace(ride,t===ko)
    ahead.textContent=next?metres(next.distance)+'　→　'+next.name:''
  }
  if(ride.mountain){
    const r=ride.r
    byId('grade').textContent=(r.grade>0?'+':'')+r.grade.toFixed(1)+'%'
    byId('alt').textContent=Math.round(r.altitude??r.y+2000).toLocaleString()
    byId('station').setAttribute('cx',156*r.p/ride.route.length)
    byId('station').setAttribute('cy',ride.profileY(r.altitude??r.y+2000))
    byId('status').textContent=pressed.has('brake')?t.brake:ride.braking?t.ease:ride.draft?t.slip:''
  }
  byId('effort').style.transform=`scaleX(${clamp(w/(opts.reference*1.6))})`
  byId('effort').style.background=w<opts.reference?'var(--mint)':w>1.34*opts.reference?'#fd6633':'#ffdd87'
  byId('source').textContent=hardware?data.valid?(trainer.device?.name||'BLE')+' · '+data.source:t.lost:t.demo+' · '+t.ql[g.level]
  const renderer=g.tokyo?.label(t===ko)
  if(renderer)byId('source').textContent+=' · '+renderer
  byId('source').parentNode.classList.toggle('fault',hardware&&!data.valid)
  const relay=hardware?trainer.control:null,off=byId('release')
  off.hidden=!relay||relay.state==='off'
  if(!off.hidden){
    off.dataset.state=relay.state
    off.textContent=relay.state==='starting'?t.ftStart:relay.state==='stopping'?t.returning:
      relay.state==='failed'?(relay.reason==='release'?t.unconfirmed:t.simFail):
      'SIM '+relay.sent.grade.toFixed(2)+'%  ·  '+t.offNow+' (R)'
    off.disabled=!relay.busy
    if(relay.state==='stopping'&&relay.enabled)off.textContent+='  ·  '+t.offNow+' (R)'
  }
  byId('combo').textContent=ride.combo?'×'+Math.min(ride.combo,5):''
  byId('score').textContent=ride.points.toLocaleString()
  if(uiTime>infoUntil)byId('hints').style.opacity='0'
  byId('moment').style.opacity=uiTime<msgUntil?'1':'0'
  byId('charge').style.transform=`scaleX(${ride.boost?ride.boost/3.25:ride.energy})`
}
function themePicker(){
  return '<fieldset class="theme-picker"><legend>'+(t===ko?'색상 테마':'Colour theme')+'</legend>'+
    palettes.map(key=>{
      const item=colours[key]
      return `<button type="button" style="--swatch:${item.primary}" aria-pressed="${opts.theme===key}" data-action="theme-${key}"><i>${key===opts.theme?'✓':''}</i>${item.label[+(t===ko)]}</button>`
    }).join('')+'</fieldset>'
}
function topRow(label,desc,inner){
  return `<label class="row"><span>${label}${desc?'<small>'+desc+'</small>':''}</span>${inner}</label>`
}
function select(label,key,choices,value=opts[key],hint=''){
  return topRow(label,hint,`<select data-option="${key}">${choices.map((v,i)=>`<option value="${i}" ${value===i?'selected':''}>${v}</option>`).join('')}</select>`)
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
async function releaseControl(){
  const relay=trainer.control
  if(!hardware||!relay||!(relay.enabled||relay.busy))return
  hint(t.returning,5)
  await relay.disable()
  if(!hardware||relay!==trainer.control||screen!=='ride')return
  if(relay.state==='off')hint(t.released,3.2)
  else if(relay.reason==='release')hint(t.unconfirmed,9)
}
function editRider(preview=null){
  if(studio||!(isStart()||panel==='pause'))return
  pad?.reset()
  pad?.editor(g,true)
  if(personal)g.hero.configure(personal)
  const before=JSON.stringify(g.hero.profile)
  panel='rider';ui.inert=true
  studio=openStudio(style,g,t===ko,opts.reduced,()=>{
    // A studio link proposes a draft once. Reloading after Save or
    // Cancel should reopen the course with the user's own choices.
    if(query.has('studio')){
      const url=new URL(location.href)
      for(const key of ['studio','model','outfit','hair','helmet','rider','bike','mtb','pavement','paint','visor','snowWear','travel','expression']){
        url.searchParams.delete(key);query.delete(key)
      }
      try{history.replaceState(history.state,'',url)}catch{}
    }
    hidePanel()
    if(before!==JSON.stringify(g.hero.profile)){
      team.who='self'
      savePlan(team)
      if(personal)personal=g.hero.profile
    }
    if(personal)connectPair()
    options()
    g.render(ride,0,isStart())
    if(isStart())homeControls()
    else show('pause')
    document.querySelector('[data-action="rider"]')?.focus({preventScroll:true})
    previous=performance.now()
  },preview)
}
function hidePanel(){
  if(studio){studio.dispose();studio=null;pad?.editor(g,false)}
  style.replaceChildren();panel='';panelFrom='';ui.inert=false
}
function closePanel(){
  if(panel==='team'&&teamDraft.editSlot!==undefined){teamAction('team-cancel');return}
  if(panel==='team'&&isStart())leaveRoom()
  if(studio){studio.cancel();return}
  if(panel==='summary'){home();return}
  if(panel==='pause'){if(!hardware||trainer.read().valid)resume();else show('device');return}
  if(screen==='paused'){show('pause');return}
  if(panelFrom==='team'&&panel==='device'){show('team');return}
  if(panelFrom==='options'&&panel==='help'){show('options');return}
  hidePanel()
  if(isStart())homeControls()
}
function show(next){
  const same=next===panel
  if(!same)panelFrom=panel
  panel=next;ui.inert=true
  let heading,html=''
  if(panel==='team'){
    heading=t===ko?'함께 달리기':'Ride together'
    html=teamSheet(teamDraft,personal??g.hero.profile,t===ko,{
      course:t.modes[mode],paired:trainer.connected,paused:screen==='paused',online:roomView(),
      locked:!!client.data||client.state==='connecting'})
  }else if(panel==='options'){
    heading=t.settings
    html=themePicker()+
      (g.tokyo?.available&&modes[mode]==='tokyo'?topRow('ThreeRT  ·  WebGPU',
        t===ko?'스미다강 커플 주행에서 사용합니다.':'Available on the Sumida pair ride.',
        '<input type="checkbox" data-option="tokyoRT" '+(opts.tokyoRT?'checked':'')+'>'):'')+
      select(t.quality,'quality',t.ql)+
      (pad?.supported&&opts.quality===3?select('MetalFX','metal',pad.choices(t===ko),pad.mode,pad.mode>=3?pad.hint(t===ko):''):'')+
      (g.optics?.indirect?.capable?toggle('relight',t.relight):'')+
      select(t.camera,ride.alpine||ride.powder?'alpinePov':'pov',t.views,g.pov)+
      topRow(t.ref+' (W)',t.refHint,`<input type="number" min="30" max="550" step="5" value="${opts.reference}" data-option="reference">`)+
      toggle('assist',t.assist)+(ride.networkRide?'':toggle('companion',t.friend))+(ride.mountain?'':toggle('collect',t.rings))+
      (ride.route.atlas?toggle('guidance',t===ko?'다음 지점 안내':'Next landmark'):'')+
      toggle('reduced',t.screen)+toggle('sound',t.sound)+
      topRow(t.lang,'',`<select data-option="language"><option value="en" ${t===en?'selected':''}>English</option><option value="ko" ${t===ko?'selected':''}>한국어</option></select>`)+
      large('close',t.back,'right','primary')+large('help',t.help,'help','back')
  }else if(panel==='routes'){
    heading=screen==='paused'?t.changeCourse:t.select
    const p=isStart()?readPlace():null
    html=p?'<div class="stored">'+btn('restorePoint',t.restore,'pin','stored-start',t.restore+' · '+pointName(p))+btn('forgetPoint',t.forget,'trash','tiny')+'</div>':''
    if(storageNote==='failed')html+='<small>'+t.noStorage+'</small>'
    html+=routeGallery(t,mode)
  }else if(panel==='help'){
    heading=t.help
    html='<p>'+(ride.networkRide?t.roomHelp:mode===10?t.tourHelp:ride.route?.atlas?t.atlasHelp:ride.mountain?t.descent:t.tips)+'</p><p>'+(ride.networkRide?(ride.route.atlas?t.atlasHelp:ride.mountain?t.descendHelp:t.tips):ride.powder?t.snowHelp:ride.route.atlas?t.atlasRide:ride.mountain?t.descendHelp:t.auto)+'</p>'+
      '<p>'+t.sceneTap+(!hardware?' '+t.powerTap:'')+'</p>'+
      (team?.kind==='pair'&&!ride.networkRide?topRow(t===ko?'선두 교대':'Swap lead',
        t===ko?'파트너 이름 옆 화살표로 순서를 바꿔요.':'Tap the arrows beside your partner’s name.','<kbd>Q</kbd>'):'')+
      topRow(ride.powder?t.skyChange:ride.route.atlas?t.lightMode:ride.mountain?t.weather:t.lightMode,'','<kbd>V</kbd>')+
      t.keys.map((v,i)=>(i===0&&hardware)||(i===4&&(ride.networkRide||mode!==0&&mode!==10&&!ride.mountain))?'':topRow(i===2&&ride.mountain?t.brake:v,'',`<kbd>${['↑ / ↓','← / →','Space','C','N','H','Esc'][i]}</kbd>`)).join('')+(!hardware?topRow(t.coastKey,'','<kbd>0</kbd>'):'')+large('close',t.back,'right','primary')+`<div class="info-links"><a href="${asset('credits.html')}${t===ko?'#ko':''}" target="_blank" rel="noopener">${t.credits} ↗</a><a href="${studioURL()}" rel="noopener noreferrer" target="_blank">${t.notes} ↗</a><a href="https://github.com/keeneye7/pelagic" rel="noopener noreferrer" target="_blank">${t.readCode} ↗</a></div>`
  }else if(panel==='device'){
    heading=t.pair
    const inLobby=panelFrom==='team'&&isStart()&&!!client.data
    const backToLobby=()=>large('close',t===ko?'대기실로 돌아가기':'Return to lobby','right','primary')
    const busy=trainer.state==='scanning'||trainer.state==='connecting'
    html=(trainer.releaseIssue?releaseWarning():'')+`<div class="note" id="tracker">${tracker()}</div>`+
      (trainer.bt&&!trainer.connected?'<p>'+t.pairing+'</p>':'')+controlCard()
    if(busy)html+=`<small>${t[trainer.state]}</small>`
    else if(trainer.bt){
      if(trainer.connected)html+=inLobby?backToLobby():large(isStart()?'go':'resume',isStart()?t.go:t.play,'play','primary')
      if(trainer.device)html+=large('reconnect',t.again,'connect',trainer.connected?'secondary':'primary')
      html+=large('pair',trainer.device?t.scan:t.connect,'connect',trainer.device?'secondary':'primary')
      if(trainer.device)html+=large('disconnect',t.unpair,'','back')
    }else html+='<p>'+t.unsupported+'</p>'
    if(!trainer.connected&&!busy&&isStart())html+=inLobby?backToLobby():large('demo',t.test,'play','secondary')
  }else if(panel==='pause'){
    heading=t.paused
    const blocked=hardware&&!trainer.read().valid
    if(hardware)html+=releaseWarning()
    if(pad?.critical)html+='<p class="attention" role="alert">'+(t===ko?'기기가 식을 때까지 잠시 쉬어 주세요. 기록은 지금 저장할 수 있습니다.':'Ride paused while your device cools. You can finish and save your ride now.')+'</p>'+large('finish',t.end,'','secondary')
    if(blocked)html+=`<p class="note">${t[sourceError]||t.stale}</p>`
    html+=`<div class="record"><div><small>${t.distance}</small><b>${short(ride.distance/1000)}</b>km</div><div><small>${t.elapsed}</small><b>${clock(ride.time)}</b></div></div>`
    if(pad)html+=pad.report(t===ko)
    html+=blocked?large('device',t.again,'connect','primary'):large('resume',t.play,'play','primary')
    html+=`<div class="pausebar">${large('options',t.settings,'tuning')+large('help',t.help,'help')}</div>`+
      (hardware&&!blocked?large('device',t.source,'connect'):'')+
      large('team',t===ko?'함께 달리기':'Ride together','journey')+
      (ride.networkRide?'':large('rider',t.rider,'jersey')+large('routes',t.changeCourse,'journey'))+
      '<div class="pausebar">'+large('setPoint',readPlace()?t.replace:t.pin,'pin')+large('fullscreen',t.full,'full')+'</div>'+
      '<small class="store-hint" role="status">'+(storageNote==='failed'?t.noStorage:storageNote==='saved'?t.stored:t.pinInfo)+'</small>'+
      (pad?.critical?'':large('finish',t.end,'','back'))
  }else if(panel==='summary'){
    heading=t.stats
    const values=[[t.distance,short(stats.distance/1000),'km'],[t.elapsed,clock(stats.time),''],[t.avg,stats.avgPower,'W'],[t.peak,stats.maxPower,'W'],
      ...(ride.mountain||ride.tour?[[t.fastest,stats.topSpeed.toFixed(1),'km/h'],[t.drop,Math.round(stats.drop),'m'],ride.tour?[t.boosts,stats.bursts,'']:[ride.route.atlas&&!ride.route.park?t.waterLevel:t.alt,Math.round(ride.r.altitude??ride.r.y+2000),'m']]:
        [[t.count,stats.gates,''],[t.best,stats.best,''],[t.boosts,stats.bursts,'']]),[t.effort,stats.kj.toFixed(1),'kJ']]
    html=releaseWarning()+`<p>${ride.mixed?t.mixed:t.modes[mode]} · ${hardware?'BLE':t.simulation} · ${ride.route?.atlas?places[ride.route.mode].credit:ride.mountain||ride.tour?'© swisstopo':stats.points.toLocaleString()+' PTS'}</p>
      <div class="record">${values.map(([label,n,u])=>`<div><small>${label}</small><b>${n}</b>${u}</div>`).join('')}</div>`+
      groupSummary(ride,t===ko)+(pad?pad.report(t===ko):'')+large('save',t.save,'download')+large('home',t.home,'right','primary')
  }
  const keepFields=same&&panel==='team'&&!client.data&&client.state!=='connecting'
  const retained=keepFields?['room-code','class-access'].map(id=>byId(id)).filter(Boolean):[]
  const oldScroll=style.querySelector('.panel')?.scrollTop||0
  const focused=document.activeElement
  style.innerHTML=modal(heading,t,html)
  const body=style.querySelector('.panel')
  if(pad?.critical&&panel==='pause'){
    const resume=body.querySelector('[data-action="resume"]')
    if(resume)resume.disabled=true
  }
  if(panel==='routes')body.classList.add('atlas')
  if(panel==='team'){
    body.classList.add('team-sheet')
    if(same)body.style.animation='none'
  }
  if(panel==='team'&&client.lesson)showLesson()
  body.scrollTop=same&&panel!=='routes'?oldScroll:0
  let focus
  for(const prior of retained){
    const next=byId(prior.id)
    if(!next||next.disabled)continue
    next.value=prior.value
    if(prior===focused){
      focus=next
      if(prior.selectionStart!=null)next.setSelectionRange(prior.selectionStart,prior.selectionEnd)
    }
  }
  ;(focus??body.querySelector('button'))?.focus({preventScroll:true})
}

async function prepareMode(which=mode){
  if(which>=11)await g.atlasCourse(modes[which])
  else if(which===10){
    const [pass,powder]=await Promise.all([g.mountains(),g.snowField(),prepareFreeride()])
    if(pad)return
    // Build the four pipelines before pairing or starting resistance control.
    for(const route of [pass,powder,new Freeride(),new Route('voyage')]){
      const warm=new Ride({route,start:route.powder?7174:0})
      g.render(warm,0,true)
    }
  }else if(which===9)await g.snowField()
  else if(which>=7)await prepareFreeride()
  else if(which>=5)await g.mountains()
}
async function startPreview(){
  if(screen!=='home'||panel||trainer.control?.busy)return
  screen='loading'
  ui.innerHTML='<div class="loading">'+t.geo+'</div>'
  aud.unlock()
  try{
    if(mode<10)await prepareMode(10)
    if(!ready)return
    budget.reset()
    previewSession=new Preview({g,aud,t,ui,budget,auto:opts.quality===4,atlas:mode>=11?modes[mode]:null,
      course:name=>routeForMode(modes.indexOf(name)),
      done:selection=>{
        previewSession=null
        if(selection){place=selection;mode=modes.indexOf(selection.mode)}
        home()
      }})
    previous=performance.now()
    screen='preview'
  }catch(err){failure(err)}
}
async function setMode(i,startPoint=null){
  const continuing=screen==='paused'&&panel==='routes'
  if(screen!=='home'&&!continuing)return
  if(continuing&&ride.networkRide)return
  if(continuing&&i===mode){show('pause');return}
  place=startPoint
  storageNote=''
  mode=(i+modes.length)%modes.length
  hidePanel()
  if(mode>=7||mode>=5&&!g.alps){
    screen='loading';ui.innerHTML='<div class="loading">'+t.geo+'</div>'
    try{await prepareMode()}catch(e){failure(e);return}
    screen='home'
  }
  if(continuing){
    const prior=ride
    ride=newRide().continueFrom(prior)
    ride.alone=prior.alone
    ride.teamStats=prior.formation??prior.teamStats
    if(prior.formation)connectPair(true)
    screen='paused'
    options();controls()
    g.render(ride,0,false)
    show('pause')
  }else{menuRide();homeControls()}
}
function season(){
  if(screen!=='ride')return
  if(!ride.mountain||ride.route.atlas){
    ride.skyMode=((ride.skyMode||0)+1)%t.skyOptions.length
    controls()
    notify((ride.route.atlas?t.atlasLight:t.skyOptions)[ride.skyMode],2)
    return
  }
  if(ride.powder){
    ride.route.storm=!ride.route.storm
    controls();notify(ride.route.storm?t.blizzard:t.bluebird)
    return
  }
  if(ride.tour||ride.networkRide)ride.route.snow=!ride.route.snow
  else{mode=mode%2?mode+1:mode-1;ride.route.snow=mode%2===0}
  controls();notify(t.modes[(ride.extreme?7:5)+Number(ride.route.snow)])
}
function adjust(n){if(!hardware)demo=clamp(demo+n,0,900)}
function changeView(){
  delete ride.startView
  const key=ride.alpine||ride.powder?'alpinePov':'pov'
  opts[key]=(g.pov+1)%cameraCount;g.pov=opts[key];settings();hint(t.views[g.pov],1.2)
}
function skip(){
  if(ride.networkRide)return
  if(mode===0||ride.tour||ride.mountain)ride.skip()
}
function fullscreen(){
  const f=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
  f?.catch(()=>{})
}
function toggleHUD(){
  if(screen!=='ride'||panel)return
  hidden=!hidden
  byId('hud').classList.toggle('hidden',hidden)
}
function coast(){
  if(hardware||screen!=='ride'||panel)return
  if(demo){lastPedal=demo;demo=0}else demo=lastPedal||156
  readings()
}
function action(id){
  if(screen==='preview'&&id!=='fullscreen'){previewSession.action(id);return}
  if(id==='language'&&isStart()){
    switchLanguage(t===ko?'en':'ko');settings();homeControls()
    ui.querySelector('[data-action="language"]')?.focus({preventScroll:true});return
  }
  if(id==='tokyo'&&isStart()){show('options');return}
  if(id.startsWith('theme-')&&panel==='options'){
    opts.theme=applyTheme(id.slice(6));settings()
    show('options')
    style.querySelector('[data-action="theme-'+opts.theme+'"]')?.focus({preventScroll:true})
    return
  }
  if(id.startsWith('lesson-')){client.command(id.slice(7));return}
  if(id.startsWith('live-')){liveAction(id);return}
  if(id==='team'||id.startsWith('team-')){teamAction(id);return}
  if(id==='preview'){startPreview();return}
  if(id==='clearStart'){place=null;home();return}
  if(id==='setPoint'&&panel==='pause'){
    const p=bookmark(ride,modes[mode],g.pov,g.clock)
    storageNote=writePlace(p)?'saved':'failed'
    show('pause')
    return
  }
  if(id==='restorePoint'&&isStart()){
    const p=readPlace()
    if(p)setMode(modes.indexOf(p.mode),p)
    else show('routes')
    return
  }
  if(id==='forgetPoint'&&isStart()){
    storageNote=writePlace(null)?'':'failed'
    show('routes')
    return
  }
  if(id.startsWith('route')&&id!=='routes'){setMode(Number(id.slice(5)));return}
  switch(id){
    case 'rider':editRider();break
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
    case 'coast':coast();break
    case 'skip':skip();break
    case 'jump':ride.jump();break
    case 'season':season();break
    case 'fullscreen':fullscreen();break
    case 'sound':
      opts.sound=!aud.active;silentTrial=false;options();settings()
      if(screen==='ride'){aud.unlock();controls()}else homeControls()
      break
    case 'reload':location.reload();break
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]')
  if(button){
    const id=button.dataset.action
    if(pad&&!e.isTrusted&&(id==='pair'||id==='reconnect'))return
    if(!button.classList.contains('hold'))action(id)
    else if(!e.detail)adjust(id==='up'?15:id==='down'?-15:0)
    if(button.isConnected&&e.detail)button.blur()
  }else if(e.target.classList.contains('veil'))closePanel()
  else if(e.target===canvas&&!pointers.size){
    if(screen==='preview')previewSession.hide()
    else toggleHUD()
  }
})
style.addEventListener('change',e=>{
  const el=e.target,key=el.dataset.option
  if(el.dataset.sim&&trainer.control&&!trainer.control.busy){
    if(pad&&!e.isTrusted)return
    if(el.dataset.sim==='active')trainer.control.enabled=el.checked
    if(el.dataset.sim==='strength')trainer.control.strength=clamp(Number(el.value)*.01,.1,1)
    show('device');return
  }
  if(!key)return
  if(key==='metal'&&pad){
    pad.setMode(Number(el.value))
  }else if(key==='language'){
    switchLanguage(el.value)
    show('options')
  }else if(key==='reference'){
    opts[key]=clamp(Math.round(el.valueAsNumber||165),30,550);el.value=opts[key]
  }else opts[key]=el.type==='checkbox'?el.checked:Number(el.value)
  if(key==='companion'){
    team.kind=opts.companion?'pair':'solo'
    savePlan(team)
    if(screen==='paused')connectPair(false)
  }
  if(key==='quality')budget.reset()
  if(key==='pov'||key==='alpinePov'){
    delete ride.startView
    if(place)place.pov=opts[key]
  }
  settings();options()
  if(pad&&(key==='quality'||key==='metal'))show('options')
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
  if(!ready||e.defaultPrevented||e.isComposing||e.metaKey||e.altKey||e.ctrlKey)return
  const code=e.code
  // Holding Enter to select a preview must not start a new ride or
  // request trainer control when the home screen replaces the preview.
  if((code==='Enter'||code==='NumpadEnter')&&e.repeat){e.preventDefault();return}
  if(screen==='preview'){
    if(code==='KeyF'&&!e.repeat)fullscreen()
    else previewSession.key(e)
    return
  }
  if(studio&&style.querySelector('dialog[open]'))return
  if(code==='KeyR'&&hardware&&!e.repeat&&!e.target?.matches?.('input,textarea,select')){releaseControl();return}
  if(code==='Escape'&&!e.repeat){e.preventDefault();if(panel)closePanel();else pause();return}
  if(panel){
    if((code==='Enter'||code==='NumpadEnter')&&e.target.id==='room-host'){
      e.preventDefault();e.target.blur();return
    }
    if((code==='Enter'||code==='NumpadEnter')&&e.target.id==='room-code'){
      e.preventDefault();liveAction('live-join');return
    }
    if(code==='Tab'){
      const items=[...style.querySelectorAll('button:not([disabled]),input,select,a[href]')].filter(el=>el.getClientRects().length)
      const a=items[0],b=items[items.length-1]
      if(document.activeElement===(e.shiftKey?a:b)){e.preventDefault();(e.shiftKey?b:a).focus()}
    }
    return
  }
  if(code==='KeyF'&&!e.repeat){fullscreen();return}
  if(isStart()){
    if(['ArrowLeft','ArrowRight'].includes(code)&&!e.repeat)setMode(mode+(code==='ArrowRight'?1:-1))
    if(code==='Enter'&&[window,document,document.body,g.canvas].includes(e.target))begin()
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
  if(code==='Space'){if(ride.mountain)pressed.add('brake');else ride.jump()}
  if(code==='Digit0'||code==='Numpad0')coast()
  if(code==='KeyV')season()
  if(code==='KeyC')changeView()
  if(code==='KeyN')skip()
  if(code==='KeyM')action('sound')
  if(code==='KeyP')pause()
  if(code==='KeyQ')teamAction('team-swap')
  if(code==='KeyH')toggleHUD()
})
addEventListener('keyup',e=>{
  if(e.code==='Space')pressed.delete('brake')
  if(e.code==='ArrowLeft'||e.code==='KeyA')pressed.delete('left')
  if(e.code==='ArrowRight'||e.code==='KeyD')pressed.delete('right')
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resetInput();pause();previewSession?.pause(true)}
  else previous=performance.now()
})
addEventListener('blur',()=>{
  resetInput()
  if(hardware&&trainer.control?.busy)pause()
})
addEventListener('pagehide',()=>{pause();aud.stop();trainer.disconnect()})
addEventListener('resize',()=>{
  if(studio){studio.room.size();return}
  if(ready&&!(import.meta.env.DEV&&window.lab?.fixed)){budget.reset();g.resize();g.render(previewSession?.ride??ride,0,isStart())}
})
function playing(dt){
  if(hardware&&!trainer.connected){pause('disconnected');return}
  const input=hardware?trainer.read():{watts:demo,cadence:null}
  if(hardware&&!input.valid){pause('stale');return}
  if(hardware)trainer.control?.update(ride)
  uiTime+=dt
  let pose=stepForDisplay(ride,dt,{...input,brake:pressed.has('brake'),steer:Number(pressed.has('right'))-Number(pressed.has('left'))})
  if(ride.networkRide)pose=onlinePose(pose,dt)
  for(const [event,n] of ride.events){
    if(event==='world'){budget.reset();options();controls();notify(chapterTitle(ride.r.ch),2.5)}
    if(event==='chapter')notify(chapterTitle(n),2.1)
    if(event==='surge')notify(t.surge,1.25)
    if(event==='gate'&&opts.collect&&n%5===0)notify('×'+n+(t===ko?'  연속':'  CHAIN'),1.22)
    aud.accent(event)
  }
  ride.events.length=0
  if(uiTime-lastUi>.067||lastUi>uiTime){
    readings();lastUi=uiTime
  }
  aud.update(ride,g.clock+dt)
  // Keep a texture upload in the same command stream as its next frame.
  if(ride.tour&&ride.inbound===ride.current)g.staging.step(dt)
  g.render(pose,dt)
  g.prepareLeg(ride)
  if((opts.quality===4&&budget.sample(dt))||pad?.sample(dt))options()
}
// Keep the WebKit display loop asleep on static iPad pages. Input wakes
// it immediately. Pairing and freshness checks continue independently.
let idleTimer=0
function wakeFrame(){
  if(idleTimer){
    clearTimeout(idleTimer)
    idleTimer=0
    requestAnimationFrame(frame)
  }
}
if(pad)for(const event of ['pointerdown','click','keydown','focus','visibilitychange'])
  addEventListener(event,wakeFrame,true)
function nextFrame(now){
  if(pad){
    let delay=0
    if(pad.critical)delay=240
    else if(!studio&&screen!=='ride'&&screen!=='preview'){
      if(isStart()&&g.staging.pending?.length)delay=8
      else if(panel==='device'||hardware&&panel==='pause')delay=90
      else if(isStart()&&!panel&&!opts.reduced)delay=Math.min(400,pad.menuInterval(now)-(now-lastMenu)-11)
      else delay=400
    }
    if(delay>0){idleTimer=setTimeout(wakeFrame,delay);return}
  }
  requestAnimationFrame(frame)
}
function frame(now){
  if(!ready)return
  if(pad?.defer(now-previous,screen,panel)){nextFrame(now);return}
  if(pad?.busy()&&!studio&&(screen==='home'||now-previous<250)){requestAnimationFrame(frame);return}
  try{draw(now)}catch(err){failure(err)}
}
function draw(now){
  const dt=Math.max(0,(now-previous)*.001)
  previous=now
  if(!document.hidden&&!(import.meta.env.DEV&&window.lab?.fixed)){
    if(panel==='team'&&client.lesson&&now-timeUnder>220){showLesson(now);timeUnder=now}
    if(panel==='rider'){if(!studio.room.suspended)studio.room.frame(dt)}
    else if(screen==='preview')previewSession.tick(dt)
    else if(screen==='ride'){
      if(pad?.diagnose&&dt>longestTick)longestTick=dt
      const step=pad?pad.rideDelta(dt,ride.time):g.tokyo?.rideDelta(dt,!hardware&&!ride.networkRide)??dt
      if(step>1)pause('stale')
      else playing(step)
    }
    else if(isStart()&&!panel&&!opts.reduced&&now-lastMenu>(pad?.menuInterval(now)??47)){
      g.render(ride,Math.min(pad?.menuDelta??.1,(now-lastMenu)*.001),true);lastMenu=now
      if(!pad)g.staging.step(.05)
    }
    // The low-rate menu animation and Bluetooth sheet must not delay a
    // tile hand-off. Build at most one piece per tick while the UI is idle.
    if(pad&&isStart()&&!studio)g.staging.step(dt)
    if(panel==='device'&&now-timeUnder>250){
      byId('tracker').innerHTML=tracker()
      const go=style.querySelector('[data-action="go"],[data-action="resume"]')
      if(go)go.disabled=!trainer.read().valid
      timeUnder=now
    }else if(hardware&&panel==='pause'&&now-timeUnder>250){
      // Power can return on an existing connection without a new GATT
      // event. Offer Resume, but never restart a paused ride on its own.
      const canResume=!!style.querySelector('[data-action="resume"]')
      if(canResume!==trainer.read().valid)show('pause')
      timeUnder=now
    }
  }
  nextFrame(now)
}
function failure(err){
  pad?.riding(false)
  ready=false;screen='error';aud.stop();trainer.disconnect();hidePanel()
  console.error(err)
  if(import.meta.env.MODE==='ipad'&&globalThis.pelagicSurface?.qa)
    webkit.messageHandlers.probe.postMessage({fatal:String(err)+' '+String(err.stack).slice(0,320)})
  if(import.meta.env.DEV)window.pelagicError=err.stack||String(err)
  if(byId('boot')){
    byId('boot').querySelector('progress')?.remove()
    byId('loadText').textContent=t.failed
    byId('assetCount').textContent=''
    loading.onProgress=undefined
    byId('boot').insertAdjacentHTML('beforeend',large('reload',t.reload))
    return
  }
  ui.innerHTML=`<div class="loading"><b>PELAGIC</b><p>${t.failed}</p>${ride?.time?large('save',t.save,'download'):''}${large('reload',t.reload)}</div>`
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();failure('WebGL context lost')})
async function start(){
  byId('loadText').textContent=t.preparing
  const bar=byId('boot').querySelector('progress')
  const count=byId('assetCount')
  const note=byId('readWhileLoading')
  note.textContent=t.notes+' ↗'
  note.href=studioURL()
  bar.setAttribute('aria-label',t.preparing)
  // Each phase schedules all its resources together. Count completed
  // files including binary data. The final step prepares GPU pipelines.
  let startCount=0,done=0
  loading.onProgress=(_url,n,total)=>{
    done=n
    bar.max=Math.max(1,total-startCount)
    bar.value=Math.max(0,n-startCount)
    count.textContent=bar.value+' / '+bar.max
  }
  pad?.mark('imported')
  await g.load(canvas,pad?.createContext(canvas))
  g.compactRiders=!!pad||matchMedia('(pointer: coarse)').matches
  if(pad){
    pad.mark('base')
    pad.bind(()=>{
      if(studio)return
      options()
      wakeFrame()
      if(panel==='options'||panel==='pause')show(panel)
      if(!pad.critical&&!studio&&ready)g.render(previewSession?.ride??ride,0,isStart())
    },()=>({screen,panel,sourceError,longestTick,hidden:document.hidden,leg:ride?.leg,station:Math.round(ride?.s||0),elapsed:ride?.time||0,level:g.level,draws:g.ren.info.render.calls,triangles:g.ren.info.render.triangles,outfit:g.hero.profile.outfit,hair:g.hero.profile.hair}),renderer=>{
      try{
        g.recoverRenderer(renderer)
        options()
        if(ready&&!studio)g.render(previewSession?.ride??ride,0,isStart())
      }catch(error){failure(error)}
    },()=>{pause();previewSession?.pause(true)})
    g.optics.present=pad.present
  }
  g.hero.configure(readRider(pad?catalog().find(c=>c.name==='Yuna').fit:undefined))
  team=readPlan(storedRider()??(pad?g.hero.profile:null),opts.companion)
  if(['solo','pair','group','pacer'].includes(query.get('team'))){
    team=plan({kind:query.get('team'),who:query.get('as'),kit:query.get('kit'),size:Number(query.get('size')),pace:query.get('pace'),order:query.get('order')})
    opts.companion=team.kind!=='solo'
  }
  let shaderError=''
  g.ren.debug.onShaderError=(gl,program,v,f)=>{
    shaderError=gl.getShaderInfoLog(f)||gl.getShaderInfoLog(v)||gl.getProgramInfoLog(program)
    console.error(shaderError)
  }
  // The tour starts above the ocean. Let Metal upload these assets and
  // build its initial pipelines in parallel with the later mountain legs.
  // Controls still become available only when every route is ready.
  const staged=!!pad&&mode===10&&!place
  if(staged)menuRide()
  if(mode>=5){
    startCount=done
    byId('loadText').textContent=t.geo
    bar.removeAttribute('value')
    bar.setAttribute('aria-label',t.geo)
    count.textContent=''
    await prepareMode()
  }
  loading.onProgress=undefined
  pad?.mark('loaded')
  let prepared=staged
  if(pad?.native&&!query.has('studio')){
    // Keep the progress screen up while Metal prepares its first scene.
    // The editor has a separate context and does not depend on this draw.
    if(!prepared)menuRide()
    await pad.firstScene()
    prepared=pad.native
  }
  ready=true;home(prepared)
  pad?.mark('home')
  if(shaderError)throw Error(shaderError)
  if(import.meta.env.DEV){
    window.lab={g,RideSound,setupTake,get live(){return live},get client(){return client},get team(){return team},get panel(){return panel},get room(){return studio?.room},fixed:false,get ride(){return previewSession?.ride??ride},get preview(){return previewSession},trainer,get screen(){return screen},get shaderError(){return shaderError},
      view:(s)=>{ride.seek(s);g.render(ride,0,!!window.menu);return g.ren.info.render}}
  }
  if(inviteCode||query.get('team')==='online'){
    lobby.code=inviteCode
    openTeam(true)
    requestAnimationFrame(frame)
    return
  }
  if(query.get('studio')==='1')editRider()
  const hairOptions={},bikeOptions={},pose=query.get('studio')
  // Share the same allowlist between showroom links and silent test
  // rides. These previews do not overwrite the player's saved garage.
  for(const key of ['bike','mtb','pavement','paint','visor','snowWear']){
    if(choices[key].includes(query.get(key)))bikeOptions[key]=query.get(key)
  }
  if(choices.hair.includes(query.get('hair')))hairOptions.hair=query.get('hair')
  if(choices.helmetHair.includes(query.get('helmet')))hairOptions.helmetHair=query.get('helmet')
  if(['portrait','kit','fit','shape','motion','library','ride','bike'].includes(pose)){
    const model=query.get('model')
    const outfit=query.get('outfit'),urban=['noir','hardtop','contour'].includes(outfit)
    const preset=pose==='shape'?(model==='male'?'Jin':'Yuna'):
      model==='female'&&['hardtop','contour'].includes(outfit)?'Yuna':null
    const starter=starterByName(query.get('rider'))
    const look=starter?{...starter.fit}:preset?{...catalog().find(entry=>entry.name===preset).fit}:
      ['female','male'].includes(model)?{model,face:'one',hair:'signature',fringe:'part'}:{}
    if(['duo','tank','raceKit','noir','hardtop','contour'].includes(outfit)){
      if(starter)look.outfit=outfit
      else if(look.model)Object.assign(look,styling(look.model,outfit),{height:look.model==='female'?168:181,
        skin:urban?'lily':outfit==='tank'?'rose':'sand',build:urban?'sculpt':'race',
        ...urban?{paint:'titanium',bike:'aero',footwear:'lace',visor:'autoLens'}:{}})
      else look.outfit=outfit
    }
    editRider({pose,...look,...bikeOptions,...hairOptions,expression:query.get('expression'),travelTest:query.get('travel')==='test',mountainView:choices.mtb.includes(query.get('mtb')),focusHelmet:!!hairOptions.helmetHair})
  }else if(!pose&&query.has('demo')&&!trainer.connected&&!trainer.device){
    // Try a built-in rider locally. Neither the rider profile nor a
    // device setting is written on entry. Never start a hardware run.
    const chosen=starterByName(query.get('demo'))
    if(chosen){
      if(query.has('team')&&!query.has('as'))team.who='self'
      g.hero.configure({...chosen.fit,...bikeOptions,...hairOptions})
      begin(true)
    }
  }
  requestAnimationFrame(frame)
}
start().catch(failure)
