import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cameraCount} from '../src/riderCamera.js'
import {GrandTour} from '../src/tour.js'
import {Descent} from '../src/descent.js'
import {Powder} from '../src/powderLine.js'
import {Ride} from '../src/ride.js'
import {readPlace,writePlace,bookmark,atMarker} from '../src/places.js'

const bytes=name=>Uint8Array.from(readFileSync(new URL('../public/'+name,import.meta.url))).buffer
const worlds={
  pass:new Descent(new Float32Array(bytes('bernard/road.bin'))),
  powder:new Powder(bytes('verbier/arcs.bin'))
}
function memory(){
  const data=new Map()
  return {getItem:key=>data.get(key)??null,setItem:(key,v)=>data.set(key,v),removeItem:key=>data.delete(key)}
}

test('Save the location across three tours without persisting a workout or switching the chosen season',()=>{
  const source=new GrandTour(worlds),storage=memory()
  for(let i=0;i<21;i++){
    if(source.powder)source.route.storm=!source.route.storm
    else if(source.mountain)source.route.snow=!source.route.snow
    source.seek(source.current.start+275.75)
    source.step(.75,{watts:288,cadence:80,source:'bluetooth'})
    source.skyMode=i%4
    const p=bookmark(source,'tour',i%cameraCount,i*23.7)
    assert.ok(writePlace(p,storage))
    const q=readPlace(storage)
    assert.deepEqual(q,p)
    for(const name of Object.keys(q)){
      assert.ok(['v','mode','s','pov','clock','light','lap','leg','snow','storm'].includes(name))
    }
    const restored=atMarker(new GrandTour(worlds),q)
    assert.equal(restored.lap,Math.floor(i/7))
    assert.equal(restored.leg,i%7)
    assert.equal(restored.s,source.s)
    assert.equal(restored.skyMode,i%4)
    assert.equal(restored.startView,p.pov)
    assert.equal(restored.speed,0)
    assert.equal(restored.joules,0)
    assert.equal(restored.distance,0)
    assert.equal(restored.samples.length,0)
    assert.equal(restored.events.length,0)
    if(source.powder)assert.equal(restored.route.storm,p.storm)
    else if(source.mountain)assert.equal(restored.route.snow,p.snow)
    source.changeLeg()
    restored.changeLeg()
    assert.equal(restored.s,source.s)
    assert.equal(restored.startView,undefined)
  }
  assert.equal(writePlace(null,storage),true)
  assert.equal(readPlace(storage),null)
})

test('Private or corrupt storage leaves the default start available',()=>{
  const denied={getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}}
  assert.equal(readPlace(denied),null)
  assert.equal(writePlace({},denied),false)
  const valid=bookmark(new GrandTour(worlds),'tour',0,0)
  for(const values of [{v:7},{mode:'bogus'},{lap:-3},{leg:7},{pov:cameraCount},{light:'1'},{s:-1},{clock:1e200}]){
    const storage=memory()
    writePlace({...valid,...values},storage)
    assert.equal(readPlace(storage),null)
  }
  const ride=new GrandTour(worlds)
  atMarker(ride,{...valid,lap:2,leg:4,s:1e8})
  assert.equal(ride.lap,0)
  assert.equal(ride.leg,0)
  assert.equal(ride.s,0)
})

test('Restore the explicit season and render time on an independent ride',()=>{
  const storage=memory()
  const r=new Ride({route:worlds.powder,mode:'powder',start:7174})
  r.route.storm=false
  writePlace(bookmark(r,'powder',1,9285.45),storage)
  r.route.storm=true
  const p=readPlace(storage)
  assert.equal(p.clock,9285.45)
  const result=atMarker(new Ride({mode:'powder',route:r.route}),p)
  assert.equal(result.route.storm,false)
  assert.equal(result.s,7174)
  assert.equal(result.startView,1)
})
