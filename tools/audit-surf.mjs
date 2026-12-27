#!/usr/bin/env node
// Pelagic development server only. No trainer, exported browser data,
// screen recording or external media. Save stdout to keep the report.
import {execFileSync} from 'node:child_process'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
import {parseArgs} from 'node:util'
const {values:args}=parseArgs({options:{
  port:{type:'string',default:'5173'},help:{type:'boolean'}
}})
if(args.help){
  console.log('node tools/audit-surf.mjs --port 5173 > surf-report.json')
  process.exit()
}
const port=Number(args.port)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Expected a loopback port')
const base='http://127.0.0.1:'+port
const response=await fetch(base+'/',{redirect:'error'})
if(!response.ok||!(await response.text()).includes('/src/main.js'))throw Error('Start Pelagic with npm run dev')
const cli=process.env.NABITAB_BIN||resolve(homedir(),'.nabitab','nabitab')
const space=process.env.PELAGIC_AUDIT_SPACE||'pelagic-wave-lab-'+process.pid
const run=(...params)=>execFileSync(cli,['--space',space,...params],{
  encoding:'utf8',timeout:45000,maxBuffer:2<<20
}).trim()
function scene(route){
  run('go',base+'/?route='+route+'&waterAudit='+process.pid)
  run('wait','js=!!window.lab||!!window.pelagicError','--timeout','16000')
  const start=run('eval','location.origin===' + JSON.stringify(base)+'&&window.lab?"ok":window.pelagicError')
  if(start!=='ok')throw Error('Could not prepare scene. '+start.slice(0,180))
}
function sample(fn,...params){
  const expression='('+fn.toString()+')(window.lab,...'+JSON.stringify(params)+')'
  return JSON.parse(run('eval',expression))
}

function crossings(lab,level){
  const {ride,g}=lab
  lab.fixed=true
  g.reduced=false
  g.level=level
  g.cam.aspect=16/9
  g.optics.resize(864/devicePixelRatio,486/devicePixelRatio,level)
  g.companion=ride.companion=false
  ride.collect=g.effects.collect=false
  const gl=g.ren.getContext(),errors=[]
  let frames=0
  for(const sky of [0,1,2])for(const pov of [0,1,2]){
    ride.skyMode=sky
    g.pov=pov
    for(const s of [10781,10820,11314,14603,16758,16792,16800,16868]){
      ride.seek(s)
      g.clock=1.76
      ride.watts=224
      ride.lane=1.65
      ride.speed=ride.guide.speed=16
      ride.rpm=81
      ride.launched=true
      ride.crank=.64
      g.render(ride,0)
      const error=gl.getError()
      if(error||lab.shaderError)errors.push({s,sky,pov,error,shader:lab.shaderError.slice(0,140)})
      frames++
    }
  }
  return {level,frames,errors}
}

// Freeze the camera in world space and keep the board at rest. Sample the
// upper-left wave region independently of the rider and any moving controls.
function fixedWater(lab){
  const {ride,g}=lab
  lab.fixed=true
  g.reduced=false
  g.level=2
  g.cam.aspect=16/9
  g.optics.resize(960/devicePixelRatio,540/devicePixelRatio,2)
  g.pov=2
  g.clock=1
  g.companion=ride.companion=false
  ride.collect=g.effects.collect=false
  ride.skyMode=0
  ride.speed=ride.watts=ride.rpm=0
  ride.seek(765)
  ride.crank=1.1
  g.render(ride,0)
  const camera=g.cam.clone(),ocean=g.world.ocean,original=ocean.prepare
  const cv=document.createElement('canvas')
  cv.width=96
  cv.height=54
  const ctx=cv.getContext('2d',{willReadFrequently:true})
  const delta=[]
  let prev,drift=0
  try{
    ocean.prepare=(cam,...args)=>{cam.copy(camera);original.call(ocean,cam,...args)}
    for(let i=0;i<180;i++){
      g.render(ride,1/20)
      const moved=!g.cam.position.equals(camera.position)||!g.cam.quaternion.equals(camera.quaternion)
      if(moved||ride.s!==765||ride.speed!==0)drift++
      ctx.drawImage(g.canvas,0,0,g.canvas.width*.36,g.canvas.height*.42,0,0,96,54)
      const frame=ctx.getImageData(0,0,96,54).data
      if(prev){
        let total=0
        for(let j=0;j<frame.length;j+=4){
          total+=Math.abs(.2126*(frame[j]-prev[j])+.7152*(frame[j+1]-prev[j+1])+.0722*(frame[j+2]-prev[j+2]))
        }
        delta.push(total/(96*54))
      }
      prev=frame
    }
  }finally{ocean.prepare=original}
  delta.sort((a,b)=>a-b)
  return {seconds:9,frames:180,drift,medianLumaDelta:delta[89],p95LumaDelta:delta[170],
    error:g.ren.getContext().getError(),shader:lab.shaderError.slice(0,140)}
}

async function frameCost(lab,pov){
  const {ride,g}=lab,gl=g.ren.getContext()
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  if(!ext)return {pov,skipped:'timer queries unavailable'}
  lab.fixed=true
  g.level=2
  g.reduced=false
  g.cam.aspect=16/9
  g.optics.resize(1920/devicePixelRatio,1080/devicePixelRatio,2)
  g.pov=pov
  g.clock=1.5
  g.companion=ride.companion=true
  ride.collect=g.effects.collect=false
  ride.speed=16
  ride.skyMode=0
  ride.reference=165
  ride.seek(765)
  ride.acc=ride.time=ride.ticks=ride.energy=0
  ride.launched=true
  const render=()=>{ride.step(1/60,{watts:165});g.render(ride,1/60)}
  for(let i=0;i<4;i++)render()
  const queries=[]
  try{
    for(let i=0;i<72;i++){
      const q=gl.createQuery()
      queries.push(q)
      gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
      try{render()}finally{gl.endQuery(ext.TIME_ELAPSED_EXT)}
    }
    gl.flush()
    const ready=()=>gl.getQueryParameter(queries.at(-1),gl.QUERY_RESULT_AVAILABLE)
    for(let i=0;i<96&&!ready();i++)await new Promise(done=>setTimeout(done,25))
    if(!ready()||gl.getParameter(ext.GPU_DISJOINT_EXT))return {pov,skipped:'timing interrupted'}
    const ms=queries.map(q=>gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6).sort((a,b)=>a-b)
    return {pov,width:g.canvas.width,height:g.canvas.height,frames:ms.length,
      medianGpuMs:(ms[35]+ms[36])*.5,p90GpuMs:ms[64],
      triangles:g.ren.info.render.triangles,calls:g.ren.info.render.calls,
      error:gl.getError(),shader:lab.shaderError.slice(0,140)}
  }finally{queries.forEach(q=>gl.deleteQuery(q))}
}

let passed=false
try{
  run('task','start','서핑 전환, 정지 수면, GPU 렌더링 검증')
  scene('voyage')
  const crossingsByLevel=[0,1,2,3].map(level=>sample(crossings,level))
  scene('surf')
  const still=sample(fixedWater)
  const gpu=[0,1,2].map(pov=>sample(frameCost,pov))
  passed=!crossingsByLevel.some(row=>row.errors.length)&&!still.drift&&!still.error&&!still.shader
    &&still.medianLumaDelta>.2&&!gpu.some(row=>row.error||row.shader)
  console.log(JSON.stringify({passed,crossingsByLevel,still,gpu},null,2))
  if(!passed)process.exitCode=1
}finally{
  try{run('task','done',passed?'수면과 시점별 전환 검증을 마쳤습니다.':'서핑 검증 결과에 추가 확인이 필요합니다.')}catch{}
  try{run('release')}catch{}
}
