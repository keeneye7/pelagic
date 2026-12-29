// SPDX-License-Identifier: MIT
// Real triangles for clusters of leaves, with no alpha sheets in the BVH.
// The site survey and limb generator are shared with the WebGL district.
import {Vector3,Matrix4,CylinderGeometry,IcosahedronGeometry} from 'three'
import {rng,TAU} from '../../src/route.js'
import {anchorTrees,grow} from '../../src/atlas/sakura.js'
import {roadClearance} from '../../src/atlas/verge.js'
const v=(x,y,z)=>new Vector3(x,y,z)
const stem=new CylinderGeometry(.63,1,1,6,1,true).translate(0,.5,0)
const twig=new CylinderGeometry(.55,1,1,3,1,true).translate(0,.5,0)
const cluster=new IcosahedronGeometry(1,0)
const vec=new Vector3(),normal=new Vector3()

function writer(){
  const p=[],n=[],ink=[],surface=[],idx=[]
  function vertex(a,b,rgb,scale,bloom){
    p.push(a.x,a.y,a.z)
    n.push(b.x,b.y,b.z)
    for(const c of rgb)ink.push(Math.min(255,Math.round(c*scale)))
    ink.push(0)
    surface.push(bloom?196:228,0,bloom,0)
  }
  function part(g,m,rgb,light,bloom=0){
    const {position,normal:dir}=g.attributes,k=p.length/3
    for(let i=0;i<position.count;i++){
      vec.fromBufferAttribute(position,i).applyMatrix4(m)
      normal.fromBufferAttribute(dir,i).transformDirection(m)
      vertex(vec,normal,rgb,light,bloom)
    }
    if(g.index)for(const i of g.index.array)idx.push(k+i)
    else for(let i=0;i<position.count;i++)idx.push(k+i)
  }
  function leaf(a,u,w,rgb,light,bloom){
    const k=p.length/3
    vertex(vec.copy(a).add(u),normal,rgb,light,bloom)
    vertex(vec.copy(a).add(w).addScaledVector(u,-.76),normal,rgb,light*.93,bloom)
    vertex(vec.copy(a).sub(w).addScaledVector(u,-.62),normal,rgb,light*.96,bloom)
    idx.push(k,k+1,k+2)
  }
  function finish(){
    return {position:new Float32Array(p),normal:new Float32Array(n),uv:new Float32Array(p.length/3*2),
      paint:new Uint8Array(ink),surf:new Uint8Array(surface),index:new Uint32Array(idx)}
  }
  return {part,leaf,finish}
}

function canopy(variant,kind){
  const pink=kind<2,near=kind===0||kind===2,small=kind===3
  const groups=grow({x:0,z:0,h:8,cherry:pink,d:kind===0?7.1:kind===2?10:29,
    ux:1,uz:0,i:variant+5*kind,base:0})
  const rng0=rng(78431+variant*31+kind)
  const mesh=writer(),rays=writer(),matrix=new Matrix4()
  const palette=pink?[[249,196,212],[239,162,180],[255,218,221],[255,228,223],[244,184,206]]:
    [[116,146,64],[102,126,61],[129,147,71],[151,163,79],[87,119,52]]
  const wood=pink?[96,71,65]:[93,81,66]
  function each(i,fn){
    const g=groups[i]
    if(g)for(let j=0;j<g.count;j++){
      matrix.fromArray(g.m,j*16)
      fn(matrix,j,g.c[j*3+1])
    }
  }
  for(let i=0;i<4;i++)each(i,m=>{
    if(i<2||near||i===2&&!small)mesh.part(i?twig:stem,m,wood,.78+.29*rng0())
    if(i===0||!small&&i===1)rays.part(twig,m,wood,.9)
  })
  const flower=pink?22:11
  const direction=()=>{
    const y=2*rng0()-1,a=TAU*rng0(),r=Math.sqrt(1-y*y)
    return v(r*Math.cos(a),y,r*Math.sin(a))
  }
  const centre=new Vector3(),offset=new Vector3()
  // A ray sees the woody centre of each spray. Outer leaves transmit light.
  each(4,m=>rays.part(cluster,m.clone().multiply(new Matrix4().makeTranslation(0,.36,0))
    .scale(v(.401,.318,.385)),palette[1],.85,flower))
  for(const g of (near?[4,5,6]:[4,5]))each(g,(m,j,light)=>{
    const count=small?(g===4?77:37):g===4?98:g===5?(near?121:78):21
    const s=(small?.132:near?.062:.104)*(g===4?1.68:g===6?.7:1.13)
    const high=m.elements[13]/8
    const shade=(.71+.274*high)*light
    for(let k=0;k<count;k++){
      const q=direction().multiplyScalar(Math.cbrt(rng0()))
      centre.set(q.x*.457,q.y*.401+.37,q.z*.344).applyMatrix4(m)
      const col=palette[Math.floor(rng0()*palette.length)]
      const strength=shade*(.88+rng0()*.18+.1*q.y)
      for(let petal=0;petal<(small?5:near?12:8);petal++){
        const axis=direction()
        offset.copy(centre).addScaledVector(axis,s*(.44+1.28*rng0()))
        const u=direction(),w=direction().cross(u).normalize()
        normal.crossVectors(u,w).normalize()
        if(normal.y<0)normal.negate()
        normal.addScaledVector(axis,.28).normalize()
        const size=s*(.71+.63*rng0())
        mesh.leaf(offset,u.multiplyScalar(size*1.24),w.multiplyScalar(size*.896),
          col,strength*(.96+.124*rng0()),flower)
      }
    }
  })
  return {shape:mesh.finish(),shadow:rays.finish()}
}

export function park(root,kit,trees,stream){
  const fit=roadClearance(kit.route)
  const random=rng(321)
  const specimens=[[],[],[],[]]
  for(const tree of anchorTrees(root,kit.data)){
    const {x,base,z,d,cherry,h,ux,uz}=tree,close=d<14
    const k=cherry?(close?0:1):2
    const height=h/8
    const w=Math.min(height*(.921+.217*random()),(d-2.83)/(close&&cherry?4.43:5.47))
    if(w>.08)specimens[k].push([x,base,z,-Math.atan2(uz,ux)+(random()-.5)*.4,w,height])
  }
  for(let i=0;i<trees.length;i+=3){
    const x=trees[i],z=-trees[i+1],height=.641+random()*.883
    const width=fit(x,z,height*4)/4
    if(width>.08)specimens[3].push([x,trees[i+2]-.17,z,random()*TAU,width,Math.min(height,width*1.4)])
  }
  for(const [kind,locations] of specimens.entries()){
    const copies=[3,3,3,2][kind]
    for(let id=0;id<copies;id++){
      const instances=locations.filter((_,i)=>i%copies===id)
      if(!instances.length)continue
      const {shape,shadow}=canopy(id,kind)
      stream(shape,'crown-'+kind+'-'+id,{shadow,instances})
    }
  }
}
