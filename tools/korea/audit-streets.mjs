// SPDX-License-Identifier: MIT
// Reproducible game cameras, no renderer or lighting substitutions.
import {strict as assert} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage,softwareTitle} from './local-page.mjs'

process.env.PELAGIC_TIER??='2'
const result={browser:softwareTitle,frames:[]}
await localPage(async({open,resize,run,wait,clean,still,messages})=>{
  await resize(1436,879)
  await open('korea=01&lang=ko')
  await wait('lab.korea?.panel?.preview')
  for(const [name,s,view=4,sky=0] of [
    ['street-square',2060],['street-station',1798],['street-bus',1772,0],
    ['street-bikes',2401],['street-stop',1638,4,1],['street-blind',4192,3,2],
    ['street-office',5825],['street-porch',1812,1],['street-silhouette',1764,2],
    ['street-turn',2120,0],['street-dusk',1798,4,1],['street-grid',7533,0]
  ]){
    const row=await run((s,view,sky)=>{
      const {g,korea}=lab,ride=korea.panel.preview
      ride.seek(s)
      ride.time=3.125
      g.clock=4.2
      ride.changeCast({pilot:{role:'road',id:-1},view,cast:null,guest:null,density:.62,film:true})
      ride.skyMode=sky
      ride.focus=null
      g.optics.cut=true
      g.render(ride,0,false)
      const {x,y,width,height}=g.canvas.getBoundingClientRect()
      const d=g.korea.stages.get(ride.route).district
      return {s:ride.s,view,sky,tier:g.level,station:ride.route.mode,
        candidates:d.ctx.street?.items.filter(o=>Math.abs(s-o.s)<48).map(o=>o.node)??[],
        rect:{x,y,width,height,scale:1},shader:lab.shaderError,connected:lab.trainer.connected}
    },s,view,sky)
    clean()
    assert.equal(row.shader,'')
    assert.equal(row.connected,false)
    assert.equal(row.s,s)
    assert.equal(row.station,'kr-city-01')
    await still(name,row.rect)
    delete row.rect
    result.frames.push({name,...row})
    console.log(name,row.tier,row.candidates.length)
  }
  result.warnings=[...new Set(messages)].slice(0,8)
})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n')
