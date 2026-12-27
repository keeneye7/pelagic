import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Pacing} from '../src/pacing.js'
import {Descent} from '../src/descent.js'
import {Ride} from '../src/ride.js'
import {LENGTH,chapters,chapterAt} from '../src/route.js'
import {plantingOffset} from '../src/verge.js'

const path=new URL('../public/bernard/road.bin',import.meta.url)
const route=new Descent(new Float32Array(Uint8Array.from(readFileSync(path)).buffer))

test('Pacing learns recurring effort, bounds surges and forgets context on a skip',()=>{
  const model=new Pacing()
  const r=route.sample(146)
  let first=0,last=0
  for(let i=0;i<71;i++){
    const predicted=model.forecast*165
    if(i<12)first+=Math.abs(predicted-240)
    if(i>=59)last+=Math.abs(predicted-240)
    model.observe(240,165,84,r,false)
  }
  assert.ok(last<first*.2)
  for(const w of [0,20,600,4000,0,551,110]){
    const x=model.observe(w,165,'',r,true)
    assert.ok(0<=x&&x<=2.2)
  }
  model.breakSequence()
  assert.equal(model.forecast,1)
  assert.equal(model.context,null)
  assert.notDeepEqual(model.weights,new Pacing().weights)
})

test('Lead bike keeps clearance through every hairpin at low, reference and surge power',()=>{
  for(const watts of [68,156,320]){
    const ride=new Ride({route})
    let min=Infinity,max=0,change=0,old=ride.guide.s-ride.s
    while(ride.time<1400&&ride.s<route.length-10){
      ride.step(1/30,{watts})
      const g=ride.guide,r=ride.r,front=route.sample(g.s,true,true)
      const distance=Math.hypot(front.x+front.dn*g.lane-r.x-r.dn*ride.lane,
        front.z+front.dx*g.lane-r.z-r.dx*ride.lane)
      min=Math.min(min,distance);max=Math.max(max,distance)
      const gap=g.s-ride.s
      change=Math.max(change,30*Math.abs(old-gap));old=gap
      assert.ok(ride.lane>.25&&ride.lane<r.width-.5)
      assert.ok(g.lane>.25&&g.lane<front.width-.5)
    }
    assert.ok(ride.s>=route.length-10)
    assert.ok(min>2.55,'minimum separation '+min)
    assert.ok(max<11&&max-min>2.5,'maximum separation '+max)
    assert.ok(change<3.2,'relative speed '+change)
  }
})

test('A zero-power start keeps the guide and both wheels still',()=>{
  for(const config of [{route,start:3959},{mode:'voyage'},{mode:'surf'}]){
    const ride=new Ride(config)
    const {s,lane,wheel}=ride.guide
    for(let i=0;i<10;i++)ride.step(1,{watts:0})
    assert.ok(Math.abs(ride.guide.s-s)<1e-7)
    assert.equal(ride.guide.lane,lane)
    assert.equal(ride.guide.wheel,wheel)
    assert.equal(ride.distance,0)
  }
})

test('A full cycle of skips includes the volcanic ridge and no unearned distance',()=>{
  const ride=new Ride()
  for(let i=1;i<=chapters.length;i++){
    ride.skip()
    assert.equal(ride.r.ch,i%chapters.length)
    assert.equal(chapterAt(ride.s).index,ride.r.ch)
    assert.equal(ride.distance,0)
  }
  assert.equal(ride.s,LENGTH)
})

test('Tree placement allows high branches but reserves the road on the downhill side',()=>{
  const path=[0,1,2].map(s=>({s,x:s*.5,width:3,y:302}))
  const tree={path,j:1,side:-1,away:2,angle:0,tilt:0,w:1,h:1,
    positions:[5,4,.65,6,8,-.76]}
  assert.equal(plantingOffset({...tree,root:()=>308}),-5)
  assert.ok(plantingOffset({...tree,root:d=>302+d})<-8.6)
  assert.ok(plantingOffset({...tree,angle:Math.PI,side:1,root:d=>302-d})>8.6)
})
