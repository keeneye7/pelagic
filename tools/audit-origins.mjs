#!/usr/bin/env node
// Pelagic development server only. No trainer, exported browser data,
// screen recording or external media. Save stdout to keep the report.
import {run,scene,sample} from './local-lab.mjs'
import {boundaries} from '../skills/ride-studio/scripts/audit-continuity.mjs'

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
  const {warnings}=boundaries(rows)
  passed=!warnings.length
  console.log(JSON.stringify({passed,units:['upper 42% pixels over 20 (percent)','all pixels over 20 (percent)',
    'mean max RGB difference in levels, 0..255'],rows,warnings},null,2))
  if(!passed)process.exitCode=1
}finally{
  try{run('task','done',passed?'장거리 경계 비교를 마쳤습니다.':'경계 불연속이 있어 장면 확인이 필요합니다.')}catch{}
  try{run('release')}catch{}
}
