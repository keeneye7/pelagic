import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {Ride} from '../src/ride.js'
import {Freeride,profile,RUN,PART} from '../src/trailLine.js'
import {crossSection,trailSample,WheelTracks} from '../src/trailField.js'
import {TrailParticles} from '../src/trailSpray.js'

const advance=(ride,seconds,watts,brake=false,hz=60)=>{
  for(let i=0;i<seconds*hz;i++)ride.step(1/hz,{watts,brake})
}
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

test('Freeride stays continuous over the section, run and whole-route joins',()=>{
  const route=new Freeride()
  for(const boundary of [-RUN*4,0,PART,RUN,2*RUN,RUN*4,RUN*97]){
    const a=route.sample(boundary-.001),b=route.sample(boundary+.001)
    assert.ok(Math.abs(length(a,b)-.002)<.00001)
    assert.ok(Math.abs(a.yaw-b.yaw)<.002)
    assert.ok(Math.abs(a.pitch-b.pitch)<.002)
    assert.ok(Math.abs(profile(a.s).exposureL-profile(b.s).exposureL)<.001)
  }
  // The camera samples a point behind the line on the first frame.
  const justBefore=route.sample(-Number.EPSILON)
  assert.ok(Number.isFinite(justBefore.altitude)&&justBefore.ch<4)
  let chute=0,kicker=0,left=0,right=0
  for(let s=0;s<RUN;s+=.5){
    const a=route.sample(s),b=route.sample(s+.5)
    assert.ok(Math.abs(length(a,b)-.5)<.0001)
    chute=Math.min(chute,a.grade);kicker=Math.max(kicker,a.grade)
    left=Math.min(left,a.bank);right=Math.max(right,a.bank)
  }
  assert.ok(chute< -45&&kicker>16&&left<-.31&&right>.31)
  assert.notEqual(route.sample(66).yaw,route.sample(RUN+66).yaw)
})

test('The deck follows the wheel contact line over the chasm',()=>{
  const route=new Freeride()
  const r=trailSample(route,2780)
  const [,dirt]=crossSection(r,0),[,planks]=crossSection(r,0,true)
  assert.equal(r.terrain.kind,'bridge')
  assert.equal(planks,r.y)
  assert.ok(dirt<r.y-30)
})

test('Starting requires power, coasting and manual braking work, and a stopped ramp is restartable',()=>{
  const ride=new Ride({route:new Freeride(true)})
  advance(ride,3,0)
  assert.equal(ride.s,0)
  advance(ride,3,165)
  const launched=ride.s
  assert.ok(launched>1)
  advance(ride,1,0)
  assert.ok(ride.s>launched)
  advance(ride,6,0,true)
  assert.equal(ride.speed,0)
  const lip=new Ride({route:new Freeride(),start:494})
  assert.ok(lip.r.grade>10)
  advance(lip,6,110)
  assert.ok(lip.s>496)
})

test('Lips respond to power and fixed-step launches agree at 30 and 120 fps',()=>{
  function height(watts,hz){
    const ride=new Ride({route:new Freeride(),start:483})
    ride.speed=16
    advance(ride,1.8,watts,false,hz)
    assert.ok(ride.events.some(([event])=>event==='jump'))
    return ride.flying
  }
  assert.ok(height(600,60)>height(120,60))
  assert.ok(Math.abs(height(165,30)-height(165,120))<1e-7)
})

for(const snow of [false,true]){
  test(`One full ${snow?'snow park':'MTB'} descent clears all lips and keeps the pacer ahead`,()=>{
    const ride=new Ride({route:new Freeride(snow)})
    let count=0,touches=0,high=0
    while(ride.s<RUN&&ride.time<540){
      ride.step(1/30,{watts:165})
      for(const [event] of ride.events){
        if(event==='jump')count++
        if(event==='land')touches++
      }
      ride.events.length=0
      assert.ok(ride.guide.s-ride.s>4.5)
      assert.ok(Number.isFinite(ride.r.x+ride.r.y+ride.r.z))
      high=Math.max(high,ride.flying)
    }
    assert.ok(ride.s>=RUN)
    assert.equal(count,53)
    assert.equal(count,touches)
    assert.ok(high>5&&high<12)
    assert.ok(ride.stats.drop>1400)
    assert.ok(ride.stats.topSpeed>70)
  })
}

test('Wheel tracks keep a gap through the jump and clear the buffer after a skip',()=>{
  const marks=new WheelTracks()
  const rider={s:RUN-.04,lane:-.41,guide:{s:RUN+7,lane:.36}}
  marks.update(rider)
  const samples=marks.bytes.length/4
  const strength=s=>marks.bytes[(Math.floor((s-.46)*4)%samples)*4+2]
  assert.equal(strength(rider.s),255)
  rider.s+=.5;rider.flying=2;marks.update(rider)
  assert.equal(strength(rider.s),0)
  rider.s+=3;rider.flying=0;marks.update(rider)
  assert.equal(strength(rider.s),255)
  rider.s+=22;rider.companion=false;marks.update(rider)
  assert.equal(strength(rider.s-22),0)
  assert.equal(strength(rider.s),255)
  for(let i=3;i<marks.bytes.length;i+=4)assert.equal(marks.bytes[i],0)
})

test('The powder wake survives origin rebasing and respects the companion toggle',()=>{
  const ride=new Ride({route:new Freeride(true)})
  ride.speed=ride.guide.speed=18
  const root=new Group()
  const wake=new TrailParticles(root,{value:1})
  const frame=x=>wake.update(ride,{x,y:0,z:0},null,7,0,false)
  frame(0)
  const [hero,guide]=root.children
  const old=hero.geometry.attributes.position.getX(10)
  assert.ok(hero.visible&&guide.visible)
  ride.companion=false
  frame(90)
  assert.ok(!guide.visible)
  assert.ok(Math.abs(hero.geometry.attributes.position.getX(10)-old+90)<.0001)
})
