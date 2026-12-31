// SPDX-License-Identifier: MIT
import {icon} from '../ui.js'
import {asset} from '../assets.js'
import {regions,stageId} from './course.js'
import {approaches} from './approach.js'
import {scenes} from './scenes.js'
import {sections,passages} from './traverse.js'
import {areas,placeNotes,courseName,locationName,stageTitle,stageMark,chooser,rideAs,serial,pick,km,percent,roles} from './locale.js'
import {button,credits,picker,settings} from './elements.js'
import {lineup} from './journey.js'
import {characterList,nameOf,roleStrip,tools} from './castEditor.js'
import {guide} from './places/guide.js'
import {elevation} from './maps.js'

const tabs={
  scenes:['Scenes','장면'],routes:['Routes','코스'],seoul:['Seoul','서울 명소'],people:['People','인물 도감']
}
export function mast(p){
  const {ko,tab}=p,t=chooser(ko)
  return `<div class="kr-brand"><i>PELAGIC</i><span>KOREA</span></div>
    <nav aria-label="${t('Korea','대한민국')}">${Object.keys(tabs).map(k=>button('tab/'+k,pick(ko,tabs[k]),'','',k===tab)).join('')}</nav>
    <div class="kr-corner">
    ${button('marks',t('Bookmark','책갈피'),'pin','kr-mark-toggle',p.marks,t('Ride bookmark','주행 책갈피'))}
    ${button('language',ko?'EN':'한국어','','kr-language',null,t('한국어로 전환','Switch to English'))}
    ${button('close','','close','kr-close',null,t('Close','닫기'))}</div>`
}
const row=(key,num,name,note,active)=>button(key,`<span class="kr-no">${num}</span><span class="kr-row-title">${name}</span><small>${note}</small>`,'','kr-row',active)
const head=(title,n)=>`<div class="kr-subhead"><b>${title}</b><span>${n}</span></div>`
function crossingIndex(p){
  const {ko,group,highlights,spec}=p,t=chooser(ko)
  const chips=button('index/stages',t('27 stages','27개 구간'),'','',!highlights)+
    button('index/spots',t('Highlights','주요 풍경'),'','',highlights)
  let html=`<div class="kr-through"><div><b>${t('Incheon–Busan','국토종주')}</b><small>${km(group.gameLength)}</small></div>
    <div class="kr-itinerary">${chips}</div></div>`
  if(highlights){
    return html+passages.map((s,i)=>row('spot/'+i,serial(s.n),ko?s.ko:s.en,
      '',spec.point===i)).join('')
  }
  for(const leg of group.stages){
    const section=sections.find(([n])=>n===leg.n)
    if(section)html+='<h3>'+section[ko?2:1]+'</h3>'
    html+=row('stage/'+leg.id,serial(leg.n),stageTitle(leg,ko),km(leg.gameLength),spec.id===leg.id)
  }
  return html
}
export function list(p){
  const {ko,tab,index,spec}=p,t=chooser(ko)
  if(tab==='people')return characterList(p)
  if(p.through&&p.group.id==='cross')return crossingIndex(p)
  if(tab==='scenes')return head(t('Scenes','바로 달리기'),
    button('seongsu',t('Seongsu · Yuna','성수대교 · 유나'),'view','kr-seongsu',!!spec.feature,
      t('Preview the south bank with Yuna','유나와 성수대교 남단 미리보기')))+
    button('tour',`<span>${t('Incheon–Busan','국토종주')}</span><small>${t('27 stages','27구간')}<span>589 km</span></small>`,'journey','kr-tour')+
    scenes.map(s=>row('scene/'+s.number,s.number,pick(ko,s.name),p.hardware?'':s.watts+' W',s.number===spec.scene)).join('')
  let html=tab==='routes'?head(t('18 routes','18개 코스'),t('87 stages','87개 구간')):head(t('Seoul landmarks','서울 명소'),t('32 stops','32곳'))
  if(tab==='routes'){
    let i=0
    for(const [area,ids] of Object.entries(regions)){
      html+='<h3>'+pick(ko,areas[area])+'</h3>'
      for(const id of ids){
        const g=index.groups.get(id)
        html+=row('course/'+id,serial(++i),courseName(g,ko),km(g.gameLength),id===p.stage.group)
      }
    }
  }else{
    let i=0
    for(const id of regions.seoul){
      html+='<h3>'+courseName(index.groups.get(id),ko)+'</h3>'
      for(const site of index.landmarks.filter(l=>l.group===id)){
        html+=row('place/'+index.landmarks.indexOf(site),serial(++i),locationName(site,ko),km(site.s),site===spec.site)
      }
    }
  }
  return html
}

export function profile(p){
  const {ko,group,stage}=p,t=chooser(ko)
  const legs=group.stages.map(s=>[s.id,serial(s.n)+'　'+stageTitle(s,ko)])
  const spans=approaches(stage.id)
  const passage=spans.length?picker('passage',t('River POV','한강 1인칭'),
    [['',t('Bridge approach','다리 진입 지점')],...spans.map(s=>[s.key,locationName(s,ko)+' · '+km(s.start)])],
    p.spec.passage?.key??'','kr-passage'):''
  p.elev=elevation(stage,ko)
  return `<div class="kr-stages">
  ${picker('stage',stageMark(stage,legs.length,ko),legs,stage.id,'kr-leg')}
  <b>${km(stage.gameLength)}</b></div>${passage}
  <div class="kr-chart">
    <div class="kr-stats">
      <span>${t('Ascent','상승')} <b>+${Math.round(stage.gameGain)} m</b></span>
      <span>${t('Elevation','고도')} <b>${Math.round(stage.gameMin)}–${Math.round(stage.gameMax)} m</b></span>
      <span>${t('Grade','경사')} <b>${percent(stage.minGrade)} … ${percent(stage.maxGrade)}</b></span>
    </div><div class="kr-trace">${p.elev.svg}</div>
    <input class="kr-start" data-pick="start" type="range" min="0" max="${Math.max(0,stage.routeLength-1)}" step="1" value="${Math.floor(p.spec.start)}" aria-label="${t('Starting position','시작 위치')}">
    <div class="kr-stats kr-values"><span>${t('Start at','출발점')} <b data-readout></b></span><small data-gps></small></div>
  </div>`
}

function landmarkCaption(p){
  const {spec,ko,index}=p,t=chooser(ko)
  const l=spec.site
  if(!l)return ''
  const n=1+index.landmarks.filter(a=>a.group===l.group).indexOf(l)
  const file=l.group+'-'+serial(n)+'-'+l.type+'.glb'
  const passage=approaches(p.stage.id).find(s=>s.name===l.name)
  const below=passage?button('underpass/'+passage.key,t('Ride under the bridge','다리 아래에서 타기'),'view','kr-underpass'):''
  const gps=`${l.gps[1].toFixed(5)}° N　${l.gps[0].toFixed(5)}° E`
  return `<aside class="kr-place"><a href="${asset('korea/models/places/'+file)}" download="${file}" title="${t('Download landmark','명소 내려받기')}">GLB ${icon('download')}</a>
  <span>${gps}</span>${below}<p>${ko?guide[l.type][2]:placeNotes[l.type]}</p></aside>`
}
export function mountStage(p){
  const {tab,ko,national}=p,t=chooser(ko)
  if(tab==='routes')return `<div class="kr-window kr-paper">
    <div class="kr-map"></div>
    <div class="kr-scale">${button('scale/all',t('Korea','전국'),'','',national)}${button('scale/leg',t('Stage','구간'),'','',!national)}</div>
    ${credits(ko)}</div>${profile(p)}`
  if(tab==='people')return `${roleStrip(p)}<div class="kr-window kr-model">
      <div class="kr-tool-wrap">${tools(p)}</div></div>`
  return `<div class="kr-window kr-view">
      <div class="kr-corner-tag"><span data-location></span></div>
      <div class="kr-wait" role="status">${t('Preparing the road…','길을 준비하는 중…')}</div>
      ${credits(ko)}
    </div>${tab==='seoul'?landmarkCaption(p):''}`
}
export function departure(p){
  const {tab,ko,spec,plan,group,stage,role,actorId:id}=p,t=chooser(ko)
  const people=tab==='people',fan=people&&['walk','fan'].includes(role)
  const scene=scenes.find(s=>s.number===spec.scene)
  const pos=stageMark(stage,group.stages.length,ko)
  const title=people?nameOf(id,ko)+' · '+pick(ko,roles[role]):
    p.through&&passages[spec.point]?passages[spec.point][ko?'ko':'en']:
    spec.passage?locationName(spec.passage,ko)+t(' · Han River',' · 한강'):
    tab==='seoul'&&spec.site?locationName(spec.site,ko):tab==='scenes'&&scene?
      pick(ko,scene.name):courseName(group,ko)
  const person=plan.pilot
  const groupLabel=plan.density===0?'':plan.cast?'+ 5':plan.guest?'+ 1':''
  const personText=nameOf(person.id,ko)+' · '+pick(ko,roles[person.role])+' '+groupLabel
  const note=(people?courseName(group,ko)+' · '+pos:
    tab==='routes'?km(group.gameLength)+'  /  +'+Math.round(group.gameGain)+' m　·　'+personText:
    (p.through?'':courseName(group,ko)+'　·　')+(group.stages.length>1?pos+'　·　':'')+personText)
  const action=fan?t('Place & ride','배치하고 출발'):people?rideAs(nameOf(id,ko),ko):p.active?t('Continue','이어서 주행'):t('Start ride','라이딩 시작')
  return `<div class="kr-route-summary"><div><h2>${title}</h2><p>${note}</p></div>${settings(people?lineup(plan,id,role):plan,ko,p.weather)}</div>
   <div class="kr-depart">
   ${people?button('place-selection',fan?t('Place here','이곳에 배치'):t('Use rider','라이더 지정'),'check','kr-ghost'):
     button('tab/people',t('Choose riders','인물 선택'),'portrait','kr-ghost')}
   ${tab==='routes'?button('inspect',t('3D view','3D 보기'),'view','kr-ghost'):button('tab/routes',t('Map','지도'),'journey','kr-ghost')}
   ${p.stageHome&&!p.active?button('stage-home',t('Select route','이 코스 선택'),'','kr-ghost kr-select'):''}
   ${button('go',action,'play','kr-go')}</div>`
}
export function bookmarkDrawer(p){
  const {ko,active,saved,index,asking}=p,t=chooser(ko)
  const meta=index.stages.get(saved?.stage)
  const title=meta?courseName(index.groups.get(meta.group),ko)+' · '+stageMark(meta,index.groups.get(meta.group).stages.length,ko):t('No bookmark yet','저장된 책갈피가 없습니다')
  const detail=meta&&Number.isFinite(saved.frame?.distance)&&Number.isFinite(saved.ticks)?
    km(saved.frame.distance)+' · '+Math.floor(saved.ticks/7200)+' min · '+Math.round(saved.frame.joules/1000)+' kJ':''
  return `<div class="kr-curtain" data-kr="marks"></div><section class="kr-drawer" aria-label="${t('Ride bookmark','주행 책갈피')}">
    <div class="kr-subhead"><b>${t('Ride bookmark','주행 책갈피')}</b>${button('marks','','close','',null,t('Back','뒤로'))}</div>
    <p>${t('Kept on this device. Restored rides open paused.','이 기기에 저장하고, 복원하면 일시정지 상태로 열립니다.')}</p>
    <b>${title}</b><p>${detail}</p>
    ${active?.korea?button('save',meta?t('Replace with this ride','현재 주행으로 덮어쓰기'):t('Save this ride','현재 주행 저장'),'pin','kr-ghost'):''}
    ${meta?button('restore',asking==='restore'?t('Replace current ride','현재 주행을 대체하고 열기'):t('Open bookmark','책갈피 열기'),'openFile','kr-ghost'):''}
    <details><summary>${t('Import a study code','연구판 코드 가져오기')}</summary>
      <p>${t('PK1 totals import as simulated rides. No connecting or automatic resistance.','PK1 기록은 모의 주행으로 가져옵니다. 기기 연결과 자동 저항은 포함되지 않습니다.')}</p>
      <input data-ticket aria-label="PK1" placeholder="PK1/kr-…" maxlength="140" autocapitalize="off" spellcheck="false">
      ${button('import',asking==='import'?t('Replace current ride','현재 주행을 대체하고 열기'):t('Import','가져오기'),'openFile','kr-ghost')}
    </details>
    <p>${t('Virtual routes for indoor cycling. Distances can differ from signed routes.','실내 사이클링용 가상 코스입니다. 현장 안내 거리와 다를 수 있습니다.')}</p>
    ${credits(ko)}</section>`
}
export function initialSpec(index,stage,previous={}){
  const meta=index.stages.get(stage)
  if(!meta)throw RangeError('Unknown starting point')
  return {id:meta.id,start:0,watts:previous.watts??156}
}
export const landmarkSpec=site=>({id:stageId(site.group),site,start:site.approach,watts:144})
