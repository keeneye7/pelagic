import {bodyForm,headForm,neutralForm,irises,cssColor} from './fit.js'
import {lightRigs,applyTake,captureTake} from './wardrobe.js'
import {reviewViews,reviewPose} from './characterCard.js'
import {icon} from './ui.js'
import './formEditor.css'

const en={
  study:'Clay',low:'Low angle',views:'Views',retake:'Update views',angles:['Front','Front ¾','Side','Back','Other side','Other ¾'],
  inspect:'Select a view to pause at the moment shown. Clay mode is for inspection only.',
  title:'Fine tuning',open:'Sculpt rider',rider:'Rider',body:'Body',face:'Face',light:'Lighting',
  shoulders:'Shoulders',arms:'Upper arms',waist:'Waist',hips:'Hips',thighs:'Thighs',calves:'Calves',
  cheeks:'Cheekbones',jaw:'Jawline',nose:'Nose profile',smile:'Smile',iris:'Iris color',
  nativeIris:'Natural',coffee:'Coffee',amberEye:'Amber',hazelEye:'Hazel',slateEye:'Slate',
  soft:'Softbox',side:'Side',rim:'Rim',azimuth:'Rotation',direction:'Light direction',
  set:'Set reference',compare:'Hold to compare',original:'Reference',undo:'Undo',clear:'Reset',zero:'Reset value',
  hint:'These controls change your rider’s appearance only.',
  lighting:'Rotate the lights without moving the camera. The scene on a rider card keeps this lighting.',
  applied:'Reference set',eyes:'Iris colors',other:'Try another angle using the camera controls.'
}
const ko={
  study:'무채색',low:'턱선 아래',views:'각도',retake:'다시 촬영',angles:['정면','우측 사선','우측','후면','좌측','좌측 사선'],
  inspect:'원하는 각도를 선택하면 촬영한 순간에 멈춥니다. 무채색 보기는 주행에 적용되지 않습니다.',
  title:'세부 모델링',open:'세부 모델링',rider:'라이더',body:'체형',face:'얼굴',light:'조명',
  shoulders:'어깨',arms:'위팔',waist:'허리',hips:'골반',thighs:'허벅지',calves:'종아리',
  cheeks:'광대',jaw:'턱선',nose:'콧대',smile:'미소',iris:'눈동자 색',
  nativeIris:'기본',coffee:'커피',amberEye:'앰버',hazelEye:'헤이즐',slateEye:'슬레이트',
  soft:'부드러운 빛',side:'측면광',rim:'윤곽광',azimuth:'회전',direction:'조명 방향',
  set:'기준 지정',compare:'눌러서 비교',original:'비교 기준',undo:'실행 취소',clear:'초기화',zero:'기본값으로',
  hint:'체형 조절은 주행 성능에 영향을 주지 않습니다.',
  lighting:'카메라는 그대로 두고 빛만 돌려보세요. 라이더 카드에 이 장면의 조명이 함께 저장됩니다.',
  applied:'기준 지정됨',eyes:'눈동자 색상',other:'시점 버튼으로 다른 각도에서도 확인해 보세요.'
}
const pages={body:bodyForm,face:[...headForm,'iris'],light:['rig','azimuth'],views:[]}
const initial={...neutralForm,rig:'soft',azimuth:0}
const pick=(obj,keys)=>Object.fromEntries(keys.map(k=>[k,obj[k]]))
const value=(n,deg)=>((n>0?'+':'')+n)+(deg?'°':'')
const select=(el,on)=>el.setAttribute('aria-pressed',String(on))
const adjust='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>'

function slider(t,key){
  const limit=key==='azimuth'?180:100
  return `<div class="form-row">
    <label for="shape-${key}">${t[key]}</label>
    <input id="shape-${key}" type="range" min="-${limit}" max="${limit}" step="1" data-axis="${key}" value="0">
    <button data-zero="${key}" title="${t.zero}" aria-label="${t[key]} · ${t.zero}">0</button>
  </div>`
}

function panel(t){
  return `<div class="form-heading">
    <button data-form="back">${icon('prev')}${t.rider}</button>
    <button data-form="study" aria-pressed="false"><i></i>${t.study}</button>
    <button data-form="undo" aria-label="${t.undo}" title="${t.undo}">${icon('undo')}</button>
  </div>
  <div class="segments" role="group" aria-label="${t.title}">
    ${Object.keys(pages).map(p=>`<button data-section="${p}">${t[p]}</button>`).join('')}
  </div>
  <div data-page="body">${bodyForm.map(k=>slider(t,k)).join('')}</div>
  <div data-page="face" hidden>
    ${headForm.map(k=>slider(t,k)).join('')}
    <div class="form-iris-title">${t.iris}<span></span></div>
    <div class="form-eyes" role="group" aria-label="${t.eyes}">
      ${Object.entries(irises).map(([k,c])=>`<button data-iris="${k}" aria-label="${t[k]}" title="${t[k]}" style="--pigment:${c?cssColor(c):'#603932'}">${c?'':t[k]}</button>`).join('')}
    </div>
  </div>
  <div data-page="light" hidden>
    <div class="form-rigs" role="group" aria-label="${t.direction}">
      ${lightRigs.map(k=>`<button data-rig="${k}"><i></i>${t[k]}</button>`).join('')}
    </div>
    ${slider(t,'azimuth')}
  </div>
  <div data-page="views" hidden>
    <div class="form-views">${t.angles.map((name,i)=>`<button data-review="${i}"><span>${name}</span></button>`).join('')}</div>
    <button data-form="retake">${t.retake}</button>
  </div>
  <div class="form-review">
    <button data-form="pin">${icon('pin')}<span>${t.set}</span></button>
    <button data-form="compare" aria-pressed="false">${icon('view')}<span>${t.compare}</span></button>
    <button data-form="clear">${t.clear}</button>
  </div>
  <p class="form-note"></p>`
}

export function mountFormEditor(root,room,korean,read,write,update){
  const t=korean?ko:en
  const panelEl=root.querySelector('#studio-form'),open=root.querySelector('[data-form-open]')
  open.innerHTML=adjust+'<b>'+t.open+'</b><small>'+[t.body,t.face,t.light].join(' · ')+'</small>'+icon('next')
  panelEl.innerHTML=panel(t)
  const scroll=root.querySelector('.studio-scroll')
  const get=k=>panelEl.querySelector('[data-form="'+k+'"]')
  const compare=get('compare')
  const ranges=Array.from(panelEl.querySelectorAll('[data-axis]'))
  const listen=new AbortController()
  let active=false,section='body',reference=null,previous=null,review=null,savedScroll=0
  const history=[]
  let snapshot=null
  const current=()=>({...pick(read(),Object.keys(neutralForm)),rig:room.rig,azimuth:room.azimuth})
  const changed=(a,b,keys=Object.keys(a))=>keys.some(k=>a[k]!==b[k])
  function refresh(){
    root.classList.toggle('rim-light',room.rig==='rim')
    panelEl.hidden=!active
    if(!active)return
    const state=current()
    for(const input of ranges){
      const key=input.dataset.axis,n=state[key],label=value(n,key==='azimuth')
      input.value=n
      input.setAttribute('aria-valuetext',label)
      input.style.setProperty('--at',(50+50*n/Number(input.max))+'%')
      input.nextElementSibling.textContent=label
      input.nextElementSibling.disabled=n===0
    }
    for(const el of panelEl.querySelectorAll('[data-page]'))el.hidden=el.dataset.page!==section
    for(const key of ['section','rig','iris'])for(const el of panelEl.querySelectorAll('[data-'+key+']'))
      select(el,el.dataset[key]===(key==='section'?section:state[key]))
    panelEl.querySelector('.form-iris-title span').textContent=t[state.iris]
    panelEl.querySelector('.form-review').hidden=section==='views'
    select(get('study'),room.study)
    get('undo').disabled=section==='views'||!history.length
    get('clear').disabled=!changed(state,initial,pages[section])
    const diff=changed(state,reference,section==='light'?pages.light:Object.keys(neutralForm))
    compare.disabled=get('pin').disabled=!diff
    get('pin').querySelector('span').textContent=t.set
    panelEl.querySelector('.form-note').textContent=section==='views'?t.inspect:section==='light'?t.lighting:section==='face'?t.other:t.hint
  }
  function commit(){
    if(!previous)return
    if(changed(previous,current())){
      if(history.length===32)history.shift()
      history.push(previous)
    }
    previous=null
    refresh()
  }
  function apply(patch){
    const {azimuth,rig,...shape}=patch
    if(Object.keys(shape).length)write(shape)
    if(azimuth!=null)room.aimLights(azimuth)
    if(rig){room.rig=rig;room.light(room.daylight)}
    room.dirty=true
    refresh()
  }
  function adjustOnce(patch){
    previous=current()
    apply(patch)
    commit()
  }
  function takeViews(keep=false){
    if(!keep||!snapshot)snapshot=captureTake(room)
    const previews=reviewViews(room,snapshot)
    for(const b of panelEl.querySelectorAll('[data-review]')){
      b.querySelector('canvas')?.remove()
      const index=Number(b.dataset.review)
      b.querySelector('span').textContent=snapshot.scene==='portrait'&&index===3?t.low:t.angles[index]
      b.prepend(previews[index])
      if(!keep)select(b,false)
    }
  }
  function show(page,focus=true){
    section=page
    if(page==='views')takeViews()
    if(page==='face'&&!room.portrait){
      room.portrait=true;room.goal=Math.PI*1.093;room.pitch=.036
    }else if(page==='body'&&room.portrait){
      room.portrait=false
      room.goal=room.standing?Math.PI*.887:.63;room.pitch=room.standing?.052:.168
    }
    scroll.scrollTop=0
    update()
    if(focus)panelEl.querySelector('[data-section="'+page+'"]').focus({preventScroll:true})
  }
  function start(fromBase=false){
    active=true;room.sculpting=true
    savedScroll=scroll.scrollTop
    reference=fromBase?{...initial}:current()
    history.length=0
    show(room.portrait?'face':'body',!fromBase)
  }
  function leave(){
    release()
    active=false;room.sculpting=false;previous=null
    room.study=false;room.dirty=true
    snapshot=null
    for(const canvas of panelEl.querySelectorAll('canvas'))canvas.remove()
    panelEl.hidden=true
  }
  // Preview changes only the drawn model or light. The editable draft
  // never changes, including when a touch is cancelled or the tab blurs.
  function hold(){
    if(review||compare.disabled)return
    review=current()
    room.comparing=true
    if(section==='light'){
      room.rig=reference.rig;room.azimuth=reference.azimuth
      root.classList.toggle('rim-light',room.rig==='rim')
      room.light(room.daylight)
    }else room.g.hero.configure({...read(),...pick(reference,Object.keys(neutralForm))})
    room.dirty=true
    compare.querySelector('span').textContent=t.original
    select(compare,true)
  }
  function release(){
    if(!review)return
    room.comparing=false
    if(section==='light'){
      room.rig=review.rig;room.azimuth=review.azimuth
      room.light(room.daylight)
    }else room.g.hero.configure(read())
    room.dirty=true
    review=null
    compare.querySelector('span').textContent=t.compare
    select(compare,false)
    refresh()
  }
  compare.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    compare.setPointerCapture(e.pointerId)
    hold()
  })
  compare.addEventListener('keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();hold()}
  })
  for(const event of ['keyup','blur','pointerup','pointercancel','lostpointercapture'])compare.addEventListener(event,release)
  window.addEventListener('blur',release,{signal:listen.signal})
  root.addEventListener('click',release,true)
  open.addEventListener('click',()=>start())
  panelEl.addEventListener('input',e=>{
    const key=e.target.dataset.axis
    if(!key)return
    release()
    previous??=current()
    apply({[key]:e.target.valueAsNumber})
  })
  panelEl.addEventListener('change',commit)
  panelEl.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    e.stopPropagation()
    const {form,zero,section:page,iris,rig,review:index}=b.dataset
    if(form==='study'){
      room.study=!room.study;room.dirty=true
      if(section==='views')takeViews(true)
      refresh()
    }
    if(form==='retake')takeViews()
    if(index!=null&&snapshot){
      applyTake(room,reviewPose(snapshot,Number(index)))
      for(const tile of panelEl.querySelectorAll('[data-review]'))select(tile,tile===b)
      update()
    }
    if(page)show(page)
    if(zero)adjustOnce({[zero]:0})
    if(iris)adjustOnce({iris})
    if(rig)adjustOnce({rig})
    if(form==='back'){
      leave();update()
      scroll.scrollTop=savedScroll
      open.focus({preventScroll:true})
    }
    if(form==='undo'&&history.length)apply(history.pop())
    if(form==='clear')adjustOnce(pick(initial,pages[section]))
    if(form==='pin'){
      reference={...reference,...pick(current(),section==='light'?pages.light:Object.keys(neutralForm))}
      refresh()
      get('pin').querySelector('span').textContent=t.applied
    }
  })
  return {start,leave,refresh,get active(){return active},dispose(){leave();listen.abort()}}
}

export const formLabels=korean=>korean?ko:en
