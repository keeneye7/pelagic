import {skyModes} from './weather.js'
import {cameraCount} from './riderCamera.js'
import {atlasNames} from './atlas/route.js'
// A single explicit local bookmark. Keep only information needed to find
// a view. The workout, device, inputs and learned parameters are excluded.
const key='pelagic.start.v1'
export const modes=['voyage','coast','surf','sky','trail','bernard','winter','freeride','snowpark','powder','tour',...atlasNames]

export function marker(ride,pov,clock){
  return {mode:ride.mode,s:ride.s,light:ride.skyMode,pov,clock}
}

export function bookmark(ride,mode,pov,clock){
  const place={v:1,...marker(ride,pov,clock),mode}
  if(ride.tour){place.lap=ride.lap;place.leg=ride.leg}
  if(ride.powder)place.storm=!!ride.route.storm
  else if(ride.mountain&&!ride.route.atlas)place.snow=!!ride.route.snow
  return place
}

export function atMarker(ride,place){
  if(!place||place.mode!==ride.mode)return ride
  if(ride.tour){
    if(!ride.locate(place.lap,place.leg,place.s))return ride
  }else ride.seek(place.s)
  if(ride.powder&&place.storm!==undefined)ride.route.storm=place.storm
  else if(ride.mountain&&!ride.route.atlas&&place.snow!==undefined)ride.route.snow=place.snow
  ride.skyMode=place.light
  ride.startView=place.pov
  return ride
}

const valid=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max
const index=(v,max)=>Number.isInteger(v)&&valid(v,max)
export function readPlace(storage){
  try{
    const p=JSON.parse((storage??localStorage).getItem(key))
    if(!p||p.v!==1||!modes.includes(p.mode)||!valid(p.s,1e9)||!valid(p.clock,1e8)
      ||!index(p.light,skyModes.length-1)||!index(p.pov,cameraCount-1))return null
    const point={v:1,mode:p.mode,s:p.s,clock:p.clock,light:p.light,pov:p.pov}
    if(p.mode==='tour'){
      if(!index(p.leg,6)||!index(p.lap,25000))return null
      point.leg=p.leg;point.lap=p.lap
    }
    if(typeof p.snow==='boolean')point.snow=p.snow
    if(typeof p.storm==='boolean')point.storm=p.storm
    return point
  }catch{return null}
}

export function writePlace(point,storage){
  try{
    const target=storage??localStorage
    if(point)target.setItem(key,JSON.stringify(point))
    else target.removeItem(key)
    return true
  }catch{return false}
}
