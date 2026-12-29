// Shared, dependency-free v1 contract. Identifiers index local, authored
// assets. There is deliberately no field for text, files, workouts, power,
// BLE state, avatar geometry, email, account names or a controller command.
export const socketPath='/pelagic/live'
export const protocol='pelagic.group.v1'
export const tracks=['voyage','coast','surf','sky','trail','bernard','winter','freeride','snowpark','powder','tour',
  'nyc','seoul','tokyo','zion','yosemite']
export const pilots=['san','yuna','mina','jin','iris','nora']
export const kitsForTwo=['tide','coral','eclipse']
export const statuses=['lobby','riding','paused']
export const interval=100,staleMs=2000
export const validCode=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{22}$/.test(s)
export function record(obj,...keys){
  return !!obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&
    keys.every(k=>Object.hasOwn(obj,k))
}
export const bounded=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi
const integer=(v,hi)=>Number.isInteger(v)&&bounded(v,0,hi)
export function validPose(p,course){
  return Array.isArray(p)&&p.length===10&&bounded(p[0],0,1.1e9)&&bounded(p[1],-30,30)&&
    bounded(p[2],0,100)&&bounded(p[3],0,6.284)&&bounded(p[4],-1.7,1.7)&&
    bounded(p[5],0,96)&&bounded(p[6],-120,120)&&bounded(p[7],0,6.284)&&
    integer(p[8],course==='tour'?6:0)&&integer(p[9],course==='tour'?25000:0)
}
const hundredth=n=>Math.round(n*100)/100
const phase=n=>Math.round((((n%(2*Math.PI))+2*Math.PI)%(2*Math.PI))*1000)/1000
export function encodePose(r){
  return [hundredth(r.s),hundredth(r.lane),hundredth(r.speed),phase(r.crank),hundredth(r.lean),
    hundredth(r.flying||0),hundredth(r.flyV||0),phase(r.wheel),r.leg??0,r.lap??0]
}
export function decodePose([s,lane,speed,crank,lean,flying,flyV,wheel,leg,lap]){
  return {s,lane,speed,crank,lean,flying,flyV,wheel,leg,lap}
}
export const loopback=url=>url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname)
export function originOf(value){
  try{
    const u=new URL(value)
    if((u.protocol==='https:'||loopback(u))&&!u.username&&!u.password)return u.origin
  }catch{}
  return ''
}
// Native clients can type their private host or paste the invitation.
// Plaintext networking is limited to the launch-flagged simulator.
export function nativeOrigin(input,testing=false){
  if(typeof input!=='string'||input.trim().length>512)return ''
  try{
    const u=new URL(input.trim())
    if(!originOf(u.href)||u.pathname!=='/'||u.username||u.password)return ''
    if(u.protocol!=='https:'&&!(testing&&u.hostname==='127.0.0.1'&&Number(u.port)>=1024))return ''
    if(u.hash&&!parseInvite(u.href,u.origin))return ''
    if(u.search&&(!u.hash||!tracks.includes(u.searchParams.get('route'))||[...u.searchParams].length!==1))return ''
    return u.origin
  }catch{return ''}
}
export function invite(origin,code,course){
  const root=originOf(origin)
  if(!root||!validCode(code)||!tracks.includes(course))return ''
  return root+'/?route='+course+'#room='+code
}
export function parseInvite(value,origin){
  const text=typeof value==='string'?value.trim():''
  if(validCode(text))return text
  try{
    const u=new URL(text)
    if(!originOf(u.href)||originOf(u.href)!==origin||!/^#room=/.test(u.hash))return ''
    const code=u.hash.slice(6)
    return validCode(code)?code:''
  }catch{return ''}
}
