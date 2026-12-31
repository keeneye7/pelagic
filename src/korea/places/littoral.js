// SPDX-License-Identifier: MIT
import {at} from './station.js'
import {waterSide} from './roadside.js'
import {mix,clamp} from '../../route.js'
import {underBridge} from './crossings.js'

// The old service verge continued 17.6 m over short cliff faces. Intersect
// the mapped water polygon with a normal to the path. Slope only the skirt
// beyond 7.03 m. The road, pedestrians and surveyed water remain fixed.
const ordinary=Object.freeze({end:17.6,rise:-.32,edge:0,wet:0})
export class Littoral{
  constructor(ctx){
    this.ctx=ctx
    this.nodes=new Map()
  }
  snap(s,side){
    const id=2*s+(side>0?1:0)
    if(this.nodes.has(id))return this.nodes.get(id)
    const node=this.intercept(s,side)
    this.nodes.set(id,node)
    return node
  }
  intercept(s,side){
    const {route,roadside,terrain,index,crossings}=this.ctx
    if(s<0||s>route.length)return ordinary
    const tag=roadside.cover(s,side)
    if(!(waterSide(tag)||tag==='rock'||tag==='sand')||index.on('bridge',s,6)||
       index.on('tunnel',s,9)||underBridge(crossings,s,8))return ordinary
    const r=route.sample(s,true,true)
    if(Math.abs(r.curvature)>.048)return ordinary
    const waterAt=d=>terrain.shore.kind(r.x+d*side*r.dn,r.z+d*side*r.dx)
    let hi=8
    while(hi<24&&!waterAt(hi))hi+=2
    if(hi>=24)return ordinary
    let low=hi-2
    for(let i=0;i<4;i++){
      const k=(low+hi)*.5
      if(waterAt(k))hi=k
      else low=k
    }
    const [x,,z]=at(r,hi*side)
    const kind=waterAt(hi)
    if(!kind||index.nearOther(x,z,s,9))return ordinary
    const wet=terrain.surface(x,z,kind).water
    const end=clamp(hi+.36,8.22,17.6)
    const rise=clamp(wet-(r.y+end*side*r.bank)-.08,-11.25,-.28)
    return {end,rise,edge:kind==='sea'?1:.5,wet}
  }
  at(s,side){
    const a=Math.floor(s/4)*4
    const p=this.snap(a,side),q=this.snap(a+4,side)
    if(p===q)return p
    const t=(s-a)/4
    return {end:mix(p.end,q.end,t),rise:mix(p.rise,q.rise,t),
      edge:mix(p.edge,q.edge,t),wet:mix(p.wet,q.wet,t)}
  }
  drop(first,last){
    for(let k=Math.ceil(first/4)*4;k<last;k+=4){
      this.nodes.delete(2*k)
      this.nodes.delete(2*k+1)
    }
  }
}
export function skirt(bank,verge){
  const v=Math.min(verge,bank.end)
  return [[7.03,0],[7.21+(v-7.42)*.17,-.031+bank.rise*.092],
    [v,bank.rise],[v,Math.min(-5.62,bank.rise-2)]]
}

export function bankHeight(bank,d){
  if(!bank?.edge)return -(Math.abs(d)-7.03)*.031
  const [toe,knee,mouth]=skirt(bank,17.6)
  const q=Math.abs(d)
  const [a,b]=q<knee[0]?[toe,knee]:[knee,mouth]
  return mix(a[1],b[1],clamp((q-a[0])/(b[0]-a[0])))
}
