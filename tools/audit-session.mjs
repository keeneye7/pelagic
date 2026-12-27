#!/usr/bin/env node
// Exercise the real browser-side integrator and renderer over entire tours.
// Only renders snapshots separated by 3 s. This is not an FPS or wall clock test.
import {execFileSync} from 'node:child_process'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
import {parseArgs} from 'node:util'
const {values:args}=parseArgs({options:{
  port:{type:'string',default:'5173'},laps:{type:'string',default:'3'},help:{type:'boolean'}
}})
if(args.help){
  console.log('node tools/audit-session.mjs --port 5173 --laps 3 > journey.json')
  process.exit()
}
const port=Number(args.port),laps=Number(args.laps)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Expected a loopback port')
if(!Number.isInteger(laps)||laps<1||laps>10)throw Error('Use 1..10 laps')
const base='http://127.0.0.1:'+port
const response=await fetch(base+'/',{redirect:'error'})
if(!response.ok||!(await response.text()).includes('/src/main.js'))throw Error('Start Pelagic with npm run dev')
const cli=process.env.NABITAB_BIN||resolve(homedir(),'.nabitab','nabitab')
const space='pelagic-endurance-'+process.pid
const run=(...params)=>execFileSync(cli,['--space',space,...params],{
  encoding:'utf8',timeout:45000,maxBuffer:2<<20
}).trim()
function start(base){
  if(location.origin!==base||!window.lab||lab.trainer.connected)return 'Not a local development session'
  lab.fixed=true
  document.querySelector('[data-action="go"]').click()
  const {ride,g}=lab
  if(!ride.tour||lab.screen!=='ride')return 'Could not enter tour'
  ride.companion=g.companion=true
  ride.collect=g.effects.collect=false
  ride.assist=true
  ride.reference=165
  g.reduced=false
  g.level=1
  g.cam.aspect=16/9
  g.optics.resize(704/devicePixelRatio,396/devicePixelRatio,g.level)
  const gl=g.ren.getContext(),stats=g.ren.info,legs=[],loops=[]
  let frames=0,legRow,lapRow
  function segment(){
    return {lap:ride.lap,leg:ride.leg,frames:0,peak:{}}
  }
  function sample(row){
    const {geometries,textures}=stats.memory
    const end={geometries,textures,programs:stats.programs.length,
      coastChunks:g.world.chunks.size,parkChunks:g.freeride?.parts.size??0,staged:g.staging.ready.size}
    row.frames++
    for(const [key,value] of Object.entries(end))row.peak[key]=Math.max(row.peak[key]||0,value)
    row.end=end
    row.elapsed=ride.time
    row.meters=Math.round(ride.distance)
  }
  lab.lapAudit=(laps,batch)=>{
    if(!lab.fixed||lab.ride!==ride)throw Error('Session changed')
    for(let i=0;i<batch&&ride.lap<laps;i++){
      if(!lapRow||lapRow.lap!==ride.lap){lapRow=segment();delete lapRow.leg;loops.push(lapRow)}
      if(!legRow||legRow.leg!==ride.leg){legRow=segment();legs.push(legRow)}
      // Alternate cameras and lighting. Force reverse surf coverage in each loop.
      const surf=!ride.mountain&&ride.r.surf>.1
      g.pov=surf?2:Math.floor(ride.time/63)%3
      ride.skyMode=Math.floor(ride.time/123)%4
      g.render(ride,3)
      g.prepareLeg(ride,3)
      // Run the ordinary per-frame preparation queue between sparse samples.
      for(let j=0;j<30&&g.staging.pending?.length;j++)g.staging.step(.05)
      const error=gl.getError()
      if(error||gl.isContextLost()||lab.shaderError)throw Error('WebGL '+error+' '+lab.shaderError)
      if(![...g.cam.matrixWorld.elements,...g.cam.projectionMatrix.elements,
        ...g.hero.root.matrixWorld.elements,ride.s,ride.speed,ride.distance,ride.watts].every(Number.isFinite))
        throw Error('Non-finite transform or travel at '+ride.time)
      if(g.world.chunks.size>38||g.freeride?.parts.size>17||g.staging.ready.size>27)throw Error('Chunk budget exceeded at '+ride.time)
      sample(legRow);sample(lapRow)
      const initial=ride.distance
      for(let j=0;j<3;j++)ride.step(1,{watts:156})
      ride.events.length=0
      if(!(ride.distance>initial)||ride.time>11000*laps)throw Error('Tour stalled at '+ride.time)
      frames++
    }
    const row={frames,lap:ride.lap,leg:ride.leg,seconds:ride.time,meters:Math.round(ride.distance),samples:ride.samples.length}
    if(ride.lap>=laps){
      g.render(ride,0)
      const error=gl.getError()
      if(error||gl.isContextLost()||lab.shaderError)throw Error('Final render failed')
      const passed=legs.length===7*laps&&loops.length===laps&&ride.samples.length===ride.time&&ride.stats.avgPower===156
      return JSON.stringify({...row,passed,avgPower:ride.stats.avgPower,intervalSeconds:3,loops,legs})
    }
    return JSON.stringify(row)
  }
  return 'ready'
}
let passed=false
try{
  run('task','start','그랜드 투어 장거리 전환과 렌더링 자원 확인')
  run('go',base+'/?route=tour&endurance='+process.pid)
  run('wait','js=!!window.lab||!!window.pelagicError','--timeout','20000')
  const status=run('eval','('+start.toString()+')('+JSON.stringify(base)+')')
  if(status!=='ready')throw Error(status.slice(0,240))
  let last=''
  for(;;){
    const row=JSON.parse(run('eval','lab.lapAudit('+laps+',64)'))
    const id=row.lap+'-'+row.leg
    if(id!==last)console.error('Lap/leg '+id+' · '+row.meters+' m · '+row.frames+' frames')
    last=id
    if(row.lap<laps)continue
    passed=row.passed
    console.log(JSON.stringify(row,null,2))
    if(!passed)process.exitCode=1
    break
  }
}finally{
  try{run('task','done',passed?'장거리 주행과 렌더링 자원 확인을 마쳤습니다.':'장거리 주행에 추가 확인이 필요합니다.')}catch{}
  try{run('release')}catch{}
}
