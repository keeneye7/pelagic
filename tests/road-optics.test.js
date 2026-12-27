import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3,Object3D,PerspectiveCamera,HalfFloatType,UnsignedByteType} from 'three'
import {Descent} from '../src/descent.js'
import {ChestCamera,relativeAngle,gripCentre,dropWrist,hoodWrist} from '../src/roadPose.js'
import {Meter,exposureDelta} from '../src/photometry.js'

const file=new URL('../public/bernard/road.bin',import.meta.url)
const path=new Float32Array(Uint8Array.from(readFileSync(file)).buffer)
const route=new Descent(path)

test('The meter resets on a cut, a seek, a stall and the first frame',()=>{
  assert.equal(exposureDelta(undefined,2,true),0)
  assert.equal(exposureDelta(1,1.01,false),0)
  assert.equal(exposureDelta(1,1,true),0)
  assert.equal(exposureDelta(1,3,true),0)
  assert.equal(exposureDelta(1,.7,true),0)
  assert.ok(Math.abs(exposureDelta(1,1.01,true)-.01)<1e-12)
})

test('A full HDR pass alternates two EV textures. Low quality and 8 bit targets bypass it',()=>{
  for(const [type,quality] of [[HalfFloatType,3],[HalfFloatType,0],[UnsignedByteType,2]]){
    const U={},out=[]
    const ren={setRenderTarget(t){out.push(t)},render(){}}
    const meter=new Meter({U},()=>({}),type)
    meter.resize(1901,1057,quality)
    meter.run(ren,null,1,0)
    if(type===UnsignedByteType||!quality){
      assert.equal(out.length,0);assert.equal(U.meterOn.value,0);continue
    }
    assert.equal(U.elapsed.value,0)
    assert.deepEqual(out.map(t=>[t.width,t.height]),[[476,265],[119,67],[30,17],[1,1]])
    const saved=U.exposure.value
    meter.run(ren,null,1,.02)
    assert.equal(U.elapsed.value,.02)
    assert.equal(U.previous.value,saved)
    assert.notEqual(U.exposure.value,saved)
    meter.run(ren,null,2,.04)
    assert.equal(U.elapsed.value,0)
    meter.resize(901,601,1)
    meter.run(ren,null,2,.06)
    assert.equal(U.elapsed.value,0)
  }
})

test('The two mirrored pairs of wrist pivots stay independent',()=>{
  const right=gripCentre(true,1)
  assert.deepEqual(right.toArray(),hoodWrist)
  const left=gripCentre(false,-1)
  left.x*=-1
  assert.deepEqual(left.toArray(),dropWrist)
  assert.ok(left.y<right.y-.09)
  assert.equal(relativeAngle(0,0),0)
  assert.ok(Math.abs(relativeAngle(Math.PI-.03,.07-Math.PI)-.1)<1e-12)
})

function place(s,pose,cam,root,now,reduce=false){
  const r=route.sample(s)
  const speed=Math.min(24,.988*r.limit)
  const lean=-Math.atan(r.curvature*speed*speed/9.81)
  const ride={s,speed,lean,watts:219,reference:235,crank:8*now,rpm:83,
    r,route,steer:0,braking:speed<13}
  root.rotation.set(r.pitch,r.yaw,lean+r.bank,'YXZ')
  root.position.set(r.x,r.y,r.z)
  pose.position(cam,root,ride,now,reduce)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  return ride
}

test('The computer remains in the lower field over the whole measured pass including hairpins',()=>{
  const cam=new PerspectiveCamera(72,16/9),model=new ChestCamera(),root=new Object3D()
  const point=new Vector3()
  let time=0
  for(let i=0;i<route.length;i++){
    const {speed}=place(i,model,cam,root,time)
    point.set(0,1.053,-.607).applyQuaternion(root.quaternion).add(root.position).project(cam)
    assert.ok(Math.abs(point.x)<.62&&point.y>-.95&&point.y<-.038,'at '+i+' m '+point.toArray())
    assert.ok(Math.abs(cam.rotation.z)<.132)
    time+=1/speed
  }
})
test('A station jump is a cut. Reduced motion removes cadence shake and most roll',()=>{
  const a=new ChestCamera(),b=new ChestCamera()
  const eye=new PerspectiveCamera(),target=new PerspectiveCamera(),root=new Object3D()
  place(720,a,eye,root,2.05)
  place(3251,a,eye,root,2.07)
  place(3251,b,target,root,2.07)
  assert.ok(eye.position.distanceTo(target.position)<1e-9)
  assert.ok(eye.quaternion.angleTo(target.quaternion)<1e-7)
  const bend=route.bends.indexOf(Math.max(...route.bends))
  place(bend,b,target,root,4,true)
  place(bend,b,eye,root,8,true)
  assert.ok(eye.position.distanceTo(target.position)<1e-9)
  assert.ok(Math.abs(eye.rotation.z)<.031)
})

test('A dry turn carries more speed. Changing to snow selects the winter envelope at this same station',()=>{
  const check=new Descent(path)
  for(let i=0;i<check.length;i+=3){
    check.snow=false
    const dry=check.sample(i+.62)
    check.snow=true
    const snow=check.sample(i+.62)
    assert.equal(dry.grade,snow.grade)
    assert.equal(dry.yaw,snow.yaw)
    assert.ok(snow.limit<=dry.limit&&snow.limit>=6.75)
    // The speed envelope is propagated back with finite braking distance.
    assert.ok(check.limits[i]**2-check.limits[i+1]**2<5.901)
  }
  check.snow=false;const dry=check.sample(745).limit*3.6
  check.snow=true;const snow=check.sample(745).limit*3.6
  assert.ok(dry>35&&dry<38&&snow<30)
})
