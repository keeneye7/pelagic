import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Ride} from '../src/ride.js'
import {Route,LENGTH} from '../src/route.js'
import {GrandTour} from '../src/tour.js'
import {Descent} from '../src/descent.js'
import {Powder} from '../src/powderLine.js'
import {GroundContact} from '../src/traces.js'
import {loadingFor,caps} from '../src/ftms.js'
import {contact,onWater,swellAt} from '../src/breaker.js'

const bytes=name=>Uint8Array.from(readFileSync(new URL('../public/'+name,import.meta.url))).buffer
const pass=()=>new Descent(new Float32Array(bytes('bernard/road.bin')))
const powder=()=>new Powder(bytes('verbier/arcs.bin'))
const tour=()=>new GrandTour({pass:pass(),powder:powder()})
function approx(x,y,eps=1e-6){assert.ok(Math.abs(x-y)<eps,x+' vs '+y)}
function run(ride,seconds,watts,hz=60){
  for(let i=0;i<seconds*hz;i++)ride.step(1/hz,{watts})
}

test('Identical 120 Hz ride integration at 24, 30, 60 and 144 frames per second',()=>{
  const simulate=hz=>{
    const ride=new Ride({start:10941})
    run(ride,7,167,hz)
    run(ride,3,293,hz)
    run(ride,2,0,hz)
    return {stats:ride.stats,csv:ride.csv(),pos:ride.s,lean:ride.lean}
  }
  for(const hz of [24,30,144])assert.deepEqual(simulate(hz),simulate(60))
})

test('Energy and CSV use one-second mean power, no invented hardware cadence',()=>{
  const ride=new Ride()
  ride.step(.5,{source:'CPS',watts:160,cadence:null})
  ride.step(.5,{source:'CPS',watts:240,cadence:null})
  ride.step(1,{source:'FTMS',watts:50,cadence:78})
  assert.equal(ride.time,2)
  assert.equal(ride.samples.length,2)
  assert.equal(ride.stats.avgPower,125)
  approx(ride.stats.kj,.25)
  assert.match(ride.csv(),/,200,,/)
  assert.match(ride.csv(),/,50,78,/)
})

test('No launch on a 0 W signal, more power travels farther on water',()=>{
  for(const route of [new Route('voyage'),new Route('surf'),pass(),powder()]){
    const ride=new Ride({route})
    run(ride,2,0);ride.skip(1);run(ride,3,0)
    assert.equal(ride.distance,0)
  }
  const a=new Ride({mode:'surf'}),b=new Ride({mode:'surf'})
  run(a,10,80);run(b,10,330)
  assert.ok(b.distance>a.distance*1.35)
  assert.ok(b.bursts>a.bursts)
})

test('Coasting downhill works after launch, braking reduces speed and holds the bike',()=>{
  const ride=new Ride({route:pass(),start:518})
  run(ride,1,170)
  const before=ride.speed
  run(ride,2,0)
  assert.ok(ride.speed>before)
  for(let i=0;i<4;i++)ride.step(1,{watts:0,brake:true})
  assert.equal(ride.speed,0)
  assert.equal(ride.braking,true)
})

test('Road is continuous across all chapter joins and past 420 km',()=>{
  const route=new Route()
  for(let lap=0;lap<=10;lap++)for(const p of [0,10015,10755,10840,16734,16800,17570,24170,24600,25450,31700,32300]){
    const s=p+lap*LENGTH
    const a=route.sample(s-.001),b=route.sample(s+.001)
    assert.ok(Math.abs(b.x-a.x)<.02&&Math.abs(b.y-a.y)<.02,'jump at '+s)
    assert.ok(Math.abs(b.pitch-a.pitch)<.02,'pitch jump at '+s)
    assert.ok(Number.isFinite(a.metric)&&a.metric>=1)
  }
  assert.notEqual(route.x(10),route.x(10+LENGTH))
  assert.notEqual(route.y(75),route.y(75+LENGTH))
})

test('Wave changes shape at a fixed station and the foil rests in the same crest',()=>{
  const r=new Route('surf').sample(765)
  const span=[]
  for(let t=0;t<18;t+=1/60){
    const w=swellAt(765,t)
    span.push(w.span)
    for(const lane of [-1.7,0,1.5]){
      const h=contact(w,lane)
      const p=onWater(r,t,lane)
      assert.ok(Number.isFinite(p.pitch)&&Number.isFinite(p.bank))
      const cleared=p.y+p.bank*lane-h.y
      assert.ok(cleared<.078&&cleared>-.17,'film clearance '+cleared)
    }
  }
  assert.ok(Math.max(...span)-Math.min(...span)>3.9)
})

test('Spatial traces interpolate quarter metres, separate wheels and clear after teleport',()=>{
  const map=new GroundContact(),ride={s:100,lane:1,guide:{s:108,lane:-1}}
  map.update(ride)
  ride.s+=1;ride.lane=-1;ride.guide.s+=1;ride.guide.flying=.341
  map.update(ride)
  const at=(offset,k)=>map.data[4*(128+Math.round(4*offset))+k]
  approx(at(-.5,0),0);approx(at(0,0),-1)
  approx(at(8,2),-1);approx(at(8,3),0)
  ride.s=180;ride.lane=.71;ride.companion=false
  map.update(ride)
  approx(at(-9,0),.71)
  approx(at(8,3),0)
})

test('Swiss centreline, covered passages and turn limits are present in the shipped data',()=>{
  const r=pass()
  assert.equal(r.length,15906)
  approx(r.axis(0,2)-r.axis(r.length,2),1026,1)
  assert.equal(r.sample(7090).gallery,1)
  assert.equal(r.sample(9200).gallery,2)
  assert.ok(r.sample(685).limit<20)
  assert.ok(r.sample(704).limit<r.sample(660).limit)
  assert.ok(Math.max(...r.bends.map(Math.abs))>.071)
  for(let i=0;i<r.length;i+=3){
    const a=r.sample(i),b=r.sample(i+1,true,true)
    assert.ok(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)<1.1)
    assert.ok(a.limit>=6.75&&a.limit<=29)
  }
})

test('Three powder lines have bounded travel, positive clearance and continuous lift transitions',()=>{
  const r=powder()
  assert.equal(r.length,9839)
  assert.equal(r.arcs.length,3)
  assert.equal(r.starts.length,12)
  for(const a of r.arcs){
    const ride=new Ride({route:r,start:a.start+a.size-1.1})
    ride.speed=14;ride.launched=true;ride.step(.09,{watts:130})
    assert.ok(ride.lift>.85)
    assert.ok(ride.drop<3)
    assert.ok(ride.guide.s-ride.s>=4.4)
    assert.ok(ride.r.progress<1)
    run(ride,2,190)
    assert.equal(ride.lift,0)
  }
})

test('Grand tour skip does not award distance, mixed logs retain the original surface',()=>{
  const ride=tour()
  ride.collect=false
  const kinds=new Set()
  for(let i=0;i<10;i++){
    const d=ride.distance
    ride.skip()
    assert.equal(ride.distance,d)
    ride.step(1,{watts:157})
    kinds.add(ride.samples.at(-1)[5])
    assert.ok(ride.guide.s>ride.s)
  }
  assert.deepEqual([...kinds],['SURF','FLIGHT','POWDER','ALPINE','FREERIDE','SNOWPARK','TRAIL','ROAD'])
  assert.equal(ride.lap,1)
  assert.equal(ride.stats.time,10)
  assert.equal(ride.stats.avgPower,157)
  assert.ok(ride.csv().includes(',POWDER,')&&ride.csv().includes(',ROAD,'))
})

test('156 W endurance ride crosses all seven worlds, respects simulated slope caps and starts again',()=>{
  const ride=tour(),seen=new Set()
  ride.collect=false
  let peak=0
  while(!ride.lap&&ride.time<11000){
    seen.add(ride.leg)
    ride.step(1,{watts:156})
    const target=loadingFor(ride,1)
    assert.ok(target.grade>=caps.down&&target.grade<=caps.up)
    assert.ok(target.crr>=40&&target.crr<=84)
    assert.ok(Number.isFinite(ride.s)&&ride.speed>=0&&ride.speed<40)
    assert.ok(ride.fade<=1&&ride.fade>=0)
    peak=Math.max(peak,ride.speed)
    ride.events.length=0
  }
  assert.equal(ride.lap,1)
  assert.equal(seen.size,7)
  assert.ok(ride.distance>88000&&ride.distance<88600)
  assert.ok(peak>23)
  assert.equal(ride.stats.avgPower,156)
  assert.equal(ride.samples.length,ride.time)
  assert.equal(ride.gates,0)
})

test('Paused course switch preserves partial power samples, time, work and gate history',()=>{
  const ride=new Ride({mode:'surf'})
  run(ride,21,187)
  ride.step(.5,{watts:100})
  const stats=ride.stats
  const next=new Ride({route:pass()}).continueFrom(ride)
  assert.deepEqual(next.stats,stats)
  next.step(.5,{watts:300})
  assert.equal(next.samples.at(-1)[2],200)
  assert.equal(next.samples.at(-1)[5],'ALPINE')
  assert.equal(next.samples.at(-2)[5],'SURF')
  assert.ok(next.distance>stats.distance&&next.distance<stats.distance+25)
  assert.equal(next.time,22)
})

test('assisted island starts stay in the right lane, the pacer leans and manual steering still works',()=>{
  const r=new Ride({mode:'coast'})
  r.collect=false
  for(let s=0;s<LENGTH;s+=8){
    r.seek(s)
    for(const lane of [r.lane,r.guide.lane])assert.ok(lane>.6&&lane<r.r.width*.77)
  }
  r.seek(1022)
  r.speed=r.guide.speed=16
  let peak=0
  for(let i=0;i<240;i++){
    r.step(1/60,{watts:198})
    assert.ok(r.lane>.61&&r.guide.lane>.41)
    peak=Math.max(peak,Math.abs(r.guide.lean))
  }
  assert.ok(peak>.07&&peak<=.56)
  r.step(.623,{watts:186,steer:-1})
  assert.ok(r.lane<0)
})

test('Exporting at a leg boundary retains the last ridden surface and speed',()=>{
  const ride=tour()
  assert.equal(ride.locate(0,5,6595),true)
  ride.step(.25,{watts:220})
  const before=ride.csv()
  assert.match(before,/,POWDER,/)
  for(let n=0;n<28;n++){
    ride.skip()
    assert.equal(ride.csv(),before)
  }
  const alpine=pass()
  const winter=new Ride({mode:'winter',route:alpine})
  alpine.snow=true
  winter.step(.5,{watts:215})
  const ice=winter.csv()
  alpine.snow=false
  const summer=new Ride({mode:'bernard',route:alpine}).continueFrom(winter)
  assert.equal(summer.csv(),ice)
  assert.match(ice,/,WINTER,/)
  summer.step(.5,{watts:165})
  assert.match(summer.csv(),/,190,.*ALPINE,/)
})
