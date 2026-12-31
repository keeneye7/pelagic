// SPDX-License-Identifier: MIT
import {studioLabels} from '../studio.js'
import {formLabels} from '../formEditor.js'
import {studies,studyFor} from '../openStudio/look.js'
import {asset} from '../assets.js'
import {persona,peopleRanges,peopleChoices,members,yuna,castRoles} from './people/identity.js'
import {serial,roles,pick,chooser} from './locale.js'
import {lineup} from './journey.js'
import {button,picker,dial} from './elements.js'

export const nameOf=(id,ko)=>pick(ko,(id===-1?yuna:members[id]).name)
const extra={
  weight:['Weight','체중'],age:['Age group','연령대'],accessory:['Accessories','액세서리'],
  bag:['Bag','가방'],sling:['Crossbody','크로스백'],cap:['Cap','모자'],watch:['Watch','손목시계'],helmet:['Helmet','헬멧'],
  kitHelmet:['Match jersey','의상에 맞춤'],vent:['Road','로드'],urban:['Urban','도시형'],none:['None','없음'],posture:['Posture','주행 자세'],
  balanced:['Balanced','기본'],relaxed:['Relaxed','편안하게'],dance:['Out of saddle','댄싱'],
  walkStyle:['Activity','보행 동작'],stroll:['Stroll','산책'],commute:['Commute','출퇴근'],
  tour:['Tourist','관광'],photo:['Photo','사진'],run:['Jog','조깅'],walkSpeed:['Walking pace','보행 속도'],
  cheer:['Gesture','응원 동작'],clap:['Clap','박수'],both:['Raise hands','양손 응원'],
  flag:['Flag','깃발'],video:['Record','영상 촬영'],behavior:['Character','행동 성향'],
  calm:['Calm','차분함'],social:['Social','사교적'],spirited:['Spirited','활발함'],
  clothes:['Clothing','의상'],casual:['Casual','일상복'],skirt:['Pleated skirt','플리츠 스커트'],sport:['Sport','스포츠'],jacket:['Jacket','재킷'],
  windbreaker:['Shell and shorts','바람막이와 반바지'],
  studioFullness:['Fullness','볼륨'],studioSupport:['Support','지지력'],studioRound:['Round neck','라운드넥'],
  studioDynamic:['Fabric motion','원단 움직임'],true:['On','켬'],false:['Off','끔']
}
const units={weight:'kg',height:'cm',walkSpeed:'m/s',cadence:'rpm'}
export const fabricNames={
  marl:['Marl','멜란지'],satin:['Satin','새틴'],drape:['Drape','니트'],fitted:['Fitted','피티드']
}
export const wardrobeKeys=['hair','fringe','jersey','outfit','shorts','studioFabric']
export function profileInput(key,text){
  const values=peopleChoices[key]
  if(values)return values.find(x=>String(x)===text)
  if(Object.hasOwn(peopleRanges,key))return Number(text)
  return undefined
}
function studyFields(options,field,ko){
  const p=studyFor(options)
  const items=Object.keys(studies).filter(k=>studies[k].hair&&fabricNames[k])
  if(!items.length)return ''
  return `<div class="kr-fabric"><b>Open Studio</b>${items.map(id=>button('fabric/'+id,pick(ko,fabricNames[id]),'','',options.studioFabric===id)).join('')}</div>`+
    (p&&options.studioFabric?`<details><summary>${ko?'원단 세부 설정':'Fabric settings'}</summary>
      ${field('studioFullness',p.fullness)}${field('studioSupport',p.support)}
      ${field('studioRound',p.round)}${field('studioDynamic',p.dynamic??true)}</details>`:'')
}

export function characterList({ko,plan,actorId:id,role,fold}){
  const t=chooser(ko)
  const tabs=[t('Look','외형'),t('Shape','체형'),t('Gear','장비'),t('Motion','동작'),t('Cast','배치')]
  const d={...studioLabels(ko),...formLabels(ko)}
  const option=(v,key)=>{
    if(key==='age')return v+(ko?'대':'s')
    if(key==='cheer'&&v==='wave')return t('Wave','손 흔들기')
    if(key==='posture'&&v==='race')return t('Aero','전경 자세')
    if(v==='iris'&&key==='jersey')return t('Iris','아이리스')
    return extra[v]?pick(ko,extra[v]):d[v]??v
  }
  const p=persona(role,id,plan.profiles[id]),o=p.options
  const field=(key,value=o[key])=>{
    const label=option(key)
    if(peopleRanges[key])
      return dial('edit/'+key,label,peopleRanges[key],value,units[key]??'',key==='walkSpeed'?.05:1)
    const choices=key==='posture'&&role!=='road'?peopleChoices[key].filter(v=>v!=='dance'):peopleChoices[key]
    return picker('edit/'+key,label,choices.map(v=>[v,option(v,key)]),choices.includes(value)?value:choices[0])
  }
  const panels=[
    ['age','model','build','skin','face','iris','hair','tint','fringe','helmetHair','jewel'],
    ['height','weight','shoulders','arms','waist','hips','thighs','calves','cheeks','jaw','nose','smile'],
    ['clothes','outfit','jersey','shorts','inseam','footwear','accessory','helmet','visor',
      ...role==='road'?['bike','paint']:role==='low'?['paint']:[]],
    ['behavior',...p.walk?['walkStyle','walkSpeed']:p.fan?['cheer']:['posture','cadence']]
  ]
  const portraits=[yuna,...members].map(a=>{
    const img=asset('korea/portraits/'+(a.id===-1?'yuna':'club-'+serial(a.id+1))+'.webp')
    const name=pick(ko,a.name)
    return button('person/'+a.id,`<img alt="" width="44" height="44" decoding="async" src="${img}"><small>${name}</small>`,'','kr-head',a.id===id,name)
  }).join('')
  const edit=fold===4?castPanel(lineup(plan,id,role),ko,p.foot):
    (id===-1&&[0,2].includes(fold)?studyFields(o,field,ko):'')+
    `<div class="kr-fields">${panels[fold].map(k=>field(k)).join('')}</div>`+
    `<p>${fold===3&&!p.foot?t('Cadence sets the preview and other riders. Live power and cadence always take priority.','케이던스는 미리보기와 주변 인물에 적용됩니다. 직접 주행 시 센서와 페달링 값이 우선합니다.'):
      t('Appearance only. Trainer settings are unchanged.','외형 설정은 트레이너 부하에 영향을 주지 않습니다.')}</p>`+
    button('reset-person',t('Reset this person','이 인물 초기화'),'undo','kr-text')
  return `<section class="kr-people">
    <div class="kr-subhead"><b>${pick(ko,p.name)}</b><span>${o.height} cm　${o.weight} kg</span></div>
    <div class="kr-portraits">${portraits}</div>
    <div class="kr-folds">${tabs.map((s,i)=>button('fold/'+i,s,'','',fold===i)).join('')}</div>
    <div class="kr-form">${edit}</div></section>`
}
function castPanel(plan,ko,single){
  const t=chooser(ko),{pilot,guest,cast}=plan
  const available=members.filter(m=>m.id!==pilot.id).map(m=>[m.id,pick(ko,m.name)])
  const current=`<div class="kr-current">${t('Riding','직접 주행')}　<b>${nameOf(pilot.id,ko)} · ${pick(ko,roles[pilot.role])}</b>
    ${guest?' · '+nameOf(guest.id,ko)+' '+pick(ko,roles[guest.role]):''}</div>`
  if(single)return current+'<p>'+t('This guest replaces the five. Choose a rider above to plan a group.',
    '이 인물 한 명이 다섯 명 구성을 대체합니다. 다섯 명을 함께 배치하려면 위에서 자전거 역할을 고르세요.')+'</p>'
  return current+`<div class="kr-setting-line"><label>${t('Seed','시드')} <input data-pick="seed" type="number" min="0" max="99999" value="${plan.seed}"></label>
    ${button('shuffle',t('New five','다섯 명 배치'),'orbit','kr-text')}</div>
    ${cast?castRoles.map((r,i)=>picker('swap/'+i,pick(ko,roles[r]),available,cast.ids[i])).join('')+
    picker('only',t('Placement','배치'),[[false,t('With citizens','시민과 함께')],[true,t('Just five','다섯 명만')]],cast.only):''}
    ${(cast||guest)?button('clear-cast',t('Clear placement','배치 해제'),'undo','kr-text'):''}
    <p>${t('Keep the same seed and names to repeat this lineup. A single spectator or pedestrian replaces the five.','시드와 명단을 유지하면 같은 배치를 재현합니다. 한 명만 보행자나 관중으로 배치하면 다섯 명 구성을 대체합니다.')}</p>`
}

export function roleStrip(p){
  const {actorId:id,role,ko}=p
  return `<div class="kr-roles">${castRoles.map((key,i)=>i>=3&&id===-1?'':button('role/'+key,pick(ko,roles[key]),'','',key===role)).join('')}</div>`
}
export function tools(p){
  const {actorId:id,role,ko,compare,portrait}=p,t=chooser(ko)
  const labels=compare?`<div class="kr-bike-labels">${castRoles.slice(0,3).map(r=>'<span>'+pick(ko,roles[r])+'</span>').join('')}</div>`:''
  const playing=p.gallery?.running??!p.g.reduced
  const file=id<0?'':asset('korea/models/people/'+role+'/club-'+serial(id+1)+'.glb')
  return `${labels}<div class="kr-tools">
    ${button('animation','',playing?'pause':'play','',playing,t(playing?'Pause':'Play',playing?'멈춤':'재생'))}
    ${button('orbit','','orbit','',null,t('Rotate','회전'))}
    ${button('portrait','','portrait','',portrait,t('Portrait','얼굴 보기'))}
    ${button('fitting','','jersey','',!!p.fitting,t('Inspect clothing','의상 확대'))}
    ${button('compare','<span>'+t('Compare bikes','자전거 비교')+'</span>','bike','',compare,t('Compare bikes','자전거 비교'))}
    ${file?`<a href="${file}" download="club-${serial(id+1)}-${role}.glb" title="${t('Download base animation','기본 동작 다운로드')}">GLB</a>`:''}
    </div>`
}
