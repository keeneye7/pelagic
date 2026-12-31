// SPDX-License-Identifier: MIT
import {Matrix4,Vector3} from 'three'
import {Shape,trimMaterial} from './shape.js'

const {sin,cos,PI}=Math
const ink=0x171e28,resin=0x2b353d,edge=0x556674,glass=0x142337,white=0xdee3d8

// First pose only. Measure the actual skin or sleeve where the strap sits,
// in the basis used by the forearm bone. Keep the face the same diameter
// for different riders, and vary strap length on its two axes.
function measure(suit,origin,x,y,z){
  const {skinIndex}=suit.geometry.attributes
  const p=new Vector3()
  let left=0,right=0,back=0,front=0
  for(let i=0;i<skinIndex.count;i++){
    if(skinIndex.getX(i)!==12)continue
    suit.getVertexPosition(i,p).sub(origin)
    if(Math.abs(p.dot(y))>.012)continue
    const u=p.dot(x),v=p.dot(z)
    left=Math.min(u,left);right=Math.max(u,right)
    back=Math.min(v,back);front=Math.max(v,front)
  }
  const rx=Math.max(.014,(right-left)*.5)
  const rz=Math.max(.014,(front-back)*.5)
  return {rx,rz,cx:(left+right)*.5,cz:(back+front)*.5}
}
function make(root,{rx,rz},simple){
  const b=new Shape(simple)
  const radius=simple?.018:.020
  const shell=rz+.0055
  b.loft([[-.011,rx-.001,rz-.001,ink],[-.0117,rx+.0018,rz+.0018,ink],
    [-.0104,rx+.0034,rz+.0034,resin],[.0104,rx+.0034,rz+.0034,resin],
    [.0117,rx+.0018,rz+.0018,ink],[.011,rx-.001,rz-.001,ink]],simple?12:36)
  b.line([0,0,rz-.001],[0,0,shell+.003],radius,ink,radius,simple?12:36)
  if(simple)b.oval([0,0,shell+.003],[radius,radius,.0015],edge)
  else{
    b.line([0,0,shell+.002],[0,0,shell+.0047],radius,edge,radius-.00035,40)
    b.oval([0,0,shell+.0045],[radius-.0009,radius-.0009,.0014],glass,undefined,36)
    b.line([.018,0,shell],[.022,0,shell],.0033,resin,.0033,10)
    for(let i=0;i<12;i++){
      const q=i*PI/6
      const r=i%3===0?.013:.015
      b.line([r*sin(q),r*cos(q),shell+.006],[.017*sin(q),.017*cos(q),shell+.006],
        i%3===0?.001:.00058,white,undefined,5)
    }
    b.line([0,0,shell+.006],[-.009,.006,shell+.006],.0012,white)
    b.line([.002,-.002,shell+.0065],[.012,.007,shell+.0065],.00091,white)
    b.line([.003,.005,shell+.0072],[-.008,-.012,shell+.0072],.00058,0xff6f36)
    for(const sign of [-1,1]){
      b.box([0,sign*.018,rz+.002],[.024,.005,.005],resin)
      b.box([0,sign*.019,rz+.003],[.018,.0015,.003],edge)
    }
  }
  return b.add(root,'Watch',trimMaterial)
}
export function wristwatch(root,suit,simple){
  const x=new Vector3(),y=x.clone(),z=x.clone(),anchor=x.clone(),basis=new Matrix4()
  let fit,watch
  return ({hand,elbow})=>{
    y.subVectors(hand,elbow).normalize()
    x.set(1,0,0).addScaledVector(y,-y.x)
    if(x.lengthSq()<1e-8)x.set(0,0,1)
    x.normalize()
    z.crossVectors(x,y).normalize()
    anchor.copy(hand).lerp(elbow,.153)
    if(!watch){
      fit=measure(suit,anchor,x,y,z)
      watch=make(root,fit,simple)
    }
    watch.position.copy(anchor).addScaledVector(x,fit.cx).addScaledVector(z,fit.cz)
    watch.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z))
  }
}
