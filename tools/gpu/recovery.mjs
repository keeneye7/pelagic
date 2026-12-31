// SPDX-License-Identifier: MIT
// Induce a real device loss on SwiftShader only. No Bluetooth permissions,
// physical device, storage import, user browser profile or timing queries.
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage} from '../korea/local-page.mjs'
const report={checks:[]}
const checked=x=>{report.checks.push(x);console.log(x)}
await localPage(async({base,call,wait,resize,run,clean,still,evaluate,messages})=>{
  await resize(832,468)
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`
    Object.defineProperty(navigator,'bluetooth',{value:undefined})
    if(location.search.includes('noadapter'))navigator.gpu.requestAdapter=async()=>null
    if(location.search.includes('compilerStall')){
      const serve=window.fetch.bind(window)
      window.fetch=(u,...args)=>{
        if(String(u?.url??u).includes('naga_bg.wasm')){
          window.nagaStalled=true
          return new Promise(()=>{})
        }
        return serve(u,...args)
      }
    }
  `})
  async function open(q){
    await call('Page.navigate',{url:base+'/?lang=ko&team=solo&software=1&'+q})
    await wait('window.lab?.fixed&&lab.g.ren&&!window.pelagicError',850)
  }
  async function glCheck(){
    await wait('!lab.g.gpu&&lab.g.gpuFallback&&lab.g.canvas.dataset.renderer==="webgl2"')
    a.equal(await run(()=>{
      const gl=lab.g.ren.getContext()
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      return gl instanceof WebGL2RenderingContext&&/swiftshader/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))&&
        gl.getError()===gl.NO_ERROR&&!lab.shaderError&&!window.pelagicError&&document.querySelectorAll('#ride').length===1
    }),true)
    clean()
  }
  await open('route=voyage&noadapter')
  await glCheck()
  checked('No adapter uses the same scene on WebGL 2')
  await call('Page.navigate',{url:'about:blank'})
  await wait('!window.lab')
  await open('korea=seongsu&compilerStall=1')
  a.equal(await evaluate('window.nagaStalled'),true)
  await glCheck()
  checked('Stalled WebAssembly setup returns to the same playable WebGL 2 canvas')
  await call('Page.navigate',{url:'about:blank'})
  await wait('!window.lab')
  await open('korea=01')
  await wait('lab.korea?.panel?.preview && !document.querySelector(".kr-toast").textContent')
  a.equal(await evaluate('lab.g.gpu?.device.adapterInfo.architecture'),'swiftshader')
  a.equal(await run(async()=>{
    const {Simulation}=await import('/src/ftms.js')
    const {trainer}=lab
    if(trainer.device||trainer.connected||navigator.bluetooth)return false
    const mock=window.mock={calls:[],releasing:[],now:0}
    class Point extends EventTarget{
      async startNotifications(){}
      async writeValueWithResponse(bytes){
        mock.calls.push(Array.from(bytes))
        if(mock.calls.length===4||mock.calls.length===5){
          // Defer each indication independently. Scene creation and
          // manual resume must wait for the full neutral/Reset exchange.
          await new Promise(done=>setTimeout(done,55))
          const resume=document.querySelector('[data-action="resume"]')
          mock.releasing.push({op:bytes[0],sameCanvas:saved.canvas===lab.g.canvas,
            paused:lab.screen==='paused',blocked:!!resume?.disabled})
          resume?.click()
        }
        this.value=new DataView(Uint8Array.of(128,bytes[0],1).buffer)
        this.dispatchEvent(new Event('characteristicvaluechanged'))
      }
    }
    trainer.clock=()=>mock.now
    trainer.state='waiting'
    trainer.feed('FTMS',Uint8Array.of(69,0,168,0,180,0))
    trainer.control=new Simulation(new Point(),{clock:trainer.clock,valid:()=>trainer.read().valid,change:()=>trainer.change?.(trainer)})
    trainer.control.enabled=true
    document.querySelector('[data-kr="go"]').click()
    return true
  }),true)
  await wait('lab.screen==="ride"&&lab.trainer.control.state==="live"')
  const fields=()=>JSON.stringify([lab.ride.s,lab.ride.ticks,lab.ride.time,lab.ride.distance,lab.ride.joules,
    lab.ride.watts,lab.ride.wheel,lab.ride.crank,lab.ride.korea,lab.g.hero.profile])
  await run(async()=>{
    const {ride,g}=lab
    window.saved={ride,canvas:g.canvas}
    for(let j=0;j<4;j++){
      mock.now+=190
      ride.step(.19,{...lab.trainer.read(),steer:0,brake:false})
      g.render(ride,.19)
      await Promise.resolve()
    }
    await g.gpu.device.queue.onSubmittedWorkDone()
  })
  await still('gpu-before-loss')
  const before=await run(fields)
  report.pose=await run(()=>lab.g.gpu.poses.stats)
  a.ok(report.pose.dispatches>0)
  a.equal(report.pose.fallbacks,0)
  a.equal(await evaluate('lab.ride.joules>0&&lab.ride.ticks>0'),true)
  a.deepEqual(await evaluate('mock.calls.map(x=>x[0])'),[0,7,17])
  checked('WebGPU draws a powered ride with resident pose buffers')
  await run(()=>{lab.g.gpu.device.destroy()})
  await glCheck()
  a.equal(await evaluate('lab.screen==="paused"&&lab.panel==="pause"'),true)
  a.equal(await evaluate('saved.ride===lab.ride&&!saved.canvas.isConnected&&lab.g.canvas.isConnected'),true)
  a.equal(await run(fields),before)
  a.equal(await evaluate('document.body.innerText.includes("WebGL 2")'),true)
  await wait('lab.trainer.control.state==="off"')
  a.deepEqual(await evaluate('mock.calls.map(x=>x[0])'),[0,7,17,17,1])
  a.deepEqual(await evaluate('mock.calls[2]'),await evaluate('mock.calls[3]'))
  report.release=await evaluate('mock.releasing')
  a.deepEqual(report.release,[17,1].map(op=>({op,sameCanvas:true,paused:true,blocked:true})))
  checked('Delayed neutral and Reset both finish before the first recovery render')
  await still('gpu-after-loss')
  checked('Device loss pauses, stops mock resistance and preserves all ride and rider values')
  await run(()=>document.querySelector('[data-action="resume"]').click())
  await wait('lab.screen==="ride"')
  await wait('lab.trainer.control.state==="live"')
  report.commands=await evaluate('mock.calls.map(x=>x[0])')
  a.deepEqual(report.commands,[0,7,17,17,1,0,7,17])
  a.equal(await evaluate('saved.ride===lab.ride'),true)
  await run(()=>lab.g.render(lab.ride,0))
  await glCheck()
  await still('gpu-resumed')
  checked('Only an explicit resume restarts the mock')
  report.warnings=messages
  a.ok(messages.every(m=>/WebGPU (setup )?→ WebGL 2/.test(m)),JSON.stringify(messages))
},{gpu:true})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')
