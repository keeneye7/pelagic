import test from 'node:test'
import assert from 'node:assert/strict'
import {getEventListeners} from 'node:events'
import {Trainer} from '../src/trainer.js'
import {virtualTrainer,ids} from '../skills/indoor-trainer-game/scripts/virtual-trainer.mjs'
const tick=()=>new Promise(resolve=>setImmediate(resolve))

for(const stage of ['service','characteristic','notifications'])test('A stalled '+stage+' on secondary FTMS discovery preserves live CPS input',async t=>{
  const fake=virtualTrainer(),trainer=new Trainer(null,fake.bluetooth,fake.clock)
  t.after(()=>trainer.disconnect())
  let late
  const delay=()=>new Promise(resolve=>{late=resolve})
  const gatt=fake.device.gatt,original=gatt.getPrimaryService
  gatt.getPrimaryService=async id=>{
    const s=await original(id)
    if(id===ids.ftms){
      if(stage==='service')await delay()
      const get=s.getCharacteristic
      s.getCharacteristic=async key=>{
        if(key===ids.indoor&&stage==='characteristic')await delay()
        return get(key)
      }
    }
    return s
  }
  if(stage==='notifications'){
    const c=fake.frames.indoor,run=c.startNotifications.bind(c)
    c.startNotifications=async()=>{await delay();return run()}
  }
  t.mock.timers.enable({apis:['setTimeout']})
  const paired=trainer.connect()
  await tick()
  assert.equal(typeof late,'function')
  for(let i=0;i<17;i++){
    fake.power(187)
    fake.advance(1000);t.mock.timers.tick(1000)
    await tick()
  }
  assert.equal(await paired,true)
  assert.equal(trainer.read().watts,187)
  assert.equal(trainer.control,null)
  assert.equal(getEventListeners(fake.frames.indoor,'characteristicvaluechanged').length,0)
  late();await tick()
  fake.indoor(80,99)
  assert.equal(trainer.read().cadence,null)
  assert.equal(trainer.control,null)
  assert.deepEqual(fake.log,[])
  fake.drop()
  assert.equal(trainer.read().valid,false)
})

for(const sample of ['missing','expired','zero'])test('A stalled second profile with '+sample+' CPS power respects telemetry freshness',async t=>{
  const fake=virtualTrainer(),trainer=new Trainer(null,fake.bluetooth,fake.clock)
  t.after(()=>trainer.disconnect())
  fake.frames.indoor.startNotifications=()=>new Promise(()=>{})
  t.mock.timers.enable({apis:['setTimeout']})
  const paired=trainer.connect()
  await tick()
  if(sample==='expired')fake.power(187)
  fake.advance(15500);t.mock.timers.tick(15500)
  if(sample==='zero')fake.power(0)
  fake.advance(500);t.mock.timers.tick(500)
  await tick()
  const expected=sample==='zero'
  assert.equal(await paired,expected)
  assert.equal(fake.device.gatt.connected,expected)
  assert.equal(trainer.read().valid,expected)
  assert.equal(trainer.read().watts,0)
  assert.equal(trainer.control,null)
  assert.equal(getEventListeners(fake.frames.indoor,'characteristicvaluechanged').length,0)
  assert.deepEqual(fake.log,[])
})
