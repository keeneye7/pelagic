// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Texture,Group,Vector2,Vector3,RepeatWrapping,SRGBColorSpace} from 'three'
import {terrainArt} from '../src/landscape/pack.js'
import {plates,platePath} from '../src/landscape/textures.js'
import {snapSun,ridgeLight,selectLand,settleShadow} from '../src/landscape/daylight.js'
import {District} from '../src/korea/places/index.js'
import {crossLandscape,landscapeName,roadMix,saddleWeight,soilAmount,environments} from '../src/korea/places/landscape.js'
import {skirt,bankHeight} from '../src/korea/places/littoral.js'
import {StageStore,loadIndex} from '../src/korea/course.js'
import {KoreaRide} from '../src/korea/journey.js'

const read=async id=>JSON.parse(await readFile(new URL('../public/korea/db/'+id+'.json',import.meta.url)))
const index=await loadIndex(read),store=new StageStore(index,read)
const roots=['grass','dirt','pavement','normal','paving','rock','bark','canopy','groves','sand']
const art=Object.fromEntries(roots.map(k=>[k,new Texture()]))
const testLoader={loadAsync:async()=>new Texture()}
await terrainArt(art,testLoader,x=>x)

async function show(id,check,look=art){
  const {route,doc,group,special,terrain}=await store.load(id),root=new Group()
  const previous=route.walkAt
  const district=new District(root,route,doc,group,special,terrain,route.spans,{art:look})
  try{await check(district,route)}
  finally{district.dispose()}
  assert.equal(route.walkAt,previous)
  assert.equal(root.children.length,0)
}

test('the seven compact plates decode once per engine, keeping the normal map linear',async()=>{
  let total=0,calls=0
  for(const k of Object.keys(plates)){
    const bytes=await readFile(new URL('../public/'+platePath(k),import.meta.url))
    assert.equal(bytes.toString('ascii',8,12),'WEBP')
    total+=bytes.length
  }
  assert.ok(total<2_000_000)
  const a={}
  const loader={loadAsync:async()=>{calls++;return new Texture()}}
  const [t,u]=await Promise.all([terrainArt(a,loader,x=>x),terrainArt(a,loader,x=>x)])
  assert.equal(t,u)
  assert.equal(calls,7)
  assert.notEqual(t.pebbles.colorSpace,SRGBColorSpace)
  assert.equal(t.gravel.colorSpace,SRGBColorSpace)
  assert.equal(t.gravel.wrapT,RepeatWrapping)
  assert.notEqual(t.leaves.wrapS,RepeatWrapping)
})
test('a missing plate disposes successful siblings, leaving the original ride intact',async()=>{
  const a={}
  let cleaned=0
  const fallback=await terrainArt(a,{loadAsync:async url=>{
    if(url===platePath('bark'))throw Error('missing bark')
    const t=new Texture()
    t.addEventListener('dispose',()=>cleaned++)
    return t
  }},x=>x)
  assert.equal(fallback,null)
  assert.equal(cleaned,6)
  await show('kr-cross-14',d=>{
    d.update(1405)
    assert.equal(d.ctx.land,null)
    assert.equal(d.ctx.cuts,undefined)
    assert.equal(d.ctx.paving.defines.KR_LAND,undefined)
  },{...art,...a})
})
test('each of the 87 stages has a defined surface and regional light response',()=>{
  assert.equal(crossLandscape.length,28)
  assert.equal(index.groups.size,18)
  assert.equal(index.stages.size,87)
  for(const {group,n} of index.stages.values()){
    const response=environments[landscapeName(group,n)]
    assert.ok(response)
    assert.ok(Object.values(response).every(v=>v>=0&&v<=1))
  }
  assert.equal(crossLandscape[3],landscapeName('river',1))
  for(const c of ['sea','river','lake','homes','shops','industry'])assert.equal(soilAmount(environments.pass,c,false),0)
  assert.equal(soilAmount(environments.pass,'forest',true),0)
  assert.ok(soilAmount(environments.pass,'forest',false)>.9)
})
test('the sun remains on its texel grid on both faces of the same summit',async()=>{
  const a=(await store.load('kr-cross-13')).route,b=(await store.load('kr-cross-14')).route
  assert.equal(saddleWeight(a,a.length),saddleWeight(b,0))
  assert.equal(saddleWeight(b,1405),1)
  assert.equal(saddleWeight(b,6301),0)
  const shadow={camera:{left:-34,right:34,top:34,bottom:-34},mapSize:{x:2048,y:2048}}
  const p=snapSun(new Vector3(321.3,2,-7814.21),shadow)
  const q=p.clone().add(new Vector3(.00017,0,.00031))
  snapSun(q,shadow)
  const delta=q.clone().sub(p)
  assert.ok(delta.cross(ridgeLight).length()<1e-8)
})

test('walls change side on the descent, share the road pages and keep the path clear',async()=>{
  for(const [id,s,side] of [['kr-cross-13',15871,-1],['kr-cross-14',1405,1]]){
    await show(id,(d,route)=>{
      const baseline=route.sample(s)
      d.update(s,null,true,1)
      const {cuts}=d.ctx
      assert.equal(cuts.kind(s,side),'mesh')
      assert.equal(cuts.kind(s,-side),'timber')
      const which=Math.floor(s/96)
      const group=d.paving.chunks.get(which)
      const geo=group.children[0].geometry
      const first=geo.attributes.krLand
      assert.equal(first.count,geo.attributes.position.count)
      assert.ok(first.array.every(Number.isFinite))
      const net=group.children.find(o=>o.name.endsWith('cutting net'))
      assert.ok(net&&net.material.transparent&&!net.material.depthWrite)
      const a=Array.from(net.geometry.attributes.position.array)
      const sample=route.sample(which*96,true,true)
      const dist=Math.hypot(a[0]-sample.x,a[2]-sample.z)
      assert.ok(dist>3.48&&dist<3.73)
      const {x,y,z,grade,curvature}=baseline
      for(const high of [false,true]){
        d.update(s+1440,null,high,8)
        d.update(s,null,high,12)
        const r=route.sample(s)
        assert.deepEqual([r.x,r.y,r.z,r.grade,r.curvature],[x,y,z,grade,curvature])
        assert.ok(d.paving.chunks.size<=(high?10:7))
        assert.equal(cuts.kind(s,side),'mesh')
        for(const stand of d.trees.stands.filter(a=>/oak|leafy verge/.test(a.mesh.name))){
          assert.ok(stand.mesh.count<stand.limit)
          assert.ok(stand.mesh.instanceMatrix.array.every(Number.isFinite))
        }
      }
      const repeat=d.paving.chunks.get(which).children.find(o=>o.name.endsWith('cutting net'))
      assert.deepEqual(Array.from(repeat.geometry.attributes.position.array),a)
    })
  }
})
test('bridge deck, tunnel and the dedicated Seongsu transition block loose material and new walls',async()=>{
  for(const [id,s] of [['kr-cross-05',4100],['kr-cross-27',27329],['kr-cross-03',13501.68],['kr-river-01',7614.6]]){
    await show(id,(d,route)=>{
      const ctx=d.ctx,r=route.sample(s)
      const span=ctx.index.on('bridge',s)||ctx.index.on('tunnel',s)
      const weights=roadMix(ctx,r,ctx.roadside.read(s),span)
      assert.deepEqual(weights.slice(1),[0,0,0])
      for(const side of [1,-1])assert.equal(ctx.cuts.kind(s,side),undefined)
      if(!span)assert.equal(ctx.land.daylight(s),0)
    })
  }
})
test('Jeju bank contact uses the same polygon and skirt as the stone roots',async()=>{
  await show('kr-jeju-01',d=>{
    d.update(15902)
    const shore=d.ctx.shore
    const b=shore.at(15902,1)
    assert.equal(b.edge,1)
    assert.ok(b.end<17.6&&b.end>=8.22&&b.rise<-.3)
    const face=skirt(b,17.6)
    for(const [k,h] of face.slice(0,3))assert.ok(Math.abs(bankHeight(b,k)-h)<1e-6)
    assert.equal(shore.at(15902,-1).edge,0)
    const old=JSON.stringify(b)
    d.update(11800)
    d.update(15902)
    assert.equal(JSON.stringify(shore.at(15902,1)),old)
  })
})
test('the real descent accepts power and advances freely, never locking the demo speed',async()=>{
  await show('kr-cross-14',(d,route)=>{
    const record=draw=>{
      const ride=new KoreaRide(route,{start:1375,config:{density:0}})
      ride.launched=true
      ride.speed=10
      const rows=[]
      for(let i=0;i<1440;i++){
        if(i%120===0&&draw)d.update(ride.s,null,true,i/120)
        ride.tick({watts:180,cadence:84},1/120)
        if(i%120===119)rows.push([ride.s,ride.speed,ride.watts,ride.time,ride.crank,ride.r.grade,ride.lane])
      }
      return rows
    }
    const before=record(false),after=record(true)
    assert.deepEqual(after,before)
    assert.ok(after.at(-1)[0]>1495)
    assert.ok(after.some(row=>row[1]>10)&&after.some(row=>row[1]<10))
    assert.ok(Math.abs(after.at(-1)[2]-180)<1e-8)
  })
})

test('staging has identical geometry to a seek, discards partial pages and stays bounded',async()=>{
  await show('kr-cross-14',d=>{
    const road=d.paving
    const describe=page=>page.children.map(mesh=>{
      const attr=mesh.geometry.attributes
      return [mesh.name,attr.position.count,mesh.geometry.index.count,
        ...attr.position.array.slice(-24),...attr.normal.array.slice(0,12)]
    })
    const origin=13*96
    road.update(origin,true)
    for(let s=origin+1;s<origin+87;s++)road.update(s,true)
    const staged=road.staged
    assert.ok(staged.ready)
    assert.equal(staged.page.parent,null)
    assert.equal(staged.i,20)
    road.update(origin+96,true)
    assert.equal(road.chunks.get(20),staged.page)
    const record=describe(staged.page)
    assert.equal(road.staged,null)
    road.update(origin+96+22,true)
    assert.ok(road.staged&&!road.staged.ready)
    let disposed=0
    road.staged.page.children[0].geometry.addEventListener('dispose',()=>disposed++)
    road.update(5100,false)
    assert.equal(disposed,1)
    assert.equal(road.staged,null)
    for(let i=2200;i<17200;i+=2280)road.update(i,true)
    assert.ok(d.ctx.cuts.bays.size<1024)
    road.update(origin+96,true)
    assert.deepEqual(describe(road.chunks.get(20)),record)
  })
})
test('retiring a partial kit keeps the atlas surface belonging to another world',async()=>{
  let released=false
  const seal=new Texture()
  seal.addEventListener('dispose',()=>{released=true})
  const a={seal}
  assert.equal(await terrainArt(a,{loadAsync:async p=>{
    if(p.includes('litter'))throw Error()
    return new Texture()
  }},x=>x),null)
  assert.equal(released,false)
})

test('the far shore of the Bukhan reservoir has one waterline below the lane',async()=>{
  await show('kr-bukhan-02',({terrain,ctx},route)=>{
    const r=route.sample(10803),raw=ctx.pack.grid.slice()
    const section=d=>{
      const x=r.x+d*r.dn,z=r.z+d*r.dx
      const kind=terrain.shore.kind(x,z)
      return {...terrain.surface(x,z,kind),kind,dem:terrain.raw(x,z)}
    }
    const close=section(29),far=section(90)
    assert.ok(far.dem>r.y+12,'high DEM return retained in the source grid')
    assert.equal(close.kind,'lake')
    for(let j=29;j<=90;j++){
      const level=section(j)
      assert.equal(level.kind,'lake')
      assert.ok(level.water<r.y-1)
      assert.ok(Math.abs(level.water-close.water)<1e-5)
    }
    const opposite=section(110)
    assert.equal(opposite.kind,undefined)
    assert.ok(opposite.h>far.water&&opposite.h<opposite.dem-6)
    assert.equal(section(220).h,section(220).dem)
    assert.deepEqual(ctx.pack.grid,raw)
  })
})

test('combined strips keep each triangle on a seek, reverse, replacement, and partial exit',async()=>{
  await show('kr-cross-14',({paving})=>{
    let releases=0
    for(const [s,high] of [[1405,true],[1450,true],[1260,true],[990,true],[1832,true],
                             [1405,false],[5050,false],[1405,true]]){
      paving.update(s,high)
      const expected=new Set()
      for(const chunk of paving.chunks.values())for(const o of chunk.children){
        if(o.userData.bayStart==null)continue
        assert.equal(o.visible,false)
        expected.add(o.geometry)
      }
      let total=0
      assert.ok(paving.batches.blocks.size<=3)
      for(const block of paving.batches.blocks.values())for(const {mesh,parts} of block.values()){
        const g=mesh.geometry
        g.addEventListener('dispose',()=>releases++)
        let start=g.drawRange.start
        for(const {source,first,end} of parts){
          assert.ok(expected.delete(source))
          assert.equal(first,start)
          assert.equal(end-start,source.index.count)
          const shift=g.index.array[first]-source.index.array[0]
          const a=g.attributes.position,b=source.attributes.position
          assert.ok(shift>=0&&shift+b.count<=a.count)
          assert.deepEqual(a.array.subarray(shift*3,(shift+b.count)*3),b.array)
          assert.ok(source.index.array.every((v,i)=>g.index.array[first+i]===v+shift))
          start=end
        }
        assert.equal(g.drawRange.start+g.drawRange.count,start)
        total+=parts.length
      }
      assert.equal(expected.size,0)
      if(s===1405)assert.ok(total>=20)
    }
    assert.ok(releases>0)
  })
})

test('moving origins keep the same light direction and texel phase after a rebase',()=>{
  const shadow={camera:{left:-34,right:34,top:34,bottom:-34},mapSize:{x:1024,y:1024}}
  const offset=new Vector3(-.38,.63,-.71).normalize().multiplyScalar(128)
  const anchor=new Vector3(12.17,356.281,-903.5)
  const snap=origin=>{
    const bias=typeof origin==='number'?new Vector3(0,0,origin):origin
    const position=anchor.clone().sub(bias)
    const key={target:{position},position:position.clone().add(offset),shadow}
    settleShadow(key,origin)
    assert.ok(key.position.clone().sub(position).distanceTo(offset)<1e-11)
    return position.add(bias)
  }
  const first=snap(0)
  for(const origin of [-72,-2736,new Vector3(-180,341,-968)])
    assert.ok(snap(origin).distanceTo(first)<1e-9)
})
test('a tour releases the road treatment on surf, sky, a wet day and the classic path',()=>{
  const value=new Vector2()
  const optics={U:{landLight:{value}},light:{rain:{value:0},marine:{value:0},gold:{value:0}}}
  const key={}
  selectLand(optics,key,{mode:'tokyo'},{})
  assert.equal(optics.landKey,key)
  assert.ok(value.x>0)
  for(const [mode,r] of [['sky',{}],['surf',{}],['voyage',{air:1}],['voyage',{surf:1}]]){
    selectLand(optics,key,{mode},r)
    assert.equal(optics.landKey,null)
    assert.equal(value.x,0)
  }
  optics.light.rain.value=1
  selectLand(optics,key,{mode:'trail'},{})
  assert.equal(value.x,0)
  optics.light.rain.value=0
  selectLand(optics,null,{mode:'yosemite'},{})
  assert.deepEqual(value.toArray(),[0,0])
  assert.equal(optics.landKey,null)
})
