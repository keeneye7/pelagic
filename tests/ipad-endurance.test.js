import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createUpscaler} from '../apple/Web/upscale.js'
import {coursePreview} from '../apple/Web/coursePreview.js'

function environment(t,stored='4'){
  const names=['document','localStorage','prompt','WebGLRenderingContext','WebGL2RenderingContext',
    'webkit','pelagicRideReport','pelagicDisableFlow','pelagicSuspend','pelagicThermal','pelagicProbe','pelagicPower']
  const old=names.map(name=>Object.getOwnPropertyDescriptor(globalThis,name))
  t.after(()=>names.forEach((name,i)=>{
    if(old[i])Object.defineProperty(globalThis,name,old[i])
    else delete globalThis[name]
  }))
  const events=[]
  Object.assign(globalThis,{
    document:{createElement:()=>({}),head:{append(){}},body:{classList:{toggle(){}}}},
    prompt:()=>'[]',WebGLRenderingContext:{},WebGL2RenderingContext:{},
    webkit:{messageHandlers:{power:{postMessage:v=>events.push(v)}}},
    localStorage:{getItem:()=>stored,setItem:(_,value)=>{stored=value}}
  })
  return {events,setting:()=>stored}
}

test('Endurance paces rides only, follows thermal limits and recovers when interpolation fails',async t=>{
  const {events,setting}=environment(t)
  const fx=createUpscaler({supported:true,native:true,flow:true,tweak:{}})
  let resets=0,stops=0
  assert.ok(fx.createContext({}))
  fx.bind(()=>resets++,()=>{},()=>{},()=>stops++)
  assert.equal(fx.choices(true)[fx.mode],'장거리')
  assert.equal(fx.scale(3),.35)
  assert.equal(fx.defer(16.6,'home',''),false)
  fx.riding(true,true)
  assert.equal(fx.defer(16.6,'ride',''),true)
  assert.equal(fx.defer(33.3,'ride',''),false)
  assert.equal(fx.scale(2),1)
  assert.equal(fx.defer(16.6,'ride',''),false)
  fx.scale(3)
  fx.riding(false)
  assert.equal(fx.defer(16.6,'paused',''),false)
  fx.riding(true)
  assert.ok(fx.hint(true).includes('보간'))
  globalThis.pelagicThermal(2)
  assert.equal(fx.defer(16.6,'ride',''),true)
  assert.ok(fx.hint(false).includes('Cooling'))
  globalThis.pelagicThermal(3)
  assert.equal(stops,1)
  globalThis.pelagicThermal(0)
  assert.equal(resets,3)
  globalThis.pelagicDisableFlow()
  await Promise.resolve()
  assert.equal(resets,4)
  assert.equal(fx.mode,3)
  assert.equal(fx.choices(false).length,4)
  assert.equal(fx.defer(16.6,'ride',''),false)
  assert.equal(setting(),'4')
  assert.deepEqual(events.map(e=>e.active),[true,false,true])
})

test('Performance stays selected without hardware support and only explicit choices persist',t=>{
  const {setting}=environment(t)
  for(const [native,flow] of [[false,false],[false,true],[true,false]]){
    const fx=createUpscaler({native,flow,supported:true,tweak:{}})
    fx.setMode(4)
    assert.equal(fx.mode,3)
    assert.equal(fx.choices(true).length,4)
    assert.equal(setting(),'4')
  }
  const app=createUpscaler({native:true,flow:true,supported:true,tweak:{}})
  app.setMode(3)
  assert.equal(setting(),'3')
  app.setMode(4)
  assert.equal(setting(),'4')
})

test('A compatible iPad starts in Endurance unless an explicit choice exists',t=>{
  const {setting}=environment(t,null)
  const options={native:true,flow:true,supported:true,tweak:{}}
  const app=createUpscaler(options)
  assert.equal(app.mode,4)
  assert.equal(setting(),null)
  app.setMode(3)
  assert.equal(createUpscaler(options).mode,3)
  assert.equal(createUpscaler({...options,qa:true,mode:4}).mode,4)
  assert.equal(setting(),'3')
})

test('Only whole, registered JPEGs are transmitted as map IDs',t=>{
  environment(t,null)
  const src='pelagic://game/bernard/albedo.jpg'
  globalThis.prompt=()=>JSON.stringify({maps:['bernard/albedo.jpg'],programs:[]})
  const fx=createUpscaler({native:true,supported:true,flow:true,tweak:{}})
  const stream=fx.createContext({})
  Object.assign(stream,{TEXTURE_2D:3553,RGBA:6408,UNSIGNED_BYTE:5121,UNPACK_SKIP_PIXELS:3316})
  const picture={currentSrc:src,naturalWidth:80,naturalHeight:70}
  const upload=(img,x=0)=>stream.texSubImage2D(3553,0,x,0,6408,5121,img)
  let readbacks=0
  stream.pixels=()=>{readbacks++;return new Uint8Array(80*70*4)}
  upload(picture)
  assert.equal(readbacks,0)
  assert.equal(stream.at,5)
  assert.deepEqual(Array.from(stream.u.slice(1,5)),[0,80,70,0])
  stream.pixelStorei(0x9240,true)
  upload(picture)
  assert.deepEqual(Array.from(stream.u.slice(6,10)),[0,80,70,1])
  upload({...picture,currentSrc:'pelagic://game/other/albedo.jpg'})
  upload({...picture,currentSrc:'https://example.invalid/bernard/albedo.jpg'})
  upload(picture,1)
  stream.pixelStorei(3316,1)
  upload(picture)
  assert.equal(readbacks,4)
})

test('the loading cover waits for the initial native packet once and never advances trainer control',async t=>{
  const {events}=environment(t)
  const surface=createUpscaler({supported:true,native:true,tweak:{}})
  assert.equal(surface.native,false)
  await surface.firstScene()
  const stream=surface.createContext({})
  assert.equal(surface.native,true)
  let release,shown=false
  stream.backlog=1
  stream.chain=new Promise(resolve=>{release=resolve})
  const start=surface.firstScene().then(()=>{shown=true})
  await Promise.resolve()
  assert.equal(shown,false)
  assert.deepEqual(events,[])
  stream.stats.accepted++
  release()
  await start
  assert.equal(shown,true)
  stream.chain=new Promise(()=>{})
  await surface.firstScene()
  assert.deepEqual(events,[])
})

test('a cold Metal upload is never a fake second of movement or an automatic pause on local departure',t=>{
  const {events}=environment(t)
  const app=createUpscaler({supported:true,native:true,qa:true,tweak:{}})
  const stream=app.createContext({})
  app.bind(()=>{},()=>({}),()=>{},()=>{})
  stream.backlog=1
  app.riding(true,true,true)
  assert.equal(app.rideDelta(.046,0),.046)
  assert.equal(app.rideDelta(1.037,.05),0)
  assert.equal(globalThis.pelagicProbe().marks.coldGap,1037)
  assert.equal(app.rideDelta(1.037,.05),1.037)
  assert.deepEqual(events,[{op:'ride',active:true,fresh:true}])
  for(const [fresh,local,pending,dt,at] of [
    [true,false,1,1.037,.05], // trainer or online clock
    [false,true,1,1.037,0],   // explicit resume
    [true,true,0,1.2,0],      // no pending uploads
    [true,true,1,1.2,.25],    // established ride
    [true,true,1,4,0]         // unresponsive
  ]){
    stream.backlog=pending
    app.riding(true,fresh,local)
    assert.equal(app.rideDelta(dt,at),dt)
  }
  app.riding(true,true,true)
  app.riding(false)
  assert.equal(app.rideDelta(1.037,0),1.037)
})

test('Korean preview borrows the studio canvas and restores Metal on close, including delayed presents',t=>{
  environment(t)
  const visible=[]
  document.body.classList.toggle=(_,v)=>visible.push(v)
  const pad=createUpscaler({supported:true,native:true,flow:true,tweak:{}})
  const stream=pad.createContext({})
  const metal={name:'metal'},web={name:'web'}
  const sky={name:'ride texture'}
  const probe={last:[1],filter:null,filtered:sky}
  const optics={ren:metal,present:pad.present,probe,meter:{previousTime:1},indirect:{valid:true}}
  let sizes=0
  const g={ren:metal,optics,pixelScale:.35,lastRoute:{},scene:{environment:sky},
    makeRenderer:()=>web,resize:()=>sizes++}
  const leave=coursePreview(pad,g)
  assert.equal(g.ren,web)
  assert.equal(optics.ren,web)
  assert.equal(optics.present,null)
  assert.equal(g.pixelScale,1)
  assert.ok(stream.editing)
  stream.notify()
  assert.equal(visible.at(-1),false)
  assert.equal(g.scene.environment,null)
  let disposed=0
  probe.filtered={dispose:()=>disposed++}
  leave();leave()
  assert.equal(g.ren,metal)
  assert.equal(optics.ren,metal)
  assert.equal(optics.present,pad.present)
  assert.equal(g.pixelScale,.35)
  assert.equal(g.scene.environment,sky)
  assert.equal(probe.filtered,sky)
  assert.equal(g.lastRoute,null)
  assert.equal(optics.meter.previousTime,undefined)
  assert.equal(optics.indirect.valid,false)
  assert.equal(sizes,1)
  assert.equal(disposed,1)
  assert.equal(stream.editing,false)
  stream.notify()
  assert.equal(visible.at(-1),true)
})

test('Korea window also suspends full-screen presentation in WebGL compatibility mode',t=>{
  environment(t)
  const pad=createUpscaler({supported:true,native:false,flow:false,tweak:{}})
  const ren={},sky={}
  const optics={ren,present:pad.present,probe:{filtered:sky},meter:{},indirect:{}}
  const g={ren,optics,pixelScale:.56,scene:{environment:sky},resize(){}}
  const leave=coursePreview(pad,g)
  assert.equal(optics.present,null)
  assert.equal(g.ren,ren)
  assert.equal(g.scene.environment,sky)
  leave()
  assert.equal(optics.present,pad.present)
  assert.equal(optics.probe.filtered,sky)
  assert.equal(g.pixelScale,.56)
})

test('bounded display gaps are skipped only on a live iPad ride with continuous, fresh power',t=>{
  const {events}=environment(t)
  const pad=createUpscaler({supported:true,native:true,tweak:{},qa:true})
  pad.createContext({})
  pad.bind(()=>{},()=>({}),()=>{},()=>{})
  const trainer={read:()=>({valid:true,watts:0})}
  assert.equal(pad.rideDelta(1.2,30,trainer),1.2)
  pad.riding(true,true)
  for(const dt of [.08,1,1.001,1.21,2.499,2.5,4]){
    assert.equal(pad.rideDelta(dt,30,trainer),dt>1&&dt<2.5?0:dt)
    assert.equal(pad.rideDelta(dt,30),dt)
    assert.equal(pad.rideDelta(dt,30,{...trainer,signalGap:true}),dt)
    assert.equal(pad.rideDelta(dt,30,{read:()=>({valid:false})}),dt)
  }
  assert.equal(globalThis.pelagicProbe().gapResets,3)
  pad.riding(false)
  assert.equal(pad.rideDelta(1.2,30,trainer),1.2)
  assert.deepEqual(events.map(x=>x.active),[true,false])
})

test('a saturated Metal queue stops submissions while the controller clock continues',t=>{
  environment(t)
  const pad=createUpscaler({supported:true,native:true,tweak:{},qa:true})
  const stream=pad.createContext({})
  pad.bind(()=>{},()=>({}),()=>{},()=>{})
  pad.riding(true)
  stream.backlog=2
  for(let i=0;i<9;i++)assert.deepEqual(pad.presentation(.25),{draw:false,dt:0,stalled:false})
  stream.stats.accepted++
  assert.equal(pad.presentation(.25).stalled,false)
  stream.backlog=1
  assert.deepEqual(pad.presentation(.125),{draw:true,dt:2.625,stalled:false})
  assert.equal(pad.presentation(.25).dt,.25)
  stream.backlog=2
  for(let i=0;i<9;i++)assert.equal(pad.presentation(.25).stalled,false)
  assert.equal(pad.presentation(.25).stalled,true)
  assert.equal(globalThis.pelagicProbe().queueSkips,20)
  pad.riding(false);pad.riding(true)
  stream.backlog=0
  assert.deepEqual(pad.presentation(.03),{draw:true,dt:.03,stalled:false})
})

test('pausing preserves a detected sensor outage even when the first returning packet arrived before the delayed frame',t=>{
  environment(t)
  const pad=createUpscaler({supported:true,native:true,tweak:{},qa:true,simulated:true})
  const link=pad.trainer(()=>{})
  let now=1200
  link.clock=link.wall=()=>now
  link.set('waiting')
  const power=()=>link.measurement({at:now,source:'CPS',bytes:[0,0,177,0]})
  power()
  pad.riding(true,true)
  now+=2510
  power()
  assert(link.signalGap&&link.recovering&&link.read().valid)
  pad.riding(false)
  assert(link.signalGap&&link.recovering)
  now+=250
  power()
  assert(!link.recovering&&link.signalGap)
  pad.riding(true)
  assert.equal(link.signalGap,false)
})

test('home to a Korean departure resets display history once, a manual resume keeps it',t=>{
  const {events}=environment(t)
  const pad=createUpscaler({supported:true,native:true,tweak:{}})
  pad.home()
  pad.riding(true)
  pad.riding(false)
  pad.riding(true)
  pad.riding(false)
  pad.home()
  pad.riding(true)
  assert.deepEqual(events.map(x=>[x.active,x.fresh]),[
    [true,true],[false,false],[true,false],[false,false],[true,true]
  ])
})
