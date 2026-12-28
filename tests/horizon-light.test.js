import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Vector3,Matrix4} from 'three'
import {LightHistory} from '../src/relight.js'
import {flightLight} from '../src/weather.js'
import {Descent,point} from '../src/descent.js'
import {Ride} from '../src/ride.js'
import {Route} from '../src/route.js'

const bytes=f=>readFileSync(new URL('../'+f,import.meta.url))
test('Shipped radiance coefficients match the 18-frame evaluation and 30 mapped course frames',()=>{
  const hash=createHash('sha256').update(bytes('src/relightWeights.js')).digest('hex')
  for(const kind of ['validation','test','atlas']){
    const report=JSON.parse(bytes('docs/relight-'+kind+'.json'))
    assert.equal(report.shader_sha256,hash)
    const score=report.holdout??report.test
    assert.ok(score.rows>=100000)
    assert.ok(score.network.ao_rmse<.90*score.sparse.ao_rmse)
    assert.ok(score.network.bounce_rmse<.90*score.sparse.bounce_rmse)
    assert.ok(score.network.flat_ao<.001)
    if(kind==='atlas')assert.equal(Object.keys(report.frames).length,30)
    if(kind==='test')assert.equal(Object.keys(report.frames).length,18)
  }
})

test('Indirect history survives a moving origin, but not first frame, cut or resize',()=>{
  const cam=new PerspectiveCamera(70,1.8,.085,16500)
  const u={},h=new LightHistory(u,()=>null,'',true)
  h.resize(640,360,2)
  const origin=-72000000
  cam.position.set(2,1,-71.9)
  cam.updateMatrixWorld()
  h.advance(cam,origin,true)
  assert.equal(u.reuse.value,0)
  const expected=new Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  cam.position.set(2.05,.94,-.16)
  cam.rotation.set(.013,.22,.17)
  cam.updateMatrixWorld()
  h.advance(cam,origin-72,true)
  assert.ok(u.reuse.value>.5)
  const ray=new Vector3(.13,.08,-8)
  const before=ray.clone().applyMatrix4(cam.matrixWorld)
  before.z-=72
  assert.ok(ray.applyMatrix4(u.toPrevious.value).distanceTo(before.applyMatrix4(expected))<1e-7)
  h.advance(cam,origin-72,false)
  assert.equal(u.reuse.value,0)
  h.resize(728,458,3)
  h.advance(cam,origin-72,true)
  assert.equal(u.reuse.value,0)
  h.resize(480,270,1)
  assert.equal(h.enabled,false)
  assert.equal(h.buffers[0].width,1)
  const fallback=new LightHistory({},()=>null,'',false)
  fallback.resize(800,450,3)
  assert.equal(fallback.enabled,false)
})

test('Solar motion is independent of the hundred metre wing animation on repeated laps',()=>{
  const route=new Route()
  for(const s of [16760,24570,42000+16760]){
    let rate=0
    for(let i=-686;i<690;i++)rate=Math.max(rate,Math.abs(flightLight(route.sample(s+i+1))-flightLight(route.sample(s+i))))
    assert.ok(rate<.00125)
  }
  assert.equal(flightLight(new Route('sky').sample(0)),1)
  assert.equal(flightLight(new Route('surf').sample(17400)),0)
})

test('Wheel travel and the rig agree through the tight switchback at station 3959',()=>{
  const data=new Float32Array(Uint8Array.from(bytes('public/bernard/road.bin')).buffer)
  for(const snow of [false,true]){
    const r=new Ride({route:new Descent(data,snow),start:3894})
    r.speed=14;r.launched=true
    let p=point(r.r,r.lane),metres=0,display=0
    for(let j=1;j<=120*19;j++){
      r.step(1/120,{watts:160})
      const q=point(r.r,r.lane)
      metres+=Math.hypot(...q.map((v,i)=>v-p[i]))
      p=q
      if(j%60===0){
        assert.ok(Math.abs(metres/(r.distance-display)-1)<.005)
        display=r.distance;metres=0
      }
    }
    assert.ok(r.s>3980)
  }
})
