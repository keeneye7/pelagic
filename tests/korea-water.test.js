// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Basins,waterEdges} from '../src/korea/places/basin.js'
import {Shore} from '../src/korea/places/terrain.js'
import {windMap} from '../src/korea/places/ripples.js'
import {Water} from '../src/korea/places/water.js'
import {mapped} from '../tools/korea/places/check-sightlines.mjs'

const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]]
test('Basin levels omit dry islands, bridge decks and adjacent unrelated water',()=>{
  const width=25,height=11
  const p={grid:Array.from({length:width*height},(_,k)=>{
    const x=k%width,y=Math.floor(k/width)
    if(x<=2)return 0
    if((x===7&&y===3)||(x>5&&x<10&&y>3&&y<8))return 101
    return x<=12?12:32
  }),width,height,n:0,x:0,dx:100,water:[
    {kind:'sea',rings:[box(-50,-50,250,1050)]},
    {kind:'river',rings:[box(250,-50,1250,1050),box(550,350,950,750)]},
    {kind:'lake',rings:[box(1300,0,2300,1000)]}
  ]}
  const shore=new Shore(p),basins=new Basins(p,shore)
  assert.equal(shore.kind(700,-500),undefined)
  assert.equal(shore.kind(300,-500),'river')
  assert.ok(basins.level(1,700,-300,101)<1)
  assert.equal(basins.level(2,1500,-600,0),32-.87)
  assert.equal(basins.level(2,1800,-200,0),32-.87)
  assert.equal(basins.level(0,0,0,0),0)
  assert.equal(p.grid[7+3*width],101)
})

test('Nakdong estuary uses a low water plane at the barrage in spite of DEM roof returns',()=>{
  const {pack,route}=mapped('kr-cross-27')
  const shore=new Shore(pack),basins=new Basins(pack,shore)
  const r=route.sample(27245,true,true)
  let count=0
  for(const ahead of [86,250,585])for(const side of [0,45,95,175,350,650,900,1140]){
    const x=r.x+r.dx*ahead+r.dn*side,z=r.z-r.dn*ahead+r.dx*side
    const span=shore.spans(z).find(([a,b])=>x>=a&&x<b)
    if(span?.[2]!=='river')continue
    const level=basins.level(span[3],x,z,30)
    assert.ok(level>=0&&level<.95,level)
    count++
  }
  assert.ok(count>=12)
})

test('Shore triangles keep the wet mask and do not interpolate a nearby cliff into the water',()=>{
  const wave=new Float32Array([0,3,0, 1,54,0, 0,5,1, 1,160,1])
  const wet=new Float32Array([1,1,0,0,1,1,0,0])
  waterEdges(wave,wet,2,[0,1,2,3])
  assert.deepEqual(Array.from(wave.filter((_,i)=>i%3===1)),[3,4,5,4])
  assert.deepEqual(Array.from(wet),[1,1,0,1,1,1,0,1])
})

test('The periodic wind texture is shared on the CPU. Each streaming district owns its sampler',()=>{
  const a=windMap(),b=windMap()
  assert.notEqual(a,b)
  assert.equal(a.image.data,b.image.data)
  assert.equal(a.image.data.length,65536)
  assert.equal(a.minFilter,T.LinearMipmapLinearFilter)
  for(const channel of [0,1,2,3]){
    const field=a.image.data.filter((_,i)=>i%4===channel)
    assert.ok(Math.abs(field.reduce((sum,v)=>sum+v,0)/field.length-127.5)<1.1)
    assert.ok(Math.max(...field)-Math.min(...field)>160)
  }
  const clock={value:0},quality={value:0}
  const water=new Water({finishes:{uniforms:{krTime:clock,krCivil:quality}}})
  const program={...T.ShaderLib.basic,uniforms:{}}
  water.material.onBeforeCompile(program)
  assert.equal(program.uniforms.krWaterDetail,quality)
  assert.equal(program.uniforms.krTime,clock)
  assert.equal(program.uniforms.krWind.value,water.wind)
  let count=0
  water.wind.addEventListener('dispose',()=>count++)
  water.dispose()
  assert.equal(count,1)
  a.dispose();b.dispose()
})
