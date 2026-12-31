// SPDX-License-Identifier: MIT
import {hairPacket,bodyPacket,streetPacket} from './packet.js'
import {groupSize,poseWGSL} from './shader.js'

const arrayOf=value=>value?.array??value
const sourceOf=a=>a?.pelagicPose??a?.pelagicGarment
const channelsOf=s=>s.garment?.arrays??s.arrays
const stages=['knots','strands','clothes','folds']

async function pipelines(device,visibility){
  const module=device.createShaderModule({label:'Pelagic · pose',code:poseWGSL})
  const info=await module.getCompilationInfo?.()
  const errors=info?.messages?.filter(m=>m.type==='error')
  if(errors?.length)throw Error(errors.map(e=>'Pose WGSL '+e.lineNum+' '+e.message).join('\n'))
  const bind=device.createBindGroupLayout({label:'Pelagic · pose packets',
    entries:[0,1,2].map(binding=>({binding,visibility,
      buffer:{type:binding===2?'storage':'read-only-storage'}}))})
  const layout=device.createPipelineLayout({bindGroupLayouts:[bind]})
  const list=await Promise.all(stages.map(entryPoint=>device.createComputePipelineAsync({
    layout,label:'Pelagic · '+entryPoint,compute:{module,entryPoint}
  })))
  return {bind,...Object.fromEntries(stages.map((key,i)=>[key,list[i]]))}
}

function allocate(owner,packet){
  const {device,usage:U}=owner
  const fixed=packet.fixed.byteLength,motion=packet.motion.byteLength,output=packet.outputBytes
  const limits=device.limits
  const maxBytes=Math.min(limits.maxBufferSize,limits.maxStorageBufferBindingSize)
  const groups=packet.steps.map(step=>Math.ceil((step==='folds'?packet.foldCount:packet.count)/groupSize))
  if(Math.max(fixed,motion,output)>maxBytes||Math.max(...groups)>limits.maxComputeWorkgroupsPerDimension)
    throw RangeError('Pelagic pose exceeds WebGPU limits')
  const buffers=[]
  function make(size,usage,label){
    const buffer=device.createBuffer({size,usage,label:'Pelagic · '+label})
    buffers.push(buffer)
    return buffer
  }
  function destroy(immediate=false){
    for(const buffer of buffers){
      if(immediate||!owner.retire)buffer.destroy()
      else owner.retire(buffer)
    }
  }
  try{
    const data=make(fixed,U.STORAGE|U.COPY_DST|(packet.bodySource?U.COPY_SRC:0),'rest shape')
    const input=make(motion,U.STORAGE|U.COPY_DST,'motion')
    const vertex=make(output,U.STORAGE|U.VERTEX|U.COPY_DST|(owner.verification?U.COPY_SRC:0),'posed vertices')
    // writeBuffer executes ahead of the submitted command buffer. If two
    // camera poses are encoded before submission, their inputs must not
    // alias. The output can still be shared, in render/compute pass order.
    const used=new WeakMap()
    function slot(input){
      const group=device.createBindGroup({layout:owner.pipes.bind,
        entries:[data,input,vertex].map((buffer,binding)=>({binding,resource:{buffer}}))})
      return {input,group}
    }
    const slots=[slot(input)]
    function controls(encoder){
      const i=used.get(encoder)??0
      used.set(encoder,i+1)
      if(i===slots.length)slots.push(slot(make(motion,U.STORAGE|U.COPY_DST,'additional motion')))
      return slots[i]
    }
    const views=packet.vertices.map(view=>Object.freeze({...view,buffer:vertex}))
    device.queue.writeBuffer(data,0,packet.fixed)
    packet.fixed=null
    owner.stats.uploads++
    return {data,controls,vertex,views,groups,destroy,seed:packet.bodySource}
  }catch(e){destroy(true);throw e}
}

class Surface{
  constructor(owner,source){
    this.owner=owner
    this.source=source
    this.channels=new Set()
    this.project=source.strands?delta=>{
      if(!this.prepare())return false
      this.packet.sample(delta)
      this.dx=delta.x;this.dy=delta.y;this.dz=delta.z
      return this.queue()
    }:(rest,normal,patch,panels,state)=>{
      if(source.garment?.dynamic===false||!this.prepare(rest,normal,patch,panels,state))return false
      this.packet.sample(panels,state)
      this.last=state
      return this.queue()
    }
    if(source.garment)this.fold=(k,u,rise,strength)=>{
      const previous=this.packet
      // The first frame may have been projected on the CPU before all
      // channels were uploaded. Never combine that base with a GPU fold.
      if(source.garment.dynamic){
        if(!source.sent||!previous||this.failed||owner.disposed)return false
      }else if(!this.prepare()){
        source.sent=false
        return false
      }
      const {motion:a,foldMotion:i}=this.packet
      if(previous===this.packet&&source.sent&&a[i]===k&&a[i+1]===Math.fround(u)&&
        a[i+2]===Math.fround(rise)&&a[i+3]===Math.fround(strength))return true
      a[i]=k;a[i+1]=u;a[i+2]=rise;a[i+3]=strength
      return this.queue()
    }
  }
  prepare(rest,normal,patch,panels,state){
    const {source,owner}=this
    if(owner.disposed||this.failed)return false
    if(this.packet?.matches(rest,normal,patch,panels,state))return true
    try{
      const align=owner.device.limits.minStorageBufferOffsetAlignment
      const packet=source.strands?hairPacket(source,align):
        source.garment?.dynamic===false?streetPacket(source,align):
          bodyPacket(source,rest,normal,patch,panels,state,align)
      const next=allocate(owner,packet)
      this.gpu?.destroy()
      this.packet=packet
      this.gpu=next
      return true
    }catch(e){
      // Fall through to the original dense CPU writer on this very call.
      owner.stats.fallbacks++
      owner.lastError=e
      this.failed=true
      this.ready=false
      return false
    }
  }
  queue(){
    this.source.sent=true
    this.ready=false
    // Capture the controls at projection time. Camera checkpoints are allowed
    // to rewind the simulation before a frame reaches the command encoder.
    this.owner.pending.add(this)
    return true
  }
  draw(encoder){
    const {packet,gpu,owner}=this
    if(!gpu||!this.source.sent||this.failed)return false
    if(gpu.seed){
      // Unpatched body vertices retain their original position. The newly
      // allocated living channel starts at zero, including collar and hands.
      encoder.copyBufferToBuffer(gpu.data,gpu.seed,gpu.vertex,0,gpu.views[0].size)
      if(packet.normalSource){
        const n=gpu.views.at(-1)
        encoder.copyBufferToBuffer(gpu.data,packet.normalSource,gpu.vertex,n.offset,n.size)
      }
      gpu.seed=0
    }
    const {input,group}=gpu.controls(encoder)
    owner.device.queue.writeBuffer(input,0,packet.motion)
    owner.stats.controls++
    return group
  }
  replay(){
    const {source}=this
    if(!source.sent)return
    source.sent=false
    if(source.strands)source.strands.render({x:this.dx,y:this.dy,z:this.dz})
    else{
      if(source.garment?.dynamic!==false)source.restore(this.last)
      source.garment?.replay()
    }
  }
  release(){
    const {source,owner}=this
    owner.pending.delete(this)
    if(source.project===this.project){
      delete source.project
      if(source.garment)delete source.garment.project
      // A paused camera can draw the same time and serial after a device
      // loss. Reconstruct once from the low-resolution CPU controls, without
      // reading a GPU buffer or taking another integration step.
      this.replay()
    }
    this.gpu?.destroy(owner.disposed)
    this.gpu=this.packet=this.last=null
    this.ready=this.failed=false
  }
}

export class PoseGPU{
  // The renderer supplies its own device. Production has no readback usage
  // on the output vertices. Only the explicit parity harness requests it.
  static async create(device,{verification=false,retire=null,usage=globalThis.GPUBufferUsage,
    compute=globalThis.GPUShaderStage?.COMPUTE}={}){
    if(!device||!usage||!compute)throw Error('WebGPU pose requires a renderer device')
    const instance=new PoseGPU(device,await pipelines(device,compute),usage,verification,retire)
    if(device.lost){
      const ref=new WeakRef(instance)
      device.lost.then(()=>ref.deref()?.dispose())
    }
    return instance
  }
  constructor(device,pipes,usage,verification,retire){
    Object.assign(this,{device,pipes,usage,verification,retire})
    this.surfaces=new Map()
    this.pending=new Set()
    this.disposed=false
    this.stats={uploads:0,controls:0,dispatches:0,fallbacks:0}
  }
  track(value){
    const a=arrayOf(value),source=sourceOf(a)
    if(this.disposed||!source||!channelsOf(source).includes(a))return false
    let record=this.surfaces.get(source)
    if(source.project&&source.project!==record?.project)return false
    if(!record){
      record=new Surface(this,source)
      this.surfaces.set(source,record)
    }
    record.channels.add(a)
    if(record.channels.size===channelsOf(source).length){
      source.project=record.project
      if(source.garment)source.garment.project=record.fold
    }
    return true
  }
  trackGeometry(geometry){
    let tracks=0
    for(const a of Object.values(geometry.attributes))if(this.track(a))tracks++
    return tracks
  }
  // Call before opening render passes. The same result can feed shadows
  // and colour. Additional poses in one encoder get distinct control slots.
  encode(encoder){
    if(this.disposed||!this.pending.size)return 0
    const list=[]
    for(const record of this.pending){
      const group=record.draw(encoder)
      if(group)list.push({record,group})
    }
    this.pending.clear()
    if(!list.length)return 0
    const pass=encoder.beginComputePass({label:'Pelagic · skin, kit and hair'})
    let count=0
    for(const {record:{packet,gpu},group} of list){
      pass.setBindGroup(0,group)
      for(const [i,name] of packet.steps.entries()){
        pass.setPipeline(this.pipes[name])
        pass.dispatchWorkgroups(gpu.groups[i])
        count++
      }
    }
    pass.end()
    for(const {record} of list)record.ready=true
    this.stats.dispatches+=count
    return count
  }
  vertex(value){
    const a=arrayOf(value),source=sourceOf(a)
    if(!source?.sent)return null
    const record=this.surfaces.get(source)
    if(!record?.ready||record.project!==source.project)return null
    return record.gpu.views[channelsOf(source).indexOf(a)]??null
  }
  // Normal profile/kit changes already update revision or replace the
  // geometry. Use this when an editor changes bind data in place while the
  // rider is paused and no subsequent simulation update is scheduled.
  invalidate(value){
    const s=sourceOf(arrayOf(value))
    const record=this.surfaces.get(s)
    if(!record||s.project!==record.project)return false
    s.revision=(s.revision??0)+1
    record.failed=false
    record.replay()
    return true
  }
  forget(value){
    const a=arrayOf(value),s=sourceOf(a)
    const record=this.surfaces.get(s)
    if(!record?.channels.delete(a))return false
    record.release()
    if(!record.channels.size)this.surfaces.delete(s)
    return true
  }
  forgetGeometry(geometry){
    for(const a of Object.values(geometry.attributes))this.forget(a)
  }
  dispose(){
    if(this.disposed)return
    this.disposed=true
    for(const record of this.surfaces.values())record.release()
    this.surfaces.clear()
    this.pending.clear()
    this.device=this.pipes=this.retire=null
  }
}
