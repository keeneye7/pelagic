// SPDX-License-Identifier: MIT
// Sample fixed simulation steps in software. No frame timing or hardware.
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage,softwareTitle} from './local-page.mjs'
import {getApproach} from '../../src/korea/approach.js'

process.env.PELAGIC_TIER='2'
const report={browser:softwareTitle,cases:[],warnings:[]}
const points=['kr-river-01','kr-cross-03'].map(id=>getApproach(id,'seongsu'))
await localPage(async({resize,open,run,still,wait,clean,messages})=>{
  await resize(1380,824)
  await open('korea=04&lang=ko')
  await wait('lab.korea?.panel?.preview')
  const begin=async id=>{
    await run(id=>{
      const p=lab.korea.panel
      if(p.spec.id===id)return
      p.stageById(id)
      p.plan.view=4
      p.plan.cast=null
      p.refresh()
    },id)
    await wait('lab.korea.panel.preview')
  }
  async function sample(name,station,role,view,reduced=false){
    const data=await run((station,role,view,reduced)=>{
      const {g,korea}=lab
      const ride=korea.panel.preview
      g.reduced=reduced
      ride.changeCast({pilot:{id:-1,role},view,density:2,film:true})
      ride.seek(station)
      ride.time=ride.ticks=0
      ride.skyMode=0
      ride.speed=14.4;ride.rpm=90;ride.watts=190
      ride.wheel=ride.crank=ride.distance=0
      ride.focus=null
      g.render(ride,0,false)
      // The scene restores daylight after every draw to protect other
      // worlds. Sample inside the draw, then check the neutral value too.
      const w=g.korea
      const daylight=()=>(w.standard?g.hero:w.actor.rig).facial.daylight.toArray()
      const render=g.optics.render,own=Object.hasOwn(g.optics,'render')
      let eye
      g.optics.render=function(...args){
        eye=daylight()
        return render.apply(this,args)
      }
      try{
        for(let j=0;j<2;j++){
          for(let i=0;i<4;i++)ride.tick({watts:190,cadence:90},1/120)
          g.render(ride,1/30,false)
        }
      }finally{
        if(own)g.optics.render=render
        else delete g.optics.render
      }
      const m=g.optics.koreaFinish.material,u=m.uniforms
      const {district}=w.stages.get(ride.route)
      const {x,y,width,height}=g.canvas.getBoundingClientRect()
      return {rect:{x,y,width,height,scale:1},stage:ride.mode,role,view,reduced,
        station:ride.s,distance:ride.distance,speed:ride.speed,
        shutter:m.defines.TRACK_RIDERS===1,velocity:u.measured.value,
        radii:reduced?null:[u.krRear.value[0].w,u.krFront.value[0].w],
        shutterSpeed:reduced?null:u.krUpright.value[0].w,
        shade:district.shade(ride.s),sun:g.light.sun.value.toArray(),gold:w.gold,
        direct:district.shadeAtStation(ride.s,ride.lane),lane:ride.lane,
        eye,after:daylight(),
        glsl:lab.shaderError,device:lab.trainer.connected}
    },station,role,view,reduced)
    clean()
    a.equal(data.glsl,'')
    a.equal(data.device,false)
    a.equal(data.eye[2],1)
    a.deepEqual(data.after,[1,1,0])
    a.equal(data.shutter,!reduced)
    a.ok(data.distance>0&&Number.isFinite(data.shade))
    if(!reduced){
      a.equal(data.velocity,1)
      a.equal(data.shutterSpeed,Math.abs(data.speed))
      a.deepEqual(data.radii,{road:[.355,.355],city:[.343,.343],low:[.3,.225]}[role])
    }
    await still(name,data.rect)
    delete data.rect
    report.cases.push({name,...data})
    console.log(name,data.stage,data.shade.toFixed(3))
    return data
  }
  const [east,cross]=points
  await begin(east.id)
  for(const role of ['road','city','low']){
    for(const view of [1,4])await sample(role+(view===4?'-handle':'-side'),east.station-59,role,view)
  }
  await sample('motion-reduced',east.station-59,'road',1,true)
  const compare=async(point,label)=>{
    await begin(point.id)
    const samples=[]
    for(const [tag,delta] of [['arrive',-65],['below',0],['sun-path',57],['ramp',65],['open',96],['depart',164]]){
      samples.push(await sample(label+'-'+tag,point.station+delta,'road',3))
    }
    // An oblique beam blocks the sun before the rider is directly under
    // it. Keep these independent when computing the glint and sky fill.
    a.deepEqual(samples.map(o=>Math.round(o.shade)),[0,1,0,1,0,0])
    a.deepEqual(samples.map(o=>Math.round(o.direct)),[0,1,1,0,0,0])
    const [,,shadow,beam]=samples
    a.ok(shadow.eye[0]<beam.eye[0]&&shadow.eye[1]>beam.eye[1])
    return samples
  }
  const a1=await compare(east,'east'),a2=await compare(cross,'cross')
  for(let i=0;i<a1.length;i++){
    a.deepEqual(a1[i].sun,a2[i].sun)
    a.equal(a1[i].gold,a2[i].gold)
    a.ok(Math.abs(a1[i].shade-a2[i].shade)<.03)
    a.ok(Math.abs(a1[i].direct-a2[i].direct)<.03)
    a.ok(a1[i].eye.every((v,j)=>Math.abs(v-a2[i].eye[j])<.03))
  }
  report.warnings=[...new Set(messages)].slice(0,10)
})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')
console.log('Checked',report.cases.length,'motion states')
