// SPDX-License-Identifier: MIT
// glTF 2.0, core types only. Each model owns one copy of the primitive
// geometry per shape. Nodes instance meshes with ordinary TRS transforms.
// All lighting, traffic, road labels and the camera belong to the game.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import validator from 'gltf-validator'
import {KoreaRoute} from '../../../src/korea/course.js'
import {RoadIndex} from '../../../src/korea/places/station.js'
import {Batch} from '../../../src/korea/places/batch.js'
import {landmark} from '../../../src/korea/places/landmarks.js'

const here=fileURLToPath(new URL('../../../public/korea/',import.meta.url))
const out=join(here,'models','places')
const database=ref=>JSON.parse(readFileSync(join(here,'db',ref+'.json'),'utf8'))
const author='Pelagic contributors (MIT). OSM-derived coordinates © OpenStreetMap contributors (ODbL 1.0), https://www.openstreetmap.org/copyright'
const round=n=>+n.toFixed(7)
const floor4=n=>(n+3)&-4
const vec=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion(),mat=new T.Matrix4()
const color=new T.Color()

function localized(item,index){
  const [x,n]=item.xy,c=Math.cos(item.angle),s=Math.sin(item.angle)
  const axis=item.axis?.map(([e,u])=>[c*(e-x)+s*(u-n),-s*(e-x)+c*(u-n)])
  return {
    layout:{...item,xy:[0,0],axis,angle:0,base:0},
    index:{nearest:(u,w,radius)=>index.nearest(x+c*u+s*w,-n-s*u+c*w,radius)}
  }
}

function serialize(label,site,brush){
  const doc={
    asset:{version:'2.0',generator:'Pelagic Korea · architectural profiles',copyright:author},
    scene:0,scenes:[{name:label,extras:site,nodes:[]}],
    nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[{byteLength:0}]
  }
  const chunks=[],byColor=new Map(),byShape=new Map(),variant=new Map()
  let triangles=0
  const add=(list,value)=>list.push(value)-1
  function view(array,size,target,measure=false){
    const bytes=Buffer.from(array.buffer,array.byteOffset,array.byteLength)
    const info={buffer:0,byteOffset:doc.buffers[0].byteLength,byteLength:bytes.length,target}
    chunks.push(bytes)
    if(floor4(bytes.length)>bytes.length)chunks.push(Buffer.alloc(floor4(bytes.length)-bytes.length))
    doc.buffers[0].byteLength+=floor4(bytes.length)
    const componentType=array instanceof Uint16Array?5123:array instanceof Uint32Array?5125:5126
    const record={bufferView:add(doc.bufferViews,info),componentType,count:array.length/size,type:size===1?'SCALAR':'VEC'+size}
    if(measure){
      const box=new T.Box3().setFromArray(array)
      record.min=box.min.toArray()
      record.max=box.max.toArray()
    }
    return add(doc.accessors,record)
  }
  function shape(k,g){
    if(!byShape.has(k)){
      const p=g.getAttribute('position')
      const n=g.getAttribute('normal')
      const normals=new Float32Array(n.count*3)
      for(let i=0;i<n.count;i++){
        vec.fromBufferAttribute(n,i)
        assert(vec.lengthSq()>.02,'degenerate normal in '+k+' for '+label+' at vertex '+i)
        vec.normalize().toArray(normals,i*3)
      }
      const attr={POSITION:view(p.array,3,34962,true),NORMAL:view(normals,3,34962)}
      if(g.attributes.color)attr.COLOR_0=view(g.attributes.color.array,3,34962)
      const prim={attributes:attr}
      if(g.index)prim.indices=view(g.index.array,1,34963)
      byShape.set(k,prim)
    }
    return byShape.get(k)
  }
  function addNode(name,k,g,matrix,rgba){
    const col=rgba.map(n=>round(Math.max(0,Math.min(1,n))))
    const paint=col.join('-')
    const id=k+'-'+paint
    if(!variant.has(id)){
      if(!byColor.has(paint)){
        const metallic=k.startsWith('panel')?.31:.056
        const pbrMetallicRoughness={baseColorFactor:[...col,1],metallicFactor:metallic,roughnessFactor:metallic>.3?.44:.76}
        byColor.set(paint,add(doc.materials,{doubleSided:true,pbrMetallicRoughness}))
      }
      const primitive={...shape(k,g),material:byColor.get(paint)}
      variant.set(id,add(doc.meshes,{name:k,primitives:[primitive]}))
    }
    const node={name,mesh:variant.get(id)}
    if(matrix){
      matrix.decompose(vec,q,scale)
      q.normalize()
      if(vec.lengthSq()>1e-12)node.translation=vec.toArray().map(round)
      if(Math.abs(q.w)<.999999999999)node.rotation=q.toArray().map(round)
      if(scale.x!==1||scale.y!==1||scale.z!==1)node.scale=scale.toArray().map(round)
      assert.ok(scale.x>0&&scale.y>0&&scale.z>0)
    }
    triangles+=(g.index?.count??g.attributes.position.count)/3
    doc.scenes[0].nodes.push(add(doc.nodes,node))
  }
  for(const [k,{mesh,n}] of Object.entries(brush.buckets)){
    for(let i=0;i<n;i++){
      mesh.getMatrixAt(i,mat)
      mesh.getColorAt(i,color)
      addNode(k+'_'+i,k,mesh.geometry,mat,color.toArray())
    }
  }
  for(const [i,p] of brush.patches.entries()){
    addNode(p.name,'panel'+i,p.geometry,null,[1,1,1])
  }
  const json=Buffer.from(JSON.stringify(doc))
  const raw=Buffer.concat(chunks)
  const n=floor4(json.length)
  const bytes=Buffer.alloc(28+n+raw.length,32)
  bytes.write('glTF',0)
  bytes.writeUInt32LE(2,4);bytes.writeUInt32LE(bytes.length,8)
  bytes.writeUInt32LE(n,12);bytes.write('JSON',16)
  json.copy(bytes,20)
  bytes.writeUInt32LE(raw.length,20+n);bytes.write('BIN\0',24+n)
  raw.copy(bytes,28+n)
  return {bytes,triangles,parts:doc.nodes.length}
}
export async function validateSite(bytes,metadata){
  const file=metadata.file
  const {issues}=await validator.validateBytes(new Uint8Array(bytes),{uri:file,maxIssues:40})
  assert.equal(issues.numErrors+issues.numWarnings,0,file+' '+JSON.stringify(issues.messages.slice(0,4)))
  const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  assert.equal(animations.length,0)
  assert.equal(scene.children.length,metadata.parts)
  assert.equal(scene.userData.name,metadata.name)
  const box=new T.Box3().setFromObject(scene)
  const extent=box.getSize(new T.Vector3()).toArray()
  assert.ok(extent.every(v=>v>0&&Number.isFinite(v)),file+' bounds')
  const g=new Set(),m=new Set()
  scene.traverse(o=>{if(o.geometry)g.add(o.geometry);if(o.material)m.add(o.material)})
  for(const item of [...g,...m])item.dispose()
  return {extent:extent.map(v=>+v.toFixed(3)),errors:issues.numErrors,warnings:issues.numWarnings}
}
export async function exportSites({check=false}={}){
  const catalog=[]
  mkdirSync(out,{recursive:true})
  for(const group of ['city','river','seoulwest','bugak','namsan']){
    const doc=database('stages/kr-'+group+'-01')
    const field=database('seoul/'+group)
    const route=new KoreaRoute(doc,database('groups/'+group),field)
    const index=new RoadIndex(route,route.spans)
    for(const [i,item] of field.landmarks.entries()){
      const file=group+'-'+String(i+1).padStart(2,'0')+'-'+item.type+'.glb'
      const meta={
        file,group,type:item.type,name:item.name,ways:item.ways,
        stationM:item.s,gps:item.gps,anchorXZ:[item.xy[0],-item.xy[1]],yawRad:item.angle,baseM:item.base
      }
      const batch=new Batch(new T.Group())
      const local=localized(item,index)
      landmark(batch,local.layout,local.index)
      batch.finish()
      const {bytes,triangles,parts}=serialize(item.name,meta,batch)
      batch.dispose()
      const report=await validateSite(bytes,{...meta,parts})
      const sha256=createHash('sha256').update(bytes).digest('hex')
      if(check)assert.equal(createHash('sha256').update(readFileSync(join(out,file))).digest('hex'),sha256,file)
      else writeFileSync(join(out,file),bytes)
      catalog.push({...meta,parts,triangles,bytes:bytes.length,sha256,...report})
    }
  }
  assert.equal(catalog.length,32)
  const list=JSON.stringify(catalog,null,2)+'\n'
  if(check)assert.equal(readFileSync(join(out,'catalog.json'),'utf8'),list)
  else writeFileSync(join(out,'catalog.json'),list)
  return catalog
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const items=await exportSites({check:process.argv.includes('--check')})
  const sum=key=>items.reduce((n,p)=>n+p[key],0)
  console.log(JSON.stringify({validator:validator.version(),sites:items.length,parts:sum('parts'),triangles:sum('triangles'),bytes:sum('bytes'),errors:sum('errors'),warnings:sum('warnings')}))
}
