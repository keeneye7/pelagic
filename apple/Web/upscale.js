import {padTrainer} from './power.js'
import {powerLifetime} from '../../src/trainer.js'
import {FrameMotion} from './motion.js'
import {DrawStream} from './draw.js'
import {Pacing,balanced,quality,endurance,displayModes,displayLine} from './pacing.js'
// Only the packaged app binds this presentation layer. The DOM and the
// rider editor remain independent of the internal Metal render size.
const storage='pelagic.metal.v1'
export function createUpscaler(config){
  const {supported,qa,direct}=config
  const scales=[1,quality.scale,balanced.scale,.5]
  if(config.flow&&config.native&&supported)scales.push(endurance)
  const stats={renders:0,sent:0,accepted:0,missed:0,copyMs:0,postMs:0,reason:'',marks:{}}
  const css=document.createElement('style')
  css.textContent='body.pelagic-fx:not(.studio-open){background:transparent!important}body.pelagic-fx:not(.studio-open)>#ride{opacity:0!important}'
  document.head.append(css)
  const pacing=new Pacing()
  let heat=config.thermal??0,menuStart=0
  pacing.pressure(heat)
  const experiments=new Map()
  // Keep explicit choices across upgrades. Default to the lower draw rate
  // only where the native driver can supply intermediate frames.
  let mode=scales[4]?4:3
  try{const saved=localStorage.getItem(storage);if(saved!==null&&scales[Number(saved)])mode=Number(saved)}catch{}
  if(qa&&scales[config.mode])mode=config.mode
  let stream=null,studioRenderer=null,rideRenderer=null,link=null
  let queuedTime=0,blockedTime=0,completed=-1
  let active=false,gl,w=0,h=0,slots=[],bytes,inflight=0,timer=0,generation=0,drops=0
  let onError=()=>{},onRecovery=()=>{},probe
  const motion=new FrameMotion()
  let inRide=false,localLaunch=false,newDeparture=false
  const flowing=()=>!!(mode===4&&active&&stream&&inRide&&heat<2)
  let tick=0,work=0,report=null
  // A final Metal command may finish after the canvas has moved to the
  // rider or course editor. It must not obscure the embedded preview.
  const visibility=visible=>document.body.classList.toggle('pelagic-fx',visible&&!stream?.editing)
  function reset(){
    motion.reset()
    clearTimeout(timer);timer=0
    generation++
    visibility(false)
    for(const slot of slots){
      if(slot.sync)gl.deleteSync(slot.sync)
      if(slot.pbo)gl.deleteBuffer(slot.pbo)
    }
    slots=[];bytes=null;w=h=0
  }
  function disableFlow(){
    if(scales.length>4)scales.pop()
    motion.reset()
    if(mode!==4)return
    mode=3;pacing.restart()
    queueMicrotask(onError)
  }
  function fallback(reason){
    stats.reason=String(reason)
    active=false
    mode=0
    reset()
    queueMicrotask(onError)
  }
  function missed(){
    stats.missed++
    if(!document.hidden&&++drops>=18)fallback('stalled')
  }
  function send(){
    const id=generation,now=qa?performance.now():0
    inflight++
    // Fetch copies this BufferSource synchronously. Reuse the same array
    // for the next submission and cap outstanding copies to bound memory.
    fetch('/frame/'+w+'/'+h+'/'+(++stats.sent),{method:'POST',body:bytes}).then(r=>{
      if(id!==generation)return
      if(r.status===200){
        if(qa)stats.postMs+=performance.now()-now
        if(!document.body.classList.contains('pelagic-fx'))visibility(true)
        stats.accepted++
        drops=0
      }else if(r.status===202)missed()
      else fallback('transfer '+r.status)
    }).catch(e=>{if(id===generation)fallback(e)}).finally(()=>{inflight--})
  }
  function pump(){
    clearTimeout(timer);timer=0
    if(!active||!slots.length)return
    const ready=slots.filter(s=>s.sync).sort((a,b)=>b.id-a.id)
    let submitted=false
    for(const slot of ready){
      const state=gl.clientWaitSync(slot.sync,0,0)
      if(state===gl.WAIT_FAILED){fallback('fence');return}
      if(state===gl.TIMEOUT_EXPIRED){
        if(performance.now()-slot.at>4000&&!document.hidden){fallback('GPU timeout');return}
        continue
      }
      if(inflight>=2&&!submitted)continue
      gl.deleteSync(slot.sync);slot.sync=null
      if(submitted){stats.missed++;continue}
      const begin=qa?performance.now():0
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER,slot.pbo)
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,bytes)
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
      if(qa)stats.copyMs+=performance.now()-begin
      send();submitted=true
    }
    if(slots.some(s=>s.sync)){
      timer=setTimeout(()=>{try{pump()}catch(e){fallback(e)}},8)
    }
  }
  function present(renderer,optics,origin){
    stats.renders++
    if(stream){
      stream.scale=active
      if(flowing()){
        if(!motion.write(renderer,optics,origin,stream))disableFlow()
      }else motion.reset()
      stream.present()
      return
    }
    if(!active)return
    try{
      gl=renderer.getContext()
      const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
      if(width<64||height<64)return
      if(w!==width||h!==height){
        reset()
        w=width;h=height
        bytes=new Uint8Array(w*h*4)
        if(!direct){
          for(let i=0;i<3;i++){
            const pbo=gl.createBuffer()
            if(!pbo){fallback('out of buffers');return}
            gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo)
            gl.bufferData(gl.PIXEL_PACK_BUFFER,bytes.length,gl.STREAM_READ)
            slots.push({pbo,sync:null})
          }
          gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
        }
      }
      if(direct){
        if(inflight>=2){missed();return}
        const begin=qa?performance.now():0
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
        if(qa)stats.copyMs+=performance.now()-begin
        send()
        return
      }
      pump()
      if(!active)return
      const slot=slots.find(s=>!s.sync)
      if(!slot){missed();return}
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER,slot.pbo)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,0)
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
      slot.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
      if(!slot.sync){fallback('sync');return}
      slot.id=stats.renders
      slot.at=performance.now()
      gl.flush()
      if(!timer)timer=setTimeout(()=>{try{pump()}catch(e){fallback(e)}},8)
    }catch(e){
      if(gl)gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
      fallback(e)
    }
  }
  return {
    trainer:qa&&!config.simulated?()=>null:change=>(link=padTrainer(change)),
    riding(active,fresh=false,local=false){
      inRide=active
      if(active&&newDeparture){fresh=true;newDeparture=false}
      // Pausing must preserve a newly detected outage until fresh samples
      // arrive and the user explicitly elects to start or resume.
      if(active&&link)link.signalGap=false
      queuedTime=blockedTime=0
      completed=-1
      localLaunch=!!(active&&fresh&&local&&stream?.backlog)
      motion.reset()
      if(fresh)report=null
      webkit.messageHandlers.power.postMessage({op:'ride',active,fresh})
    },
    // The worker owns ordered resource updates. Do not submit a third
    // frame to a full queue, even when the 250 ms UI timeout has passed.
    // Physics, power checks and the HUD still tick. Only the next picture
    // consumes the accumulated display delta.
    presentation(dt,raw=dt){
      if(stream&&!stream.failed&&stream.backlog>=2){
        const done=stats.accepted+stats.missed
        if(completed!==done){blockedTime=0;completed=done}
        blockedTime+=raw
        queuedTime+=dt
        if(qa)stats.queueSkips=(stats.queueSkips||0)+1
        return {draw:false,dt:0,stalled:blockedTime*1000>=powerLifetime}
      }
      const span=queuedTime+dt
      queuedTime=blockedTime=0
      if(span>=.08)motion.reset()
      return {draw:true,dt:span,stalled:false}
    },
    rideDelta(dt,elapsed,trainer=null){
      // Display silence is not a lost power meter. Drop a bounded visual
      // gap without billing the last wattage to the entire skipped interval.
      // A real input gap, suspension or the native watchdog still stops us.
      if(inRide&&trainer&&dt>1&&dt*1000<powerLifetime&&!trainer.signalGap&&trainer.read().valid){
        motion.reset()
        if(qa)stats.gapResets=(stats.gapResets||0)+1
        return 0
      }
      // WebKit may block while the first moving Metal scene uploads,
      // even after the menu drawable is ready. Discard at most one cold
      // gap during the first 250 ms of an offline, trainer-free start.
      // A pause, resume or a longer stall keeps the normal stale guard.
      if(!localLaunch)return dt
      if(elapsed>=.25||!stream)localLaunch=false
      if(!localLaunch||dt<=.25)return dt
      localLaunch=false
      if(dt>3.5)return dt
      if(qa)stats.marks.coldGap=Math.round(dt*1000)
      return 0
    },
    report(ko,summary=false){
      return '<small class="ride-display" id="ride-display"'+(summary?' data-summary':'')+'>'+displayLine(report,ko,summary)+'</small>'
    },
    createContext(canvas){
      if(!config.native)return null
      try{
        stream=new DrawStream(canvas,stats,()=>visibility(true),err=>{
          stats.reason=err
          if(qa)webkit.messageHandlers.probe.postMessage({nativeError:err})
          queueMicrotask(()=>{
            if(!stream)return
            const closed=stream
            stream=null
            disableFlow()
            closed.close()
            reset()
            stats.backend='WebGL'
            rideRenderer=null
            onRecovery(studioRenderer)
          })
        })
        stats.backend='Metal'
        return stream
      }catch(e){
        disableFlow()
        stats.reason=String(e)
        if(qa)webkit.messageHandlers.probe.postMessage({nativeError:String(e)})
        return null
      }
    },
    get native(){return !!stream},
    async firstScene(){
      // The initial native packet resolves on command completion. This
      // runs before polling input or starting a ride. Avoid wedging the
      // UI if a backgrounded WebView cannot obtain its first drawable.
      if(!stream||stats.accepted||!stream.backlog)return
      let timer
      try{
        await Promise.race([stream.chain,new Promise(end=>{timer=setTimeout(end,3500)})])
        if(qa)stats.marks.firstScene=Math.round(performance.now())
      }finally{clearTimeout(timer)}
    },
    // Korea also departs via resume(), sometimes after the pairing sheet.
    home(){menuStart=performance.now();newDeparture=true;report=null},
    menuInterval(now){
      const elapsed=now-menuStart
      return heat>=2||elapsed>35000?Infinity:heat||elapsed>9500?240:79
    },
    get menuDelta(){return .25},
    get critical(){return heat>=3},
    defer(ms,screen,panel){
      if(heat>=3&&(screen==='ride'||screen==='preview'||panel==='rider')){
        globalThis.pelagicSuspend?.()
        return true
      }
      // Leave input and DOM events unblocked. Half refresh on a hot device
      // or an idle character sheet, with full elapsed time in the next tick.
      if((heat>=2||panel==='rider'||flowing())&&ms>0&&ms<29)return true
      return false
    },
    busy(){
      if(qa)tick=performance.now()
      return stream&&!stream.failed&&stream.backlog>=2
    },
    editor(g,open){
      if(!stream)return
      stream.editing=open
      if(open){
        rideRenderer=g.ren
        studioRenderer??=g.makeRenderer(g.canvas)
        g.ren=studioRenderer
      }else if(rideRenderer){
        g.ren=rideRenderer
        rideRenderer=null
      }
    },
    choices(ko){return displayModes(ko,scales.length>4)},
    hint(ko){
      if(heat>=2)return ko?'기기를 식히는 동안 최대 30fps':'Cooling down · up to 30 fps'
      if(mode===4)return ko?'30fps 렌더링 · 보간으로 최대 60fps':'30 fps rendering · up to 60 fps with interpolation'
      return ko?'60fps 목표 · 발열에 따라 자동 조절':'Targets 60 fps · adapts to heat'
    },
    get mode(){return mode},
    get active(){return active},
    setMode(key){
      if(!scales[key])return
      mode=key;motion.reset();pacing.restart()
      if(!qa)try{localStorage.setItem(storage,String(mode))}catch{}
    },
    restart(){pacing.restart()},
    sample(dt){
      if(qa&&probe){
        const now=performance.now()
        if(dt>.04){
          const trace=stats.gaps??=[]
          const {station,triangles,draws,elapsed}=probe()
          trace.push({ms:Math.round(dt*1000),work,elapsed:+elapsed.toFixed(2),station,triangles,draws,tier:pacing.tier,backlog:stream?.backlog})
          trace.sort((a,b)=>b.ms-a.ms)
          if(trace.length>6)trace.pop()
        }
        work=+(now-tick).toFixed(1)
      }
      if(!active||!stream||mode!==3||config.tweak.scale)return false
      if(!pacing.sample(dt))return false
      if(qa)stats.adjustments=(stats.adjustments||0)+1
      return true
    },
    profile(wet){
      if(!stream)return null
      let next=!active?null:mode===1?quality:mode===2?balanced:pacing.profile(wet,mode===4)
      if(qa&&next&&mode===3){
        if(!experiments.has(next))experiments.set(next,{...next,...config.tweak})
        next=experiments.get(next)
      }
      stream.limit(next?.aniso??8)
      if(qa)stats.profile=next
      return next
    },
    supported,present,reset,diagnose:qa,
    mark(name){if(qa)stats.marks[name]=Math.round(performance.now())},
    bind(fail,state,recover,suspend){
      if(qa)probe=state
      globalThis.pelagicRideReport=summary=>{
        report=summary
        const node=document.getElementById('ride-display')
        if(node)node.textContent=displayLine(report,document.documentElement.lang==='ko',node.hasAttribute('data-summary'))
      }
      globalThis.pelagicDisableFlow=disableFlow
      globalThis.pelagicSuspend=suspend
      globalThis.pelagicThermal=value=>{
        const old=heat
        heat=value
        if(heat>=3)suspend()
        const adjust=pacing.pressure(value)
        if(old!==value||adjust&&active&&stream&&mode===3)fail()
      }
      onError=fail
      onRecovery=recover
      if(qa)globalThis.pelagicProbe=()=>({...stats,active,mode,heat,tier:pacing.tier,...state()})
    },
    scale(quality){
      const next=supported&&quality===3&&mode>0
      if(!next&&active)reset()
      active=next
      if(qa&&active&&config.tweak.scale)return config.tweak.scale/100
      if(stream&&active&&mode===3)return pacing.scale
      return active?scales[mode]:1
    }
  }
}
