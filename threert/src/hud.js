// SPDX-License-Identifier: MIT
import css from './hud.css'
import {en,ko,icon} from '../../src/ui.js'
import {applyTheme,colours} from '../../src/themes.js'
import {locationTitle} from '../../src/atlas/titles.js'
import {wheelStatus,nextPlace,metres} from '../../src/guide.js'
import {riderName} from '../../src/groupMenu.js'
import {keys,holds} from './session.js'

const ui=id=>document.getElementById(id)
const text=(id,value)=>{
  const el=ui(id),next=String(value)
  if(el.textContent!==next)el.textContent=next
}
export function loading(s){
  const style=document.createElement('style')
  style.textContent=css
  document.head.appendChild(style)
  const cover=document.createElement('div')
  cover.id='boot'
  cover.innerHTML=`<div><strong>Pelagic</strong>　${s.ko?'도쿄':'Tokyo'}<span id="preparing"></span></div>`
  document.body.appendChild(cover)
  function progress(stage,n){
    text('preparing',stage==='frame'?(s.ko?'첫 화면을 그리고 있어요':'Drawing the first view'):
      stage==='tiles'?(s.ko?'스미다강':'Sumida River')+'　'+Math.round(n*100)+'%':
      s.ko?'라이더와 코스를 준비하고 있어요':'Preparing riders and course')
  }
  progress()
  return {progress,hide:()=>cover.remove(),fail:err=>text('preparing',String(err))}
}

export function display(s){
  const root=document.createElement('div')
  root.id='instrument'
  root.innerHTML=`<div id="course"><small id="route"></small><h1 id="district"></h1><div id="next"></div></div>
    <div id="controls"></div><button id="crew" data-act="order"><span id="wheel"></span>
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 20V4m-4 4 4-4 4 4m6-4v16l-4-4m8 0-4 4"/></svg></button>
    <div id="numbers">${[['velocity','km/h'],['powerNow','W'],['rpm','rpm'],['distance','km']].map(([id,unit])=>
      `<section><b id="${id}"></b><i>${unit}</i></section>`).join('')}</div>
    <div id="power"></div><div id="bar"><div id="progress"></div>${s.ride.route.starts.map(p=>
      `<span style="left:${p/s.ride.route.length*100}%"></span>`).join('')}</div>
    <button id="paused" data-act="pause" hidden></button>
    <div id="inspector" hidden></div><div id="veil"></div>`
  document.body.appendChild(root)
  root.addEventListener('click',event=>{
    const target=event.target.closest('button[data-act]')
    if(target&&!target.disabled)s.action(target.getAttribute('data-act'))
  })
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(holds[e.code]){s.hold.add(holds[e.code]);e.preventDefault();return}
    if(!keys[e.code]||e.repeat&&!['more','less'].includes(keys[e.code]))return
    e.preventDefault()
    s.action(keys[e.code])
  })
  window.addEventListener('keyup',e=>s.hold.delete(holds[e.code]))
  window.addEventListener('blur',()=>{s.hold.clear()})
  let before=-1,previous='',lastOpacity=0
  function controls(){
    const {ride,ko:k,theme,menu,pause,view,sensor,who,front,guide,kit,reduced}=s
    const t=k?ko:en,sel=+k
    const txt=(en,ko)=>k?ko:en
    const state=JSON.stringify([k,theme,menu,pause,view,sensor,who,front,guide,kit,reduced,ride.skyMode])
    if(previous===state)return
    previous=state
    document.documentElement.lang=k?'ko':'en'
    applyTheme(theme)
    ui('crew').title=txt('Swap lead (Q)','선두 교대 (Q)')
    text('route',txt('PELAGIC   /   TOKYO','PELAGIC   /   도쿄'))
    const control=(act,title,type,extra='')=>`<button data-act="${act}" title="${title}" aria-label="${title}" ${extra}>${type.length===1?type:icon(type)}</button>`
    const pauseText=txt('Pause','일시 정지'),resume=txt('Resume','계속 타기')
    ui('controls').innerHTML=control('light',t.lightMode+' (V)','sun')+control('view',t.camera+' (C)','view')+
      control('menu',t.settings+' (I)','tuning',`aria-expanded="${menu}" aria-pressed="${menu}"`)+
      control('pause',(pause?resume:pauseText)+' (Space)',pause?'play':'pause')
    ui('power').innerHTML=sensor?'':control('less',txt('Less power','파워 줄이기'),'−')+`<span id="target"></span>`+
      control('more',txt('More power','파워 높이기'),'+')
    ui('paused').hidden=!pause
    ui('paused').innerHTML=icon('play')+resume
    ui('inspector').hidden=!menu
    if(!menu)return
    const rows=[
      ['rider','R',txt('Rider','라이더'),who==='yuna'?txt('Yuna','유나'):txt('San Kim','김산')],
      ['order','Q',txt('My position','내 위치'),front?txt('Lead','앞에서'):txt('Follow','뒤에서')],
      ['kit','K',txt('Matching kit','커플 룩'),riderName(kit,k)],
      ['view','C',t.camera,t.views[view]],
      ['light','V',txt('Sky','하늘'),t.atlasLight[ride.skyMode]],
      ['next','N',txt('Next stop','다음 구간'),nextPlace(ride,k).name],
      ['sensor','M',txt('Input','입력'),sensor?txt('Power meter','파워미터'):txt('Keyboard','키보드')],
      ['guide','G',txt('Route guide','경로 안내'),guide?txt('On','켬'):txt('Off','끔')],
      ['theme','T',txt('Colour','테마'),colours[theme].label[sel]],
      ['reduced','F',txt('Reduce motion','동작 줄이기'),reduced?txt('On','켬'):txt('Off','끔')],
      ['lang','L',t.lang,txt('English','한국어')],
      ['hide','H',txt('Hide instruments','계기판 숨기기'),'']
    ]
    ui('inspector').innerHTML=rows.map(([act,key,label,value])=>
      `<button data-act="${act}"><kbd>${key}</kbd>${label}<em>${value}</em></button>`).join('')+
      `<p>${sensor?txt('Start the local meter bridge and pair a Bluetooth trainer. Power and cadence only.',
        '로컬 미터 브리지를 실행한 뒤 트레이너를 연결하세요. 파워와 케이던스만 받습니다.'):
        txt('W / S　Power　·　X　Coast','W / S　파워 조절　·　X　관성 주행')}<br>
        ${txt('A / D　Steer　·　B　Brake　·　Space　Pause','A / D　조향　·　B　제동　·　Space　정지')}</p>
      <p>${txt('Virtual course','가상 코스')}　·　MLIT Project PLATEAU</p>`
  }
  return (now,state)=>{
    const opacity=state.fade||0
    if(opacity!==lastOpacity){ui('veil').style.opacity=String(opacity);lastOpacity=opacity}
    if(!s.dirty&&before>=0&&now-before<113)return
    before=now
    root.hidden=s.hidden
    if(s.hidden)return
    controls()
    const k=s.ko
    text('district',locationTitle('tokyo',state.r.ch,k))
    const place=nextPlace(state,k)
    text('next',s.guide?metres(place.distance)+'　→　'+place.name:'')
    text('velocity',(state.speed*3.6).toFixed(1))
    text('powerNow',Math.round(state.watts))
    text('rpm',s.sensor&&(!s.live||s.meter.latest?.cadence==null)?'–':Math.round(state.rpm))
    text('distance',(state.distance/1000).toFixed(2))
    if(!s.sensor)text('target',s.watts+' W')
    const line=wheelStatus(state,k)
    const rider=s.who==='san'?(k?'김산':'San Kim'):(k?'유나':'Yuna')
    const gap=line.gap!=null?'　·　'+line.gap.toFixed(1)+' m':''
    const device=s.sensor&&!s.live?(k?'미터 대기 중':'Waiting for meter')+'　·　':''
    text('wheel',device+rider+'　·　'+line.text+gap)
    ui('progress').style.width=(100*state.r.p/state.route.length).toFixed(3)+'%'
  }
}
