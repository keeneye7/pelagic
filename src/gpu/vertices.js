// SPDX-License-Identifier: MIT
// Convert Three's attribute streams to WebGPU vertex layouts. Keep the
// original typed array as the key for the compute-written body buffers.
const strideOf={5126:4,5125:4,5124:4,5123:2,5122:2,5131:2,5121:1,5120:1}
const names={5126:'float32',5125:'uint32',5124:'sint32',5123:'uint16',
  5122:'sint16',5131:'float16',5121:'uint8',5120:'sint8'}
const align=n=>(n+3)&~3
function write(c,b,src,offset=0,bytes=src.byteLength){
  if(!bytes)return
  // Every write is made in four-byte multiples. The last 1–3 bytes are
  // padding on the GPU only. Partial updates retain neighbouring values.
  const start=offset&~3,end=align(offset+bytes)
  if(end<=src.byteLength)c.device.queue.writeBuffer(b,start,src.buffer,src.byteOffset+start,end-start)
  else{
    const view=new Uint8Array(end-start)
    view.set(new Uint8Array(src.buffer,src.byteOffset+start,src.byteLength-start))
    c.device.queue.writeBuffer(b,start,view)
  }
}
function upload(c,n,usage){
  const size=Math.max(4,align(n))
  if(size>c.device.limits.maxBufferSize)throw Error('Vertex stream too large')
  return c.device.createBuffer({size,usage:GPUBufferUsage.COPY_DST|usage})
}

function descriptor(a,wantInt){
  const {type,size,normalized}=a
  const stride=a.stride||size*strideOf[type]
  const packed=stride%4===0&&a.offset%Math.min(4,size*strideOf[type])===0
  let format=names[type]
  if(normalized&&type!==5126&&type!==5131)format=format.replace('int','norm')
  const int=format.includes('int')
  const valid=int===wantInt&&packed&&(strideOf[type]===4||size===2||size===4)
  return {stride,valid,format:format+(size===1?'':'x'+size)}
}
function converted(c,stream,attrs,storage){
  const first=attrs[0]
  const n=Math.floor(first.buffer.source.byteLength/first.stride)
  const width=attrs.reduce((x,a)=>x+a.size,0)
  const bytes=n*width*4
  const sizes=attrs.map(a=>a.buffer.version)
  const old=storage.cache
  // Repacking occurs inside a pass. If this converted stream is
  // already bound, change its backing buffer without ending the pass.
  const renew=old?.epoch===c.epoch&&old?.versions&&sizes.some((s,i)=>s!==old.versions[i])
  if(!old||old.data.byteLength!==bytes||renew){
    if(old)c.retire(old.gpu)
    storage.cache={gpu:upload(c,bytes,GPUBufferUsage.VERTEX),data:new Float32Array(n*width)}
  }
  const {gpu,data,versions}=storage.cache
  if(!versions||sizes.some((s,i)=>s!==versions[i])){
    let k=0
    for(const a of attrs){
      const src=a.buffer.source
      if(src.BYTES_PER_ELEMENT!==strideOf[a.type]||n!==Math.floor(src.byteLength/a.stride))
        throw Error('Vertex conversion needs equal stream lengths')
      const base=a.offset/src.BYTES_PER_ELEMENT,step=a.stride/src.BYTES_PER_ELEMENT
      const signed=a.type===5120||a.type===5122||a.type===5124
      const ratio=a.normalized&&a.type!==5126?1/(2**(src.BYTES_PER_ELEMENT*8-Number(signed))-1):1
      for(let i=0;i<n;i++)for(let j=0;j<a.size;j++){
        const t=src[base+i*step+j]
        data[i*width+k+j]=ratio===1?t:Math.max(-1,t*ratio)
      }
      k+=a.size
    }
    write(c,gpu,data)
    storage.cache.versions=sizes
  }
  storage.cache.epoch=c.epoch
  return gpu
}
function plan(c,p,vao){
  const streams=[]
  for(const attribute of p.attrs){
    const {location,kind}=attribute
    const wantInt=/^(?:i|u)/.test(kind)
    const cols=kind.startsWith('mat')?Number(kind.at(-1)):1
    for(let j=0;j<cols;j++){
      const loc=location+j
      const src=vao.slots[loc]
      const a=src?.enabled&&src.buffer?src:c.constant(loc)
      if(a.divisor>1)throw Error('Instance divisor '+a.divisor)
      const {format,stride,valid}=descriptor(a,wantInt)
      if(!valid&&(wantInt||a.type===5131))throw Error('Unsupported vertex '+format)
      const item={...a,loc,stride,format,valid}
      let group=valid&&streams.find(g=>g.raw&&g.first.buffer===a.buffer&&g.first.stride===stride&&g.first.divisor===item.divisor)
      if(!group)streams.push(group={raw:valid,first:item,attrs:[]})
      group.attrs.push(item)
    }
  }
  // Eight vertex streams are guaranteed. Dense rigs have more attributes.
  // Interleave only immutable data, leaving deforming streams resident.
  const max=c.device.limits.maxVertexBuffers
  if(streams.length>max){
    const pack=streams.filter(g=>!g.first.divisor&&!g.first.constant&&
      g.attrs.length===1&&g.first.buffer.usage===c.STATIC_DRAW&&
      !g.first.buffer.source?.pelagicPose&&!c.poses?.vertex(g.first.buffer.source)&&g.first.type!==5131&&!g.first.format.includes('int'))
      .slice(0,streams.length-max+1)
    if(pack.length<streams.length-max+1)throw Error('Exceeded vertex buffer slots')
    const items=pack.map(g=>g.first)
    for(const q of pack)streams.splice(streams.indexOf(q),1)
    streams.push({raw:false,first:items[0],attrs:items})
  }
  const layouts=[]
  for(const g of streams){
    const {first:a}=g
    let width=0
    const list=g.attrs.map(x=>{
      const offset=width
      width+=4*x.size
      const format=g.raw?x.format:'float32'+(x.size===1?'':'x'+x.size)
      return {format,offset:g.raw?x.offset:offset,shaderLocation:x.loc}
    })
    layouts.push({arrayStride:a.constant?0:g.raw?a.stride:width,
      stepMode:(a.divisor||p.points)?'instance':'vertex',attributes:list})
  }
  return {layouts,streams,key:JSON.stringify(layouts)}
}
export function bindGeometry(c,p){
  const vao=c.vao
  if(vao.p!==p||!vao.plan){
    if(vao.plan)drop(c,vao)
    vao.plan=plan(c,p,vao);vao.p=p
  }
  return vao.plan
}
export function setVertices(c,pass,geometry){
  let i=0
  for(const group of geometry.streams){
    const b=group.first.buffer
    const pose=group.raw&&c.poses?.vertex(b.source)
    if(group.raw&&!pose)b.epoch=c.epoch
    if(pose)pass.setVertexBuffer(i++,pose.buffer,pose.offset,pose.size)
    else pass.setVertexBuffer(i++,group.raw?b.gpu:converted(c,b,group.attrs,group))
  }
}
function drop(c,vao){
  if(vao.plan)for(const g of vao.plan.streams)if(g.cache)c.retire(g.cache.gpu)
  vao.p=vao.plan=null
}
function slot(c,i){
  const vao=c.vao
  if(vao.plan)drop(c,vao)
  return vao.slots[i]??={divisor:0,enabled:false}
}
export const vertices={
  createVertexArray(){return {slots:[],index:null}},
  bindVertexArray(a){this.vao=a??this.original},
  deleteVertexArray(a){if(a)drop(this,a)},
  createBuffer(){return {id:++this.serial,version:0}},
  deleteBuffer(b){
    if(!b?.gpu)return
    this.poses?.forget(b.source)
    this.retire(b.gpu)
    b.gpu=b.source=null
  },
  bindBuffer(target,b){
    if(target===this.ELEMENT_ARRAY_BUFFER)this.vao.index=b
    else this.vertex=b
  },
  bufferData(target,data,usage){
    const index=target===this.ELEMENT_ARRAY_BUFFER
    const b=index?this.vao.index:this.vertex
    if(b.gpu)this.deleteBuffer(b)
    b.source=typeof data==='number'?new Uint8Array(data):data
    b.epoch=0
    b.usage=usage
    if(!index)this.poses?.track(b.source)
    b.gpu=upload(this,b.source.byteLength,index?GPUBufferUsage.INDEX:GPUBufferUsage.VERTEX)
    write(this,b.gpu,b.source)
    b.version++
  },
  bufferSubData(target,offset,src,first=0,count=0){
    const b=target===this.ELEMENT_ARRAY_BUFFER?this.vao.index:this.vertex
    const size=src.BYTES_PER_ELEMENT
    const n=(count||src.length-first)*size
    if(b.source.buffer!==src.buffer||b.source.byteOffset+offset!==src.byteOffset+first*size){
      new Uint8Array(b.source.buffer,b.source.byteOffset+offset,n).set(new Uint8Array(src.buffer,src.byteOffset+first*size,n))
    }
    if(!this.poses?.vertex(b.source)){
      this.beforeWrite(b)
      write(this,b.gpu,b.source,offset,n)
    }
    b.version++
  },
  vertexAttribPointer(i,size,type,normalized,stride,offset){
    Object.assign(slot(this,i),{size,type,normalized,stride,offset,buffer:this.vertex})
  },
  vertexAttribIPointer(i,n,t,stride,offset){this.vertexAttribPointer(i,n,t,false,stride,offset)},
  enableVertexAttribArray(i){slot(this,i).enabled=true},
  disableVertexAttribArray(i){slot(this,i).enabled=false},
  vertexAttribDivisor(i,n){slot(this,i).divisor=n},
  constant(i,vector=[0,0,0,1]){
    const old=this.fixed[i]
    if(!old){
      const b=this.createBuffer()
      b.gpu=upload(this,16,GPUBufferUsage.VERTEX)
      b.source=new Float32Array([0,0,0,1])
      this.fixed[i]={buffer:b,enabled:true,type:this.FLOAT,stride:16,size:4,offset:0,constant:true}
    }
    const obj=this.fixed[i]
    if(!old||arguments.length>1&&Array.prototype.some.call(vector,(v,j)=>Math.fround(v)!==obj.buffer.source[j])){
      this.beforeWrite(obj.buffer)
      obj.buffer.source.set(vector)
      write(this,obj.buffer.gpu,obj.buffer.source)
    }
    return obj
  }
}
for(let i=1;i<=4;i++)vertices['vertexAttrib'+i+'fv']=function(k,v){this.constant(k,v)}
