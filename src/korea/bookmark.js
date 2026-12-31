// SPDX-License-Identifier: MIT
import {skyModes} from '../weather.js'
import {KoreaRide,expedition} from './journey.js'
import {castRoles} from './people/identity.js'

const dbName='pelagic.korea.ride.v2'
const fields=['distance','joules','watts','rpm','crank','wheel','wattSum','rpmSum','rpmCount',
  'maxPower','topSpeed','drop','sampledSpeed','sampledGrade','fromHere','lane','lean','steer','manual',
  'origin','skyMode','acc','spent','turns']
const bool=v=>typeof v==='boolean'
const finite=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const whole=(n,a,b)=>Number.isInteger(n)&&finite(n,a,b)
const deviceFree=['assist','reference','crossSpeed','quality','detail','guidance','reduced','relight','sound','theme']
export function capture(ride,demo,settings={}){
  const drawing=Object.fromEntries(deviceFree.map(k=>[k,settings[k]]))
  const frame=Object.fromEntries(fields.map(k=>[k,ride[k]??0]))
  return {type:dbName,stage:ride.mode,length:ride.route.length,s:ride.s,ticks:ride.ticks,demo,
    overshoot:ride.waiting?ride.overshoot??0:0,
    frame,config:structuredClone(ride.korea),drawing,reference:ride.reference,assist:ride.assist,
    focus:ride.focus?.name??null,chapter:ride.sampledChapter,startedAt:ride.startedAt,mixed:!!ride.mixed,samples:ride.samples.slice()}
}

function reject(){throw Error('Invalid Korea bookmark')}
function checkSamples(rows,ticks,distance){
  if(!Array.isArray(rows)||rows.length>Math.floor(ticks/120))reject()
  let lastTime=0,lastDistance=0
  for(const row of rows){
    if(!Array.isArray(row)||row.length!==7||!finite(row[0],lastTime,ticks/120+.01)||
      !finite(row[1],lastDistance,distance+.11)||!finite(row[2],0,4000)||
      !(row[3]===''||finite(row[3],0,250))||!finite(row[4],0,600)||
      typeof row[5]!=='string'||!/^[A-Z][A-Z0-9_-]{0,47}$/i.test(row[5])||!finite(row[6],-200,200))reject()
    lastTime=row[0]
    lastDistance=row[1]
  }
}
function timeOffset(obj,field,ride){
  if(!finite(obj?.[field],0,ride.route.length+16)||!finite(obj?.clock,0,ride.time))reject()
  return {[field]:obj[field],clock:obj.clock}
}
export function restore(route,save){
  if(save?.type!==dbName||save.stage!==route.mode||save.length!==route.length||
     !finite(save.s,0,route.length)||!whole(save.ticks,0,120*86400*14)||!finite(save.demo,0,900)||
     !finite(save.reference,30,550)||!bool(save.assist)||!save.config||!save.frame)reject()
  // At the exact last station a late fetch can leave a small fraction
  // of the last physics step on the far side. It was already counted.
  const rest=save.overshoot??0
  if(!finite(rest,0,save.s===route.length&&route.next?1:0))reject()
  const values=save.frame
  for(const key of fields)if(!finite(values[key],-1e10,1e10))reject()
  if(!finite(values.joules,0,save.ticks/120*4000+.01)||!finite(values.distance,0,1e8)||
     !finite(values.watts,0,4000)||!finite(values.rpm,0,250)||!finite(values.maxPower,0,4000)||
     !finite(values.lane,-1.43,1.43)||!finite(values.origin,0,route.length)||
     !finite(values.lean,-1,1)||!finite(values.steer,-8,8)||!whole(values.skyMode,0,skyModes.length-1)||
     !finite(values.acc,-.000001,1/120+.000001)||!whole(values.rpmCount,0,save.ticks%120)||
     !finite(values.wattSum,0,4000*(save.ticks%120)+.00001)||
     !finite(values.rpmSum,0,250*(save.ticks%120)+.00001))reject()
  checkSamples(save.samples,save.ticks,values.distance)
  const config=expedition(save.config)
  const ride=new KoreaRide(route,{start:save.s,config,reference:save.reference,assist:save.assist})
  for(const key of fields)ride[key]=values[key]
  if(save.focus!=null){
    ride.focus=route.landmarks.find(l=>l.name===save.focus)
    if(!ride.focus)reject()
  }
  ride.ticks=save.ticks
  ride.time=save.ticks/120
  if(ride.korea.cast)Object.assign(ride.korea.cast,timeOffset(save.config.cast,'entrance',ride))
  if(ride.korea.guest)Object.assign(ride.korea.guest,timeOffset(save.config.guest,'anchor',ride))
  ride.samples=save.samples.map(row=>[...row])
  if(save.s!==ride.s){
    ride.s=save.s
    ride.r=route.sample(save.s)
    ride.trailStart={s:save.s}
  }
  if(save.s===route.length){
    ride.waiting=!!route.next
    ride.finished=!route.next
    ride.overshoot=rest
  }
  if(whole(save.startedAt,1,8640000000000000))ride.startedAt=save.startedAt
  ride.sampledChapter=typeof save.chapter==='string'&&/^[A-Z][A-Z0-9_-]{0,47}$/i.test(save.chapter)?
    save.chapter:route.mode.toUpperCase()
  ride.mixed=!!save.mixed
  // A bookmark has no authority to reconnect, enable resistance, move the
  // trainer, forge a live reading, or put an unattended rider in motion.
  ride.speed=0
  ride.launched=false
  const settings={reference:ride.reference,assist:ride.assist}
  for(const key of ['guidance','reduced','relight','sound','crossSpeed'])if(bool(save.drawing?.[key]))settings[key]=save.drawing[key]
  if(whole(save.drawing?.quality,0,4))settings.quality=save.drawing.quality
  if(whole(save.drawing?.detail,0,2))settings.detail=save.drawing.detail
  if(typeof save.drawing?.theme==='string'&&/^[a-z]{1,24}$/.test(save.drawing.theme))settings.theme=save.drawing.theme
  return {ride,demo:save.demo,settings}
}

// Accept the short PK1 code from the earlier research HTML. Its final two
// digits only catch transcription mistakes. It does not prove a real ride.
export function legacyTicket(text,index){
  const s=String(text??'').trim()
  if(!/^PK1\/kr-[a-z]+-\d{2}(\/\d{1,11}){9}\/\d{2}$/.test(s))return null
  let check=0
  for(const c of s.slice(0,-3))check=(check*31+c.charCodeAt(0))%97
  const [,id,at,power,level,rate,pil,team,tm,dist,energy,digits]=s.split('/')
  const stage=index.stages.get(id)
  if(!stage||check!==+digits||+at>stage.routeLength*10+5||+power>450||+power%10||+level>2||
    ![1,2,4].includes(+rate)||+tm>86400000||+dist>90000000||+energy>4000000000||
    +energy>+tm*400+.1)return null
  const role=castRoles[+pil%10],actor=Math.floor(+pil/10)-1
  if(+pil&&(!role||!whole(actor,0,23)))return null
  const config={}
  if(+pil)config[role==='walk'||role==='fan'?'guest':'pilot']={role,id:actor}
  if(team!=='0'){
    if(team.length!==11||!/[01]$/.test(team))return null
    const ids=team.slice(0,-1).match(/../g).map(v=>+v-1)
    if(new Set(ids).size!==5||ids.some(i=>!whole(i,0,23)||i===actor)||config.guest)return null
    config.cast={ids,only:team.endsWith('1')}
  }
  return {id,start:+at/10,watts:+power,config:expedition({...config,density:+level}),
    legacy:{ticks:+tm*12,distance:+dist/10,joules:+energy}}
}

// Save a long ride in one structured-clone transaction. A full crossing
// includes one CSV row per second and can exceed localStorage quotas.
export function bookmarkStore(indexed=globalThis.indexedDB){
  function transaction(mode,task){
    if(!indexed)return Promise.reject(Error('No local storage'))
    return new Promise((resolve,reject)=>{
      const request=indexed.open(dbName,1)
      request.onupgradeneeded=()=>request.result.createObjectStore('rides')
      request.onerror=()=>reject(request.error)
      request.onblocked=()=>reject(Error('Storage unavailable'))
      request.onsuccess=()=>{
        const db=request.result
        try{
          const txn=db.transaction('rides',mode)
          const result=task(txn.objectStore('rides'))
          txn.oncomplete=()=>{db.close();resolve(result.result??null)}
          txn.onabort=()=>{db.close();reject(txn.error)}
        }catch(e){db.close();reject(e)}
      }
    })
  }
  return {
    save:value=>transaction('readwrite',store=>store.put(value,'current')),
    load:()=>transaction('readonly',store=>store.get('current')),
    clear:()=>transaction('readwrite',store=>store.delete('current'))
  }
}
