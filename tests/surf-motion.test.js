import test from 'node:test'
import assert from 'node:assert/strict'
import {Breaker,swellAt,contact,onWater} from '../src/breaker.js'
import {Vector3,Vector4} from 'three'
import {waterOrigin,waterTime} from '../src/surfLight.js'
import {Ride} from '../src/ride.js'
import {Route} from '../src/route.js'

test('Independent swell groups cross a stationary board at unequal intervals and heights',()=>{
  const crests=[]
  let old=0
  for(let frame=0;frame<7200;frame++){
    const t=frame/60,w=swellAt(765,t)
    if(w.phase<old)crests.push({t,angle:0})
    if(crests.length)crests.at(-1).angle=Math.max(crests.at(-1).angle,w.span)
    old=w.phase
  }
  assert.ok(crests.length>=9)
  const full=crests.slice(0,-1)
  const periods=full.map((c,i)=>crests[i+1].t-c.t)
  assert.ok(Math.max(...periods)-Math.min(...periods)>2)
  assert.ok(full.some(c=>c.angle>5.3)&&full.some(c=>c.angle<2.56))
})

test('Water supports both rails at the outer steering limit while the board carves',()=>{
  const r=new Route('surf')
  for(let i=0;i<2400;i++){
    const s=765+i*5.731,t=i*.2017,profile=swellAt(s,t)
    const phi=Math.min(profile.span,Math.PI/2)
    const top=profile.front+profile.width*Math.sin(phi)+profile.shift*(1-Math.cos(phi))
    assert.ok(top>3.25)
    for(const lane of [-2.66,0,2.66]){
      const base=r.sample(s),water=contact(profile,lane)
      const q=onWater(base,t,lane,{steer:4.35,speed:18})
      const height=q.y+lane*q.bank
      assert.ok(height-water.y>-.108&&height-water.y<.013)
      assert.ok(q.yaw<base.yaw)
      assert.ok(Number.isFinite(q.pitch)&&Math.abs(q.bank)<.75)
    }
  }
})

test('Coast entries stay open until the road submerges, then the glider clears the water',()=>{
  const route=new Route()
  for(const at of [10754,16729])for(const phase of [0,1.37,2.78,5,7.93])for(const lane of [-2.5,0,2.5]){
    let old
    for(let j=0;j<1110;j++){
      const s=at+j*.1,t=phase+j*.1/18,r=route.sample(s)
      const q=onWater(r,t,lane),w=swellAt(s,t,r.surf)
      const y=q.y+q.bank*lane
      if(r.surf<=.5)assert.ok(w.span<Math.PI/2)
      if(old!==undefined)assert.ok(Math.abs(y-old)<.10,'support jump at '+s)
      old=y
    }
  }
})

test('Sustained effort takes a higher line without boosting through the barrel roof',()=>{
  function measure(power){
    const ride=new Ride({mode:'surf',start:698})
    ride.collect=false
    ride.speed=16
    let high=0,jumps=0,covered=0
    for(let i=0;i<60*105;i++){
      ride.step(1/60,{watts:power})
      if(ride.lane>1.65)high++
      if(ride.flying>.1)jumps++
      const t=1.75+ride.time,w=swellAt(ride.s,t)
      const q=onWater(ride.r,t,ride.lane,ride)
      const eyeX=ride.lane-1.2*Math.sin(q.bank)
      const phase=Math.PI-Math.asin((eyeX-w.front-w.shift)/Math.hypot(w.width,w.shift))+Math.atan2(w.shift,w.width)
      if(phase>w.span)continue
      const roof=w.tide+w.radius*(1-Math.cos(phase))
      const head=q.y+q.bank*ride.lane+ride.flying+1.62
      assert.ok(roof-head>.37,'tube clearance at '+ride.s)
      covered++
    }
    assert.ok(covered>400)
    return {high,jumps}
  }
  const easy=measure(80),hard=measure(229)
  assert.ok(hard.high-easy.high>600)
  assert.ok(hard.jumps>easy.jumps)
})

test('Water detail and board support survive long rides through independent origin changes',()=>{
  const route=new Route('surf'),phase=new Vector3()
  // First texture, ripple, reef and sky wraps, then very distant sky wraps.
  for(const s of [1008,3168,16416,92160,184320,9216000,921600000]){
    for(const base of [s-72,s]){
      waterOrigin(phase,base)
      assert.ok(Math.abs(phase.x)<=Math.PI*1000&&Math.abs(phase.y)<=1000&&Math.abs(phase.z)<=16384)
      for(const k of [.27,1.25,4.4,7.09]){
        const gl=Math.fround(Math.fround(base-s+Math.fround(phase.x))*Math.fround(k))
        assert.ok(Math.abs(Math.sin(gl)-Math.sin(-s*k))<.003,'ripple phase at '+s)
      }
      assert.equal((base+phase.y)%2000,0)
      assert.equal((base+phase.z)%32768,0)
    }
    for(const lane of [-2.66,0,2.66])for(const t of [0,.77,2.98,10.71,11443]){
      const height=d=>{
        const q=onWater(route.sample(s+d),t,lane)
        return q.y+lane*q.bank
      }
      assert.ok(Math.abs(height(.001)-height(-.001))<.001,'board support at '+s)
    }
  }
})

test('Water animation keeps its phase through hours of continuous running',()=>{
  const clock=new Vector4()
  for(const t of [500,Math.PI*1000,1000/2.43,1000/.376,11520.0005,86400.004,576000.031]){
    for(const d of [-.0001,.0001]){
      const s=t+d
      waterTime(clock,s)
      assert.ok(Math.abs(clock.x)<=Math.PI*1000&&Math.abs(clock.y)<=500)
      assert.ok(Math.abs(clock.z)<=1000&&Math.abs(clock.w)<=1000)
      assert.ok(Math.abs(Math.sin(clock.x*1.949)-Math.sin(s*1.949))<1e-8)
      for(const turns of [(s-clock.y)*.019,(-2.43*s-clock.z)*.0315,(.376*s-clock.w)*.43])
        assert.ok(Math.abs(turns-Math.round(turns))<1e-8,'scroll phase at '+s)
    }
  }
})

test('The breaker grid stays anchored as the origin changes and the near and far sample spacing changes',()=>{
  const field=new Breaker({add(){}},{},'')
  const ride=new Ride({mode:'surf',start:765})
  const sample=s=>{
    ride.seek(s)
    const base=Math.floor(s/72)*72
    field.update({userData:{surfDolly:1}},s,ride.route,base,1.1,ride)
    const offset=field.rails.material.defines.BREAK_START
    const at=i=>base-field.profile[12*(offset+i)+1]
    assert.ok(s-at(-offset)>160)
    assert.ok(Math.abs(at(-39)-at(-40)-.68)<1e-5)
    assert.ok(Math.abs(at(-105)-at(-106)-1.36)<3e-5)
    assert.equal(field.face.geometry.drawRange.start,0)
    const near=field.profile.slice(12*offset)
    field.update({userData:{}},s,ride.route,base,1.1,ride)
    assert.ok(field.face.geometry.drawRange.start>0)
    assert.deepEqual(field.profile.slice(12*offset),near)
    assert.ok(Math.abs(at(10)-at(9)-.17)<1e-5)
    assert.ok(Math.abs(at(470)-at(469)-.34)<1e-5)
    assert.ok(Math.abs(at(689)-at(688)-.68)<5e-5)
    const row=Math.round((s-at(0))/.17)
    assert.ok(Math.abs(field.profile[(row+offset)*12+3]-swellAt(at(row),1.1).radius)<.0001)
    assert.ok(Math.abs(at(row)-s)<=.086)
    return at(0)
  }
  const a=sample(791.9999),b=sample(792.0001),c=sample(792.68)
  assert.ok(Math.abs(a-b)<.0001)
  assert.ok(Math.abs(c-b-.68)<.0001)
})

test('Touchdown detaches a burst from the moving board at the same station at 24, 60 and 120 fps',()=>{
  const landing=[]
  for(const fps of [24,60,120]){
    const bike=new Ride({mode:'surf',start:1058})
    bike.speed=15;bike.collect=false;bike.jump()
    for(let i=0;i<fps;i++)bike.step(1/fps,{watts:187})
    const hit={...bike.splash}
    assert.equal(bike.events.filter(e=>e[0]==='land').length,1)
    assert.ok(hit.load>.8&&hit.s<bike.s)
    bike.step(.65,{watts:187})
    assert.deepEqual(bike.splash,hit)
    assert.ok(bike.s-hit.s>10)
    landing.push(hit)
    if(fps===24)bike.seek(4612)
    else bike.step(.78,{watts:187})
    assert.equal(bike.splash,null)
  }
  assert.deepEqual(landing[1],landing[0])
  assert.deepEqual(landing[2],landing[0])
})

test('A cinematic camera passes the board only on the open side and yields to entry and flight',async()=>{
  const {surfCamera}=await import('../src/surfCamera.js')
  const sample=(t,aspect=1.778)=>surfCamera(t,aspect,1,0,true)
  let lo=4,hi=0
  for(let i=0;i<7200;i++){
    const t=i/60,a=sample(t),b=sample(t+1/60)
    lo=Math.min(lo,a.arc);hi=Math.max(hi,a.arc)
    assert.ok(a.distance*Math.sin(a.arc)>1.55)
    assert.ok(Math.abs(a.arc-b.arc)<.007)
    assert.ok(sample(t,.47).distance>a.distance)
  }
  assert.ok(hi>2.47&&lo<.71)
  assert.equal(surfCamera(0,1.777,0,0,true),null)
  assert.equal(surfCamera(1,1.777,1,1,true),null)
  assert.equal(surfCamera(8,1.777,1,0,false),null)
})
