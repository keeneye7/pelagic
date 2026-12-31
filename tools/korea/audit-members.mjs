// SPDX-License-Identifier: MIT
// One real catalogue. Compare the neutral GNM vertices before applying
// the blink, neck seam and pedalling poses. Then capture the dressed view.
import {strict as a} from 'node:assert'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import {localPage,softwareTitle,testGPU} from './local-page.mjs'
import {collectGLSL,shaderList} from '../gpu/cases.mjs'
import {yuna,members,castRoles} from '../../src/korea/people/identity.js'

const [directory,flags]=process.argv.slice(2)
a.ok(directory,'Pass the output directory, optionally a WebGL shader dump, --sample or --locks')
const locks=flags==='--locks',sample=flags==='--sample',dump=sample||locks?null:flags
const out=resolve(directory)
await mkdir(out,{recursive:true})
const roster=locks?[yuna]:sample?[yuna,members[0],members[8]]:[yuna,...members]
const digest=p=>createHash('sha256').update(p).digest('hex')
const report={software:softwareTitle,size:[1220,777],seconds:1.78,rows:[]}
process.env.PELAGIC_TIER='2'
await localPage(async page=>{
  const {resize,run,wait,open,clean,requireBackend,still,base,call,messages}=page
  if(dump){
    a.ok(!testGPU)
    await call('Page.addScriptToEvaluateOnNewDocument',{source:
      '('+collectGLSL.toString()+')('+JSON.stringify(base)+')'})
  }
  await resize(...report.size)
  await open('korea=people&person=club-02&bike=city&lang=ko')
  await wait('lab.korea?.panel?.gallery?.actors[0]?.rig')
  await requireBackend()
  // Use the production person() path. Capture each new actor at rest before
  // its very first gallery.frame. Only presentation controls are hidden.
  const camera={portrait:.29,road:1.18,city:.98,low:1.29,walk:.672,fan:.282}
  for(const {id,name} of roster){
    const member=id<0?'yuna':'club-'+String(id+1).padStart(2,'0')
    const rows=[]
    for(const view of locks?['portrait']:['portrait',...castRoles.slice(0,id<0?3:5)]){
      const file=member+'-'+view
      const shot=await run(async(id,view,angle,seconds)=>{
        const {g,korea}=lab,p=korea.panel,gal=p.gallery
        const role=view==='portrait'?'road':view
        if(!lab.fixed||lab.trainer.connected)throw Error('Need offline inspection')
        p.actorId=id;p.role=role;p.portrait=view==='portrait'
        p.fitting=false;p.compare=false
        gal.angle=angle;gal.time=seconds;gal.running=false
        const frame=gal.frame
        let rest
        try{
          gal.frame=function(now){
            const face=gal.actors[0].rig.facial.face.geometry
            rest=face.attributes.position.array.slice()
            frame.call(gal,now)
          }
          p.person()
        }finally{gal.frame=frame}
        document.querySelector('.kr-tool-wrap').style.visibility='hidden'
        const actor=gal.actors[0],{pose,person}=actor,cam=gal.cam,gl=g.ren.getContext()
        const {identity,motion,gear}=person
        const facial=actor.rig.facial
        const eyes=facial.centres.map(v=>v.clone().applyMatrix4(facial.face.matrixWorld).project(cam).toArray())
        const joints=[]
        for(const leg of pose.legs)for(const k of ['hand','elbow','ankle','knee']){
          const v=leg[k].clone().applyMatrix4(actor.layer.matrixWorld)
          joints.push(v.project(cam).toArray())
        }
        const {x,y,width,height}=g.canvas.getBoundingClientRect()
        const clip={x:Math.ceil(x),y:Math.ceil(y),width:Math.floor(width)-2,height:Math.floor(height)-2,scale:1}
        const sha=await crypto.subtle.digest('SHA-256',rest)
        if(gl.device)await gl.device.queue.onSubmittedWorkDone()
        return {view,role:person.role,identity,gear,motion,seconds:gal.time,vertexCount:rest.length/3,
          neutral:[...new Uint8Array(sha)].map(byte=>byte.toString(16).padStart(2,'0')).join(''),
          eyes,joints,clip,glsl:lab.shaderError}
      },id,view,camera[view],report.seconds)
      clean()
      a.equal(shot.identity.id,id)
      a.equal(shot.identity.name[1],name[1])
      a.equal(shot.role,view==='portrait'?'road':view)
      a.equal(shot.seconds,report.seconds)
      a.equal(shot.glsl,'')
      a.ok(shot.vertexCount>1000)
      if(rows.length){
        a.deepEqual(rows[0].identity,shot.identity,file)
        a.equal(rows[0].neutral,shot.neutral,file+' changed neutral geometry')
      }
      a.equal(shot.eyes.length,2)
      a.equal(shot.joints.length,8)
      const points=shot.eyes.concat(view==='portrait'?[]:shot.joints)
      a.ok(points.flat().every(v=>Number.isFinite(v)&&Math.abs(v)<1),file+' outside frame')
      await still(file,shot.clip)
      shot.file=file
      shot.sha256=digest(await readFile(join(out,file+'.png')))
      rows.push(shot)
      if(locks){
        report.turn=[]
        for(const [n,angle] of [.29,1.41,3.54,5.05,-.47].entries()){
          const state=await run(async(angle)=>{
            const {g,korea}=lab,gal=korea.panel.gallery,actor=gal.actors[0]
            gal.angle=angle
            gal.fitting=Math.abs(angle)>1.8;gal.portrait=!gal.fitting
            gal.dirty=true;gal.frame(0)
            const gl=g.ren.getContext()
            if(gl.device)await gl.device.queue.onSubmittedWorkDone()
            return {actor:actor.person.id,hair:actor.person.gear.hair,seconds:gal.time,
              angle:gal.angle,portrait:gal.portrait,matrix:gal.cam.matrixWorld.toArray()}
          },angle)
          a.equal(state.actor,-1);a.equal(state.seconds,report.seconds)
          a.equal(state.hair,'wave')
          const file='locks-'+n
          await still(file,shot.clip)
          const sha=digest(await readFile(join(out,file+'.png')))
          if(n===0)a.equal(shot.sha256,sha)
          report.turn.push({file,state,sha})
        }
      }
    }
    console.log('Inspected',member,rows.length,rows[0].neutral.slice(0,10))
    report.rows.push(...rows)
  }
  a.equal(new Set(report.rows.map(o=>o.sha256)).size,report.rows.length)
  a.equal(new Set(report.rows.map(o=>o.neutral)).size,roster.length,'Duplicate neutral face')
  report.warnings=[...new Set(messages)].slice(0,8)
  report.cache=await run(()=>lab.g.ren.getContext().compile?.stats??null)
  await requireBackend()
  if(dump){
    const programs=[]
    await shaderList(page,new Map(),programs,new Map())
    await writeFile(dump,JSON.stringify({programs}),{flag:'wx'})
  }
  await run(()=>lab.korea.panel.action('close'))
  clean()
},{screens:out})
await writeFile(join(out,'members.json'),JSON.stringify(report,null,2)+'\n')
console.log('Verified',report.rows.length,'selections',JSON.stringify(report.cache))
