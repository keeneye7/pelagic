// SPDX-License-Identifier: MIT
import {strict as a} from 'node:assert'
import {mkdir,writeFile} from 'node:fs/promises'
import {localPage,softwareTitle} from './local-page.mjs'
import {members,yuna} from '../../src/korea/people/identity.js'

// Open each member through the catalogue in a deterministic pose, check
// identity, both eye projections, and that the portrait state is unwound.
const report={software:softwareTitle,people:[],warnings:[]}
const cards=process.argv.includes('--cards')
const folder=new URL('../../public/korea/portraits/',import.meta.url)
if(cards)await mkdir(folder,{recursive:true})
// Render the editor's own live camera into a small WebP, with both eyes
// in the same part of each badge. The DOM controls stay below the crop.
async function badge(call,{rect,eyes,id}){
  const x=rect.x+(1+(eyes[0][0]+eyes[1][0])*.5)*rect.width*.5
  const y=rect.y+(1-(eyes[0][1]+eyes[1][1])*.5)*rect.height*.5
  const side=344
  const clip={x:Math.round(x-side*.5),y:Math.round(y-side*.5),width:side,height:side,scale:128/side}
  a.ok(clip.y>=rect.y&&clip.y+side<=rect.y+rect.height-64)
  const {data}=await call('Page.captureScreenshot',{format:'webp',quality:93,clip,captureBeyondViewport:false})
  const name=id<0?'yuna':'club-'+String(id+1).padStart(2,'0')
  const bytes=Buffer.from(data,'base64')
  a.equal(bytes.toString('ascii',8,12),'WEBP')
  await writeFile(new URL(name+'.webp',folder),bytes)
}
process.env.PELAGIC_TIER='2'
await localPage(async({open,resize,wait,run,clean,messages,still,call})=>{
  await resize(1220,777)
  await open('korea=people&lang=ko')
  await wait('lab.korea?.panel?.gallery?.actors[0]?.rig')
  const actions=async key=>run(key=>lab.korea.panel.action(key),key)
  await actions('portrait')
  for(const {id,name} of [yuna,...members]){
    if(id===0)await actions('role/city')
    if(id>-1)await actions('person/'+id)
    const row=await run(()=>{
      const {g,korea}=lab
      const {gallery}=korea.panel
      const actor=gallery.actors[0],cam=gallery.cam
      const {facial}=actor.rig,mat=facial.face.matrixWorld
      const {x,y,width,height}=g.canvas.getBoundingClientRect()
      const eyes=facial.centres.map(p=>p.clone().applyMatrix4(mat).project(cam).toArray())
      return {id:actor.person.id,name:actor.person.name[1],skin:actor.person.fit.skin,
        age:actor.person.options.age,hair:actor.person.fit.hair,
        eyes,face:gallery.portrait,tag:facial.stage.value,rig:facial.daylight.toArray(),
        shadowWidth:gallery.lights[0].shadow.camera.right*2,glsl:lab.shaderError,
        rect:{x,y,width,height,scale:1}}
    })
    clean()
    a.equal(row.id,id)
    a.equal(row.name,name[1])
    a.equal(row.face,true)
    a.equal(row.glsl,'')
    a.deepEqual(row.rig,[1,1,0])
    a.equal(row.tag,0)
    a.ok(row.shadowWidth<1.1)
    a.equal(row.eyes.length,2)
    for(const p of row.eyes)a.ok(p.every(v=>Number.isFinite(v)&&Math.abs(v)<.995))
    a.ok(Math.abs(row.eyes[1][0]-row.eyes[0][0])>.034)
    await still('person-'+String(id+1).padStart(2,'0'),row.rect)
    if(cards)await badge(call,row)
    delete row.rect
    report.people.push(row)
    console.log('Portrait',row.id,row.name)
  }
  await actions('compare')
  const {width,ids}=await run(()=>{
    const {lights,actors}=lab.korea.panel.gallery
    return {width:lights[0].shadow.camera.right*2,ids:actors.map(a=>a.person.id)}
  })
  a.ok(width>2.9)
  a.deepEqual(ids,[23,23,23])
  await actions('close')
  clean()
  a.equal(await run(()=>!lab.panel&&!lab.g.korea&&!lab.trainer.connected),true)
  report.warnings=[...new Set(messages)].slice(0,10)
})
if(process.argv[2]&&!process.argv[2].startsWith('--'))await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')
console.log('Checked',report.people.length,'portraits')
