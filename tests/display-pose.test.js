import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Ride} from '../src/ride.js'
import {GrandTour} from '../src/tour.js'
import {Descent} from '../src/descent.js'
import {Powder} from '../src/powderLine.js'
import {AtlasRoute} from '../src/atlas/route.js'
import {stepForDisplay} from '../src/displayPose.js'

const bytes=name=>Uint8Array.from(readFileSync(new URL('../public/'+name,import.meta.url))).buffer
const mapped=id=>new AtlasRoute(JSON.parse(readFileSync(new URL('../public/atlas/'+id+'.json',import.meta.url))))
const close=(a,b,limit=1e-7)=>assert.ok(Math.abs(a-b)<limit,a+' vs '+b)
const input={watts:185,source:'CPS',cadence:null}
test('Rounded timestamps advance the rider and guide between ticks from 24 to 240 Hz',()=>{
  for(const hz of [24,30,60,75,90,100,119.88,120,144,165,240]){
    const rider=new Ride({mode:'coast',start:82})
    let prev=0,frame,unmoved=0
    for(let i=1;i<=hz*5;i++){
      const t=Math.round(i*10000/hz)/10000,dt=t-prev
      const last=rider.s
      const view=stepForDisplay(rider,dt,input)
      if(i>hz){
        if(rider.s===last)unmoved++
        assert.ok(view.s>frame.s&&view.distance>frame.distance)
        assert.ok(view.guide.s>frame.guide.s&&view.crank>frame.crank&&view.wheel>frame.wheel)
        close(view.time,t-1/120)
        close(view.time-frame.time,dt)
        assert.ok(view.s<=rider.s)
        close(view.r.s,view.s)
      }
      prev=t;frame=view
    }
    if(hz>=120)assert.ok(unmoved>0,'The fixture needs some inter-tick frames')
  }
})
test('A display sample is read-only with respect to CSV, power, steering, jump and timing state',()=>{
  for(const config of [{mode:'surf',start:301},{mode:'tokyo',route:mapped('tokyo'),start:3211}]){
    const a=new Ride(config),b=new Ride(config)
    const dt=[.0083,.0084,.0083,.003,.014,.2,.049,.005,0,.0084]
    for(let i=0;i<510;i++){
      const sample={...input,watts:i%89?183:0,steer:i%12===0?1:-.17}
      if(i===177){a.jump();b.jump()}
      const pose=stepForDisplay(a,dt[i%dt.length],sample)
      b.step(dt[i%dt.length],sample)
      assert.ok([pose.s,pose.lane,pose.speed,pose.lean,pose.guide.s,pose.flyV].every(Number.isFinite))
      assert.equal(a.ticks,b.ticks)
      assert.equal(a.s,b.s)
      assert.equal(a.distance,b.distance)
      assert.equal(a.joules,b.joules)
      assert.equal(a.crank,b.crank)
      assert.equal(a.flying,b.flying)
      assert.equal(a.guide.s,b.guide.s)
    }
    assert.deepEqual(a.events,b.events)
    assert.deepEqual(a.stats,b.stats)
    assert.equal(a.csv(),b.csv())
  }
})
test('A cut, skipped leg, change of world or open-road restart never interpolates through the gap',()=>{
  const ride=new Ride({mode:'nyc',route:mapped('nyc')})
  stepForDisplay(ride,.5,input)
  ride.skip()
  assert.equal(stepForDisplay(ride,.0001,input),ride)
  ride.seek(ride.route.length-.001)
  ride.speed=10
  const end=stepForDisplay(ride,1/120,input)
  assert.equal(end,ride)
  assert.ok(end.r.p<1)
  const tour=new GrandTour({pass:new Descent(new Float32Array(bytes('bernard/road.bin'))),powder:new Powder(bytes('verbier/arcs.bin'))})
  tour.seek(tour.current.end-.001)
  tour.speed=14
  assert.equal(stepForDisplay(tour,.009,input),tour)
  assert.equal(tour.leg,1)
  const snow=stepForDisplay(tour,.016,input)
  assert.ok(snow.powder&&snow.s>=tour.current.start&&snow.s<=tour.s)
  assert.ok(Number.isFinite(snow.guide.lane)&&Number.isFinite(snow.r.y))
  tour.skip()
  assert.equal(stepForDisplay(tour,0,input),tour)
})
test('The Yosemite loop uses the same sampled curve between ticks at its wrap',()=>{
  const route=mapped('yosemite')
  const ride=new Ride({mode:'yosemite',route,start:route.length-.04})
  ride.speed=12
  const a=stepForDisplay(ride,1.2/120,input)
  assert.ok(ride.r.p<1&&a.r.p>route.length-1)
  const b=stepForDisplay(ride,.6/120,input)
  assert.ok(b.r.p<1&&b.s>a.s)
  assert.ok(Math.hypot(b.r.x-a.r.x,b.r.z-a.r.z,b.r.y-a.r.y)<.09)
})
