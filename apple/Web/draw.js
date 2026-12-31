import {attachPose} from './deform.js'
import {shaderKey} from './shaderKey.js'
import {op,resources,fixed,vectors} from './commands.js'

// Three builds the original scene once. Instead of reading back a WebGL
// image, encode its resource changes and draw calls directly for the app.
// The native driver returns active attributes and uniforms at link time.
const limit=12*1024*1024
const flipY=0x9240
const attributes={alpha:false,depth:true,stencil:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false}
const flags={EXT_color_buffer_half_float:{},EXT_color_buffer_float:{},OES_texture_float_linear:{},
  EXT_texture_filter_anisotropic:{TEXTURE_MAX_ANISOTROPY_EXT:34046,MAX_TEXTURE_MAX_ANISOTROPY_EXT:34047}}
function query(message){
  const result=JSON.parse(prompt('pelagic.gpu',JSON.stringify(message))||'null')
  if(!result||result.error)throw Error(result?.error||'Native renderer unavailable')
  return result
}

export class DrawStream{
  constructor(canvas,stats,notify,abort){
    this.canvas=canvas
    this.stats=stats
    this.notify=notify
    this.abort=abort
    // Fetch the immutable reflection table once. Shaders are linked
    // in order on the Metal worker, without a UI round trip per material.
    const bundle=query({command:'open'})
    const entries=bundle.programs??bundle
    this.maps=new Map((bundle.maps||[]).map((path,id)=>['pelagic://game/'+path,id]))
    this.catalog=new Map(entries.map(([key,p],slot)=>[key,{...p,slot}]))
    this.params={}
    this.index=0
    this.serial=0
    this.backlog=0
    this.chain=Promise.resolve()
    this.allocate(256*1024)
    this.unpack={}
    this.drawingBufferColorSpace='srgb'
    this.unpackColorSpace='srgb'
    this.scratch=document.createElement('canvas')
    for(const type of [WebGLRenderingContext,WebGL2RenderingContext]){
      for(const key of Object.getOwnPropertyNames(type))if(/^[A-Z_0-9]+$/.test(key))this[key]=type[key]
    }
    for(const [name,value] of Object.entries({
      MAX_TEXTURE_SIZE:8192,MAX_SAMPLES:4,MAX_VERTEX_ATTRIBS:16,MAX_TEXTURE_IMAGE_UNITS:16,
      MAX_COMBINED_TEXTURE_IMAGE_UNITS:32,MAX_VERTEX_TEXTURE_IMAGE_UNITS:16,MAX_CUBE_MAP_TEXTURE_SIZE:8192,
      MAX_VERTEX_UNIFORM_VECTORS:256,MAX_FRAGMENT_UNIFORM_VECTORS:224,MAX_VARYING_VECTORS:31
    }))this.params[this[name]]=value
    this.params[34047]=8
  }
  allocate(size){
    const buf=new ArrayBuffer(size)
    this.u=new Uint32Array(buf)
    this.f=new Float32Array(buf)
    this.bytes=new Uint8Array(buf)
    this.at=0
  }
  reserve(code,n){
    if(this.at+1+n>this.u.length){
      this.send(false)
      if(n+1>this.u.length)this.allocate((n+1)*4)
    }
    const slot=this.at
    this.u[slot]=code|(n<<8)
    this.at+=n+1
    return slot+1
  }
  send(frame){
    if(this.failed){this.at=0;return}
    if(!this.at)return
    const id=++this.serial
    const w=this.drawingBufferWidth,h=this.drawingBufferHeight
    const url='/commands/'+w+'/'+h+'/'+id+'/'+(frame?(this.scale?2:1):0)
    const data=this.bytes.slice(0,this.at*4)
    this.stats.commandBytes=(this.stats.commandBytes||0)+data.length
    this.at=0
    if(this.bytes.byteLength>limit)this.allocate(256*1024)
    if(frame){
      this.backlog++
      this.stats.sent++
    }
    this.chain=this.chain.then(async()=>{
      if(this.failed)return
      const start=performance.now()
      const result=await fetch(url,{method:'POST',body:data})
      if(!result.ok)throw Error('Driver '+result.status+' '+(await result.text()).slice(0,260))
      if(frame){
        this.backlog--
        this.stats.postMs+=performance.now()-start
        if(result.status===200){
          this.stats.accepted++
          this.notify()
        }else this.stats.missed++
      }
    }).catch(e=>{
      this.failed=true
      this.abort(String(e))
    })
  }
  present(){this.send(true)}
  limit(value){
    if(this.maxAniso===value)return
    this.maxAniso=value
    this.anisotropyLimit(value)
  }
  close(){
    this.failed=true
    this.allocate(4)
    try{query({command:'close'})}catch{}
  }
  get drawingBufferWidth(){return this.canvas.width}
  get drawingBufferHeight(){return this.canvas.height}
  getContextAttributes(){return attributes}
  getShaderPrecisionFormat(){return {rangeMin:127,rangeMax:127,precision:23}}
  isContextLost(){return false}
  getExtension(name){
    if(name==='WEBGL_multisampled_render_to_texture'){
      return this.multisample??={
        framebufferTexture2DMultisampleEXT:(...args)=>this.framebufferTexture2DMS(...args),
        renderbufferStorageMultisampleEXT:(target,samples,format,w,h)=>this.renderbufferStorage(target,format,w,h)
      }
    }
    return flags[name]??null
  }
  getParameter(key){
    if(key===this.VERSION)return 'WebGL 2.0 (Metal)'
    if(key===this.SCISSOR_BOX||key===this.VIEWPORT)return new Int32Array([0,0,this.canvas.width,this.canvas.height])
    return this.params[key]??this.unpack[key]??0
  }
  getError(){return this.NO_ERROR}
  flush(){}
  finish(){}
  createShader(type){return {type}}
  shaderSource(s,code){s.code=code}
  compileShader(){}
  getShaderSource(s){return s.code}
  getShaderInfoLog(){return ''}
  getShaderParameter(){return true}
  deleteShader(){}
  createProgram(){return {name:0,bindings:[]}}
  attachShader(p,s){p[s.type]=s.code}
  bindAttribLocation(p,i,name){p.bindings.push([i,name])}
  linkProgram(p){
    const key=shaderKey(p[this.VERTEX_SHADER],p[this.FRAGMENT_SHADER])
    let link
    if(!this.failed)try{
      const fault=window.pelagicSurface.qa&&window.pelagicSurface.tweak?.fault
      if(!fault||this.stats.renders<fault)link=this.catalog.get(key)
      if(!link){
        // Keep the production fallback small. A QA run records the exact
        // permutation needed to reproduce an omission in the offline pass.
        if(window.pelagicSurface.qa&&!fault){
          const head=s=>s.split('\n').filter(line=>/^#define (?:SHADER_|USE_|NUM_|DOUBLE_SIDED|FLIP_SIDED)/.test(line))
          const vs=p[this.VERTEX_SHADER],fs=p[this.FRAGMENT_SHADER]
          window.webkit?.messageHandlers.probe?.postMessage({missingProgram:{key,defines:[...new Set([...head(vs),...head(fs)])],
            vertex:shaderKey(vs,''),fragment:shaderKey('',fs)}})
        }
        throw Error('Missing Metal shader '+key)
      }
      p.name=++this.index
      this.linkShaderPair(p.name,link.slot)
    }catch(err){
      this.failed=true
      this.abort(String(err))
    }
    // Allow this stack to unwind. A synchronous throw here would abort
    // the workout before the original renderer can take over.
    p.attrs=link?.a??[];p.uniforms=link?.u??[]
    p.locations=Object.fromEntries([...p.attrs,...p.uniforms].map(item=>[item.name,item.location]))
  }
  getProgramParameter(p,k){
    if(k===this.ACTIVE_UNIFORMS)return p.uniforms.length
    if(k===this.ACTIVE_ATTRIBUTES)return p.attrs.length
    return true
  }
  getProgramInfoLog(){return ''}
  getActiveUniform(p,i){return p.uniforms[i]}
  getActiveAttrib(p,i){return p.attrs[i]}
  getAttribLocation(p,name){return p.locations[name]??-1}
  getUniformLocation(p,name){return p.locations[name]??null}
  useProgram(p){const k=this.reserve(op.useProgram,1);this.u[k]=p?.name??0}
  deleteProgram(p){const k=this.reserve(op.deleteProgram,1);this.u[k]=p.name}
  bindFramebuffer(target,fb){
    const k=this.reserve(op.bindFramebuffer,2)
    this.u[k]=target;this.u[k+1]=fb??0
  }
  drawBuffers(list){
    const k=this.reserve(op.drawBuffers,list.length)
    this.u.set(list,k)
  }
  invalidateFramebuffer(target,list){
    const k=this.reserve(op.invalidateFramebuffer,list.length+1)
    this.u[k]=target;this.u.set(list,k+1)
  }
  pixelStorei(key,val){
    this.unpack[key]=val
    if(key>=0x9240&&key<=0x9244)return
    const k=this.reserve(op.pixelStorei,2)
    this.u[k]=key;this.u[k+1]=val
  }
  binary(code,header,view,offset=0,count=0){
    const n=view?(count*view.BYTES_PER_ELEMENT||view.byteLength-offset*view.BYTES_PER_ELEMENT):0
    if(n<0||n>48*1024*1024)throw Error('Invalid command input size')
    const k=this.reserve(code,header.length+1+Math.ceil(n/4))
    this.u.set(header,k)
    this.u[k+header.length]=n
    if(n)this.bytes.set(new Uint8Array(view.buffer,view.byteOffset+offset*view.BYTES_PER_ELEMENT,n),(k+header.length+1)*4)
  }
  bindBuffer(target,name){
    const k=this.reserve(op.bindBuffer,2)
    this.u[k]=target;this.u[k+1]=name
    if(target===this.ARRAY_BUFFER)this.vertex=name
  }
  bufferData(target,view,usage,offset=0,size=0){
    const blank=typeof view==='number'
    this.binary(op.bufferData,[target,usage,blank?view:0],blank?null:view,offset,size)
    if(target===this.ARRAY_BUFFER&&view?.pelagicPose)attachPose(this,view,this.vertex)
  }
  bufferSubData(target,start,view,offset=0,size=0){
    // The editor and the live camera may share a BufferAttribute. Its
    // final editor version must not overwrite a newer native projection.
    const pose=view?.pelagicPose
    if(pose?.sent&&pose.driver===this&&!this.editing)return
    this.binary(op.bufferSubData,[target,start],view,offset,size)
  }
  pixels(image){
    const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height
    const canvas=this.scratch
    canvas.width=w;canvas.height=h
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    if(this.unpack[flipY])ctx.setTransform(1,0,0,-1,0,h)
    ctx.drawImage(image,0,0,w,h)
    return ctx.getImageData(0,0,w,h).data
  }
  texImage2D(...args){this.image(op.texImage2D,2,false,args)}
  texImage3D(...args){this.image(op.texImage3D,3,false,args)}
  texSubImage2D(...args){this.image(op.texSubImage2D,2,true,args)}
  texSubImage3D(...args){this.image(op.texSubImage3D,3,true,args)}
  image(code,dimension,sub,args){
    const fields=dimension===2?8:sub?10:9
    if(args.length===7||args.length===6){
      const source=args.at(-1),width=source.naturalWidth||source.width,height=source.naturalHeight||source.height
      args.splice(sub?4:3,0,width,height,...sub?[]:[0])
    }
    let source=args[fields]
    if(source&&!ArrayBuffer.isView(source)){
      // Skip the canvas and JS bridge for unmodified bundled JPEG textures.
      // Dynamic canvases, cropped uploads and RGBA assets use the normal path.
      const map=this.maps.get(source.currentSrc||source.src)
      if(map!==undefined&&dimension===2&&sub&&args[0]===this.TEXTURE_2D&&
        args[1]===0&&args[2]===0&&args[3]===0&&args[4]===source.naturalWidth&&
        args[5]===source.naturalHeight&&args[6]===this.RGBA&&args[7]===this.UNSIGNED_BYTE&&
        !this.unpack[this.UNPACK_ROW_LENGTH]&&!this.unpack[this.UNPACK_SKIP_PIXELS]&&
        !this.unpack[this.UNPACK_SKIP_ROWS]){
        const k=this.reserve(op.bundledMap,4)
        this.u[k]=map;this.u[k+1]=args[4];this.u[k+2]=args[5];this.u[k+3]=+!!this.unpack[flipY]
        this.stats.bundledBytes=(this.stats.bundledBytes||0)+4*args[4]*args[5]
        return
      }
      source=this.pixels(source)
    }
    this.binary(code,args.slice(0,fields),source,args[fields+1]||0)
  }
}
// Three tracks framebuffer, VAO and texture lifetimes in WeakMaps.
class Resource {
  constructor(id){this.id=id}
  valueOf(){return this.id}
}
for(const type of resources){
  DrawStream.prototype['create'+type]=function(){
    const id=++this.index,k=this.reserve(op['create'+type],1)
    this.u[k]=id;return new Resource(id)
  }
  DrawStream.prototype['delete'+type]=function(id){
    if(id){const k=this.reserve(op['delete'+type],1);this.u[k]=id;id.deleted=true}
  }
}
for(const [name,types] of Object.entries(fixed)){
  if(DrawStream.prototype[name])continue
  const key=op[name],size=types.length
  DrawStream.prototype[name]=function(){
    const k=this.reserve(key,size),u=this.u,f=this.f
    for(let i=0;i<size;i++){
      if(types[i]==='f')f[k+i]=arguments[i]
      else u[k+i]=arguments[i]
    }
  }
}
for(const name of Object.keys(vectors)){
  const code=op[name],matrix=name.startsWith('uniformMatrix'),float=name.endsWith('fv')
  DrawStream.prototype[name]=function(location,x,y){
    const a=matrix?y:x
    const k=this.reserve(code,a.length+1)
    this.u[k]=location
    if(float)this.f.set(a,k+1)
    else this.u.set(a,k+1)
  }
}
for(let n=1;n<=4;n++){
  DrawStream.prototype['vertexAttrib'+n+'fv']=function(index,values){
    const k=this.reserve(op['vertexAttrib'+n+'f'],n+1)
    this.u[k]=index;this.f.set(values,k+1)
  }
}
