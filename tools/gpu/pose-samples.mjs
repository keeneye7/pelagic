// SPDX-License-Identifier: MIT
// Deterministic Pelagic fixtures. No game state, hardware or sensor inputs.
import {Group,Vector3} from 'three'
import {athlete} from '../../src/athlete.js'
import {rideHair} from '../../src/groom.js'
import {starterByName} from '../../src/wardrobe.js'
import {PedalDynamics} from '../../src/pedalDynamics.js'
import {surfaces,unpack} from '../../src/riderData.js'

export const styles=['wave','cascade','braid','tail','twins','sideTail','long','half']
export async function loadSamples(read){
  for(const key of ['heads','body','surface','cloth','forms','expressions']){
    const bytes=await read('rider/'+key+'.bin')
    Object.assign(surfaces,unpack(bytes))
  }
}
export function fixture(hair='wave',name='Yuna',extra={}){
  const fit={...starterByName(name).fit,...extra}
  const scene=new Group()
  const h=hair?rideHair(scene,new Group(),hair,0x332222,0xffffff,false,false).strands:null
  const suit=athlete(scene,fit)
  const {position,living}=suit.mesh.geometry.attributes
  const channels=h?[h.position,h.tangent,h.normal,position,living]:[position,living]
  const d=new PedalDynamics()
  function step(frame,watts=180,rpm=84,speed=10){
    const t=1.25+frame/60,phase=1.02+frame/60*rpm*Math.PI/30
    const rise=frame>8?.5+.5*Math.sin(t*8):0
    const state={crank:phase,watts,speed},effort={rpm,rise}
    for(const side of [-1,1]){
      const x=side*.12,angle=phase+(side>0?Math.PI:0)
      d.joint(side,{x,y:1.29,z:-.13},{x,y:1.1,z:-.22},{x,y:.92,z:-.54},
        {x,y:1,z:.156},{x,y:.72+.14*Math.cos(angle),z:-.15-.07*Math.sin(angle)},
        {x,y:.404+.17*Math.cos(angle),z:.128-.17*Math.sin(angle)},.08*Math.sin(angle))
    }
    d.brace(state,effort,0)
    d.step(t,state,effort,{position:{x:.021*Math.sin(phase),y:1,z:.1}},
      {position:{x:0,y:1.43,z:-.35}},.94,.04,.12*Math.sin(phase))
    suit.surface.apply(d)
    h?.step(t,speed/16,.1,new Vector3(.014*Math.sin(t*7),.03,.018),-1.034,d)
  }
  function reshape(value){
    suit.reshape({...fit,shoulders:value,waist:-value,hips:value,thighs:value})
  }
  function dispose(){
    suit.dispose()
    scene.traverse(o=>o.geometry?.dispose())
  }
  return {fit,h,suit,channels,position,living,d,step,reshape,dispose}
}
