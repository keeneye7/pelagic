import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene} from 'three'
import {Breaker} from '../src/breaker.js'
import {Ride} from '../src/ride.js'
import {Formation} from '../src/formation.js'
import {stepForDisplay} from '../src/displayPose.js'
import {Route} from '../src/route.js'
import {WakeHistory,FOAM_LIFETIME} from '../src/wake.js'

function pair(s=765){
  const board=(s,lane)=>({s,lane,speed:9,steer:0,lean:0,flying:0})
  return {...board(s,-.4),guide:board(s+6,.55),companion:true}
}
function at(history,ride,s,c=0){
  const j=128+s*4-Math.floor(ride.s*4)
  assert.ok(j>=0&&j<256&&Number.isInteger(j))
  const k=4*j+2*c
  return [history.data[k],history.data[k+1]]
}

test('Cruising and accelerating boards do not keep uploading foam textures',()=>{
  const ride=pair(),h=new WakeHistory(),v=h.texture.version
  for(let i=0;i<200;i++){
    ride.s+=.25;ride.guide.s+=.25
    ride.speed=ride.guide.speed=4+.025*i
    assert.equal(h.update(ride,i/24,true),false)
  }
  assert.equal(h.texture.version,v)
  assert.equal(h.data.byteLength,4096)
  assert.equal(h.texture.image.data,h.data)
})

test('A slowing rider leaves a separate record. A stop never refreshes it',()=>{
  for(const c of [0,1]){
    const r=pair(),h=new WakeHistory()
    const [slow,steady]=c?[r.guide,r]:[r,r.guide]
    for(let i=0;i<=12;i++){
      r.s=765+.75*i;r.guide.s=r.s+6
      h.update(r,i/12,true)
    }
    slow.speed=0;steady.s+=9
    assert.equal(h.update(r,2,true),true)
    const cut=slow.s-2.25
    assert.deepEqual(at(h,r,cut,c),[9,1.25])
    assert.equal(at(h,r,steady.s-2.25,1-c)[0],0)
    const snapshot=h.data.slice()
    h.update(r,2,true)
    assert.deepEqual(h.data,snapshot)
    h.update(r,3,true)
    assert.deepEqual(at(h,r,cut,c),[9,2.25])
    assert.equal(h.update(r,2+FOAM_LIFETIME,true),false)
  }
})

test('Time and speed are interpolated at quarter metres and survive a floating-origin change',()=>{
  function trial(rate,origin,epoch){
    const ride=pair(origin),history=new WakeHistory()
    for(let k=0;k<=rate;k++){
      const t=k/rate
      ride.s=origin+9*t
      ride.guide.s=origin+6+9*t-3*t*t
      ride.guide.speed=9-6*t
      history.update(ride,epoch+t,true)
    }
    assert.ok(history.data.every(Number.isFinite))
    return at(history,ride,origin+9.75,1)
  }
  // At 0.5 s the companion has passed 3.75 m at 6 m/s.
  for(const rate of [12,24,60,120]){
    assert.deepEqual(trial(rate,715,0),[6,.5])
    assert.deepEqual(trial(rate,921600000,7*86400),[6,.5])
  }
})

test('A seek, a lane cut or a hidden companion clears only the affected trail',()=>{
  const r=pair(),h=new WakeHistory()
  h.update(r,0,true);r.s++;r.guide.s++
  h.update(r,.1,true)
  r.speed=r.guide.speed=1
  h.update(r,.2,true)
  assert.equal(at(h,r,766)[0],9)
  assert.equal(at(h,r,772,1)[0],9)
  h.update(r,.3,false);h.update(r,.4,true)
  assert.equal(at(h,r,772,1)[0],0)
  assert.equal(at(h,r,766)[0],9)
  r.lane+=2;h.update(r,.5,true)
  assert.equal(at(h,r,766)[0],0)
  for(const [delta,t] of [[64,.8],[-8,1],[0,.2]]){
    r.speed=8;r.s++;h.update(r,t+.01,true)
    r.speed=0;r.s+=delta
    assert.equal(h.update(r,delta===0?t:t+.06,true),false)
  }
  h.reset()
  assert.ok(h.data.every(x=>x===0))
})

function fixture(){
  const train=new Breaker(new Scene(),{},''),cam=new PerspectiveCamera()
  const render=(r,t,fast=false)=>{
    cam.userData.fastSea=fast
    train.update(cam,r.s,r.route,Math.floor(r.s/72)*72,t,r)
  }
  return {train,render,cam}
}

test('The normal interpolated game loop keeps the wake through a stop and clears it on seek',()=>{
  const {train,render}=fixture()
  const ride=new Ride({mode:'surf',start:720,reference:165})
  Object.assign(ride,{speed:9,launched:true,companion:true,collect:false})
  ride.guide.speed=9
  let copies=0,pose
  for(let i=0;i<260;i++){
    const brake=i>=65
    pose=stepForDisplay(ride,1/60,{watts:brake?0:121,brake})
    if(pose.guide!==ride.guide)copies++
    render(pose,i/60,i%2===1)
    if(brake&&pose.speed===0)break
  }
  assert.ok(copies>120)
  assert.equal(pose.speed,0)
  assert.ok(train.U.foamSpan.value.y>0)
  assert.ok(at(train.wakes,pose,Math.floor(pose.s)-2)[0]>0)
  assert.equal(train.full.uniforms.foamHistory.value,train.fast.uniforms.foamHistory.value)
  // A small forward preview on the same route is still a discontinuity.
  ride.seek(ride.s+.5)
  render(ride,pose.time+.1)
  assert.equal(train.U.foamSpan.value.y,0)
})

test('A moving companion keeps spray when the local board stops, in both detail levels',()=>{
  const {train,render}=fixture()
  const ride=pair()
  ride.route=new Route('surf');ride.r=ride.route.sample(ride.s)
  ride.speed=0
  for(const lite of [true,false]){
    ride.companion=true;ride.guide.speed=9
    render(ride,1,lite)
    assert.equal(train.face.material,lite?train.fast:train.full)
    assert.equal(train.rails.visible,true)
    assert.deepEqual(train.U.boardSpeed.value.toArray(),[0,9])
    const first=train.profile.slice()
    ride.companion=false
    render(ride,1,lite)
    assert.equal(train.rails.visible,false)
    assert.deepEqual(train.profile,first)
    ride.companion=true;ride.guide.speed=0
    render(ride,1,lite)
    assert.equal(train.rails.visible,false)
  }
})

test('A new rider in the same position never inherits the departed rider’s wake',()=>{
  const {train,render}=fixture()
  const r=pair()
  r.route=new Route('surf');r.r=r.route.sample(r.s)
  r.guide.rider='yuna'
  render(r,0);r.s++;r.guide.s++;render(r,.1)
  r.speed=r.guide.speed=1
  render(r,.2)
  assert.equal(at(train.wakes,r,772,1)[0],9)
  r.guide={...r.guide,rider:'san'}
  render(r,.24)
  assert.equal(at(train.wakes,r,772,1)[0],0)
  assert.equal(at(train.wakes,r,766)[0],9)
})

test('The GPU window includes the interpolation fringe and closes at cruising speed',()=>{
  const r=pair(),h=new WakeHistory()
  h.update(r,0,true)
  r.s++;r.guide.s++;h.update(r,.1,true)
  r.speed=5
  assert.ok(h.update(r,.2,true))
  assert.deepEqual(h.span.toArray(),[124,129])
  r.speed=10
  assert.equal(h.update(r,.3,true),false)
  assert.deepEqual(h.span.toArray(),[0,0])
  r.speed=12;r.s++;h.update(r,.4,true)
  r.speed=6;r.s+=.25;h.update(r,.5,true)
  const version=h.texture.version
  r.speed=9
  assert.equal(h.update(r,.6,true),false)
  assert.equal(h.texture.version,version)
})

test('Hiding the companion for the drive camera suppresses their spray and foam',()=>{
  const {train,cam,render}=fixture()
  const r=pair()
  r.route=new Route('surf');r.r=r.route.sample(r.s)
  r.speed=0
  render(r,1)
  assert.ok(train.U.showGuide.value>0)
  assert.equal(train.rails.visible,true)
  r.guide.s+=1;render(r,1.1)
  r.guide.speed=2;render(r,1.2)
  assert.ok(train.wakes.span.y>0)
  cam.userData.hideMate=true;render(r,1.3)
  assert.equal(train.rails.visible,false)
  assert.equal(train.U.showGuide.value,0)
  assert.equal(train.wakes.span.y,0)
  cam.userData.hideMate=false;render(r,1.4)
  assert.equal(train.wakes.span.y,0)
  assert.equal(train.rails.visible,true)
})

test('Coasting at 0 W leaves foam without the downhill brake, and pedalling clears it',()=>{
  for(const fps of [30,60]){
    const ride=new Ride({mode:'surf',start:711,reference:165})
    Object.assign(ride,{speed:9,launched:true,companion:true,collect:false})
    ride.formation=new Formation({kind:'pair',who:'san',order:'follow'})
    ride.seek(711)
    const h=new WakeHistory()
    for(let i=-2*fps;i<9*fps;i++){
      const watts=i>=.65*fps&&i<6.65*fps?0:156
      const pose=stepForDisplay(ride,1/fps,{watts})
      const active=h.update(pose,i/fps,true)
      if(i===0||i===8*fps){
        assert.ok(pose.speed>=9)
        assert.equal(active,false)
      }
      if(i===5*fps){
        assert.ok(pose.speed>0&&pose.speed<9)
        assert.ok(active)
        assert.ok(at(h,pose,Math.floor(pose.s)-2)[0]>pose.speed)
      }
    }
  }
})

test('An airborne section has zero contact and a dry section clears both channels',()=>{
  const {train,render}=fixture()
  const r=pair()
  r.route=new Route('surf');r.r=r.route.sample(r.s)
  render(r,0)
  r.flying=.45;r.s+=1;r.guide.s+=1;render(r,.1)
  r.flying=0;r.s+=1;r.guide.s+=1;render(r,.2)
  r.speed=r.guide.speed=2;render(r,.3)
  assert.ok(train.U.foamSpan.value.y>0)
  assert.equal(train.contacts.data[124*4+1],0)
  assert.equal(train.contacts.data[128*4+1],1)
  const land=new Ride({mode:'voyage'})
  render(land,.4)
  assert.equal(train.face.visible,false)
  assert.equal(train.rails.visible,false)
  assert.deepEqual(train.contacts.last,[null,null])
  assert.deepEqual(train.wakes.last,[null,null])
  assert.equal(train.U.foamSpan.value.y,0)
  render(r,.5)
  assert.equal(train.U.foamSpan.value.y,0)
})
