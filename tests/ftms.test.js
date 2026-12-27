import test from 'node:test'
import assert from 'node:assert/strict'
import {Trainer,indoorBike,cyclingPower,CPS,POWER,FTMS,BIKE} from '../src/trainer.js'
import {Simulation,simulation,loadingFor,supportsSimulation,FEATURE,CONTROL,STATUS} from '../src/ftms.js'
const packet=(...bytes)=>new DataView(new Uint8Array(bytes).buffer)
const bit13=packet(0,0,0,0,0,32,0,0)
const scene=(grade,snow=false)=>({r:{grade,air:0,surf:0,trail:0},route:{snow}})
const asyncTick=()=>new Promise(resolve=>setImmediate(resolve))
class Characteristic extends EventTarget{
  constructor(read){
    super();this.properties={notify:true,indicate:true,write:true}
    this.read=read;this.commands=[];this.notifications=false
    this.onWrite=op=>this.emit(0x80,op,1)
  }
  async readValue(){return this.read}
  async startNotifications(){this.notifications=true;return this}
  async writeValueWithResponse(v){
    assert.equal(this.notifications,true)
    this.commands.push(Array.from(v))
    return this.onWrite(v[0],v)
  }
  emit(...bytes){this.value=packet(...bytes);this.dispatchEvent(new Event('characteristicvaluechanged'))}
}
function harness(t,features=bit13){
  let time=0
  const cps=new Characteristic(),indoor=new Characteristic(),point=new Characteristic(),status=new Characteristic()
  const fake=new EventTarget()
  const chars=new Map([[FEATURE,new Characteristic(features)],[POWER,cps],[BIKE,indoor],[CONTROL,point],[STATUS,status]])
  const service={getCharacteristic:async id=>chars.get(id)}
  fake.name='KICKR test'
  fake.gatt={
    connected:false,async connect(){this.connected=true;return this},
    async getPrimaryService(id){assert.ok(id===CPS||id===FTMS);return service},
    disconnect(){this.connected=false;fake.dispatchEvent(new Event('gattserverdisconnected'))}
  }
  const bt={requestDevice:async()=>fake}
  const trainer=new Trainer(null,bt,()=>time)
  t.after(()=>trainer.disconnect())
  return {trainer,cps,indoor,point,status,fake,advance:n=>{time+=n}}
}
test('CPS handles optional fields before the crank, wrap, repeated samples and stale cadence',()=>{
  const a=cyclingPower(packet(53,0,200,0,4,8,1,1,2,3,4,5,6,255,255,0,254),null,0)
  assert.deepEqual(a.crank,{count:65535,stamp:65024,at:0,cadence:null})
  const b=cyclingPower(packet(32,0,32,1,0,0,0,1),a.crank,750)
  assert.equal(b.cadence,80)
  const c=cyclingPower(packet(32,0,0,0,0,0,0,1),b.crank,1050)
  assert.equal(c.cadence,80)
  assert.equal(cyclingPower(packet(32,0,0,0,0,0,0,1),c.crank,3300).cadence,0)
  assert.equal(cyclingPower(packet(0,0,239,255)).watts,0)
  assert.equal(cyclingPower(packet(0,0,0,17)).watts,null)
})
test('FTMS skips variable fields, absent speed, negative power and partial data',()=>{
  assert.deepEqual(indoorBike(packet(126,0,156,9,0,0,181,0,0,0,1,2,3,4,0,234,0)),{watts:234,cadence:90.5})
  assert.deepEqual(indoorBike(packet(65,0,228,255)),{watts:0,cadence:null})
  assert.deepEqual(indoorBike(packet(5,0,160,0)),{watts:null,cadence:80})
  assert.equal(indoorBike(packet(69,0,0,0,0)),null)
  assert.equal(indoorBike(packet(65,1,0,0)),null)
  assert.equal(cyclingPower(packet(64,0,1,0)),null)
  for(let i=0;i<28;i++){
    const truncated=new Uint8Array(i).fill(255)
    assert.doesNotThrow(()=>{cyclingPower(truncated);indoorBike(truncated)})
  }
})
test('Only bit 13 of the second feature field authorizes simulation capability',()=>{
  assert.ok(supportsSimulation(bit13))
  assert.equal(supportsSimulation(packet(0,32,0,0,0,0,0,0)),false)
  assert.equal(supportsSimulation(packet(0,0,0,0,0,32,0)),false)
})
test('Signed grade and both resistance coefficients have bounded wire encodings',()=>{
  assert.deepEqual([...simulation(-1.28,50,31)],[17,0,0,128,255,50,31])
  assert.deepEqual([...simulation(-20,1000,0)],[17,0,0,106,255,84,23])
  assert.deepEqual([...simulation(45,-1,800)],[17,0,0,44,1,40,36])
  assert.deepEqual([...simulation(NaN,NaN,NaN)],[17,0,0,0,0,40,32])
  assert.ok(loadingFor(scene(-10,true),.3).crr>loadingFor(scene(-10),.3).crr)
  assert.ok(loadingFor(scene(-10),.3).grade<0)
  assert.ok(loadingFor(scene(7),1).grade<=3)
  assert.equal(loadingFor(scene(7),0).grade,0)
})
test('Subscribing never takes control by itself and passive fallback works',async t=>{
  const {trainer,cps,indoor,point,advance}=harness(t)
  assert.ok(await trainer.connect())
  assert.equal(trainer.state,'waiting')
  cps.emit(0,0,141,0);indoor.emit(69,0,180,0,155,0)
  assert.deepEqual(trainer.read(),{watts:141,cadence:90,valid:true,age:0,source:'CPS',lost:false})
  assert.equal(await trainer.control.start(),false)
  assert.equal(point.notifications,false)
  assert.deepEqual(point.commands,[])
  advance(2000);indoor.emit(65,0,237,0)
  assert.equal(trainer.read().source,'FTMS')
  advance(2501);assert.equal(trainer.read().watts,0)
  advance(2800);assert.ok(trainer.read().lost)
})
test('Unsupported controls keep measurement available',async t=>{
  const {trainer,cps}=harness(t,packet(0,0,0,0,0,16,0,0))
  assert.ok(await trainer.connect())
  assert.equal(trainer.control,null)
  cps.emit(0,0,201,0);assert.equal(trainer.read().watts,201)
})
test('Opt in, acquire, start, neutral, controlled ramp, signal loss, reset',async t=>{
  const {trainer,cps,point,advance}=harness(t)
  await trainer.connect()
  const relay=trainer.control
  relay.enabled=true
  assert.equal(await relay.start(),false)
  cps.emit(0,0,144,0)
  assert.equal(await relay.start(),true)
  assert.deepEqual(point.commands,[[0],[7],[17,0,0,0,0,40,32]])
  advance(980);relay.update(scene(-12))
  assert.equal(point.commands.length,3)
  advance(20);relay.update(scene(-12));await relay.work
  assert.deepEqual(point.commands[3],[17,0,0,222,255,40,32])
  assert.equal(relay.sent.grade,-.34)
  advance(1000);relay.update(scene(21,true));await relay.work
  assert.deepEqual(point.commands[4],[17,0,0,0,0,47,32])
  advance(501);relay.update(scene(4));await relay.releasing
  assert.deepEqual(point.commands.slice(-2),[[17,0,0,0,0,40,32],[1]])
  assert.equal(relay.enabled,false);assert.equal(relay.state,'failed')
  assert.equal(trainer.connected,true)
})
test('No further writes on a dropped link. Reconnection requires a new opt-in',async t=>{
  const {trainer,cps,point,fake,advance}=harness(t)
  await trainer.connect();cps.emit(0,0,155,0)
  const relay=trainer.control
  relay.enabled=true;await relay.start()
  fake.gatt.disconnect();assert.equal(trainer.state,'lost')
  assert.equal(trainer.control,null);advance(1100)
  relay.update(scene(-9));await relay.stop()
  assert.equal(point.commands.length,3)
  await trainer.connect(true)
  assert.equal(trainer.control.enabled,false)
  assert.equal(trainer.read().valid,false)
})
test('A rejection is not mistaken for permission and does not change resistance',async t=>{
  const {trainer,cps,point}=harness(t)
  await trainer.connect();cps.emit(0,0,201,0)
  point.onWrite=op=>{point.emit(128,17,1);point.emit(128,op,5)}
  const relay=trainer.control;relay.enabled=true
  assert.equal(await relay.start(),false);await relay.releasing
  assert.deepEqual(point.commands,[[0]])
  assert.equal(relay.enabled,false);assert.equal(relay.reason,'rejected')
  assert.equal(trainer.read().watts,201)
})
test('Physical stop and control-lost notifications take priority',async t=>{
  const {trainer,cps,point,status}=harness(t)
  await trainer.connect();cps.emit(0,0,201,0)
  const relay=trainer.control;relay.enabled=true
  await relay.start();status.emit(0xff);await relay.releasing
  assert.equal(relay.enabled,false);assert.equal(relay.state,'failed')
  assert.equal(point.commands.length,3)
})
test('A stalled controller times out, ignores unrelated replies, and stays passive',async t=>{
  const point=new Characteristic()
  const relay=new Simulation(point,{valid:()=>true,deadline:30})
  t.after(()=>relay.close())
  relay.enabled=true
  point.onWrite=()=>point.emit(128,7,1)
  assert.equal(await relay.start(),false)
  await relay.releasing
  assert.equal(relay.state,'failed')
  assert.deepEqual(point.commands,[[0]])
})
test('Pause while claiming control cannot send a subsequent start or terrain target',async t=>{
  const point=new Characteristic()
  const relay=new Simulation(point,{valid:()=>true})
  t.after(()=>relay.close())
  relay.enabled=true
  point.onWrite=op=>{if(op)point.emit(128,op,1)}
  const started=relay.start()
  await asyncTick()
  const stop=relay.stop()
  const again=relay.start()
  relay.stop()
  point.emit(128,0,1)
  await Promise.all([started,again,stop])
  assert.deepEqual(point.commands,[[0],[17,0,0,0,0,40,32],[1]])
  assert.equal(relay.state,'off')
})
test('A missing Reset indication is surfaced as unconfirmed release',async t=>{
  const point=new Characteristic()
  const relay=new Simulation(point,{valid:()=>true,deadline:30})
  t.after(()=>relay.close())
  relay.enabled=true
  point.onWrite=op=>{if(op!==1)point.emit(128,op,1)}
  await relay.start()
  await relay.stop()
  assert.equal(relay.reason,'release')
  assert.equal(relay.enabled,false)
})
test('Disabling while a delayed Reset holds a queued resume never re-acquires control',async t=>{
  const {trainer,cps,point}=harness(t)
  await trainer.connect()
  cps.emit(0,0,177,0)
  const relay=trainer.control
  relay.enabled=true
  await relay.start()
  point.onWrite=op=>{if(op!==1)point.emit(128,op,1)}
  const pause=relay.stop(),resume=relay.start()
  await asyncTick()
  assert.equal(relay.state,'stopping')
  assert.equal(point.commands.at(-1)[0],1)
  const cancel=relay.disable()
  point.emit(128,1,1)
  await Promise.all([pause,cancel,resume])
  assert.equal(relay.state,'off')
  assert.equal(relay.enabled,false)
  assert.deepEqual(point.commands.map(c=>c[0]),[0,7,17,17,1])
})
test('A disconnect retains an unconfirmed-release notice until a fresh connection',async t=>{
  const {trainer,cps,fake}=harness(t)
  await trainer.connect()
  cps.emit(0,0,176,0)
  trainer.control.enabled=true
  await trainer.control.start()
  fake.gatt.disconnect()
  assert.ok(trainer.releaseIssue)
  await trainer.connect(true)
  assert.equal(trainer.releaseIssue,false)
  assert.equal(trainer.control.enabled,false)
})
test('A hanging control subscription times out without issuing any command',async t=>{
  const point=new Characteristic()
  point.startNotifications=()=>new Promise(()=>{})
  const relay=new Simulation(point,{valid:()=>true,deadline:12})
  t.after(()=>relay.close())
  relay.enabled=true
  assert.equal(await relay.start(),false)
  await relay.releasing
  assert.equal(relay.enabled,false)
  assert.deepEqual(point.commands,[])
})

for(const op of [2,3,0xff])test('Status '+op+' while waiting for Reset cancels a deferred resume',async t=>{
  const {trainer,cps,point,status}=harness(t)
  await trainer.connect();cps.emit(0,0,180,0)
  const relay=trainer.control
  relay.enabled=true
  await relay.start()
  point.onWrite=q=>{if(q!==1)point.emit(128,q,1)}
  const pause=relay.stop(),resume=relay.start()
  await asyncTick()
  status.emit(op)
  point.emit(128,1,1)
  await Promise.all([pause,resume])
  assert.equal(relay.enabled,false)
  assert.equal(relay.state,'off')
  assert.deepEqual(point.commands.map(c=>c[0]),[0,7,17,17,1])
})
