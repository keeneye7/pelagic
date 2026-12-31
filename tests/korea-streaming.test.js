// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Frustum,Group,Matrix4,OrthographicCamera,PerspectiveCamera,ShaderLib,Sphere,Texture,Vector3} from 'three'
import {StageStore,loadIndex,stageId} from '../src/korea/course.js'
import {positionCamera} from '../src/korea/camera.js'
import {KoreaRide} from '../src/korea/journey.js'
import {District} from '../src/korea/places/index.js'
import {at,extend} from '../src/korea/places/station.js'
import {treePage} from '../src/korea/places/seongsu-green.js'

const read=async id=>JSON.parse(await readFile(new URL('../public/korea/db/'+id+'.json',import.meta.url)))
const store=new StageStore(await loadIndex(read),read)
const leg=n=>store.load(stageId('cross',n))
const borders=[
  [1,[117,1690,2249,416,572,611,364]],
  [13,[3666,3146,2808,2184,2899,1716,1456,793,3991,1794,1820,1040,2301]]
]
async function forest(n,check){
  const {route,doc,group,special,terrain}=await leg(n)
  const map=new Texture(),root=new Group()
  const d=new District(root,route,doc,group,special,terrain,route.spans,{art:{canopy:map,fir:map}})
  try{check(d,route)}
  finally{d.dispose();map.dispose()}
  assert.equal(root.children.length,0)
}

// Freeze the rider independently of the batch resident in memory, as on
// the last tick before and first tick after rebuilding a tree page.
function present(trees,r,s,high){
  trees.update(s,high,null)
  const rows=[]
  for(const [i,stand] of trees.stands.entries()){
    if(!stand.reach)continue
    const {mesh,reach}=stand
    const pins=mesh.geometry.hasAttribute('krPin')
    const a=mesh.instanceMatrix.array,tint=mesh.instanceColor.array
    assert.ok(mesh.count<stand.limit,mesh.name+' exhausted at '+s)
    for(let j=0;j<mesh.count;j++){
      const m=reach.getX(j),band=reach.getY(j)
      const x=a[j*16+12],z=a[j*16+14]
      const outer=band<0?-band:(m>=r.s||pins?band:band*.5)
      const dist=band<0?Math.hypot(x-r.x,z-r.z):Math.abs(m-r.s)
      if(!band||dist<outer)rows.push([i,x,z,a[j*16+5],tint[j*3],m,band].join('/'))
    }
  }
  return rows.sort()
}
test('visible tree identity, root, scale and tint survive both sides of 20 page changes at both tiers',async()=>{
  for(const [n,anchors] of borders)await forest(n,(d,route)=>{
    for(const high of [true,false]){
      for(const s of anchors){
        const r=route.sample(s)
        const before=present(d.trees,r,s-treePage,high)
        const after=present(d.trees,r,s,high)
        assert.ok(after.length>100)
        if(before.length!==after.length)assert.fail('changed count at '+n+' / '+s)
        for(let i=0;i<before.length;i++)assert.equal(before[i],after[i],'pop at '+n+' / '+s)
      }
    }
  })
})

test('each detail triangle folds into one attachment, and the current station moves without a new page',async()=>{
  await forest(13,d=>{
    d.update(2184.05)
    const key=d.trees.key
    for(const {mesh} of d.trees.stands){
      const geo=mesh.geometry,pin=geo.attributes.krPin
      if(!pin)continue
      assert.equal(pin.count,geo.attributes.position.count)
      assert.equal(geo.attributes.krReach.count,mesh.instanceMatrix.count)
      assert.ok(pin.array.every(Number.isFinite))
      const shader={...ShaderLib[mesh.material.isMeshStandardMaterial?'standard':'lambert'],uniforms:{}}
      mesh.material.onBeforeCompile(shader)
      assert.equal(shader.uniforms.krViewpoint,d.ctx.viewpoint)
      assert.match(shader.vertexShader,/transformed=mix\(krPin/)
      const a=geo.index.array
      for(let i=0;i<a.length;i+=3)for(const j of [1,2]){
        const start=a[i]*3,end=a[i+j]*3
        for(let q=0;q<3;q++)assert.equal(pin.array[start+q],pin.array[end+q])
      }
    }
    d.update(2184.41)
    assert.equal(d.trees.key,key)
    assert.equal(d.ctx.viewpoint.value.x,2184.41)
    const {needles,pine}=d.trees
    assert.equal(needles.mesh.geometry.drawRange.start,pine.mesh.geometry.index.count)
    assert.equal(pine.mesh.castShadow,true)
    assert.equal(needles.mesh.castShadow,false)
  })
})

test('shadow draws omit only proven off-map instances and restore the full colour batch',async()=>{
  await forest(1,(d,route)=>{
    const camera=new OrthographicCamera(-34,34,34,-34,2,290)
    const vp=new Matrix4(),frustum=new Frustum(),instance=new Matrix4(),sphere=new Sphere()
    let omitted=0,inside=0
    for(const s of [364,1690,2249]){
      const r=route.sample(s)
      d.update(s)
      d.root.updateMatrixWorld()
      for(const [x,y,z] of [[-80,84,57],[80,35,57],[-120,35,-84]]){
        camera.position.set(r.x+x,r.y+y,r.z+z)
        camera.lookAt(r.x+r.dx*12,r.y+r.dy*8,r.z-r.dn*12)
        camera.updateMatrixWorld()
        frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
        for(const {mesh,shadows} of d.trees.stands){
          if(!shadows||!mesh.visible)continue
          const count=mesh.count
          mesh.onBeforeShadow(null,mesh,null,camera)
          omitted+=count-mesh.count
          for(let j=0;j<count;j++){
            mesh.getMatrixAt(j,instance)
            sphere.copy(mesh.geometry.boundingSphere).applyMatrix4(instance).applyMatrix4(mesh.matrixWorld)
            if(frustum.intersectsSphere(sphere)){
              inside++
              assert.ok(j<mesh.count)
            }
          }
          mesh.onAfterShadow()
          assert.equal(mesh.count,count)
        }
      }
    }
    assert.ok(inside>40&&omitted>100)
  })
})

test('rear wheel and helmet stay in both rear views over 27 stages, three bicycles and two iPad orientations',async()=>{
  for(let n=1;n<=27;n++){
    const {route}=await leg(n),ride=new KoreaRide(route)
    const cameras=[1488/2266,2266/1488].map(a=>new PerspectiveCamera(51,a,.04,13000))
    for(let i=0;i<120;i++){
      ride.s=route.length*(i+.133)/120
      const r=ride.r=route.sample(ride.s)
      ride.speed=Math.min(r.limit??22,[3.9,6.1,8.89,12.4,16][i%5])
      for(const camera of cameras)for(const role of ['road','city','low']){
        ride.korea.pilot.role=role
        for(const view of [0,5]){
          positionCamera(camera,ride,{view})
          const wheel=new Vector3(...at(extend(route,ride.s-.68),ride.lane,.019)).project(camera)
          const crown=new Vector3(...at(r,ride.lane,role==='low'?1.28:1.83)).project(camera)
          for(const p of [wheel,crown])assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y))<.98&&p.z<1)
        }
      }
    }
  }
})

test('the same address keeps its roof, windows, doorway and trim when a building page rolls',async()=>{
  await forest(1,(district,route)=>{
    const {village,ctx}=district
    const present=(p,r,high)=>{
      village.update(route.sample(p),high)
      const visible=[]
      for(const [kind,{mesh,n}] of Object.entries(village.batch.buckets)){
        if(!n)continue
        const zone=mesh.geometry.attributes.krHouse
        const shader={...ShaderLib.lambert,uniforms:{}}
        mesh.material.onBeforeCompile(shader)
        assert.equal(shader.uniforms.krViewpoint,ctx.viewpoint)
        assert.ok(zone.count>=n)
        assert.match(shader.vertexShader,/krHouse\.xy-krViewpoint\.yz/)
        assert.match(shader.fragmentShader,/krDensity<\.999/)
        for(let i=0;i<n;i++){
          const x=zone.getX(i),z=zone.getY(i),radius=zone.getZ(i)
          assert.ok(Number.isFinite(x+z+radius)&&radius>0)
          if(Math.hypot(x-r.x,z-r.z)>=radius)continue
          visible.push([kind,x,z,radius,...mesh.instanceMatrix.array.slice(i*16,i*16+16),
            ...mesh.instanceColor.array.slice(i*3,i*3+3)].join('/'))
        }
      }
      return visible.sort()
    }
    let largest=0
    for(const high of [true,false])for(let s=2812;s<=3330;s+=37){
      const r=route.sample(s)
      const before=present(s-37,r,high),after=present(s,r,high)
      largest=Math.max(largest,after.length)
      assert.equal(before.length,after.length,'changed count at '+s)
      for(let i=0;i<after.length;i++)assert.equal(before[i],after[i])
    }
    assert.ok(largest>128,'also exercise instance capacity growth')
  })
})

test('river and hill samples retain their world grid at both detail levels',async()=>{
  await forest(1,({terrain},route)=>{
    const sample=high=>{
      const r=route.sample(188)
      const points=off=>{
        terrain.update({...r,x:off,z:0},high)
        const pos=terrain.land.geometry.attributes.position
        const sites=new Map()
        for(let i=0;i<pos.count;i++){
          const x=pos.getX(i),z=pos.getZ(i)
          sites.set(x+'/'+z,pos.getY(i))
        }
        return sites
      }
      const a=points(0),b=points(64)
      for(let x=0;x<=384;x+=high?16:32)for(let z=0;z<=384;z+=high?16:32){
        const point=x+'/'+z
        assert.ok(a.has(point)&&b.has(point),point)
        assert.equal(a.get(point),b.get(point))
      }
      assert.equal(a.size,b.size)
    }
    sample(true)
    sample(false)
  })
})
