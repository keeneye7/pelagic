import test from 'node:test'
import assert from 'node:assert/strict'
import {ko,en} from '../src/ui.js'
import {PadTrainer,updatePowerPanel} from '../apple/Web/power.js'
import {Trainer} from '../src/trainer.js'

function exercise(){
  let time=1200
  const sent=[]
  const link=new PadTrainer(null,{postMessage:e=>sent.push(e)},()=>time,()=>time)
  const rx=(type,body={})=>link.receive({type,session:link.version,at:time,...body})
  const signal=()=>rx('measurement',{source:'CPS',bytes:[0,0,199,0]})
  const advance=ms=>time+=ms
  function connect(){
    link.connect()
    rx('selected',{name:'Local sensor'})
    rx('ready')
    signal()
    rx('simulation')
  }
  return {link,sent,rx,signal,advance,connect}
}
const hill={route:{},r:{grade:7,trail:1,surf:0,air:0}}

test('iPad starts with no scan, ignores unrelated sessions and shares web measurement parsing',()=>{
  const {link,sent,rx,connect,advance}=exercise()
  assert.deepEqual(sent,[])
  connect()
  assert.equal(link.control.enabled,false)
  link.control.start();link.control.update(hill)
  assert.deepEqual(sent.map(x=>x.op),['pick'])
  const web=new Trainer(null,{},link.clock)
  web.set('waiting')
  web.feed('CPS',Uint8Array.of(0,0,199,0))
  const bytes=[68,0,4,0,172,0,201,0]
  rx('measurement',{source:'FTMS',bytes})
  web.feed('FTMS',new Uint8Array(bytes))
  assert.deepEqual(link.read(),web.read())
  assert.equal(link.read().cadence,86)
  advance(2500)
  rx('measurement',{source:'CPS',bytes:[0,0,230,0],session:0})
  rx('measurement',{source:'CPS',bytes:[0,0,230,0],at:1200})
  assert.equal(link.read().valid,false)
  link.control.enabled=true;link.control.start()
  assert.equal(link.control.busy,false)
  assert.ok(!sent.some(x=>x.op==='start'))
})

test('iPad asks for terrain only on opt-in and waits for release before disconnect',async()=>{
  const {link,sent,rx,connect,advance}=exercise()
  connect()
  link.control.enabled=true
  link.control.start()
  rx('control',{state:'live',grade:34})
  assert.equal(link.control.sent.grade,.34)
  for(let i=0;i<20;i++){link.control.update(hill);advance(50)}
  const frames=sent.filter(e=>e.op==='terrain')
  assert.equal(frames.length,4)
  for(const item of frames){
    assert.ok(item.grade>0&&item.grade<=300)
    assert.equal(item.rolling,58)
    assert.equal(item.wind,32)
  }
  const closing=link.disconnect()
  assert.equal(sent.at(-1).op,'stop')
  rx('control',{state:'live',grade:67})
  assert.ok(link.connected)
  assert.equal(link.control.state,'stopping')
  rx('control',{state:'off',disarmed:true,grade:0})
  await closing
  assert.equal(sent.at(-1).op,'disconnect')
  assert.equal(link.device,null)
  assert.equal(link.releaseIssue,false)
})

test('iPad handle release failure, reconnect and stale power without rearming',async()=>{
  const {link,sent,rx,connect,advance}=exercise()
  connect()
  link.control.enabled=true;link.control.start()
  rx('control',{state:'live'})
  advance(2510);link.control.update(hill)
  assert.equal(link.control.state,'stopping')
  rx('control',{state:'failed',reason:'release',disarmed:true})
  assert.ok(link.releaseIssue)
  rx('failed',{reason:'disconnected',uncertain:true})
  assert.equal(link.state,'lost')
  link.connect(true)
  assert.equal(sent.at(-1).op,'reconnect')
  rx('selected',{name:'Local sensor'})
  rx('ready');rx('simulation')
  assert.equal(link.control.enabled,false)
  assert.equal(link.read().valid,false)
  assert.equal(sent.filter(x=>x.op==='start').length,1)
})

test('iPad a disconnect during release never resumes a pending ride',async()=>{
  const {link,sent,rx,connect}=exercise()
  connect()
  link.control.enabled=true;link.control.start()
  const waiting=link.control.stop()
  link.control.start()
  rx('failed',{reason:'disconnected',uncertain:true})
  await waiting
  assert.ok(link.releaseIssue)
  assert.equal(link.state,'lost')
  assert.equal(sent.filter(x=>x.op==='start').length,1)
})

test('delayed native samples retain capture age, reject reordering and expire at exactly 2.5 s',()=>{
  const {link,rx,advance,connect}=exercise()
  connect()
  advance(2270)
  rx('measurement',{source:'CPS',bytes:[0,0,201,0],at:link.wall()-780})
  assert.deepEqual(link.read(),{watts:201,cadence:null,valid:true,age:780,source:'CPS',lost:false})
  const before=link.received
  for(const at of [link.wall()-900,link.wall()-2500,link.wall()+251,undefined,NaN,Infinity]){
    rx('measurement',{source:'CPS',bytes:[0,0,222,0],at})
  }
  assert.equal(link.received,before)
  // Separately aged FTMS cadence can still accompany the CPS wattage.
  rx('measurement',{source:'FTMS',bytes:[68,0,4,0,172,0,192,0],at:link.wall()-1200})
  assert.equal(link.read().cadence,86)
  assert.equal(link.read().watts,201)
  advance(1300)
  assert.equal(link.read().cadence,null)
  advance(419)
  assert.equal(link.read().valid,true)
  advance(1)
  assert.equal(link.read().valid,false)
  assert.equal(link.read().watts,0)
})

test('valid zero power and a slow WebKit queue do not imitate a loss or inflate freshness',()=>{
  const {link,rx,advance,connect}=exercise()
  connect()
  for(let i=0;i<48;i++){
    advance(1000)
    rx('measurement',{source:'CPS',bytes:[0,0,0,0],at:link.wall()-740})
    assert.equal(link.read().watts,0)
    assert.equal(link.read().age,740)
    assert.equal(link.read().valid,true)
    assert.equal(link.signalGap,false)
  }
  assert.equal(link.recovering,false)
})

test('a real signal gap between callbacks survives a new packet and cannot rearm FTMS',()=>{
  const {link,rx,advance,connect,signal,sent}=exercise()
  connect()
  link.control.enabled=true
  link.control.start()
  rx('control',{state:'live'})
  advance(2500)
  signal()
  assert.equal(link.signalGap,true)
  assert.equal(link.recovering,true)
  link.control.disable()
  rx('control',{state:'off',disarmed:true})
  rx('measurement',{source:'FTMS',bytes:[68,0,4,0,172,0,192,0]})
  advance(200)
  rx('measurement',{source:'FTMS',bytes:[4,0,4,0,172,0]})
  assert.equal(link.recovering,true)
  signal()
  assert.equal(link.recovering,false)
  assert.equal(link.signalGap,true)
  link.control.start()
  assert.equal(sent.filter(x=>x.op==='start').length,1)
  assert.equal(link.control.enabled,false)
})

test('paused trainer never swaps the tap targets on a short recovery, release or repeated outage',()=>{
  const {connect,signal,advance,link}=exercise()
  const button=()=>({setAttribute(key,value){this[key]=value},lastChild:{}})
  const play=button(),device=button(),status={}
  const row={dataset:{},querySelector:key=>key.includes('resume')?play:key.includes('device')?device:status}
  const host={querySelector:()=>row}
  const refresh=(locked=false)=>updatePowerPanel(host,link,ko,true,'stale',locked)
  connect()
  advance(2501)
  refresh()
  assert(play.disabled)
  assert.equal(device['aria-label'],ko.again)
  assert.equal(status.textContent,ko.stale)
  signal()
  refresh()
  assert(play.disabled)
  assert.equal(status.textContent,ko.waiting)
  assert.equal(device.lastChild.textContent,ko.again)
  advance(250)
  signal()
  refresh(true)
  assert(play.disabled)
  refresh()
  assert(!play.disabled)
  assert.equal(play['aria-label'],ko.play)
  assert.match(status.textContent,/직접 재개/)
  advance(3000)
  updatePowerPanel(host,link,en,false,'stale')
  assert(play.disabled)
  assert.equal(device.lastChild.textContent,en.again)
  link.set('lost')
  refresh()
  assert.equal(status.textContent,ko.disconnected)
  assert.equal(updatePowerPanel({querySelector:()=>null},link,ko,true,'stale'),false)
})
