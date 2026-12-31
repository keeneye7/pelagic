// SPDX-License-Identifier: MIT
import * as T from 'three'

export const V=(...args)=>new T.Vector3(...args)
export const up=V(0,1,0)
export const TAU=Math.PI*2
export function random(seed){
  // Separate seeds per tree/sector keep the silhouette fixed on a seek.
  return ()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
}
export function point(r,d,h=0){
  return V(r.x+d*r.dn,r.y+d*r.bank+h,r.z+d*r.dx)
}
export const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
export const tint=(color,v=1)=>new T.Color(color).multiplyScalar(v)
export const white=new T.Color(1,1,1)
export class MeshData{
  constructor(){
    this.p=[];this.tex=[];this.color=[];this.idx=[]
  }
  add(v,u=0,t=0,c=white){
    this.p.push(v.x,v.y,v.z)
    this.tex.push(u,t)
    this.color.push(c.r,c.g,c.b)
    return this.p.length/3-1
  }
  quad(a,b,c,d){
    this.idx.push(a,b,d,b,c,d)
  }
  // Rows run forward along the road. Columns go left to right.
  strip(n,cols,fn){
    const k=this.p.length/3
    for(let i=0;i<=n;i++){
      fn(i,i/n)
      if(!i)continue
      for(let j=0;j<cols-1;j++){
        const a=k+(i-1)*cols+j
        this.quad(a,a+1,a+cols+1,a+cols)
      }
    }
  }
  finish(){
    if(this.tex.length*3!==this.p.length*2)throw Error('Missing mapping')
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.tex,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.color,3))
    geo.setIndex(this.idx)
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    return geo
  }
  mesh(parent,mat,label,cast=true,receive=true){
    if(!this.idx.length)return null
    const o=new T.Mesh(this.finish(),mat)
    o.name=label
    o.castShadow=cast
    o.receiveShadow=receive
    o.updateMatrix()
    o.matrixAutoUpdate=false
    parent.add(o)
    return o
  }
}
// Circular sections along a bent axis with parallel-transported local frame.
// No changing Frenet normal or per-segment caps in a continuous log.
export function tube(builder,path,radii,sides,color,options={}){
  let length=options.offset??0,axis
  const {repeat=1,around=1,caps=false,rough=0}=options
  const first=builder.p.length/3
  for(let j=0;j<path.length;j++){
    const p=path[j],d=path[Math.min(path.length-1,j+1)].clone().sub(path[Math.max(0,j-1)]).normalize()
    if(j)length+=p.distanceTo(path[j-1])
    if(!axis)axis=Math.abs(d.y)<.93?V(0,1,0):V(1,0,0)
    axis.addScaledVector(d,-d.dot(axis)).normalize()
    const other=V().crossVectors(d,axis)
    const radius=typeof radii==='number'?radii:radii[j]
    const c=typeof color==='function'?color(j):color
    for(let a=0;a<=sides;a++){
      const f=a/sides,phi=TAU*f
      const rad=radius*(1+rough*(.59*Math.cos(phi*3+.25*j)+.41*Math.sin(phi*5-.42*j)))
      const tangent=p.clone().addScaledVector(axis,rad*Math.cos(phi)).addScaledVector(other,rad*Math.sin(phi))
      const k=builder.add(tangent,around*f,length/repeat,c)
      if(a&&j)builder.quad(k-sides-2,k-sides-1,k,k-1)
    }
  }
  if(caps){
    const last=first+(sides+1)*(path.length-1)
    for(let i=1;i<sides-1;i++)builder.idx.push(first,first+i+1,first+i,last,last+i,last+i+1)
  }
}
export function instances(root,geometry,material,label,items,cast=true,receive=true){
  if(!items.length)return
  const object=new T.InstancedMesh(geometry,material,items.length)
  const dummy=new T.Object3D()
  for(let i=0;i<items.length;i++){
    const [p,scale,sx,sy,sz,c]=items[i]
    dummy.position.copy(p)
    dummy.scale.copy(scale)
    dummy.rotation.set(sx,sy,sz,'YXZ')
    dummy.updateMatrix()
    object.setMatrixAt(i,dummy.matrix)
    if(c)object.setColorAt(i,c)
  }
  object.name=label
  object.castShadow=cast
  object.receiveShadow=receive
  object.computeBoundingSphere()
  root.add(object)
  return object
}