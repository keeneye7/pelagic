#!/usr/bin/env node
// Fixed cadence render measurements, never a claim about presentation FPS.
// No trainer, pairing or ride persistence operations.
import {run,scene,sample} from './local-lab.mjs'

const probes={
  nyc:[2354,4685,5140],
  seoul:[1140,3270,7080],
  tokyo:[1700,2460,3275],
  zion:[2554,5460,7250],
  yosemite:[3210,5400,12600]
}
function setup(lab,level,station,pov,light){
  const {g,ride}=lab
  lab.fixed=true
  g.level=level;g.reduced=false
  g.cam.aspect=16/9
  g.optics.resize(1920/devicePixelRatio,1080/devicePixelRatio,level)
  const clip={route:ride.route.mode,s:station,pov,seconds:3,speed:11,watts:190,t:4.1,companion:true,light}
  lab.setupTake(ride,g,clip)
  g.render(ride,0)
  for(let i=0;i<4;i++){ride.step(1/60,{watts:190});g.render(ride,1/60)}
  const gl=g.ren.getContext(),error=gl.getError(),shader=lab.shaderError
  const info=g.ren.info
  return {station,pov,level,light,resolution:[g.canvas.width,g.canvas.height],
    shader,error,primitives:info.render.triangles,calls:info.render.calls,geometries:info.memory.geometries,
    textures:info.memory.textures}
}

async function measure(lab,n){
  const {ride,g}=lab,gl=g.ren.getContext()
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  if(!timer)return {skipped:'No GPU timer'}
  const queries=[],cpu=[]
  try{
    for(let i=0;i<n;i++){
      const q=gl.createQuery()
      queries.push(q);gl.beginQuery(timer.TIME_ELAPSED_EXT,q)
      try{
        const start=performance.now()
        ride.step(1/60,{watts:190});g.render(ride,1/60)
        cpu.push(performance.now()-start)
      }finally{gl.endQuery(timer.TIME_ELAPSED_EXT)}
    }
    gl.flush()
    const ready=()=>gl.getQueryParameter(queries.at(-1),gl.QUERY_RESULT_AVAILABLE)
    for(let i=0;i<160&&!ready();i++)await new Promise(done=>setTimeout(done,25))
    if(!ready()||gl.getParameter(timer.GPU_DISJOINT_EXT))return {skipped:'Timer disjoint or interrupted'}
    const ms=queries.map(q=>gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6).sort((a,b)=>a-b)
    cpu.sort((a,b)=>a-b)
    const report=values=>({median:(values[n/2-1]+values[n/2])*.5,p90:values[Math.ceil(.9*n)-1],max:values[n-1]})
    return {frames:n,gpuMs:report(ms),cpuSubmitMs:report(cpu),glError:gl.getError(),shaderError:lab.shaderError}
  }finally{queries.forEach(q=>gl.deleteQuery(q))}
}

let passed=true
try{
  run('task','start','새 코스 5곳의 GPU 비용과 화질 단계별 렌더링 검사')
  const tests=[]
  const rapid=process.env.PELAGIC_FAST==='1'
  for(const [route,points] of Object.entries(probes)){
    if(process.env.PELAGIC_ROUTE&&route!==process.env.PELAGIC_ROUTE)continue
    scene(route)
    const timeline=rapid?[[points[0],1,2,0],[points[1],0,2,0]]:
      [[points[0],1,2,0],[points[1],0,2,0],[points[2],2,2,0],[points[1],1,0,2],[points[1],0,1,1],[points[1],2,3,3]]
    for(const [at,pov,quality,light] of timeline){
      const info=sample(setup,quality,at,pov,light)
      const result=sample(measure,rapid?36:72)
      if(info.error||info.shader||result.glError||result.shaderError)passed=false
      tests.push({route,...info,...result})
      console.error(route,at,quality,info.calls,info.primitives,result.gpuMs?.median.toFixed(2)??result.skipped)
    }
  }
  if(!tests.length)throw Error('No course matched')
  console.log(JSON.stringify({passed,method:'EXT_disjoint_timer_query_webgl2, 1/60 simulation steps, no swap interval',tests},null,2))
  if(!passed)process.exitCode=1
}finally{
  try{run('task','done','코스별 GPU 검사 종료')}catch{}
  try{run('release')}catch{}
}
