// SPDX-License-Identifier: MIT
import test from 'node:test'
import {strict as a} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {KoreaRoute,loadIndex,stageId,StageStore,createIndex} from '../src/korea/course.js'
import {KoreaRide,expedition,preferences,setParty,setPilot} from '../src/korea/journey.js'
import {capture,restore,bookmarkStore,legacyTicket} from '../src/korea/bookmark.js'
import {sceneStart,scenes} from '../src/korea/scenes.js'
import {modes} from '../src/places.js'
import {stepForDisplay} from '../src/displayPose.js'
import {persona} from '../src/korea/people/identity.js'
import {layout} from '../src/korea/people/layout.js'

const read=async id=>JSON.parse(await readFile(new URL('../public/korea/db/'+id+'.json',import.meta.url),'utf8'))
const index=await loadIndex(read)
const store=new StageStore(index,read)
const load=async (group,n=1)=>(await store.load(stageId(group,n))).route
const input={watts:183,cadence:79,source:'trainer-test'}
const near=(x,y,eps=1e-6)=>a.ok(Math.abs(x-y)<=eps,`${x} is not within ${eps} of ${y}`)
const group={ids:[4,6,2,1,3],only:true}
const setting={reference:247,assist:false,sound:false,reduced:true,relight:false,theme:'indigo',
  guidance:true,quality:3,resistance:1,trainer:'ignored',device:'ignored'}

test('Korea catalogue is closed, complete and separate from the existing world IDs',async()=>{
  a.equal(index.groups.size,18)
  a.equal(index.stages.size,87)
  a.equal(index.groups.get('cross').stages.length,27)
  a.equal(index.landmarks.length,32)
  a.equal(modes.length,16)
  a.equal(modes.includes('tokyo')&&modes.includes('surf'),true)
  for(const id of index.stages.keys())a.equal(modes.includes(id),false)
  const invalid=await read('index')
  invalid.groups[0].stages[0].id='../outside'
  a.throws(()=>createIndex(invalid),/Invalid Korea stage/)
  await a.rejects(store.load('../outside'),RangeError)
  const item=await store.load('kr-cross-01')
  a.throws(()=>new KoreaRoute({...item.doc,pathElevation:[1]},item.group))
  a.throws(()=>new KoreaRoute({...item.doc,loop:true},item.group))
})

test('Concurrent requests share one promise, a failed stage is retriable and no more than three axes stay cached',async()=>{
  const counts={}
  const lib=new StageStore(index,async id=>{
    counts[id]=(counts[id]??0)+1
    if(id==='stages/kr-cross-04'&&counts[id]===1)throw Error('offline')
    return read(id)
  })
  await a.rejects(lib.load('kr-cross-04'),/offline/)
  const [x,y]=await Promise.all([lib.load('kr-cross-04'),lib.load('kr-cross-04')])
  a.equal(x,y)
  for(let n=5;n<9;n++)await lib.load(stageId('cross',n))
  a.equal(counts['groups/cross'],1)
  a.equal(counts['stages/kr-cross-04'],2)
  a.deepEqual([...lib.stages.keys()],['kr-cross-06','kr-cross-07','kr-cross-08'])
  const bad=new StageStore(index,id=>read(id==='terrain/kr-cross-04'?'index':id))
  await a.rejects(bad.load('kr-cross-04'),/Mismatched/)
})

test('A role change preserves identity and removes duplicates from the cast',()=>{
  const raw={age:50,skin:'lily',height:169,weight:63,face:2,helmet:'urban',posture:'relaxed',
    cadence:87,walkSpeed:1.13,behavior:'social',cheer:'both',clothes:'skirt'}
  const profile=preferences(raw)
  const plan=expedition({profiles:{4:raw},seed:272,cast:group})
  const expected=persona('walk',4,profile).identity
  for(const role of ['road','city','low']){
    setPilot(plan,4,role)
    a.equal(plan.cast.ids.includes(4),false)
    a.deepEqual(expected,persona(role,4,plan.profiles[4]).identity)
  }
  setParty(plan)
  const same=[...plan.cast.ids]
  setParty(plan)
  a.deepEqual(plan.cast.ids,same)
  a.equal(new Set(same).size,5)
  a.throws(()=>setPilot(plan,4,'walk'),RangeError)
  a.throws(()=>setPilot(plan,24,'road'),RangeError)
  a.deepEqual(group.ids,[4,6,2,1,3])
  a.equal(plan.profiles[4].clothes,'skirt')
})

test('Untrusted cast input is normalised before simulation or rendering',()=>{
  const bad=expedition({cast:{ids:[0,1,2,3,3]},pilot:{id:99,role:'walk'},guest:{id:-8,role:'road'},
    profiles:{3:{height:999,walkSpeed:.0001,weight:NaN,helmet:'<svg>',cheer:'alert()'},27:{height:165}},
    seed:Infinity,density:-1,view:7})
  a.deepEqual(bad.pilot,{id:-1,role:'road'})
  a.equal(bad.cast,null);a.equal(bad.guest,null)
  a.deepEqual(Object.keys(bad.profiles),['3'])
  a.deepEqual(Object.keys(bad.profiles[3]).sort(),['height','walkSpeed'])
  a.equal(bad.profiles[3].height,205)
  a.equal(bad.seed,7)
  a.equal(bad.view,0)
  a.equal(bad.density,2)
  a.deepEqual(expedition(bad),bad)
})

test('At a power-on stamp, the tick clock, input bucket, cast and bicycle continue into the next reference frame',async()=>{
  const prev=await load('cross',12),next=await load('cross',13)
  const ride=new KoreaRide(prev,{start:prev.length-2.13,reference:218,assist:false,
    config:{pilot:{role:'low',id:14},cast:group,seed:41,view:4,density:3,
      profiles:{14:{helmet:'urban',weight:78,posture:'race'}}}})
  ride.skyMode=2;ride.speed=7.2
  ride.queue(next)
  const {samples,korea,startedAt}=ride
  const before=ride.courseFraction
  const rendered=stepForDisplay(ride,.362,input)
  a.equal(ride.route,next)
  a.equal(rendered.route,next)
  a.ok(ride.s>0&&ride.s<3)
  a.ok(ride.courseFraction>before)
  a.equal(ride.ticks,43)
  near(ride.joules,43*183/120)
  a.equal(ride.wattSum,43*183)
  a.equal(ride.rpmSum,43*79)
  a.equal(ride.samples,samples)
  a.equal(ride.startedAt,startedAt)
  a.equal(ride.reference,218);a.equal(ride.assist,false)
  a.equal(ride.skyMode,2)
  a.equal(ride.korea,korea)
  a.equal(korea.pilot.role,'low')
  a.equal(korea.profiles[14].weight,78)
  a.equal(korea.cast.entrance,0)
  a.ok(korea.cast.clock>0)
  a.ok(ride.wheel>0&&ride.crank>1.21)
  a.equal(ride.events.filter(([e])=>e==='world').length,1)
  ride.step(.638,input)
  a.equal(ride.ticks,120)
  a.equal(ride.samples.length,1)
  a.equal(ride.samples[0][2],183)
  a.equal(ride.samples[0][5],'KR-CROSS-13')
  a.ok(ride.route.remaining(ride.s)<next.group.gameLength-next.offset)
})

test('A stalled connection freezes totals and prevents a premature final time or teleport',async()=>{
  const prev=await load('cross',2),next=await load('cross',3)
  const ride=new KoreaRide(prev,{start:prev.length-.02})
  ride.speed=6
  ride.step(.1,input)
  a.equal(ride.waiting,true)
  a.equal(ride.finished,false)
  a.equal(ride.r.p,prev.length)
  const {time,distance,joules,overshoot}=ride
  ride.step(1,input)
  a.deepEqual([ride.time,ride.distance,ride.joules],[time,distance,joules])
  a.throws(()=>ride.queue(prev),/Disconnected/)
  a.throws(()=>ride.queue({...next,info:{...next.info,first:-23}}),/Disconnected/)
  const saved=restore(prev,capture(ride,183))
  a.equal(saved.ride.waiting,true)
  a.equal(saved.ride.s,prev.length)
  saved.ride.queue(next)
  a.equal(saved.ride.mode,next.mode)
  near(saved.ride.s,overshoot)
  a.equal(saved.ride.distance,distance)
  ride.queue(next)
  a.equal(ride.waiting,false)
  near(ride.s,overshoot)
  a.equal(ride.time,time)
  a.equal(ride.distance,distance)
  ride.step(.1,input)
  near(ride.time,time+.1)
})

test('A full stop on the last leg cannot restart the course, bill more work or overrun the finish',async()=>{
  const route=await load('cross',27)
  const ride=new KoreaRide(route,{start:route.length-.01})
  ride.speed=12
  ride.step(.45,input)
  a.equal(ride.finished,true);a.equal(ride.waiting,false)
  a.equal(ride.fraction,1);near(ride.courseFraction,1)
  a.equal(ride.r.p,route.length)
  a.equal(route.remaining(ride.s),0)
  a.equal(route.sample(route.length+61).p,route.length)
  a.equal(route.sample(-12).p,0)
  const t=ride.time,e=ride.joules
  ride.step(.9,input)
  near(ride.time,t);near(ride.joules,e)
  a.throws(()=>ride.queue(route))
  a.equal(restore(route,capture(ride,120)).ride.finished,true)
})

test('The eleven scene bookmarks preserve the rider, camera, people, CSV and crank while leaving the machine at rest',async()=>{
  a.equal(scenes.length,11)
  a.throws(()=>sceneStart('12',index))
  for(const scene of scenes){
    const spec=sceneStart(scene.number,index)
    const {route}=await store.load(spec.id)
    if(scene.number==='10')a.equal(route.length-spec.start,1000)
    a.ok(spec.start>=0&&spec.start<route.length)
    const ride=new KoreaRide(route,{...spec,...setting})
    if(route.landmarks.length)ride.focus=route.landmarks[0]
    ride.korea.view=4
    ride.korea.profiles[-1]={studioFabric:'satin',height:168,clothes:'sport'}
    ride.skyMode=1
    for(let i=0;i<5;i++)ride.step(.713,{...input,watts:spec.watts})
    const save=structuredClone(capture(ride,scene.watts,setting))
    const {ride:copy,demo,settings}=restore(route,save)
    a.equal(copy.speed,0)
    a.equal(copy.launched,false)
    a.equal(copy.focus,ride.focus)
    a.equal(copy.csv(),ride.csv())
    a.equal(copy.reference,setting.reference);a.equal(copy.assist,setting.assist)
    a.equal(demo,spec.watts)
    for(const key of ['device','resistance','trainer'])a.ok(!(key in settings)&&!(key in save.drawing))
    for(const key of ['s','mode','startedAt','ticks','distance','wheel','crank','rpmCount','watts','joules','skyMode','korea','samples'])
      a.deepEqual(copy[key],ride[key],scene.number+' '+key)
    const cast=state=>layout(route,state,state.origin,2,state.time,state.korea.pilot,state.korea.cast,
      {seed:state.korea.seed,profiles:state.korea.profiles}).map(o=>[o.uid,o.actor,o.p,o.lane])
    a.deepEqual(cast(copy),cast(ride))
    copy.korea.cast.ids.reverse()
    a.notDeepEqual(save.config.cast.ids,copy.korea.cast.ids)
  }
})

test('Corrupt or incompatible positions, exercise records, chapters and IDs fail closed',async()=>{
  const route=await load('city'),ride=new KoreaRide(route,{config:{guest:{id:6,role:'fan'}}})
  ride.step(1,input)
  ride.step(.02,input)
  const save=capture(ride,150)
  const good=restore(route,save)
  a.equal(good.ride.korea.guest.anchor,8)
  for(const change of [
    s=>s.s=-1,s=>s.overshoot=.1,s=>s.overshoot=Infinity,s=>s.stage='kr-river-01',s=>s.ticks=-.2,s=>s.length++,
    s=>s.frame.joules=Infinity,s=>s.frame.lane=20,s=>s.frame.origin=route.length+1,
    s=>s.samples[0][5]='=1+2',s=>s.samples[0][2]=8000,s=>s.frame.wattSum=-30,
    s=>s.frame.acc=2,s=>s.config.guest.anchor=Infinity,s=>s.focus='Fake',s=>s.type='v0']){
    const bad=structuredClone(save)
    change(bad)
    a.throws(()=>restore(route,bad),/Invalid Korea bookmark/)
  }
  await a.rejects(bookmarkStore(null).save(save),/storage/)
  await a.rejects(bookmarkStore(null).load(),/storage/)
})

test('PK1 study code is bounded and imports simulated totals, never device authority or rate multipliers',()=>{
  const ticket=head=>{
    let c=0
    for(const ch of head)c=(31*c+ch.charCodeAt(0))%97
    return head+'/'+String(c).padStart(2,'0')
  }
  const original='PK1/kr-city-01/20620/180/2/4/0/22231202051/50/128/900'
  const study=legacyTicket(ticket(original),index)
  a.deepEqual(study.legacy,{ticks:600,distance:12.8,joules:900})
  a.equal(study.start,2062)
  a.deepEqual(study.config.cast,{ids:[21,22,11,1,4],only:true})
  a.equal('rate' in study,false)
  a.equal('device' in study,false)
  a.equal(legacyTicket(ticket(original).replace('/180/','/190/'),index),null)
  a.equal(legacyTicket(ticket(original.replace('22231202051','22221202051')),index),null)
  a.equal(legacyTicket(ticket(original.replace('kr-city-01','kr-fake-01')),index),null)
  a.equal(legacyTicket(ticket(original.replace('/180/','/910/')),index),null)
})
