import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Group,Quaternion,Matrix4} from 'three'
import {surfaces} from '../src/riderData.js'
import {riderCentre} from '../src/korea/people/attention.js'
import {Actor,persona,rig,solve,footprint} from '../src/korea/people/index.js'
import {prepare} from '../tools/korea/people/export.mjs'

const v=(...a)=>new Vector3(...a)
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`)
const look=p=>v(0,0,-1).applyQuaternion(p.look)
const input={time:12.26,crowd:true,seed:.91}

test('A level, repeatable focus follows the pilot, lane and grade, including a reclining rider',()=>{
  const heights=[]
  for(const role of ['road','city','low']){
    const a=persona(role,-1),g=rig(a)
    const r={x:0,y:0,z:0,dx:0,dn:1}
    const point=riderCentre(v(),r,0,g,a)
    heights.push(point.y)
    const lane=riderCentre(v(),r,1.2,g,a)
    eq(lane.x,1.2);eq(lane.z,point.z)
    const hill=riderCentre(v(),{...r,x:8,y:13,z:-4,pitch:.09,bank:.03,yaw:.63},0,g,a)
    eq(hill.distanceTo(v(8,13,-4)),point.length())
    assert.ok(point.y>.66&&point.y<1.85)
  }
  assert.ok(heights[1]>heights[0]&&heights[0]>heights[2]+.1)
})

test('Head, gaze and camera follow the crossing, fade at the next road and rewind exactly',()=>{
  const a=persona('fan',7,{cheer:'video',behavior:'social'})
  const sample=(x,y=1,z=-5)=>solve(a,{...input,rider:v(x,y,z)})
  const left=sample(-7),right=sample(7)
  assert.ok(look(left).x<-.5&&look(right).x>.5)
  assert.ok(left.attention.irisX<0&&right.attention.irisX>0)
  assert.ok(left.attention.pan>.35&&right.attention.pan<-.35)
  assert.ok(sample(0,.9).attention.tilt<0&&sample(0,2).attention.tilt>0)
  for(const far of [sample(25),sample(3,7),sample(0,1,7),sample(0,1,0)]){
    assert.deepEqual(far,solve(a,input))
  }
  let prior=sample(-25)
  for(let i=1;i<=500;i++){
    const p=sample(-25+i/10)
    assert.ok(p.look.angleTo(prior.look)<.03)
    assert.ok(Math.abs((p.attention?.pan??0)-(prior.attention?.pan??0))<.021)
    prior=p
  }
  assert.deepEqual(sample(-7),left)
})

test('All 24 members keep foot contact, forearms, phone spacing and wheel phase during interaction',()=>{
  for(let id=0;id<24;id++)for(const height of [150,205])for(const role of ['fan','walk','road','city','low']){
    const a=persona(role,id,{height,cheer:id%2?'photo':'video',walkStyle:'tour',behavior:'social'})
    const rest=solve(a,input)
    for(const side of [-1,1]){
      const p=solve(a,{...input,rider:v(3.9*side,.96,-4.1)})
      assert.ok(p.attention?.strength>0)
      eq(rest.legs[0].hand.distanceTo(rest.legs[1].hand),p.legs[0].hand.distanceTo(p.legs[1].hand))
      for(const [k,limb] of p.legs.entries()){
        const other=rest.legs[k]
        for(const name of ['ankle','socket','knee','pin'])assert.deepEqual(limb[name],other[name])
        if(!a.fan)assert.deepEqual(limb.hand,other.hand)
        eq(other.shoulder.distanceTo(other.elbow),limb.shoulder.distanceTo(limb.elbow))
        eq(other.hand.distanceTo(other.elbow),limb.hand.distanceTo(limb.elbow))
      }
      eq(rest.frontAngle,p.frontAngle);eq(rest.rearAngle,p.rearAngle)
      eq(p.look.length(),1)
    }
  }
})

test('Different commuters choose whether to glance and never look back through their shoulders',()=>{
  const a=persona('walk',0,{walkStyle:'commute',behavior:'calm'})
  const rider=v(2.4,1.2,-4.4)
  assert.equal(solve(a,{...input,rider,seed:.09}).attention,undefined)
  const p=solve(a,{...input,rider,seed:.953})
  assert.ok(p.attention.strength>0&&p.attention.strength<.5)
  assert.equal(solve(a,{...input,rider:v(0,.5,2.6)}).attention,undefined)
  for(const cheer of ['wave','flag','clap','both']){
    const fan=persona('fan',12,{cheer})
    const mid=solve(fan,{...input,rider})
    eq(mid.attention.pan,0)
    assert.deepEqual(mid.legs,solve(fan,input).legs)
  }
})

test('The animated handset remains between both hands and street gaze is independent of the lens',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  try{
    for(const [height,id,cheer] of [[150,1,'photo'],[205,6,'video']]){
      actor.set('fan',id,{height,cheer})
      for(const x of [-8,-3,0,4,8]){
        const p=actor.update({...input,rider:v(x,1.22,-5)})
        const phone=actor.model.getObjectByName('Signal')
        const mid=p.legs[0].hand.clone().lerp(p.legs[1].hand,.5)
        eq(phone.position.distanceTo(mid),Math.hypot(.062,.034))
        eq(actor.rig.facial.gaze.z,1)
        eq(actor.rig.facial.gaze.x,p.attention.irisX)
        assert.ok(Math.abs(phone.rotation.y-p.attention.pan)<.019)
        phone.updateMatrix()
        const inv=phone.matrix.clone().invert(),mesh=actor.rig.suit.mesh,point=v()
        const contacts=[[0,0],[0,0]],minimum=[1,1]
        for(const i of fingerSurface()){
          mesh.getVertexPosition(i,point).applyMatrix4(inv)
          const u=Math.abs(point.x)-.073,w=Math.abs(point.y)-.039,d=Math.abs(point.z)-.0095
          const side=Number(mesh.geometry.attributes.position.getX(i)>0)
          minimum[side]=Math.min(minimum[side],Math.max(u,w,d))
          if(u<0&&w<0)contacts[side][Number(point.z>0)]++
        }
        for(const gap of minimum)assert.ok(gap>=-.0005&&gap<.0025,'phone case gap '+gap)
        for(const [back,front] of contacts)assert.ok(back>240&&front>25)
      }
      actor.update({time:input.time})
      eq(actor.rig.facial.gaze.z,0)
    }
  }finally{actor.dispose()}
})

function fingerSurface(){
  return new Set(surfaces['kit.tri'].subarray(surfaces['ride.count'][0]))
}

test('Both palms come together on the beats without crossing the clap plane',async()=>{
  await prepare()
  const actor=new Actor(new Group()),point=v(),hands=fingerSurface()
  try{
    for(const [id,height] of [[1,205],[6,150]]){
      actor.set('fan',id,{cheer:'clap',height,behavior:'spirited'})
      const mesh=actor.rig.suit.mesh
      for(let i=0;i<=24;i++){
        const p=actor.update({phase:Math.PI*(i/12-.25)})
        const gap=[1,1]
        for(const index of hands){
          mesh.getVertexPosition(index,point)
          const side=Number(mesh.geometry.attributes.position.getX(index)>0)
          gap[side]=Math.min(gap[side],(point.x-p.hip.x)*(side*2-1))
        }
        assert.ok(gap.every(x=>x>=0))
        if(i%12===0)assert.ok(gap[0]+gap[1]<.001)
        if(i%12===6)assert.ok(gap[0]+gap[1]>.2)
      }
    }
  }finally{actor.dispose()}
})

test('A full gesture cycle keeps the shoulder and forearm frames continuous and the flag inside the kerb envelope',async()=>{
  await prepare()
  const actor=new Actor(new Group()),pos=v(),m=new Matrix4()
  try{
    for(const [id,height] of [[6,150],[1,205]])for(const cheer of ['wave','both','flag']){
      actor.set('fan',id,{height,cheer,behavior:'spirited',compact:true})
      const skeleton=actor.rig.suit.mesh.skeleton
      const flag=actor.model.getObjectByName('Signal')
      const hull=footprint({type:'fan',person:actor.person})
      let previous
      for(let frame=0;frame<=64;frame++){
        const pose=actor.update({phase:frame*Math.PI/32,crowd:true,rider:v(6,1.22,-5.8)})
        const rot=[5,6,7].map(i=>{
          const t=skeleton.bones[i].matrixWorld.clone().multiply(skeleton.boneInverses[i])
          return new Quaternion().setFromRotationMatrix(m.extractRotation(t)).normalize()
        })
        if(previous)rot.forEach((q,k)=>assert.ok(q.angleTo(previous[k])<.68,'arm twist'))
        assert.ok(rot[0].angleTo(rot[1])<1.62,'shoulder stretch')
        assert.ok(rot[1].angleTo(rot[2])<2.31,'elbow stretch')
        previous=rot
        if(!flag)continue
        flag.updateMatrix()
        const points=flag.geometry.attributes.position
        eq(flag.position.distanceTo(pose.legs[1].hand),Math.hypot(.013,.072,.063))
        for(let i=0;i<points.count;i++){
          pos.fromBufferAttribute(points,i).applyMatrix4(flag.matrix)
          const gap=hull.w-Math.hypot(pos.z,Math.max(0,Math.abs(pos.x)-Math.abs(hull.dz)))
          assert.ok(gap>=0,'flag clearance '+gap)
        }
      }
    }
  }finally{actor.dispose()}
})
