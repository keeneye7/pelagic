// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {mapped} from '../tools/korea/places/check-sightlines.mjs'
import {streetAudit} from '../tools/korea/places/check-streets.mjs'
import {District} from '../src/korea/places/index.js'
import {Streets} from '../src/korea/places/streets.js'

function district(key,run){
  const {route,doc,data,seoul,pack}=mapped(key)
  const d=new District(new Group(),route,doc,data,seoul,pack)
  try{run(d,d.ctx)}finally{d.dispose()}
}

test('Street inventory is supported by the exact source ways and keeps every footprint clear',()=>{
  const expected=JSON.parse(readFileSync(new URL('../docs/korea/streets.json',import.meta.url)))
  const report=streetAudit()
  assert.deepEqual(report,expected)
  assert.equal(report.sourceNodes,1995)
  assert.equal(report.matchingJunctionReferences,374)
  assert.ok(report.minClearRadius>7.03)
  assert.equal(Object.keys(report.placed).length,9)
})

test('Only an actual node on the route can mark a crossing, and through roads cannot promote signals to a cycleway',()=>{
  district('city',(_,ctx)=>{
    const street=ctx.street
    const row=street.junctions.find(p=>p.paint&&Math.abs(p.s-1823)<2)
    assert.ok(row)
    const ref=ctx.pack.street.find(p=>p[0]===row.node)
    const clone=street=>new Streets({...ctx,pack:{...ctx.pack,street}})
    const orphan=clone([ref.slice(0,7)])
    assert.equal(orphan.junctions.length,0)
    const adjacent=clone([[...ref.slice(0,3),'traffic_signals',0,ref[5],'cycleway',row.source]])
    assert.equal(adjacent.items.length,0)
    const sample=Object.freeze([0,0,9,0])
    assert.deepEqual(street.paint(row.s,sample),[1,0,9,0])
    assert.equal(street.paint(row.s-6,sample),sample)
    assert.equal(street.paint(row.s+6,sample),sample)
    assert.equal(sample[0],0)
  })
  for(const key of ['river','seoulwest','kr-cross-03'])district(key,(_,ctx)=>{
    assert.ok(!ctx.street.items.some(p=>p.kind==='bus_stop'||p.kind==='traffic_signals'))
    for(const s of [...ctx.river.tread,ctx.river.zebra]){
      const saved=ctx.river.paint(s)
      assert.equal(ctx.street.paint(s,saved),saved)
    }
  })
})

test('Mapped exit 2 stays on the correct side, and an unnumbered entry never receives a made-up number',()=>{
  district('city',(d,{street,pack,route})=>{
    const item=street.items.find(p=>p.kind==='subway_entrance'&&Math.abs(p.s-1814)<2)
    assert.equal(item.detail,2)
    assert.ok(item.lane>0&&item.offset>0)
    assert.ok(street.occupied(item.s,1))
    assert.ok(street.items.some(p=>p.kind==='subway_entrance'&&!p.detail))
    for(const p of street.items.filter(p=>p.kind==='subway_entrance'||p.kind==='bus_stop')){
      assert.equal(pack.street.find(r=>r[0]===p.node)[4],p.detail)
    }
    const profile=route.sample(item.s,true,true)
    d.update(item.s,null,false,12)
    const compact=d.furniture.batch.count
    d.update(item.s,null,true,12)
    assert.ok(compact<d.furniture.batch.count)
    assert.deepEqual(route.sample(item.s,true,true),profile)
  })
})

test('Survey roof heights stay in the game world through tile shifts, and compact display skips the texture upload',()=>{
  district('city',(d,{sunprint})=>{
    d.update(1798,null,false)
    assert.equal(sunprint.roofs.version,0)
    d.update(1798,null,true,0,null,false)
    assert.equal(sunprint.roofs.version,0)
    d.update(1798,null,true)
    assert.equal(sunprint.roofs.version,1)
    const prior=sunprint.heights.slice()
    const anchor=sunprint.anchor.value.clone()
    d.update(1798.1,null,true)
    assert.equal(sunprint.roofs.version,1)
    d.update(1830,null,true)
    assert.equal(sunprint.roofs.version,2)
    const {x,y}=sunprint.anchor.value.clone().sub(anchor)
    const n=sunprint.roofs.image.width
    let samples=0
    for(let j=60;j<n-60;j++)for(let i=60;i<n-60;i++){
      const a=prior[j*n+i]
      assert.equal(a,sunprint.heights[(j-y)*n+i-x])
      if(a>0)samples++
    }
    assert.ok(samples>1000)
  })
})

test('The clear-day northern skyline keeps the measured hilltop while the pavement stays on the conditioned profile',()=>{
  district('city',(d,{route})=>{
    const r=route.sample(2060,true,true)
    const x=r.x+r.dx*2700,z=r.z-r.dn*2700
    const peak=d.terrain.surface(x,z,null).h
    assert.ok(peak>260)
    assert.equal(d.terrain.raw(x,z),peak)
    assert.ok(d.terrain.surface(r.x,r.z,null).h<r.y)
  })
})
