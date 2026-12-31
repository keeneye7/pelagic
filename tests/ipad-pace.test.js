import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Pacing,displayLine,displayModes,endurance} from '../apple/Web/pacing.js'
import {readRider,riderKey} from '../src/fit.js'
import {catalog} from '../src/wardrobe.js'

function run(p,seconds,fps){
  let changes=0
  for(let i=0;i<seconds*fps;i++)if(p.sample(1/fps))changes++
  return changes
}

test('Native pacing ignores pause and a single missed refresh, then reacts to sustained pressure',()=>{
  const p=new Pacing(),start=p.scale
  for(const n of [Infinity,-.01,0,NaN,.44])assert.equal(p.sample(n),false)
  run(p,1,60)
  p.sample(1/30)
  run(p,2,60)
  assert.equal(p.scale,start)
  assert.equal(run(p,4,42),1)
  assert.ok(p.scale<start)
  assert.equal(run(p,8,60),0)
  assert.ok(run(p,5,60)>0)
  assert.equal(p.scale,start)
  const delay=p.delay
  run(p,3,36)
  assert.ok(p.delay>delay)
  assert.equal(p.profile(true).resolve,1)
  assert.equal(p.profile(false).resolve,0)
  assert.equal(p.profile(false),p.profile(false))
})

test('Thermal ceiling stays in effect even on perfect frame intervals, with delayed recovery',()=>{
  const p=new Pacing(),normal=p.scale
  run(p,64,60)
  assert.ok(p.scale>normal)
  assert.equal(p.pressure(1),true)
  const reduced=p.scale
  assert.ok(reduced<normal)
  assert.equal(run(p,100,60),0)
  assert.equal(p.scale,reduced)
  p.pressure(2)
  assert.equal(run(p,60,30),0)
  p.pressure(0)
  assert.equal(run(p,29,60),0)
  assert.ok(run(p,4,60)>0)
  assert.equal(p.scale,normal)
})

test('Endurance uses a stable input and exposes interpolation only with a native driver',()=>{
  assert.deepEqual(displayModes(true,false),['끄기','화질','균형','성능'])
  assert.deepEqual(displayModes(false,true),['Off','Quality','Balanced','Performance','Endurance'])
  assert.equal(displayModes(true,true)[4],'장거리')
  const p=new Pacing()
  const normal=p.profile(false,true)
  assert.equal(normal.scale,endurance)
  assert.equal(p.profile(true,true).resolve,1)
  run(p,55,60)
  assert.equal(p.profile(false,true),normal)
  assert.notEqual(p.profile(false),normal)
  p.pressure(1)
  const reduced=p.profile(false,true)
  assert.equal(reduced.scale,endurance)
  assert.ok(reduced.shade<normal.shade)
  p.pressure(0)
  assert.equal(p.profile(false,true),normal)
})

test('An initial Yuna fit leaves a saved rider and the original web fallback intact',()=>{
  const store=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const initial=catalog().find(c=>c.name==='Yuna').fit
  try{
    Object.defineProperty(globalThis,'localStorage',{configurable:true,writable:true,
      value:{getItem:key=>{assert.equal(key,riderKey);return null}}})
    assert.equal(readRider().model,'male')
    assert.equal(readRider(initial).hair,'wave')
    assert.equal(readRider(initial).outfit,'contour')
    globalThis.localStorage={getItem:()=>'{"model":"male","height":193,"paint":"reef"}'}
    const rider=readRider(initial)
    assert.equal(rider.height,193)
    assert.equal(rider.paint,'reef')
    assert.equal(rider.model,'male')
  }finally{
    if(store===undefined)delete globalThis.localStorage
    else Object.defineProperty(globalThis,'localStorage',store)
  }
})

test('Pause and finish report real frame timing only when enough drawables were presented',()=>{
  assert.equal(displayLine({heat:1,fps:45,first:59.8,recent:30},true),'평균 45.0 fps · 최고 발열 단계 주의\n첫 1분 59.8 → 최근 1분 30.0 fps')
  assert.equal(displayLine(null,false),'')
  assert.equal(displayLine({heat:1,fps:59.85,rendered:29.92},true),'표시 59.9 · 렌더링 29.9 fps · 최고 발열 단계 주의')
  assert.equal(displayLine({heat:0,fps:60,rendered:30},false),'Display 60.0 · Rendered 30.0 fps · Peak thermal state Nominal')
  assert.equal(displayLine({heat:3,fps:30,rendered:Infinity},true),'평균 30.0 fps · 최고 발열 단계 위험')
  assert.equal(displayLine({heat:1,fps:0},true),'최고 발열 단계 주의')
  assert.equal(displayLine({heat:0,fps:59.562},false),'Average 59.6 fps · Peak thermal state Nominal')
  assert.equal(displayLine({heat:3,fps:30},true),'평균 30.0 fps · 최고 발열 단계 위험')
  assert.equal(displayLine({heat:'0',fps:60},true),'')
  assert.equal(displayLine({heat:2,fps:'<script>'},false),'Peak thermal state Serious')
})

test('only the finished ride adds measured long intervals without shifting Resume',()=>{
  const report={heat:1,fps:58.6,over50:4,longestMS:112}
  assert.match(displayLine(report,true,true),/50ms 초과 4회 · 최장 112ms/)
  assert.match(displayLine(report,false,true),/Over 50 ms × 4 · Longest 112 ms/)
  assert.doesNotMatch(displayLine(report,true),/최장/)
  assert.doesNotMatch(displayLine({...report,fps:0},false,true),/Longest/)
  assert.doesNotMatch(displayLine({...report,over50:'<b>'},false,true),/Longest|<b>/)
})
