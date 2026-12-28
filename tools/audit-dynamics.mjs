#!/usr/bin/env node
// Read only simulated telemetry. No filesystem captures, radio access,
// preset saves or profile changes. Use an isolated local development port.
import {run,sample,scene} from './local-lab.mjs'

async function check(lab){
  if(!lab.room||lab.trainer.device||lab.trainer.connected)throw Error('Unpaired studio required')
  lab.fixed=true
  const {g,room,ride}=lab,h=g.hero
  const {catalog}=await import('/src/wardrobe.js')
  const {capture}=await import('/src/characterCard.js')
  const {Ride}=await import('/src/ride.js')
  const must=(ok,msg)=>{if(!ok)throw Error(msg)}
  const snapshot=()=>JSON.stringify([ride.s,ride.distance,ride.crank,ride.joules,ride.time,
    localStorage.getItem('pelagic.rider.v1'),localStorage.getItem('pelagic.wardrobe.v1')])
  const before=snapshot()
  const frame=(dt=0)=>{
    room.dirty=true;room.frame(dt)
    must(!lab.shaderError&&!window.pelagicError&&!g.ren.getContext().getError(),'WebGL error')
  }
  const p=catalog().find(row=>row.name==='Yuna').fit
  h.configure(p)
  Object.assign(room,{standing:false,moving:true,portrait:false,kind:'road',time:2,spin:null})
  room.effort(245,86)
  for(let i=0;i<16;i++)frame(1/60)
  const d=h.dynamics,body=h.suit.surface,hair=h.moveHair.strands
  const active=()=>{
    const attrs=h.suit.mesh.geometry.attributes
    const {x,y,vx,vy}=h.suit.inertia
    return [d.activation,d.skin,d.shear,d.glide,d.glideV,d.radial,d.balance,d.accel,d.fiber,d.velocity,d.skinV,
      attrs.position.array,attrs.living.array,hair.position.array,hair.normal.array,hair.q,hair.v,hair.omega,
      ...body.panels.flatMap(p=>[p.p,p.v,p.skin,p.strain,p.lift,p.slip]),[x,y,vx,vy,d.serial,d.time,d.heat]]
  }
  const frozen=active().map(a=>a.slice())
  const matches=label=>active().forEach((a,i)=>must(
    a.length===frozen[i].length&&a.every((x,j)=>Number.isFinite(x)&&x===frozen[i][j]),label+' channel '+i))
  room.moving=false
  room.angle=room.goal=-.52
  frame()
  matches('camera redraw')
  const shot={scene:'road',angle:1.1,pitch:.12,time:11.3,watts:395,cadence:109}
  capture(room,photo=>{
    photo('still',1,344,380,'live',1,shot)
    photo('pose',0,268,380)
  })
  matches('card export')
  let interrupted=false
  try{
    capture(room,photo=>{
      photo('still',.61,288,380,'live',1,{...shot,scene:'trail'})
      throw Error('cancelled')
    })
  }catch(e){if(e.message!=='cancelled')throw e;interrupted=true}
  must(interrupted,'cancellation missing')
  matches('cancelled export')
  const counts={bound:body.binding.ids.length,tissue:d.glide.length,knit:body.panels.reduce((n,a)=>n+a.count,0),
    locks:hair.count,activeMuscles:d.activation.length}
  const n=96,strokes=[]
  const road={x:0,y:0,z:0,bank:0,yaw:0,pitch:0,s:0,dx:0,curvature:0,surf:0,air:0,alpine:true}
  const zero=()=>({s:0,lane:0,reference:175,steer:0,lean:0})
  const durations=[]
  let lengthError=0,frames=0
  for(const [rpm,watts,speed] of [[76,55,8],[76,275,8],[57,315,7],[111,445,14]]){
    const instance={...zero(),rpm,watts,speed}
    const peaks=[0,0,0,0],phases=[]
    let lift=0,slip=0,shear=0,variation=0,balance=0
    const start=20+8*strokes.length
    let prior
    for(let i=0;i<3*n;i++){
      const t=i*60/(rpm*n)
      instance.crank=(Math.PI*(.5+2*i/n))%(2*Math.PI)
      instance.wheel=t*speed/.356
      const begin=performance.now()
      h.pose(road,instance,start+t,0,false)
      if(i>=n)durations.push(performance.now()-begin)
      frames++
      must(d.reset===(i===0),'unexpected time cut')
      if(i<2*n)continue
      for(const [j,k] of [0,1,2,7].entries())if(peaks[j]<d.skin[k]){
        phases[j]=(i%n)*360/n
        peaks[j]=d.skin[k]
      }
      const tip=hair.q.length-3
      if(prior)variation=Math.max(variation,Math.hypot(hair.q[tip]-prior[0],
        hair.q[tip+1]-prior[1],hair.q[tip+2]-prior[2]))
      prior=hair.q.slice(tip)
      lengthError=Math.max(lengthError,hair.maximumError)
      balance=Math.max(balance,Math.abs(d.balance[0]))
      shear=Math.max(shear,...d.glide.map(Math.abs))
      for(const panel of body.panels){
        lift=Math.max(lift,...panel.lift)
        slip=Math.max(slip,...panel.slip.map(Math.abs))
      }
    }
    const mm=v=>Math.round(v*100000)/100
    must(Math.abs(Math.abs(phases[0]-phases[3])-180)<=12,'left/right drift')
    must(lift>0&&slip>0&&shear>0&&balance>0,'static surface')
    must(variation>.00002&&variation<.07,'hair discontinuity '+variation)
    strokes.push({rpm,watts,peaksMM:peaks.map(mm),phases,clothMM:mm(lift),slipMM:mm(slip),
      tissueShearMM:mm(shear),shiftMM:mm(balance),maxTipStepMM:mm(variation)})
  }
  must(strokes[1].peaksMM[0]>strokes[0].peaksMM[0],'power insensitive')
  must(lengthError<1e-6,'hair stretch')
  // Independent simulator including a long zero-cadence downhill coast.
  const course=new Ride({mode:'voyage'})
  let cuts=0,travel=0,last
  for(let k=0;k<420;k++){
    const stage=k<120?{watts:168,cadence:77}:k<240?{watts:450,cadence:114}:{watts:0,cadence:0}
    course.step(1/60,stage)
    const serial=d.serial
    h.pose(course.r,course,course.time,0,false)
    frames++
    must(d.serial===serial+1&&d.skin.every(Number.isFinite),'lost step')
    if(d.reset)cuts++
    if(k===358)last=h.moveHair.strands.q.slice(-3)
    if(k>358){
      const q=h.moveHair.strands.q
      travel=Math.max(travel,Math.hypot(...q.slice(-3).map((v,i)=>v-last[i])))
    }
  }
  must(cuts===1&&d.torque===0&&d.activation[0]<.001,'freewheel did not relax')
  must(course.speed>0&&travel>.0005,'coasting froze the hair')
  frame()
  must(snapshot()===before,'ride or profile changed')
  durations.sort((a,b)=>a-b)
  const percentile=f=>+durations[Math.floor(durations.length*f)].toFixed(3)
  return JSON.stringify({counts,frames,strokes,lengthError,coastTravelMM:+(travel*1000).toFixed(2),
    poseCPUms:{median:percentile(.5),p95:percentile(.95)},paused:true,export:true,cancelled:true,rideUnchanged:true})
}

let ok=false
try{
  run('task','start','유나의 페달링과 옷감, 머리카락의 움직임을 검사합니다.')
  scene('tokyo&studio=ride&model=female&outfit=contour&hair=wave&lang=ko')
  console.log(JSON.stringify(sample(check),null,2))
  ok=true
}finally{
  try{run('task','done',ok?'동작과 자세 복원을 확인했습니다.':'유나의 동작 검사를 마쳤습니다.')}finally{run('release')}
}
