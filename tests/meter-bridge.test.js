import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {WebSocket} from 'ws'
import {relay} from '../tools/threert/meter.mjs'
import {Trainer} from '../src/trainer.js'
import {virtualTrainer,ids} from '../skills/indoor-trainer-game/scripts/virtual-trainer.mjs'

test('meter service reads both cycling profiles without discovering a control point',async t=>{
  const fake=virtualTrainer()
  let samples=0
  const trainer=new Trainer(null,fake.bluetooth,fake.clock,{readOnly:true,onSample:()=>samples++})
  t.after(()=>trainer.disconnect())
  const gatt=fake.device.gatt,get=gatt.getPrimaryService
  const queries=[]
  gatt.getPrimaryService=async id=>{
    const s=await get(id)
    const read=s.getCharacteristic
    s.getCharacteristic=async key=>{queries.push(key);return read(key)}
    return s
  }
  assert.equal(await trainer.connect(),true)
  fake.indoor(195,83)
  assert.equal(trainer.read().cadence,83)
  fake.advance(325)
  fake.power(227)
  assert.equal(trainer.read().watts,227)
  assert.equal(trainer.control,null)
  assert.equal(samples,2)
  assert.deepEqual(queries,[ids.power,ids.indoor])
  assert.deepEqual(fake.log,[])
  fake.drop()
  assert.equal(trainer.read().valid,false)
})

test('a local sender shares only power and cadence with a receive-only player', {timeout:5000},async t=>{
  const {url,close}=await relay(0)
  t.after(close)
  const origin=new URL(url).origin
  const ws=(path,origin)=>new WebSocket(url.replace(/^http/,'ws')+path,{origin})
  const page=await fetch(url)
  assert.equal(page.status,200)
  assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/)
  assert.match(await page.text(),/Power meter/)
  for(const file of ['meter.css','meter.js','ftms.js','route.js','trainer.js'])assert.equal((await fetch(url+file)).status,200)
  for(const file of ['meter.mjs','package.json','ride.js'])assert.equal((await fetch(url+file)).status,404)
  await assert.rejects(once(ws('meter','https://other.example'),'open'),/403/)
  await assert.rejects(once(ws('power',origin),'open'),/403/)
  const app=ws('power','http://localhost')
  await once(app,'open')
  const browser=ws('meter',origin)
  await once(browser,'open')
  await assert.rejects(once(ws('meter',origin),'open'),/403/)
  const next=async()=>JSON.parse(String((await once(app,'message'))[0]))
  browser.send(JSON.stringify({watts:232,cadence:88.5,device:'private'}))
  assert.deepEqual(await next(),{watts:232,cadence:88.5})
  browser.close()
  assert.deepEqual(await next(),{watts:null})
  const malformed=ws('meter',origin)
  await once(malformed,'open')
  malformed.send('{"watts":"4000"}')
  assert.equal((await once(malformed,'close'))[0],1008)
  app.send('{"cmd":"change"}')
  assert.equal((await once(app,'close'))[0],1008)
})
