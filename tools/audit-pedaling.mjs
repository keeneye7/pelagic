#!/usr/bin/env node
// Use the real studio and the same cyclist that renders the course. All
// measurements stay inside a dedicated development tab. No profile writes.
import {run,scene,sample} from './local-lab.mjs'

async function checkPedaling(lab){
  if(!lab?.room||lab.trainer.connected||lab.trainer.device)throw Error('Unpaired rider studio required')
  const {g,room,ride}=lab
  lab.fixed=true
  const {catalog,captureTake,applyTake,recipe}=await import('/src/wardrobe.js')
  const {readSettings}=await import('/src/collection.js')
  const {actionView}=await import('/src/characterCard.js')
  const {rhythmPresets,previewSpin}=await import('/src/pedalMotion.js')
  const {gripCentre}=await import('/src/roadPose.js')
  const h=g.hero,hero=catalog().find(c=>c.name==='Yuna')
  const check=(test,msg)=>{if(!test)throw Error(msg)}
  const snapshot=()=>JSON.stringify([ride.s,ride.time,ride.joules,ride.distance,ride.crank,
    localStorage.getItem('pelagic.rider.v1'),localStorage.getItem('pelagic.wardrobe.v1')])
  const start=snapshot()
  const pick=q=>{
    const b=document.querySelector(q)
    check(b&&!b.disabled&&!b.closest('[hidden]'),'Unavailable control '+q)
    return b
  }
  const set=(q,value)=>{
    const input=pick(q+' input')
    input.value=value
    input.dispatchEvent(new Event('input',{bubbles:true}))
  }
  const frame=(dt=0)=>{
    room.dirty=true;room.frame(dt)
    check(!lab.shaderError&&!window.pelagicError&&!g.ren.getContext().getError(),'Renderer error')
  }
  check(!room.standing&&!room.portrait&&h.profile.outfit==='contour'&&h.profile.hair==='cascade','Wrong initial look')
  if(room.moving)pick('[data-ctrl=pedal]').click()
  const rhythm=name=>pick('[data-rhythm='+name+']').click()
  for(const [key,preset] of Object.entries(rhythmPresets)){
    rhythm(key);frame()
    check(room.state.watts===preset.watts&&room.cadence===preset.cadence,'Wrong pedal setting')
    check(pick('[data-rhythm='+key+']').getAttribute('aria-pressed')==='true','Wrong preset display')
    check(pick('[data-ctrl=autoRpm]').getAttribute('aria-pressed')===String(room.cadence===null),'Wrong cadence mode')
  }
  set('[data-time]',141);set('[data-power]',238);set('[data-cadence]',51);frame()
  const load=h.effort.rise,crank=room.state.crank
  set('[data-cadence]',115);frame()
  check(load>h.effort.rise+.4&&room.state.crank===crank,'Manual rpm or stationary crank')
  pick('[data-ctrl=autoRpm]').click()
  check(room.cadence===null,'Auto cadence')
  rhythm('grind');frame()
  pick('[data-ctrl=pedal]').click()
  rhythm('sprint');frame(.05)
  check(room.state.rpm>57&&room.state.rpm<111,'Cadence discontinuity')
  const saved=captureTake(room)
  const angles=()=>[...h.limbs.flatMap(l=>l.foot.position.toArray()),...h.torso.position.toArray(),...h.head.position.toArray()]
  const atSave=angles()
  const stored=recipe('Studio',hero.fit,saved)
  const restored=await readSettings(new File([JSON.stringify(stored)],'pelagic.json'))
  const sheet=actionView(room,restored.pose)
  check(sheet.width>700&&sheet.height>400,'Empty scene')
  check(JSON.stringify(captureTake(room))===JSON.stringify(saved),'Sheet changed the live clock')
  rhythm('coast')
  for(let i=0;i<40;i++)frame(.06)
  const atRest={...room.drive}
  frame(.06)
  check(atRest.rpm===0&&atRest.crank===room.drive.crank&&atRest.wheel!==room.drive.wheel,'Freewheel failed')
  applyTake(room,restored.pose);frame()
  check(angles().every((v,i)=>Math.abs(v-atSave[i])<1e-10),'Restored pose moved')
  check(start===snapshot(),'Studio changed the workout or saved profile')

  // Inspect the real joint solver at three-degree intervals. Use a fixed
  // elapsed time across cadence presets for a comparable breathing phase.
  const r={x:0,y:0,z:0,s:0,bank:0,pitch:0,yaw:0,dx:0,curvature:0,surf:0,air:0,alpine:true}
  let lengthError=0,cleatError=0,gripError=0,samples=0
  const rows=[]
  const report=v=>Math.round(v*10000)/10
  const span=a=>report(Math.max(...a)-Math.min(...a))
  try{
    for(const model of ['female','male'])for(const height of [150,168,205]){
      h.configure(model==='female'?{...hero.fit,hair:'cascade',height}:{...catalog()[2].fit,height})
      h.recordPose=(side,shoulder,elbow,wrist,hip,knee,foot)=>{
        const f=h.fit
        lengthError=Math.max(lengthError,Math.abs(shoulder.distanceTo(elbow)-f.humerus),
          Math.abs(wrist.distanceTo(elbow)-f.radius),Math.abs(knee.distanceTo(hip)-f.thigh),Math.abs(knee.distanceTo(foot)-f.shin))
        gripError=Math.max(gripError,wrist.distanceTo(gripCentre(false,side)))
        const leg=h.limbs[side>0?1:0]
        const pin=foot.clone().set(0,-.075,-.069).multiplyScalar(f.shoe).applyQuaternion(leg.foot.quaternion).add(foot)
        const pedal=foot.clone().set(side*.116,0,leg.pedalBody.position.z).applyQuaternion(leg.link.quaternion).add(leg.link.position)
        cleatError=Math.max(cleatError,pin.distanceTo(pedal))
      }
      const row={model,height,headTravelMM:{}}
      for(const [name,preset] of Object.entries(rhythmPresets)){
        const state={lane:0,steer:0,reference:175,watts:preset.watts,...previewSpin(0,preset.watts,preset.cadence)}
        const head=[],tilt=[],forward=[]
        for(let k=0;k<120;k++){
          state.crank=Math.PI*k/60
          h.pose(r,state,k/120,0)
          head.push(h.head.position.y)
          tilt.push(h.torso.rotation.x)
          forward.push(h.torso.position.z)
          samples++
        }
        const mean=a=>a.reduce((v,n)=>v+n,0)/a.length
        row.headTravelMM[name]=span(head)
        if(name==='tempo')row.base=mean(forward)
        if(name==='grind')row.high=mean(tilt)
        if(name==='sprint'){
          row.advanceMM=report(row.base-mean(forward))
          row.pitchDifferenceDeg=Math.round((row.high-mean(tilt))*1800/Math.PI)/10
          delete row.high;delete row.base
        }
      }
      check(row.advanceMM>90&&row.pitchDifferenceDeg>8,'Insufficient split in effort poses')
      check(row.headTravelMM.sprint<65&&row.headTravelMM.grind<65,'Excessive vertical head movement')
      rows.push(row)
    }
  }finally{h.recordPose=null}
  check(lengthError<1e-6&&gripError<1e-6&&cleatError<1e-6,'Contact or joint error '+[lengthError,gripError,cleatError])
  check(start===snapshot(),'Study changed the ride')
  return JSON.stringify({samples,rows,lengthError,gripError,cleatError,restored:true,freewheel:true,workoutUnchanged:true})
}

let ok=false
try{
  run('task','start','페달링, 자세 저장과 자전거 접점을 검사합니다.')
  scene('tokyo&studio=ride&model=female&outfit=contour&hair=cascade&lang=ko')
  const result=sample(checkPedaling)
  console.log(JSON.stringify(result,null,2))
  ok=true
}finally{
  try{run('task','done',ok?'페달링과 자세 복원을 확인했습니다.':'페달링 검사를 점검합니다.')}finally{run('release')}
}
