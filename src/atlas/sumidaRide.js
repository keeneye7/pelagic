// SPDX-License-Identifier: MIT
import {clamp,smooth,cos,PI} from '../route.js'
import {places} from './route.js'

// Start an unbookmarked local pair in the park. A rider who chooses the
// whole route can still depart from the first terrace. Never reposition
// someone joining an existing group, changing course or resuming a marker.
export function pairStart(id,start,pair,origin=false){
  if(!pair||origin)return start
  if(id==='tokyo')return places.tokyo.entry
  if(start!==0||id==='tour'||id==='powder')return start
  return 10
}

// One passage on the Sumida need not have the same light as the next.
// Anchor the clear spring morning at the park, then lower the sun for
// the eastern viaduct. The direction reverses on the return passage.
export function sumidaLight(s,length){
  const phase=(s-places.tokyo.entry)*PI/length
  const t=1-cos(phase)
  return .076+.858*smooth(.032,1.14,t)
}

// At eye height the two wheel tracks coincide. Glide up while crossing
// behind them, then bring the lanterns and flowers into the shot. Moving
// along the route drives the framing, so a stop holds the camera still.
export function sumidaShoulder(station){
  const bank=(a,b)=>smooth(a-31,a+31,station)*(1-smooth(b-31,b+31,station))
  return clamp(-1+2*(bank(308,676)+bank(986,1146)+bank(1532,1668)+
    bank(2343,2510)+bank(2750,3266)+bank(3630,3922)+bank(4102,4212)),-1,1)
}
