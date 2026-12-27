import test from 'node:test'
import assert from 'node:assert/strict'
import {Trainer} from '../src/trainer.js'
import {virtualTrainer} from '../skills/indoor-trainer-game/scripts/virtual-trainer.mjs'

const settle=()=>new Promise(resolve=>setImmediate(resolve))
async function setup(t) {
  const fake=virtualTrainer()
  const trainer=new Trainer(null,fake.bluetooth,fake.clock)
  t.after(()=>trainer.disconnect())
  assert.equal(await trainer.connect(),true)
  fake.indoor(200,82)
  const relay=trainer.control
  relay.enabled=true
  relay.deadline=80
  return {fake,relay,opcodes:()=>fake.log.map(x=>x.bytes[0])}
}

test('Control denial on the neutral command cannot confirm release or start a deferred session',async t=>{
  const {relay,fake,opcodes}=await setup(t)
  await relay.start()
  fake.responses.push(5)
  await Promise.all([relay.stop(),relay.start()])
  assert.deepEqual(opcodes(),[0,7,17,17])
  assert.equal(relay.state,'failed')
  assert.equal(relay.enabled,false)
  assert.equal(relay.reason,'release')
})

test('Missing control grant at cancel is never displayed as confirmed release',async t=>{
  const {relay,fake,opcodes}=await setup(t)
  fake.responses.push('silent')
  const pending=relay.start()
  await settle()
  await Promise.all([pending,relay.disable()])
  assert.deepEqual(opcodes(),[0])
  assert.equal(relay.state,'failed')
  assert.equal(relay.reason,'release')
})

for(const code of [2,3,255]){
  test('Status '+code+' just after REQUEST confirmation blocks all subsequent writes',async t=>{
    const {relay,fake,opcodes}=await setup(t)
    fake.responses.push('late')
    const pending=relay.start()
    await settle()
    assert.equal(fake.reply(),true)
    fake.frames.status.feed([code])
    await pending
    await relay.releasing
    assert.deepEqual(opcodes(),[0])
    assert.equal(relay.enabled,false)
  })
  test('Status '+code+' during neutral transfer cancels all remaining writes, even during explicit disable',async t=>{
    const {relay,fake,opcodes}=await setup(t)
    await relay.start()
    fake.responses.push('late')
    const pending=relay.disable()
    await settle()
    fake.frames.status.feed([code])
    fake.reply()
    await pending
    assert.deepEqual(opcodes(),[0,7,17,17])
    assert.equal(relay.reason,'release')
  })
  test('Status '+code+' during a pending terrain command preempts queued release and resume',async t=>{
    const {relay,fake,opcodes}=await setup(t)
    await relay.start()
    fake.responses.push('late')
    fake.advance(1001)
    relay.update({r:{grade:10,surf:0,trail:0},route:{}})
    const pending=Promise.all([relay.stop(),relay.start()])
    fake.frames.status.feed([code])
    fake.reply()
    await pending
    assert.deepEqual(opcodes(),[0,7,17,17])
    assert.equal(relay.enabled,false)
    assert.equal(relay.reason,'release')
  })
}

for(const reason of ['stale','rejected']){
  test('Neutral denied while unwinding '+reason+' must retain the unconfirmed release warning',async t=>{
    const {relay,fake}=await setup(t)
    await relay.start()
    fake.advance(reason==='stale'?2600:1000)
    if(reason==='rejected')fake.responses.push(2)
    fake.responses.push(5)
    relay.update({r:{grade:10,surf:0,trail:0},route:{}})
    await relay.work
    await relay.releasing
    assert.equal(relay.state,'failed')
    assert.equal(relay.reason,'release')
    assert.equal(relay.enabled,false)
  })
}
