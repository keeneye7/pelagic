// SPDX-License-Identifier: MIT
// Validate the real application on loopback. A fixed clock makes assertions
// reproducible on SwiftShader. No pairing, performance sampling or video.
import {strict as assert} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage,softwareTitle,testGPU} from './local-page.mjs'
import {collectGLSL,shaderList} from '../gpu/cases.mjs'
import {scenes} from '../../src/korea/scenes.js'
import {modes} from '../../src/places.js'

import {displays} from './displays.mjs'
export {displays}
const suites=process.argv[2]?.split(',')??['screens','english','passages','flow','hud','bookmarks','legacy']
const report={software:softwareTitle,checks:[],results:[],issues:[]}
function geometry(label){
  const get=s=>document.querySelector(s)
  const root=get('.kr-hub')
  const style=o=>getComputedStyle(o)
  const visible=o=>o.getClientRects().length&&style(o).visibility!=='hidden'
  const within=(a,b)=>a.left>=b.left-2&&a.right<=b.right+2
  const frame=root.getBoundingClientRect()
  const buttons=[...root.querySelectorAll('button,select,.kr-pick span,input,.kr-attribution,.kr-map,.kr-chart,.kr-fields')]
  const faults=[]
  const name=o=>o.className||o.dataset.kr||o.dataset.pick||o.tagName
  for(const el of buttons){
    if(!visible(el)||el.closest('.kr-portraits'))continue
    const box=el.getBoundingClientRect()
    if(!within(box,frame))faults.push('viewport '+name(el))
    if(el.tagName==='BUTTON'&&el.scrollWidth>box.width+3)faults.push('overflow '+name(el))
    if(el.matches('button')&&!el.closest('.kr-subhead')&&box.height<24)faults.push('touch '+name(el))
  }
  for(const selector of ['header','nav','.kr-depart','.kr-settings','.kr-folds','.kr-stats']){
    const group=get('.kr-hub '+selector)
    if(!group)continue
    const rects=[...group.children].filter(visible).map(o=>o.getBoundingClientRect())
    for(let i=0;i<rects.length;i++)for(let j=0;j<i;j++){
      const a=rects[i],b=rects[j]
      if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)faults.push('overlap '+selector)
    }
  }
  for(const el of root.querySelectorAll('.kr-row-title')){
    const {right}=el.getBoundingClientRect(),note=el.nextElementSibling
    if(note&&right>note.getBoundingClientRect().left+.5)faults.push('row '+el.textContent)
    if(el.scrollWidth>el.clientWidth+1)faults.push('wrapped '+el.textContent)
  }
  const labels=[...root.querySelectorAll('g.kr-map-label>text')].map(t=>t.getBoundingClientRect())
  for(let i=0;i<labels.length;i++)for(let j=0;j<i;j++){
    const a=labels[i],b=labels[j]
    if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2)faults.push('map label collision')
  }
  const trace=get('.kr-trace')
  if(trace&&trace.getBoundingClientRect().bottom>get('.kr-footer').getBoundingClientRect().top+1)
    faults.push('hidden profile')
  const win=get('.kr-window').getBoundingClientRect()
  if(win.height<112||win.width<198)faults.push('tiny preview')
  let edge=win.left
  for(const item of root.querySelectorAll('.kr-tools :is(button,a)')){
    const box=item.getBoundingClientRect()
    if(box.left<edge-1||box.right>win.right+1||box.height<24||box.width<24||
      item.scrollWidth>item.clientWidth+1||box.bottom>win.bottom+1)faults.push('fit tools '+item.title)
    edge=box.right
  }
  const go=get('[data-kr="go"]'),right=get('.kr-right')
  const canScroll=right.scrollHeight>right.clientHeight
  if(go.disabled||!visible(go)||(!canScroll&&go.getBoundingClientRect().bottom>frame.bottom+1))faults.push('start')
  if(/undefined|\[object Object\]|NaN/.test(root.innerText))faults.push('invalid text')
  if(lab.shaderError||window.pelagicError)faults.push(lab.shaderError||window.pelagicError)
  return {label,language:document.documentElement.lang,size:[innerWidth,innerHeight],preview:[Math.round(win.width),Math.round(win.height)],scroll:canScroll,
    faults:[...new Set(faults)]}
}
function readInstruments(){
  const faults=[]
  const at=k=>document.querySelector('#hud '+k)
  const panels=['.gauges','.stage','nav','.gradient','.signal','.kr-attribution','.pad','.phone','#hints']
  const boxes={}
  for(const name of panels){
    const el=at(name)
    if(!el||!el.getClientRects().length)continue
    const style=getComputedStyle(el)
    if(+style.opacity<.01||style.visibility==='hidden')continue
    const box=el.getBoundingClientRect()
    if(box.width<1||box.height<1)continue
    if(box.left< -2||box.right>innerWidth+2||box.top< -2||box.bottom>innerHeight+2)faults.push('overflow '+name)
    for(const [k,b] of Object.entries(boxes)){
      if(box.left<b.right-1&&b.left<box.right-1&&box.top<b.bottom-1&&b.top<box.bottom-1)faults.push('overlap '+name+' '+k)
    }
    boxes[name]=box
  }
  if(!at('#kr-metrics')?.textContent.includes('%')||!at('.kr-attribution a')||!at('#leg')?.textContent)faults.push('instruments')
  return {label:'hud',language:document.documentElement.lang,size:[innerWidth,innerHeight],faults}
}
await localPage(async page=>{
  const {open,resize,wait,run,evaluate,still,clean,messages,requireBackend}=page
  const dump=process.env.PELAGIC_GLSL_DUMP
  if(dump){
    assert.ok(!testGPU)
    await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
      '('+collectGLSL.toString()+')('+JSON.stringify(page.base)+')'})
  }
  const read=evalText=>evaluate(evalText)
  const click=(key,main=false)=>run((key,main)=>{
    const selector='[data-'+(main?'action':'kr')+'="'+key+'"]'
    const btn=document.querySelector(selector)
    if(!btn||btn.disabled)throw Error('Missing action '+selector)
    btn.click()
  },key,main)
  const cmd=id=>click(id,true)
  const pick=(k,value)=>run((k,value)=>{
    const field=document.querySelector('[data-pick="'+k+'"]')
    if(!field)throw Error('Missing field '+k)
    field.value=String(value)
    field.dispatchEvent(new Event('change',{bubbles:true}))
  },k,value)
  const idle=()=>wait('lab?.korea?.panel?.preview && !document.querySelector(".kr-toast").textContent')
  const panel=tab=>wait('lab.korea?.panel?.tab==="'+tab+'"')
  const screen=key=>wait('lab.screen==="'+key+'"')
  const expect=async x=>assert.equal(await read('Boolean('+x+')'),true,x)
  const check=async name=>{
    // The SVG map temporarily detaches the 3D canvas. Check the retained
    // renderer here and the mounted canvas on every other screen.
    if(await read('lab.korea?.panel?.tab==="routes"&&!lab.korea.panel.closed')){
      await expect('document.querySelector(".kr-map svg")&&!lab.g.canvas.isConnected')
      assert.equal(await read('lab.g.canvas.dataset.renderer'),testGPU?'webgpu':'webgl2')
      assert.equal(await read('Boolean(lab.g.gpu)'),testGPU)
    }else await requireBackend()
    await expect('!lab.shaderError&&!window.pelagicError&&!lab.trainer.connected&&!lab.trainer.device')
    clean();report.checks.push(name);console.log(name)
  }
  const settle=()=>evaluate('new Promise(ok=>requestAnimationFrame(()=>ok(true)))')
  await resize(960,640)
  await open('korea=01&lang=ko')
  await idle()
  await check('Korea start')
  for(const suite of ['screens','english']){
    if(!suites.includes(suite))continue
    const lang=suite==='english'?'en':'ko'
    if(await read('document.documentElement.lang')!==lang)await click('language')
    await expect('document.documentElement.lang==="'+lang+'"')
    for(const tab of ['scenes','routes','people','seoul']){
      if(tab!=='scenes')await click('tab/'+tab)
      await panel(tab)
      if(tab==='routes')await click('course/cross')
      if(tab==='people')await click('person/2')
      if(tab==='seoul')await idle()
      for(const [w,h] of displays){
        await resize(w,h)
        if(tab==='people')await run(()=>lab.korea.panel.gallery.frame(performance.now()))
        const row=await run(geometry,tab)
        report.results.push(row)
        if(row.faults.length){report.issues.push(row);console.error(row)}
        if([320,390,568,844,744,1280].includes(w))await still((lang==='en'?'en-':'')+tab+'-'+w)
      }
      await check(lang+' · '+tab+' · '+displays.length+' sizes')
    }
    await resize(998,682)
    if(lang==='en'){await click('tab/scenes');await idle();continue}
    await click('language')
    await expect('document.documentElement.lang==="en"')
    await click('tab/routes')
    await click('course/cross')
    await pick('stage','kr-cross-27')
    await expect('lab.korea.panel.stage.n===27')
    await pick('start',1224)
    await expect('lab.korea.panel.spec.start===1224&&document.querySelector("[data-readout]").textContent.includes("1.22")')
    await still('en-legs')
    await check('Map, language, elevation, starting station')
    await click('tab/scenes')
    await idle()
  }
  if(suites.includes('passages')){
    await click('seongsu')
    await idle()
    await expect('lab.korea.panel.plan.view===4&&lab.korea.panel.spec.start===7504&&lab.korea.panel.preview.mode==="kr-river-01"')
    await expect('lab.korea.panel.plan.pilot.id===-1&&!lab.korea.panel.plan.cast&&lab.korea.panel.spec.feature===true')
    await expect('document.querySelectorAll(\'[data-kr^="scene/"]\').length===11')
    await still('bridge-yuna')
    await click('tab/seoul')
    await click('place/15')
    await idle()
    const anchor=await read('document.querySelector(".kr-place a").href')
    assert.ok(anchor.endsWith('.glb'))
    assert.equal(await run(async url=>new Uint8Array(await (await fetch(url)).arrayBuffer()).slice(0,4).join(),anchor),'103,108,84,70')
    await click('underpass/seongsu')
    await idle()
    await expect('lab.korea.panel.spec.start===7557&&lab.korea.panel.plan.view===4')
    await still('bridge-seongsu')
    await click('tab/routes')
    await click('course/cross')
    await pick('stage','kr-cross-03')
    await pick('passage','jamsil')
    await expect('lab.korea.panel.spec.start===20061&&lab.korea.panel.plan.view===4')
    await still('bridge-map')
    await click('inspect')
    await idle()
    await expect('lab.korea.panel.preview.s===20061&&lab.korea.panel.preview.mode==="kr-cross-03"')
    await still('bridge-jamsil')
    await pick('view',0)
    await click('scene/01')
    await idle()
    await check('Bridge POV and landmark download')
  }
  if(suites.includes('flow')){
    await click('tab/people')
    await panel('people')
    await click('person/21')
    await click('fold/4')
    await expect('!document.querySelector(\'[data-pick="swap/0"] option[value="21"]\')')
    await click('role/fan')
    await expect('!document.querySelector(\'[data-kr="shuffle"]\')')
    await click('fold/0')
    await click('person/-1')
    await click('fabric/satin')
    await click('portrait')
    await expect('lab.korea.panel.gallery.actors[0].person.fit.studioFabric==="satin"')
    await still('portrait')
    await click('compare')
    await expect('lab.korea.panel.gallery.actors.length===3')
    await still('compare')
    await click('animation')
    await expect('lab.korea.panel.gallery.running')
    await click('animation')
    await click('person/3')
    await click('role/walk')
    await click('fold/3')
    await pick('edit/walkStyle','photo')
    await click('place-selection')
    await expect('lab.korea.panel.plan.guest.role==="walk"&&lab.korea.panel.plan.guest.id===3')
    await click('tab/people')
    await click('role/fan')
    await pick('edit/cheer','flag')
    await click('place-selection')
    await expect('lab.korea.panel.plan.guest.role==="fan"&&lab.korea.panel.plan.guest.id===3')
    await click('tab/people')
    await click('person/11')
    await click('role/low')
    await click('fold/1')
    await pick('edit/height',183)
    await pick('edit/weight',79)
    await click('fold/2')
    await pick('edit/clothes','windbreaker')
    await pick('edit/accessory','sling')
    await expect('lab.korea.panel.gallery.actors[0].root.getObjectByName("Sling")')
    await expect('lab.korea.panel.gallery.actors[0].person.gear.clothes==="windbreaker"')
    await still('low-crossbody')
    await click('fitting')
    await expect('lab.korea.panel.gallery.fitting&&!lab.korea.panel.gallery.portrait&&lab.korea.panel.gallery.actors.length===1')
    await click('orbit')
    await still('low-fitted')
    await click('portrait')
    await expect('!lab.korea.panel.gallery.fitting&&lab.korea.panel.gallery.portrait')
    await click('fitting')
    await click('compare')
    await expect('lab.korea.panel.gallery.actors.length===3&&!lab.korea.panel.gallery.fitting')
    await click('compare')
    await expect('lab.korea.panel.gallery.actors[0].root.getObjectByName("Sling")')
    await click('fold/4')
    await pick('seed',512)
    await click('shuffle')
    await pick('density',4)
    await expect('lab.korea.panel.plan.cast.only&&lab.korea.panel.plan.density>0')
    await pick('density',2)
    await expect('!lab.korea.panel.plan.cast.only&&lab.korea.panel.plan.density===2')
    await pick('swap/3',3)
    await expect('lab.korea.panel.plan.cast.ids[3]===3')
    await pick('view',4)
    await click('go',false)
    await screen('ride')
    await expect('lab.ride.korea.pilot.id===11&&lab.ride.korea.pilot.role==="low"&&lab.ride.korea.profiles[11].height===183&&lab.ride.korea.view===4')
    await expect('lab.ride.korea.profiles[11].accessory==="sling"&&lab.ride.korea.profiles[11].clothes==="windbreaker"')
    await still('low-cockpit')
    // Start with the cockpit, visit both elevated lenses and make a full lap.
    for(const i of [5,6,0,1,2,3,4]){
      await cmd('camera')
      await run(()=>{lab.g.render(lab.ride,0);return lab.ride.korea.view})
      await expect('lab.ride.korea.view==='+i)
    }
    await cmd('pause')
    await screen('paused')
    await cmd('korea-people')
    await panel('people')
    await click('person/-1')
    await click('role/road')
    await pick('view',3)
    await click('go')
    await screen('ride')
    await expect('lab.ride.korea.pilot.id===-1&&lab.g.hero.profile.studioFabric==="satin"')
    await still('front-rider')
    await check('Profiles, Yuna, guests, group and seven cameras')
    await cmd('pause')
    await cmd('korea-map')
    await panel('routes')
    await click('course/cross')
    await pick('stage','kr-cross-12')
    await pick('start',await read('lab.korea.panel.stage.routeLength-1'))
    await click('go')
    await screen('ride')
    await wait('lab.ride.incoming')
    await run(()=>{
      lab.ride.speed=6.5
      lab.step(.32)
    })
    await expect('lab.ride.mode==="kr-cross-13"&&lab.ride.distance>1&&lab.ride.korea.profiles[11].height===183')
    await expect('lab.ride.korea.profiles[11].accessory==="sling"&&lab.ride.korea.profiles[11].clothes==="windbreaker"')
    await expect('lab.g.korea.stages.size===1&&document.querySelector("#kr-metrics")?.textContent.includes("%")')
    await cmd('pause')
    await cmd('finish')
    await screen('summary')
    await cmd('home')
    await screen('home')
    await expect('!lab.ride.korea&&!lab.g.korea')
    await check('Stage handoff, finish and release')
  }
  if(suites.includes('hud')){
    if(await read('lab.screen==="home"&&lab.panel!=="korea"'))await cmd('korea')
    await panel('scenes')
    for(const lang of ['ko','en']){
      if(await read('document.documentElement.lang')!==lang)await click('language')
      await click('scene/09')
      await idle()
      await click('go')
      await screen('ride')
      await run(()=>lab.step(.21))
      for(const [w,h] of displays){
        await resize(w,h)
        // Fixed-time renderer intentionally disables the main window
        // resize handler. Apply the exact display aspect before drawing.
        await run(()=>{lab.g.resize();lab.step(.018)})
        await expect('Math.abs(lab.g.cam.aspect-innerWidth/innerHeight)<.0001')
        const row=await run(readInstruments)
        report.results.push(row)
        if(row.faults.length){report.issues.push(row);console.error(row)}
        if([320,568,744,1280].includes(w))await still('hud-'+lang+'-'+w)
      }
      await check(lang+' · ride · '+displays.length+' sizes')
      await resize(950,614)
      await cmd('pause')
      await cmd('finish')
      await screen('summary')
      await cmd('home')
      await cmd('korea')
      await panel('scenes')
    }
  }
  if(suites.includes('bookmarks')){
    for(const scene of scenes){
      if(await read('lab.screen==="home"&&lab.panel!=="korea"'))await cmd('korea')
      await panel('scenes')
      await click('scene/'+scene.number)
      await idle()
      await click('go')
      await screen('ride')
      await expect('lab.ride.mode==="'+scene.id+'"')
      const before=await run(watts=>{
        const {ride}=lab
        for(let i=0;i<3;i++)ride.step(.834,{watts,cadence:74})
        return [ride.mode,ride.s,ride.ticks,ride.distance,ride.joules,ride.crank,ride.korea,ride.samples.length,ride.focus?.name??null]
      },scene.watts)
      await cmd('pause')
      await cmd('setPoint')
      await wait('document.querySelector(".store-hint")?.textContent')
      await cmd('korea-map')
      await panel('routes')
      await wait('lab.korea.panel.saved?.stage===lab.ride.mode&&lab.korea.panel.saved?.ticks===lab.ride.ticks')
      await click('marks')
      await click('restore');await click('restore')
      await wait('lab.screen==="paused"&&lab.panel==="pause"')
      const after=await run(()=>{
        const {ride}=lab
        return [ride.mode,ride.s,ride.ticks,ride.distance,ride.joules,ride.crank,ride.korea,ride.samples.length,ride.focus?.name??null]
      })
      assert.deepEqual(after,before)
      await expect('lab.ride.speed===0&&!lab.ride.launched')
      await cmd('finish')
      await cmd('home')
      await check('Restore '+scene.number)
    }
  }
  if(suites.includes('legacy')){
    if(await read('lab.panel==="korea"'))await click('close')
    for(const mode of ['tokyo','surf']){
      await cmd('routes')
      const id=modes.indexOf(mode)
      assert.ok(id>=0)
      await cmd('route'+id)
      await wait('lab.screen==="home"&&!lab.panel')
      await expect('lab.ride.mode==="'+mode+'"')
      await cmd('go')
      await screen('ride')
      await run(()=>lab.step(.25))
      await expect('lab.ride.ticks===30&&lab.ride.distance>0')
      await still(mode+'-original')
      await cmd('pause')
      await cmd('finish');await cmd('home')
      await check('Unmodified world '+mode)
    }
  }
  await settle()
  await requireBackend()
  if(dump){
    const programs=[]
    await shaderList(page,new Map(),programs,new Map())
    await writeFile(dump,JSON.stringify({programs}),{flag:'wx'})
  }
  if(testGPU)report.compute=await run(()=>({...lab.g.gpu.poses.stats,cache:lab.g.gpu.compile.stats}))
  report.checked=suites
  report.consoleWarnings=[...new Set(messages)].slice(0,6)
})
if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(report,null,2)+'\n')
assert.deepEqual(report.issues,[])
console.log('Passed',suites)
