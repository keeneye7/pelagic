// SPDX-License-Identifier: MIT
import {bindGeometry,setVertices} from './vertices.js'
import {bindResources,uniforms} from './shaders.js'
import {compare,screen} from './textures.js'
import {clearRect,display} from './blit.js'

const factors={0:'zero',1:'one',768:'src',769:'one-minus-src',770:'src-alpha',
  771:'one-minus-src-alpha',772:'dst-alpha',773:'one-minus-dst-alpha',774:'dst',
  775:'one-minus-dst',776:'src-alpha-saturated',32769:'constant',32770:'one-minus-constant',
  32771:'constant',32772:'one-minus-constant'}
const blendOps={32774:'add',32778:'subtract',32779:'reverse-subtract',32775:'min',32776:'max'}
const topology=['point-list','line-list',null,'line-strip','triangle-list','triangle-strip']
function blend(src,dst,op){
  const operation=blendOps[op]
  if(operation==='min'||operation==='max')return {srcFactor:'one',dstFactor:'one',operation}
  return {srcFactor:factors[src],dstFactor:factors[dst],operation}
}
function pipeline(c,p,primitive,geometry,group,strip){
  const {color,depth}=c.target
  const format=color.t.format
  const count=color.t.count
  const enabled=c.enabled
  const test=enabled.has(c.DEPTH_TEST)
  const writeDepth=test&&!!c.writeDepth
  const check=test?compare(c.compare):'always'
  const bias=enabled.has(c.POLYGON_OFFSET_FILL)&&primitive.startsWith('triangle')
  const slope=bias?c.slope:0,units=bias?Math.round(c.unitsBias):0
  // Y inversion in the translated vertex shader reverses winding.
  const frontFace=c.front===c.CCW?'cw':'ccw'
  const cullMode=!enabled.has(c.CULL_FACE)||p.points?'none':c.culling===c.FRONT?'front':'back'
  const blending=enabled.has(c.BLEND)
  const key=[format,depth?.t.format,count,c.mask,writeDepth,check,slope,units,frontFace,cullMode,
    primitive,strip,blending?c.blending:'',+enabled.has(c.SAMPLE_ALPHA_TO_COVERAGE),group.mask,geometry.key].join(':')
  let hit=p.pipelines.get(key)
  if(hit)return hit
  const target={format,writeMask:c.mask}
  if(blending){
    const [s,d,a,b,o,e]=c.blending
    target.blend={color:blend(s,d,o),alpha:blend(a,b,e)}
  }
  const desc={label:p.label,layout:group.layout,
    vertex:{module:p.vertex,entryPoint:'main',buffers:geometry.layouts},
    fragment:{module:p.fragment,entryPoint:'main',targets:[target]},
    primitive:{topology:primitive,frontFace,cullMode,...(strip?{stripIndexFormat:strip}:{})},
    multisample:{count,alphaToCoverageEnabled:count>1&&enabled.has(c.SAMPLE_ALPHA_TO_COVERAGE)}
  }
  if(depth)desc.depthStencil={format:depth.t.format,depthWriteEnabled:writeDepth,depthCompare:check,
    depthBias:units,depthBiasSlopeScale:slope}
  hit=c.device.createRenderPipeline(desc)
  p.pipelines.set(key,hit)
  c.stats.pipelines++
  return hit
}
function box(c,w,h){
  if(!c.enabled.has(c.SCISSOR_TEST))return [0,0,w,h]
  const [x,y,a,b]=c.scissorBox
  const l=Math.max(0,x),t=Math.max(0,y)
  return [l,t,Math.max(0,Math.min(x+a,w)-l),Math.max(0,Math.min(y+b,h)-t)]
}
function start(c,clear=0){
  const target=c.dest||screen(c)
  c.target=target
  const {color,depth}=target
  const w=Math.max(1,color.t.w>>color.level),h=Math.max(1,color.t.h>>color.level)
  const paint=!!(clear&c.COLOR_BUFFER_BIT)
  const z=!!(clear&c.DEPTH_BUFFER_BIT)&&!!depth&&!!c.writeDepth
  const clip=box(c,w,h)
  if(!clip[2]||!clip[3])return null
  color.t.epoch=c.epoch
  if(depth){depth.t.dirty=true;depth.t.epoch=c.epoch}
  if(!c.dest)c.present=true
  if(clear&&(clip[2]<w||clip[3]<h)){
    clearRect(c,target,clip,paint,z)
    return
  }
  const desc={label:c.dest?'optics':'compose',colorAttachments:[
    {view:color.view,loadOp:paint?'clear':'load',storeOp:'store',clearValue:c.background}
  ]}
  if(depth)desc.depthStencilAttachment={view:depth.view,depthLoadOp:z?'clear':'load',
    depthStoreOp:'store',depthClearValue:c.depthClear}
  c.pass=c.encoder.beginRenderPass(desc)
  c.stats.passes++
  c.width=w;c.height=h
  c.viewportDirty=c.scissorDirty=true
  return c.pass
}
function submit(c,present){
  if(c.lost)return
  c.endPass()
  if(present&&c.present&&!c.encoder)c.encoder=c.device.createCommandEncoder({label:'Present'})
  if(c.encoder){
    if(present&&c.present){
      display(c)
      c.present=false
    }
    if(c.cursor)c.device.queue.writeBuffer(c.ring,0,c.upload.buffer,0,c.cursor)
    c.device.queue.submit([c.encoder.finish()])
    c.stats.submissions++
    c.epoch++
    c.cursor=0
    c.encoder=null
  }
  for(const item of c.trash)item.destroy()
  c.trash.length=0
}
function draw(c,mode,first,count,type,instances){
  if(c.lost||count<1||instances<1)return
  const p=c.program
  if(p.points!==(mode===c.POINTS))throw Error('Unexpected point draw '+p.label)
  if(p.points&&(type||instances>1))throw Error('Indexed or replicated point draw')
  const primitive=p.points?'triangle-strip':topology[mode]
  if(!primitive)throw Error('Unsupported topology '+mode)
  c.command(p.words.byteLength)
  const geometry=bindGeometry(c,p)
  const group=bindResources(c,p)
  const pass=c.pass||start(c)
  if(!pass)return
  if(c.scissorDirty){
    const rect=box(c,c.width,c.height)
    if(!rect[2]||!rect[3])return
    pass.setScissorRect(...rect)
    c.scissorDirty=false
  }
  if(c.viewportDirty){
    const [x,y,w,h]=c.compose&&!c.dest?[0,0,c.width,c.height]:c.viewportBox
    const wv=Math.min(w,c.width-x),hv=Math.min(h,c.height-y)
    if(wv<=0||hv<=0)return
    pass.setViewport(Math.max(0,x),Math.max(0,y),wv,hv,0,1)
    c.viewportDirty=false
  }
  const format=type===c.UNSIGNED_INT?'uint32':type===c.UNSIGNED_SHORT?'uint16':null
  if(type&&!format)throw Error('Index type '+type)
  const strip=primitive.endsWith('strip')?format:null
  const pipe=pipeline(c,p,primitive,geometry,group,strip)
  if(c.lastPipeline!==pipe){
    pass.setPipeline(pipe)
    c.lastPipeline=pipe
  }
  pass.setBindGroup(0,group.bindings,[uniforms(c,p)])
  setVertices(c,pass,geometry)
  if(type){
    c.vao.index.epoch=c.epoch
    pass.setIndexBuffer(c.vao.index.gpu,format)
    pass.drawIndexed(count,instances,first/(format==='uint32'?4:2))
  }else if(p.points)pass.draw(4,count,0,first)
  else pass.draw(count,instances,first)
  c.stats.draws++
}
export function initialState(c){
  Object.assign(c,{fixed:[],serial:0,epoch:1,units:[],active:0,unpack:{},enabled:new Set(),
    original:c.createVertexArray(),align:c.device.limits.minUniformBufferOffsetAlignment,
    upload:new Float32Array(2**21),cursor:0,trash:[],samplers:new Map(),utilities:new Map(),
    viewportBox:[0,0,c.canvas.width,c.canvas.height],scissorBox:[0,0,c.canvas.width,c.canvas.height],
    background:[0,0,0,0],depthClear:1,writeDepth:true,compare:c.LESS,mask:15,
    front:c.CCW,culling:c.BACK,slope:0,unitsBias:0,blending:[1,0,1,0,c.FUNC_ADD,c.FUNC_ADD],
    stats:{draws:0,passes:0,presented:0,groups:0,programs:0,pipelines:0,submissions:0}})
  c.vao=c.original
  c.ring=c.device.createBuffer({label:'Pelagic · uniforms',size:c.upload.byteLength,
    usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  c.linear=c.device.createSampler({minFilter:'linear',magFilter:'linear'})
}
export const commands={
  command(bytes=0){
    if(this.cursor+Math.max(bytes,this.align)>this.upload.byteLength)submit(this,false)
    if(!this.encoder)this.encoder=this.device.createCommandEncoder({label:'Pelagic'})
    if(!this.scheduled){
      this.scheduled=true
      queueMicrotask(()=>{
        this.scheduled=false
        try{submit(this,true)}catch(error){this.fail(error)}
      })
    }
    if(this.poses?.pending.size){
      this.endPass()
      this.poses.encode(this.encoder)
    }
  },
  // queue.writeBuffer and writeTexture take effect before an unsubmitted
  // command buffer. Separate only writes that would overwrite a draw
  // already recorded in this encoder (two photos or a multi-scene warmup).
  beforeWrite(resource){
    if(this.encoder&&resource.epoch===this.epoch)submit(this,false)
  },
  flush(){submit(this,true)},
  retire(item){
    if(!item)return
    if(this.encoder&&!this.lost)this.trash.push(item)
    else item.destroy()
  },
  endPass(){
    if(this.pass){
      this.pass.end()
      this.pass=this.lastPipeline=null
    }
  },
  viewport(x,y,w,h){this.viewportBox=[x,y,w,h];this.viewportDirty=true},
  scissor(x,y,w,h){this.scissorBox=[x,y,w,h];this.scissorDirty=true},
  enable(x){this.enabled.add(x);if(x===this.SCISSOR_TEST)this.scissorDirty=true},
  disable(x){this.enabled.delete(x);if(x===this.SCISSOR_TEST)this.scissorDirty=true},
  isEnabled(x){return this.enabled.has(x)},
  clearColor(r,g,b,a){this.background=[r,g,b,a]},
  clearDepth(x){this.depthClear=x},
  depthMask(x){this.writeDepth=x},
  depthFunc(x){this.compare=x},
  colorMask(r,g,b,a){this.mask=+r|g<<1|b<<2|a<<3},
  clearStencil(){},stencilMask(){},
  clear(mask){
    if(this.lost)return
    this.command()
    this.endPass()
    start(this,mask)
  },
  polygonOffset(a,b){this.slope=a;this.unitsBias=b},
  lineWidth(w){if(w!==1)throw Error('Line width '+w)},
  frontFace(dir){this.front=dir},
  cullFace(x){this.culling=x},
  blendFunc(s,d){this.blendFuncSeparate(s,d,s,d)},
  blendFuncSeparate(s,d,a,b){this.blending.splice(0,4,s,d,a,b)},
  blendEquation(x){this.blendEquationSeparate(x,x)},
  blendEquationSeparate(x,y){this.blending[4]=x;this.blending[5]=y},
  drawElements(mode,n,type,offset){draw(this,mode,offset,n,type,1)},
  drawElementsInstanced(mode,n,type,offset,m){draw(this,mode,offset,n,type,m)},
  drawArrays(mode,first,n){draw(this,mode,first,n,null,1)},
  drawArraysInstanced(mode,first,n,m){draw(this,mode,first,n,null,m)}
}
