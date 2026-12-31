// SPDX-License-Identifier: MIT
// Map intersection, not video GPS. OSM-derived station lengths, © OpenStreetMap
// contributors, ODbL 1.0. The two projected paths have different local origins.
// See docs/korea/han-crossings.json and docs/korea/seongsu.ko.md.
import {smooth} from '../../route.js'
// A shared clear-sky direction in the local east/up/south frame. Estimate
// the sun from where the two ramps cast across the south bank. This is a
// lighting preset, not a reconstruction of the calendar or time of day.
export const southSun=Object.freeze({x:.167,z:.339})
export const seongsuStations=Object.freeze([7614.6,13501.68])
export function seongsuStation(route){
  const id=typeof route==='string'?route:route?.mode
  return id==='kr-river-01'?seongsuStations[0]:id==='kr-cross-03'?seongsuStations[1]:-Infinity
}
export const seongsuOffset=(route,s)=>s-seongsuStation(route)
// Leave a little more flat pavement on either side of the interchange
// so that the centre line and drop kerb clear the farthest access ramp.
// The population and camera have their own shorter transition.
export const paving=Object.freeze([-232,-180,367,428])
export function pavementWeight(route,s){
  const d=seongsuOffset(route,s),[a,b,c,e]=paving
  return !Number.isFinite(d)||d<=a||d>=e?0:smooth(a,b,d)*(1-smooth(c,e,d))
}
export function seongsuWeight(route,s){
  const d=seongsuOffset(route,s)
  return !Number.isFinite(d)||d<=-202||d>=372?0:smooth(-202,-152,d)*(1-smooth(325,372,d))
}
