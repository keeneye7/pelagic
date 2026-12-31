import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {club} from '../src/formation.js'
import {starterByName} from '../src/wardrobe.js'
import {shoeGeometry} from '../src/shoes.js'
import {peopleChoices,castRoles,members,persona,portraitFit,yuna,rig,solve,selectFive,layout,
  placeCast,excludePilot,swapPerson,clearance,footprint,Traffic} from '../src/korea/people/index.js'
import {pedestrianMotion,photoLoop,joint,TAU} from '../src/korea/people/motion.js'
import {contact} from '../src/korea/people/stride.js'

const near=(a,b,eps=1e-7)=>assert(Math.abs(a-b)<eps,a+' vs '+b)
const v=(...p)=>new Vector3(...p)
const straight={length:4000,sample(s){
  return {x:0,y:1,z:-s,dx:0,dn:1,dy:0,pitch:0,yaw:0,bank:.019,grade:0,curvature:0}
}}
const pilot={id:7,role:'low'}
const ride={s:560,lane:.64,time:27}
const cast=(only=true)=>placeCast({ids:selectFive(79,pilot.id),only},ride.s,ride.time)

test('Korea uses all 24 club identities across 120 combinations and keeps Yuna intact',()=>{
  assert.equal(members.length,24)
  assert.deepEqual(yuna.fit,starterByName('Yuna').fit)
  const original=club()
  const labels=new Set()
  for(const m of [yuna,...members]){
    if(m.id>=0)assert.deepEqual(m.fit,original[m.id].fit)
    const base=persona('road',m.id)
    assert.deepEqual(base.fit,m.fit)
    for(const role of castRoles){
      const person=persona(role,m.id)
      assert.deepEqual(person.identity,base.identity)
      assert.deepEqual(persona(role,m.id,{helmet:'none',jersey:'ember',
        posture:'race',clothes:'jacket',bike:'summit'}).identity,base.identity)
      assert(Object.isFrozen(person.fit))
      if(m.id>=0)labels.add(person.identity.rider+'/'+role)
    }
  }
  assert.equal(labels.size,120)
  assert.throws(()=>persona('city',24),RangeError)
  assert.throws(()=>persona('../road',0),RangeError)
})

test('Card edits, optional Studio fabrics and mass changes survive repeated reading',()=>{
  const base=persona('road',-1)
  const opts={height:193,weight:110,age:60,cheeks:50,hips:29,waist:10,
    skin:'honey',hair:'bob',accessory:'watch',cadence:47,walkSpeed:1.737,
    behavior:'spirited',studioFabric:'satin',studioRound:false,studioFullness:62,
    studioSupport:75,studioDynamic:false}
  const city=persona('city',-1,opts)
  assert.equal(city.motion.walkSpeed,1.74)
  assert.equal(city.fit.hair,'bob')
  assert.equal(city.fit.studioFabric,'satin')
  assert.equal(city.fit.studioFullness,62)
  assert.equal(city.fit.studioSupport,75)
  assert.equal(city.fit.studioDynamic,false)
  assert.equal(city.fit.studioRound,false)
  assert.equal(city.gear.clothes,'sport')
  assert.equal(city.gear.accessory,'watch')
  assert(city.fit.waist>base.fit.waist)
  assert.deepEqual(persona('city',-1,city.options),city)
  assert.deepEqual(persona('fan',-1,opts).identity,city.identity)
  opts.weight=0;opts.height=999;opts.cadence=NaN
  const safe=persona('city',-1,opts)
  assert.equal(safe.options.weight,45)
  assert.equal(safe.fit.height,205)
  assert.equal(safe.motion.cadence,persona('city',-1).motion.cadence)
  assert(!Object.hasOwn(base.fit,'studioFabric'))
  assert.equal(city.fit.height,193)
})

test('Independent cadence, speed and dance blend do not create a wheel or crank phase jump',()=>{
  const rider=persona('road',1,{cadence:83}),g=rig(rider)
  const start=solve(rider,{time:0})
  const stroke=solve(rider,{time:60/83,travel:7.8})
  near(stroke.phase-start.phase,TAU)
  near(stroke.frontAngle,-7.8/g.front.y)
  near(stroke.rearAngle,-7.8/g.rear.y)
  const forced=solve(rider,{state:{time:194,speed:9,distance:18,crank:3.42,rpm:56,watts:575}})
  near(forced.phase,3.42)
  near(forced.rise,1)
  assert(forced.hip.z<start.hip.z)
  near(solve(persona('city',1),{watts:580}).rise,0)
  near(solve(persona('low',1),{watts:580}).rise,0)
  assert.throws(()=>joint(v(),v(0,3,0),1,1,v(1,0,0)),RangeError)
})

test('Hands reach the bars and both legs remain exact over the crank envelope at extreme fits',()=>{
  for(const {id} of [yuna,...members])for(const role of ['road','city','low']){
    for(const height of [150,205])for(const posture of peopleChoices.posture){
      const a=persona(role,id,{height,posture}),g=rig(a),f=g.f
      if(role==='low'){
        assert(g.front.y<g.rear.y&&g.bb.z<g.hip.z-.52)
        assert(g.grip.y<g.hip.y&&g.back>0)
      }
      for(let j=0;j<12;j++){
        const p=solve(a,{phase:TAU*j/12,lean:.31*Math.sin(j)})
        for(const leg of p.legs){
          near(leg.knee.distanceTo(leg.socket),f.thigh)
          near(leg.knee.distanceTo(leg.ankle),f.shin)
          near(leg.elbow.distanceTo(leg.shoulder),f.humerus)
          near(leg.elbow.distanceTo(leg.hand),f.radius)
          near(leg.hand.distanceTo(v(leg.side*g.grip.x,g.grip.y,g.grip.z)),0)
          const cleat=v(0,-.075,-.069).multiplyScalar(f.shoe)
            .applyAxisAngle(v(1,0,0),leg.pitch).add(leg.ankle)
          near(cleat.distanceTo(leg.pin),0)
          near(Math.hypot(leg.pin.y-g.bb.y,leg.pin.z-g.bb.z),g.arm)
          if(role==='low')assert(leg.knee.y>g.hip.y)
        }
      }
    }
  }
})

test('Support envelope agrees with all three Pelagic shoes including sole tread and toe spring',()=>{
  for(const closure of ['dial','strap','lace']){
    const g=shoeGeometry(1,closure,true),p=g.attributes.position
    for(const pitch of [-.89,-.52,-.29,-.04,0,.015,.104,.24,.56,.81]){
      const c=Math.cos(pitch),s=Math.sin(pitch)
      let bottom=Infinity
      for(let i=0;i<p.count;i++)bottom=Math.min(bottom,c*p.getY(i)-s*p.getZ(i))
      near(contact(pitch,1).height,-bottom,.000002)
    }
    g.dispose()
  }
})

test('Captured walk and run use grounded rolling contact, continuous hips and real flight phases',()=>{
  for(const walkStyle of peopleChoices.walkStyle)for(const height of [150,168,205]){
    const a=persona('walk',-1,{walkStyle,height})
    const g=rig(a),steps=104
    let previous=null,flight=false,double=false
    for(let j=0;j<=steps;j++){
      const p=solve(a,{time:j/steps,phase:j*TAU/steps})
      if(p.legs.every(l=>!l.grounded))flight=true
      if(p.legs.every(l=>l.grounded))double=true
      if(previous)assert(Math.abs(previous.hip.y-p.hip.y)<.018)
      for(const [i,l] of p.legs.entries()){
        const last=previous?.legs[i]
        assert(l.socket.distanceTo(l.ankle)<g.L)
        assert(l.lift>=0)
        near(l.ankle.y,contact(l.pitch,g.f.shoe).height+l.lift)
        if(l.grounded&&last?.grounded){
          near((l.ankle.z-l.roll)-(last.ankle.z-last.roll),g.stride/steps)
          near(l.lift,0)
        }
      }
      previous=p
    }
    assert.equal(flight,walkStyle==='run')
    assert.equal(double,walkStyle!=='run')
  }
})

test('Photographers ease to a planted stop with both hands raised before they resume',()=>{
  for(const seed of [0,.155,.86])for(const walkSpeed of [.6,1.33,3.6]){
    const a=persona('walk',4,{walkStyle:'photo',walkSpeed})
    const {brake,duration,distance}=photoLoop(a,seed)
    const picture=solve(a,{time:brake+1.6,seed})
    assert.equal(picture.gesture,'photo')
    near(picture.speed,0)
    assert(picture.legs.every(l=>l.hand.y>l.shoulder.y&&l.grounded))
    const d=t=>pedestrianMotion(a,t,seed)
    near(d(brake+1.8).travel,d(brake+2.5).travel)
    near(d(duration).travel,distance)
    near(d(duration).speed,walkSpeed)
    near(d(-.25).travel,d(duration-.25).travel-distance)
    near(d(-.0001).travel,-.0001*walkSpeed)
    for(const t of [brake+.25,brake+.97,brake+1.8,brake+3.41]){
      near((d(t+.0001).travel-d(t-.0001).travel)/.0002,d(t).speed,.00001)
    }
  }
})

test('All supporter gestures move with the selected person, not a shared scene clock',()=>{
  const silhouettes=new Set()
  for(const cheer of peopleChoices.cheer){
    const a=persona('fan',8,{cheer}),g=rig(a)
    const p=solve(a,{time:.72}),q=solve(a,{time:1.12})
    assert.equal(p.gesture,cheer)
    for(const [i,l] of p.legs.entries()){
      near(l.elbow.distanceTo(l.shoulder),g.f.humerus)
      near(l.elbow.distanceTo(l.hand),g.f.radius)
      near(l.ankle.distanceTo(q.legs[i].ankle),0)
    }
    silhouettes.add(JSON.stringify(p.legs.map(l=>l.hand)))
  }
  assert.equal(silhouettes.size,6)
})

test('A saved five-person entrance restores the same people and avoids a sidewalk obstacle',()=>{
  const chosen=cast()
  assert.deepEqual(chosen.ids,selectFive(79,pilot.id))
  assert(!chosen.ids.includes(pilot.id))
  const initial=layout(straight,ride,0,2,ride.time,pilot,chosen)
  assert.deepEqual(initial.map(o=>o.type),castRoles)
  const {x,y,z}=initial[4]
  const settings={obstacles:[{x,y,z,radius:.51}]}
  const restored=layout(straight,ride,0,2,ride.time,pilot,structuredClone(chosen),settings)
  assert.deepEqual(restored.map(o=>o.actor),chosen.ids)
  assert.deepEqual(restored,layout(straight,ride,0,2,ride.time,pilot,chosen,settings))
  assert(restored[4].p!==initial[4].p)
  assert.deepEqual(layout(straight,ride,0,0,ride.time,pilot,chosen),[])
  const first=chosen.ids[0],second=chosen.ids[1]
  swapPerson(chosen.ids,0,second)
  assert.equal(chosen.ids[1],first)
  excludePilot(chosen,first)
  assert(!chosen.ids.includes(first))
  assert.equal(new Set(chosen.ids).size,5)
})

test('A designated walker follows their own speed and fan density increases on climbs',()=>{
  const settings={guest:{id:21,role:'walk',anchor:ride.s+6,clock:ride.time},
    profiles:{21:{walkStyle:'run',walkSpeed:2.88}}}
  const actors=layout(straight,ride,0,2,ride.time+1,pilot,null,settings)
  const guest=actors.find(o=>o.actor===21)
  assert(guest.chosen&&guest.person.walk)
  near(guest.p,ride.s+6+2.88)
  near(guest.travel,2.88)
  const climb={...straight,sample:s=>({...straight.sample(s),grade:7.1})}
  const fans=route=>layout(route,ride,0,3,ride.time,pilot).filter(o=>o.type==='fan')
  assert(fans(climb).length>fans(straight).length)
  for(const a of actors){
    assert.notEqual(a.actor,pilot.id)
    assert.equal(Math.abs(a.lane)>3.48,['walk','fan'].includes(a.type))
    for(const b of actors)if(a!==b)assert(clearance(a.hull,b.hull)>=.025)
  }
})

test('Capsules catch intersecting axes and distinguish bridges from the street below',()=>{
  const a=footprint({x:0,y:0,z:0,r:{dx:1,dn:0},type:'low'})
  const b=footprint({x:0,y:0,z:0,r:{dx:0,dn:1},type:'road'})
  assert(clearance(a,b)<0)
  assert.equal(clearance(a,{...b,y:4}),Infinity)
  assert(clearance(a,{...b,z:3.7})>0)
})

test('Frustum and quality culling skip invisible instances without touching the roster',()=>{
  const root=new Group(),traffic=new Traffic(root)
  const camera=new PerspectiveCamera(66,1.8,.041,240)
  const update=()=>traffic.update(straight,ride,0,2,ride.time,pilot,cast(),{camera,quality:0})
  camera.position.set(0,2.4,-ride.s+4)
  camera.lookAt(0,2,-ride.s-10)
  assert.equal(update().length,5)
  assert.equal(traffic.visible.length,5)
  const wheels=traffic.batch.draw.get('wheel')
  assert(wheels.isInstancedMesh)
  assert.equal(wheels.count,6)
  camera.lookAt(0,2,-ride.s+20)
  assert.equal(update().length,5)
  assert.equal(traffic.visible.length,0)
  assert.equal(wheels.count,0)
  assert.equal(wheels.visible,false)
  traffic.dispose()
  assert.equal(root.children.length,0)
})
test('Independent sidewalk heights follow gravel shoulders without altering bike or rider height',()=>{
  const path={...straight,sample:s=>({...straight.sample(s),walkHeight:{left:.032,right:.106}})}
  const users=layout(path,ride,0,2,ride.time,pilot,cast())
  assert.equal(users.length,5)
  for(const o of users){
    near(o.y-o.lane*o.r.bank-o.r.y,o.type==='walk'?.106:o.type==='fan'?.032:0)
  }
})

test('The pass, rest area, river, bridge and tunnel have distinct residents and preserve manual guests',()=>{
  const track=(group,spans=[])=>({...straight,spans,
    info:{group,n:1,length:4000,peak:2417},y:s=>900-(2417-s)**2*.0002})
  const road={read:()=>({type:'local',left:'forest',right:'rock',walk:0})}
  const promenade={read:()=>({type:'cycleway',left:'river',right:'park',walk:3})}
  const users=(route,s,roadside=road,party=null)=>layout(route,{s},0,3,39.2,pilot,party,{roadside})
  const pass=track('misi')
  const quiet=users(pass,639),summit=users(pass,2417),finish=users(pass,3901)
  assert(quiet.some(o=>o.type==='road'))
  assert(!quiet.some(o=>o.type==='fan'||o.type==='walk'))
  assert(summit.filter(o=>o.type==='fan').length>4)
  assert(finish.filter(o=>o.type==='fan').length>4)
  assert.notDeepEqual(summit.filter(o=>o.type==='fan').map(o=>o.p-2417),
    finish.filter(o=>o.type==='fan').map(o=>o.p-3901))
  const river=users(track('river'),639,promenade)
  assert(river.filter(o=>o.type==='walk').length>5)
  assert(river.filter(o=>o.type==='city').length>2)
  const deck=['bridge',400,934]
  const bridge=users(track('yeongsan',[deck]),639)
  assert(bridge.every(o=>o.type!=='walk'&&o.type!=='fan'&&o.type!=='city'))
  assert(users(track('river',[deck]),639,promenade).some(o=>o.type==='walk'))
  const tunnel=track('river',[['tunnel',400,934]])
  const selected=users(tunnel,639,promenade,placeCast(cast(false),639,39.2))
  assert.deepEqual(selected.filter(o=>o.chosen).map(o=>o.type),castRoles)
  assert(selected.filter(o=>!o.chosen).every(o=>o.type==='road'))
})

test('World-space groups preserve seed, travel and velocity when approached from a bookmark',()=>{
  const path={...straight,info:{group:'river'}}
  const opts={seed:927}
  const scene=(start,time)=>layout(path,ride,start,3,time,pilot,null,opts)
  const prior=scene(0,ride.time),dt=1/120
  const next=scene(ride.s-8,ride.time+dt)
  assert.deepEqual(prior,scene(ride.s,ride.time))
  let moving=0
  for(const old of prior){
    const now=next.find(o=>o.uid===old.uid)
    if(!now)continue
    assert.equal(old.actor,now.actor)
    assert.equal(old.seed,now.seed)
    if(old.type==='fan')near(now.p,old.p)
    else{
      near(Math.abs(now.p-old.p),now.travel-old.travel)
      if(now.v===old.v)near(now.p-old.p,old.v*dt)
      moving++
    }
  }
  assert(moving>=6)
})

test('Club-specific geometry is role independent and never accumulates in saved profiles',()=>{
  const features=new Set()
  for(const {id} of members){
    const base=persona('road',id),face=portraitFit(base)
    features.add([face.jaw,face.nose].join('/'))
    for(const role of castRoles){
      const street=persona(role,id,{helmet:'none',clothes:'casual',posture:'race'})
      assert.deepEqual(portraitFit(street),face)
    }
    for(const value of [-100,-33,0,45,100]){
      const a=persona('road',id,{nose:value,jaw:value})
      assert.deepEqual(portraitFit(persona('road',id,{...a.options})),portraitFit(a))
      for(const k of ['nose','jaw']){
        assert.equal(a.fit[k],value)
        if(!value)assert.equal(portraitFit(a)[k],face[k])
        if(Math.abs(value)===100)assert.equal(portraitFit(a)[k],value)
      }
    }
  }
  assert.equal(features.size,24)
  assert.equal(portraitFit(persona('road',-1)),persona('road',-1).fit)
})
