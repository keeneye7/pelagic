// SPDX-License-Identifier: MIT
// Run from the project root on SwiftShader. No sensors or broadcaster playback.
import {strict as assert} from 'node:assert'
import {localPage,softwareTitle} from './local-page.mjs'
import {passages} from '../../src/korea/traverse.js'

await localPage(async page=>{
  const {run,resize,open,wait,evaluate,still,requireBackend,clean}=page
  const press=(key,kind='kr')=>run((k,t)=>{
    const b=document.querySelector('[data-'+t+'="'+k+'"]')
    if(!b||b.disabled)throw Error('Unavailable action '+k)
    b.click()
  },key,kind)
  const select=(key,value)=>run((k,v)=>{
    const b=document.querySelector('[data-pick="'+k+'"]')
    b.value=String(v)
    b.dispatchEvent(new Event('change',{bubbles:true}))
  },key,value)
  const ready=()=>wait('lab?.korea?.panel?.preview && !document.querySelector(".kr-toast").textContent')
  const verify=async exp=>assert.ok(await evaluate('Boolean('+exp+')'),exp)
  await resize(1133,744)
  await open('korea=cross&camera=drone&lang=ko')
  await ready()
  await verify('lab.korea.panel.preview.mode==="kr-cross-01" && lab.korea.panel.plan.view===5')
  await verify('document.querySelectorAll(".kr-list .kr-row").length===27')
  await verify('getComputedStyle(document.querySelector(".kr-itinerary [aria-pressed=true]")).color!==getComputedStyle(document.querySelector(".kr-itinerary [aria-pressed=true]")).backgroundColor')
  await still('departure')
  await press('index/spots')
  assert.equal(await evaluate('document.querySelectorAll(".kr-row").length'),passages.length)
  const all=process.argv.includes('--all')
  for(const i of all?passages.keys():[2,3,10,12]){
    await press('spot/'+i)
    await ready()
    const {n,id,m}=passages[i]
    const {mode,s,view,length}=await run(()=>{
      const r=lab.korea.panel.preview
      return {mode:r.mode,s:r.s,length:r.route.length,view:r.korea.view}
    })
    assert.equal(id,mode);assert.equal(s,m<0?length+m:m);assert.equal(view,5)
    clean()
    console.log('Stop',i,n,mode,s)
  }
  await press('index/stages')
  await press('stage/kr-cross-06')
  await ready()
  await select('view',6)
  await select('weather',4)
  await verify('lab.g.light.rain.value>0 && lab.korea.panel.preview.korea.view===6')
  await resize(744,1133)
  await still('portrait')
  await press('tab/routes')
  await wait('document.querySelector(".kr-map svg")')
  await still('map')
  await press('inspect')
  await ready()
  await verify('lab.korea.panel.weather===4 && lab.korea.panel.plan.view===6')
  await resize(1133,744)
  await press('go')
  await wait('lab.screen==="ride"')
  await run(()=>lab.step(.12))
  await verify('lab.ride.mode==="kr-cross-06"&&lab.ride.skyMode===4&&lab.ride.korea.view===6')
  await still('ride')
  await press('camera','action')
  await verify('lab.ride.korea.view===0')
  await press('season','action')
  await verify('lab.ride.skyMode===0')
  await press('pause','action')
  await press('fm','action')
  await verify('document.querySelectorAll(".fm-dial[open] [data-mhz]").length===9')
  await press('91.9','mhz')
  await verify('document.querySelector(".fm-dial a").host==="miniwebapp.imbc.com"')
  await still('fm')
  await run(()=>document.querySelector('.fm-exit').click())
  await wait('!document.querySelector(".fm-dial")')
  await verify('lab.screen==="paused"&&!lab.trainer.connected&&!lab.trainer.device')
  await press('resume','action')
  await wait('lab.screen==="ride"')
  await requireBackend()
  await verify('!lab.shaderError&&!window.pelagicError')
  clean()
  console.log('Passed',softwareTitle)
})
