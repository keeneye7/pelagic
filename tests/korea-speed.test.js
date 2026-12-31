// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {loadIndex,stageId,StageStore} from '../src/korea/course.js'
import {KoreaRide} from '../src/korea/journey.js'
import {stepForDisplay} from '../src/displayPose.js'
import {PadTrainer} from '../apple/Web/power.js'
import {Trainer,indoorBike} from '../src/trainer.js'

const read=async id=>JSON.parse(await readFile(new URL('../public/korea/db/'+id+'.json',import.meta.url),'utf8'))
const store=new StageStore(await loadIndex(read),read)
const load=async (n=1,group='cross')=>(await store.load(stageId(group,n))).route
const speed=32/3.6
const raw=Uint8Array.of(68,0,128,12,172,0,177,0)
const pedal={watts:177,cadence:86}
const wheel={...pedal,trainerSpeed:speed}
const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,`${a} vs ${b} ±${e}`)

test('FTMS current speed uses 0.01 km/h, never average speed or CPS power freshness',()=>{
  let now=10000
  const link=new Trainer(null,{},()=>now)
  link.set('waiting')
  assert.equal(link.wheelSpeed(),null)
  link.feed('FTMS',Uint8Array.of(2,0,128,12,255,0))
  assert.equal(link.read().valid,false)
  assert.equal(link.read().watts,0)
  assert.equal(link.wheelSpeed(),speed)
  link.feed('CPS',Uint8Array.of(0,0,172,0))
  assert.equal(link.read().source,'CPS')
  link.feed('FTMS',raw)
  assert.equal(link.read().watts,172)
  assert.equal(link.wheelSpeed(),speed)
  assert.deepEqual(indoorBike(raw),pedal)
  now+=1600
  link.feed('FTMS',Uint8Array.of(69,0,166,0,202,0))
  assert.equal(link.wheelSpeed(),speed)
  now+=400
  assert.ok(link.read().valid)
  assert.equal(link.wheelSpeed(),null)
  link.feed('FTMS',raw)
  link.feed('FTMS',Uint8Array.of(0,0,255,255))
  assert.equal(link.wheelSpeed(),null)
  link.feed('FTMS',Uint8Array.of(64,0,128,12,177))
  assert.equal(link.wheelSpeed(),null)
  now+=2600
  link.feed('FTMS',Uint8Array.of(0,0,128,12))
  assert.equal(link.read().valid,false)
  assert.equal(link.wheelSpeed(),speed)
  link.clear(false)
  assert.equal(link.wheelSpeed(),null)
})

test('iPad speed expires at capture time and an older queued speed cannot undo it',()=>{
  let time=5000
  const link=new PadTrainer(null,{postMessage(){}},()=>time,()=>time)
  link.set('waiting')
  const notify=(at,bytes)=>link.measurement({at,source:'FTMS',bytes})
  notify(time-800,raw)
  notify(time-850,[0,0,0,0])
  near(link.wheelSpeed(),speed)
  time+=1200
  assert.ok(link.read().valid)
  assert.equal(link.wheelSpeed(),null)
  time+=501
  notify(time,[0,0,128,12])
  assert.equal(link.read().valid,false)
  assert.equal(link.lastPower,4200)
})

test('riding the Ara incline at 32 km/h advances actual wheels and distance, leaving effort unchanged',async()=>{
  const route=await load(),simulation=new KoreaRide(route),tracked=new KoreaRide(route)
  const link=new Trainer(null,{},()=>tracked.time*1000)
  link.set('waiting')
  for(let frame=0;frame<1200;frame++){
    if(frame%30===0)link.feed('FTMS',raw)
    const item=link.read()
    stepForDisplay(simulation,1/60,pedal)
    stepForDisplay(tracked,1/60,{...item,trainerSpeed:link.wheelSpeed()})
    if(frame===599){
      tracked.startDistance=tracked.distance
      tracked.startWheel=tracked.wheel
      tracked.startPosition=tracked.s
    }
  }
  assert.equal(tracked.usingTrainerSpeed,true)
  near(tracked.speed*3.6,32)
  near(tracked.distance-tracked.startDistance,10*speed)
  near((tracked.wheel-tracked.startWheel)*.356,10*speed)
  near(tracked.s-tracked.startPosition,10*speed,.1)
  near(tracked.joules,3540)
  near(tracked.joules,simulation.joules)
  near(tracked.crank,simulation.crank)
  assert.ok(tracked.distance>simulation.distance+70)
  assert.ok(simulation.speed*3.6<20)
})

test('speed is opt-in at the integrator boundary, bounded on bends, brake has priority, explicit zero stops',async()=>{
  const ride=new KoreaRide(await load(),{start:303})
  stepForDisplay(ride,1,{watts:0,cadence:0,trainerSpeed:speed})
  assert.equal(ride.distance,0)
  for(let i=0;i<8;i++)stepForDisplay(ride,.5,wheel)
  assert.equal(ride.usingTrainerSpeed,true)
  let slowed=false
  for(let i=0;i<100;i++){
    stepForDisplay(ride,1/30,wheel)
    if(ride.braking&&ride.speed<speed-.3)slowed=true
  }
  assert.ok(slowed)
  const before=ride.speed
  stepForDisplay(ride,.25,{...wheel,brake:true})
  assert.equal(ride.usingTrainerSpeed,false)
  near(ride.speed,before-1.3)
  stepForDisplay(ride,.5,wheel)
  const v=ride.speed
  stepForDisplay(ride,.01,pedal)
  assert.equal(ride.usingTrainerSpeed,false)
  assert.ok(Math.abs(ride.speed-v)<.04)
  stepForDisplay(ride,.5,wheel)
  for(let i=0;i<10;i++)stepForDisplay(ride,.5,{trainerSpeed:0,watts:0,cadence:0})
  near(ride.speed,0)
})

test('missing, malformed and placeholder speed preserve the power model, as do other routes',async()=>{
  for(const [route,values] of [[await load(),[0,.003,null,NaN,Infinity,-5,45]],[await load(1,'river'),[speed]]]){
    const rider=new KoreaRide(route),control=new KoreaRide(route)
    for(const value of values)for(let i=0;i<150;i++){
      stepForDisplay(rider,1/30,{...pedal,trainerSpeed:value})
      stepForDisplay(control,1/30,pedal)
      assert.equal(rider.speed,control.speed)
      assert.equal(rider.distance,control.distance)
      assert.ok(!rider.usingTrainerSpeed)
    }
  }
})

test('wheel tracking continues over a Korea stage boundary on irregular display ticks',async()=>{
  const route=await load(),ride=new KoreaRide(route,{start:route.length-21})
  ride.queue(await load(2))
  for(let i=0;i<440;i++)stepForDisplay(ride,[1/30,1/60,1/90,1/48][i%4],wheel)
  assert.equal(ride.mode,'kr-cross-02')
  assert.ok(ride.usingTrainerSpeed)
  assert.ok(ride.distance>40&&ride.s>19)
  near(ride.joules,ride.time*177)
  assert.ok(ride.speed<=speed)
})

test('the rider preference survives a bookmark, live speed and sensor state do not',async()=>{
  const {capture,restore}=await import('../src/korea/bookmark.js')
  const route=await load(),ride=new KoreaRide(route)
  stepForDisplay(ride,.8,wheel)
  assert.ok(ride.usingTrainerSpeed)
  for(const crossSpeed of [true,false]){
    const save=capture(ride,177,{crossSpeed})
    const copy=restore(route,JSON.parse(JSON.stringify(save)))
    assert.equal(copy.settings.crossSpeed,crossSpeed)
    assert.equal(copy.ride.speed,0)
    assert.equal(copy.ride.launched,false)
    assert.ok(!copy.ride.usingTrainerSpeed)
    assert.ok(!Object.hasOwn(save.frame,'trainerSpeed'))
    delete save.drawing.crossSpeed
    assert.ok(!Object.hasOwn(restore(route,save).settings,'crossSpeed'))
  }
})
