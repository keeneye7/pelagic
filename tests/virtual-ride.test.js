import test from 'node:test'
import assert from 'node:assert/strict'
import {virtualTrainer} from '../skills/indoor-trainer-game/scripts/virtual-trainer.mjs'
import {Trainer} from '../src/trainer.js'
import {GrandTour} from '../src/tour.js'
import {Powder} from '../src/powderLine.js'
import {Descent} from '../src/descent.js'
import {readFileSync} from 'node:fs'

const bytes=path=>Uint8Array.from(readFileSync(new URL('../public/'+path,import.meta.url))).buffer
async function connect(t,opts){
  const fake=virtualTrainer(opts)
  const trainer=new Trainer(null,fake.bluetooth,fake.clock)
  t.after(()=>trainer.disconnect())
  assert.equal(await trainer.connect(),true)
  return {fake,trainer}
}

test('Virtual trainer supports CPS-only crank rollover without any FTMS write',async t=>{
  const {trainer,fake}=await connect(t,{ftms:false})
  fake.power(207,65535,65024)
  fake.advance(750);fake.power(231,0,256)
  assert.equal(trainer.read().cadence,80)
  assert.equal(trainer.read().watts,231)
  assert.equal(trainer.control,null)
  assert.deepEqual(fake.log,[])
})

test('Grand tour preserves opted-in controller and limits across changing terrains',async t=>{
  const {trainer,fake}=await connect(t,{cps:false})
  const ride=new GrandTour({pass:new Descent(new Float32Array(bytes('bernard/road.bin'))),powder:new Powder(bytes('verbier/arcs.bin'))})
  const controller=trainer.control
  fake.indoor(174,82.5)
  assert.equal(await controller.start(),false)
  assert.equal(fake.log.length,0)
  controller.enabled=true
  controller.strength=1
  assert.equal(await controller.start(),true)
  let last=0
  for(let i=0;i<12;i++){
    ride.skip()
    for(let j=0;j<3;j++){
      fake.advance(1000);fake.indoor(174,82.5)
      const data=trainer.read()
      ride.step(1,data)
      controller.update(ride)
      await controller.work
      assert.ok(Math.abs(controller.sent.grade-last)<=.3400001)
      last=controller.sent.grade
      assert.equal(controller.state,'live')
    }
  }
  await controller.disable()
  assert.equal(controller.enabled,false)
  assert.deepEqual(fake.log.slice(-2).map(v=>v.bytes),[[17,0,0,0,0,40,32],[1]])
  assert.equal(ride.stats.avgPower,174)
  assert.ok(ride.samples.every(row=>row[3]===82.5))
  assert.ok(ride.lap>=1)
})

test('Simulation feature absent, malformed notification, power loss and reconnect',async t=>{
  const {trainer,fake}=await connect(t,{simulation:false})
  assert.equal(trainer.control,null)
  fake.frames.indoor.feed([68,0,0])
  assert.equal(trainer.read().valid,false)
  fake.indoor(187,80)
  fake.advance(2600)
  assert.equal(trainer.read().valid,false)
  assert.equal(trainer.read().watts,0)
  fake.drop()
  assert.equal(trainer.state,'lost')
  await trainer.connect(true)
  assert.equal(trainer.read().valid,false)
  fake.power(0)
  assert.equal(trainer.read().valid,true)
  assert.deepEqual(fake.log,[])
})

test('Late first indication after disable releases control with no start or target grade',async t=>{
  const {trainer,fake}=await connect(t,{cps:false})
  fake.indoor(110)
  const cp=trainer.control
  cp.enabled=true;fake.responses.push('late')
  const started=cp.start()
  await new Promise(r=>setImmediate(r))
  const stopped=cp.disable()
  assert.ok(fake.reply())
  await Promise.all([started,stopped])
  assert.deepEqual(fake.log.map(v=>v.bytes[0]),[0,17,1])
  assert.equal(cp.state,'off')
})

test('Late indications cannot cross a simulated disconnect and reconnect',async()=>{
  const rig=virtualTrainer(),gatt=rig.device.gatt
  const point=rig.frames.point
  const received=[]
  point.addEventListener('characteristicvaluechanged',e=>received.push(e.target.value))
  await gatt.connect()
  await point.startNotifications()
  rig.responses.push('late')
  await point.writeValueWithResponse(new Uint8Array([0]))
  const stale=rig.waiting[0]
  rig.drop()
  await gatt.connect()
  await point.startNotifications()
  assert.equal(rig.reply(),false)
  stale()
  assert.equal(received.length,0)
  rig.drop()
})
