import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {Ride} from '../src/ride.js'
import {stepForDisplay} from '../src/displayPose.js'

// Exercise the same controller as the static player, including its fixed-step
// simulation, pause UI transitions and document lifecycle listeners.
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8')
function section(first,next){
  const start=main.indexOf(first),end=main.indexOf(next,start)
  assert.ok(start>=0&&end>start)
  return main.slice(start,end)
}
const controller=[
  section('function pause(','function save('),
  section("document.addEventListener('visibilitychange'",'function refreshDetail('),
  section('function playing(','// Keep the WebKit display loop'),
  section('function draw(now)','function failure(').replace('import.meta.env.DEV','false')
].join('\n')
const noop=()=>{}
function harness(){
  let time=1200
  const on={},addEventListener=(k,cb)=>{on[k]=cb}
  const a={screen:'ride',panel:'',pad:null,previous:time,previewSession:null,
    timeUnder:0,style:{querySelector:()=>({})},
    sourceError:'',hardware:false,hidden:false,switchingGraphics:false,storageNote:'',
    document:{hidden:false,addEventListener},addEventListener,performance:{now:()=>time},
    isStart:()=>false,budget:{restart:noop},uiTime:0,lastUi:0,demo:180,opts:{quality:1},
    aud:{stop:noop,update:noop,accent:noop,unlock:noop},g:{render(){a.renders++},prepareLeg:noop,clock:0},
    nextFrame(){a.requests++},controls:noop,show(name){a.panel=name},hidePanel(){a.panel=''},
    trainer:{connected:true,read:()=>({valid:true,watts:210}),control:{
      stop:noop,disable(){a.released=true}},disconnect(){a.offline=true}},
    client:{pause(){a.leftRoom=true}},pressed:new Set(),resetInput:noop,readings:noop,
    ride:new Ride(),stepForDisplay,requests:0,renders:0}
  runInNewContext(controller,a)
  return Object.assign(a,{on,frame(ms,lag=0){time+=ms;a.draw(time-lag)}})
}
const totals=a=>[a.ride.ticks,a.ride.joules,a.ride.distance,a.ride.samples.length,a.uiTime]
test('A visible solo ride drops repeated Safari display gaps without a pause, jump or phantom workout',()=>{
  const a=harness(),b=harness()
  for(const gap of [1250,1650,2210,1001,12000]){
    a.frame(100);b.frame(100)
    const before=totals(a),rendered=a.renders,requested=a.requests
    a.frame(gap)
    assert.equal(a.screen,'ride')
    assert.equal(a.panel,'')
    assert.equal(a.renders,rendered)
    assert.equal(a.requests,requested+1)
    assert.deepEqual(totals(a),before)
    a.frame(100);b.frame(100)
    assert.deepEqual(totals(a),totals(b))
  }
  assert.equal(a.ride.time,1)
  assert.ok(Math.abs(a.ride.joules-180)<1e-8)
})
test('A queued callback cannot rewind the start or resume time, or make the next frame a second stall',()=>{
  const a=harness()
  a.frame(1400,340)
  a.frame(10,355)
  a.frame(90)
  assert.equal(a.ride.ticks,12)
  a.pause();a.frame(3000)
  a.resume();a.frame(10,1180)
  assert.equal(a.ride.ticks,12)
  a.frame(90)
  assert.equal(a.ride.ticks,24)
  assert.equal(a.panel,'')
})
test('A real one-second interval is still a full second of local riding',()=>{
  const a=harness()
  a.frame(1000)
  assert.equal(a.ride.ticks,120)
  assert.equal(a.panel,'')
})
test('Manual pause, visibility loss and Safari pagehide each require explicit resume',()=>{
  for(const action of ['manual','visibilitychange','pagehide']){
    const a=harness()
    a.frame(50)
    const before=totals(a)
    if(action==='manual')a.pause()
    else if(action==='pagehide'){a.on.pagehide();assert.equal(a.offline,true)}
    else{
      a.document.hidden=true;a.on.visibilitychange()
      a.frame(2000)
      a.document.hidden=false;a.on.visibilitychange()
    }
    a.frame(3200);a.frame(17)
    assert.equal(a.screen,'paused')
    assert.equal(a.panel,'pause')
    assert.deepEqual(totals(a),before)
    a.resume();a.frame(100)
    assert.equal(a.ride.ticks,18)
  }
})
test('The local display rule never keeps a trainer, live room or native ride running through a stale frame',()=>{
  for(const kind of ['trainer','network','native']){
    const a=harness()
    if(kind==='trainer')a.hardware=true
    if(kind==='network')a.ride.networkRide=true
    if(kind==='native')a.pad={rideDelta:dt=>dt,riding:noop}
    a.frame(1250)
    assert.equal(a.screen,'paused')
    assert.equal(a.ride.time,0)
    assert.equal(a.sourceError,kind==='native'?'display':'stale')
    if(kind==='trainer')assert.equal(a.released,true)
    if(kind==='network')assert.equal(a.leftRoom,true)
  }
})
