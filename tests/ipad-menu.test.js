import test from 'node:test'
import assert from 'node:assert/strict'
import {access} from 'node:fs/promises'
import {padHome,preset,rememberMode,revealRoute,savedMode} from '../apple/Web/departure.js'
import {displayModes} from '../apple/Web/pacing.js'
import {ko,en} from '../src/ui.js'
import {modes} from '../src/places.js'

const options={t:ko,mode:1,ride:{skyMode:4,route:{}},paired:false,opts:{quality:3},pad:{supported:false},
  pov:6,top:'',team:'',place:''}
test('iPad home exposes every bundled course directly, localized, without starting a trainer',async()=>{
  const paths=modes.map((_,i)=>new URL('../public/cards/'+i+'.webp',import.meta.url))
  await Promise.all(paths.map(path=>access(path)))
  for(const t of [ko,en])for(const [mode] of modes.entries()){
    const page=padHome({...options,t,mode})
    assert.equal((page.match(/data-action="route\d+"/g)||[]).length,modes.length)
    assert.equal((page.match(/aria-pressed="true"/g)||[]).length,1)
    assert(page.includes('data-action="route'+mode+'" aria-pressed="true" aria-label="'+t.modes[mode]+'"'))
    for(const action of ['korea','cross','routes','options','device','go','prev','next'])
      assert(page.includes('data-action="'+action+'"'))
    assert(page.includes(t.test)&&page.includes(t.pair))
    assert(!page.includes('data-sim=')&&!page.includes('data-action="pair"'))
    assert.match(page,/data-option="pov".*value="6" selected>/)
    assert.match(page,/data-option="weather".*value="4" selected>/)
    assert(!page.includes('undefined'))
  }
})

test('a staged Korean departure keeps its own camera, attribution, course and paired sensor',()=>{
  const korea={title:'국토종주',subtitle:'아라서해갑문 → 아라한강갑문',cameras:['추적','측면','상공'],label:'한국 · 01 / 27',
    credits:'© OpenStreetMap contributors'}
  const page=padHome({...options,mode:12,korea,pov:2,paired:true})
  assert(page.includes(korea.subtitle)&&page.includes(korea.credits)&&page.includes(korea.label))
  assert.match(page,/data-option="koreaView".*value="2" selected>상공/)
  assert.match(page,/data-action="korea-map"/)
  assert.match(page,/data-action="korea-people"/)
  assert.doesNotMatch(page,/aria-pressed="true"|data-action="preview"/)
  assert(page.includes(ko.go)&&page.includes(ko.source))
  const snow=padHome({...options,ride:{skyMode:4,mountain:true,alpine:true,route:{}}})
  assert.match(snow,/data-option="alpinePov"/)
  assert.match(snow,/data-option="rainOn".*value="1" selected>비/)
})

test('only supported MetalFX levels are selectable and the current profile survives formatting',()=>{
  const pad={supported:true,choices:ko=>displayModes(ko,true),mode:4}
  assert.match(padHome({...options,pad}),/data-option="miniPreset".*value="8" selected>FX/)
  assert.doesNotMatch(padHome(options),/FX ·/)
  assert.deepEqual(preset(4,3),{quality:4,metal:0})
  assert.deepEqual(preset(3,3),{quality:3,metal:0})
  assert.deepEqual(preset(7,3),{quality:3,metal:3})
  assert.deepEqual(preset(8,4),{quality:3,metal:4})
  for(const id of [-1,1.1,NaN,8,9])assert.equal(preset(id,3),null)
  assert.equal(preset(5,0),null)
})

test('last world stores one valid id, never a workout or BLE state and tolerates unavailable storage',t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  t.after(()=>old?Object.defineProperty(globalThis,'localStorage',old):delete globalThis.localStorage)
  const data=new Map()
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  assert.equal(savedMode(modes),undefined)
  for(const id of modes){
    rememberMode(id)
    assert.equal(savedMode(modes),modes.indexOf(id))
    assert.deepEqual([...data.values()],[id])
  }
  rememberMode('deleted-world')
  assert.equal(savedMode(modes),undefined)
  globalThis.localStorage=null
  assert.doesNotThrow(()=>rememberMode('tour'))
  assert.equal(savedMode(modes),undefined)
  const rail={querySelector:()=>({offsetLeft:1100,offsetWidth:200}),clientWidth:800}
  revealRoute({querySelector:()=>rail})
  assert.equal(rail.scrollLeft,800)
})
