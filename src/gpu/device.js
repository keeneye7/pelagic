// SPDX-License-Identifier: MIT
// Three is the command producer. No second GL canvas, canvas upload,
// per-frame CPU mapping or alternate scene is used by this backend.
import {DetailBudget} from './detail.js'
import {compiler} from './compiler.js'
import {prepareGraphics} from './startup.js'
import {PoseGPU} from './pose/index.js'
import {shaders} from './shaders.js'
import {textures} from './textures.js'
import {vertices} from './vertices.js'
import {initialState,commands} from './draw.js'

function constants(){
  const values={}
  for(const type of [globalThis.WebGLRenderingContext,globalThis.WebGL2RenderingContext]){
    if(!type)continue
    for(const k of Object.getOwnPropertyNames(type)){
      if(/^[A-Z][A-Z_0-9]+$/.test(k)&&typeof type[k]==='number')values[k]=type[k]
    }
  }
  if(values.FRAMEBUFFER!==36160||values.TEXTURE_2D_ARRAY!==35866)throw Error('Three command vocabulary unavailable')
  return values
}
const extensions={
  EXT_color_buffer_float:{},EXT_color_buffer_half_float:{},OES_texture_float_linear:{},
  EXT_texture_filter_anisotropic:{TEXTURE_MAX_ANISOTROPY_EXT:34046,MAX_TEXTURE_MAX_ANISOTROPY_EXT:34047},
  WEBGL_debug_renderer_info:{UNMASKED_VENDOR_WEBGL:37445,UNMASKED_RENDERER_WEBGL:37446}
}
class Context{
  constructor(canvas,device,compile,notify){
    Object.assign(this,constants(),{canvas,device,compile,notify,pelagicGPU:true,
      floatFilter:device.features.has('float32-filterable')})
    initialState(this)
  }
  get drawingBufferWidth(){return this.canvas.width}
  get drawingBufferHeight(){return this.canvas.height}
  getContextAttributes(){return {alpha:false,antialias:false,stencil:false,depth:true,
    premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'}}
  getShaderPrecisionFormat(){return {rangeMin:127,rangeMax:127,precision:23}}
  getParameter(x){
    const m=this.device.limits
    switch(x){
      case 34930:case 35660:return Math.min(m.maxSampledTexturesPerShaderStage,m.maxSamplersPerShaderStage)
      case 3379:case 34076:return m.maxTextureDimension2D
      case 34921:return m.maxVertexAttributes
      case 36347:case 36349:return m.maxUniformBufferBindingSize/16
      case 36348:return m.maxInterStageShaderVariables||15
      case 36183:return 4
      case 32937:return 0
      case 35661:return 32
      case 7938:return 'WebGL 2.0 (Three commands, Pelagic WebGPU)'
      case 3088:return Int32Array.from(this.scissorBox)
      case 2978:return Int32Array.from(this.viewportBox)
      case 34047:return 16
      case 37445:return this.device.adapterInfo?.vendor||'WebGPU'
      case 37446:return 'WebGPU '+(this.device.adapterInfo?.architecture||'')
      default:return null
    }
  }
  getExtension(id){return extensions[id]??null}
  getSupportedExtensions(){return Object.keys(extensions)}
  getError(){return this.lost?this.CONTEXT_LOST_WEBGL:this.NO_ERROR}
  isContextLost(){return !!this.lost}
  fail(error){
    if(this.lost)return
    this.lost=true
    this.error=error
    this.poses?.dispose()
    if(this.notify)this.notify(error)
    else console.error('WebGPU',error.message)
  }
  dispose(){
    this.lost=true
    this.notify=null
    this.poses?.dispose()
    // Retained meshes can keep Three's disposal listeners alive. Drop
    // command state, the upload arena and compiler even after a loss
    // halfway through a draw. A pending submit sees lost and exits.
    this.pass=this.lastPipeline=this.encoder=this.compile=this.upload=null
    this.dest=this.read=this.target=this.screen=this.vertex=this.program=null
    this.vao=this.original
    this.trash.length=this.units.length=this.fixed.length=0
    this.utilities.clear()
    this.samplers.clear()
    this.surface?.unconfigure()
    this.device.destroy()
  }
}
Object.assign(Context.prototype,commands,shaders,textures,vertices)
export async function openGPU(canvas,{software=false,onError,detail='auto'}={}){
  const api=navigator.gpu
  if(!api)throw Error('WebGPU unavailable')
  const adapter=await api.requestAdapter(software?{forceFallbackAdapter:true}:{powerPreference:'high-performance'})
  if(!adapter)throw Error('WebGPU adapter unavailable')
  if(software&&adapter.info?.architecture!=='swiftshader')throw Error('Software adapter required')
  if(!software&&adapter.info?.isFallbackAdapter)throw Error('Hardware adapter unavailable')
  const requiredFeatures=['float32-filterable'].filter(x=>adapter.features.has(x))
  const requiredLimits={maxVertexBuffers:Math.min(16,adapter.limits.maxVertexBuffers)}
  const device=await adapter.requestDevice({label:'Pelagic',requiredFeatures,requiredLimits})
  try{
    const c=new Context(canvas,device,null,onError)
    c.detail=new DetailBudget({mode:detail,compact:matchMedia('(pointer: coarse)').matches,limit:device.limits.maxTextureDimension2D})
    const [compile,poses]=await prepareGraphics(Promise.all([
      compiler(),PoseGPU.create(device,{retire:b=>c.retire(b)})
    ]))
    c.compile=compile
    c.poses=poses
    device.addEventListener('uncapturederror',e=>{
      e.preventDefault()
      c.fail(e.error)
    })
    device.lost.then(d=>c.fail(Error('WebGPU device lost: '+d.reason+' '+d.message)))
    c.format=api.getPreferredCanvasFormat()
    c.surface=canvas.getContext('webgpu')
    if(!c.surface)throw Error('WebGPU surface unavailable')
    c.surface.configure({device,format:c.format,alphaMode:'opaque'})
    return c
  }catch(error){
    device.destroy()
    throw error
  }
}
