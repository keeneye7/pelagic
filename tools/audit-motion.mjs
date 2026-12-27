#!/usr/bin/env node
// Per-scene render costs at a fixed 60 Hz simulation step. Unlike an offline
// capture this yields to the browser after every frame. A 120 Hz or hidden
// tab will have a different cadence, so report frame and GPU times separately.
import {run,scene,sample} from './local-lab.mjs'
import {shot} from '../src/takes.js'

const clips=[
  shot('bernard',614,1,4,18,166),shot('bernard',6692,1,4,17,191),
  shot('winter',3927,1,4,14,187),shot('snowpark',1662,0,4,18,180),
  shot('powder',7178,1,4,14,187),shot('freeride',448,0,4,19,180),
  shot('voyage',124,0,4),shot('voyage',695,1,4),shot('voyage',1983,0,4),
  shot('voyage',2733,1,4),shot('voyage',10753,0,4,18,170,3,false),
  shot('surf',810,2,4,17,191,4,false),shot('surf',736,1,4,15,176,5,false),
  shot('sky',19600,2,4,20,182,1,false),shot('sky',17360,1,4,17,180)
]
const width=Number(process.env.RIDE_WIDTH??1920),level=Number(process.env.RIDE_LEVEL??3)
const frames=Number(process.env.RIDE_FRAMES??120)
if(![960,1280,1600,1920,2560,3840].includes(width)||![0,1,2,3].includes(level)||
    !Number.isInteger(frames)||frames<24||frames>1800)throw Error('Unexpected dimensions, tier or sample count')

function begin(lab,clip,level,width,frames){
  lab.fixed=true
  const {g,ride}=lab
  g.level=level
  g.reduced=false
  g.cam.aspect=16/9
  g.optics.resize(width/devicePixelRatio,width*9/16/devicePixelRatio,level)
  lab.setupTake(ride,g,clip)
  const gl=g.ren.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const pending=[],gpu=[],cpu=[],interval=[],calls=[],tris=[],spikes=[],delays=[]
  let prior=null,frame=-28,disjoint=false,motion=true,hidden=0,late=0
  const reset=()=>{prior=null;if(document.hidden)hidden++}
  document.addEventListener('visibilitychange',reset)
  lab.metrics=null
  function stats(list){
    if(!list.length)return null
    const v=list.slice().sort((a,b)=>a-b)
    const q=f=>+v[Math.round((v.length-1)*f)].toFixed(3)
    return {n:v.length,median:q(.5),p95:q(.95),p99:q(.99),max:q(1)}
  }
  function sweep(){
    if(!ext)return
    disjoint ||=gl.getParameter(ext.GPU_DISJOINT_EXT)
    while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
      const q=pending.shift()
      gpu.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)
      gl.deleteQuery(q)
    }
  }
  function measure(t){
    try{
      sweep()
      if(frame>=frames){
        if(pending.length&&++late<16){requestAnimationFrame(measure);return}
        for(const q of pending)gl.deleteQuery(q)
        document.removeEventListener('visibilitychange',reset)
        const err=gl.getError()
        if(gl.isContextLost()||err||lab.shaderError)throw Error('WebGL '+err+' '+lab.shaderError)
        lab.metrics={
          viewport:[g.canvas.width,g.canvas.height],level,frames,hidden,disjoint,
          gpuMs:disjoint?null:stats(gpu),cpuMs:stats(cpu),rafMs:stats(interval),
          calls:stats(calls),triangles:stats(tris),
          stations:[clip.s,+ride.s.toFixed(2)],visible:motion,
          over25:interval.filter(v=>v>25).length,over50:interval.filter(v=>v>50).length,
          delays:delays.sort((a,b)=>b.interval-a.interval).slice(0,8),
          spikes:spikes.sort((a,b)=>b.ms-a.ms).slice(0,4)}
        return
      }
      const warm=frame<0
      const q=!warm&&ext?gl.createQuery():null
      const start=performance.now()
      if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
      ride.step(1/60,{watts:clip.watts})
      ride.events.length=0
      g.render(ride,1/60)
      if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(q)}
      const ms=performance.now()-start
      if(!warm){
        if(document.hidden)hidden++
        if(prior!==null){
          interval.push(t-prior)
          if(t-prior>25)delays.push({frame,s:+ride.s.toFixed(2),interval:+(t-prior).toFixed(1),priorCPU:cpu.at(-1),programs:g.ren.info.programs.length})
        }
        prior=t
        if(ms>10)spikes.push({ms:+ms.toFixed(2),frame,s:+ride.s.toFixed(2),programs:g.ren.info.programs.length})
        cpu.push(ms)
        calls.push(g.ren.info.render.calls)
        tris.push(g.ren.info.render.triangles)
        motion&&=Number.isFinite(ride.s)&&Number.isFinite(g.cam.position.y)&&ride.s>clip.s
      }
      frame++
      requestAnimationFrame(measure)
    }catch(e){lab.metrics={error:e.message}}
  }
  requestAnimationFrame(measure)
  return {started:true}
}

const subset=process.env.RIDE_SCENES?.split(',')
const queue=clips.filter(c=>!subset||subset.includes(c.route)||subset.includes(String(c.s)))
if(!queue.length)throw Error('No selected scenes')
let ready=false,last
const report=[]
try{
  run('task','start','브라우저에서 실제 프레임 간격과 GPU 처리 시간 측정')
  for(const clip of queue){
    if(last!==clip.route){scene(clip.route);last=clip.route}
    sample(begin,clip,level,width,frames)
    // A different background render can temporarily hide this agent tab.
    // Only activate our own loopback test, never another tab in the browser.
    let interrupted=0
    for(;;){
      run('wait','js=!!window.lab?.metrics||document.hidden','--timeout','41000')
      if(run('eval','!!window.lab?.metrics')==='true')break
      const own=run('tabs').split('\n').find(x=>x.includes('127.0.0.1:')&&x.endsWith('labAudit='+process.pid))
      const tab=own?.match(/\[(\d+)\]/)?.[1]
      if(!tab||++interrupted>3)throw Error('No foreground animation frames. Close other audit tabs and retry.')
      run('use',tab)
      run('wait','js=!document.hidden','--timeout','3200')
    }
    const row=sample(lab=>lab.metrics)
    if(row.error||!row.visible)throw Error(row.error||'Invalid movement')
    console.error(clip.route,clip.s,row.viewport.join('x'),'GPU',row.gpuMs?.median,
      'CPU',row.cpuMs.median,'RAF',row.rafMs.median,'p95',row.rafMs.p95,'hidden',row.hidden)
    report.push({route:clip.route,start:clip.s,pov:clip.pov,...row})
  }
  ready=true
  console.log(JSON.stringify({width,level,frames,report},null,2))
}finally{
  try{run('task','done',ready?'렌더링 측정을 마쳤습니다.':'렌더링 측정 중 오류를 확인했습니다.')}catch{}
  try{run('release')}catch{}
}
