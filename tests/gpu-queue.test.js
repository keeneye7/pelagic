// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import {strict as a} from 'node:assert'
import {commands} from '../src/gpu/draw.js'
import {vertices,setVertices} from '../src/gpu/vertices.js'
import {textures} from '../src/gpu/textures.js'
import {supportsHDR} from '../src/graphics.js'

// Model the queue ordering that matters here: all queue writes are
// visible when the command buffer is submitted, never when it is built.
function model(){
  const log=[]
  const encoder=()=>({read:[],finish(){return this.read}})
  const v={source:Float32Array.of(1),gpu:{value:1},version:1}
  const t={gpu:{value:2},bpp:4,sample:{shadow:false},params:{}}
  const ctx={...commands,...vertices,...textures,vertex:v,encoder:encoder(),cursor:0,units:[{3553:t}],
    unpack:{},active:0,epoch:1,stats:{submissions:0},trash:[],align:256,device:{queue:{
      submit(lists){for(const list of lists)for(const read of list)log.push(read())},
      writeBuffer(gpu,_dst,source,start){gpu.value=new Float32Array(source,start,1)[0]},
      writeTexture({texture},src){texture.value=src[0]},
      copyExternalImageToTexture({source},{texture}){texture.value=source.value}
    }}}
  const shape={streams:[{raw:true,first:{buffer:v}}]}
  return {ctx,log,v,t,draw(){
    ctx.encoder??=encoder()
    const pass={setVertexBuffer(_,gpu){
      ctx.sampled({dimension:'2d',unit:0,shadow:false})
      ctx.encoder.read.push(()=>[gpu.value,t.gpu.value])
    }}
    setVertices(ctx,pass,shape)
  }}
}
test('Two cameras in one turn preserve earlier uploads and defer destruction until submit',()=>{
  const {ctx,log,draw}=model()
  let pending=true
  draw()
  ctx.retire({destroy(){pending=false}})
  a.ok(pending)
  ctx.bufferSubData(34962,0,Float32Array.of(3))
  a.ok(!pending)
  ctx.texSubImage2D(3553,0,0,0,1,1,6408,5121,Uint8Array.of(4,0,0,255))
  draw()
  draw()
  ctx.flush()
  a.deepEqual(log,[[1,2],[3,4],[3,4]])
  a.equal(ctx.stats.submissions,2)
})
test('Camera and data texture writes issue a barrier only if an earlier camera used the same image',()=>{
  const {ctx,log,draw}=model()
  draw()
  ctx.beforeWrite({epoch:0})
  a.equal(ctx.stats.submissions,0)
  ctx.texSubImage2D(3553,0,0,0,1,1,6408,5121,Uint8Array.of(17,0,0,255))
  draw()
  ctx.texSubImage2D(3553,0,0,0,6408,5121,{value:33,width:1,height:1})
  draw()
  ctx.flush()
  a.deepEqual(log,[[1,2],[1,17],[1,33]])
  a.equal(ctx.stats.submissions,3)
})
test('Device loss drops retired buffers even with an incomplete command buffer',()=>{
  const {ctx}=model()
  ctx.lost=true
  let done=0
  ctx.retire({destroy(){done++}})
  a.equal(done,1)
  a.equal(ctx.trash.length,0)
})
test('HDR targets depend on the replacement context, including a half-only fallback',()=>{
  for(const [feature,valid] of [['EXT_color_buffer_half_float',true],['EXT_color_buffer_float',true],
    ['OES_texture_half_float_linear',false],['',false]]){
    a.equal(supportsHDR({extensions:new Set([feature])}),valid)
  }
})
