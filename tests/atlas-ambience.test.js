import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {RideSound} from '../src/audio.js'
import {AtlasRoute} from '../src/atlas/route.js'
import {ambience} from '../src/atlas/ambience.js'

// Use the deployed routes and the actual car transforms without a renderer.
async function course(id){
  const data=JSON.parse(readFileSync(new URL('../public/atlas/'+id+'.json',import.meta.url)))
  const route=new AtlasRoute(data)
  if(data.park)route.riverMotion=data.rivers
  else{
    const {buildCity}=await import('../src/atlas/'+id+'.js')
    const noop=()=>{}
    route.railMotion=[]
    buildCity({data,route,at:(...a)=>route.at(...a),ground:()=>3.1,
      exclude:noop,beam:noop,tube:noop,box:noop,face:noop,wall:noop,facade:noop,label:noop,
      mover:(_,move)=>route.railMotion.push(move)})
  }
  return route
}
function listen(route,s,clock){
  const channels={}
  const f={field(name,t,kind,gain,hz,pan){
    assert.ok(Number.isFinite(gain+hz+pan)&&Math.abs(pan)<=1&&gain>=0&&gain<.17)
    if(gain>.00028)channels[name]={gain,pan}
  }}
  const reflection=ambience(f,0,clock,route,route.sample(s),.647)
  assert.ok(reflection>=0&&reflection<.3)
  return channels
}

test('The Asakusa train crosses left to right and the Manhattan train passes on the left',async()=>{
  const tokyo=await course('tokyo'),nyc=await course('nyc')
  assert.ok(listen(tokyo,2219,68.8).steel.pan<-.5)
  assert.ok(listen(tokyo,2219,70.6).axles.gain>.1)
  assert.ok(listen(tokyo,2219,72.7).steel.pan>.5)
  assert.equal(listen(tokyo,2219,18).span,undefined)
  assert.ok(listen(nyc,4745,28).steel.pan<-.4)
  assert.ok(listen(nyc,1464,18).piles.pan<0)
  assert.ok(listen(tokyo,2324,18).piles.pan>0)
})

test('Banpo valves swing separately. Commuter noise follows the two railway spans',async()=>{
  const route=await course('seoul')
  const a=listen(route,1230,3),b=listen(route,1230,6)
  assert.ok(a.jetL.pan<0&&a.jetR.pan>0&&a.jetL.gain!==a.jetR.gain)
  assert.notEqual(a.basin.gain,b.basin.gain)
  assert.equal(listen(route,100,3).jetR,undefined)
  assert.ok(listen(route,2868,39.65).span.gain>.09)
  assert.ok(listen(route,5529,26.55).span.gain>.09)
})

test('River proximity, falls and forest ride on separate layers and survive lap boundaries',async()=>{
  const valley=await course('yosemite'),zion=await course('zion')
  const near=listen(zion,380,15),far=listen(zion,2250,15)
  assert.ok(near.rapids.gain>3*far.rapids.gain&&near.current.pan>.5)
  assert.ok(far.needles&&far.grove)
  assert.ok(listen(valley,1700,15).plunge.pan>.4)
  assert.equal(listen(valley,9890,15).plunge,undefined)
  assert.deepEqual(listen(valley,9890+valley.length,15),listen(valley,9890,15))
})
function mockAudio(stereo=true,rate=12000){
  const sources=[]
  const finite=(...args)=>{for(const n of args)assert.ok(Number.isFinite(n))}
  const param=()=>({value:0,setTargetAtTime:finite,setValueAtTime:finite,
    cancelScheduledValues:finite,linearRampToValueAtTime:finite,exponentialRampToValueAtTime:finite})
  const node=()=>({connect(){},disconnect(){this.done=true}})
  const ctx={
    sources,sampleRate:rate,currentTime:0,destination:node(),
    createGain:()=>({...node(),gain:param()}),
    createBiquadFilter:()=>({...node(),frequency:param(),Q:param(),gain:param()}),
    createWaveShaper:node,createConvolver:node,
    createBuffer:(channels,length,hz)=>{
      const data=Array.from({length:channels},()=>new Float32Array(length))
      return {duration:length/hz,getChannelData:i=>data[i]}
    },
    createBufferSource(){
      const source={...node(),playbackRate:param(),
        start(t,offset){finite(t,offset);this.startTime=t;sources.push(this)},
        stop(t){finite(t);this.stopTime=t}}
      return source
    }
  }
  if(stereo)ctx.createStereoPanner=()=>({...node(),pan:param()})
  return ctx
}

test('Offline timing, user mute, stop and a legacy jump release the scenery graph',async()=>{
  const route=await course('tokyo'),ctx=mockAudio(),sound=new RideSound(ctx)
  const ride={route,s:2219,r:route.sample(2219),lane:.647,speed:10,mountain:true}
  sound.update(ride,70.6,1)
  assert.equal(sound.fx,undefined)
  sound.active=false;sound.unlock()
  assert.equal(sound.fx,undefined)
  sound.active=true;sound.unlock()
  assert.equal(ctx.sources.length,0)
  sound.update(ride,70.6,2)
  const fx=sound.fx,fields=fx.fields,train=fields.get('axles'),src=train.source
  assert.equal(src.startTime,2)
  assert.ok(train.level>.1)
  sound.update({...ride,route:{alpine:true}},70.65,2.05)
  assert.equal(fields.size,0)
  assert.ok(src.stopTime>2.05&&src.stopTime<2.5)
  sound.update(ride,70.7,2.1)
  src.onended()
  assert.ok(src.done&&train.filter.done&&train.pos.done)
  assert.ok(!fields.get('axles').filter.done)
  sound.update({...ride,speed:0},70.8,2.2)
  assert.equal(fields.size,0)
  assert.equal(fx.on,false)
  ctx.currentTime=2.3
  sound.update(ride,70.9,2.3)
  sound.active=false
  assert.ok(sound.paused&&!fx.on)
  assert.equal(fields.size,0)
  assert.ok(ctx.sources.every(source=>source.stopTime>=source.startTime))
})

test('Mono fallback keeps the direct bus connected after leaving a course',async()=>{
  const ctx=mockAudio(false),sound=new RideSound(ctx),route=await course('seoul')
  const ride={route,s:1230,r:route.sample(1230),speed:9,mountain:true}
  sound.unlock()
  sound.update(ride,3)
  const fx=sound.fx,jet=fx.fields.get('jetL'),src=jet.source
  assert.equal(jet.pos,fx.direct)
  sound.stop()
  src.onended()
  assert.ok(jet.filter.done&&!fx.direct.done)
  assert.equal(fx.fields.size,0)
})
