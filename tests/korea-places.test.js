// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {decodeField} from '../src/binary.js'
import {readPlants,readRocks} from '../src/herbarium.js'
import {scanLevels} from '../src/visibility.js'
import {Roadside} from '../src/korea/places/roadside.js'
import {District,framePlace,guide,stageSpans,modelStation} from '../src/korea/places/index.js'
import {Shore,elevation} from '../src/korea/places/terrain.js'
import {centreline} from '../src/korea/places/spans.js'
import {at,extend,RoadIndex} from '../src/korea/places/station.js'
import {mapped,sightlines} from '../tools/korea/places/check-sightlines.mjs'
import {clearances} from '../tools/korea/places/check-clearance.mjs'
import {validateSite} from '../tools/korea/places/export.mjs'

const file=name=>readFileSync(new URL('../public/korea/models/places/'+name,import.meta.url))
const near=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
const create=(ctx,materials={})=>new District(new T.Group(),ctx.route,ctx.doc,ctx.data,ctx.seoul,ctx.pack,undefined,materials)

test('Seoul catalogue identifies all 32 GLBs, with local frames, checksum and real GLTFLoader round trips',async()=>{
  const sites=JSON.parse(file('catalog.json'))
  assert.equal(sites.length,32)
  assert.equal(new Set(sites.map(p=>p.name)).size,32)
  const groups=new Map()
  for(const meta of sites){
    if(!groups.has(meta.group))groups.set(meta.group,mapped(meta.group))
    const source=groups.get(meta.group).seoul.landmarks.find(row=>row.name===meta.name)
    assert.ok(guide[source.type])
    assert.deepEqual(meta.gps,source.gps)
    assert.deepEqual(meta.anchorXZ,[source.xy[0],-source.xy[1]])
    near(meta.yawRad,source.angle)
    const bytes=file(meta.file)
    assert.equal(bytes.readUInt32LE(8),bytes.length)
    assert.equal(bytes.length,meta.bytes)
    assert.equal(createHash('sha256').update(bytes).digest('hex'),meta.sha256)
    const report=await validateSite(bytes,meta)
    assert.deepEqual(report.extent,meta.extent)
    assert.equal(report.errors+report.warnings,0)
  }
})

test('Geographic source metres project to continuous game stations before clipping bridges and tunnels',()=>{
  const doc={length:900,stations:[[0,0],[630,510],[970,900]],info:{start:47,end:1017}}
  const group={spans:[['bridge',11,47],['bridge',7,362],['tunnel',677,1321],['bridge',1017,1122]]}
  near(modelStation(doc,0),0)
  near(modelStation(doc,315),255)
  near(modelStation(doc,970),900)
  assert.deepEqual(stageSpans(doc,group),[['bridge',0,255],['tunnel',510,900]])
})

test('Water rings retain islands and the coast while DEM interpolation respects north and up',()=>{
  const outer=[[0,0],[90,0],[90,90],[0,90]]
  const island=[[20,20],[20,54],[40,54],[40,20]]
  const shore=new Shore({water:[{kind:'sea',rings:[outer,island]}]})
  assert.equal(shore.kind(19,-31),'sea')
  assert.equal(shore.kind(28,-31),undefined)
  assert.equal(shore.kind(48,-31),'sea')
  assert.equal(shore.kind(109,-31),undefined)
  near(elevation({dx:10,x:0,n:0,width:2,height:2,grid:[2,8,20,24]},5,-5),13.5)
})

test('Open stage margins are tangent extensions without a jump toward the start gate',()=>{
  const {route}=mapped('river')
  for(const [s,d] of [[0,-44],[route.length,50]]){
    const sample=route.sample(s,true)
    const margin=extend(route,s+d)
    near(margin.s,s+d)
    near(margin.x,sample.x+sample.dx*d)
    near(margin.z,sample.z-sample.dn*d)
    near(margin.y,sample.y+sample.dy*d)
    const [x,y,z]=at(sample,-4.25,.145)
    near(x,sample.x-4.25*sample.dn)
    near(y,sample.y-4.25*sample.bank+.145)
    near(z,sample.z-4.25*sample.dx)
  }
  const {route:pass}=mapped('bugak')
  const grid=new RoadIndex(pass,pass.spans)
  const r=pass.sample(902,true)
  assert.equal(grid.occupied(r.x,r.y+.67,r.z),true)
  assert.equal(grid.occupied(r.x,r.y+42,r.z),false)
})

test('Han underpasses follow road crossings, independently of bridge label positions',()=>{
  const ctx=mapped('river')
  const d=create(ctx)
  assert.equal(d.ctx.primary.length,10)
  assert.equal(d.ctx.corridor.extra.length,ctx.seoul.corridor.decks.reduce((n,p)=>p.atGrade?n:n+p.crossings.length,0))
  for(const c of d.ctx.primary){
    const match=ctx.seoul.corridor.passages.find(row=>row.name===c.item.name)
    near(c.s,match.s)
    assert.ok(c.start<c.s&&c.finish>c.s)
    assert.ok(d.shade(c.s)>.86)
    assert.ok(c.lower-ctx.route.sample(c.s,true).y>4)
    const axis=centreline(c.item)
    assert.ok(axis.length>550&&axis.length<2200)
    const [x,n]=axis.at(0)
    near(x,c.item.axis[0][0])
    near(n,c.item.axis[0][1])
  }
  assert.ok(d.ctx.river.lip(8500)>7)
  assert.equal(d.ctx.river.lip(4200),0)
  assert.ok(d.ctx.river.slow>7490&&d.ctx.river.slow<7614)
  assert.ok(d.ctx.corridor.extra.filter(c=>c.item.name==='탄천2고가교').length>=4)
  d.dispose()
})

test('Streaming keeps common strips and textures, reduces low-tier tessellation and releases a stage',()=>{
  const ctx=mapped('river')
  const tex=new T.Texture()
  let disposed=0
  tex.addEventListener('dispose',()=>disposed++)
  const art={pavement:tex,paving:tex,dirt:tex,normal:tex,rock:tex,grass:tex,canopy:tex,fir:tex}
  const d=create(ctx,{art})
  const scene=d.root.parent
  const count=()=>[...d.paving.chunks.values()].reduce((n,g)=>n+g.children[0].geometry.index.count,0)
  d.update(8393,null,true,11)
  const full=count()
  const current=d.paving.chunks.get(87)
  const ground=d.terrain.land
  assert.equal(d.terrain.sheet.material.type,'MeshBasicMaterial')
  assert.equal(d.ctx.paving.defines.KR_BEDS,'')
  const program={...T.ShaderLib.standard,uniforms:{}}
  d.ctx.paving.onBeforeCompile(program)
  assert.equal(program.uniforms.krBinder.value,tex)
  assert.equal(program.uniforms.krShadow.value,d.ctx.penumbra.map)
  assert.match(program.fragmentShader,/displacementKr/)
  const metal={...T.ShaderLib.standard,uniforms:{}}
  const surface=d.ctx.finishes.get('street')
  surface.onBeforeCompile(metal)
  assert.equal(metal.uniforms.krCivil,d.ctx.finishes.uniforms.krCivil)
  assert.equal(metal.uniforms.krCivil.value,1)
  assert.match(metal.fragmentShader,/float raisedKr=0\.;/)
  assert.match(metal.fragmentShader,/dFdx\(raisedKr\)/)
  d.update(8393.01,null,true,12,null,false)
  assert.equal(metal.uniforms.krCivil.value,0)
  assert.equal(d.ctx.finishes.get('street'),surface)
  assert.equal(d.paving.chunks.get(87),current)
  assert.equal(d.terrain.land,ground)
  assert.equal(d.ctx.clock.value,12)
  d.update(8393,null,false,13,null,true)
  assert.equal(metal.uniforms.krCivil.value,0)
  assert.ok(count()<full*.54)
  d.update(7614,null,true,14)
  assert.equal(metal.uniforms.krCivil.value,1)
  assert.notEqual(d.terrain.land,ground)
  assert.ok(d.ctx.penumbra.pixels.some(v=>v>16))
  d.dispose()
  d.dispose()
  assert.equal(scene.children.length,0)
  assert.equal(disposed,0)
  tex.dispose()
  assert.equal(disposed,1)
})

test('A Seoul introduction preserves the physical start station when the screen rotates or the rider steers',()=>{
  for(const group of ['city','river','seoulwest','namsan','bugak']){
    const {route,seoul}=mapped(group)
    for(const lm of seoul.landmarks){
      const a=framePlace(route,lm,{aspect:.466,lane:-1.25})
      const b=framePlace(route,lm,{aspect:2.1,lane:1.45})
      near(a.s,b.s)
      assert.ok(a.s>=0&&a.s<=route.length)
    }
  }
})

test('Seoul sites and pilot share the frame without a terrain, building or street fixture occluding the target',()=>{
  const report=sightlines()
  assert.equal(report.count,64)
  assert.deepEqual(report.failures,[])
})

test('Static Seoul structures and auxiliary decks avoid all five mapped routes at rider and pedestrian height',()=>{
  const report=clearances()
  assert.equal(report.summary.length,5)
  assert.ok(report.summary.reduce((n,row)=>n+row.samples,0)>500000)
  assert.deepEqual(report.failures,[])
})

test('Walkway masks blend each kerb separately and follow both sides of a bridge or tunnel',()=>{
  const route={length:144}
  const roadside=new Roadside({route,pack:{roadside:{spans:[
    [0,36,'lane','farm','open',0,1,'gravel'],
    [36,72,'local','homes','shops',1,2,'asphalt'],
    [72,144,'cycleway','park','forest',2,0,'concrete']
  ]}},spans:[['bridge',86,101],['tunnel',115,127]]})
  assert.deepEqual(roadside.walkAt(8),{left:.032,right:.032})
  assert.deepEqual(roadside.walkAt(51),{left:.145,right:.032})
  assert.deepEqual(roadside.walkAt(79),{left:.032,right:.145})
  for(const s of [86,97,101,115,126])assert.deepEqual(roadside.walkAt(s),{left:.145,right:.145})
  const p=roadside.walkAt(35.75),a=roadside.walkAt(35),b=roadside.walkAt(36)
  near(p.left,.25*a.left+.75*b.left)
  assert.ok(p.left>.032&&p.left<.145)
  assert.equal(roadside.cover(37,-1),'homes')
  assert.equal(roadside.cover(37,1),'shops')
  assert.equal(roadside.read(11).surface,2)
  assert.equal(roadside.read(99).surface,1)
})

test('Seongsu ramps follow connected OSM ways down to each stage datum and span the road on supported piers',()=>{
  for(const key of ['river','kr-cross-03']){
    const source=mapped(key)
    const d=create(source)
    const {decks,extra}=d.ctx.corridor
    assert.equal(decks.length,source.seoul.corridor.decks.length-2)
    assert.ok(extra.every(p=>!p.item.atGrade))
    const {row,spans,nodes}=decks.find(r=>r.row.wayIds.includes(59079485))
    const extension=row.approaches.find(q=>q.end===-1)
    assert.deepEqual(extension.wayIds,[59079454,59079468])
    const endpoint=nodes.at(-1)
    assert.deepEqual(extension.axis.at(-1),endpoint.point)
    const [x,n]=endpoint.point
    near(endpoint.base+.257,d.terrain.surface(x,-n,null).h,1e-5)
    assert.ok(nodes.at(-1).s-nodes[row.axis.length-1].s>212)
    const mounts=nodes.filter(q=>q.mount)
    assert.ok(mounts.length>13)
    for(let j=1;j<mounts.length;j++)assert.ok(mounts[j].s-mounts[j-1].s<54)
    for(let i=1;i<spans.length;i++){
      assert.equal(spans[i-1].end,spans[i].start)
      assert.ok(Math.abs(Math.tan(spans[i].pitch))<=.11701)
    }
    const station=source.seoul.corridor.passages.find(q=>q.name==='성수대교').s
    const before=source.route.sample(station,true)
    d.update(station,null,true,12)
    const after=source.route.sample(station,true)
    near(after.y,before.y);near(after.grade,before.grade)
    assert.ok(d.ctx.sunprint.pixels.some(v=>v>191))
    assert.ok(d.terrain.water.bank.krBank.value.image.data.some(v=>v>0))
    d.dispose()
    assert.equal(source.route.walkAt,undefined)
  }
})

test('Terrain and shoulder draw the mapped paddy and sand labels without leaking either texture into the road',()=>{
  for(const [key,s,channel] of [['kr-yeongsan-06',5353,0],['kr-gangwon-07',14697,1]]){
    const scene=mapped(key)
    const tex=new T.Texture()
    const art={grass:tex,dirt:tex,rock:tex,paving:tex,pavement:tex}
    const d=create(scene,{art})
    d.update(s,null,true,19)
    const land=d.terrain.land.geometry.getAttribute('krCover')
    assert.ok(land.array.some((v,i)=>i%4===channel&&v>240))
    const strip=d.paving.chunks.get(Math.floor(s/96)).children[0].geometry
    const road=strip.getAttribute('krRoad'),part=strip.getAttribute('krType')
    const paint=strip.getAttribute('krPaint')
    let bevels=0
    for(let i=0;i<road.count;i++)if(part.getX(i)===2){
      assert.ok(Math.abs(road.getX(i))>=3.479)
      if(paint.getX(i)>.01&&paint.getX(i)<.034)bevels++
    }
    assert.ok(bevels>2)
    for(const [material,base] of [[d.ctx.paving,T.ShaderLib.standard],[d.terrain.ground,T.ShaderLib.lambert]]){
      const compiled={...base,uniforms:{}}
      material.onBeforeCompile(compiled)
      assert.equal(compiled.uniforms.krGroundMask.value,d.ctx.sunprint.map.value)
      assert.match(compiled.fragmentShader,/groundShadowKr/)
    }
    d.dispose()
    tex.dispose()
  }
})

test('Jeju stone walls and undergrowth reuse the game’s scan LODs without disposing shared meshes',async()=>{
  const raw=async key=>{
    const bytes=readFileSync(new URL('../public/art/'+key,import.meta.url))
    return decodeField(Uint8Array.from(bytes).buffer)
  }
  const {stones}=readRocks(await raw('pali.bin'))
  const flora=readPlants(await raw('grove.bin'))
  const levels=scanLevels(stones,await raw('pali-lod.bin'))
  const scans=[...flora.trees.map(t=>t.wood),...flora.plants]
  const plantLevels=scanLevels(scans,await raw('grove-lod.bin'))
  const leafLevels=plantLevels.slice(2)
  const map=new T.Texture()
  const art={basalt:{stones,diffuse:map,normal:map,levels},flora:{leaves:leafLevels,textures:[map,map]}}
  let releases=0
  for(const level of [...levels,...leafLevels])level[3].geometry.addEventListener('dispose',()=>releases++)
  const district=create(mapped('kr-jeju-01'),{art})
  district.update(9855,null,false,4)
  const {stone,fern}=district.trees.understory
  assert.equal(stone.mesh.geometry,levels[1][3].geometry)
  assert.equal(fern.mesh.geometry,leafLevels[1][3].geometry)
  assert.ok(stone.mesh.count>0)
  assert.ok(district.trees.palmLOD.mesh.count>0)
  assert.equal(district.trees.fronds.mesh.count,0)
  district.update(9855,null,true,5)
  const {stem,fronds,palmLOD}=district.trees
  assert.ok(fronds.mesh.count>0)
  assert.equal(stem.mesh.count,fronds.mesh.count+palmLOD.mesh.count)
  district.dispose()
  assert.equal(releases,0)
  for(const level of [...levels,...plantLevels])for(const entry of level)entry.geometry.dispose()
  map.dispose()
})
