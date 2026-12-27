import test from 'node:test'
import assert from 'node:assert/strict'
import {FrameBudget} from '../src/quality.js'

const sample=(b,fps,seconds)=>{for(let i=0;i<fps*seconds;i++)b.sample(1/fps)}
test('One stalled frame or a background pause never condemns the rest of a ride to low resolution',()=>{
  const b=new FrameBudget()
  b.sample(.51);sample(b,60,2);b.sample(.72);sample(b,60,2)
  b.sample(61);b.restart();sample(b,60,3)
  assert.equal(b.level,2)
})
test('Sustained load lowers quality, stable headroom restores it, failed trials back off',()=>{
  const b=new FrameBudget()
  sample(b,29,7)
  assert.equal(b.level,0)
  sample(b,60,12)
  assert.equal(b.level,1)
  sample(b,29,4)
  assert.equal(b.level,0)
  assert.ok(b.cooldown>10)
  sample(b,60,12)
  assert.equal(b.level,0)
  sample(b,60,20)
  assert.equal(b.level,2)
  sample(b,120,10)
  assert.equal(b.level,2)
})
