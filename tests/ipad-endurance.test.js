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
