import Foundation

// Enabled by explicit Xcode QA arguments only. Counts WebKit display
// callbacks only while the player is in the requested game state.
enum QA {
    // Suspend display callbacks without blocking CoreBluetooth. Then delay
    // only the WebKit delivery of live packets, preserving their native times.
    private static var trainerTiming: String {
        #if targetEnvironment(simulator)
        if Run.simulatedSensor && Run.args.contains("--late-display") {
            return #"""
            (() => {
              const raf=window.requestAnimationFrame.bind(window)
              let trial=0
              window.requestAnimationFrame=function(callback){
                if(!trial){
                  const ride=globalThis.pelagicProbe?.()
                  if(ride?.screen==='ride'&&ride.elapsed>1.2){
                    trial=performance.now()
                    const deliver=window.pelagicPower
                    window.pelagicPower=e=>{
                      if(e.type==='measurement'&&performance.now()-trial>1550)
                        setTimeout(()=>deliver(e),740)
                      else deliver(e)
                    }
                  }
                }
                const gap=trial?1200-(performance.now()-trial):0
                if(gap>0)return setTimeout(()=>raf(callback),gap)
                if(trial>0&&performance.now()-trial>5400){
                  trial=-1
                  const result=window.pelagicProbe()
                  webkit.messageHandlers.probe.postMessage({lateDisplay:result})
                  const note=document.createElement('button')
                  note.style.cssText='position:fixed;top:80px;right:30px;z-index:9999'
                  note.textContent='Timing test complete'
                  document.body.append(note)
                }
                return raf(callback)
              }
            })();
            """#
        }
        #endif
        return ""
    }
    static var script: String {
        let duration = min(600,max(4,Int(Run.option("duration") ?? "") ?? 12))
        let quality = Int(Run.option("quality") ?? "") ?? 3
        let auto = Run.args.contains("--benchmark")
        let exportCSV = Run.args.contains("--share")
        let exercise = Run.args.contains("--exercise")
        let tour = Run.args.contains("--legs")
        return trainerTiming + #"""
        (() => {
          const report = message => webkit.messageHandlers.probe.postMessage(message)
          const errors=[]
          function issue(reason) {
            if (errors.length<5) {
              errors.push(String(reason).slice(0,350))
              report({errors})
            }
          }
          addEventListener('error',e=>issue(e.message||e.target?.src||e.target?.href||'resource'),true)
          addEventListener('unhandledrejection',e=>issue(e.reason))
          let quality=\#(quality)
          try {
            const k='pelagic.settings.v1'
            const options=JSON.parse(localStorage.getItem(k)||'{}')
            if (quality>=0&&quality<=4) localStorage.setItem(k,JSON.stringify({...options,quality}))
            quality=JSON.parse(localStorage.getItem(k)).quality
          }catch(e){issue(e)}
          const route=new URLSearchParams(location.search).get('route')||'tour'
          report({engine:'WebKit',course:route,quality,stage:'launch',errors,run:Date.now()})
          const auto=\#(auto ? "true" : "false")
          const intervals=[]
          const action=key=>document.querySelector('[data-action="'+key+'"]')?.click()
          let choreography
          let index=0
          const exercise=\#(exercise ? "true":"false"),tour=\#(tour ? "true":"false")
          const probe=()=>globalThis.pelagicProbe?.()||{}
          let first,windowStart,acceptedAt=0,recovered=false,peakQueued=0
          const startAt=performance.now()
          let canvas,last=0,mark=0,frames=0,clicked=false,entered=0
          const boot=setInterval(()=>{
            canvas=document.getElementById('ride')
            const pad=probe()
            if(auto&&pad.heat>=2&&!globalThis.pelagicSurface?.tweak?.thermal){
              clearInterval(boot);clearInterval(choreography)
              action('pause')
              mark=0
              report({stage:'cooling',pad,valid:false,finished:true})
              return
            }
            const stage=document.querySelector('#boot')?'loading':pad.screen==='paused'?'paused':document.querySelector('#hud')?'ride':'menu'
            if(document.querySelector('[data-action="reload"]')){
              report({stage:'error',error:document.body.innerText.slice(0,560)});clearInterval(boot);return
            }
            if(stage==='loading') {
              report({stage,progress:document.querySelector('#assetCount')?.textContent||'',boot:document.querySelector('#loadText')?.textContent||''})
              return
            }
            const devicePath=pad.active||!!pad.backend
            if(devicePath&&!pad.accepted&&!pad.reason){
              report({stage:'first image',pad})
              return
            }
            if(!entered)entered=performance.now()
            const native=canvas?[canvas.width,canvas.height]:[]
            report({stage,pad,renderSize:native,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,
                    secondsToMenu:(entered-startAt)/1000,controls:document.querySelectorAll('button').length})
            if(auto&&!clicked&&performance.now()-entered>1700) {
              const routeKey=new URLSearchParams(location.search).has('korea')?'[data-kr="go"]':'[data-action="go"]'
              const go=document.querySelector(routeKey)
              if(go&&!go.disabled){go.click();clicked=true}
            }
            if(auto&&stage==='paused'&&clicked&&!recovered&&!first&&pad.elapsed<1&&pad.accepted>acceptedAt&&!document.hidden){
              recovered=true
              document.querySelector('[data-action="resume"]')?.click()
            }
            if(auto&&stage==='paused'&&windowStart){
              clearInterval(boot);clearInterval(choreography)
              mark=0
              report({stage,pad,interrupted:true,finished:true,valid:false})
              return
            }
            if(stage==='ride'||!auto){
              if(!mark&&(!auto||pad.elapsed>.2)){
                mark=performance.now()+2400
                acceptedAt=pad.accepted
              }
            }

          },650)
          function tick(now) {
            if(mark&&now>mark){
              if(auto&&(probe().screen!=='ride'||document.hidden)){
                mark=0;first=null;last=0;intervals.length=0
                requestAnimationFrame(tick);return
              }
              if(!first){
                first=probe()
                windowStart=now
                report({sampling:true})
                if(exercise||tour){
                  choreography=setInterval(()=>{
                    if(probe().screen!=='ride')return
                    if(exercise)action(index%4===2?'season':'camera')
                    if(tour&&index%2===1)action('skip')
                    report({steps:++index})
                  },1400)
                }
              }
              const current=probe()
              peakQueued=Math.max(peakQueued,(current.sent||0)-(current.accepted||0)-(current.missed||0))
              if(last)intervals.push(now-last)
              last=now
              if(now>mark+1000*\#(duration)&&intervals.length){
                intervals.sort((a,b)=>a-b)
                let total=intervals.reduce((a,b)=>a+b,0)
                const pad=probe(),seconds=(now-windowStart)/1000
                const diff=k=>(pad[k]||0)-(first[k]||0)
                report({pad,recovered,valid:!auto||diff('elapsed')>seconds*.90,bytesPerFrame:diff('commandBytes')/Math.max(1,diff('sent')),drawFPS:diff('renders')/seconds,transferredFPS:diff('accepted')/seconds,
                        copyMS:diff('copyMs')/Math.max(1,diff('sent')),bridgeMS:diff('postMs')/Math.max(1,diff('accepted')),
                        rideTime:diff('elapsed'),callbackFPS:intervals.length*1000/total,seconds:total/1000,samples:intervals.length,
                        peakQueued,intervalMS:{median:intervals[Math.floor(.5*intervals.length)],p95:intervals[Math.floor(.95*intervals.length)],
                          p99:intervals[Math.floor(.99*intervals.length)],longest:intervals.at(-1),over50:intervals.filter(ms=>ms>50).length},
                        errors,finished:true})
                clearInterval(boot)
                // Stop producing frames after the requested sample. A physical
                // device can cool while the host collects its QA statistics.
                clearInterval(choreography)
                if(auto)setTimeout(()=>{
                  action('pause')
                  if(\#(exportCSV ? "true":"false")){
                    setTimeout(()=>{action('finish');setTimeout(()=>action('save'),400)},400)
                  }
                },600)
                return
              }
            }
            requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        })()
        """#
    }
}
