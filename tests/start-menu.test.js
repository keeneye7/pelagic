import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {entrySettings,firstWorld,wantsMenu,routeOrder,routesByGroup} from '../src/launchState.js'
import {modes} from '../src/places.js'
import {en,ko} from '../src/ui.js'
import {Preview} from '../src/preview.js'

test('Home is light, while invitations, bookmarked routes, studios and Korea links retain their entry points',()=>{
  const home=s=>wantsMenu('https://example.org/'+s)
  for(const link of ['','?lang=ko','?lang=en&theme=lagoon','?utm_source=link','?home=1&renderer=webgl2','?home=1&renderer=webgpu'])assert.equal(home(link),true)
  for(const link of ['?studio=fit&rider=Yuna','?team=online','#room=TEST','?korea=01','?route=tokyo','?demo=Yuna','?home=1&renderer=threert','?home=1&renderer=webgpu&route=tokyo'])assert.equal(home(link),false)
})
test('Route filters cover each playable world once with a label and a thumbnail',()=>{
  const all=modes.map((_,i)=>i)
  const sorted=a=>a.toSorted((a,b)=>a-b)
  assert.deepEqual(sorted(routeOrder),all)
  assert.deepEqual(sorted([...routesByGroup.city,...routesByGroup.mountain,...routesByGroup.sky]),all)
  for(const i of all){
    assert.ok(existsSync(new URL('../public/cards/'+i+'.webp',import.meta.url)))
    for(const t of [ko,en])assert.ok(t.modes[i]&&t.info[i])
    for(const intent of ['go','device','team','preview'])assert.equal(firstWorld(intent,i),i)
    for(const intent of ['rider','bike','korea'])assert.equal(firstWorld(intent,i),0)
  }
})
test('Graphics use the game settings schema, discard unexpected fields and respect reduced motion',()=>{
  assert.deepEqual(entrySettings({quality:1,detail:2,reduced:false,sound:false,relight:false,watts:999},'ko',true),
    {quality:1,detail:2,language:'ko',reduced:false,sound:false,relight:false})
  assert.deepEqual(entrySettings({quality:8,language:'unknown'},null,true),
    {quality:4,detail:0,language:'en',reduced:true,sound:true,relight:true})
})
test('Course preview is isolated from a workout and exports only the selected view',()=>{
  for(const i of [0,1,2,3,4]){
    const route=modes[i],s=[146,406,765,17340,24638][i]
    const ui={innerHTML:'',querySelector:()=>({style:{}})}
    let origin
    const g={effects:{},render(ride){assert.ok(Number.isFinite(ride.s+ride.r.y+ride.r.x))}}
    const p=new Preview({g,aud:{active:false},t:ko,ui,budget:{restart(){}},auto:false,
      course:()=>null,done:sample=>{origin=sample},depart:true,focus:{route,s,title:[ko.modes[i],en.modes[i]]}})
    assert.equal(p.duration,24)
    assert.match(ui.innerHTML,/여기서 출발/)
    for(let j=0;j<3;j++){
      p.action('cut-'+j)
      assert.equal(p.ride.mode,route)
      assert.equal(p.ride.time,0)
      assert.equal(origin,undefined)
    }
    p.action('cutPick')
    assert.equal(origin.mode,route)
    assert.equal(origin.s,s+256)
    assert.equal(origin.index,undefined)
    assert.equal(origin.watts,undefined)
    assert.equal(origin.time,undefined)
  }
})
