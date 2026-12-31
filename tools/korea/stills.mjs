// SPDX-License-Identifier: MIT
// Optional, private stills only. Software WebGL, no video, device or meter.
import {localPage} from './local-page.mjs'
import {scenes} from '../../src/korea/scenes.js'
import {readFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'

const crossings=JSON.parse(await readFile(new URL('../../docs/korea/han-crossings.json',import.meta.url)))
const list=(process.argv[2]??'scenes,han').split(',')
if(!process.env.PELAGIC_STILLS)throw Error('Set PELAGIC_STILLS to an output directory')
await localPage(async({open,resize,wait,run,evaluate,still,clean})=>{
  await resize(1076,684)
  await open('korea=01&lang=ko')
  await wait('lab.korea?.panel?.preview')
  async function frame(name){
    clean()
    assert.equal(await evaluate('lab.shaderError'),'')
    const rect=await evaluate(`(()=>{const {x,y,width,height}=lab.g.canvas.getBoundingClientRect();return {x,y,width,height,scale:1}})()`)
    await still(name,rect)
    console.log(name)
  }
  if(list.includes('districts')){
    for(const [id,s,view=4] of [['city-01',2062,0],['river-01',7570],['river-01',7614.6],
      ['river-01',7652],['river-01',14202],['river-01',14970],['jeju-01',0,0],['jeju-01',9855],
      ['misi-01',1256],['cross-13',16700],['cross-01',0],['cross-27',-1000],
      ['yeongsan-06',5353],['gangwon-07',14697],['namsan-01',1098],['bugak-01',1235]]){
      await run((id,s,view)=>{
        const p=lab.korea.panel
        p.stageById('kr-'+id)
        p.spec.start=s<0?p.stage.routeLength+s:s
        p.plan.view=view
        p.plan.pilot={role:'road',id:-1}
        p.plan.cast=null
        p.refresh()
      },id,s,view)
      await wait('lab.korea?.panel?.preview')
      await frame(id+'-'+Math.round(s))
    }
  }
  if(list.some(k=>['scenes','land','verge'].includes(k))){
    for(const {number} of scenes){
      if(!list.includes('scenes')&&!['04','10','11'].includes(number))continue
      if(number!=='01')await run(number=>lab.korea.panel.action('scene/'+number),number)
      await wait('lab.korea?.panel?.preview')
      await frame('scene-'+number)
    }
  }
  if(list.includes('land')){
    await resize(1344,797)
    for(const [id,station,name] of [['kr-cross-13',16700,'mountain-road'],['kr-jeju-01',9855,'coast-road']]){
      await run((id,s)=>{
        const p=lab.korea.panel
        p.stageById(id)
        p.spec.start=s
        p.plan.view=4
        p.plan.pilot={role:'road',id:-1}
        p.plan.cast=null
        p.refresh()
      },id,station)
      await wait('lab.korea.panel.preview')
      await frame(name)
    }
  }
  if(list.includes('han')){
    for(const {stageMeters} of crossings.points){
      const s=stageMeters['kr-river-01']
      await run(async s=>{
        const p=lab.korea.panel
        p.stageById('kr-river-01')
        p.spec.start=s-32
        p.plan.view=4
        p.plan.pilot={role:'road',id:-1}
        p.plan.cast=null
        p.refresh()
      },s)
      await wait('lab.korea?.panel?.preview')
      await frame('han-'+Math.round(s))
    }
  }
  if(list.includes('places')){
    for(let index=0;index<32;index++){
      await run(async index=>{
        const p=lab.korea.panel
        p.tab='seoul'
        await p.action('place/'+index)
      },index)
      await wait('lab.korea?.panel?.preview')
      await frame('seoul-'+String(index+1).padStart(2,'0'))
    }
  }
  if(list.includes('hands')){
    await resize(1590,906)
    for(const [role,id,view,height] of [['city',-1,4,168],['city',1,4,205],['city',4,4,150],
      ['city',-1,1,168],['city',-1,3,168],['low',-1,1,168],['low',1,3,192]]){
      await run((role,id,view,height)=>{
        const p=lab.korea.panel
        p.plan.pilot={role,id}
        p.plan.profiles[id]={height,accessory:'watch'}
        p.plan.view=view
        p.plan.cast=null
        p.plan.density=0
        p.drawRoad()
      },role,id,view,height)
      await frame('hands-'+role+'-'+view+'-'+height)
    }
  }
  if(list.includes('views')){
    for(const role of ['road','city','low'])for(let view=0;view<5;view++){
      await run((role,view)=>{
        const p=lab.korea.panel
        p.plan.pilot={role,id:-1}
        p.plan.view=view
        p.plan.cast=null
        p.drawRoad()
      },role,view)
      await frame(role+'-'+view)
    }
  }
})
