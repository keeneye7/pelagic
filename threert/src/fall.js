// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {attribute,vec3,uniform,positionLocal,cameraPosition} from 'three/tsl'
import {rng,TAU} from '../../src/route.js'

// A spray belongs to a tree. The wind carries it down and across the path,
// so a rider who stops still sees the canopy shed its blossoms. Shrink both
// ends of the flight instead of blinking the petal back into the sky.
export function bloom(scene,book){
  const dice=rng(89116),points=[],motion=[],phase=[],index=[]
  for(const crown of book.meshes){
    if(!crown.name.startsWith('crown-0-'))continue
    for(const [x,y,z,angle,w,h] of crown.user.instances){
      for(let j=0;j<166;j++){
        const a=angle+TAU*dice(),r=4.65*Math.sqrt(dice())*w
        const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r
        const length=.011+dice()*.018,bend=.105+dice()*.274
        const tick=dice(),pace=.074+dice()*.089,direction=.71+.71*dice()
        const travel=4.3+dice()*6.4,top=(4.3+dice()*2.14)*h
        const start=points.length/3
        for(const [l,b] of [[-1,0],[.21,-.67],[1,.09],[-.08,.72]]){
          points.push(u,y,v)
          motion.push(length*l,length*b,bend,direction)
          phase.push(tick,pace,travel,top)
        }
        index.push(start,start+1,start+2,start,start+2,start+3)
      }
    }
  }
  const geo=new T.BufferGeometry(),t=uniform(0)
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('motion',new T.Float32BufferAttribute(motion,4))
  geo.setAttribute('cycle',new T.Float32BufferAttribute(phase,4))
  geo.setIndex(index)
  const c=attribute('cycle','vec4'),m=attribute('motion','vec4')
  const drop=t.mul(c.y).add(c.x).fract(),roll=drop.mul(32).add(m.w.mul(96))
  const edge=drop.smoothstep(.02,.17).mul(drop.smoothstep(.83,.986).oneMinus())
  const near=cameraPosition.sub(positionLocal).length().smoothstep(41,86).oneMinus()
  const drift=drop.mul(c.z).add(roll.mul(.37).sin().mul(.741))
  const centre=positionLocal.add(vec3(drift.mul(m.w.cos()),drop.oneMinus().mul(c.w)
    .add(roll.mul(.61).cos().mul(m.z)),drift.mul(m.w.sin())))
  const blade=vec3(m.x.mul(roll.sin()),m.y.mul(roll.mul(.568).cos()),m.x.mul(roll.cos()).add(m.y))
  const leaf=new T.MeshBasicNodeMaterial({side:T.DoubleSide})
  leaf.positionNode=centre.add(blade.mul(near).mul(edge))
  leaf.colorNode=vec3(1.04,.632,.743).mul(c.x.mul(.61).add(.71))
  const cloud=new T.Mesh(geo,leaf)
  cloud.frustumCulled=false
  cloud.userData.threeRTTraced=false
  cloud.userData.threeRTMeshlets=false
  scene.add(cloud)
  return (time,reduced)=>{t.value=time;cloud.visible=!reduced}
}
