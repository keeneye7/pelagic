// SPDX-License-Identifier: MIT
import {BufferGeometry,BufferAttribute,Mesh,Sphere,Matrix4,Frustum,DynamicDrawUsage} from 'three'

// A cutting is prepared in small sections, but drawing every surface of
// every section separately is expensive on mobile. Keep six consecutive
// sections of ONE material together, including for the shadow pass. Only
// append the new strip when crossing an ordinary 96 m boundary. No merging
// in a render callback and no change to material or road coordinates.
const pages=6,cone=new Frustum(),view=new Matrix4()
function buffer(array,size){
  const attr=new BufferAttribute(array,size).setUsage(DynamicDrawUsage)
  attr.onUpload(()=>attr.clearUpdateRanges())
  return attr
}
function changed(attr,start,count){
  attr.addUpdateRange(start,count)
  attr.needsUpdate=true
}

class Span{
  constructor(root,source){
    const mesh=this.mesh=new Mesh(new BufferGeometry(),source.material)
    mesh.castShadow=source.castShadow
    mesh.receiveShadow=source.receiveShadow
    mesh.name=source.name
    mesh.matrixAutoUpdate=false
    this.parts=[]
    mesh.onBeforeRender=(_renderer,_scene,camera)=>this.range(camera)
    mesh.onBeforeShadow=(_renderer,_object,_camera,sun)=>this.range(sun)
    mesh.onAfterRender=mesh.onAfterShadow=()=>this.whole()
    root.add(mesh)
  }
  range(camera){
    const mesh=this.mesh,rows=this.parts
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
    cone.setFromProjectionMatrix(view,camera.coordinateSystem,camera.reversedDepth)
    let a=0,b=rows.length-1
    while(a<=b&&!cone.intersectsSphere(rows[a].source.boundingSphere))a++
    while(b>=a&&!cone.intersectsSphere(rows[b].source.boundingSphere))b--
    if(a>b)mesh.geometry.setDrawRange(0,0)
    else mesh.geometry.setDrawRange(rows[a].first,rows[b].end-rows[a].first)
  }
  whole(){
    const rows=this.parts
    if(rows.length)this.mesh.geometry.setDrawRange(rows[0].first,rows.at(-1).end-rows[0].first)
  }
  bounds(){
    const s=this.mesh.geometry.boundingSphere
    s.makeEmpty()
    for(const p of this.parts)s.union(p.source.boundingSphere)
    this.whole()
  }
  reserve(){
    let nv=0,ni=0
    for(const {source} of this.parts){
      nv=Math.max(nv,source.attributes.position.count)
      ni=Math.max(ni,source.index.count)
    }
    // Capacity grows only when a denser section first arrives. Buffers
    // have 32-bit elements for WebGPU's aligned subrange uploads.
    const g=new BufferGeometry()
    g.setIndex(buffer(new Uint32Array(ni*pages),1))
    for(const [name,attr] of Object.entries(this.parts[0].source.attributes))
      g.setAttribute(name,buffer(new Float32Array(nv*pages*attr.itemSize),attr.itemSize))
    g.boundingSphere=new Sphere()
    this.mesh.geometry.dispose()
    this.mesh.geometry=g
    this.vertices=this.indices=0
    for(const p of this.parts)this.append(p)
  }
  append(part){
    const g=this.mesh.geometry,source=part.source
    for(const [name,attr] of Object.entries(g.attributes)){
      const start=this.vertices*attr.itemSize
      const data=source.attributes[name].array
      attr.array.set(data,start)
      changed(attr,start,data.length)
    }
    const src=source.index.array,out=g.index.array
    part.first=this.indices
    for(let i=0;i<src.length;i++)out[this.indices+i]=src[i]+this.vertices
    changed(g.index,this.indices,src.length)
    part.end=this.indices+=src.length
    this.vertices+=source.attributes.position.count
  }
  bind(i,source){
    const part={i,source}
    const rows=this.parts,g=this.mesh.geometry
    const forward=rows.length&&rows.at(-1).i<i
    rows.push(part)
    if(forward&&this.vertices+source.attributes.position.count<=g.attributes.position.count&&
       this.indices+source.index.count<=g.index.count)this.append(part)
    else{
      rows.sort((a,b)=>a.i-b.i)
      this.reserve()
    }
    this.bounds()
  }
  unbind(i){
    const rows=this.parts
    const n=rows.findIndex(p=>p.i===i)
    if(n<0)return false
    rows.splice(n,1)
    if(!rows.length){
      this.mesh.removeFromParent()
      this.mesh.geometry.dispose()
      return true
    }
    // A full seek may evict an arbitrary subset. Don't show stale indices.
    if(n>0&&n<rows.length)this.reserve()
    this.bounds()
    return false
  }
}

export class RoadBatches{
  constructor(root){
    this.root=root
    this.blocks=new Map()
  }
  add(i,page){
    const k=Math.floor(i/pages)
    for(const mesh of page.children){
      if(mesh.userData.bayStart==null)continue
      if(!this.blocks.has(k))this.blocks.set(k,new Map())
      const row=this.blocks.get(k)
      if(!row.has(mesh.material))row.set(mesh.material,new Span(this.root,mesh))
      // Retain CPU sources until eviction for non-linear seeks. They are
      // never sent to the renderer as individual objects.
      mesh.visible=false
      row.get(mesh.material).bind(i,mesh.geometry)
    }
  }
  drop(i){
    const k=Math.floor(i/pages),row=this.blocks.get(k)
    if(!row)return
    for(const [material,span] of row)if(span.unbind(i))row.delete(material)
    if(!row.size)this.blocks.delete(k)
  }
}
