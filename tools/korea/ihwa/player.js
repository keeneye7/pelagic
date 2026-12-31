// SPDX-License-Identifier: MIT
import './style.css'
import {setup} from './scene.js'
import {asset} from '../../../src/assets.js'
import {duration,station} from '../../../src/korea/ihwa/pass.js'

const $=selector=>document.querySelector(selector)
const all=selector=>[...document.querySelectorAll(selector)]
const canvas=$('#scene'),copy=$('#before'),overlay=$('#hud'),time=$('#time')
const main=$('main'),select=$('#view'),wipe=$('#wipe'),dialog=$('dialog')
const parameters=new URLSearchParams(location.search)
const initial=Number(parameters.get('at')??parameters.get('t'))
const bounded=t=>Number.isFinite(t)?Math.min(duration,Math.max(0,t)):0
let t=bounded(initial),variant='b',playing=false,loop=false,clean=false
let lab,ctx,raf=0,prev=null,dirty=true,cut=true,ready=false,drag=null
if(['a','b','split'].includes(parameters.get('mode')))variant=parameters.get('mode')
if(['wide','chase','pilot'].includes(parameters.get('view')))select.value=parameters.get('view')
const split=()=>variant==='split'
function symbol(key,icon,label,title=label){
  const button=$(key)
  button.querySelector('use').setAttribute('href','#'+icon)
  button.title=title
  button.setAttribute('aria-label',label)
}
function updateState(){
  if(playing)symbol('#toggle','pause','일시 정지','일시 정지 (스페이스)')
  else if(t>=duration)symbol('#toggle','replay','다시 재생','다시 재생 (스페이스)')
  else symbol('#toggle','play','재생','재생 (스페이스)')
  for(const b of all('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===variant))
  $('#repeat').setAttribute('aria-pressed',String(loop))
  $('#divider').hidden=copy.hidden=$('#sides').hidden=!split()
  main.classList.toggle('clean',clean)
  overlay.hidden=clean||!ready
}
const fmt=new Intl.NumberFormat('ko-KR')
function values(ride){
  time.value=t
  time.setAttribute('aria-valuetext',t.toFixed(2)+'초')
  $('.timeline').style.setProperty('--elapsed',t/duration*100+'%')
  $('#clock').textContent=t.toFixed(2).padStart(5,'0')
  $('#distance').textContent=fmt.format(Math.round(station(t)))+' m'
  $('#grade').textContent=ride.r.grade.toFixed(1)+'%'
  for(const b of all('[data-second]')){
    b.setAttribute('aria-current',String(!playing&&Math.abs(t-Number(b.dataset.second))<.005))
  }
}
function paint(dt){
  let ride
  if(split()){
    if(!ctx)ctx=copy.getContext('2d',{alpha:false})
    if(copy.width!==canvas.width||copy.height!==canvas.height){
      copy.width=canvas.width
      copy.height=canvas.height
    }
    // Reset temporal state on both sides of a wipe. No pixel readback
    // to JS, no cross-fade and no retaining the other world's history.
    lab.draw(t,'a',select.value,0)
    ctx.drawImage(canvas,0,0)
    ride=lab.draw(t,'b',select.value,0)
  }else ride=lab.draw(t,variant,select.value,dt)
  values(ride)
  dirty=false
  cut=false
}
function request(){
  if(!ready||raf||document.hidden)return
  raf=requestAnimationFrame(tick)
}
function tick(now){
  raf=0
  if(!ready||document.hidden)return
  let dt=prev===null?0:Math.max(0,(now-prev)/1000)
  prev=now
  if(playing){
    t+=dt
    if(t>=duration){
      if(loop){t%=duration;cut=true}
      else{t=duration;playing=false;updateState()}
    }
  }
  if(playing||dirty||t===duration){
    try{paint(cut||dt>.18?0:dt)}
    catch(e){fail(e);return}
  }
  if(playing)request()
}
function invalidate(){
  dirty=true
  cut=true
  request()
}
function toggle(play=!playing){
  if(play&&t>=duration){t=0;cut=true}
  playing=play
  prev=null
  dirty=true
  updateState()
  request()
}
function seek(value){
  t=bounded(Number(value))
  toggle(false)
  invalidate()
}
function mode(value){
  variant=value
  updateState()
  invalidate()
}
function line(value){
  const left=Math.min(100,Math.max(0,value))
  wipe.value=left
  $('#sides span').style.visibility=left*innerWidth/100<119?'hidden':'visible'
  $('#sides span+span').style.visibility=(100-left)*innerWidth/100<119?'hidden':'visible'
  wipe.setAttribute('aria-valuetext','기존 화면 '+Math.round(left)+'%')
  main.style.setProperty('--line',left+'%')
}
function display(){
  clean=!clean
  updateState()
  $('#restore').hidden=!clean
  if(clean)setTimeout(()=>{$('#restore').hidden=true},1250)
}
function full(){
  if(document.fullscreenElement)return document.exitFullscreen()
  if(document.webkitFullscreenElement)return document.webkitExitFullscreen()
  if(main.requestFullscreen)return main.requestFullscreen()
  return main.webkitRequestFullscreen?.()
}
function resize(){
  if(!ready||!canvas.clientWidth||!canvas.clientHeight)return
  lab.resize()
  line(+wipe.value)
  invalidate()
}

function events(){
  for(const b of all('[data-mode]'))b.onclick=()=>mode(b.dataset.mode)
  for(const b of all('[data-second]'))b.onclick=()=>seek(b.dataset.second)
  $('#toggle').onclick=()=>toggle()
  canvas.onclick=()=>clean?display():toggle()
  $('#clean').onclick=$('#restore').onclick=display
  $('#repeat').onclick=()=>{loop=!loop;updateState()}
  $('#info').onclick=()=>{toggle(false);dialog.showModal()}
  dialog.onclick=e=>{if(e.target!==dialog)return
    const b=dialog.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}
  select.onchange=invalidate
  time.oninput=()=>seek(time.value)
  wipe.oninput=()=>line(+wipe.value)
  wipe.onpointerdown=e=>{
    e.preventDefault()
    drag=e.pointerId
    wipe.setPointerCapture(drag)
    wipe.focus({preventScroll:true})
  }
  wipe.onpointermove=e=>{
    if(drag!==e.pointerId)return
    const rect=canvas.getBoundingClientRect()
    line((e.clientX-rect.left)*100/rect.width)
  }
  wipe.onlostpointercapture=()=>{drag=null}
  $('#full').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
  $('#full').onclick=async()=>{try{await full()}catch{$('#full').hidden=true}}
  const fullscreen=()=>{
    if(document.fullscreenElement||document.webkitFullscreenElement)symbol('#full','reduce','전체 화면 종료')
    else symbol('#full','expand','전체 화면')
    resize()
  }
  document.addEventListener('fullscreenchange',fullscreen)
  document.addEventListener('webkitfullscreenchange',fullscreen)
  document.addEventListener('visibilitychange',()=>{
    prev=null
    if(document.hidden){
      cancelAnimationFrame(raf)
      raf=0
    }else invalidate()
  })
  window.addEventListener('pageshow',()=>{prev=null;invalidate()})
  window.addEventListener('resize',resize)
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||dialog.open||e.target===select)return
    const key=e.key.toLowerCase()
    const shortcut={
      a:()=>mode('a'),b:()=>mode('b'),c:()=>mode('split'),h:display,
      f:()=>{if(!$('#full').hidden)$('#full').click()},
      ' ':()=>toggle(),home:()=>seek(0),end:()=>seek(duration),
      arrowleft:()=>seek(t-(e.shiftKey?1:.1)),arrowright:()=>seek(t+(e.shiftKey?1:.1)),
      escape:()=>{if(clean)display()}
    }[key]
    if(e.target===wipe&&['arrowleft','arrowright','home','end'].includes(key))return
    if(shortcut){
      e.preventDefault()
      shortcut()
    }
  })
}
function sources(){
  $('#credits').href=asset('credits.html')+'#ko'
  $('#maps').href=asset('korea/db/CREDITS.txt')
  for(const [name,file] of [['코스 목록','index'],['국토종주','groups/cross'],
    ['주행선','stages/kr-cross-14'],['고도','terrain/kr-cross-14']]){
    const a=document.createElement('a')
    a.textContent=name
    a.href=asset('korea/db/'+file+'.json')
    a.download=file.replace('/','-')+'.json'
    $('#files').append(a)
  }
}
function fail(e){
  console.error(e)
  ready=playing=false
  cancelAnimationFrame(raf)
  $('#cover').hidden=false
  overlay.hidden=$('progress').hidden=true
  $('#status').textContent='장면을 열 수 없습니다. WebGL 2가 켜진 Safari 또는 Chrome에서 다시 열어 주세요.'
  $('#reload').hidden=false
  $('#reload').onclick=()=>location.reload()
}
async function run(){
  sources()
  line(50)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('WebGL context lost'))})
  lab=await setup(canvas,()=>{$('progress').value++})
  // Both programs are compiled before starting the 12-second clock.
  lab.draw(t,variant==='a'?'b':'a',select.value)
  paint(0)
  $('progress').value=5
  events()
  ready=true
  $('#cover').hidden=true
  toggle(!parameters.has('t')&&!parameters.has('at')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  if(import.meta.env.DEV)window.passLab={initial,parameters,...lab,seek,mode,toggle,paint,resize,canvas}
}
run().catch(fail)
