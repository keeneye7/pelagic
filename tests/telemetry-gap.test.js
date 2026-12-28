import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {Trainer} from '../src/trainer.js'
import {Ride} from '../src/ride.js'
import {stepForDisplay} from '../src/displayPose.js'
import {virtualTrainer} from '../skills/indoor-trainer-game/scripts/virtual-trainer.mjs'

// Evaluate the real frame and pause handlers with no renderer, DOM or radio.
const app=readFileSync(new URL('../src/main.js',import.meta.url),'utf8')
const handler=(name,next)=>app.slice(app.indexOf('function '+name+'('),app.indexOf('function '+next+'('))
async function setup(t,control){
  const fake=virtualTrainer({ftms:control})
  const trainer=new Trainer(null,fake.bluetooth,fake.clock)
  t.after(()=>trainer.disconnect())
  await trainer.connect()
  fake.power(200)
  if(control){trainer.control.enabled=true;await trainer.control.start()}
  const noop=()=>{}
  const env={pad:null,stepForDisplay,screen:'ride',hardware:true,trainer,ride:new Ride(),uiTime:0,lastUi:0,storageNote:'',
    aud:{stop:noop,update:noop,accent:noop},g:{render:noop,prepareLeg:noop,clock:0},show:noop,
    resetInput:noop,pressed:new Set(),opts:{quality:1},readings:noop}
  runInNewContext(handler('pause','resume')+handler('playing','frame'),env)
  return {fake,trainer,app:env}
}

for(const control of [false,true]){
  test('An expired '+(control?'FTMS-controlled':'read-only')+' power feed never logs a zero or re-arms',async t=>{
    const {fake,trainer,app}=await setup(t,control)
    for(let i=0;i<24;i++){fake.advance(100);app.playing(.1)}
    const prev=app.ride.time
    fake.advance(100)
    app.playing(.1)
    assert.equal(app.screen,'paused')
    assert.equal(app.ride.time,prev)
    assert.equal(app.ride.stats.avgPower,200)
    if(control){
      await trainer.control.releasing
      assert.equal(trainer.control.enabled,false)
      assert.deepEqual(fake.log.slice(-2).map(x=>x.bytes[0]),[17,1])
    }
  })
}
test('Real 0 W preserves coasting and an intentional pause preserves session opt-in',async t=>{
  const {fake,trainer,app}=await setup(t,true)
  app.playing(1)
  const metres=app.ride.distance
  for(let i=0;i<4;i++){fake.advance(1000);fake.power(0);app.playing(1)}
  assert.equal(app.screen,'ride')
  assert.equal(app.ride.time,5)
  assert.equal(app.ride.stats.avgPower,40)
  assert.ok(app.ride.distance>metres)
  app.pause()
  await trainer.control.releasing
  assert.equal(trainer.control.enabled,true)
  assert.equal(trainer.control.state,'off')
})

test('A blur or intentional pause that beats the stale-feed frame clears resistance opt-in',async t=>{
  const {fake,trainer,app}=await setup(t,true)
  fake.advance(2501)
  assert.equal(trainer.read().valid,false)
  app.pause()
  await trainer.control.releasing
  assert.equal(trainer.control.enabled,false)
  assert.equal(trainer.control.state,'off')
  const count=fake.log.length
  fake.power(210)
  assert.equal(trainer.read().valid,true)
  assert.equal(await trainer.control.start(),false)
  assert.equal(fake.log.length,count)
})
