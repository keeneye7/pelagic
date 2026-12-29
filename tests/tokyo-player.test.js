import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {AtlasRoute} from '../src/atlas/route.js'
import {Session,Meter,sample,keys} from '../threert/src/session.js'
import {palette,palettes,applyTheme,colours} from '../src/themes.js'
import {resolution,supported,TokyoPlayer} from '../src/tokyoPlayer.js'
import {nextPlace,wheelStatus} from '../src/guide.js'
import {Formation} from '../src/formation.js'
const route=new AtlasRoute(JSON.parse(readFileSync(new URL('../public/atlas/tokyo.json',import.meta.url))))

test('Tokyo starts framed for two, cycles all six lenses and handles end-of-terrace guidance',()=>{
  const s=new Session(route,null,{view:70,theme:'unknown',lang:'other'})
  const {ride:r}=s
  assert.equal(s.view,0)
  assert.equal(s.ko,false)
  assert.equal(s.theme,'lagoon')
  assert.equal(s.who,'san')
  assert.equal(supported(r),true)
  assert.equal(wheelStatus(r,true).other,'유나')
  for(let i=0;i<6;i++){
    assert.equal(s.view,i)
    s.action(keys.KeyC)
  }
  s.action(keys.KeyL)
  assert.equal(s.view,0)
  assert.equal(s.ko,true)
  assert.deepEqual(nextPlace(r),{distance:423,name:'Sakura Bridge'})
  s.action('rider')
  assert.equal(wheelStatus(r,true).other,'김산')
  r.seek(r.route.length-42)
  assert.deepEqual(nextPlace(r),{distance:42,name:'End of route'})
  assert.equal(nextPlace(r,true).name,'구간 끝')
  assert.equal(supported({...r,networkRide:true}),false)
  assert.equal(supported({...r,formation:{config:{kind:'group'}}}),false)
  assert.equal(supported({...r,companion:false}),false)
  assert.deepEqual(resolution(902,656),[902,656])
  assert.deepEqual(resolution(4000,2250),[1920,1080])
  assert.deepEqual(resolution(2000,4000),[960,1920])
})

test('Q changes the wheel in front without replacing the running simulation or changing recorded work',()=>{
  const s=new Session(route,{station:2480})
  const {ride:r}=s,f=r.formation
  for(let i=0;i<600;i++)s.step(1/60)
  const record=()=>[r.s,r.ticks,r.wattSum,r.distance,r.joules,r.time,r.crank,r.rpm,r.speed,f.together,f.drafting]
  const before=record()
  assert.ok(r.joules>1800&&f.together>5)
  for(let i=0;i<22;i++){
    s.action(keys.KeyQ)
    assert.equal(s.ride,r)
    assert.equal(s.ride.formation,f)
    assert.equal(s.front,i%2===0)
    assert.equal(f.config.order,s.front?'lead':'follow')
    assert.equal(r.guide.s<r.s,s.front)
    assert.ok(Math.abs(r.guide.s-r.s)>2.8)
    assert.deepEqual(record(),before)
    assert.equal(r.draft,false)
  }
  s.action(keys.Space)
  s.step(1/20)
  assert.deepEqual(record(),before)
  assert.equal(f.swap({...r,networkRide:true}),false)
  assert.equal(new Formation({kind:'group'}).swap(r),false)
})

test('Tokyo changes only the rendering surface and returns to WebGL when the device fails',()=>{
  const player=Object.create(TokyoPlayer.prototype)
  const {ride}=new Session(route,{station:416})
  let draws=0,removed=0,disposed=0
  const controller=new AbortController()
  Object.assign(player,{source:{width:1440,height:842},enabled:true,controller,arrangement:ride.formation,
    canvas:{style:{},remove(){removed++}},player:{draw(){draws++},size(){},dispose(){disposed++}}})
  assert.ok(player.present(ride,0,{pov:0},false))
  ride.formation.swap(ride)
  assert.ok(player.present(ride,.01,{pov:2},false))
  assert.equal(draws,2)
  assert.equal(player.label(false),'ThreeRT')
  const before=console.warn
  try{console.warn=()=>{};player.fallback(new Error('device lost'))}finally{console.warn=before}
  assert.equal(player.present(ride,.02,{},false),false)
  assert.equal(player.label(false),'WebGL')
  assert.equal(controller.signal.aborted,true)
  player.release()
  assert.deepEqual([removed,disposed],[1,1])
})

test('the local meter accepts finite readings and coasts on stale data without falling back to demo watts',()=>{
  const meter=new Meter()
  meter.socket={close(){}}
  for(const raw of ['bad','{}','null','{"watts":null}','{"watts":"220"}','{"watts":-1}',
    '{"watts":80,"cadence":251}','{"watts":4001}','{"watts":50,"cadence":-1}'])
    assert.equal(sample(raw,172),undefined)
  meter.latest=sample('{"watts":213,"cadence":88.5}',252)
  assert.equal(meter.read(252).watts,213)
  assert.equal(meter.read(2051).cadence,88.5)
  assert.deepEqual(meter.read(2053),{source:'meter',watts:0,cadence:null})
  assert.equal(sample('{"watts":0}',0).watts,0)
  const s=new Session(route,{station:3286})
  s.meter=meter
  meter.latest=null
  s.action(keys.KeyM)
  s.action(keys.KeyW)
  for(let i=0;i<50;i++)s.step(.02)
  assert.equal(s.ride.joules,0)
  assert.equal(s.live,false)
  s.action(keys.KeyM)
  assert.equal(meter.socket,null)
  assert.equal(s.watts,0)
})

test('four bilingual palettes are shared by the ride and the native player',()=>{
  const record={}
  const root={setAttribute:(id,val)=>record[id]=val,style:{setProperty:(id,val)=>record[id]=val}}
  assert.equal(palette('constructor'),'lagoon')
  assert.equal(palettes.length,4)
  for(const theme of palettes){
    assert.equal(applyTheme(theme,root),theme)
    assert.equal(record['data-theme'],theme)
    for(const prop of ['ink','primary','panel','detail'])assert.match(record['--'+prop],/^#[a-f0-9]{6}$/)
    assert.notEqual(colours[theme].label[0],colours[theme].label[1])
  }
})

test('Tokyo limits cold driver stalls to a bounded window in a local demo',()=>{
  const player=Object.create(TokyoPlayer.prototype)
  player.release()
  assert.equal(player.rideDelta(1.3,true),1.3)
  player.progress=['open',0]
  assert.equal(player.rideDelta(.13,true),.13)
  assert.equal(player.rideDelta(1.3,false),1.3)
  assert.equal(player.rideDelta(5.1,true),5.1)
  player.progress=['tiles',.5]
  assert.equal(player.label(false),'ThreeRT 40%')
  assert.equal(player.rideDelta(2.06,true),0)
  player.progress=['compile',.5]
  assert.equal(player.label(true),'ThreeRT 90%')
  assert.equal(player.rideDelta(2.12,true),0)
  player.progress=['frame',1]
  assert.equal(player.label(true),'ThreeRT 99%')
  assert.equal(player.rideDelta(3.9,true),3.9)
  player.release()
  player.progress=['tiles',.85]
  player.active=true
  assert.equal(player.rideDelta(1.3,true),1.3)
  player.active=false
  assert.equal(player.rideDelta(1.3,true),0)
})
