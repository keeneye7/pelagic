// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,PerspectiveCamera,Plane,Ray,Texture,Vector3} from 'three'
import {StageStore,loadIndex,stageId} from '../src/korea/course.js'
import {KoreaRide} from '../src/korea/journey.js'
import {ceilingWeight,positionCamera} from '../src/korea/camera.js'
import {Ink} from '../src/korea/paint.js'
import {RoadIndex,at,portalStations} from '../src/korea/places/station.js'
import {crossFinish,overheads} from '../src/korea/places/cross-section.js'
import {crossPlantings,southbound} from '../src/korea/places/cross-details.js'
import {District} from '../src/korea/places/index.js'

const read=async id=>JSON.parse(await readFile(new URL('../public/korea/db/'+id+'.json',import.meta.url)))
const store=new StageStore(await loadIndex(read),read)
const load=n=>store.load(stageId('cross',n))
const context=({route,doc})=>({region:'cross',route,doc,index:new RoadIndex(route,route.spans),spans:route.spans,crossings:[]})

test('pass colours, centre marks and deck joints change at local station, independently of ride time',async()=>{
  const get=async(n,s)=>{
    const t=context(await load(n))
    return crossFinish(t,s,t.index.on('bridge',s),t.index.on('tunnel',s))
  }
  assert.equal((await get(1,0)).detail,2)
  assert.equal((await get(1,52)).centre,128)
  assert.equal((await get(1,4566)).colour,.94)
  assert.equal(await get(3,13501.68),null)
  assert.equal((await get(6,4220)).detail,1)
  assert.equal((await get(6,6385)).colour,0)
  assert.equal((await get(13,16550)).detail,-1)
  assert.equal((await get(14,2198)).detail,-2)
  assert.equal((await get(22,11425)).colour,.94)
  assert.equal((await get(27,27500)).colour,.94)
  assert.equal((await get(27,28021)).detail,2)
  assert.equal(crossFinish({region:'river'},4220,true,false),null)
})

test('Korea tracking keeps the rider framed and increases foreground parallax at fixed road speed',async()=>{
  const {route}=await load(1)
  const ride=new KoreaRide(route,{start:63})
  // Reference displacements at 63 m from 9cc477c, in pixels per frame
  // at a normalised height of 1,000 pixels (portrait then landscape).
  for(const [aspect,reference] of [[1488/2266,15.8809],[2266/1488,18.8430]]){
    const camera=new PerspectiveCamera(50,aspect,.04,1500)
    // Intersect the SAME image point with the local road tangent. Hold
    // gear, speed, yaw and actual displacement fixed in both shots.
    const speed=32/3.6,r=ride.r
    const normal=new Vector3(-r.dy*r.dx-r.bank*r.dn,1,r.dy*r.dn-r.bank*r.dx).normalize()
    const ground=new Plane().setFromNormalAndCoplanarPoint(normal,new Vector3(r.x,r.y,r.z))
    const project=(view,reduced=false)=>{
      const pose=s=>positionCamera(camera,{...ride,s,r:route.sample(s),speed},{reduced,view}).eye
      const eye=pose(ride.s)
      const direction=new Vector3(.31,-.62,.5).unproject(camera).sub(eye).normalize()
      const fixed=new Ray(eye,direction).intersectPlane(ground,new Vector3())
      const feet=new Vector3(...at(r,ride.lane,.05)).project(camera)
      const head=new Vector3(...at(r,ride.lane,1.57)).project(camera)
      const before=fixed.clone().project(camera)
      pose(ride.s+speed/60)
      const after=fixed.project(camera)
      return {eye,feet,head,flow:Math.hypot((after.x-before.x)*aspect,after.y-before.y)}
    }
    const now=project(0),steady=project(0,true)
    assert.ok(now.eye.y<steady.eye.y-.44)
    assert.ok(now.feet.y>-.98&&now.head.y<.88)
    const ratio=now.flow*500/reference
    assert.ok(ratio>1.19&&ratio<1.28,ratio)
    assert.ok(project(5).flow>project(5,true).flow*1.05)
    assert.equal(ride.s,63)
    assert.equal(ride.speed,0)
  }
})

test('aerial views lower through the open structures without changing route cover or resistance',async()=>{
  for(const n of [1,6,20]){
    const {route}=await load(n)
    for(const [a,b] of overheads(route)){
      assert.equal(ceilingWeight(route,a-55,8),1)
      assert.equal(ceilingWeight(route,b+57,8),1)
      const camera=new PerspectiveCamera(48,1.54,.046,2000)
      const ride=new KoreaRide(route,{start:(a+b)/2})
      assert.equal(ride.r.cover,0)
      const grade=ride.r.grade
      ride.speed=12
      for(const view of [2,5,6]){
        positionCamera(camera,ride,{view})
        assert.ok(camera.position.y-ride.r.y<3.19)
        assert.ok(camera.position.y-ride.r.y>1.2)
        assert.equal(ride.r.grade,grade)
      }
    }
  }
})

test('both end portals clear the camera and do not turn the open road into a tunnel',async()=>{
  for(const n of [1,27]){
    const ctx=context(await load(n))
    const s=portalStations(ctx.route,ctx.index)[n===1?0:1]
    assert.equal(ceilingWeight(ctx.route,s,9),0)
    assert.equal(ceilingWeight(ctx.route,s+(n===1?83:-83),9),1)
    assert.ok(!ctx.index.on('tunnel',s))
  }
})

test('the same southbound kilometre produces stable and finite furniture in each of 27 legs',async()=>{
  const spots=[410,4710,13501,4555,5100,4210,3900,3270,2860,1310,9230,
    9270,16833,900,8200,1020,9120,7700,18600,25981,1690,5680,8640,3050,6310,17240,27416]
  for(const [i,s] of spots.entries()){
    const ctx=context(await load(i+1))
    const root=new Group(),b=new Ink(root)
    function readBack(high){
      b.reset()
      southbound(b,ctx,s-175,s+277,s,high)
      b.finish()
      const packet=[]
      for(const {mesh,n} of Object.values(b.buckets)){
        const data=mesh.instanceMatrix.array.subarray(0,n*16)
        const colors=mesh.instanceColor.array.subarray(0,n*3)
        assert.ok(data.every(Number.isFinite)&&colors.every(Number.isFinite))
        for(let j=0;j<n;j++){
          const [x,y,z]=data.subarray(j*16+12,j*16+15)
          const q=ctx.index.nearest(x,z,9)
          assert.ok(q)
          if(y-q.y<2.2)assert.ok(Math.abs(q.lane)>3.21&&Math.abs(q.lane)<3.93,
            'lost kerb at '+ctx.route.mode+' '+q.s+' '+q.lane)
        }
        packet.push(data.slice(),colors.slice())
      }
      return packet
    }
    try{
      const high=readBack(true),total=b.count
      assert.equal(total>0,i!==2,'Seoul south bank retains its own treatment '+ctx.route.mode)
      readBack(false)
      assert.ok(b.count<=total)
      assert.deepEqual(readBack(true),high)
    }finally{b.dispose()}
    assert.equal(root.children.length,0)
  }
})

test('the Ara vine and hedge batches have fixed roots, do not overflow, and release all meshes',async()=>{
  const leg=await load(1)
  const {route,doc,group,special,terrain}=leg
  const root=new Group(),canopy=new Texture()
  const d=new District(root,route,doc,group,special,terrain,route.spans,{art:{canopy}})
  try{
    const plants=(s,high)=>{
      const a=[]
      crossPlantings(d.ctx,s,high,(...p)=>a.push(p))
      return a
    }
    let total=0
    for(let s=0;s<771;s+=5){
      let shoot=0
      const rows=plants(s,true)
      for(const [p,y,t,w,h,z,key,sprig] of rows){
        if(sprig)shoot++
        assert.ok([...p,y,t,w,h,z,key].every(Number.isFinite))
        assert.ok(w>0&&h>0&&z>0)
      }
      total+=shoot
      assert.ok(shoot<=d.trees.sprig.limit&&rows.length-shoot<=d.trees.vines.limit)
    }
    assert.ok(total>9000)
    const first=plants(420,true)
    assert.deepEqual(plants(420,false),first)
    d.update(420)
    assert.equal(d.trees.sprig.mesh.count+d.trees.vines.mesh.count,first.length)
    assert.ok(d.trees.sprig.mesh.count>100)
    d.update(1500)
    assert.equal(d.trees.sprig.mesh.visible,false)
    assert.deepEqual(plants(420,true),first)
  }finally{d.dispose();canopy.dispose()}
  assert.equal(root.children.length,0)
})

test('Dodong stripe is embedded in the lining, other tunnels retain their original wall',async()=>{
  for(const [n,s] of [[22,11420],[6,6490]]){
    const {route,doc,group,special,terrain}=await load(n)
    const root=new Group(),d=new District(root,route,doc,group,special,terrain,route.spans)
    try{
      d.update(s)
      let count=0,green=false
      root.traverse(o=>{
        if(o.name!=='Korea • tunnel lining')return
        const rgb=o.geometry.attributes.color
        count+=rgb.count
        for(let j=0;j<rgb.count;j++)green||=rgb.getY(j)>rgb.getX(j)*4
      })
      assert.ok(count>100)
      assert.equal(green,n===22)
    }finally{d.dispose()}
  }
})
