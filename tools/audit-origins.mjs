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
  console.log('node tools/audit-origins.mjs --port 5173 > origin-report.json')
  process.exit()
}
const port=Number(args.port)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Expected a loopback port')
const base='http://127.0.0.1:'+port
const response=await fetch(base+'/',{redirect:'error'})
if(!response.ok||!(await response.text()).includes('/src/main.js'))throw Error('Start Pelagic with npm run dev')
const cli=process.env.NABITAB_BIN||resolve(homedir(),'.nabitab','nabitab')
const space=process.env.PELAGIC_AUDIT_SPACE||'pelagic-wrap-lab-'+process.pid
const run=(...params)=>execFileSync(cli,['--space',space,...params],{
  encoding:'utf8',timeout:45000,maxBuffer:2<<20
}).trim()
function scene(route){
  run('go',base+'/?route='+route+'&originAudit='+process.pid)
  run('wait','js=!!window.lab||!!window.pelagicError','--timeout','16000')
  const start=run('eval','location.origin===' + JSON.stringify(base)+'&&window.lab?"ok":window.pelagicError')
  if(start!=='ok')throw Error('Could not prepare scene. '+start.slice(0,180))
}
function sample(fn,...params){
  const expression='('+fn.toString()+')(window.lab,...'+JSON.stringify(params)+')'
  return JSON.parse(run('eval',expression))
}

// At 92.16 km, the travelling field wraps. Hold time and lighting
// constant, isolate a 2 mm crossing and compare against a nearby control.
// Differences include silhouettes and mip changes as well as cloud detail.
function measure(lab,s,pov,skyMode,clock=false){
  const {ride,g}=lab
  if(!lab.fixed){
    lab.fixed=true
    g.reduced=false
    g.companion=ride.companion=false
    ride.collect=g.effects.collect=false
    g.level=2
    g.cam.aspect=16/9
    g.optics.resize(960/devicePixelRatio,540/devicePixelRatio,g.level)
  }
  g.pov=pov
  g.clock=10.71
  ride.speed=16
  ride.watts=187
  ride.crank=.4
  ride.skyMode=skyMode
  const gl=g.ren.getContext(),w=g.canvas.width,h=g.canvas.height
  const n=Math.floor(h*.42)*w
  function render(t){
    if(clock){
      g.clock=t
      g.optics.cameraFlow.last=t
    }
    ride.seek(clock?184320:t)
    g.render(ride,0)
    const value=new Uint8Array(4*w*h)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,value)
    const error=gl.getError()
    if(error||lab.shaderError||gl.isContextLost())throw Error('WebGL '+error+' '+lab.shaderError)
    return value
  }
  function fraction(a,b){
    let top=0,total=0,mad=0
    for(let i=0;i<a.length;i+=4){
      const diff=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
      mad+=diff
      if(diff>20){total++;if(i>=a.length-4*n)top++}
    }
    return [100*top/n,100*total/(w*h),mad/(w*h)].map(x=>+x.toFixed(5))
  }
  const step=clock?.0001:.001
  render(s-step*3)
  const prev=render(s-step*3),left=render(s-step),right=render(s+step),after=render(s+step*3)
  return {s,pov,skyMode,axis:clock?'seconds':'metres',
    before:fraction(prev,left),across:fraction(left,right),after:fraction(right,after)}
}
let passed=false
try{
  run('task','start','장거리 지형과 구름 전환 경계 검증')
  const rows=[]
  for(const [route,places,povs] of [
    ['voyage',[92160,368640],[0]],['sky',[92160],[0]],['surf',[1008,3168,16416,184320,9216000,921600000],[0,2]],
    ['voyage',[10944,14040],[2]]
  ]){
    scene(route)
    for(const s of places)for(const pov of povs)for(const skyMode of [3,2]){
      const row={route,...sample(measure,s,pov,skyMode)}
      rows.push(row)
      console.error(route,s,pov,skyMode,row.across.join(' '))
    }
  }
  // Compare exact float rounding thresholds and both sides of every
  // independent short clock. No need to keep the browser open for days.
  scene('surf')
  const times=[11520.00048828125,21600.0009765625,43200.001953125,86400.00390625,
    172800.0078125,576000.03125,500,1500,Math.PI*1000,Math.PI*3000,
    1000/2.43,3000/2.43,1000/.376,3000/.376]
  for(const at of times)for(const pov of [0,1,2])for(const skyMode of [3,2]){
    rows.push({route:'surf',...sample(measure,at,pov,skyMode,true)})
  }
  // Some ripples are much smaller than a pixel. Check for large discontinuities,
  // with a tolerance relative to the local rate of change at each location.
  const warnings=rows.filter(r=>r.across[0]>.8+Math.max(r.before[0],r.after[0])*3||
    r.across[1]>1.4+Math.max(r.before[1],r.after[1])*3)
  passed=!warnings.length
  console.log(JSON.stringify({passed,units:['upper 42% pixels over 20 (percent)','all pixels over 20 (percent)',
    'mean max RGB difference in levels, 0..255'],rows,warnings},null,2))
  if(!passed)process.exitCode=1
}finally{
  try{run('task','done',passed?'장거리 경계 비교를 마쳤습니다.':'경계 불연속이 있어 장면 확인이 필요합니다.')}catch{}
  try{run('release')}catch{}
}
