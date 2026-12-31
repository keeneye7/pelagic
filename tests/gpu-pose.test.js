// SPDX-License-Identifier: MIT
import {test,before} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PoseGPU} from '../src/gpu/pose/index.js'
import {holdState} from '../src/pedalDynamics.js'
import {attachPose} from '../apple/Web/deform.js'
import {op} from '../apple/Web/commands.js'
import {fixture,loadSamples} from '../tools/gpu/pose-samples.mjs'
import {makeActor,looks,dressActor,stepActor} from '../tools/gpu/pose-wardrobe.mjs'
import {garmentBank} from '../src/korea/people/garment.js'
import {persona} from '../src/korea/people/identity.js'

before(async()=>loadSamples(async key=>
  Uint8Array.from(await readFile(new URL('../public/'+key,import.meta.url))).buffer))

// Device recorder only. Real WGSL parity and direct vertex consumption run
// in tools/gpu/pose-sw.mjs on an explicitly selected SwiftShader adapter.
const usage={COPY_SRC:4,COPY_DST:8,VERTEX:32,STORAGE:128}
const options={compute:4,usage}
function recorder({limit=16*1024*1024,errors=[],failAt=-1}={}){
  const buffers=[],writes=[],steps=[],copies=[]
  const lost=Promise.withResolvers()
  const device={
    limits:{maxBufferSize:limit,maxStorageBufferBindingSize:limit,
      minStorageBufferOffsetAlignment:256,maxComputeWorkgroupsPerDimension:65535},
    lost:lost.promise,
    createShaderModule({code}){
      assert(['clothes','knots','strands','folds'].every(step=>code.includes('fn '+step+'(')))
      return {getCompilationInfo:async()=>({messages:errors})}
    },
    createComputePipelineAsync:async p=>p.compute.entryPoint,
    createBindGroupLayout:l=>l,createPipelineLayout:l=>l,createBindGroup:g=>g,
    createBuffer(spec){
      if(buffers.length===failAt)throw Error('Allocation failed')
      const buffer={...spec,destroy(){
        assert.equal(this.dead,undefined)
        this.dead=true
      }}
      buffers.push(buffer)
      return buffer
    },
    queue:{writeBuffer(buffer,offset,arr){
      assert.equal(offset,0)
      assert.equal(buffer.size,arr.byteLength)
      assert(!buffer.dead)
      writes.push({buffer,data:arr.slice()})
    }}
  }
  const encoder={
    copyBufferToBuffer(src,at,dst,into,size){
      assert(src.usage&usage.COPY_SRC)
      assert(dst.usage&usage.VERTEX)
      assert(at%4===0&&at+size<=src.size&&into+size<=dst.size)
      copies.push({src,at,dst,into,size})
    },
    beginComputePass(){
      let stage,group
      return {
        setPipeline(p){stage=p},
        setBindGroup(i,g){assert.equal(i,0);group=g},
        dispatchWorkgroups(n){
          assert(group&&stage&&n>0)
          steps.push({group,stage,n})
        },
        end(){}
      }
    }
  }
  return {device,get encoder(){return {...encoder}},buffers,writes,steps,copies,lose:()=>lost.resolve('destroyed')}
}
const checkRestored=(source,ref)=>{
  for(const [i,a] of source.channels.entries())assert.deepEqual(a.array,ref.channels[i].array)
}

test('The original CPU path and partial uploads do not claim pose ownership',async()=>{
  const r=recorder(),gpu=await PoseGPU.create(r.device,options)
  const active=fixture(),ref=fixture()
  assert.equal(gpu.track(new Float32Array(4)),false)
  const point=active.position.array
  assert(!Object.keys(point).includes('pelagicPose'))
  assert(gpu.track(point)&&gpu.track(active.position))
  assert.equal(point.pelagicPose.project,undefined)
  active.step(0);ref.step(0)
  checkRestored(active,ref)
  assert.equal(gpu.vertex(point),null)
  assert.equal(gpu.encode(r.encoder),0)
  assert.equal(r.buffers.length,0)
  gpu.forget(point)
  const foreign=()=>false
  point.pelagicPose.project=foreign
  assert(!gpu.track(point))
  gpu.dispose()
  assert.equal(point.pelagicPose.project,foreign)
  delete point.pelagicPose.project
  active.dispose();ref.dispose()
})

test('The same device buffers hold the live pose across frames, with distinct byte offsets per channel',async()=>{
  const r=recorder(),gpu=await PoseGPU.create(r.device,options),a=fixture()
  for(const attr of a.channels)assert(gpu.track(attr.array))
  const initial=a.position.array.slice()
  a.step(0)
  assert.deepEqual(a.position.array,initial)
  assert.equal(gpu.vertex(a.position),null)
  assert.equal(gpu.encode(r.encoder),3)
  assert.equal(gpu.encode(r.encoder),0)
  assert.deepEqual(r.steps.map(o=>o.stage),['clothes','knots','strands'])
  assert.equal(r.copies.length,1)
  assert.equal(r.copies[0].size,a.position.array.byteLength)
  const views=a.channels.map(attr=>gpu.vertex(attr.array))
  for(const [i,v] of views.entries()){
    const attr=a.channels[i]
    assert.equal(v.stride,attr.itemSize*4)
    assert.equal(v.size,attr.array.byteLength)
    assert.equal(v.format,'float32x'+attr.itemSize)
    assert.equal(v.offset%256,0)
    assert.equal(v.buffer.usage,usage.STORAGE|usage.VERTEX|usage.COPY_DST)
    if(i===1||i===2||i===4){
      const prev=views[i-1]
      assert.equal(v.buffer,prev.buffer)
      assert(v.offset>=prev.offset+prev.size)
    }
  }
  assert.notEqual(views[0].buffer,views[3].buffer)
  assert.equal(r.buffers.length,6)
  assert.equal(r.writes.length,4)
  a.step(1);a.step(2)
  assert.equal(gpu.encode(r.encoder),3)
  assert.equal(r.writes.length,6)
  assert.equal(r.copies.length,1)
  assert.equal(r.buffers.length,6)
  for(const [i,v] of views.entries())assert.equal(gpu.vertex(a.channels[i]),v)
  assert.equal(r.writes.slice(-2).reduce((s,o)=>s+o.data.byteLength,0),19876)
  assert.equal(gpu.vertex(a.suit.mesh.geometry.attributes.normal),null)
  a.suit.surface.unpose()
  assert.equal(gpu.vertex(a.position),null)
  a.suit.surface.apply(a.d)
  assert.equal(gpu.encode(r.encoder),1)
  a.step(3)
  a.suit.surface.unpose()
  assert.equal(gpu.encode(r.encoder),2)
  assert.equal(gpu.vertex(a.position),null)
  gpu.dispose();gpu.dispose()
  assert(r.buffers.every(b=>b.dead))
  a.dispose()
})

test('Reusing control points across body and strand edits replaces only the affected rest packet',async()=>{
  const r=recorder(),gpu=await PoseGPU.create(r.device,options),a=fixture()
  assert.equal(gpu.trackGeometry(a.suit.mesh.geometry),2)
  for(const channel of a.h.surface.arrays)gpu.track(channel)
  a.step(0);gpu.encode(r.encoder)
  const hair=gpu.vertex(a.h.position).buffer,body=gpu.vertex(a.position).buffer
  const serial=a.d.serial,controls=a.h.q.slice()
  a.reshape(87)
  a.suit.surface.apply(a.d)
  assert.equal(gpu.encode(r.encoder),1)
  assert.equal(a.d.serial,serial)
  assert(body.dead)
  const updated=gpu.vertex(a.position).buffer
  assert.notEqual(body,updated)
  assert.equal(gpu.vertex(a.h.position).buffer,hair)
  const h=a.h
  h.bind=h.bind.slice()
  h.bind[0]+=.001
  h.render({x:h.anchor[0],y:h.anchor[1],z:h.anchor[2]})
  assert.equal(gpu.encode(r.encoder),2)
  assert.deepEqual(h.q,controls)
  assert(hair.dead)
  assert.notEqual(gpu.vertex(h.position).buffer,hair)
  assert.equal(gpu.vertex(a.position).buffer,updated)
  assert.equal(gpu.stats.uploads,4)
  const held=gpu.vertex(h.normal).buffer
  h.bind[0]+=.001
  assert(gpu.invalidate(h.position))
  assert.equal(gpu.encode(r.encoder),2)
  assert(held.dead)
  assert.equal(gpu.stats.uploads,5)
  assert.deepEqual(h.q,controls)
  gpu.forgetGeometry(a.suit.mesh.geometry)
  assert.equal(gpu.surfaces.size,1)
  assert(updated.dead)
  gpu.dispose()
  assert(r.buffers.every(b=>b.dead))
  a.dispose()
})

test('Adapter loss restores a paused CPU pose and new device ownership reconnects without readback',async()=>{
  const a=fixture('twins'),ref=fixture('twins')
  const r=recorder(),first=await PoseGPU.create(r.device,options)
  for(const attr of a.channels)first.track(attr)
  for(const frame of [0,1,2]){
    ref.step(frame);a.step(frame)
    first.encode(r.encoder)
  }
  r.lose()
  await r.device.lost
  assert(first.disposed)
  assert(r.buffers.every(b=>b.dead))
  assert.equal(first.surfaces.size,0)
  checkRestored(a,ref)
  const r2=recorder(),second=await PoseGPU.create(r2.device,options)
  for(const attr of a.channels){
    assert.equal(first.vertex(attr),null)
    assert(second.track(attr))
  }
  a.step(3);ref.step(3)
  assert.equal(second.encode(r2.encoder),3)
  assert(second.forget(a.h.position))
  assert(!second.forget(a.h.position))
  assert.equal(second.vertex(a.h.normal),null)
  assert(second.vertex(a.position))
  a.step(4);ref.step(4)
  second.dispose()
  checkRestored(a,ref)
  assert(r2.buffers.every(b=>b.dead))
  a.dispose();ref.dispose()
})

test('Device limits, allocation failure and partial garment registration keep the CPU vertex writer',async()=>{
  for(const params of [{limit:256},{failAt:1}]){
    const r=recorder(params),gpu=await PoseGPU.create(r.device,options)
    const a=fixture(null),ref=fixture(null)
    gpu.trackGeometry(a.suit.mesh.geometry)
    a.step(0);ref.step(0)
    assert.equal(gpu.stats.fallbacks,1)
    assert.equal(gpu.encode(r.encoder),0)
    assert.equal(gpu.vertex(a.position),null)
    checkRestored(a,ref)
    gpu.dispose()
    assert(r.buffers.every(b=>b.dead))
    a.dispose();ref.dispose()
  }
  const r=recorder(),gpu=await PoseGPU.create(r.device,options)
  const a=fixture(null)
  const fabric=garmentBank(a.suit.mesh,persona('road',-1))
  assert(gpu.track(a.position))
  assert(gpu.track(a.living))
  a.step(0)
  fabric.apply({phase:.54,rise:0,speed:7})
  assert(fabric.maximum>0)
  assert.equal(gpu.encode(r.encoder),0)
  assert.equal(gpu.vertex(a.living),null)
  gpu.dispose();a.dispose()
  const invalid=recorder({errors:[{type:'error',lineNum:17,message:'invalid'}]})
  await assert.rejects(PoseGPU.create(invalid.device,options),/17 invalid/)
})

test('A renderer can defer retiring superseded buffers until the current submission completes',async()=>{
  const r=recorder(),released=[]
  const gpu=await PoseGPU.create(r.device,{...options,retire:buffer=>released.push(buffer)})
  const a=fixture(null)
  gpu.trackGeometry(a.suit.mesh.geometry)
  a.step(0)
  gpu.encode(r.encoder)
  const prior=gpu.vertex(a.position).buffer
  a.reshape(-72)
  a.suit.surface.apply(a.d)
  gpu.encode(r.encoder)
  assert.equal(released.length,3)
  assert(released.includes(prior)&&!prior.dead)
  for(const buffer of released)buffer.destroy()
  gpu.dispose()
  assert(r.buffers.every(b=>b.dead))
  a.dispose()
})

test('Riders share pipelines without crossing motion, lifetime or ownership between devices',async()=>{
  const r=recorder(),gpu=await PoseGPU.create(r.device,options)
  const other=recorder(),next=await PoseGPU.create(other.device,options)
  const yuna=fixture('sideTail'),san=fixture(null,'San Kim')
  for(const a of [...yuna.channels,...san.channels])assert(gpu.track(a))
  assert(!next.track(yuna.position))
  yuna.step(0);san.step(0)
  assert.equal(gpu.encode(r.encoder),4)
  assert.equal(gpu.surfaces.size,3)
  const before=gpu.vertex(san.position)
  assert.notEqual(before.buffer,gpu.vertex(yuna.position).buffer)
  yuna.step(1)
  for(const a of yuna.channels)assert(gpu.forget(a))
  assert.equal(gpu.encode(r.encoder),0)
  assert.equal(gpu.surfaces.size,1)
  assert(!before.buffer.dead)
  for(const a of yuna.channels)assert(next.track(a))
  san.step(1);yuna.step(2)
  assert.equal(gpu.encode(r.encoder),1)
  assert.equal(next.encode(other.encoder),3)
  assert.equal(gpu.vertex(san.position),before)
  gpu.dispose()
  assert(before.buffer.dead)
  assert(!next.vertex(yuna.h.position).buffer.dead)
  next.dispose()
  assert([...other.buffers,...r.buffers].every(buffer=>buffer.dead))
  yuna.dispose();san.dispose()
})

test('Two poses recorded in one encoder get distinct controls and reuse them on later submissions',async()=>{
  const r=recorder(),gpu=await PoseGPU.create(r.device,options),a=fixture()
  for(const attr of a.channels)gpu.track(attr)
  const inputs=[]
  for(let frame=0;frame<4;frame++){
    const encoder=r.encoder
    for(let i=0;i<2;i++){
      a.step(2*frame+i)
      assert.equal(gpu.encode(encoder),3)
      const bound=[r.steps.at(-3),r.steps.at(-1)].map(s=>s.group.entries[1].resource.buffer)
      assert.deepEqual(r.writes.slice(-2).map(w=>w.buffer),bound)
      if(!frame)inputs.push(bound)
      else bound.forEach((b,j)=>assert.equal(b,inputs[i][j]))
    }
    for(let j=0;j<2;j++)assert.notEqual(inputs[0][j],inputs[1][j])
    assert.equal(r.buffers.length,8)
  }
  assert.equal(r.copies.length,1)
  assert.equal(gpu.stats.uploads,2)
  gpu.dispose()
  assert(r.buffers.every(b=>b.dead))
  a.dispose()
})

test('An intervening camera pose can rewind the same tick without changing any control or vertex',async()=>{
  const r=recorder(),gpu=await PoseGPU.create(r.device,options)
  const a=fixture('braid'),ref=fixture('braid')
  for(const attr of a.channels)gpu.track(attr)
  a.step(0);a.step(1)
  ref.step(0);ref.step(1)
  gpu.encode(r.encoder)
  const before=r.writes.slice(-2)
  const resume=[holdState(a.d),a.suit.surface.checkpoint(),a.h.checkpoint()]
  a.step(12,465)
  gpu.encode(r.encoder)
  for(const restore of resume)restore()
  a.suit.surface.apply(a.d)
  assert.equal(gpu.encode(r.encoder),3)
  const after=r.writes.slice(-2)
  for(const {buffer,data} of before)assert.deepEqual(after.find(w=>w.buffer===buffer).data,data)
  gpu.dispose()
  checkRestored(a,ref)
  a.dispose();ref.dispose()
})

test('The Apple bridge retains its own pose commands and editing fallback without starting WebGPU',async()=>{
  const a=fixture('wave'),ref=fixture('wave')
  const f=new Float32Array(500000),commands=[]
  const driver={f,u:new Uint32Array(f.buffer),reserve(code,n){
    assert(n>0&&n<=f.length)
    commands.push(code)
    return 0
  }}
  for(const [i,attr] of a.channels.entries())attachPose(driver,attr.array,i+1)
  a.step(0);ref.step(0)
  a.step(1);ref.step(1)
  assert.deepEqual(commands,[op.bindStrands,op.bindSuit,op.moveSuit,op.moveStrands,op.moveSuit,op.moveStrands])
  assert(a.h.surface.sent&&a.position.array.pelagicPose.sent)
  driver.editing=true
  a.step(2);ref.step(2)
  assert.equal(commands.length,6)
  checkRestored(a,ref)
  a.dispose();ref.dispose()
})

function restoredKit(active,reference){
  for(const [i,attr] of active.channels.entries()){
    const expected=reference.channels[i].array
    assert.equal(attr.array.length,expected.length)
    const index=attr.array.findIndex((x,j)=>x!==expected[j])
    assert.equal(index,-1,'garment channel '+i+' restoration at '+index)
  }
}

test('Korean wardrobe cells change riders and outfits without aliasing, drift or stale normals',async()=>{
  const r=recorder(),gpu=await PoseGPU.create(r.device,options)
  const active=makeActor(),reference=makeActor()
  let last,prior,view
  for(const look of looks){
    const a=dressActor(active,look,gpu),b=dressActor(reference,look)
    if(last){
      assert(view.buffer.dead)
      assert.equal(gpu.vertex(last.normal),null)
      restoredKit(last,prior)
    }
    assert.equal(gpu.surfaces.size,1)
    assert.equal(a.layer.dynamic,a.dynamic)
    assert.equal(a.position.array.pelagicPose.arrays.length,2)
    assert(!a.normal.array.pelagicPose)
    const initial=a.channels.map(attr=>attr.array.slice())
    const base=r.copies.length,n=a.dynamic?2:1
    for(const i of [0,1,3,7]){
      stepActor(active,i);stepActor(reference,i)
      // The pedestrian and spectator controls are identical after 2π.
      const count=i===1&&active.person.foot?0:n
      assert.equal(gpu.encode(r.encoder),count,[look[0],i,gpu.lastError].join(' '))
      assert.deepEqual(r.steps.slice(-n).map(s=>s.stage),a.dynamic?['clothes','folds']:['folds'])
      assert.equal(r.steps.at(-1).n,Math.ceil(a.fabric.vertices/64))
      const ctrl=r.writes.at(-1).data
      assert.equal(ctrl.byteLength,a.dynamic?5048:16)
      assert(ctrl.at(-1)>.7)
      assert.equal(r.copies.length,base+2)
      assert.equal(gpu.vertex(a.position).buffer,gpu.vertex(a.normal).buffer)
      assert.equal(!!gpu.vertex(a.living),a.dynamic)
      assert.equal(gpu.vertex(a.normal).offset%256,0)
      assert.equal(gpu.vertex(a.normal).size,a.normal.array.byteLength)
      assert.equal(gpu.vertex(a.normal).format,'float32x3')
      stepActor(active,i);stepActor(reference,i)
      assert.equal(gpu.encode(r.encoder),0)
    }
    for(const [j,attr] of a.channels.entries())assert.deepEqual(attr.array,initial[j])
    assert.equal(gpu.stats.fallbacks,0)
    assert(b.fabric.maximum>.0001)
    last=a;prior=b;view=gpu.vertex(a.normal)
  }
  active.dispose();reference.dispose()
  restoredKit(last,prior)
  assert.equal(gpu.surfaces.size,0)
  assert(r.buffers.every(buffer=>buffer.dead))
  gpu.dispose()
})

test('Garments resume a paused body on device loss, including a first CPU frame and neutral reset',async()=>{
  for(const look of [looks[0],looks[2]]){
    const active=makeActor(),reference=makeActor()
    const a=dressActor(active,look),b=dressActor(reference,look)
    const r=recorder(),gpu=await PoseGPU.create(r.device,options)
    stepActor(active,0);stepActor(reference,0)
    restoredKit(a,b)
    gpu.trackGeometry(a.geometry)
    stepActor(active,1);stepActor(reference,1)
    assert.equal(gpu.encode(r.encoder),a.dynamic?2:1)
    const old=gpu.vertex(a.normal)
    assert(gpu.invalidate(a.normal))
    assert.equal(gpu.encode(r.encoder),a.dynamic?2:1)
    assert(old.buffer.dead)
    r.lose()
    await r.device.lost
    restoredKit(a,b)
    assert(r.buffers.every(buffer=>buffer.dead))
    const next=recorder(),fresh=await PoseGPU.create(next.device,options)
    fresh.trackGeometry(a.geometry)
    stepActor(active,4);stepActor(reference,4)
    assert.equal(fresh.encode(next.encoder),a.dynamic?2:1)
    a.fabric.restore();b.fabric.restore()
    assert.equal(fresh.encode(next.encoder),a.dynamic?2:1)
    assert.equal(next.writes.at(-1).data.at(-1),0)
    fresh.dispose()
    restoredKit(a,b)
    active.dispose();reference.dispose()
  }
})

test('A failed garment allocation always keeps both CPU channels, even after a device limit',async()=>{
  for(const look of [looks[0],looks[2]]){
    const r=recorder({limit:8192}),gpu=await PoseGPU.create(r.device,options)
    const active=makeActor(),reference=makeActor()
    const a=dressActor(active,look,gpu),b=dressActor(reference,look)
    for(const i of [0,3,8]){
      stepActor(active,i);stepActor(reference,i)
      assert.equal(gpu.encode(r.encoder),0)
      restoredKit(a,b)
    }
    assert.equal(gpu.stats.fallbacks,1)
    assert(a.fabric.maximum>.0001)
    assert(!r.buffers.length)
    gpu.dispose()
    active.dispose();reference.dispose()
  }
})
