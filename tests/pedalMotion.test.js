import test from 'node:test'
import assert from 'node:assert/strict'
import {TAU} from '../src/route.js'
import {Ride} from '../src/ride.js'
import {pedal,dimensions,profile,limitHip} from '../src/fit.js'
import {applyTake,captureTake,recipe,openRecipe,catalog} from '../src/wardrobe.js'
import {Showroom} from '../src/showroom.js'
import {advanceSpin,previewSpin,validSpin,phaseFraction,scrubSpin,effortPose,previewRpm,rhythmPresets} from '../src/pedalMotion.js'

const near=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)
const exact=(a,b)=>{for(const key of Object.keys(a))near(a[key],b[key])}
const road={pitch:0,alpine:true}
const sample=(watts,cadence,extra={})=>({watts,reference:175,lean:0,...previewSpin(.3,watts,cadence),...extra})
const studio=()=>Object.assign(Object.create(Showroom.prototype),{
  state:{watts:149},time:.47,kind:'road',moving:true,daylight:true,pitch:.17,
  standing:false,portrait:false,exercise:false,angle:1.27,spin:null,cadence:null,
  light(x){this.daylight=x}
})

test('a coasting wheel continues past the crank, then both settle at all refresh rates',()=>{
  const run=hz=>{
    let spin=previewSpin(.38,0)
    const advance=(s,w,r)=>{
      for(let i=0;i<hz*s;i++)spin=advanceSpin(spin,1/hz,w,r)
      assert.ok(validSpin(spin))
      return spin
    }
    const hard=advance(2,293,57)
    const ease=advance(1,149,null)
    const coast=advance(2,0,null)
    const roll=advance(1,0,null)
    const end=advance(4,0,null)
    assert.equal(coast.rpm,0)
    assert.ok(coast.speed>.1)
    assert.equal(coast.crank,roll.crank)
    assert.notEqual(coast.wheel,roll.wheel)
    assert.equal(end.speed,0)
    assert.deepEqual(advanceSpin(end,1,0),end)
    return [hard,ease,coast,roll,end]
  }
  const reference=run(120)
  for(const hz of [24,30,60,90,144,165])for(const [i,v] of run(hz).entries())exact(v,reference[i])
})

test('the studio follows the game estimate or an explicit cadence including zero',()=>{
  for(const watts of [0,35,149,293,445,500]){
    const ride=new Ride({mode:'coast'})
    for(let i=0;i<120;i++)ride.tick({watts,cadence:null},1/120)
    near(ride.rpm,previewRpm(watts,null)*(1-Math.exp(-5)))
    assert.equal(previewRpm(watts,0),0)
    assert.equal(previewRpm(watts,57),57)
    const a=previewSpin(.7,watts,57)
    near(advanceSpin(a,1,watts,57).crank,(a.crank+57*TAU/60)%TAU)
  }
  const ride=new Ride({mode:'coast'})
  ride.step(1,{watts:415,cadence:0})
  assert.equal(ride.crank,0)
  assert.equal(ride.rpm,0)
  near(ride.joules,415,1e-9)
  assert.equal(effortPose(ride,road).rise,0)
})

test('a held crank angle is independent of both power and the portrait clock',()=>{
  const room=studio()
  const previous=room.time
  for(let d=0;d<=360;d++){
    room.scrub(d/360)
    for(const {watts,cadence} of Object.values(rhythmPresets)){
      room.effort(watts,cadence)
      const fraction=phaseFraction(room.drive.crank)
      near(Math.sin(fraction*TAU),Math.sin(d*TAU/360))
      near(Math.cos(fraction*TAU),Math.cos(d*TAU/360))
      assert.equal(room.time,previous)
      assert.equal(room.moving,false)
      assert.equal(room.drive.rpm,previewRpm(watts,cadence))
    }
  }
  const held=room.drive
  assert.equal(scrubSpin(held,.82).wheel,held.wheel)
  room.exercise=true;room.scrub(.5)
  assert.equal(room.time,2.125)
  assert.deepEqual(room.drive,held)
})

test('manual rpm and transient phase survive export and the legacy pose still starts at the original angle',()=>{
  const room=studio()
  const old=recipe('Mina',catalog()[0].fit,{scene:'road',time:13.091,watts:271})
  applyTake(room,openRecipe(old).pose)
  near(Math.cos(room.drive.crank),Math.cos(1.21+13.091*1.02*TAU))
  assert.deepEqual(captureTake(room),old.pose)
  room.moving=true
  room.effort(332,53)
  room.spin=advanceSpin(room.drive,.174,332,53)
  const record=recipe('Draft',old.fit,captureTake(room))
  assert.equal(record.pose.cadence,53)
  assert.notEqual(record.pose.spin.rpm,53)
  const loaded=studio()
  applyTake(loaded,openRecipe(JSON.parse(JSON.stringify(record))).pose)
  assert.deepEqual(loaded.drive,room.drive)
  assert.equal(loaded.cadence,53)
  assert.equal(loaded.moving,false)
  for(const patch of [{cadence:151},{cadence:-1},{cadence:'90'},{cadence:null},{spin:null},
    {spin:{...room.spin,speed:NaN}},{spin:{...room.spin,crank:TAU}},{spin:{...room.spin,rpm:Infinity}},
    {spin:{...room.spin,wheel:-.1}},{spin:{...room.spin,loadWatts:501}},{scene:'warm'}])
    assert.throws(()=>openRecipe({...record,pose:{...record.pose,...patch}}))
  const mix=openRecipe({...record,pose:{...record.pose,spin:{...room.spin,device:'unused'}}})
  assert.deepEqual(mix,record)
})

test('standing load follows cadence, grade and grip and clears on brakes, air, waves and powder',()=>{
  const low=sample(238,50)
  const fast=sample(238,112)
  const slope=effortPose(low,{...road,grade:8})
  assert.ok(slope.rise>effortPose(low,road).rise)
  assert.ok(effortPose(low,road).rise>effortPose(fast,road).rise+.4)
  const sprint=Object.freeze(sample(445,111))
  const out=effortPose(sprint,road)
  assert.ok(out.rise>.93&&out.sprint>.93)
  assert.ok(effortPose(sample(293,57),road).sprint===0)
  assert.equal(effortPose(sprint,road,1).rise,0)
  for(const r of [{surf:.99},{air:.91},{powder:true}])assert.equal(effortPose(sprint,r).rise,0)
  for(const change of [{lean:.51},{flying:.32},{rpm:0}])assert.equal(effortPose({...sprint,...change},road).rise,0)
  const down=sample(0,0,{speed:19})
  assert.ok(effortPose(down,{...road,grade:-8}).fold>.95)
  assert.equal(effortPose(down,road,1).fold,0)
})

test('raised heels retain the pedal spindle and the extended knee stays inside the reach envelope',()=>{
  for(const model of ['male','female'])for(const height of [150,168,178,205]){
    const fit=dimensions(profile({height,model,build:'sculpt'}))
    for(const rise of [0,.37,1])for(let n=0;n<180;n++){
      const crank=n*TAU/180
      const feet=[-1,1].map(side=>pedal(crank,side,fit.shoe,rise))
      const hip={x:.09*Math.sin(crank),y:1.15+fit.lift,z:.18-.13*rise+fit.setback}
      hip.y=limitHip(hip,feet,fit)
      for(const f of feet){
        const c=Math.cos(f.pitch),s=Math.sin(f.pitch),z=f.z,y=f.y
        near(y+fit.shoe*(-.075*c+.069*s),.321+.17*Math.sin(f.phase),1e-12)
        near(z+fit.shoe*(-.075*s-.069*c),.094+.17*Math.cos(f.phase),1e-12)
        const leg=Math.hypot(hip.x+fit.socket*Math.sign(f.x)-f.x,hip.y-y,hip.z-z)
        assert.ok(leg<=(fit.thigh+fit.shin)*.976001)
      }
    }
  }
})
