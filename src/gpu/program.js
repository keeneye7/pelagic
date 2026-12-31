// SPDX-License-Identifier: MIT
// Link the two expanded Three shaders using a common uniform table.
// The field names and array keys stay in the form WebGLUniforms consumes.
import preprocess from '@shaderfrog/glsl-parser/preprocessor/index.js'
const types={
  float:5126,int:5124,uint:5125,bool:35670,vec2:35664,vec3:35665,vec4:35666,
  ivec2:35667,ivec3:35668,ivec4:35669,uvec2:36294,uvec3:36295,uvec4:36296,
  mat2:35674,mat3:35675,mat4:35676,sampler2D:35678,samplerCube:35680,
  sampler3D:35679,sampler2DShadow:35682,sampler2DArray:36289,usampler2D:36306
}
const matrix=t=>t.startsWith('mat')?+t.at(-1):0
const dim=t=>matrix(t)||(+t.at(-1)||1)
const sample=t=>/^u?sampler/.test(t)
function fields(stmt){
  const spec=/^(\w+)\s+(.+)$/s.exec(stmt.trim())
  if(!spec)throw Error('Field '+stmt)
  return spec[2].split(',').map(part=>{
    const key=/^(\w+)\s*(?:\[\s*(\d+)\s*\])?$/.exec(part.trim())
    if(!key)throw Error('Array length '+part)
    return {kind:spec[1],id:key[1],len:key[2]===undefined?0:Number(key[2])}
  })
}
function prepare(src){
  const structs=new Map(),uniforms=[],ins=[],outs=[]
  const body=preprocess(src).replace(/\bprecision\s+\w+\s+\w+\s*;/g,'')
    .replace(/\b(?:highp|mediump|lowp)\b/g,'')
    .replace(/struct\s+(\w+)\s*\{([^}]+)\}\s*;/g,(all,id,text)=>{
      structs.set(id,text.split(';').filter(s=>s.trim()).flatMap(fields))
      return all
    }).replace(/(?:layout\s*\(\s*location\s*=\s*\d+\s*\)\s*)?\b(flat\s+)?(in|out|uniform)\s+(\w+\s+\w+(?:[\w,\s\[\]]*))\s*;/g,(_,flat,kind,decl)=>{
      const list=kind==='in'?ins:kind==='out'?outs:uniforms
      for(const f of fields(decl))list.push({...f,flat:flat?'flat ':''})
      return kind==='uniform'?''.concat(fields(decl).filter(f=>!sample(f.kind)).map(f=>f.kind+' '+f.id+(f.len?'['+f.len+']':'')+';').join('')):''
    }).replace(/\bgl_VertexID\b/g,'gl_VertexIndex').replace(/\bgl_InstanceID\b/g,'gl_InstanceIndex')
    .replace(/\bvoid\s+main\s*\(/,'void pelagicMain(')
  return {structs,uniforms,ins,outs,body}
}

function readUniform(kind,start){
  const slot=k=>'pelData['+(start+k)+']'
  if(matrix(kind))return kind+'('+Array.from({length:matrix(kind)},(_,j)=>slot(j)+'.'+'xyzw'.slice(0,matrix(kind))).join(',')+')'
  const value=slot(0)+'.'+'xyzw'.slice(0,dim(kind))
  if(kind==='bool')return value+'!=0.'
  if(kind.startsWith('vec')||kind==='float')return value
  return kind+'('+value+')'
}
function qualifySampler(kind){
  return [kind.replace('sampler','texture').replace('Shadow',''),kind.includes('Shadow')?'samplerShadow':'sampler']
}
function samplers(text){
  // Vulkan separates image and sampler arguments. OpenGL ES passes both
  // through one name, including in Pelagic's radiance and shadow helpers.
  const fns=new Set()
  text=text.replace(/(\w+)\s*\(\s*(?:in\s+)?(sampler\w+)\s+(\w+)\s*,/g,(_,fn,kind,id)=>{
    fns.add(fn)
    const [im,s]=qualifySampler(kind)
    return fn+'('+im+' pic_'+id+','+s+' samp_'+id+','
  })
  for(const fn of fns)text=text.replace(new RegExp('\\b'+fn+'\\s*\\(\\s*(\\w+)\\s*,','g'),(_,id)=>fn+'(pic_'+id+',samp_'+id+',')
  return text
}
function frontend(vs,fs){
  const v=prepare(vs),f=prepare(fs)
  const points=/\bgl_PointSize\b/.test(v.body)
  // WebGPU rasterizes one-pixel points. Expand one instance per particle
  // to a four-corner strip in clip space, preserving point coordinates.
  if(points){
    v.body=v.body.replace(/\bgl_PointSize\b/g,'pelDiameter').replace(/\bgl_VertexIndex\b/g,'gl_InstanceIndex')
    f.body=f.body.replace(/\bgl_PointCoord\b/g,'pelCorner')
    const uv={kind:'vec2',id:'pelCorner',flat:''}
    v.outs.push(uv);f.ins.push(uv)
  }
  const attrs=[],uniforms=[],samples=[],args=new Map(),vary=new Map()
  let next=0,loc=0,slot=0
  for(const field of v.ins){
    const {kind,id}=field
    if(!new RegExp('\\b'+id+'\\b').test(v.body))continue
    attrs.push({name:id,type:types[kind],size:1,kind,location:loc})
    loc+=matrix(kind)||1
  }
  for(const field of f.ins){
    const {id}=field
    if(!new RegExp('\\b'+id+'\\b').test(f.body))continue
    if(!v.outs.some(o=>o.id===id))throw Error('Varying '+id)
    vary.set(id,slot++)
  }
  function unpack(kind,name,len){
    let u=args.get(name)
    if(!u){
      if(!types[kind])throw Error('Uniform type '+kind)
      u={kind,name:name+(len?'[0]':''),size:len||1,type:types[kind],offset:next*4,rows:matrix(kind)||1,components:dim(kind)}
      uniforms.push(u);args.set(name,u)
      next+=u.size*u.rows
    }
    let init=''
    for(let i=0;i<u.size;i++)init+=name+(len?'['+i+']':'')+'='+readUniform(kind,u.offset/4+i*u.rows)+';'
    return init
  }
  function collect(s){
    s.initial=''
    s.sampling=[]
    for(const {kind,id,len} of s.uniforms){
      if(sample(kind)){
        if(!new RegExp('\\b'+id+'\\b').test(s.body))continue
        if(len>1)throw Error('Sampler array '+id)
        let u=args.get(id)
        if(!u){
          u={kind,name:id+(len?'[0]':''),size:1,id,type:types[kind],binding:samples.length*2+1,unit:0}
          args.set(id,u);samples.push(u);uniforms.push(u)
        }
        s.sampling.push(u)
        if(len)s.body=s.body.replace(new RegExp('\\b'+id+'\\s*\\[\\s*0\\s*\\]','g'),id)
      }else if(s.structs.has(kind)){
        for(let i=0;i<(len||1);i++)for(const field of s.structs.get(kind)){
          s.initial+=unpack(field.kind,id+(len?'['+i+']':'')+'.'+field.id,field.len)
        }
      }else s.initial+=unpack(kind,id,len)
    }
  }
  collect(v);collect(f)
  const slots=Math.max(1,next+Number(points))
  function stage(s,vert){
    let head='#version 450\nlayout(set=0,binding=0,std140)uniform PelFrame{vec4 pelData['+slots+'];};\n'
    let init=''
    if(vert)for(const a of attrs){
      const {location:i,kind,name:id}=a
      const m=matrix(kind)
      if(m){
        for(let j=0;j<m;j++)head+='layout(location='+(i+j)+') in vec'+m+' '+id+'_'+j+';\n'
        head+=kind+' '+id+';\n'
        init+=id+'='+kind+'('+Array.from({length:m},(_,j)=>id+'_'+j).join(',')+');'
      }else head+='layout(location='+i+') in '+kind+' '+id+';\n'
    }
    let body=s.body
    if(points&&vert)head+='float pelDiameter;\n'
    if(/\bmodf\s*\(/.test(body)){
      // Naga has no SPIR-V Modf out parameter. Pelagic's depth pack
      // helper uses scalar truncation and the signed fractional part.
      body=body.replace(/\bmodf\s*\(/g,'pelSplit(')
      head+='float pelSplit(float x,out float whole){whole=trunc(x);return x-whole;}\n'
    }
    for(const {flat,kind,id,len} of vert?v.outs:f.ins){
      if(len>1)throw Error('Varying array '+id)
      if(len)body=body.replace(new RegExp('\\b'+id+'\\s*\\[\\s*0\\s*\\]','g'),id)
      if(vary.has(id))head+='layout(location='+vary.get(id)+') '+flat+(vert?'out ':'in ')+kind+' '+id+';\n'
      else if(vert)head+=kind+' '+id+';\n'
    }
    if(!vert)for(const [idx,a]of f.outs.entries())head+='layout(location='+idx+') out '+a.kind+' '+a.id+';\n'
    for(const {id,kind,binding} of s.sampling){
      const [im,sa]=qualifySampler(kind)
      head+='layout(set=0,binding='+binding+')uniform '+im+' pic_'+id+';\n'
      head+='layout(set=0,binding='+(binding+1)+')uniform '+sa+' samp_'+id+';\n'
    }
    // Lower a single directional comparison map to its resource binding.
    // The SPIR-V reader cannot infer a depth texture through an argument.
    if(s.sampling.some(t=>t.kind==='sampler2DShadow'&&t.id==='directionalShadowMap')){
      body=body.replace(/getShadow\s*\(\s*sampler2DShadow\s+shadowMap\s*,/g,'getShadow(')
        .replace(/getShadow\s*\(\s*directionalShadowMap\s*,/g,'getShadow(')
        .replace(/\bshadowMap\b/g,'directionalShadowMap')
    }
    body=samplers(body)
    const samplerKind=new Map(s.sampling.map(t=>[t.id,t.kind]))
    for(const [,kind,id]of s.body.matchAll(/\b(sampler\w+)\s+(\w+)\s*[,)]/g))samplerKind.set(id,kind)
    body=body.replace(/\b(texture(?:Grad|Size|Lod|Proj|Offset)?|texelFetch)\s*\(\s*(\w+)\s*(?=[,)])/g,(_,op,id)=>{
      if(!samplerKind.has(id))throw Error('Missing sample '+id)
      return op+'('+samplerKind.get(id)+'(pic_'+id+',samp_'+id+')'
    })
    // The SPIR-V frontend flips Y. Internal rows retain GL's lower origin,
    // including dFdy and gl_FragCoord. Only the final display is reversed.
    return head+body+'\nvoid main(){'+init+s.initial+'pelagicMain();'+
      (vert&&points?
        'vec2 c=vec2(float(gl_VertexIndex&1),float(gl_VertexIndex>>1));'+
        'pelCorner=vec2(c.x,1.-c.y);gl_Position.xy+=(c*2.-1.)*pelDiameter*gl_Position.w/pelData['+next+'].xy;':'')+
      (vert?'gl_Position.z=.5*(gl_Position.z+gl_Position.w);':'')+'}\n'
  }
  return {v:stage(v,true),f:stage(f,false),uniforms,samples,attrs,slots,points}
}
export {frontend}
