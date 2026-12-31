// SPDX-License-Identifier: MIT
// Deterministic poses and camera cuts. No physical display timings, trainer,
// user credentials, real camera input or captures from external sites.
import {localPage,softwareTitle} from './local-page.mjs'
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {approaches} from '../../src/korea/approach.js'

const gallery=process.argv[2]!=='road'
const roadside=process.argv[2]!=='studio'
const report={browser:softwareTitle,frames:[]}
await localPage(async({resize,open,run,evaluate,still,wait,clean,messages})=>{
  await resize(1344,797)
  await open('korea=01&lang=ko')
  await wait('lab.korea?.panel?.preview')
  const shoot=async(name,full=false)=>{
    clean()
    const state=await run(()=>{
      const {g,korea}=lab,p=korea.panel
      const {x,y,width,height}=g.canvas.getBoundingClientRect()
      const rig=p.gallery?.actors[0]?.rig
      const projection=p.gallery?.cam??g.cam
      return {rect:{x,y,width,height,scale:1},eyes:p.gallery?.actors[0]?.eyes()?.project(projection)?.toArray(),
        shader:lab.shaderError,device:lab.trainer.connected,quality:g.level,
        fov:projection.fov,tag:rig?.facial.stage.value??null}
    })
    a.equal(state.shader,'')
    a.equal(state.device,false)
    a.ok(Number.isFinite(state.fov))
    if(state.eyes){
      a.ok(Math.abs(state.eyes[0])<1&&Math.abs(state.eyes[1])<1,name+' face out of view')
      a.equal(state.tag,0)
    }
    await still(name,full?undefined:state.rect)
    report.frames.push({name,...state})
    console.log(name)
  }
  const action=async key=>run(key=>lab.korea.panel.action(key),key)
  const draw=async (id,s,view=4,sky=0,film=true)=>{
    await run(async(id,s,view,sky,film)=>{
      const p=lab.korea.panel
      if(p.spec.id!==id||!p.bundle){
        p.tab='scenes'
        p.stageById(id)
        p.plan.view=view
        p.spec.start=s
        p.plan.cast=null
        p.refresh()
      }
    },id,s,view,sky,film)
    await wait('lab.korea.panel.preview')
    await run((s,view,sky,film)=>{
      const p=lab.korea.panel
      const ride=p.preview
      ride.seek(s)
      ride.korea.view=view
      ride.korea.film=film
      ride.skyMode=sky
      ride.crank=1.21
      lab.g.render(ride,0,false)
    },s,view,sky,film)
  }
  if(roadside){
    await shoot('gwanghwamun',true)
    await draw('kr-city-01',2062,3)
    await shoot('road-front')
    const point=approaches('kr-river-01').find(p=>p.key==='seongsu')
    for(const [label,d] of [['before',-65],['under',0],['after',96]]){
      await draw(point.id,point.station+d)
      await shoot('seongsu-'+label)
      await draw(point.id,point.station+d,3)
      await shoot('face-'+label)
    }
    await draw(point.id,point.station+23,1)
    report.cockpit=await run(()=>{
      const {arms}=lab.g.korea
      return {vertices:arms.geometry?.attributes.position.count,active:arms.bound.length,
        clean:lab.g.hero.limbs.every(({forearm})=>forearm.geometry!==arms.geometry&&forearm.material!==arms.material)}
    })
    a.ok(report.cockpit.vertices>500)
    a.ok(report.cockpit.clean&&report.cockpit.active===0)
    await shoot('toward-river')
    await draw(point.id,point.station+23,1,1)
    await shoot('golden-river')
    await draw(point.id,point.station-58,4,0,false)
    await shoot('base-color')
    await draw(point.id,point.station-58,4,0,true)
    await shoot('graded-color')
    await draw('kr-cross-13',16700,4)
    await shoot('mountain-road')
    await draw('kr-jeju-01',9855,4)
    await shoot('coast-road')
  }
  if(gallery){
    await action('tab/people')
    await action('person/-1')
    await action('fabric/satin')
    await action('portrait')
    await shoot('studio',true)
    await shoot('yuna-portrait')
    await action('orbit')
    await run(()=>lab.korea.panel.gallery.frame(performance.now()))
    await shoot('yuna-angle')
    await action('compare')
    await shoot('three-bikes',true)
    await action('compare')
    await action('person/8')
    await action('role/walk')
    await shoot('walker')
    await action('role/fan')
    await shoot('supporter')
    await action('role/city')
    await action('portrait')
    await shoot('club-portrait')
    await action('portrait')
    for(const [w,h] of [[320,568],[568,320],[390,844],[1024,768]]){
      await resize(w,h)
      await run(()=>{const p=lab.korea.panel;p.resize();p.gallery.frame(performance.now())})
      await shoot('fit-'+w,true)
    }
    await action('close')
    a.equal(await evaluate('!lab.panel&&!lab.g.korea'),true)
  }
  report.warnings=[...new Set(messages)].slice(0,10)
})
if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(report,null,2)+'\n')
console.log('Checked',report.frames.length,'views')
