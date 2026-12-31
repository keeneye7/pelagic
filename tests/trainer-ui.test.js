import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {Trainer} from '../src/trainer.js'
import {Ride} from '../src/ride.js'
import {ko,en,modal,icon,btn} from '../src/ui.js'
import {fmName} from '../src/radio.js'
import {virtualTrainer} from '../skills/indoor-trainer-game/scripts/virtual-trainer.mjs'

// Run the actual modal and refresh handlers, without a renderer, DOM or radio.
const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8')
const part=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)+1))
const handlers=part('const isStart=','function settings(')+
  part('function releaseWarning','function pointName')+
  part('function topRow','async function releaseControl')+
  part('function show(next)','async function prepareMode')+
  part('let idleTimer=0','function failure').replace('import.meta.env.DEV','false')+
  '\nthis.device=trainer'

function setup(t,locale){
  const fake=virtualTrainer({ftms:false})
  class TestTrainer extends Trainer{
    constructor(change){super(change,fake.bluetooth,fake.clock)}
  }
  const body={scrollTop:0,querySelector:()=>null}
  const style={innerHTML:'',querySelector(selector){
    if(selector==='.panel')return body
    if(selector==='[data-action="resume"]'&&this.innerHTML.includes('data-action="resume"'))return {}
    return null
  }}
  const app={pad:null,style,ui:{},document:{hidden:false},requestAnimationFrame(){},previous:0,timeUnder:0,
    t:locale,ko,en,modal,icon,btn,fmName,Trainer:TestTrainer,readPlace:()=>null,storageNote:'',
    screen:'paused',panel:'',hardware:true,ready:true,switchingGraphics:false,ride:new Ride(),sourceError:'stale'}
  runInNewContext(handlers,app)
  t.after(()=>app.device.disconnect())
  return {fake,app,style,body}
}

for(const [label,lang] of [['EN',en],['KO',ko]]){
  test(label+' • the rider studio cannot restart or write to a paused trainer',async t=>{
    const {fake,app,style}=setup(t,lang)
    assert.ok(await app.device.connect())
    app.show('pause')
    assert.ok(style.innerHTML.includes('data-action="rider"'))
    let frames=0
    app.panel='rider';app.studio={room:{frame(){frames++}}}
    fake.power(150);fake.advance(300);app.draw(fake.clock())
    fake.advance(3400);app.draw(fake.clock())
    assert.equal(frames,2)
    assert.equal(app.panel,'rider')
    assert.equal(app.screen,'paused')
    assert.equal(app.ride.time,0)
    assert.deepEqual(fake.log,[])
  })

  test(label+' • valid power restores Resume without reconnecting or riding',async t=>{
    const {fake,app,style,body}=setup(t,lang)
    assert.ok(await app.device.connect())
    fake.power(180)
    fake.advance(3000)
    app.show('pause')
    assert.ok(style.innerHTML.includes(lang.stale))
    assert.ok(style.innerHTML.includes(lang.again))
    assert.ok(!style.innerHTML.includes('data-action="resume"'))
    body.scrollTop=84
    fake.power(132)
    fake.advance(300)
    app.draw(fake.clock())
    assert.ok(!style.innerHTML.includes(lang.stale))
    assert.ok(style.innerHTML.includes('data-action="resume"'))
    assert.equal(body.scrollTop,84)
    assert.equal(app.screen,'paused')
    assert.equal(app.ride.time,0)
    assert.equal(fake.log.length,0)
    app.show('device')
    assert.ok(style.innerHTML.includes(lang.ready))
    assert.ok(!style.innerHTML.includes(lang.pairing))
    assert.equal(body.scrollTop,0)
    app.show('pause')
    fake.advance(3000)
    app.draw(fake.clock())
    assert.ok(style.innerHTML.includes(lang.stale))
    assert.ok(!style.innerHTML.includes('data-action="resume"'))
  })

  test(label+' • a renderer reset keeps the trainer paused until release finishes',async t=>{
    const {app,style,body,fake}=setup(t,lang)
    assert.ok(await app.device.connect())
    fake.power(180)
    const buttons=[{},{}]
    body.querySelectorAll=selector=>selector==='button'?buttons:[]
    app.switchingGraphics=true
    app.sourceError='graphics'
    app.show('pause')
    assert.ok(buttons.every(b=>b.disabled))
    assert.ok(style.innerHTML.includes(lang===en?'Releasing trainer control':'트레이너 제어를 종료'))
    assert.ok(!style.innerHTML.includes('WebGL 2'))
    app.switchingGraphics=false
    app.show('pause')
    assert.ok(style.innerHTML.includes('WebGL 2'))
    assert.ok(style.innerHTML.includes('data-action="resume"'))
    assert.equal(app.screen,'paused')
    assert.deepEqual(fake.log,[])
  })

  test(label+' • unsupported browsers offer the demo without pairing instructions',t=>{
    const {app,style}=setup(t,lang)
    app.screen='home'
    app.hardware=false
    app.device.bt=null
    app.show('device')
    assert.ok(style.innerHTML.includes(lang.unsupported))
    assert.ok(!style.innerHTML.includes(lang.pairing))
    assert.ok(style.innerHTML.includes('data-action="demo"'))
  })
}

test('An iPad idle page stops continuous refresh and wakes exactly once for input',t=>{
  const {app}=setup(t,en)
  app.pad={}
  app.hardware=false
  app.panel='pause'
  app.studio=null
  let frames=0,wait=0,timer=null
  app.requestAnimationFrame=()=>{frames++}
  app.setTimeout=(fn,n)=>{wait=n;timer=fn;return 7}
  app.clearTimeout=id=>{assert.equal(id,7);timer=null}
  app.nextFrame(480)
  assert.ok(timer&&wait>=250)
  assert.equal(frames,0)
  app.wakeFrame()
  app.wakeFrame()
  assert.equal(frames,1)
  assert.equal(timer,null)
  app.screen='ride';app.panel=''
  app.nextFrame(660)
  assert.equal(frames,2)
  app.pad.critical=true
  app.nextFrame(690)
  assert.ok(timer&&wait>100)
  assert.equal(frames,2)
})
