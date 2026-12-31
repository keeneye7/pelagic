// SPDX-License-Identifier: MIT
// The same material hook may be shared across many objects. Every draw
// sees an independent uniform snapshot, including shadow and reflection
// passes recorded before the presentation pass.
function dimension(type){
  return type==='samplerCube'?'cube':type==='sampler3D'?'3d':type==='sampler2DArray'?'2d-array':'2d'
}
function link(c,p){
  const vertex=p.attached.find(s=>s.type===c.VERTEX_SHADER).source
  const fragment=p.attached.find(s=>s.type===c.FRAGMENT_SHADER).source
  const name=vertex.match(/#define SHADER_NAME\s+(\w+)/)?.[1]||'custom'
  const {device}=c
  let result
  try{result=c.compile(vertex,fragment)}catch(e){
    throw Error(name+' shader conversion: '+(e.formatted??e.message),{cause:e})
  }
  const {v,f,uniforms,attrs,samples,slots,points}=result
  p.label=name+' #'+p.id
  p.words=new Float32Array(slots*4)
  p.uniforms=uniforms
  p.attrs=attrs
  p.samples=samples
  p.points=points
  p.groups=new Map()
  p.pipelines=new Map()
  const visibility=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT
  const entries=[{binding:0,visibility,buffer:{type:'uniform',hasDynamicOffset:true,minBindingSize:p.words.byteLength}}]
  for(const u of p.uniforms){
    if(!u.binding){u.words=p.words;continue}
    u.dimension=dimension(u.kind)
    u.shadow=u.kind==='sampler2DShadow'
    u.unsigned=u.kind==='usampler2D'
    const tex={viewDimension:u.dimension,sampleType:u.shadow?'depth':u.unsigned?'uint':'float'}
    const sampler={type:u.shadow?'comparison':u.unsigned?'non-filtering':'filtering'}
    const binding=u.binding
    entries.push({binding,visibility,texture:tex},{binding:binding+1,visibility,sampler})
  }
  p.entries=entries
  p.vertex=device.createShaderModule({label:p.label+' vertex',code:v})
  p.fragment=device.createShaderModule({label:p.label+' fragment',code:f})
  p.layouts=new Map()
  c.stats.programs++
}
// The choice is per-bound format. For example a sampler2D may point
// at a float data map, a linear depth map or a normal color texture.
function getLayout(c,p,mask){
  let l=p.layouts.get(mask)
  if(l)return l
  const entries=p.entries.map(entry=>{
    if(!entry.binding||!(mask&(1<<((entry.binding-1)>>1))))return entry
    if(entry.texture)return {...entry,texture:{...entry.texture,sampleType:'unfilterable-float'}}
    return {...entry,sampler:{type:'non-filtering'}}
  })
  const group=c.device.createBindGroupLayout({entries})
  const layout=c.device.createPipelineLayout({bindGroupLayouts:[group]})
  l={group,layout,mask}
  p.layouts.set(mask,l)
  return l
}

export function bindResources(c,p){
  let key='',mask=0
  const bound=[]
  for(let i=0;i<p.samples.length;i++){
    const u=p.samples[i]
    const b=c.sampled(u)
    if(b.unfilterable)mask|=1<<i
    key+=b.key+';'
    bound.push(b)
  }
  let hit=p.groups.get(key)
  if(!hit){
    const {group,layout}=getLayout(c,p,mask)
    const entries=[{binding:0,resource:{buffer:c.ring,size:p.words.byteLength}}]
    for(let i=0;i<bound.length;i++){
      const b=bound[i],{binding}=p.samples[i]
      entries.push({binding,resource:b.view},{binding:binding+1,resource:b.sampler})
    }
    const bindings=c.device.createBindGroup({label:p.label,layout:group,entries})
    hit={layout,bindings,mask}
    if(p.groups.size>=32)p.groups.delete(p.groups.keys().next().value)
    p.groups.set(key,hit)
    c.stats.groups++
  }
  return hit
}
export function uniforms(c,p){
  if(p.points)p.words.set(c.viewportBox.slice(2),p.words.length-4)
  const pos=c.cursor
  c.upload.set(p.words,pos/4)
  c.cursor+=Math.ceil(p.words.byteLength/c.align)*c.align
  return pos
}
function many(u,src,start=0,n=0){
  if(!u)return
  if(u.binding){u.unit=src[start];return}
  const {offset,words,rows,size,components}=u
  const end=Math.min(src.length,start+(n||src.length),start+rows*components*size)
  if(components===4&&start===0&&end===src.length)words.set(src,offset)
  else for(let i=start,k=offset;i<end;k+=4)for(let j=0;j<components&&i<end;j++)words[k+j]=src[i++]
}
function one(u,x,y,z,w){
  if(!u)return
  if(u.binding){u.unit=x;return}
  const {offset:o,words:v}=u
  v[o]=x
  if(y!==undefined)v[o+1]=y
  if(z!==undefined)v[o+2]=z
  if(w!==undefined)v[o+3]=w
}
export const shaders={
  createShader(type){return {type}},
  shaderSource(s,source){s.source=source},
  getShaderSource(s){return s.source},
  compileShader(){}, // linkProgram compiles both stages under one layout
  deleteShader(){},
  getShaderParameter(s,param){return param===this.COMPILE_STATUS||param===this.SHADER_TYPE&&s.type},
  getShaderInfoLog(){return ''},
  createProgram(){return {attached:[],id:++this.serial}},
  bindAttribLocation(){}, // queried after link, locations are assigned together
  attachShader(p,s){p.attached.push(s)},
  linkProgram(p){link(this,p)},
  getAttachedShaders(p){return p.attached},
  getProgramParameter(p,param){
    if(param===this.ACTIVE_UNIFORMS)return p.uniforms.length
    if(param===this.ACTIVE_ATTRIBUTES)return p.attrs.length
    return param===this.LINK_STATUS||param===this.VALIDATE_STATUS
  },
  getProgramInfoLog(){return ''},
  getActiveAttrib(p,i){return p.attrs[i]},
  getActiveUniform(p,i){return p.uniforms[i]},
  getAttribLocation(p,name){return p.attrs.find(a=>a.name===name)?.location??-1},
  getUniformLocation(p,name){return p.uniforms.find(a=>a.name===name)??null},
  useProgram(p){this.program=p},
  deleteProgram(p){
    if(!p)return
    if(this.program===p)this.program=null
    p.groups?.clear();p.pipelines?.clear();p.layouts?.clear()
    p.vertex=p.fragment=null
  }
}
for(let i=1;i<=4;i++){
  for(const type of ['f','i','ui']){
    shaders['uniform'+i+type]=one
    shaders['uniform'+i+type+'v']=many
  }
  if(i>=2)shaders['uniformMatrix'+i+'fv']=(u,transpose,data,start,n)=>{
    if(transpose)throw Error('Matrix transpose is unavailable')
    many(u,data,start,n)
  }
}
