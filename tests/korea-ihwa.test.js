// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import {strict as a} from 'node:assert'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {loadIndex,StageStore} from '../src/korea/course.js'
import {duration,start,finish,speed,stage,hz,station,makeTake,frameBend,kit} from '../src/korea/ihwa/pass.js'
import {point,V} from '../src/korea/ihwa/geometry.js'
import {compareDistricts,lockShadow} from '../src/korea/ihwa/district.js'
import {layers} from '../src/korea/ihwa/materials.js'
import {bankHeight} from '../src/korea/ihwa/slopes.js'

const read=async n=>JSON.parse(await readFile(new URL('../public/korea/db/'+n+'.json',import.meta.url)))
const bundle=await new StageStore(await loadIndex(read),read).load(stage)
const {route}=bundle
const near=(u,v,e=1e-7)=>a.ok(Math.abs(u-v)<e,u+' ≠ '+v)
test('The review spans exactly 120 game metres of the unchanged Ihwaryeong descent',()=>{
  a.equal(duration,12)
  a.equal(speed,10)
  a.deepEqual([-1,0,3,6,9,12,13].map(station),[1375,1375,1405,1435,1465,1495,1495])
  near(route.sample(start).y-route.sample(finish).y,9.65,.03)
  a.throws(()=>makeTake({...route,mode:'kr-cross-13'}),/stage 14/)
  const take=makeTake(route),ride=take.ride
  a.equal(ride.korea.pilot.id,-1)
  a.equal(ride.korea.density,0)
  a.equal(ride.korea.profiles[-1].jersey,kit.jersey)
  const snapshots=[]
  for(let i=0;i<=duration*hz;i++){
    const t=i/hz,r=take.seek(t),p=route.sample(start+speed*t)
    const row=[r.s,r.speed,r.lane,r.lean,r.crank,r.wheel,r.r.x,r.r.y,r.r.z]
    a.ok(row.every(Number.isFinite))
    a.equal(p.y,r.r.y)
    a.equal(r.r.grade,p.grade)
    a.ok(r.r.grade < -7 && r.r.grade > -9)
    a.ok(r.lane>.35&&r.lane<1.31)
    if(i){
      const last=snapshots.at(-1)
      near(r.crank-last[4],Math.PI*2*84/60/hz)
      near((r.wheel-last[5])*.356,speed/hz)
    }
    snapshots.push(row)
  }
  for(const i of [360,5,1440,719,0,1000,360]){
    const r=take.seek(i/hz,4)
    a.deepEqual([r.s,r.speed,r.lane,r.lean,r.crank,r.wheel,r.r.x,r.r.y,r.r.z],snapshots[i])
    a.equal(r.korea.view,4)
  }
  a.equal(take.seek(NaN).s,start)
  a.equal(take.seek(12).distance,120)
})
test('The boom and ground frame do not depend on variant or seek history',()=>{
  const cam=new T.PerspectiveCamera(52,16/9,.075,16500)
  const take=makeTake(route)
  for(const aspect of [16/9,9/19,2.34]){
    cam.aspect=aspect
    const matrix=t=>{
      const ride=take.seek(t)
      frameBend(cam,ride)
      const ground=point(ride.r,ride.lane),wheel=ground.clone().project(cam)
      a.ok(Math.abs(wheel.x)<.41&&wheel.y>-.92&&wheel.y<.2)
      return [...cam.matrixWorld.elements,...cam.projectionMatrix.elements]
    }
    const x=matrix(3)
    for(let j=0;j<49;j++)matrix(j/4)
    a.deepEqual(x,matrix(3))
  }
  for(let i=start;i<=finish;i+=.25){
    const r=route.sample(i)
    const offset=point(r,1).sub(point(r,0))
    near(offset.y,r.bank,.00001)
    near(Math.hypot(offset.x,offset.z),1,.00001)
    a.ok(bankHeight(i,-3.21)<0&&bankHeight(i,3.88)<.18)
  }
})
test('Atlas inputs are in the portable allow-list and are real image files',async()=>{
  const calls=Object.values(layers).map(f=>readFile(new URL('../tools/korea/ihwa/texture/'+f,import.meta.url)))
  for(const b of await Promise.all(calls)){
    a.ok(b.byteLength>50000)
    a.ok(b.readUInt16BE(0)===0xffd8||b.readUInt32BE(0)===0x89504e47)
  }
})
test('The comparison disposes only the static B window and restores the original map',()=>{
  const stub=()=>new T.Texture()
  const tex=Object.fromEntries(Object.keys(layers).map(k=>[k,stub()]))
  const before={root:new T.Group(),district:{ctx:{crossings:[]},obstacles:[],update(){}}}
  const stages=new Map([[route,before]])
  const art={canopy:stub(),pavement:stub(),rock:stub(),groves:stub()}
  let released=0
  for(const item of Object.values(art))item.addEventListener('dispose',()=>released++)
  const root=new T.Group(),g={korea:{root,stages},art}
  root.add(before.root)
  const variants=compareDistricts(g,bundle,tex)
  const {after}=variants
  a.ok(after.root.children.length>15)
  for(const o of after.root.children){
    const p=o.geometry.attributes.position
    a.ok(p.array.every(Number.isFinite),o.name)
    const keys=o.geometry.index
    if(keys)a.ok(keys.array.every(i=>i>=0&&i<p.count))
    if(o.customDepthMaterial)a.equal(p.count,o.geometry.attributes.pliancy.count)
  }
  const entries=after.root.children.map(o=>o.uuid)
  for(const state of [false,true,false,true]){
    variants.select(state)
    a.equal(stages.get(route).root,state?after.root:before.root)
    a.equal(before.root.visible,!state)
    a.equal(after.root.visible,state)
  }
  a.deepEqual(after.root.children.map(o=>o.uuid),entries)
  variants.dispose()
  a.equal(stages.get(route),before)
  a.equal(root.children.length,1)
  a.equal(released,0)
})
test('Sub-texel shadow camera snapping has a bounded shift',()=>{
  const shadow={camera:{left:-34,right:34},mapSize:{x:2048}}
  for(let i=start;i<=finish;i+=.25){
    const r=route.sample(i),p=V(r.x,r.y,r.z)
    const target=lockShadow(p.clone(),shadow)
    a.ok(target.distanceTo(p)<.024)
    a.ok(lockShadow(target.clone(),shadow).distanceTo(target)<1e-9)
  }
})
