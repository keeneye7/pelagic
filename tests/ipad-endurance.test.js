import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createUpscaler} from '../apple/Web/upscale.js'

function environment(t,stored='4'){
  const names=['document','localStorage','prompt','WebGLRenderingContext','WebGL2RenderingContext',
    'webkit','pelagicRideReport','pelagicDisableFlow','pelagicSuspend','pelagicThermal','pelagicProbe']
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
