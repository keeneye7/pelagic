// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {positionCamera} from '../src/korea/camera.js'
import {prepare} from '../tools/korea/people/export.mjs'
import {KoreaRoute,seoulFile} from '../src/korea/course.js'
import {getApproach} from '../src/korea/approach.js'
import {Roadside} from '../src/korea/places/roadside.js'
import {shadeAt} from '../src/korea/places/crossings.js'
import {Actor,Traffic} from '../src/korea/people/actor.js'
import {solve,rig,TAU} from '../src/korea/people/motion.js'
import {clearance,footprint,layout,ridingPosition} from '../src/korea/people/layout.js'

const near=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<=eps,a+' != '+b)
const read=async key=>JSON.parse(await readFile(new URL('../public/korea/db/'+key+'.json',import.meta.url),'utf8'))
const pilot={id:-1,role:'road'}
const trips=[]
for(const id of ['kr-river-01','kr-cross-03']){
  const doc=await read('stages/'+id),group=doc.info.group
  const route=new KoreaRoute(doc,await read('groups/'+group),await read('seoul/'+seoulFile(group,id)))
  const roadside=new Roadside({route,region:group,climb:false,spans:route.spans,pack:await read('terrain/'+id)})
  route.walkAt=roadside.walkAt
  const {station,start}=getApproach(id,'seongsu')
  function sample(d,t=0,level=2,settings={},cast=null,who=pilot){
    return layout(route,{s:station+d,lane:.647},start,level,t,who,cast,{seed:7,roadside,...settings})
  }
  trips.push({station,start,route,roadside,sample})
}

test('Both Seongsu approaches share a sparse, passing commuter and a pair of walkers',()=>{
  for(const {sample,station} of trips){
    const first=sample(-58)
    assert.deepEqual(first.map(o=>o.type).sort(),['city','walk','walk'])
    const walkers=first.filter(o=>o.type==='walk').sort((a,b)=>a.p-b.p)
    assert(walkers[0].v<0&&walkers[0].angle===Math.PI)
    assert(walkers[1].v>0&&walkers[1].angle===0)
    assert(sample(-58,0,1).length<first.length)
    assert(sample(-58,0,3).length>first.length)
    const bike=first.find(o=>o.type==='city')
    assert.equal(bike.person.gear.helmet,'urban')
    assert.equal(bike.person.gear.accessory,'sling')
    assert.equal(bike.person.gear.clothes,'windbreaker')
    assert.equal(bike.person.fit.inseam,'midCut')
    assert.equal(bike.person.motion.posture,'relaxed')
    assert(bike.lane>1.5&&bike.lane<2.7)
    for(const d of [-58,-24,-4,0,19,39,55]){
      const t=(d+58)/6.5
      const o=sample(d,t).find(x=>x.uid===bike.uid)
      assert.equal(o.actor,bike.actor)
      near(o.p-station,-16+o.travel)
      if(d<=-32)near(o.travel,3.85*t)
      else assert(o.travel<3.85*t)
      assert.equal(o.presence,1)
      assert.equal(sample(d-5,t).find(x=>x.uid===o.uid).p,o.p)
    }
    const [edited]=sample(-58,0,2,{profiles:{[bike.actor]:{clothes:'casual',helmet:'vent'}}})
    assert.equal(edited.person.gear.clothes,'casual')
    assert.equal(edited.person.gear.helmet,'vent')
    assert(!sample(-58,0,2,{},null,{id:bike.actor,role:'city'}).some(o=>o.actor===bike.actor))
    const exit=sample(63,121/6.5)
    assert(!exit.some(o=>o.p>station+63&&o.p<station+103))
  }
  const projection=({station,sample})=>sample(-58).map(o=>[o.actor,o.type,o.lane,Math.round((o.p-station)*100)])
  assert.deepEqual(projection(trips[0]),projection(trips[1]))
})

test('City bikes brake at the crossing and recover on both routes with a continuous drive',()=>{
  for(const {sample,station} of trips){
    const uid='river:1:0',find=t=>sample(14,t).find(o=>o.uid===uid)
    const lead=find(72/6.5)
    assert(lead.p-station>17&&lead.p-station<20)
    assert(lead.v>2.4&&lead.v<2.5)
    let before
    for(let i=0;i<=176;i++){
      const t=i*.1,o=find(t),step=.0001
      assert(o.v>2.4&&o.v<=3.85&&o.cruise===3.85)
      if(t<4||t>14)near(o.v,3.85)
      if(t>0)near((find(t+step).p-find(t-step).p)/(2*step),o.v,1e-6)
      const a=o.person,g=rig(a),p=solve(a,{time:o.elapsed,travel:o.travel,speed:o.v,seed:o.seed,crowd:true,cruise:o.cruise})
      near(p.rpm,a.motion.cadence*o.v/3.85)
      near(p.frontAngle,-o.travel/g.front.y)
      near(p.rearAngle,-o.travel/g.rear.y)
      if(before){
        const ds=o.p-before.x
        assert(ds>0&&ds<.386)
        near(ds,o.travel-before.d)
        near(p.phase-before.phase,TAU*a.motion.cadence*ds/(60*3.85))
      }
      before={x:o.p,d:o.travel,phase:p.phase}
    }
    near(find(17.6).travel,3.85*17.6-10.0375)
    // Another rider arrives from upstream much later. Its odometer
    // begins at its own station, even if the first rider has left.
    for(const t of [23,31,33.85,41,46]){
      const s=3.85*t-118
      const o=sample(s,t).find(o=>o.uid==='river:1:-1')
      assert(o)
      const next=sample(s,t+.0001).find(x=>x.uid===o.uid)
      near(next.travel-o.travel,next.p-o.p)
      assert(o.travel<=3.85*t+.0001&&o.travel>=3.85*t-10.038)
    }
  }
})

test('Crossbody fits the dressed torso at rig creation, independent of the first pose',async()=>{
  await prepare()
  const parent=new Group(),actor=new Actor(parent)
  const bag=()=>actor.root.getObjectByName('Sling')
  try{
    for(const [id,role] of [[-1,'road'],[1,'city'],[12,'city'],[17,'walk'],[22,'fan'],[5,'low']]){
      const options={clothes:'jacket',accessory:'sling',height:id===1?193:156,compact:true}
      actor.set(role,id,options)
      const mesh=bag(),{geometry:g}=mesh
      assert.equal(mesh.parent.name,'Spine')
      const {position,normal}=g.attributes
      for(const a of [position,normal])assert(a.array.every(Number.isFinite))
      g.computeBoundingBox()
      assert(g.boundingBox.min.z<-.055&&g.boundingBox.max.z>.06)
      assert(g.boundingBox.max.y>.45&&g.boundingBox.max.y<.59)
      const copy=position.array.slice()
      actor.set(role,id,{...options,accessory:'none'})
      assert(!bag())
      actor.set(role,id,options)
      assert.deepEqual(bag().geometry.attributes.position.array,copy)
    }
  }finally{actor.dispose()}
})

test('No one steps into the fenced shoulder or floats over the river path, including the ramps',()=>{
  for(const {sample,station,route} of trips){
    for(const d of [-222,-197,-186,-160,-83,-27,11,82,225,309,342,365,371]){
      const s=station+d,r=route.sample(s)
      for(const level of [1,2,3]){
        const cast={entrance:s,clock:3617,ids:[2,7,11,5,18]}
        const all=sample(d,3617,level,{},cast)
        assert.deepEqual(all.filter(o=>o.front).map(o=>o.actor),cast.ids)
        const occupied=[footprint({...ridingPosition(r,.647),r,type:'road'})]
        for(const o of all){
          for(const q of occupied)assert(clearance(o.hull,q)>=.025-1e-7)
          occupied.push(o.hull)
          const offset=o.p-station,foot=o.type==='walk'||o.type==='fan'
          if(foot&&offset>=-186&&offset<=365){
            assert(Math.abs(o.lane+4.54)<=.270001)
            if(o.type==='fan')near(o.angle,-Math.PI/2)
          }
          const curb=foot?route.walkAt(o.p)[o.lane<0?'left':'right']:0
          near(o.y,o.r.y+o.r.bank*o.lane+curb)
          if(offset>=-151&&offset<=324)near(curb,0)
        }
      }
    }
  }
})

test('Five hand-picked guests take priority, keep a stationary fan and avoid a bollard',()=>{
  for(const {sample,station} of trips){
    const cast={ids:[1,8,19,4,15],entrance:station,clock:0,only:true}
    assert.deepEqual(sample(0,0,0,{},cast),[])
    const first=sample(0,0,2,{},cast),fan=first[4]
    assert.deepEqual(first.map(o=>o.actor),cast.ids)
    assert(fan.p<first[3].p)
    for(const t of [0,.5,1,1.5,2,2.5,3]){
      const list=sample(0,t,2,{},cast)
      assert.deepEqual(list.map(o=>o.actor),cast.ids)
      near(list[4].p,fan.p)
    }
    const {x,y,z}=fan
    const moved=sample(0,0,2,{obstacles:[{x,y,z,radius:.47}]},cast)
    assert.deepEqual(moved.map(o=>o.actor),cast.ids)
    assert.notEqual(moved[4].p,fan.p)
    for(const role of ['walk','fan']){
      const options={guest:{role,id:1,anchor:station+8,clock:0}}
      const people=sample(0,0,3,options)
      assert.equal(people.filter(o=>o.actor===1).length,1)
      assert(people[0].chosen&&people[0].lane<0)
    }
  }
})

test('A walker arriving from the right path follows a continuous turn clear of both cycling lanes',()=>{
  const {sample,station}=trips[0]
  const settings={guest:{role:'walk',id:21,anchor:station-204},profiles:{21:{walkSpeed:1.2}}}
  let previous
  for(let t=0;t<=13;t+=.25){
    const [o]=sample(-194,t,2,settings)
    assert.equal(o.actor,21)
    assert(o.p<station-193&&o.lane>4)
    near(o.travel,t*1.2)
    if(previous)assert(Math.hypot(o.p-previous.p,o.lane-previous.lane)<=.300001)
    if(o.angle<0&&o.angle>-Math.PI){
      const tangent=o.r.dx*o.hull.dx-o.r.dn*o.hull.dz
      near(tangent,.4*Math.cos(o.angle),1e-5)
    }
    previous=o
  }
  near(previous.angle,-Math.PI)
})

test('The ramp fades moving people by distance and leaves other Han River districts untouched',()=>{
  for(const {sample,station,start,route,roadside} of trips){
    const middle=sample(368,1.2).find(o=>o.type==='walk'&&o.presence>0&&o.presence<1)
    assert(middle)
    const walker=t=>sample(368,t).find(o=>o.uid===middle.uid)
    assert.equal(walker(.95).presence,1)
    assert(walker(1.16).presence>middle.presence&&walker(1.23).presence<middle.presence)
    assert.equal(walker(1.45),undefined)
    for(const d of [-501,557]){
      const ordinary=Object.create(route,{mode:{value:'other'}})
      const control=layout(ordinary,{s:station+d,lane:.647},start,2,2024.4,pilot,null,{seed:7,roadside})
      assert.deepEqual(sample(d,2024.4),control)
    }
  }
})

test('Projected shadow uses each commuter station while wheel and shoe contacts stay on the deck',()=>{
  const {route,roadside,station,start}=trips[0]
  const traffic=new Traffic(new Group())
  const spans=[{start:station-15,finish:station+19}]
  const sun=new Vector3(.36,1,.41).normalize()
  const state={s:station,lane:.647}
  const draw=(t,shadeAtStation)=>{
    traffic.update(route,state,start,2,t,pilot,null,{roadside,quality:0,sun,shadeAtStation})
    return traffic.batch.draw.get('shadow').count
  }
  try{
    let mixed=0,under=0
    for(let t=0;t<=16;t+=.5){
      const bright=draw(t,()=>0)
      const shaded=draw(t,()=>1)
      const partial=draw(t,p=>shadeAt(spans,p))
      assert(shaded>0&&bright>=partial&&partial>=shaded)
      if(bright>partial&&partial>shaded)mixed++
      if(bright>partial&&partial===shaded)under++
      const expected=traffic.visible.filter(o=>shadeAt(spans,o.p)<.994).length
      assert.equal(partial-shaded,expected)
      assert.equal(draw(t,undefined),bright)
    }
    assert(mixed>0&&under>0)
  }finally{traffic.dispose()}
})

test('Side camera resolves the walker across the cycle lane, retaining a single detailed portrait',async()=>{
  await prepare()
  for(const {route,station:s,start,roadside} of trips){
    const traffic=new Traffic(new Group())
    const camera=new PerspectiveCamera(42,16/9,.075,4300)
    const ride={route,s,r:route.sample(s,true),lane:.647,speed:6.5,lean:0,korea:{pilot,view:1}}
    positionCamera(camera,ride,{reduced:true})
    const run=(fov,t=58/6.5,quality=2)=>{
      camera.fov=fov;camera.updateProjectionMatrix()
      traffic.update(route,ride,start,2,t,pilot,null,{portraits:true,camera,side:true,seed:7,quality,roadside})
    }
    try{
      run(67)
      const walker=traffic.visible.find(o=>o.type==='walk')
      assert.ok(walker.distance>7.3&&walker.distance<9.2)
      assert.ok(!traffic.near.some(s=>s.rig.portrait))
      run(42)
      const active=traffic.near.filter(s=>s.rig.portrait)
      assert.equal(active.length,1)
      assert.equal(active[0].uid,walker.uid)
      const head=active[0].rig.rig.head
      run(67,9)
      assert.equal(active[0].rig.rig.head,head)
      run(42,9.02,0)
      assert.equal(traffic.near.length,0)
    }finally{traffic.dispose()}
  }
})
