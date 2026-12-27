import test from 'node:test'
import assert from 'node:assert/strict'
import {Trainer} from '../src/trainer.js'
import {Ride} from '../src/ride.js'
import {virtualTrainer} from '../skills/indoor-trainer-game/scripts/virtual-trainer.mjs'

test('Export preserves short rides and the unfinished second without changing the live log',async t=>{
  const fake=virtualTrainer({ftms:false})
  const trainer=new Trainer(null,fake.bluetooth,fake.clock)
  t.after(()=>trainer.disconnect())
  await trainer.connect()
  const ride=new Ride()
  fake.power(100)
  ride.step(.25,trainer.read())
  assert.match(ride.csv(),/\r\n0\.25,[^,]*,100,,/)
  assert.equal(ride.samples.length,0)
  fake.advance(250);ride.step(.75,trainer.read())
  fake.advance(750);fake.power(400)
  ride.step(.75,trainer.read())
  const csv=ride.csv()
  assert.equal(ride.csv(),csv)
  const rows=csv.trim().split('\r\n').slice(1).map(line=>line.split(','))
  assert.equal(rows.length,2)
  assert.equal(rows[1][0],'1.75')
  assert.equal(rows[1][2],'400')
  assert.equal(rows[1][3],'')
  const exportedJoules=Number(rows[0][2])+.75*Number(rows[1][2])
  assert.ok(Math.abs(exportedJoules-ride.stats.kj*1000)<1e-8)
  fake.advance(750);fake.power(0)
  ride.step(.25,trainer.read())
  assert.equal(ride.samples.length,2)
  assert.equal(ride.samples[1][2],300)
  assert.equal(ride.csv().trim().split('\r\n').length,3)
})
