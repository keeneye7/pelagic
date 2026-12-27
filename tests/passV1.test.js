import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {Descent,point} from '../src/descent.js'
import {decodeRange,PassRange} from '../src/passV1Range.js'
import {gallery,buildGallery,portalDepth} from '../src/passV1Gallery.js'
import {banks,vergePalette} from '../src/passV1Verge.js'
import {RockContact} from '../src/passRock.js'

const asset=name=>readFileSync(new URL('../public/bernard/'+name,import.meta.url))
const road=new Descent(new Float32Array(Uint8Array.from(asset('road.bin')).buffer))
const rows=Array.from({length:road.length+1},(_,s)=>road.sample(s,true,true))
const survey={rows,grade:()=>0}

test('The skyline shell has complete shared edges at both tessellation densities',()=>{
  const bytes=gunzipSync(asset('passV1Range.bin'))
  assert.throws(()=>decodeRange(bytes.subarray(2)))
  const h=decodeRange(bytes)
  assert.equal(h.length,751*876)
  assert.equal(h.reduce((a,b)=>Math.max(a,b))+2000,4790)
  const mesh=new PassRange(new T.Group(),bytes,null,{value:0})
  assert.equal(mesh.tiles.length,42)
  const sets=new Set(mesh.tiles.map(t=>t.geometry.index))
  assert.equal(sets.size,2)
  for(const index of sets){
    const seen=new Set(index.array)
    for(let j=0;j<126;j++){
      for(const i of [j,125*126+j,j*126,j*126+125])assert.ok(seen.has(i))
    }
    let area=0
    for(let i=0;i<index.count;i+=3){
      const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
      const x=a%126,y=Math.floor(a/126)
      const cross=(Math.floor(b/126)-y)*(c%126-x)-(b%126-x)*(Math.floor(c/126)-y)
      if(cross<=0)assert.fail('Folded skyline triangle')
      area+=cross
    }
    assert.equal(area,2*125*125)
  }
})

test('No gallery posts, conduits, kerbs or curved lining enter the lane envelope',()=>{
  for(const r of rows)r.portal=portalDepth(r,survey)
  const kinds=new Set()
  function check(r,x,y){
    if(!Number.isFinite(x+y)||y<3.65&&Math.abs(x)<r.width-.002){
      assert.fail('Covered road obstruction at '+r.s+' m')
    }
  }
  const items={add(name,r,x,y,w,h){
    check(r,Math.max(0,Math.abs(x)-w*.5),y-h*.5)
  }}
  const strip=(_parent,block,profile)=>{
    for(const r of block)for(const col of profile){
      const [x,y]=col(r)
      check(r,x,y)
    }
  }
  let start=0
  for(let i=1;i<rows.length;i++){
    const previous=gallery(rows[i-1])
    if(i+1<rows.length&&gallery(rows[i])===previous)continue
    if(previous){
      kinds.add(previous)
      buildGallery(null,rows.slice(start,i+1),previous,items,{},survey,strip)
    }
    start=i
  }
  assert.ok(kinds.size>=10)
  assert.ok(gallery(rows[9105]).bore)
  assert.equal(gallery(rows[6500]),null)
})

test('The spring pool stays level below the banked road',()=>{
  const sets=[],mats={bank:{},verge:vergePalette({},{value:0})}
  let samples=0
  const strip=(_p,block,columns,mat)=>{
    if(mat!==mats.verge.pool)return {}
    for(const r of block)for(const column of columns){
      const [x,h]=column(r)
      assert.ok(x>r.width)
      assert.ok(Math.abs(point(r,x,h)[1]-400.313)<1e-6)
      assert.ok(point(r,r.width,-.032)[1]>400.313)
      samples++
    }
    return {}
  }
  banks(new T.Group(),rows.slice(720,961),mats,{sets,survey},strip)
  assert.ok(samples>10)
})

test('Canopy and rock occlusion remain fixed when the footprint atlas recentres',()=>{
  const mesh=(name,x,z,h)=>{
    const matrix=new T.Matrix4().makeScale(h,h,h).setPosition(x,0,z)
    const sphere=new T.Sphere(new T.Vector3(x,0,z),h)
    return {sphere,mesh:{name,count:1,instanceMatrix:{array:matrix.elements}}}
  }
  const map=new RockContact([mesh('Pass near',72,24,13),mesh('Pass scree',54,-21,3)],{blocks:[]})
  const sample=(x,z,channel)=>{
    const size=map.map.image.width
    const u=Math.floor((x-map.origin.x)*map.origin.z*size)
    const v=Math.floor((z-map.origin.y)*map.origin.z*size)
    return map.data[2*(v*size+u)+channel]
  }
  const read=()=>[sample(72,24,1),sample(78,27,1),sample(54,-21,0)]
  map.update({position:new T.Vector3()})
  const initial=read()
  assert.ok(initial.every(value=>value>55))
  map.update({position:new T.Vector3(96,0,0)})
  assert.deepEqual(read(),initial)
})
