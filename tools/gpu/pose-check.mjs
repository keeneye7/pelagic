// SPDX-License-Identifier: MIT
// Opt-in parity test only. The game never creates or maps staging buffers.
import {PoseGPU} from '../../src/gpu/pose/index.js'
import {fixture,styles} from './pose-samples.mjs'
import {routeRider,seongsu} from './pose-seongsu.mjs'
import {verifyGarments} from './pose-fold-check.mjs'

const check=(ok,text)=>{if(!ok)throw Error('Pose check: '+text)}
const names=['hair','tangentHair','normal','position','living']
const pixelShader=`
struct Point { @builtin(position) p:vec4f, @location(0) rgb:vec3f };
@vertex fn point(@location(0) hair:vec3f,@location(1) tangent:vec3f,@location(2) normal:vec3f,
  @location(3) skin:vec3f,@location(4) living:vec4f)->Point{
  let v=hair+tangent+normal+skin+living.xyz;
  return Point(vec4f(0.,0.,.5,1.),vec3f(.5)+.135*v);
}
@fragment fn dye(pointIn:Point)->@location(0) vec4f{return vec4f(pointIn.rgb,1.);}
`
const garmentShader=`
struct Point { @builtin(position) p:vec4f, @location(0) rgb:vec3f };
@vertex fn point(@location(0) p:vec3f,@location(1) normal:vec3f)->Point{
  return Point(vec4f(0.,0.,.5,1.),vec3f(.5)+.31*(p+normal));
}
@fragment fn dye(pointIn:Point)->@location(0) vec4f{return vec4f(pointIn.rgb,1.);}
`
async function drawProbe(device,garment=false){
  const attributes=garment?['position','normal']:names
  const module=device.createShaderModule({code:garment?garmentShader:pixelShader})
  const pipeline=await device.createRenderPipelineAsync({layout:'auto',primitive:{topology:'point-list'},
    vertex:{module,entryPoint:'point',buffers:attributes.map((_,shaderLocation)=>({
      arrayStride:shaderLocation===4?16:12,attributes:[{offset:0,shaderLocation,
        format:shaderLocation===4?'float32x4':'float32x3'}]}))},
    fragment:{module,entryPoint:'dye',targets:[{format:'rgba8unorm'}]}})
  const texture=device.createTexture({size:[1,1],format:'rgba8unorm',
    usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC})
  const view=texture.createView()
  function draw(encoder,vertices,stage,offset,cpu,selection){
    const pass=encoder.beginRenderPass({colorAttachments:[{view,
      loadOp:'clear',clearValue:[0,0,0,0],storeOp:'store'}]})
    pass.setPipeline(pipeline)
    let count=Infinity
    for(const [i,v] of vertices.entries()){
      pass.setVertexBuffer(i,v.buffer,v.offset,v.size)
      count=Math.min(count,v.size/v.stride)
    }
    const index=selection??Math.floor(count*.53)
    pass.draw(1,1,index)
    pass.end()
    encoder.copyTextureToBuffer({texture},{buffer:stage,offset},[1,1])
    return [0,1,2].map(k=>{
      const total=cpu.channels.slice(0,vertices.length).reduce((s,a)=>s+a.array[index*a.itemSize+k],0)
      return Math.round(255*Math.max(0,Math.min(1,.5+(garment?.31:.135)*total)))
    })
  }
  return {draw,dispose(){texture.destroy()}}
}
export async function parity(){
  // Reject every adapter except the explicitly requested software fallback
  // BEFORE requesting a device or constructing a shader module.
  const adapter=await navigator.gpu?.requestAdapter({forceFallbackAdapter:true})
  check(adapter?.info?.architecture==='swiftshader','SwiftShader software adapter required')
  const device=await adapter.requestDevice()
  const errors=[]
  device.addEventListener('uncapturederror',event=>errors.push(event.error.message))
  let poses,probe,foldProbe
  try{
    const makeRider=await routeRider()
    poses=await PoseGPU.create(device,{verification:true})
    probe=await drawProbe(device)
    const maximum=Object.fromEntries(names.map(key=>[key,0]))
    let frames=0,values=0,pixels=0,replacements=0,maximumPixelError=0,pairedSubmissions=0
    for(const [k,hair] of [...styles,null,'seongsu'].entries()){
      const ride=hair==='seongsu'
      const name=hair?'Yuna':'San Kim'
      const extra=hair?{outfit:k%2?'hardtop':'contour'}:{}
      const create=ride?makeRider:()=>fixture(hair,name,extra)
      const reference=create(),active=create()
      const attrs=active.channels
      for(const attr of attrs)check(poses.track(attr.array),'registration')
      const captures=[]
      let last,encoder
      for(const i of ride?seongsu.keys():hair==='wave'?[0,1,2,3,4,5,6,7,8,9,10,11,12]:[0,9]){
        if(i===5){
          reference.reshape(84)
          active.reshape(84)
        }
        const power=i>8?462:180
        reference.step(i,power);active.step(i,power)
        encoder??=device.createCommandEncoder()
        check(poses.encode(encoder)===(hair?3:1),String(poses.lastError??'dispatch'))
        check(poses.encode(encoder)===0,'repeated dispatch')
        const vertices=attrs.map(a=>poses.vertex(a))
        check(vertices.every(Boolean),'missing vertex')
        const position=vertices.at(-2)
        if(last){
          check((position.buffer!==last)===(i===5),'unexpected allocation')
          if(i===5)replacements++
        }
        last=position.buffer
        const bytes=vertices.reduce((s,v)=>s+v.size,0)
        const stage=device.createBuffer({size:bytes+4,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})
        const expected=hair?probe.draw(encoder,vertices,stage,bytes,reference):null
        let cursor=0
        for(const v of vertices){
          encoder.copyBufferToBuffer(v.buffer,v.offset,stage,cursor,v.size)
          cursor+=v.size
        }
        // Keep two distinct poses of the same buffers in one submission.
        // Snapshot the first CPU pose before the next stroke overwrites it.
        const paired=hair==='cascade'&&i===0
        const snapshot=paired?reference.channels.map(a=>a.array.slice()):null
        captures.push(async()=>{
          await stage.mapAsync(GPUMapMode.READ)
          try{
            const data=stage.getMappedRange()
            cursor=0
            for(const [j,v] of vertices.entries()){
              const cpu=snapshot?.[j]??reference.channels[j].array
              const gpu=new Float32Array(data,cursor,v.size/4)
              const label=names[j+(hair?0:3)]
              let error=0
              for(let n=0;n<cpu.length;n++)error=Math.max(error,Math.abs(cpu[n]-gpu[n]))
              check(error<(label==='normal'||label==='tangentHair'?5e-5:2e-6),[hair,i,label,error].join(' '))
              maximum[label]=Math.max(maximum[label],error)
              cursor+=v.size;values+=cpu.length
            }
            if(expected){
              const pixel=new Uint8Array(data,bytes,4)
              check(pixel[3]===255,'vertex draw')
              expected.forEach((value,c)=>maximumPixelError=Math.max(maximumPixelError,Math.abs(pixel[c]-value)))
              check(maximumPixelError<=1,'direct vertex channel mismatch')
              pixels++
            }
          }finally{stage.unmap();stage.destroy()}
          frames++
        })
        if(paired)continue
        device.queue.submit([encoder.finish()])
        encoder=null
        if(captures.length>1)pairedSubmissions++
        for(const inspect of captures)await inspect()
        captures.length=0
      }
      for(const a of attrs)poses.forget(a)
      check(!poses.surfaces.size,'surface retained')
      for(const [i,attr] of attrs.entries()){
        const cpu=reference.channels[i].array
        let restored=0
        for(let j=0;j<cpu.length;j++)restored=Math.max(restored,Math.abs(cpu[j]-attr.array[j]))
        check(restored===0,'CPU restoration '+hair+' '+i+' '+restored)
      }
      active.dispose();reference.dispose()
    }
    check(pairedSubmissions===1,'missing multi-pose submission')
    const stats={...poses.stats}
    foldProbe=await drawProbe(device,true)
    const garments=await verifyGarments(device,poses,foldProbe,check)
    check(!poses.stats.fallbacks,'fallback')
    check(!errors.length,errors.join(' | '))
    return {architecture:adapter.info.architecture,styles,seongsu,frames,values,pixels,maximumPixelError,
      replacements,pairedSubmissions,maximum,stats,garments,errors}
  }finally{
    foldProbe?.dispose()
    probe?.dispose()
    poses?.dispose()
    device.destroy()
  }
}
