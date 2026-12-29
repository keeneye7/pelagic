import {asset} from './assets.js'
import {kits,cssColor} from './fit.js'
import {partners,peloton,teamKits,sizes,club,roles} from './formation.js'

const names={san:['San Kim','김산'],yuna:['Yuna','유나'],self:['My rider','내 라이더'],
  mina:['Mina','미나'],jin:['Jin','진'],iris:['Iris','아이리스'],nora:['Nora','노라'],
  pair:['Pair','파트너'],group:['Group','그룹'],solo:['Solo','혼자'],pacer:['Pacer','페이서'],online:['Online','온라인'],
  tide:['Tide','타이드'],coral:['Coral','코랄'],eclipse:['Eclipse','이클립스'],
  climber:['Climber','등판형'],sprinter:['Sprinter','스프린터'],tempo:['Tempo','템포형'],diesel:['Endurance','지구력형'],
  lead:['Lead','앞에서 이끌기'],follow:['Follow','뒤에서 따라가기'],
  social:['Easy','여유롭게'],rolling:['Steady','일정하게'],surge:['Surges','가속 훈련']}
const label=(id,ko)=>names[id]?.[Number(ko)]??''
export const riderName=label
const faces=(ko)=>[5,4].map(i=>'<img src="'+asset('rider/portrait-'+i+'.webp')+'" alt="">').join('')
export function togetherButton(config,ko,online=false){
  const title=ko?'함께 달리기':'Ride together'
  const sub=online?label('online',ko):label(config.kind,ko)+(config.kind==='group'?' · '+config.size:'')
  return `<button class="together-entry" data-action="team" aria-label="${title} · ${sub}">
    <span aria-hidden="true">${faces(ko)}</span>${title}<em>${sub}</em></button>`
}
function rows(title,kind,ids,active,ko){
  return `<fieldset><legend>${title}</legend><div class="team-choices">${ids.map(k=>
    `<button type="button" data-action="team-${kind}-${k}" aria-pressed="${active===k}">${kind==='kit'?
      '<i style="--ink:'+cssColor(kits[k][0])+';--line:'+cssColor(kits[k][2])+'"></i>':''}${label(k,ko)||k}</button>`).join('')}</div></fieldset>`
}
const clubPhoto=m=>'<img src="'+asset('rider/club-'+m.id+'.webp')+'" alt="">'
function groupCards(crew,ko){
  return `<div class="team-members"><div><strong>${ko?'가상 라이더':'Virtual riders'} · ${crew.length}</strong>
      <button data-action="team-shuffle">↻ ${ko?'다시 구성':'New group'}</button></div>
    <div class="team-list">${crew.map(m=>`<button data-action="team-slot-${m.slot}" style="--ink:${cssColor(m.ink)}"
       aria-label="${ko?'동료 변경':'Change rider'} · ${m.name[+ko]} · ${label(m.role,ko)}">
      ${clubPhoto(m)}<span>${m.name[+ko]}<small>${label(m.role,ko)}</small></span><b aria-hidden="true">›</b></button>`).join('')}</div>
    <small>${ko?'얼굴을 눌러 동료를 바꿔 보세요.':'Choose a face to change your lineup.'}</small></div>`
}
function selectMember(crew,selected,ko){
  const names=club()
  const row=type=>names.filter(m=>m.role===type).map(m=>{
    const member=crew.find(x=>x.id===m.id)
    const title=m.name[+ko]+' · '+label(type,ko)+' · '+m.fit.height+' cm · '+m.tempo+' rpm'
    return `<button data-action="team-pick-${m.id}" title="${title}" aria-label="${title}"
      aria-pressed="${selected.id===m.id}" style="--ink:${cssColor(m.ink)}">
      ${clubPhoto(m)}${member?'<i>'+(member.slot+1)+'</i>':''}
      <strong>${m.name[+ko]}</strong><small>${m.tempo} rpm</small></button>`
  }).join('')
  return `<div class="club-roster"><div class="club-caption">
    <div><strong>${ko?'동료 선택':'Choose a rider'} · ${selected.slot+1}</strong>
    <small>${ko?'숫자가 있는 동료를 고르면 서로 자리를 바꿉니다.':'Pick a numbered rider to trade places.'}</small></div>
    <button data-action="team-cancel">${ko?'돌아가기':'Back'}</button></div>
    ${roles.map(role=>`<section><h3>${label(role,ko)}</h3><div>${row(role)}</div></section>`).join('')}
  </div>`
}
export function teamSheet(config,own,ko,{online='',paired=false,paused=false,course='',locked=false}={}){
  const {kind,kit,who,size,pace,seed}=config
  const single=kind==='solo'||kind==='pacer'
  const group=kind==='group'
  const l=(a,b)=>ko?b:a
  const name=k=>label(k,ko)
  const active=single?'solo':kind
  const tabs=locked?['online']:online?['pair','group','online','solo']:['pair','group','solo']
  const bar=`<div class="team-tabs" role="group" aria-label="${l('Ride mode','주행 모드')}">${tabs.map(id=>
    `<button data-action="team-kind-${id}" aria-pressed="${active===id}">${name(id)}</button>`).join('')}</div>`
  if(kind==='online')return bar+online
  const {other}=partners(config,own)
  const player=who==='self'&&own.face==='six'&&own.model==='male'?'san':
    who==='self'&&own.face==='five'&&own.model==='female'?'yuna':who
  const pair=name(player)+' & '+name(other)
  const crew=group?peloton(seed,size-2,config.picks):[]
  if(group&&crew[config.editSlot])return bar+selectMember(crew,crew[config.editSlot],ko)
  const text=single?kind==='pacer'?l('One virtual guide follows your effort. Keep your saved kit.','가상 페이서 한 명이 내 출력에 맞춥니다. 저장한 옷 그대로 달려요.'):
    l('Ride alone in your saved kit.','저장한 옷을 입고 혼자 달립니다.'):
    group?l('Your partner and the virtual riders adapt to your effort and the terrain.','파트너와 가상 라이더가 내 출력과 지형에 맞춰 속도를 조절합니다.'):
    config.order==='lead'?
      l('You lead. Your partner follows the line you take through each bend.','내가 앞장섭니다. 파트너는 내가 지나온 주행선을 따라와요.'):
      l('Ride in single file. Follow your partner’s wheel to pick up the draft.','앞뒤로 달립니다. 파트너의 뒷바퀴를 따라가면 공기 저항이 줄어요.')
  const first=config.order==='lead'?player:other
  const orderTip=kind==='pair'?`<div class="line-help">
    <kbd>Q</kbd><span>${l('Swap the lead during the ride','주행 중 선두 교대')}</span></div>`:''
  const sanFirst=config.order==='lead'?other==='yuna':other==='san'
  const title=single?name(kind):group?pair:name(first)+' → '+name(config.order==='lead'?other:player)
  const posters=single?asset('rider/portrait-'+(own.model==='female'?4:5)+'.webp'):
    asset('rider/'+(group?'pack':'duo')+'-'+kit+(!group&&sanFirst?'-san':'')+'.webp')
  return bar+`<div class="team-body">
    <div class="team-overview">
      <div class="team-photo${single?' single':group?'':' in-line'}">
        <img src="${posters}" alt="${single?name(kind):pair+' · '+name(kit)}">
        <div><small>${single||group?course:l('Riding order','주행 순서')}</small><b>${title}</b></div>
      </div>
      <p>${text}</p>${orderTip}
      ${group?groupCards(crew,ko):''}
    </div>
    <div class="team-config">
      ${single?rows(l('Company','동행'), 'kind', ['solo','pacer'],kind,ko):
        rows(l('Ride as','내가 탈 라이더'),'who',['san','yuna','self'],who,ko)+
        rows(l('Matching kit','커플 룩'),'kit',teamKits,kit,ko)+
        (group?rows(l('Group size including you','나를 포함한 인원'),'size',sizes,size,ko):
          rows(l('Your position','내 위치'),'order',['follow','lead'],config.order,ko))+
        rows(l('Riding style','라이딩 스타일'),'pace',['social','rolling','surge'],pace,ko)}
      <small class="team-note">${l('Your studio rider stays saved. Only your own effort counts.','보관함의 라이더는 그대로 두고 내 운동량만 기록합니다.')}</small>
      <button class="primary" data-action="team-start">${paused?l('Apply to this ride','이번 주행에 적용'):
        paired?l('Start with trainer','트레이너로 출발'):l('Start simulated ride','장비 없이 출발')} <span>→</span></button>
      ${paused?'':`<button class="team-apply" data-action="team-apply">${l('Save setup & return','설정 저장 후 돌아가기')}</button>`}
    </div>
  </div>`
}
export function hudTeam(ride,ko){
  if(!ride.formation&&!ride.networkRide)return ''
  const exchange=ride.formation?.config?.kind==='pair'&&!ride.networkRide
  const swap=ko?'선두 교대':'Swap lead'
  return `<button id="team-hud" data-action="team-view" aria-label="${ko?'파트너와 그룹 시점 전환':'Swap pair and group views'}">
    <span><i></i><b id="team-title"></b><strong id="team-count"></strong></span>
    <span id="team-radar"></span><small id="team-message"></small>
  </button>${exchange?`<button data-action="team-swap" class="swap-lead" aria-label="${swap}" title="${swap} (Q)">
    <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20V4l-4 4m8 0L7 4m10 0v16l4-4m-8 0 4 4"/></svg>
  </button>`:''}`
}
export function teamReadings(ride,ko,partner,others,connection){
  const el=document.getElementById('team-hud')
  if(!el)return
  const current=ride.networkRide?partner:ride.guide
  const crew=ride.networkRide?others:ride.formation?.members||[]
  const active=ride.networkRide?connection?.count:1+1+crew.length
  const title=ride.networkRide?(current?.displayName||label('online',ko)):label(partner,ko)
  const delta=current?current.s-ride.s:0
  const distance=Math.abs(delta)
  const gap=distance<1.5?(ko?'나란히':'Side by side'):(delta>0?'+':'−')+
    (distance>999?(distance/1000).toFixed(1)+' km':distance.toFixed(1)+' m')
  const line=ride.formation?.line
  const wheel=line?(line.visible?(delta<0?(ko?'후방 ':'Behind '):ride.draft?(ko?'드래프트 ':'Draft '):(ko?'전방 ':'Ahead '))+distance.toFixed(1)+' m':
    ko?'재합류 중':'Regrouping'):''
  const msg=connection?.message||wheel||(ride.networkRide&&!current?(ko?'합류 대기 중':'Waiting for riders'):
    (ride.draft?(ko?'드래프팅':'Drafting'):gap))
  el.querySelector('#team-title').textContent=title
  el.querySelector('#team-message').textContent=msg
  el.querySelector('#team-count').textContent=typeof active==='number'?String(active).padStart(2,'0'):'—'
  el.classList.toggle('single-file',!!line)
  const points=[{s:ride.s,ink:0xf8faf4},...(current?[{s:current.s,ink:0x76ffe0}]:[]),...crew]
  const strip=el.querySelector('#team-radar')
  while(strip.childElementCount>points.length)strip.lastElementChild.remove()
  points.forEach((p,i)=>{
    const dot=strip.children[i]??strip.appendChild(document.createElement('i'))
    const dx=Math.min(97,Math.max(3,(line?50:17)+(p.s-ride.s)*(line?5.25:2.19)))
    dot.style.left=dx.toFixed(1)+'%'
    dot.style.background=cssColor(p.ink??0xff9f70)
  })
}
export function groupSummary(ride,ko){
  const stats=ride.formation??ride.teamStats
  if(!stats)return ''
  const {together,drafting}=stats
  const duration=n=>Math.floor(n/60)+(ko?'분 ':'m ')+Math.floor(n%60)+(ko?'초':'s')
  return `<p class="team-recap">${ko?'동반 주행':'Together'} <b>${duration(together)}</b> · ${stats.social?(ko?'페이스 맞춤':'Pace assist'):ko?'드래프팅':'Draft'} <b>${duration(stats.social?stats.paced:drafting)}</b></p>`
}
