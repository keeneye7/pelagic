// SPDX-License-Identifier: MIT
import test from 'node:test'
import a from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import gl from '@webgpu/glslang'
import {translate} from 'naga-wasm'
import {DetailBudget} from '../src/gpu/detail.js'
import {frontend} from '../src/gpu/program.js'
import {translateProgram} from '../src/gpu/translate.js'
import {shaders,uniforms} from '../src/gpu/shaders.js'
import {bindGeometry,setVertices} from '../src/gpu/vertices.js'
import {selection,detailChoice,swapSurface,detailHint,detailLabels} from '../src/graphics.js'
import {indexPrograms,programKey,revision} from '../src/gpu/library.js'
import {errors} from '../tools/gpu/detail-review.mjs'
import {difference} from '../tools/gpu/compare.mjs'
import {fullCases,originalCases} from '../tools/gpu/cases.mjs'
const sample=(b,n,hz=60)=>Array.from({length:n},()=>b.sample(1/hz)).filter(Boolean).length

test('The web default excludes native Metal, insecure origins, fallback links and optional ThreeRT',()=>{
  const env={secure:true,api:{}}
  a.equal(selection(env),'webgpu')
  a.equal(selection({...env,pad:{}}),'native')
  for(const renderer of ['webgl','webgl2','threert'])a.equal(selection({...env,renderer}),'webgl2')
  a.equal(selection({secure:true}),'webgl2')
  a.equal(selection({...env,secure:false}),'webgl2')
  a.deepEqual([-1,0,1,2,3,'1',null,1.5,Infinity].map(detailChoice),[0,0,1,2,0,0,0,0,0])
})
test('Device replacement keeps accessible canvas identity without reusing its GPU context',()=>{
  const next={id:'ride',dataset:{}}
  const previous={cloneNode(deep){a.equal(deep,false);return next},replaceWith(x){this.new=x}}
  a.equal(swapSurface(previous),next)
  a.equal(previous.new,next)
  a.equal(next.dataset.renderer,'webgl2')
})
test('Sharp output uses the spare display budget only after a sustained run and backs off before dropping quality',()=>{
  const b=new DetailBudget()
  a.deepEqual(b.resize(960,540,2),[960,540])
  a.equal(sample(b,300),0)
  a.equal(sample(b,110),1)
  a.deepEqual(b.resize(960,540,2),[1200,675])
  a.equal(sample(b,30,35),1)
  a.deepEqual(b.resize(960,540,2),[960,540])
  a.equal(sample(b,960),0)
  a.equal(sample(b,480),1)
  a.equal(sample(b,25,28),1)
  a.ok(b.cooldown>28)
  a.equal(sample(b,1800),0)
  a.deepEqual(b.resize(844,389,1),[844,389])
  a.equal(b.high,false)
})
test('Fine rendering respects the optical level, pixel cap, texture limit and manual native setting',()=>{
  const hi=new DetailBudget({mode:'enhanced'})
  a.deepEqual(hi.resize(960,540,3),[1200,675])
  a.deepEqual(hi.resize(1920,1080,2),[2400,1350])
  a.deepEqual(hi.resize(3840,2160,3),[3840,2160])
  a.deepEqual(hi.resize(960,540,1),[960,540])
  const phone=new DetailBudget({mode:'enhanced',compact:true})
  a.deepEqual(phone.resize(1920,1080,2),[1920,1080])
  const small=new DetailBudget({mode:'enhanced',limit:1024})
  a.deepEqual(small.resize(901,527,2),[901,527])
  const fixed=new DetailBudget({mode:'native'})
  a.deepEqual(fixed.resize(960,540,3),[960,540])
  a.equal(sample(fixed,2000,120),0)
  for(const dt of [-1,0,Infinity,NaN,2])a.equal(hi.sample(dt),false)
})
const v=`#version 300 es
in vec3 p;
in mat4 transform;
uniform mat3 normal;
uniform vec2 offsets[2];
out vec3 n;
void main(){n=normal*p; gl_Position=transform*vec4(p+vec3(offsets[1],0.),1.); }`
const f=`#version 300 es
precision highp float;
in vec3 n;
out vec4 finalColor;
struct Light{vec3 color; float strength;};
uniform Light lights[2];
uniform sampler2D rgb;
void main(){finalColor=texture(rgb,n.xy)*vec4(lights[1].color*lights[0].strength,1.);}`
test('Stage linking preserves individual material, array, matrix and texture inputs',()=>{
  const p=frontend(v,f)
  a.deepEqual(p.attrs.map(x=>[x.name,x.location]),[['p',0],['transform',1]])
  a.deepEqual(p.uniforms.map(x=>x.name),['normal','offsets[0]','lights[0].color',
    'lights[0].strength','lights[1].color','lights[1].strength','rgb'])
  a.equal(p.samples[0].binding,1)
  a.match(p.v,/gl_Position.z=.5\*\(gl_Position.z\+gl_Position.w\)/)
  a.match(p.f,/sampler2D\(pic_rgb,samp_rgb\)/)
})
test('A draw takes a padded and immutable snapshot, including integer sampler units',()=>{
  const p=frontend(v,f)
  p.words=new Float32Array(p.slots*4)
  const u=p.uniforms
  for(const x of u)if(!x.binding)x.words=p.words
  shaders.uniformMatrix3fv(u[0],false,[1,2,3,4,5,6,7,8,9])
  shaders.uniform2fv(u[1],[76,1,2,3,4,78],1,4)
  shaders.uniform3f(u[2],.5,.5,1)
  shaders.uniform1f(u[3],.75)
  shaders.uniform1iv(u.at(-1),[7])
  a.equal(p.samples[0].unit,7)
  const ring={cursor:0,align:256,upload:new Float32Array(256)}
  a.equal(uniforms(ring,p),0)
  shaders.uniform1f(u[3],.5)
  a.equal(uniforms(ring,p),256)
  a.deepEqual(Array.from(ring.upload.subarray(0,20)),[1,2,3,0,4,5,6,0,7,8,9,0,1,2,0,0,3,4,0,0])
  a.equal(ring.upload[u[3].offset],.75)
  a.equal(ring.upload[64+u[3].offset],.5)
})
test('Browser lowering produces real WGSL for points, signed depth packing and unsigned relief',()=>{
  const vs=`#version 300 es
    in vec3 position; uniform highp usampler2D tiles;
    void main(){ gl_Position=vec4(position,1.); gl_PointSize=float(texelFetch(tiles,ivec2(0),0).r); }`
  const fs=`#version 300 es
    precision highp float;out vec4 col;
    void main(){float x; float y=modf(gl_PointCoord.x,x);col=vec4(y,x,0.,1.);}`
  const pair=translateProgram(vs,fs,gl(),translate)
  a.equal(pair.points,true)
  a.equal(pair.samples[0].type,0x8dd2)
  a.match(pair.v,/@vertex/)
  a.match(pair.v,/texture_2d<u32>/)
  a.match(pair.v,/@builtin\(vertex_index\)/)
  a.match(pair.f,/@fragment/)
  a.match(pair.f,/trunc\(/)
})
test('Baked WGSL directory is bounded, decompressible and shares sampler references',async()=>{
  const bytes=await readFile(new URL('../src/gpu/rides.bin',import.meta.url))
  const meta=JSON.parse(bytes.subarray(4,4+bytes.readUInt32LE(0)))
  a.equal(meta.revision,revision)
  const keys=Object.keys(meta.entries)
  a.ok(keys.length>=177)
  const get=indexPrograms(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
  for(const key of keys){
    const r=get(key)
    a.match(r.v,/@vertex/)
    a.match(r.f,/@fragment/)
    a.ok(r.slots>0&&r.samples.every(u=>r.uniforms.includes(u)))
  }
  a.equal(get(programKey(v,f)),null)
  a.notEqual(programKey(v,f),programKey(v,f+' '))
  a.equal(indexPrograms(new ArrayBuffer(1)),null)
  const stale=Buffer.from(bytes)
  const marker=stale.indexOf(revision)
  a.ok(marker>=4)
  stale[marker]^=1
  a.equal(indexPrograms(stale.buffer.slice(stale.byteOffset,stale.byteOffset+stale.length)),null)
  const truncated=indexPrograms(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length-1))
  a.equal(truncated(keys.at(-1)),null)
})
test('Direct pose view replaces a stale CPU binding without rebuilding the vertex layout',()=>{
  const source=new Float32Array(3),gpu={},newGpu={}
  let live=false
  const c={poses:{vertex:x=>live&&x===source?{buffer:newGpu,offset:32,size:12}:null},
    device:{limits:{maxVertexBuffers:8}},vao:{slots:[
      {enabled:true,buffer:{source,gpu},type:5126,size:3,stride:0,offset:0}
    ]}}
  const p={attrs:[{location:0,kind:'vec3'}]}
  const calls=[],pass={setVertexBuffer(...args){calls.push(args)}}
  const plan=bindGeometry(c,p)
  setVertices(c,pass,plan)
  live=true
  a.equal(bindGeometry(c,p),plan)
  setVertices(c,pass,plan)
  a.equal(calls[0][1],gpu)
  a.equal(calls[1][1],newGpu)
  a.deepEqual(calls[1].slice(2),[32,12])
})
test('Portable layouts leave pose streams independent on an eight-slot adapter',()=>{
  const slots=Array.from({length:11},(_,i)=>{
    const source=new Float32Array(9)
    if(i===0||i===5)source.pelagicPose={}
    return {enabled:true,buffer:{source,usage:35044},type:5126,size:3,stride:0,offset:0}
  })
  const plan=bindGeometry({STATIC_DRAW:35044,device:{limits:{maxVertexBuffers:8}},vao:{slots}},
    {attrs:slots.map((_,location)=>({location,kind:'vec3'}))})
  a.equal(plan.layouts.length,8)
  a.equal(plan.streams.filter(x=>x.raw&&x.first.buffer.source.pelagicPose).length,2)
  a.equal(plan.layouts.flatMap(x=>x.attributes).length,11)
})
test('Comparison uses per-channel 8-bit differences and a separate 2 by 2 reference',()=>{
  const ref=Uint8Array.of(0,0,0,255,4,8,12,255,0,0,0,255,4,8,12,255)
  const base=Uint8Array.of(0,0,0,255),best=Uint8Array.of(2,4,6,255)
  a.equal(errors(base,best,ref,1,1).all.reductionPct,100)
  a.equal(difference(base,best,1,1).mae,4)
  a.equal(fullCases.length,21)
  a.equal(originalCases.length,16)
  a.equal(new Set(originalCases.map(x=>x.route)).size,16)
  a.ok(originalCases.every(x=>!x.route.startsWith('kr-')))
  a.equal(fullCases.filter(x=>x.id.startsWith('seongsu-')).length,9)
})

test('Detail settings describe the active size and the reason for using native pixels',()=>{
  const b=new DetailBudget({mode:'enhanced'})
  a.equal(detailLabels(true)[2],'정밀')
  a.equal(detailLabels(false)[2],'Fine')
  b.resize(943,537,2)
  a.equal(detailHint(b,true),'1179 × 671 → 943 × 537')
  b.resize(3840,2160,3)
  a.match(detailHint(b,true),/창을 줄여/)
  b.resize(943,537,1)
  a.match(detailHint(b,false),/High/)
  b.mode='native'
  b.resize(943,537,3)
  a.match(detailHint(b,false),/Native resolution/)
  b.mode='auto'
  b.resize(943,537,3)
  a.match(detailHint(b,true),/프레임/)
})
