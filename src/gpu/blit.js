// SPDX-License-Identifier: MIT
// Internal render targets share the WebGL material convention (row 0 at
// the bottom). Only the presentation pass reverses the displayed rows.
const triangle=`
struct Screen {
  @builtin(position) p: vec4f,
  @location(0) uv: vec2f,
}
@vertex fn vertex(@builtin(vertex_index) i: u32) -> Screen {
  let corners = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Screen(vec4f(corners * 2.0 - 1.0, 0., 1.), vec2f(corners.x, 1.-corners.y));
}
`
function pipe(c,key,fs,targets,extra={}){
  let p=c.utilities.get(key)
  if(!p){
    const module=c.device.createShaderModule({label:key,code:triangle+fs})
    p=c.device.createRenderPipeline({label:key,layout:'auto',
      vertex:{module,entryPoint:'vertex'},fragment:{module,entryPoint:'fragment',targets},...extra})
    c.utilities.set(key,p)
  }
  return p
}
function run(c,p,data,attachments,clip){
  const pass=c.encoder.beginRenderPass(attachments)
  pass.setPipeline(p)
  pass.setBindGroup(0,c.device.createBindGroup({layout:p.getBindGroupLayout(0),
    entries:data.map((resource,binding)=>({binding,resource}))}))
  if(clip)pass.setScissorRect(...clip)
  pass.draw(3)
  pass.end()
}
const attachment=(view,loadOp='clear')=>({view,loadOp,storeOp:'store',clearValue:[0,0,0,0]})
const src=`@group(0) @binding(0) var pixels:texture_2d<f32>;
@group(0) @binding(1) var bilinear:sampler;
`
export function mipmaps(c,t){
  if(t.levels<=1)return
  if(t.volume)throw Error('Volume mipmaps need a volume filter')
  c.command()
  c.endPass()
  const p=pipe(c,'mip '+t.format,src+`
    @fragment fn fragment(s:Screen) -> @location(0) vec4f {
      return textureSampleLevel(pixels,bilinear,s.uv,0.);
    }`,[{format:t.format}])
  for(let face=0;face<t.layers;face++){
    let input=t.face(0,face)
    for(let level=1;level<t.levels;level++){
      const out=t.face(level,face)
      run(c,p,[input,c.linear],{label:'mip',colorAttachments:[attachment(out)]})
      input=out
    }
  }
}
// Fractional area reconstruction for the 5:4 path. Shape the edge term
// with neighbours outside the footprint, clamp back to its local gamut.
// The enhanced input is rounded to the nearest 5/4 size. Recover the
// presentation dimensions exactly (rounding error at most 0.4 px) and
// use integer boundaries so large canvases never lose a partial sample.
const enhanced=`
fn readAt(xy:vec2i)->vec3f{
  let limit=vec2i(textureDimensions(pixels))-1;
  return textureLoad(pixels,clamp(xy,vec2i(0),limit),0).rgb;
}
@fragment fn fragment(s:Screen)->@location(0) vec4f{
  let inputSize=vec2i(textureDimensions(pixels));
  let output=(inputSize*4+2)/5;
  let ip=vec2i(i32(s.p.x),output.y-1-i32(s.p.y));
  let lo=ip*inputSize;
  let xy=lo/output;
  let remainder=lo-xy*output+inputSize-output;
  let w=vec2f(remainder)/vec2f(inputSize);
  let extra=max(remainder-output,vec2i(0));
  let ex=vec2i(1,0);
  let ey=vec2i(0,1);
  let a=readAt(xy);
  let b=readAt(xy+ex);
  let c=readAt(xy+ey);
  let d=readAt(xy+ex+ey);
  var v=mix(mix(a,b,w.x),mix(c,d,w.x),w.y);
  var low=min(min(a,b),min(c,d));
  var high=max(max(a,b),max(c,d));
  // On a fractional layout a footprint occasionally straddles a third
  // row or column. Redistribute its share, including the diagonal once.
  if(any(extra>vec2i(0))){
    let z=vec2f(extra)/vec2f(inputSize);
    let e=readAt(xy+ex*2);
    let f=readAt(xy+ex*2+ey);
    let g=readAt(xy+ey*2);
    let h=readAt(xy+ex+ey*2);
    if(extra.x>0){
      v+=z.x*mix(e-b,f-d,w.y);
      low=min(low,min(e,f));
      high=max(high,max(e,f));
    }
    if(extra.y>0){
      v+=z.y*mix(g-c,h-d,w.x);
      low=min(low,min(g,h));
      high=max(high,max(g,h));
    }
    if(all(extra>vec2i(0))){
      let i=readAt(xy+ex*2+ey*2);
      v+=z.x*z.y*(i-h-f+d);
      low=min(low,i);
      high=max(high,i);
    }
  }
  let l=mix(readAt(xy-ex),readAt(xy-ex+ey),w.y);
  let r=mix(readAt(xy+ex*2),readAt(xy+ex*2+ey),w.y);
  let u=mix(readAt(xy-ey),readAt(xy+ex-ey),w.x);
  let t=mix(readAt(xy+ey*2),readAt(xy+ex+ey*2),w.x);
  let surround=.5*(mix(l,r,(1.+w.x)/3.)+mix(u,t,(1.+w.y)/3.));
  let k=clamp((v-surround)*.287,vec3f(-.091),vec3f(.091));
  return vec4f(clamp(v+k,low,high),1.);
}
`
export function display(c){
  const inView=c.screen.color.view
  const out=c.surface.getCurrentTexture().createView()
  const high=c.screen.color.t.w>c.canvas.width
  const p=pipe(c,'display '+c.format+' '+high,src+(high?enhanced:`
    @fragment fn fragment(s:Screen) -> @location(0) vec4f {
      let uv=vec2f(s.uv.x,1.-s.uv.y);
      return vec4f(textureSampleLevel(pixels,bilinear,uv,0.).rgb,1.);
    }`),[{format:c.format}])
  run(c,p,high?[inView]:[inView,c.linear],{label:'present',colorAttachments:[attachment(out)]})
  c.stats.presented++
}
export function resolveColor(c,from,to){
  if(from.t.count===1)throw Error('Expected a multisample source')
  // A load/store pass resolves the current colour without drawing another
  // scene, including the shadow/sky paths that may have ended the pass.
  c.encoder.beginRenderPass({label:'resolve colour',colorAttachments:[
    {...attachment(from.view,'load'),resolveTarget:to.view}
  ]}).end()
}
// Some optics read depth as sampler2D. Keep PCF maps native, and lazily
// provide the full precision red channel only for a requested float read.
// Depth is resolved with the first coverage sample (no silhouette average).
export function resolveDepth(c,from,target,writeDepth){
  const ms=from.t.count>1
  const t=target.t
  const color=t.renderbuffer?null:c.depthColor(t)
  const depth=writeDepth?t.format:''
  const p=pipe(c,'resolve z '+ms+' '+depth+' '+!!color,`
    @group(0) @binding(0) var z:texture_depth_${ms?'multisampled_':''}2d;
    struct D {
      ${depth?'@builtin(frag_depth) z:f32,':''}
      ${color?'@location(0) r:f32,':''}
    }
    @fragment fn fragment(s:Screen) -> D {
      let value=textureLoad(z,vec2i(s.p.xy),0);
      return D(${depth?'value,':''}${color?'value':''});
    }`,color?[{format:color.format}]:[],depth?{
    depthStencil:{format:depth,depthWriteEnabled:true,depthCompare:'always'}
  }:{})
  const attachments={label:'resolve depth',colorAttachments:color?[attachment(color.view)]:[]}
  if(depth)attachments.depthStencilAttachment={view:target.view,
    depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'store'}
  run(c,p,[from.view],attachments)
  t.dirty=false
}

export function clearRect(c,target,box,color,z){
  const format=target.color.t.format
  const depth=target.depth?.t.format
  const count=target.color.t.count
  const p=pipe(c,'clear '+[format,depth,count,color,z].join('/'),`
    @group(0) @binding(0) var<uniform> value:array<vec4f,2>;
    struct O { @location(0) color:vec4f, @builtin(frag_depth) z:f32 }
    @fragment fn fragment(s:Screen) -> O {return O(value[0],value[1].x);}`,
    [{format,writeMask:color?15:0}],{
      ...(depth?{depthStencil:{format:depth,depthCompare:'always',depthWriteEnabled:z}}:{}),
      multisample:{count}
    })
  const offset=c.cursor
  c.cursor+=c.align
  c.upload.set(c.background,offset/4)
  c.upload[offset/4+4]=c.depthClear
  run(c,p,[{buffer:c.ring,offset,size:32}],{
    label:'clear rectangle',colorAttachments:[attachment(target.color.view,'load')],
    ...(depth?{depthStencilAttachment:{view:target.depth.view,depthLoadOp:'load',depthStoreOp:'store'}}:{})
  },box)
}
