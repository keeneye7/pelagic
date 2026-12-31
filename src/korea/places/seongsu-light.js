// SPDX-License-Identifier: MIT
// Direct light and open sky are different integrals. Project to the actual
// articulated decks once per nearby person, in metres. The map's ramps
// overlap so a union, rather than a sum, preserves the shaded transition.
import {smooth} from '../../route.js'
import {seongsuStation,seongsuWeight} from './seongsu.js'

export function southBlockers(ctx){
  const station=seongsuStation(ctx.route)
  if(!Number.isFinite(station))return null
  const list=[]
  const main=ctx.primary.find(p=>p.item.name==='성수대교')
  if(main)list.push({x:main.x,y:main.top,z:main.z,ux:main.nz,uz:-main.nx,
    length:114,width:main.half})
  for(const {seongsu,row,spans} of ctx.corridor.decks){
    if(!seongsu)continue
    for(const part of spans){
      const ux=Math.sin(part.yaw),uz=Math.cos(part.yaw)
      list.push({x:part.x,y:part.base,z:part.z,ux,uz,
        length:.5*(part.distance+part.overlap),width:row.width*.5})
    }
  }
  return list
}

export function solarShade(blockers,r,lane,sun,height=1.39){
  let mask=0
  const x=r.x+lane*r.dn,y=r.y+lane*r.bank+height,z=r.z+lane*r.dx
  const rise=1/Math.max(.19,sun.y)
  for(const b of blockers){
    if(y>=b.y)continue
    const h=(b.y-y)*rise
    const u=x+h*sun.x-b.x,v=z+h*sun.z-b.z
    if(Math.abs(u)>b.length+b.width+3.2||Math.abs(v)>b.length+b.width+3.2)continue
    const d=Math.max(Math.abs(u*b.ux+v*b.uz)-b.length,Math.abs(u*b.uz-v*b.ux)-b.width)
    // A short transition suppresses sparkling between two adjoining spans.
    mask=Math.max(mask,1-smooth(-.331,1.419,d))
    if(mask===1)break
  }
  return mask
}
export function southShadeAt(ctx,blockers,s,lane,base,height){
  if(!blockers)return base
  const w=seongsuWeight(ctx.route,s)
  if(!w)return base
  const r=ctx.route.sample(s,true)
  const direct=solarShade(blockers,r,lane,ctx.finishes.uniforms.krSun.value,height)
  return base+(direct-base)*w
}
