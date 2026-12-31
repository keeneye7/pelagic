// SPDX-License-Identifier: MIT
import {mipmaps,resolveColor,resolveDepth} from './blit.js'

const formats={
  6408:['rgba8unorm',4],32856:['rgba8unorm',4],35907:['rgba8unorm-srgb',4],
  34842:['rgba16float',8],34836:['rgba32float',16],33327:['rg16float',4],
  33325:['r16float',2],33326:['r32float',4],33328:['rg32float',8],
  33332:['r16uint',2],33323:['rg8unorm',2],33321:['r8unorm',1],33189:['depth16unorm',2],
  33190:['depth24plus',4],36012:['depth32float',4],6402:['depth24plus',4]
}
const comparison=['never','less','equal','less-equal','greater','not-equal','greater-equal','always']
export const compare=i=>comparison[i-512]
const face=target=>target>=34069&&target<=34074
const targetOf=target=>face(target)?34067:target
const dimensionOf={'2d':3553,'3d':32879,cube:34067,'2d-array':35866}
const wrap=i=>i===10497?'repeat':i===33648?'mirror-repeat':'clamp-to-edge'
const image=(c,target)=>c.units[c.active]?.[targetOf(target)]
const levels=(w,h)=>1+Math.floor(Math.log2(Math.max(w,h)))
function release(c,t){
  if(!t?.gpu)return
  if(t.red)release(c,t.red)
  c.retire(t.gpu)
  t.gpu=t.red=t.view=t.face=t.sample=null
}
function allocate(c,t,target,format,w,h,d,levelCount,samples=1){
  const spec=formats[format]
  if(!spec)throw Error('Unknown texture storage '+format)
  const volume=target===32879
  const dimension=volume?'3d':target===34067?'cube':target===35866?'2d-array':'2d'
  const layers=dimension==='cube'?6:d
  const count=samples>1?4:1
  const depth=spec[0].startsWith('depth')
  const n=Math.max(1,Math.min(Math.trunc(levelCount),levels(w,h)))
  release(c,t)
  const flags=GPUTextureUsage
  const usage=flags.TEXTURE_BINDING|(!volume?flags.RENDER_ATTACHMENT:0)|
    (count===1&&!depth?flags.COPY_DST|flags.COPY_SRC:0)
  const id=++c.serial
  const gpu=c.device.createTexture({label:dimension+' '+spec[0]+' #'+id,
    size:[w,h,layers],dimension:volume?'3d':'2d',sampleCount:count,format:spec[0],mipLevelCount:n,usage})
  const view=gpu.createView({dimension})
  const cache=[]
  const single=count===1&&n===1&&dimension==='2d'
  Object.assign(t,{gpu,id,w,h,layers,epoch:0,levels:n,depth,format:spec[0],bpp:spec[1],dimension,volume,count,view,
    face:(level=0,layer=0)=>{
      if(single&&!level&&!layer)return view
      return cache[level+n*layer]??=gpu.createView({dimension:'2d',baseMipLevel:level,
        mipLevelCount:1,baseArrayLayer:layer,arrayLayerCount:1})
    }})
}
function external(c,t,level,x,y,z,source){
  if(!source)return
  c.beforeWrite(t)
  const flipY=!!c.unpack[c.UNPACK_FLIP_Y_WEBGL]
  const premultipliedAlpha=!!c.unpack[c.UNPACK_PREMULTIPLY_ALPHA_WEBGL]
  c.device.queue.copyExternalImageToTexture({source,flipY},
    {texture:t.gpu,mipLevel:level,origin:[x,y,z],premultipliedAlpha},
    [source.width,source.height])
}
function pixels(c,t,level,x,y,z,w,h,d,src,offset=0){
  if(!src||!w||!h||!d)return
  if(!ArrayBuffer.isView(src))return external(c,t,level,x,y,z,src)
  c.beforeWrite(t)
  const unpack=c.unpack
  const alignment=unpack[c.UNPACK_ALIGNMENT]||4
  const bytesPerRow=Math.ceil((unpack[c.UNPACK_ROW_LENGTH]||w)*t.bpp/alignment)*alignment
  const rowsPerImage=unpack[c.UNPACK_IMAGE_HEIGHT]||h
  const start=(unpack[c.UNPACK_SKIP_ROWS]||0)*bytesPerRow+(unpack[c.UNPACK_SKIP_PIXELS]||0)*t.bpp+
    (unpack[c.UNPACK_SKIP_IMAGES]||0)*bytesPerRow*rowsPerImage+offset*src.BYTES_PER_ELEMENT
  let data=src
  let index=start
  if(unpack[c.UNPACK_FLIP_Y_WEBGL]&&h>1&&d===1){
    const raw=new Uint8Array(src.buffer,src.byteOffset,src.byteLength)
    data=new Uint8Array(h*bytesPerRow)
    for(let i=0;i<h;i++)data.set(raw.subarray(start+i*bytesPerRow,start+i*bytesPerRow+w*t.bpp),(h-i-1)*bytesPerRow)
    index=0
  }
  c.device.queue.writeTexture({texture:t.gpu,mipLevel:level,origin:[x,y,z]},data,
    {offset:index,bytesPerRow,rowsPerImage},[w,h,d])
}
function sampler(c,t,shadow,unfilterable){
  const p=t.params
  const min=p[c.TEXTURE_MIN_FILTER]??9986,mag=p[c.TEXTURE_MAG_FILTER]??9729
  const linear=(min===9729||min===9985||min===9987)&&!unfilterable
  const enlarge=mag===9729&&!unfilterable
  const mip=(min===9986||min===9987)&&!unfilterable
  const addressModeU=wrap(p[c.TEXTURE_WRAP_S])
  const addressModeV=wrap(p[c.TEXTURE_WRAP_T])
  const addressModeW=wrap(p[c.TEXTURE_WRAP_R])
  const cmp=shadow?compare(p[c.TEXTURE_COMPARE_FUNC]??515):undefined
  const maxAnisotropy=linear&&enlarge&&mip?Math.max(1,Math.min(p[34046]||1,16)):1
  const key=[addressModeU,addressModeV,addressModeW,linear,enlarge,mip,min>=9984,maxAnisotropy,cmp].join('/')
  let s=c.samplers.get(key)
  if(!s){
    const filter=ok=>ok?'linear':'nearest'
    s={sampler:c.device.createSampler({addressModeU,addressModeV,addressModeW,
      magFilter:filter(enlarge),minFilter:filter(linear),mipmapFilter:filter(mip),
      maxAnisotropy,lodMaxClamp:min>=9984?32:0,...(cmp?{compare:cmp}:{})}),id:++c.serial}
    c.samplers.set(key,s)
  }
  return s
}
function attach(c,target,point,t,level=0,layer=0){
  const frame=target===c.READ_FRAMEBUFFER?c.read:c.dest
  if(!frame)throw Error('Missing framebuffer')
  if(c.pass&&frame===c.dest)c.endPass()
  const key=point===c.COLOR_ATTACHMENT0?'color':point===c.DEPTH_ATTACHMENT?'depth':null
  if(!key)throw Error('Unsupported attachment '+point)
  frame[key]=!t?null:{t,level,layer,view:t.face(level,layer)}
}
export function screen(c){
  const w=Math.max(1,c.compose?.width||c.canvas.width),h=Math.max(1,c.compose?.height||c.canvas.height)
  if(c.screen?.color.t.w===w&&c.screen.color.t.h===h)return c.screen
  if(c.screen){
    c.endPass()
    release(c,c.screen.color.t)
    release(c,c.screen.depth.t)
  }
  const color=c.createTexture(),depth=c.createTexture()
  allocate(c,color,c.TEXTURE_2D,c.RGBA8,w,h,1,1)
  allocate(c,depth,c.TEXTURE_2D,c.DEPTH_COMPONENT24,w,h,1,1)
  c.screen={color:{t:color,level:0,view:color.view},depth:{t:depth,level:0,view:depth.view}}
  return c.screen
}
export const textures={
  sampled(u){
    const t=this.units[u.unit]?.[dimensionOf[u.dimension]]
    if(!t?.gpu)throw Error('Missing '+u.dimension+' texture '+u.name+' on '+u.unit+' in '+this.program.label)
    if(t.depth&&!u.shadow&&(!t.red||t.dirty)){
      this.endPass()
      resolveDepth(this,{t,view:t.view},{t,view:t.view},false)
    }
    if(u.shadow&&!t.depth)throw Error('No depth for '+u.id)
    t.epoch=this.epoch
    if(t.sample&&t.sample.shadow===u.shadow)return t.sample
    const src=t.depth&&!u.shadow?t.red:t
    const unfilterable=!u.shadow&&!u.unsigned&&!this.floatFilter&&src.format.endsWith('32float')
    const s=sampler(this,t,u.shadow,unfilterable)
    t.sample={view:src.view,key:src.id+'/'+s.id,sampler:s.sampler,shadow:u.shadow,unfilterable}
    return t.sample
  },
  depthColor(t){
    if(!t.red){
      t.red=this.createTexture()
      allocate(this,t.red,this.TEXTURE_2D,this.R32F,t.w,t.h,1,1)
    }
    return t.red
  },
  getInternalformatParameter(target,format,pname){
    return pname===this.SAMPLES?new Int32Array([4]):null
  },
  activeTexture(unit){this.active=unit-this.TEXTURE0},
  createTexture(){return {params:{}}},
  deleteTexture(t){release(this,t)},
  bindTexture(target,t){(this.units[this.active]??={})[target]=t},
  texParameteri(target,key,value){
    const t=image(this,target)
    if(t.params[key]!==value){t.params[key]=value;t.sample=null}
  },
  texParameterf(target,key,x){this.texParameteri(target,key,x)},
  pixelStorei(key,x){this.unpack[key]=x},
  texStorage2D(target,n,f,w,h){allocate(this,image(this,target),target,f,w,h,1,n)},
  texStorage3D(target,n,f,w,h,d){allocate(this,image(this,target),target,f,w,h,d,n)},
  texImage2D(target,m,f,w,h,b,format,type,data){
    const t=image(this,target)
    if(arguments.length===6){data=b;w=data.width;h=data.height}
    if(!t.gpu||m===0&&(!face(target)||t.w!==w||t.h!==h)){
      allocate(this,t,targetOf(target),f,w,h,1,face(target)?levels(w,h):1)
    }
    pixels(this,t,m,0,0,face(target)?target-34069:0,w,h,1,data)
  },
  texImage3D(target,m,f,w,h,d,b,format,type,data){
    const t=image(this,target)
    if(!t.gpu||m===0)allocate(this,t,target,f,w,h,d,1)
    pixels(this,t,m,0,0,0,w,h,d,data)
  },
  texSubImage2D(target,m,x,y,w,h,format,type,src,offset){
    const t=image(this,target)
    const faceId=face(target)?target-34069:0
    if(arguments.length===7)return external(this,t,m,x,y,faceId,format)
    pixels(this,t,m,x,y,faceId,w,h,1,src,offset)
  },
  texSubImage3D(target,m,x,y,z,w,h,d,format,type,src,offset){
    pixels(this,image(this,target),m,x,y,z,w,h,d,src,offset)
  },
  generateMipmap(target){
    const t=image(this,target)
    mipmaps(this,t)
    t.epoch=this.epoch
  },
  createFramebuffer(){return {}},
  deleteFramebuffer(f){
    if(f&&f===this.dest){this.endPass();this.dest=null}
    if(this.read===f)this.read=null
  },
  bindFramebuffer(target,f){
    if(target!==this.DRAW_FRAMEBUFFER)this.read=f
    if(target!==this.READ_FRAMEBUFFER&&f!==this.dest){
      this.endPass()
      this.dest=f
    }
  },
  framebufferTexture2D(target,pt,tex,t,m){attach(this,target,pt,t,m,face(tex)?tex-34069:0)},
  framebufferTextureLayer(target,pt,t,m,layer){attach(this,target,pt,t,m,layer)},
  checkFramebufferStatus(){return this.FRAMEBUFFER_COMPLETE},
  drawBuffers(a){if(a.length>1)throw Error('Multiple outputs')},
  createRenderbuffer(){return {renderbuffer:true,params:{}}},
  deleteRenderbuffer(t){release(this,t)},
  bindRenderbuffer(target,t){this.rb=t},
  renderbufferStorage(target,f,w,h){this.renderbufferStorageMultisample(target,1,f,w,h)},
  renderbufferStorageMultisample(target,n,f,w,h){allocate(this,this.rb,this.TEXTURE_2D,f,w,h,1,1,n)},
  framebufferRenderbuffer(target,pt,rb,t){attach(this,target,pt,t)},
  blitFramebuffer(x,y,w,h,u,v,ww,hh,mask){
    if(x||y||u||v||w!==ww||h!==hh)throw Error('Unexpected blit region')
    this.command()
    this.endPass()
    if(mask&this.COLOR_BUFFER_BIT)resolveColor(this,this.read.color,this.dest.color)
    if(mask&this.DEPTH_BUFFER_BIT&&this.read.depth&&this.dest.depth)
      resolveDepth(this,this.read.depth,this.dest.depth,true)
  }
}
