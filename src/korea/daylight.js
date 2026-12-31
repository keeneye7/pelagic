// SPDX-License-Identifier: MIT
import {riverExposure} from '../openStudio/lightResponse.js'
import {clamp} from '../route.js'

const sunByArea={city:.35,bugak:.48,namsan:.28,river:.4,seoulwest:.67,jeju:.07,gangwon:.29,gyeongbuk:.39}
// Lighting follows the stretch of river, including the through-course COPY
// of the same south-bank path. Never change mechanics based on the light.
export function skyDistrict({mode,info}){
  if(mode==='kr-cross-03')return 'river'
  if(mode==='kr-cross-02')return 'seoulwest'
  return info.group
}
export function sunSetting(area,skyMode){
  return skyMode===1?.92:skyMode===2?.04:sunByArea[area]??.19
}

// A bridge occludes the small solar reflection more than the wide strip
// of reflected sky and river. These factors only modulate the authored
// accents. Direct PBR lighting already receives the world shadow map.
export function eyeLight(out,shade,cover,mist,directShade=shade){
  const b=clamp(shade),t=clamp(cover),f=clamp(mist)
  return out.set((1-.89*clamp(directShade))*(1-.94*t)*(1-.78*f),(1-.43*b)*(1-.76*t)*(1-.12*f),1)
}
export function lightFaces(world,district,ride,shade){
  const pilot=world.standard?world.g.hero:world.actor.rig
  const value=pilot?.facial?.daylight
  const cut=world.g.optics.cut||world.g.reduced
  if(value){
    eyeLight(value,shade,ride.r.cover,world.mist,district.shadeAtStation(ride.s,ride.lane))
    if(ride.korea.view!==4)pilot.facial.adapt?.(riverExposure(value.x,value.y),cut,'korea')
  }
  for(const slot of world.traffic.near){
    if(!slot.rig.root.visible)continue
    const face=slot.rig.rig?.facial,daylight=face?.daylight
    if(!daylight)continue
    const person=world.traffic.visible.find(o=>o.uid===slot.uid)
    if(!person)continue
    const cover=(ride.route.canopy[Math.floor(person.p)]??0)/255
    eyeLight(daylight,district.shade(person.p),cover,world.mist,district.shadeAtStation(person.p,person.lane))
    face.adapt?.(riverExposure(daylight.x,daylight.y),cut,'traffic')
  }
  return value
}
