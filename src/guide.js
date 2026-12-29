// SPDX-License-Identifier: MIT
import {locationTitle} from './atlas/titles.js'

// Distances are station metres in the game, including the last segment of
// an open terrace. Avoid describing the return to its beginning as a turn.
export function nextPlace(ride,ko=false){
  const {route,r}=ride
  if(!route?.atlas)return null
  const i=r.ch+1,wrap=i>=route.starts.length
  return {distance:Math.max(0,Math.round((wrap?route.length:route.starts[i])-r.p)),
    name:wrap&&!route.loop?(ko?'구간 끝':'End of route'):locationTitle(route.mode,wrap?0:i,ko)}
}

export function wheelStatus(ride,ko=false){
  const g=ride.guide,team=ride.formation
  if(!team?.line||!g||ride.networkRide)return null
  const gap=g.s-ride.s
  const front=gap<0,other=team.config.who==='yuna'||team.config.who==='self'&&ride.ownModel==='female'
    ?(ko?'김산':'San'):(ko?'유나':'Yuna')
  if(team.line.visible===false)return {other,front,gap:null,text:ko?'합류 중':'Regrouping'}
  return {other,front,gap:Math.abs(gap),
    text:front?(ko?'선두':'Leading'):ride.draft?(ko?'드래프팅':'Drafting'):(ko?'뒤따르기':'Following')}
}

export function metres(n){
  return n<1000?Math.max(1,Math.round(n))+' m':(n/1000).toFixed(1)+' km'
}
