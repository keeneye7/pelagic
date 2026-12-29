// SPDX-License-Identifier: MIT
import * as T from 'three/webgpu'
import {ready} from 'three/addons/utils/MeshletGeometryUtils.js'
import {tokyo} from './world.js'

// This module is built separately against r188. Across the boundary pass
// only ordinary pose data, a route sampler and a plain rider profile.
export async function createTokyo({canvas,ride,own,signal,progress,failure}){
  if(!navigator.gpu||!isSecureContext)throw Error('WebGPU is not available')
  const renderer=new T.WebGPURenderer({canvas,antialias:true})
  let world,done=false,device,fault
  function handle(event){
    event.preventDefault?.()
    fault=event.error?.message||event.message||'WebGPU context lost'
    if(world&&!done)failure(fault)
  }
  function size(width,height){
    if(!done&&(canvas.width!==width||canvas.height!==height))renderer.setSize(width,height,false)
  }
  function dispose(){
    if(done)return
    done=true
    device?.removeEventListener('uncapturederror',handle)
    try{world?.dispose()}finally{renderer.dispose()}
  }
  try{
    await Promise.all([renderer.init(),ready])
    if(signal.aborted)throw Error('Closed')
    device=renderer.backend.device
    if(!device?.limits||device.limits.maxStorageBuffersPerShaderStage<8)
      throw Error('WebGPU storage not available')
    device.addEventListener('uncapturederror',handle)
    device.lost.then(reason=>{if(!done)handle(reason)})
    world=await tokyo(renderer,ride,{web:true,own,signal,progress})
    if(fault||signal.aborted)throw Error(fault||'Closed')
    const draw=(state,dt,options)=>{
      if(done||signal.aborted)return
      world.frame(state,dt,options)
      if(fault)throw Error(fault)
    }
    draw(ride,0,{view:0})
    await device.queue.onSubmittedWorkDone()
    if(fault||signal.aborted)throw Error(fault||'Closed')
    return {draw,dispose,size,get stats(){return world.store.stats}}
  }catch(error){dispose();throw error}
}
