// SPDX-License-Identifier: MIT
// Inspect close fits with the same live catalogue material and camera
// distance for both revisions. Only the inspection rig is reframed.
import {localPage,softwareTitle} from './local-page.mjs'
import {strict as a} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'

const dir=process.env.PELAGIC_STILLS
a.ok(dir,'Set PELAGIC_STILLS to a local output folder')
process.env.PELAGIC_TIER='2'
const report={browser:softwareTitle,rows:[]}
const poses=[
  {name:'city',id:8,role:'city',angle:3.42,phase:1.22},
  {name:'ride',id:-1,role:'city',angle:2.88,phase:1.51},
  {name:'cheer',id:14,role:'fan',cheer:'both',angle:3.48,phase:Math.PI/8},
  {name:'camera',id:14,role:'fan',cheer:'photo',angle:.45,phase:1.492,pan:true},
  {name:'road',id:8,role:'road',angle:2.59,phase:5*Math.PI/8,watts:370},
  {name:'tour',id:1,role:'walk',angle:-.62,phase:3.09}
]
await localPage(async({resize,open,wait,run,still,clean,messages})=>{
  await resize(1344,797)
  await open('korea=people&lang=ko')
  await wait('lab.korea?.panel?.gallery?.actors[0]?.rig')
  for(const spec of poses){
    const row=await run(spec=>{
      const {g,korea}=lab,gal=korea.panel.gallery
      // The toolbar gained an extra view button. Keep both inspections
      // independent of that UI change. The canvas and camera stay put.
      document.querySelector('.kr-tool-wrap').style.visibility='hidden'
      const {id,role,angle,phase,watts=180,cheer,pan}=spec
      const opts={clothes:'windbreaker',accessory:'sling',jersey:'glacier',shorts:'graphite',inseam:'midCut'}
      if(cheer)opts.cheer=cheer
      if(pan)Object.assign(opts,{weight:125,height:150,behavior:'spirited'})
      gal.show(role,id,opts)
      gal.running=false;gal.time=1.78;gal.angle=angle
      const actor=gal.actors[0],cam=gal.cam
      const rider=pan?cam.position.clone().set(4*Math.sin(phase),1.19,-1.54):null
      const body=actor.update({time:1.78,phase,crank:phase,watts,rpm:84,speed:8.2,lean:.35*Math.cos(phase),rider})
      const sensor=cam.setViewOffset,move=actor.update
      const band=actor.root.getObjectByName('Sling')
      const target=actor.rig.torso.localToWorld(cam.position.clone().set(0,.313,0))
      try{
        actor.update=()=>body
        cam.setViewOffset=function(width,height){
          this.position.set(Math.sin(angle),.176,-Math.cos(angle)).multiplyScalar(1.84).add(target)
          this.lookAt(target)
          return sensor.call(this,width,height,0,14,width,height)
        }
        gal.dirty=true
        gal.frame(performance.now())
        const {x,y,width,height}=g.canvas.getBoundingClientRect()
        return {camera:cam.matrixWorld.toArray(),projection:cam.projectionMatrix.toArray(),
          torso:band.matrixWorld.toArray(),band:band.geometry.attributes.position.count,pan:body.attention?.pan,
          shader:lab.shaderError,connected:lab.trainer.connected,rect:{x,y,width,height,scale:1}}
      }finally{actor.update=move;cam.setViewOffset=sensor}
    },spec)
    clean()
    a.equal(row.shader,'')
    a.equal(row.connected,false)
    if(spec.pan)a.ok(row.pan<-.3)
    a.ok(row.band>=288)
    await still('sling-'+spec.name,row.rect)
    const data=await readFile(resolve(dir,'sling-'+spec.name+'.png'))
    const sha256=createHash('sha256').update(data).digest('hex')
    report.rows.push({...spec,...row,sha256})
    console.log('sling',spec.name,sha256)
  }
  report.warnings=[...new Set(messages)].slice(0,10)
})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')
