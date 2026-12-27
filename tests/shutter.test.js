import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {CameraFlow} from '../src/shutter.js'

const close=(got,want,tolerance=.00012)=>assert.ok(Math.abs(got-want)<tolerance,got+' != '+want)
test('Exposure is tied to the motion of the camera, across frame rates and quaternion sign changes',()=>{
  for(const fps of [24,30,60,90,120,144]){
    const c=new PerspectiveCamera(),f=new CameraFlow(),dt=1/fps
    c.rotation.y=Math.PI-.15
    f.sample(c,0,14,1)
    for(let i=1;i<=fps;i++){
      c.translateZ(-14*dt)
      c.rotation.set(0,Math.PI-.15+.625*dt*i,0)
      if(i===5)c.quaternion.set(...c.quaternion.toArray().map(v=>-v))
      assert.equal(f.sample(c,dt*i,14,1),true)
      close(f.travel.z,-14)
      close(f.travel.x,0)
      close(f.angle.y,.625)
    }
  }
})

test('Shifting the 72m ocean origin or a 3D trail patch does not cause a motion spike',()=>{
  const c=new PerspectiveCamera(),f=new CameraFlow()
  c.position.z=-71.9
  f.sample(c,7,18,0,0)
  c.position.z=-.2
  assert.equal(f.sample(c,7+1/60,18,0,-72),true)
  close(f.travel.z,-18)
  const origin=new Vector3(19,14,-90)
  c.position.set(-19,-14,17.5)
  assert.equal(f.sample(c,7+2/60,18,0,origin),true)
  close(f.travel.z,-18)
  close(f.angle.length(),0)
})

test('A cut, pause, jump to a new station or a stationary view cannot inherit angular blur',()=>{
  const c=new PerspectiveCamera(),f=new CameraFlow()
  f.sample(c,0,18,0)
  c.rotation.y+=.02
  assert.equal(f.sample(c,.02,18,0),true)
  c.rotation.y+=.016
  assert.equal(f.sample(c,.04,18,1),false)
  assert.equal(f.angle.length(),0)
  c.position.x=64
  assert.equal(f.sample(c,.06,18,1),false)
  assert.equal(f.travel.length(),0)
  assert.equal(f.sample(c,1.2,16,1),false)
  assert.equal(f.sample(c,1.21,0,1),false)
  assert.equal(f.sample(c,1.21,16,1),false)
  c.rotation.y+=1.1
  assert.equal(f.sample(c,1.23,16,1),false)
})
