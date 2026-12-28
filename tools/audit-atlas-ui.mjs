#!/usr/bin/env node
// Exercise the actual route picker and preview controls in a single development
// tab. No pairing, saved point, settings change, CSV download or hardware write.
import {run,scene,sample} from './local-lab.mjs'
import {atlasNames} from '../src/atlas/route.js'
import {films} from '../src/atlas/films.js'

async function visit(lab,step,mode,tile,cut){
  if(!lab||lab.trainer.connected||lab.trainer.device)throw Error('Expected an unpaired demo')
  lab.fixed=true
  const {g}=lab
  const check=(condition,reason)=>{
    if(!condition)throw Error(mode+' '+step+' '+reason+' ('+lab.screen+')')
  }
  const click=id=>{
    const btn=document.querySelector('[data-action="'+id+'"]')
    check(btn&&!btn.disabled,'inactive '+id)
    btn.click()
  }
  const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}))
  if(step==='load'||step==='continue'){
    check(lab.screen===(step==='load'?'home':'paused'),'wrong page')
    click('routes')
    const cards=Array.from(document.querySelectorAll('button.route-pick'))
    check(cards.length===16&&cards.filter(b=>b.getAttribute('aria-pressed')==='true').length===1,'card selection')
    await Promise.all(cards.map(b=>b.querySelector('img').decode()))
    check(cards.every(b=>b.innerText&&!b.innerText.includes('undefined')),'missing caption')
    const before=lab.ride
    const old=before.route
    click('route'+tile)
    for(let j=0;lab.screen==='loading'&&j<300;j++)await new Promise(done=>setTimeout(done,25))
    const {ride}=lab
    check(ride.mode===mode,'course not loaded')
    if(mode!=='coast'){
      check(ride.route===g.atlas.route&&ride.route.atlas,'wrong world')
      check(document.querySelector('a.credit,a.in-ride-credit')?.hash.startsWith('#atlas'),'missing attribution')
      if(old.atlas&&old!==ride.route)check(!old.railMotion&&!old.riverMotion,'old world still owns motion')
    }
    if(step==='continue'){
      check(lab.screen==='paused'&&ride.mixed&&ride.distance===before.distance&&ride.samples===before.samples&&
        ride.joules===before.joules&&ride.time===before.time,'totals changed on switch')
      click('resume')
      check(lab.screen==='ride','no resume')
      ride.step(1,{watts:171});g.render(ride,1/60)
      click('pause')
    }else check(lab.screen==='home','menu did not return')
  }
  if(step==='pick'){
    click('preview')
    check(lab.preview?.duration===24&&lab.preview.atlas===mode,'wrong trailer')
    click('cut-'+cut)
    const {preview}=lab
    for(let i=0;i<6;i++)preview.tick(1/20)
    click('cutPause')
    const at=lab.ride.s,view=g.pov,sky=lab.ride.skyMode
    preview.tick(.1)
    check(preview.paused&&lab.ride.s===at,'preview did not stop')
    if(cut%2===0)key('Enter')
    else click('cutPick')
    check(lab.screen==='home'&&lab.ride.s===at,'wrong marker')
    const held=new KeyboardEvent('keydown',{code:'Enter',repeat:true,cancelable:true,bubbles:true})
    document.body.dispatchEvent(held)
    check(held.defaultPrevented&&lab.screen==='home','held Enter started ride')
    const credit=document.querySelector('a.credit')
    check(credit,'no credits on home')
    credit.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',cancelable:true,bubbles:true}))
    check(lab.screen==='home','credit Enter started ride')
    if(cut===0)document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true}))
    else click('go')
    const {ride}=lab
    check(lab.screen==='ride'&&ride.s===at&&g.pov===view&&ride.skyMode===sky&&!ride.time&&
      !ride.speed&&!ride.distance&&!ride.joules&&!ride.samples.length&&!ride.watts,'preview mixed into workout')
    ride.step(1,{watts:191})
    check(ride.samples.length===1&&ride.samples[0][2]===191&&ride.distance>0,'power')
    const start=ride.r.ch
    key('KeyN')
    check(ride.r.ch===(start+1)%ride.route.starts.length,'skip')
    for(let i=1;i<=4;i++){
      key('KeyV')
      check(ride.skyMode===(sky+i)%4,'light')
      g.render(ride,1/60)
    }
    click('pause');click('finish');click('home')
    check(lab.screen==='home'&&!lab.trainer.connected,'finish')
    return JSON.stringify({mode,cut,at,view,sky,keyboardGuard:true,gl:g.ren.getContext().getError(),shader:lab.shaderError})
  }
  if(step==='begin'){
    click('go');lab.ride.step(1,{watts:172});g.render(lab.ride,.02);click('pause')
  }
  const {textures,geometries}=g.ren.info.memory
  return JSON.stringify({mode,step,textures,geometries,gl:g.ren.getContext().getError(),shader:lab.shaderError,
    count:lab.ride.samples.length,station:lab.ride.r.p,lang:document.documentElement.lang})
}

let passed=false
try{
  run('task','start','새 코스 25개 출발점과 운동 기록 연속성 검사')
  const checks=[]
  function step(action,mode,i){
    const row=sample(visit,action,mode,mode==='coast'?1:11+atlasNames.indexOf(mode),i)
    if(row.gl||row.shader||!row.mode)throw Error(JSON.stringify(row))
    if(action==='pick'&&row.view!==films[mode].shots[i].pov)throw Error('Camera mismatch')
    checks.push(row)
  }
  scene('coast')
  for(const mode of atlasNames){
    step('load',mode)
    for(let i=0;i<films[mode].shots.length;i++)step('pick',mode,i)
    console.error('Selected all starts',mode)
  }
  step('begin','yosemite')
  const loop=['nyc','tokyo','seoul','zion','yosemite','coast']
  for(let i=0;i<3;i++){
    for(const mode of loop)step('continue',mode)
    console.error('Round trip',i+1,'samples',checks.at(-1).count)
  }
  if(checks.at(-1).count!==1+3*loop.length)throw Error('Lost workout samples')
  const [a,b]=[checks.at(-1-loop.length),checks.at(-1)]
  if(b.textures>a.textures||b.geometries>a.geometries)throw Error('Growing GPU allocations '+JSON.stringify([a,b]))
  passed=true
  console.log(JSON.stringify({passed,checks},null,2))
}finally{
  try{run('task','done',passed?'25개 출발점과 18회 연속 코스 전환을 확인했습니다.':'코스 전환 중 확인할 부분이 있습니다.')}catch{}
  try{run('release')}catch{}
}
