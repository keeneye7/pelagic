import test from 'node:test'
import assert from 'node:assert/strict'
import {Trainer} from '../src/trainer.js'
import {virtualTrainer,ids} from '../skills/indoor-trainer-game/scripts/virtual-trainer.mjs'

const settle=()=>new Promise(resolve=>setImmediate(resolve))
function setup(t,opts){
  const fake=virtualTrainer(opts)
  const trainer=new Trainer(null,fake.bluetooth,fake.clock)
  t.after(()=>trainer.disconnect())
  return {fake,trainer}
}

test('A power-only CPS packet between crank records preserves rollover cadence',async t=>{
  const {fake,trainer}=setup(t,{ftms:false})
  await trainer.connect()
  fake.power(175,65535,65024)
  fake.advance(375);fake.power(174)
  fake.advance(375);fake.power(176,0,256)
  assert.equal(trainer.read().cadence,80)
  fake.advance(2501);fake.power(0)
  assert.equal(trainer.read().cadence,null)
  assert.equal(trainer.read().valid,true)
  fake.drop()
  await trainer.connect(true)
  fake.power(220,1,1024)
  assert.equal(trainer.read().cadence,null)
})

test('Fresh direct FTMS cadence takes priority over a repeated CPS crank and times out',async t=>{
  const {fake,trainer}=setup(t)
  await trainer.connect()
  for(let i=0;i<8;i++){
    fake.indoor(230,90);fake.power(225,0,0)
    assert.equal(trainer.read().watts,225)
    assert.equal(trainer.read().cadence,90)
    fake.advance(500)
  }
  fake.advance(2000);fake.power(220,0,0)
  assert.equal(trainer.read().cadence,0)
  fake.advance(750);fake.power(221,1,768)
  assert.equal(trainer.read().cadence,80)
  fake.indoor(0,0)
  assert.equal(trainer.read().cadence,0)
})

test('A stuck optional Feature read preserves live CPS measurements without any opt-in',async t=>{
  const {fake,trainer}=setup(t)
  const getService=fake.device.gatt.getPrimaryService
  let late
  fake.device.gatt.getPrimaryService=async id=>{
    const service=await getService(id)
    if(id===ids.ftms){
      const get=service.getCharacteristic
      service.getCharacteristic=async key=>key!==ids.feature?get(key):{
        readValue:()=>new Promise(resolve=>{late=resolve})
      }
    }
    return service
  }
  t.mock.timers.enable({apis:['setTimeout']})
  const result=trainer.connect()
  await settle()
  for(let i=0;i<17;i++){
    fake.power(200)
    fake.advance(1000)
    t.mock.timers.tick(1000)
    await settle()
  }
  assert.equal(await result,true)
  assert.equal(trainer.read().watts,200)
  assert.equal(trainer.control,null)
  late(new DataView(Uint8Array.of(2,64,0,0,0,32,0,0).buffer))
  await settle()
  assert.equal(trainer.control,null)
  assert.deepEqual(fake.log,[])
})
