#!/usr/bin/env node
// Exercise a real requestAnimationFrame loop without a sound context,
// Bluetooth, motion export or timer queries. Hidden agent tabs suspend rAF.
// Focus emulation applies only to this private development tab. Measured
// intervals are browser callbacks, not scan-out or a display FPS guarantee.
import {run,scene} from './local-lab.mjs'
import {catalog} from '../src/wardrobe.js'
import {frontView} from '../src/riderCamera.js'
import {films} from '../src/atlas/films.js'

async function drive(lab,take,seconds,profile){
  const {ride,g}=lab
  if(lab.trainer.connected||lab.screen!=='home'||document.hidden)throw Error('Need an unpaired, active test tab')
  lab.fixed=true;g.level=2;g.reduced=false;g.cam.aspect=16/9
  g.optics.resize(1920/devicePixelRatio,1080/devicePixelRatio,2)
  if(profile)g.hero.configure(profile)
  lab.setupTake(ride,g,take)
  g.render(ride,0)
  const dt=[],wall=[],depth=[]
  const gl=g.ren.getContext()
  const fences=[]
  const release=()=>{
    while(fences.length)gl.deleteSync(fences.shift())
  }
  let updated=0,peak=0,flushed=0,submitted=0
  let first,last,interrupt=0
  const position=ride.s
  try{await new Promise((resolve,reject)=>{
    const stop=setTimeout(()=>reject(new Error('Frame callbacks paused')),18000)
    function draw(t){
      try{
        // Retire only signalled GPU fences. Don't use readPixels, busy
        // polling or gl.finish in the sampled loop.
        while(fences.length&&gl.getSyncParameter(fences[0],gl.SYNC_STATUS)===gl.SIGNALED){
          gl.deleteSync(fences.shift());flushed++
        }
        const previous=updated
        updated=performance.now()
        if(first===undefined)first=last=t
        const gap=t-last
        last=t
        if(gap>1000||document.hidden)interrupt++
        const h=Math.min(.25,gap*.001)
        if(h>0){ride.step(h,{watts:190});g.render(ride,h);ride.events.length=0}
        if(t-first>1500){
          dt.push(gap)
          wall.push(updated-previous)
          depth.push(fences.length)
          peak=Math.max(peak,fences.length)
          if(fences.length>=256)throw Error('GPU backlog exceeded cap')
          fences.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0))
          submitted++
        }
        if(t-first>1500+seconds*1000){clearTimeout(stop);resolve()}
        else requestAnimationFrame(draw)
      }catch(err){clearTimeout(stop);reject(err)}
    }
    requestAnimationFrame(draw)
  })}finally{release()}
  dt.sort((a,b)=>a-b)
  wall.sort((a,b)=>a-b)
  depth.sort((a,b)=>a-b)
  const clockMs=wall.reduce((a,b)=>a+b,0)
  const period=dt.reduce((a,b)=>a+b,0)
  const pct=v=>dt[Math.ceil(dt.length*v)-1]
  return JSON.stringify({mode:ride.mode,station:position,final:ride.s,pov:g.pov,resolution:[g.canvas.width,g.canvas.height],
    quality:g.level,relight:!!g.optics.U.useRelight.value,steps:dt.length,intervalMs:period,
    wallHz:1000*wall.length/clockMs,callbackP95:wall[Math.ceil(.95*wall.length)-1],
    fences:{submitted,signalledBeforeLastCallback:flushed,peakOutstanding:peak,p95Outstanding:depth[Math.ceil(.95*depth.length)-1]},
    meanHz:1000*dt.length/period,medianMs:pct(.5),p95Ms:pct(.95),p99Ms:pct(.99),longestMs:pct(1),
    over25ms:dt.filter(ms=>ms>25).length,interrupt,error:g.ren.getContext().getError(),shader:lab.shaderError})
}

const checks=[]
const kit=process.env.PELAGIC_RIDER
const yuna=['hardtop','contour'].includes(kit)
const profile=yuna?{...catalog().find(r=>r.name==='Yuna').fit,outfit:kit}:process.env.PELAGIC_RIDER==='tank'?
  {model:'female',height:168,skin:'rose',face:'four',hair:'knot',fringe:'slick',tint:'ink',jersey:'mist',outfit:'tank'}:
  process.env.PELAGIC_RIDER==='duo'?
  {model:'female',height:168,skin:'sand',tint:'ink',jersey:'iris',outfit:'duo'}:null
const seconds=Number(process.env.PELAGIC_SECONDS||6)
if(!Number.isFinite(seconds)||seconds<2||seconds>12)throw Error('Use 2–12 seconds')
const focus=enabled=>run('cdp','Emulation.setFocusEmulationEnabled',JSON.stringify({enabled}))
let passed=false
try{
  run('task','start','실시간 주행 중 브라우저 프레임 간격 측정')
  for(const [id,n] of [['nyc',2],['seoul',2],['tokyo',5],['zion',2],['yosemite',2]]){
    scene(id+'&scene='+n)
    focus(true)
    try{
      const clip={...films[id].shots[n-1]}
      if(yuna)clip.pov=frontView
      const row=JSON.parse(run('eval','('+drive.toString()+')(window.lab,'+JSON.stringify(clip)+','+seconds+','+JSON.stringify(profile)+')'))
      checks.push(row)
      console.error(id,row.steps,row.meanHz.toFixed(2),row.p95Ms.toFixed(2))
    }finally{focus(false)}
  }
  passed=checks.every(t=>t.steps>0&&t.relight&&t.final>t.station&&t.resolution.join(',')==='1920,1080'&&
    !t.error&&!t.shader&&!t.interrupt&&t.fences.signalledBeforeLastCallback>t.steps*.8)
  console.log(JSON.stringify({passed,seconds,profile,watts:190,focusEmulation:true,
    method:'rAF, first 1.5 s excluded, no UI/audio, fixed High, simulator, no verification of display scan-out',checks},null,2))
  if(!passed)process.exitCode=1
}finally{
  try{run('task','done',passed?'5개 코스의 주행 간격을 측정했습니다.':'실시간 측정 조건 재확인 중')}finally{run('release')}
}
