#!/usr/bin/env node
// SPDX-License-Identifier: MIT
import {readdirSync,readFileSync,unlinkSync,rmdirSync,writeFileSync,openSync,writeSync,closeSync,mkdtempSync,renameSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {virtual,assets as target,revision} from './sdk.mjs'
import {createHash} from 'node:crypto'
import {label} from '../../src/raceSuit.js'
import {sumida,media,withCanvas} from './sumida.mjs'
import {park} from './canopy.mjs'
import {terraces,vessel} from '../../src/atlas/asakusa.js'
import {driftMap,petalMap} from '../../src/atlas/hanami.js'
import {panels} from './panels.mjs'

const {buildVirtualMesh,ready}=await virtual('build')
const {createDecoded,decodeStep,cutMesh}=await virtual('format')
await ready
// The host hard-links content-addressed files. Never truncate a previous
// build's inputs, even when packing over a development build.
const assets=mkdtempSync(target+'.stage-')
const {root,data,kit,trees,route}=await sumida()
const out=(name,data)=>writeFileSync(join(assets,name),data)

function packfile(name){
  const fd=openSync(join(assets,name),'w')
  let size=0
  return {
    append(array){
      const start=size
      const bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength)
      if(bytes.length%4!==0)throw Error('Unaligned geometry')
      while(size<start+bytes.length){
        const n=writeSync(fd,bytes,size-start,start+bytes.length-size)
        if(!n)throw Error('Could not write '+name)
        size+=n
      }
      return start
    },
    finish(){closeSync(fd);return size}
  }
}
const tiles=packfile('sumida.bin'),base=packfile('base.bin')
const book={revision,version:1,length:route.length,plots:data.buildings.length,
  credits:data.credits,meshes:[],fixed:[],actors:[],signs:[],trees:trees.length/3}
function flat({position,normal,index,uv,surf,paint}){
  return {vertices:position.length/3,indices:index.length,
    p:base.append(position),n:base.append(normal),i:base.append(Uint32Array.from(index)),
    u:uv&&base.append(uv),s:surf&&base.append(surf),c:paint&&base.append(paint)}
}
let triangles=0,rayCount=0,clusters=0
function stream(shape,name,{shadow,instances}={}){
  const {bytes,record}=buildVirtualMesh(shape,{name,sloppy:!!instances})
  record.offset=tiles.append(bytes)
  const d=createDecoded(record,record.steps.length)
  for(const [k,step] of record.steps.entries())
    decodeStep(record,k,bytes.subarray(step.offset,step.offset+step.bytes),d)
  // Keep handrails and curb shadows attached. Distant ornament can use
  // the same DAG at a coarser cut without fetching every facade on entry.
  const proxy=shadow||cutMesh(d,.065)
  if(!proxy.index.length)throw Error('Missing ray proxy '+name)
  record.user={...flat(proxy),instances}
  triangles+=record.steps.at(-1).triangles
  clusters+=record.steps.at(-1).clusters
  rayCount+=proxy.index.length/3
  book.meshes.push(record)
}
for(const node of root.children){
  if(!node.isMesh)continue
  const g=node.geometry,{position,normal,panel,verge,pavingAxis}=g.attributes
  if(panel)stream(panels(g),'district-'+book.meshes.length)
  else if(pavingAxis||verge){
    const a=pavingAxis||verge,uv=new Float32Array(position.count*2)
    for(let i=0;i<a.count;i++){uv[2*i]=a.getX(i);uv[2*i+1]=a.getY(i)}
    book.fixed.push({kind:pavingAxis?'lane':'banks',...flat({position:position.array,normal:normal.array,index:g.index.array,uv})})
  }else if(node.material.map){
    const file='plate-'+book.signs.length+'.png'
    out(file,node.material.map.image.toBuffer('image/png'))
    book.signs.push({file,at:node.position.toArray(),angle:node.rotation.y,
      w:g.parameters.width,h:g.parameters.height})
  }
}
for(const {group,animate,period} of kit.actors){
  const parts=group.children.map(o=>flat(panels(o.geometry)))
  const count=Math.ceil(period*20)
  const keys=Array.from({length:count},(_,i)=>animate(period*i/count).map(x=>+x.toFixed(5)))
  book.actors.push({parts,period,keys})
}
book.channel={banks:data.banks,bridges:data.bridges}
book.hulls=[false,true].map(small=>{
  kit.mover(local=>vessel(local,small),()=>[0,0,0,0],1)
  const {group}=kit.actors.pop()
  root.remove(group)
  return group.children.map(o=>flat(panels(o.geometry)))
})
park(root,kit,trees,stream)
book.storage={tiles:tiles.finish(),base:base.finish(),triangles,clusters,rayCount}
out('pelagic.png',withCanvas(()=>label().image.toBuffer('image/png')))
out('route.json',media('atlas/tokyo.json'))
out('cover.bin',driftMap(kit,terraces).image.data)
out('petals.bin',petalMap().image.data)
for(const name of ['camellia','san'])out(name+'.jpg',media('rider/'+name+'.jpg'))
for(const name of ['heads','body','surface','expressions','forms','cloth'])out(name+'.bin',media('rider/'+name+'.bin'))
for(const name of ['asphalt_01_Diffuse.jpg','asphalt_01_nor_gl.jpg','paving.jpg','grass_ground_Diffuse.jpg','sky-midday.jpg','sky-dusk.jpg','grass_path_3_Diffuse.jpg'])
  out(name,media('art/'+name))
// A build owns exactly the bytes in its own manifest. Retain foreign
// assets, local changes and pre-manifest packs in the backup directory.
function digest(dir,name){
  return createHash('sha256').update(readFileSync(join(dir,name))).digest('hex')
}
book.files=Object.fromEntries(readdirSync(assets).map(name=>[name,digest(assets,name)]))
out('index.json',JSON.stringify(book))
const backup=assets+'.previous'
if(existsSync(target))renameSync(target,backup)
try{renameSync(assets,target)}catch(error){
  if(existsSync(assets+'.previous'))renameSync(assets+'.previous',target)
  throw error
}
if(existsSync(backup)){
  try{
    const old=JSON.parse(readFileSync(join(backup,'index.json'),'utf8'))
    const files=readdirSync(backup)
    if(old.version!==1||!old.files||files.some(k=>k!=='index.json'&&old.files[k]!==digest(backup,k)))
      throw Error('Changed or untracked content')
    for(const file of files)unlinkSync(join(backup,file))
    rmdirSync(backup)
  }catch(e){console.warn(e.message+'. Retained previous pack at '+backup)}
}
console.log('Sumida',route.length,'m,',book.meshes.length,'virtual meshes',book.storage)
