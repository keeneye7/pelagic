// SPDX-License-Identifier: MIT
// Keep the lossless inputs for comparison. Only the owner review album
// uses WebP. No third party images or identities are needed.
import {strict as a} from 'node:assert'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {difference} from '../gpu/compare.mjs'
import {members,yuna,castRoles} from '../../src/korea/people/identity.js'

const [left,right,folder]=process.argv.slice(2)
a.ok(folder,'Use <WebGL 2 folder> <WebGPU folder> <output folder>')
const digest=p=>createHash('sha256').update(p).digest('hex')
const lookup=async path=>JSON.parse(await readFile(join(path,'members.json'),'utf8'))
const [gl,gpu]=await Promise.all([left,right].map(lookup))
a.equal(gl.software,'SwiftShader WebGL 2')
a.equal(gpu.software,'SwiftShader WebGPU')
a.equal(gl.rows.length,148)
a.equal(gl.rows.length,gpu.rows.length)
a.equal(gl.seconds,gpu.seconds)
a.deepEqual(gl.size,gpu.size)
const index={method:'Two independent SwiftShader renders. Compare RGB8 from the lossless game captures before WebP encoding. Each role shares the neutral head position buffer of the portrait before expression and pose.',
  durationAtCapture:gl.seconds,viewport:gl.size,backend:[gl.software,gpu.software],cache:gpu.cache,
  warnings:[gl.warnings,gpu.warnings],people:[]}
const frames=[]
const load=async(path,row)=>{
  const bytes=await readFile(join(path,row.file+'.png'))
  a.equal(digest(bytes),row.sha256)
  const image=await loadImage(bytes),{width:w,height:h}=image
  a.equal(w,row.clip.width);a.equal(h,row.clip.height)
  a.ok(w>=640&&h>=360)
  const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
  ctx.drawImage(image,0,0)
  return {canvas,data:ctx.getImageData(0,0,w,h).data}
}
const fixed=x=>Math.round(x*1000000)/1e6
function measure(a,b,{width,height}){
  const {mae,peak,atLeast16}=difference(a,b,width,height)
  let sum=0,sq=0
  for(let i=0;i<b.length;i+=4)for(let k=i;k<i+3;k++){
    sum+=b[k];sq+=b[k]*b[k]
  }
  const n=width*height*3
  return {mae,peak,atLeast16,sd:fixed(Math.sqrt(sq/n-(sum/n)**2))}
}
await mkdir(join(folder,'members'),{recursive:true})
let j=0
for(const {id,name} of [yuna,...members]){
  const first=gl.rows[j]
  const slug=id<0?'yuna':'club-'+String(id+1).padStart(2,'0')
  const profile={id,slug,name,identity:first.identity,vertexCount:first.vertexCount,neutral:first.neutral,poses:[]}
  for(const view of ['portrait',...castRoles.slice(0,id<0?3:5)]){
    const g=gl.rows[j],w=gpu.rows[j++]
    const {sha256:glSHA,...aGL}=g,{sha256:gpuSHA,...aGPU}=w
    a.deepEqual(aGL,aGPU,g.file+' changed the camera, rig or pose')
    a.equal(g.view,view)
    a.equal(g.file,slug+'-'+view)
    a.equal(g.identity.id,id)
    a.deepEqual(g.identity,profile.identity)
    a.equal(g.neutral,profile.neutral)
    a.equal(g.vertexCount,profile.vertexCount)
    const [before,after]=await Promise.all([load(left,g),load(right,w)])
    const diff=measure(before.data,after.data,g.clip)
    frames.push(diff)
    a.ok(diff.sd>7&&diff.mae<2,g.file+' '+JSON.stringify(diff))
    const encoded=await after.canvas.encode('webp',94)
    a.equal(encoded.toString('ascii',8,12),'WEBP')
    await writeFile(join(folder,'members',g.file+'.webp'),encoded)
    profile.poses.push({view,file:g.file,gear:g.gear,motion:g.motion,glSHA,gpuSHA,webpSHA:digest(encoded),...diff})
  }
  index.people.push(profile)
}
a.equal(j,gl.rows.length)
a.equal(new Set(index.people.map(o=>o.neutral)).size,index.people.length)
a.equal(new Set(index.people.flatMap(o=>o.poses.map(r=>r.webpSHA))).size,j)
index.summary={people:index.people.length,pairedFrames:frames.length,clubRoles:members.length*castRoles.length,
  eyesPerRender:j*2,limbPointsPerRender:(j-index.people.length)*8,
  meanMAE:fixed(frames.reduce((s,r)=>s+r.mae,0)/j),maxMAE:Math.max(...frames.map(r=>r.mae))}
await writeFile(join(folder,'members.json'),JSON.stringify(index,null,2)+'\n')
console.log(index.summary)
