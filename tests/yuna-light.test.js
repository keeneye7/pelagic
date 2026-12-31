// SPDX-License-Identifier: MIT
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,ShaderLib,Vector3,PerspectiveCamera,LinearFilter,LinearMipmapLinearFilter} from 'three'
import {surfaces,unpack} from '../src/riderData.js'
import {starterByName} from '../src/wardrobe.js'
import {gnmFace} from '../src/face.js'
import {blinkAt} from '../src/portraitMotion.js'
import {LightResponse,riverExposure,roadExposure,studioExposure} from '../src/openStudio/lightResponse.js'
import {layerShader} from '../src/openStudio/lightMaterial.js'
import {buildToneTable,width} from '../src/openStudio/spectral.js'
import {microField,size} from '../src/openStudio/micro.js'
import {holdState} from '../src/pedalDynamics.js'
import {lightFaces} from '../src/korea/daylight.js'
import {persona,castRoles} from '../src/korea/people/identity.js'
import {District} from '../src/korea/places/index.js'
import {seongsuStation,southSun} from '../src/korea/places/seongsu.js'
import {mapped} from '../tools/korea/places/check-sightlines.mjs'

const near=(x,y,t=1e-9)=>assert.ok(Math.abs(x-y)<=t,[x,y,t].join(' '))
test('A light step matches the approved kinetics at different draw rates',()=>{
  for(const fps of [5,24,30,60,90,120,240]){
    const r=new LightResponse()
    r.sample(-.1,0)
    r.sample(0,1)
    for(const t of [0,.05,.1,.14,.175,.29,.54,1.8,2.15]){
      while(t-r.time>1/fps)r.sample(r.time+1/fps,1)
      r.sample(t,1)
      const iris=-.14+.264*Math.exp(-Math.max(0,t-.17)/.23)
      const lid=.118*(1-Math.exp(-Math.max(0,t-.055)/.083))+
        .343*(1-Math.exp(-Math.max(0,t-.055)/.053))*Math.exp(-Math.max(0,t-.114)/.334)
      near(r.pupil,iris)
      near(r.lid,lid)
    }
    const p=r.pupil
    r.sample(2.15,0)
    r.sample(2.31,0)
    assert.ok(r.pupil<=p&&r.lid<.07)
    r.sample(2.7,0)
    assert.ok(r.pupil>-.03&&r.pupil<.02&&r.lid<.012)
  }
})
test('Delayed targets can keep changing without freezing, drifting between draws or leaking into another scene',()=>{
  const r=new LightResponse()
  for(let i=0;i<=1500;i++){
    const x=i/1500
    r.sample(i/790,x)
    assert.ok(r.count<=r.times.length&&r.lid<=.46&&r.lid>=0)
    assert.ok(Number.isFinite(r.pupil))
  }
  assert.ok(r.pupil<-.08)
  const frozen={lid:r.lid,pupil:r.pupil,count:r.count}
  for(let i=0;i<60;i++)r.sample(1500/790,1)
  for(const [k,v] of Object.entries(frozen))assert.equal(r[k],v)
  const restore=holdState(r)
  r.sample(.012,0)
  near(r.pupil,.124)
  restore()
  for(const [k,v] of Object.entries(frozen))assert.equal(r[k],v)
  r.sample(1.91,0,false,'gallery')
  near(r.pupil,.124)
  r.sample(1.92,1,true,'gallery')
  near(r.lid,.118)
  near(r.pupil,-.14)
  r.sample(3,0,false,'gallery')
  near(r.pupil,.124)
})
test('Studio key and fill reproduce all three review exposures, independent of camera position',()=>{
  for(const [turn,key,fill,target] of [[26,.18,.912,0],[26,1.35,.844,1],[9,1.11,.94,.69]]){
    const angle=turn*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
    const position=new Vector3(c*4.37-s*4.23,3.84,-c*4.23-s*4.37)
    const light={position,intensity:key*2.48,target:{position:new Vector3()}}
    const read=()=>studioExposure(light,{intensity:fill*1.014})
    near(read(),target,.002)
    const a=read(),shift=new Vector3(2,1,-.5)
    position.add(shift);light.target.position.add(shift)
    near(read(),a)
    position.z=9
    assert.ok(read()<=a)
  }
  const bright=roadExposure({},null)
  assert.ok(roadExposure({snow:1})>bright)
  assert.ok(roadExposure({cover:.86})<bright*.25)
  assert.ok(roadExposure({},{marine:{value:.98}})<bright*.5)
})
test('Relative two-layer table preserves neutral albedo and separates pigment and vascular shifts',()=>{
  const tone=buildToneTable(),c=(x,y)=>tone.subarray((x+y*width)*4,(1+x+y*width)*4)
  assert.equal(tone.length,width*width*4)
  assert.deepEqual([...c(16,16)],[128,128,128,255])
  assert.ok(c(32,16)[2]<c(32,16)[0]&&c(0,16)[2]>128)
  assert.ok(c(16,32)[1]<c(16,32)[0]&&c(16,0)[1]>128)
  for(let i=0;i<tone.length;i+=4)for(let j=0;j<3;j++)assert.ok(tone[i+j]>0&&tone[i+j]<255)
})
test('Skin relief is deterministic with separate fine furrows and sparse moisture',()=>{
  const field=microField()
  assert.deepEqual(field,microField())
  assert.equal(field.length,4*size*size)
  let wet=0,edges=0
  for(let p=0;p<field.length;p+=4){
    if(field[p+2])wet++
    if(field[p]<98)edges++
    assert.ok(!field[p+2]||field[p+3])
  }
  assert.ok(wet>size*size*.004&&wet<size*size*.06)
  assert.ok(edges>size*size*.06&&edges<size*size*.47)
})
for(const name of ['body','heads','surface','expressions','forms','cloth']){
  const bytes=readFileSync(new URL('../public/rider/'+name+'.bin',import.meta.url))
  Object.assign(surfaces,unpack(Uint8Array.from(bytes).buffer))
}
function compile(m){
  const s={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader}
  m.onBeforeCompile(s)
  return s
}

test('All five Yuna roles share two immutable images, while their eyes stay independent',()=>{
  const rigs=castRoles.map(role=>gnmFace(new Group(),persona(role,-1).fit))
  const shaders=rigs.map(f=>compile(f.face.material))
  const s=shaders[0]
  assert.equal(s.uniforms.toneTable.value.minFilter,LinearFilter)
  assert.equal(s.uniforms.microRelief.value.minFilter,LinearMipmapLinearFilter)
  for(const shader of shaders){
    for(const name of ['toneTable','microRelief'])assert.equal(shader.uniforms[name].value,s.uniforms[name].value)
    assert.match(shader.fragmentShader,/float catchMask=/)
    assert.match(shader.fragmentShader,/float skinGloss=/)
  }
  assert.equal(new Set(rigs.map(f=>f.exposure)).size,rigs.length)
  assert.equal(new Set(shaders.map(s=>s.uniforms.performanceCue.value)).size,rigs.length)
  const other=gnmFace(new Group(),persona('road',1).fit)
  const plain=compile(other.face.material)
  assert.equal(other.adapt,null)
  assert.ok(!('toneTable' in plain.uniforms))
  assert.doesNotMatch(plain.fragmentShader,/microRelief|catchMask/)
  assert.throws(()=>layerShader('missing'),/changed/)
  rigs.forEach(r=>r.dispose());other.dispose()
})

test('Effort, eyelid closure and the pupil retain the native blink even on a second render pass',()=>{
  const rig=gnmFace(new Group(),starterByName('Yuna').fit)
  const u=rig.face.material.userData
  for(const t of [1.63,1.147+.374*8+.078,4.29]){
    rig.express(t,1.51,15,false,false)
    const base=u.cue.z,fatigue=u.cue.w,pose=rig.face.morphTargetInfluences.slice()
    const native=u.closure.value,blink=blinkAt(t,8)
    rig.adapt(1,true,'road')
    near(u.cue.z,base-.14)
    near(u.closure.value,native+(1-native)*.118)
    if(blink===1)assert.equal(u.closure.value,1)
    for(let j=0;j<8;j++)rig.adapt(1,false,'road')
    near(u.cue.z,base-.14)
    near(u.cue.w,fatigue)
    assert.deepEqual(rig.face.morphTargetInfluences,pose)
    rig.adapt(0,true,'road')
    near(u.closure.value,native)
    near(u.cue.z,base+.124)
  }
  rig.dispose()
})

test('The first blink cannot change the rest surface or remain open if a portrait build throws',()=>{
  const f=gnmFace(new Group(),starterByName('Yuna').fit)
  const read=()=>f.face.geometry.attributes.position.array.slice()
  const open=read()
  f.express(1.63,0,0,false,true)
  f.adapt(1,true,'studio')
  const narrowed=read()
  assert.ok(!open.every((v,i)=>v===narrowed[i]))
  assert.deepEqual(f.atRest(read),open)
  assert.deepEqual(read(),narrowed)
  assert.throws(()=>f.atRest(()=>{throw Error('stop')}),/stop/)
  assert.deepEqual(read(),narrowed)
  f.dispose()
})

test('Bridge lighting belongs to each visible rider, without changing the reflection factors or the pilot in first person',()=>{
  const pilot=gnmFace(new Group(),starterByName('Yuna').fit)
  const passer=gnmFace(new Group(),starterByName('Yuna').fit)
  for(const f of [pilot,passer])f.express(1,0,0,false,false)
  const rig={root:{visible:true},rig:{facial:passer}}
  const traffic={near:[{rig,uid:'visitor'}],visible:[{uid:'visitor',p:14,lane:2}]}
  const world={standard:false,g:{optics:{cut:true}},actor:{rig:{facial:pilot}},traffic,mist:0}
  const ride={s:8,lane:1,r:{cover:0},korea:{view:3},route:{canopy:[]}}
  const district={shade:()=>0,shadeAtStation:(s,lane)=>Number(s===8&&lane===1)}
  const value=lightFaces(world,district,ride,1)
  near(value.x,.11)
  near(value.y,.57)
  assert.equal(value.z,1)
  assert.ok(pilot.exposure.pupil>.10&&passer.exposure.pupil<-.13)
  const p=pilot.exposure.pupil,v=passer.exposure.pupil
  ride.korea.view=4
  ride.s=14;world.mist=1
  rig.root.visible=false
  lightFaces(world,district,ride,0)
  near(pilot.exposure.pupil,p)
  near(passer.exposure.pupil,v)
  pilot.dispose();passer.dispose()
})

test('Both mapped Seongsu passages drive the same shade, glare, recovery and second shadow sequence',()=>{
  const journeys=['kr-river-01','kr-cross-03'].map(mode=>{
    const {route,doc,data,seoul,pack}=mapped(mode)
    const district=new District(new Group(),route,doc,data,seoul,pack)
    const s=seongsuStation(route),l=new LightResponse(),steps=[]
    const facial={daylight:new Vector3(),adapt:(x,cut,context)=>l.sample(steps.length/60,x,cut,context)}
    const world={standard:true,g:{hero:{facial},optics:{cut:false}},traffic:{near:[]},mist:0}
    district.ctx.finishes.uniforms.krSun.value.set(southSun.x,.84-.73*.079+.15,southSun.z).normalize()
    try{
      for(let i=0;i<=900;i++){
        const p=s-50+i/6,r=route.sample(p,true)
        const ride={route,s:p,r,korea:{view:3},lane:.647}
        const light=lightFaces(world,district,ride,district.shade(p))
        near(l.level,riverExposure(light.x,light.y))
        steps.push({level:l.level,pupil:l.pupil,lid:l.lid})
      }
      assert.ok(steps[0].pupil<-.13&&steps[300].pupil>.09)
      assert.ok(steps[300].lid<.001)
      assert.ok(Math.max(...steps.slice(370,449).map(d=>d.lid))>.22)
      assert.ok(steps[540].pupil<-.13&&steps[540].lid<.13)
      assert.ok(steps[660].level<.1&&steps[780].level>.9)
      assert.ok(steps[660].pupil>steps[600].pupil+.06)
      assert.ok(steps.at(-1).lid<.12)
      return steps
    }finally{district.dispose()}
  })
  // The centre lines are sampled on different grids. The steepest part
  // of the lid response can land one sample later on the through-route.
  const onset=path=>path.findIndex((v,i)=>i>360&&v.lid>.035)
  near(onset(journeys[0]),onset(journeys[1]),1)
  const peak=path=>Math.max(...path.slice(360,480).map(v=>v.lid))
  near(peak(journeys[0]),peak(journeys[1]),.005)
  let error=0
  for(let t=0;t<journeys[0].length;t++){
    near(journeys[0][t].pupil,journeys[1][t].pupil,.012)
    error+=Math.abs(journeys[0][t].lid-journeys[1][t].lid)
  }
  assert.ok(error/journeys[0].length<.002)
})

test('Coverage uses the projected head size and never changes the neutral mesh inspection',()=>{
  const f=gnmFace(new Group(),starterByName('Yuna').fit)
  const cam=new PerspectiveCamera(50,1,.1,200)
  const control=compile(f.face.material).uniforms.yunaDetail.value
  const drawAt=d=>{
    cam.position.z=d;cam.updateMatrixWorld()
    f.face.onBeforeRender(null,null,cam)
    return control.toArray()
  }
  assert.deepEqual(drawAt(.8),[1,1])
  assert.deepEqual(drawAt(24),[0,0])
  const a=drawAt(6)
  assert.ok(a[0]===1&&a[1]>0&&a[1]<1)
  cam.fov=19;cam.updateProjectionMatrix()
  assert.deepEqual(drawAt(6),[1,1])
  f.study.value=1
  assert.deepEqual(drawAt(.8),[0,0])
  f.dispose()
})
