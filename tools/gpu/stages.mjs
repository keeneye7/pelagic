// SPDX-License-Identifier: MIT
// Route and adapter hand-off on software rendering. No real rider input.
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage} from '../korea/local-page.mjs'
import {modes} from '../../src/places.js'
const [out,scenario='crossing']=process.argv.slice(2)
a.ok(['crossing','skyline','studio'].includes(scenario))
const report={scenario,checks:[]}
function record(name){report.checks.push(name);console.log(name)}
await localPage(async({call,open,run,wait,resize,still,messages,clean,evaluate})=>{
  await resize(943,537)
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`
    Object.defineProperty(navigator,'bluetooth',{value:undefined})
    // Simulate a replacement WebGL context with no renderable HDR attachments.
    const proto=WebGL2RenderingContext.prototype
    const get=proto.getExtension
    if(${scenario!=='skyline'})proto.getExtension=function(name){
      if(/^EXT_color_buffer_(half_)?float$/i.test(name))return null
      return get.call(this,name)
    }
  `})
  async function act(id){
    const q='[data-action="'+id+'"]'
    await wait('document.querySelector('+JSON.stringify(q)+')')
    await run(q=>document.querySelector(q).click(),q)
  }
  const resumed=async()=>{
    await wait('!lab.g.gpu&&lab.g.gpuFallback&&lab.g.canvas.dataset.renderer==="webgl2"',900)
    clean()
    const data=await run(()=>{
      const {optics:o,ren}=lab.g
      const gl=ren.getContext()
      return {gl:gl instanceof WebGL2RenderingContext&&gl.getError()===gl.NO_ERROR,
        canvas:document.querySelectorAll('#ride').length,relight:o.indirect.enabled,meter:o.meter.enabled,
        type:o.main.texture.type,format:o.haze.texture.type,studio:lab.room?.target.texture.type,
        issues:!!window.pelagicError||!!lab.shaderError}
    })
    a.ok(data.gl&&!data.issues&&data.canvas===1,JSON.stringify(data))
    if(scenario!=='skyline'){
      a.equal(data.type,1009)
      a.equal(data.format,1009)
      a.ok(!data.relight&&!data.meter)
      if(scenario==='studio')a.equal(data.studio,1009)
    }
    report.after=data
  }
  if(scenario==='studio'){
    await open('studio=portrait&rider=Yuna&lang=ko')
    await wait('lab.room')
    await run(()=>lab.g.gpu.device.destroy())
    await resumed()
    await run(()=>{lab.room.dirty=true;lab.room.frame(0)})
    await still('restored-studio')
    a.equal(await evaluate('lab.g.hero.facial.stage.value'),0)
    record('Unsigned studio stays in portrait mode and clears the skin tag')
  }else{
    if(scenario==='crossing'){
      await open('lang=ko&team=solo&korea=01&detail=enhanced')
      await wait('lab.korea?.panel?.preview&&!document.querySelector(".kr-toast").textContent')
      await run(()=>document.querySelector('[data-kr="go"]').click())
    }else{
      await open('lang=en&team=solo&route=tokyo&detail=enhanced')
      await act('go')
    }
    await wait('lab.screen==="ride"&&lab.g.gpu')
    const check=await run(async()=>{
      lab.step(.2)
      const {g}=lab
      await g.gpu.device.queue.onSubmittedWorkDone()
      return [g.canvas.width,g.canvas.height,g.optics.main.width,g.optics.main.height,g.gpu.detail.high]
    })
    report.buffer=check
    a.deepEqual(check,[943,537,1179,671,true])
    record('Odd window presents the enhanced scene')
    const rideFields=()=>[lab.ride.ticks,lab.ride.time,lab.ride.distance,lab.ride.joules]
    const prior=await run(rideFields)
    if(scenario==='crossing'){
      await act('pause')
      await act('options')
      for(const detail of [1,2,0]){
        const changed=await run(detail=>{
          const c=document.querySelector('[data-option="detail"]')
          c.value=String(detail)
          c.dispatchEvent(new Event('change',{bubbles:true}))
          const {g}=lab
          const hint=c.closest('label').querySelector('small').textContent
          return [g.gpu.detail.mode,g.optics.main.width,hint.includes(detail===2?'1179 × 671 → 943 × 537':'943 × 537')]
        },detail)
        a.deepEqual(changed,[['auto','native','enhanced'][detail],detail===2?1179:943,true])
      }
      record('Detail settings switch between Native, Fine and Auto while paused')
      await act('close')
      await act('routes')
      // Hold an actual stage request exactly between detaching Korea
      // and beginning the Tokyo load. The old Ride is still available.
      await run(()=>{
        const g=lab.g,load=g.atlasCourse.bind(g)
        g.atlasCourse=async id=>{
          await new Promise(ok=>window.continueLoad=()=>ok(true))
          return load(id)
        }
      })
      await act('route'+modes.indexOf('tokyo'))
      await wait('lab.screen==="loading"&&!!window.continueLoad&&!lab.g.korea')
      await run(()=>lab.g.gpu.device.destroy())
      await resumed()
      await run(()=>window.continueLoad())
      await wait('lab.screen==="paused"&&lab.ride.mode==="tokyo"',850)
      record('A missing HDR extension during the Korea to Tokyo hand-off keeps the ride open')
    }else{
      await run(()=>{
        const {g}=lab
        const m=g.atlas.cascades
        window.originalCell=m.centre.toArray()
        window.restoredDepth=0
        const draw=g.makeRenderer.bind(g)
        g.makeRenderer=(...args)=>{
          const ren=draw(...args),target=ren.setRenderTarget.bind(ren)
          ren.setRenderTarget=(which,...args)=>{
            if(which===m.target)window.restoredDepth++
            return target(which,...args)
          }
          return ren
        }
        g.gpu.device.destroy()
      })
      await resumed()
      a.equal(await evaluate('lab.screen==="paused"&&restoredDepth>0'),true)
      a.equal(await evaluate('lab.g.atlas.cascades.centre.toArray().every((x,k)=>x===originalCell[k])'),true)
      record('The same Tokyo cell redraws its roof depth after replacement')
    }
    a.deepEqual(await run(rideFields),prior)
    await act('resume')
    await wait('lab.screen==="ride"')
    await run(()=>lab.step(.1))
    a.equal(await evaluate('lab.g.ren.getContext().getError()===0&&!lab.shaderError&&!window.pelagicError'),true)
    await still('restored-tokyo')
    record('Same time, distance and work before manual resume, no GL errors on the next step')
  }
  clean()
  report.warnings=[...new Set(messages)]
  // Three probes for EXT_color_buffer_float even when the half-float
  // data texture will only be sampled (WebGLTextures.getInternalFormat).
  // Permit this one diagnostic only where the test actually hid it.
  const expected=m=>m.includes('WebGPU → WebGL 2')||
    scenario!=='skyline'&&m==='THREE.WebGLRenderer: EXT_color_buffer_float extension not supported.'
  a.ok(report.warnings.every(expected),JSON.stringify(report.warnings))
},{gpu:true})
if(out)await writeFile(out,JSON.stringify(report,null,2)+'\n')
