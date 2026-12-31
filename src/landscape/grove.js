// SPDX-License-Identifier: MIT
import {Float32BufferAttribute,MeshLambertMaterial,DoubleSide} from 'three'
import {Sprays,deciduous,foliage} from '../korea/ihwa/wood.js'
import {MeshData,random,tint,V,TAU,tube} from '../korea/ihwa/geometry.js'

function tips(sprays){
  const g=sprays.finish()
  g.setAttribute('pliancy',new Float32BufferAttribute(sprays.bend,1))
  return g
}
// Bake once per shape. A twig can be triangular rather than round, but
// each fork, end point, root and texture origin has to stay attached.
function branch(builder,path,radii,sides,colour,opts){
  const size=path.length===8?6:3
  if(path.length===3&&radii[0]<.063){
    tube(builder,[path[0],path[2]],[radii[0],radii[2]],size,colour,opts)
  }else tube(builder,path,radii,size,colour,opts)
}
export function oak(seed,kind,close=false){
  const trunk=new MeshData(),leaves=new Sprays()
  deciduous(trunk,leaves,V(),11,.191,kind,random(seed),close,branch)
  return {trunk:trunk.finish(),leaves:tips(leaves)}
}
export function scrub(seed){
  const leaves=new Sprays(),r=random(seed)
  for(let k=0;k<11;k++){
    const f=k/10,d=TAU*(k*.38196+.32*r())
    const p=V(Math.cos(d)*f*.41,0,Math.sin(d)*f*.41)
    const w=.68+r()*.41,h=(1.32-.76*f)*(.7+.44*r())
    const colour=tint(r()<.23?0xdcca9f:0xc9c796,.58+.69*r())
    leaves.leaf(p,d,1.39-.61*f,w,h,r()<.15?2:r()<.5?0:1,colour,.41,r()-.5)
  }
  return tips(leaves)
}
export function leafStain(){
  const leaf=new MeshData()
  const r=random(6778142)
  // Three little folded blades and their contact patches. Do not depend
  // on a transparent billboard rotating towards the player.
  for(let k=0;k<3;k++){
    const dx=(r()-.5)*.32,dz=(r()-.5)*.73,az=r()*TAU
    const w=.023+r()*.019,l=.035+r()*.041
    const p=(x,y,z)=>V(dx+x*Math.cos(az)+z*Math.sin(az),y,dz+z*Math.cos(az)-x*Math.sin(az))
    const c=tint([0xe5b754,0x795032,0xc38342][k])
    const a=leaf.add(p(0,.004,-l),0,0,c)
    leaf.add(p(w,.008,-l*.12),0,0,c)
    leaf.add(p(0,.024,l),0,0,c)
    leaf.add(p(-w,.006,0),0,0,c.clone().multiplyScalar(.66))
    leaf.quad(a,a+1,a+2,a+3)
    const dark=tint(0x493929)
    const b=leaf.add(p(0,.002,-l),0,0,dark)
    leaf.add(p(w,.002,0),0,0,dark)
    leaf.add(p(.01,.002,l),0,0,dark)
    leaf.add(p(-w,.002,0),0,0,dark)
    leaf.quad(b,b+1,b+2,b+3)
  }
  return leaf.finish()
}
export function groveMaterials(kit,breeze){
  return {
    timber:new MeshLambertMaterial({map:kit.bark,vertexColors:true}),
    sprig:foliage(kit.leaves,breeze,'wayside-oak'),
    litter:new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
  }
}
