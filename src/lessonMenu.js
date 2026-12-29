import {blocks,programmes,calls,replies,minutes,moves,wording,formatTime,lessonReadout} from './lesson.js'
import {riderName} from './groupMenu.js'

const escape=s=>String(s).replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';')
const local=ko=>(en,kr)=>ko?kr:en

export function classChoice(setup,ko,wait){
  const l=local(ko),classroom=!!setup.teach
  const current=blocks.includes(setup.programme)?setup.programme:blocks[0]
  const disabled=wait?' disabled':''
  const choice=(k,text,yes)=>`<button type="button" data-action="live-${k}" aria-pressed="${yes}"${disabled}>${text}</button>`
  return `<fieldset class="class-choice"><legend>${l('Format','진행 방식')}</legend>
    <div class="team-choices">${choice('format-ride',l('Group ride','그룹 주행'),!classroom)}
      ${choice('format-guide',l('Lead a class','수업 진행'),classroom)}</div></fieldset>`+
    (classroom?`<fieldset class="class-choice"><legend>${l('Class plan','수업 구성')}</legend>
      <div class="team-choices">${blocks.map(k=>choice('plan-'+k,minutes(k)+l(' min','분'),k===current)).join('')}</div>
      <small>${wording(current,ko)} · ${programmes[current].length}${l(' blocks','개 구간')}</small>
      <div class="room-invite">
        <label for="class-access">${l('Instructor key · optional','강사 키 · 선택')}</label>
        <input id="class-access" type="password" maxlength="22" autocomplete="off" autocapitalize="none" spellcheck="false"${disabled}>
        <small>${l('Leave blank to lead under your rider name. A key adds the instructor and club listed by your host.',
          '비워 두면 캐릭터 이름으로 진행합니다. 키를 넣으면 운영자가 등록한 강사명과 단체명이 표시됩니다.')}</small>
      </div></fieldset>`:'')
}

export const classBoard=()=>'<div class="lesson-board" data-lesson hidden></div>'
export const classHUD=()=>'<div class="lesson-board lesson-hud" data-lesson hidden></div>'

function details(client,ko,data){
  const l=local(ko)
  const {leader,identity,online,state,reply,counts}=data
  const name=identity.coach||riderName(leader,ko)
  const caption=escape(name)+(identity.brand?' · '+escape(identity.brand):'')
  const instructor=client.directing
  const action=(id,active=false)=>`<button type="button" data-action="lesson-${id}"
    ${replies.includes(id)?'aria-pressed="'+active+'"':''}>${wording(id,ko)}</button>`
  const controls=instructor?
    `<div class="lesson-transport">${moves(state).map(k=>action(k)).join('')}</div>
     ${state==='running'?`<div class="lesson-calls">${calls.map(k=>action(k)).join('')}</div>`:''}`:
    `<div class="lesson-calls">${replies.map(k=>action(k,reply===k)).join('')}</div>`
  const votes=counts.map((n,i)=>n?wording(replies[i],ko)+' '+n:'').filter(Boolean).join(' · ')
  return `<div class="lesson-guide">
    <b>${l('Coach','강사')} · ${caption}</b>
    <small>${wording(data.programme,ko)} · ${minutes(data.programme)}${l(' min','분')}</small></div>
    <div class="lesson-controls">${online?controls:`<small>${l('The class clock is held. You can keep riding.','시간표만 멈췄어요. 계속 달려도 됩니다.')}</small>`}</div>
    <small class="lesson-feedback" role="status">${escape(votes)||l('No replies yet','아직 응답이 없습니다')}</small>`
}

function mount(el,client,ko,screen,data){
  const l=local(ko)
  const open=el.querySelector('summary')?el.querySelector('details').open:!screen
  const focus=el.contains(document.activeElement)?document.activeElement.dataset.action:null
  el.dataset.accent=data.identity.swatch
  const header=`<span class="lesson-main"><i>${client.directing?l('Coach','진행'):l('Class','수업')}</i>
    <b data-instruction aria-live="polite"></b><span data-section></span><strong data-duration></strong></span>
    <span class="lesson-track"><i></i></span>`
  const body=details(client,ko,data)
  el.innerHTML=screen?`<details${open?' open':''}><summary>${header}</summary>${body}</details>`:header+body
  if(focus)el.querySelector('[data-action="'+focus+'"]')?.focus({preventScroll:true})
  el.lastSecond=null
}

export function refreshBoard(el,client,ko,now=performance.now()){
  if(!el)return
  const data=client.lesson
  if(!data||!client.connected){
    if(!el.hidden){el.hidden=true;el.replaceChildren();el.structure=null}
    return
  }
  const screen=el.classList.contains('lesson-hud')
  const parts=[ko,client.directing,data.online,data.state,data.reply,data.leader,data.programme,
    data.identity.coach,data.identity.brand,data.identity.swatch,...data.counts].join('|')
  if(el.structure!==parts){
    el.hidden=false;mount(el,client,ko,screen,data)
    el.structure=parts
  }
  const {title,remaining,index,total,progress,stale}=lessonReadout(data,now)
  const second=Math.ceil(remaining/1000)
  const changed=el.lastMessage!==title||el.lastIndex!==index||el.lastSecond===null
  if(changed){
    el.querySelector('[data-instruction]').textContent=wording(title,ko)
    el.querySelector('[data-section]').textContent=(index+1)+' / '+total
    el.lastMessage=title;el.lastIndex=index
  }
  if(el.lastSecond!==second||changed){
    el.querySelector('[data-duration]').textContent=stale?'—':formatTime(remaining)
    el.querySelector('.lesson-track i').style.transform='scaleX('+progress.toFixed(4)+')'
    el.lastSecond=second
  }
}
