import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Descent} from '../src/descent.js'
import {Powder} from '../src/powderLine.js'
import {AtlasRoute,atlasNames} from '../src/atlas/route.js'
import {Route} from '../src/route.js'
import {Freeride} from '../src/trailLine.js'
import {gazeState,readAhead,response,exchange} from '../src/riderGaze.js'

const read=name=>readFileSync(new URL('../public/'+name,import.meta.url))
const bytes=name=>Uint8Array.from(read(name)).buffer
const pass=new Descent(new Float32Array(bytes('bernard/road.bin')))
const powder=new Powder(bytes('verbier/arcs.bin'))
function gaze(route,s,speed=13,reduced=false,turns=0,flying=0){
  const r=route.sample(s)
  return readAhead(gazeState(),{route,r,s,speed,flying},{x:r.pitch,y:r.yaw+2*Math.PI*turns,z:r.bank},reduced)
}

test('eyes lead the neck into both hairpins, and equivalent headings agree',()=>{
  for(const [s,sign] of [[3958,-1],[3869,1]]){
    const look=gaze(pass,s),quiet=gaze(pass,s,13,true),wrapped=gaze(pass,s,13,false,2)
    assert.ok(look.turn*sign>.38)
    assert.ok(look.eyeX*sign<0)
    assert.ok(Math.abs(quiet.turn)<.3*Math.abs(look.turn))
    for(const k of ['turn','rise','level','eyeX','eyeY'])assert.ok(Math.abs(wrapped[k]-look[k])<1e-10)
    assert.deepEqual(gaze(pass,s),look)
  }
})

test('no sight line across a lift, cut or new snow run',()=>{
  for(const route of [pass,powder]){
    const stops=route===pass?[pass.length]:powder.arcs.map(a=>a.start+a.size)
    for(const end of stops){
      const spy={sample(s){assert.ok(s<end);return route.sample(s)},length:route.length}
      const r=route.sample(end-1)
      const look=readAhead(gazeState(),{route:spy,r,s:end-1,speed:24},{x:r.pitch,y:r.yaw,z:r.bank})
      assert.ok(look.weight<.2)
      assert.equal(gaze(route,end-.03,24).weight,0)
    }
  }
})

test('a straight landing below the rider lowers the gaze, and the studio clears it',()=>{
  const route={sample:s=>({s,x:0,z:-s,y:0,pitch:0,yaw:0,bank:0})}
  const o=gaze(route,0,18,false,0,2)
  assert.ok(o.rise<-.02)
  const neutral=gaze(route,0,0)
  assert.equal(neutral.weight,0)
  assert.deepEqual(readAhead(o,{speed:29},{}),neutral)
  assert.equal(gaze(route,5,18).turn,0)
})

test('the view stays bounded on roads, trails, snow, water and all five mapped worlds',()=>{
  const routes=[pass,powder,new Freeride(),new Route('voyage'),
    ...atlasNames.map(id=>new AtlasRoute(JSON.parse(read('atlas/'+id+'.json'))))]
  for(const route of routes){
    for(let s=0;s<(route.length||42000);s+=11.3){
      const look=gaze(route,s,20)
      assert.ok(Math.abs(look.turn)<=.426&&Math.abs(look.rise)<=.132&&Math.abs(look.level)<=.124)
      assert.ok(Math.abs(look.eyeX)<=.34&&Math.abs(look.eyeY)<=.183)
    }
  }
})

test('a local pair glances in sequence on clear straights, without changing simulation state',()=>{
  const r=Object.freeze({yaw:0,pitch:0,bank:0,curvature:0})
  const route=Object.freeze({sample:()=>r})
  const guide=Object.freeze({s:28.41,lane:-.67})
  const riding=Object.freeze({r,route,s:28,lane:.67,speed:7,formation:{},guide})
  const a=response(),b=response()
  function tick(t,patch={},active=true){
    exchange(a,b,Object.freeze({...riding,time:t+3.62,...patch}),active)
  }
  tick(.079)
  assert.ok(a.eyes<-.58&&Math.abs(a.turn)<.002)
  assert.equal(Math.abs(b.eyes),0)
  tick(.728)
  assert.ok(a.turn>.58&&a.eyes<-.4&&b.turn<-.52&&b.eyes>.42&&a.smile>b.smile)
  assert.equal(b.route,route)
  tick(.978)
  assert.ok(b.nod<-.078)
  tick(2.3)
  assert.equal(a.turn,0)
  assert.equal(b.smile,0)
  tick(.61,{guide:{s:28.52,lane:2.16}})
  assert.ok(a.turn<0&&b.turn>0)
  for(const patch of [{speed:.52},{speed:21},{lean:.52},{steer:1},{flying:1},{formation:null},{guide:{...guide,s:30}},
    {guide:{...guide,lane:.41}},{r:{...r,curvature:.12}},{route:{sample:()=>({...r,pitch:-.37})}},
    {r:{...r,powder:true}},{r:{...r,water:1}},{networkRide:true},{extreme:true}]){
    tick(.79,patch)
    for(const cue of [a,b])assert.ok(!cue.eyes&&!cue.nod&&!cue.turn&&!cue.smile)
  }
  tick(.77,{},false)
  assert.deepEqual(a,response())
  assert.deepEqual(b,response())
})
