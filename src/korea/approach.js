// SPDX-License-Identifier: MIT
import {seongsuStations} from './places/seongsu.js'
import {riverWear} from './people/identity.js'
import {views,bikes,setPilot} from './journey.js'
// Metres along the local road, not centres of the bridges. © OpenStreetMap
// contributors, ODbL 1.0. See docs/korea/han-crossings.json for provenance.
// Keep the review links and underpass views independent of video playback.
const crossings=[
  ['banpo','반포대교',3225.34,9112.4],
  ['hannam','한남대교',5440.06,11327.14],
  ['dongho','동호대교',6575.09,12462.17],
  ['seongsu','성수대교',...seongsuStations],
  ['yeongdong','영동대교',9622.74,15509.83],
  ['cheongdam','청담대교',10503.54,16390.58],
  ['jamsil','잠실대교',14232.34,20119.39],
  ['rail','잠실철교',14996.55,20883.62],
  ['olympic','올림픽대교',15876.41,21763.47],
  ['cheonho','천호대교',17378.76,23265.83]
]
const starts=['kr-river-01','kr-cross-03']
const entries=starts.map((id,i)=>crossings.map(([key,name,...m])=>Object.freeze({
  key,name,id,station:m[i],start:Math.round(m[i]-58)
})))
export const approaches=id=>entries[starts.indexOf(id)]??[]
export const getApproach=(id,key)=>approaches(id).find(x=>x.key===key)
export function seekApproach(spec,plan,key){
  const passage=getApproach(spec.id,key)
  if(!passage)return spec
  plan.view=4
  return {id:spec.id,start:passage.start,watts:spec.watts,passage}
}
// The only review preset on a link is this local outfit, limited to a
// named city rider in the catalogue. Don't turn URL fields into attributes.
export function fitCommuter(plan,query){
  const who=query.get('person')
  if(query.get('korea')!=='people'||query.get('look')!=='commuter'||query.get('bike')!=='city'||
    plan.pilot.role!=='city'||!who||personId(who)!==plan.pilot.id)return false
  const id=plan.pilot.id
  plan.profiles[id]={...plan.profiles[id],...riverWear}
  return true
}
function personId(who){
  return who==='yuna'?-1:/^club-(0[1-9]|1[0-9]|2[0-4])$/.test(who)?Number(who.slice(5))-1:null
}
// A link to a member on foot selects the catalogue view only. The
// rider and five-person scene stay intact until the user places them.
export function cataloguePose(query){
  if(query.get('korea')!=='people'||query.has('bike')||query.has('m')||query.has('bridge'))return null
  const actorId=personId(query.get('person'))
  if(actorId===null)return null
  const look=query.get('look')
  if(look==='portrait')return {actorId,role:'road',portrait:true}
  if(actorId>=0&&(look==='walk'||look==='fan'))return {actorId,role:look,portrait:false}
  return null
}
// No auto-start, sensor state, effort or resistance from a URL.
export function visit(spec,plan,index,query){
  if(cataloguePose(query))return spec
  const key=query.get('bridge')
  let next=seekApproach(spec,plan,key)
  const m=query.get('m')
  if(next===spec&&m&&/^\d{1,6}(?:\.\d{1,2})?$/.test(m)){
    const stage=index.stages.get(spec.id)
    if(stage&&Number(m)<stage.routeLength)next={id:spec.id,start:+m,watts:spec.watts}
  }
  const camera=views.indexOf(query.get('camera'))
  if(camera>=0)plan.view=camera
  const who=query.get('person'),bike=query.get('bike')
  const id=personId(who)
  if(plan.pilot&&(id!==null||bikes.includes(bike)))
    setPilot(plan,id??plan.pilot.id,bikes.includes(bike)?bike:plan.pilot.role)
  return next
}
