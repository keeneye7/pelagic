#!/usr/bin/env node
// Follow the real demo button from rest. Keep the browser's normal frame
// loop, DOM instruments and default quality controller. Use a fresh dev
// origin. Never pair a device, create an audio context or write a setting.
import {run,scene,sample} from './local-lab.mjs'
import {films} from '../src/atlas/films.js'

function inspect(lab,length){
  if(lab.fixed||lab.trainer.connected||lab.trainer.device||lab.screen!=='home'||document.hidden)
    throw Error('Need a visible unpaired development tab')
  if(localStorage.getItem('pelagic.settings.v1')!==null)
    throw Error('Use a fresh development port with the default settings')
  const launch=document.querySelector('button[data-action="go"]')
  if(!launch||launch.disabled)throw Error('Demo button unavailable')
  const {g}=lab,proto=lab.RideSound.prototype,unlock=proto.unlock
  try{
    proto.unlock=()=>{}
    launch.click()
  }finally{proto.unlock=unlock}
  const {ride}=lab
  if(lab.screen!=='ride'||ride.time!==0||ride.distance!==0||ride.speed!==0)
    throw Error('Need a fresh ride from rest')
  let draws=0,previousTick,previousDistance,previousSpeed,repeated=0,unchangedTick=0,eligible=0
  let maxStepError=0,errorSq=0,rawSq=0,rawMax=0,rawD,rawV,duplicateS=0,priorS
  const render=g.render
  // Sample the actual camera input, distinct from the state that feeds
  // sensors. A rAF callback can occur between any two physics ticks.
  g.render=function(view,dt,...rest){
    if(ride.time>=1.5&&previousDistance!==undefined&&dt>0&&view.speed>.5){
      eligible++
      if(ride.ticks===previousTick)unchangedTick++
      const rawErr=Math.abs((ride.distance-rawD)-dt*(ride.speed+rawV)*.5)
      rawSq+=rawErr*rawErr;rawMax=Math.max(rawMax,rawErr)
      if(Math.abs(view.s-priorS)<1e-9)duplicateS++
      const advance=view.distance-previousDistance
      if(Math.abs(advance)<1e-9)repeated++
      const err=Math.abs(advance-dt*(view.speed+previousSpeed)*.5)
      maxStepError=Math.max(maxStepError,err)
      errorSq+=err*err
    }
    draws++
    priorS=view.s;rawD=ride.distance;rawV=ride.speed
    previousDistance=view.distance;previousTick=ride.ticks;previousSpeed=view.speed
    return render.call(this,view,dt,...rest)
  }
  const station=ride.s,levels=[0,0,0,0],changes=[],gaps=[],sections=new Set(),readouts=new Set()
  const round=x=>+x.toFixed(3)
  let first,prev,lastLevel,withLight=0,worstStartup=0
  const fail=why=>window.liveReport={error:why,mode:ride.mode}
  const read=id=>document.getElementById(id)?.textContent
  window.liveReport=null
  function frame(t){
    try{
      if(document.hidden||lab.screen!=='ride'||lab.trainer.connected||lab.fixed||lab.ride!==ride)
        return fail('Demo interrupted')
      first??=t
      const wall=t-first,gap=prev===undefined?0:t-prev
      prev=t
      if(g.level!==lastLevel){
        lastLevel=g.level
        changes.push({atMs:round(wall),level:g.level,size:[g.canvas.width,g.canvas.height]})
      }
      if(wall<1500)worstStartup=Math.max(worstStartup,gap)
      else{
        if(gap>0)gaps.push(gap)
        levels[g.level]++
        if(g.optics.U.useRelight.value)withLight++
        sections.add(ride.r.ch)
        readouts.add(read('watch'))
        if(read('watts')!=='156'||!read('source')||!read('km'))return fail('Missing demo instruments')
      }
      if(wall<length*1000+1500){requestAnimationFrame(frame);return}
      const gl=g.ren.getContext()
      const summary={route:ride.mode,station,wallSeconds:round(wall/1000),seconds:round(ride.time),
        distance:round(ride.distance),power:round(ride.joules/ride.time),sampleCount:ride.samples.length,
        speedKph:round(ride.speed*3.6),sections:[...sections],distinctClockValues:readouts.size,
        sampledCallbacks:gaps.length,drawsIncludingStartup:draws,levels,withLight,changes,
        motion:{eligible,unchangedTick,repeated,duplicateS,
          rawRmsStepErrorMm:round(1000*Math.sqrt(rawSq/eligible)),rawMaxStepErrorMm:round(1000*rawMax),
          rmsStepErrorMm:round(1000*Math.sqrt(errorSq/eligible)),maxStepErrorMm:round(1000*maxStepError)},
        startupMaxMs:round(worstStartup),above25ms:gaps.filter(t=>t>25).length,
        above50ms:gaps.filter(t=>t>50).length,
        gl:gl.getError(),lost:gl.isContextLost(),shader:lab.shaderError}
      gaps.sort((a,b)=>a-b)
      const q=p=>round(gaps[Math.ceil(p*gaps.length)-1])
      Object.assign(summary,{p50:q(.5),p95:q(.95),p99:q(.99),maxMs:q(1)})
      g.render=render
      document.querySelector('button[data-action="pause"]')?.click()
      summary.paused=lab.screen==='paused'
      window.liveReport=summary
    }catch(e){fail(e.message)}
  }
  requestAnimationFrame(frame)
  return JSON.stringify(true)
}

const cases=[['nyc',3],['seoul',2],['tokyo',5],['zion',2],['yosemite',2]]
const cdp=(name,p)=>run('cdp','Emulation.'+name,JSON.stringify(p))
const checks=[],seconds=24
let passed=false
try{
  run('task','start','실제 게임의 자동 화질과 계기판을 켜고 다섯 코스 주행')
  for(const [id,index] of cases){
    scene(id+'&scene='+index)
    cdp('setFocusEmulationEnabled',{enabled:true})
    cdp('setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false})
    try{
      run('wait','js=!document.hidden&&innerWidth===1920&&innerHeight===1080','--timeout','5000')
      sample(inspect,seconds)
      run('wait','js=!!window.liveReport','--timeout','35000')
      const row=JSON.parse(run('eval','JSON.stringify(window.liveReport)'))
      if(row.error)throw Error(id+' '+row.error)
      if(row.route!==id||row.station!==films[id].shots[index-1].s)throw Error('Wrong station')
      checks.push(row)
      console.error(id,row.distance+' m',row.sampledCallbacks+' callbacks',row.p95+' ms p95',row.motion.repeated+' repeated poses')
    }finally{
      cdp('clearDeviceMetricsOverride',{})
      cdp('setFocusEmulationEnabled',{enabled:false})
    }
  }
  passed=checks.length===5&&checks.every(v=>v.paused&&!v.gl&&!v.lost&&!v.shader&&v.distance>20&&
    Math.abs(v.wallSeconds-v.seconds)<.25&&v.distinctClockValues>=seconds&&v.sampleCount>=seconds&&
    v.motion.eligible>=v.sampledCallbacks*.98&&v.motion.repeated===0&&v.motion.duplicateS===0&&v.motion.rmsStepErrorMm<2&&Math.abs(v.power-156)<.2)
  console.log(JSON.stringify({passed,seconds,watts:156,focusEmulation:true,
    method:'24 seconds after 1.5 s from rest, a real demo with DOM and default Auto, sound disabled. Browser callbacks only.',checks},null,2))
  if(!passed)process.exitCode=1
}finally{
  try{run('task','done','자동 화질과 계기판 시험을 마쳤습니다.')}finally{run('release')}
}
