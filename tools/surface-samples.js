// Imported by a local development tab only. A 2× MSAA render is integrated
// over the same pixel footprint in linear HDR, before any post-processing.
import * as T from 'three'
import {basis} from '../src/atmosphere.js'
import {footprint} from '../src/footprint.js'
const collect=`
uniform int selector;
uniform sampler2D teacher;
uniform vec2 stride;
void main(){
  vec2 pix=floor(vUv*screen+stride);
  vec2 uv=(pix+.5)/screen;
  float z=rangeOf(texture2D(zbuf,uv).r);
  vec4 now=texture2D(sceneTex,uv);
  if(now.a<-.025||z>3000.||z<.17||any(lessThan(pix,vec2(2.)))||any(greaterThan(pix,screen-3.))){
    gl_FragColor=vec4(0.);return;
  }
  Field v=neighbourhood(uv,now.rgb,z,now.a>1.01);
  if(selector==0)gl_FragColor=v.crossY;
  else if(selector==1)gl_FragColor=v.diagonalY;
  else if(selector==2)gl_FragColor=v.depth;
  else if(selector==3)gl_FragColor=v.space;
  else if(selector==4)gl_FragColor=v.time;
  else if(selector==5)gl_FragColor=vec4(luma(v.row),luma(v.col),luma(v.diagonal),luma(v.prior));
  else{
    ivec2 ip=ivec2(pix)*2;
    vec4 y=vec4(luma(texelFetch(teacher,ip,0).rgb),luma(texelFetch(teacher,ip+ivec2(1,0),0).rgb),
      luma(texelFetch(teacher,ip+ivec2(0,1),0).rgb),luma(texelFetch(teacher,ip+ivec2(1),0).rgb));
    float aim=dot(y,vec4(.25));
    gl_FragColor=vec4(luma(now.rgb),aim,length(y-aim)*.5,1.);
  }
}`
export function measure(lab,clip,width,frame){
  const {g,ride}=lab,{optics:o,ren}=g
  lab.fixed=true;g.cam.aspect=16/9;g.level=3;g.reduced=false
  o.resize(width/devicePixelRatio,width*9/16/devicePixelRatio,3)
  const {width:w,height:h}=o.main
  if(w!==width||!o.indirect.enabled)throw Error('Unexpected training resolution')
  const target=new T.WebGLRenderTarget(128,72,{type:T.HalfFloatType,depthBuffer:false})
  const teacher=o.main.clone()
  teacher.setSize(2*w,2*h)
  const material=data=>new T.ShaderMaterial({
    depthTest:false,depthWrite:false,vertexShader:o.contact.material.vertexShader,...data
  })
  const shift=new T.Vector2((frame*1.353)%2-1,(frame*1.611)%2-1)
  // Simulate an unfiltered previous frame so the target stays independent
  // of the weights in the current checkout. Runtime history is recurrent.
  const previous=new T.WebGLRenderTarget(w,h,{depthBuffer:false,type:T.HalfFloatType})
  const common={...o.U,sceneTex:{value:o.main.texture}}
  const record=new T.Mesh(o.contact.geometry,material({uniforms:common,
    fragmentShader:basis+`uniform sampler2D sceneTex;
    void main(){
      vec4 v=texture2D(sceneTex,vUv);
      float depth=rangeOf(texture2D(zbuf,vUv).r);
      gl_FragColor=vec4(v.rgb,v.a>1.01||v.a<-.025?-depth:depth);
    }`}))
  const uniforms={...common,selector:{value:0},stride:{value:shift},
    teacher:{value:teacher.texture},prevSurface:{value:previous.texture}}
  const mesh=new T.Mesh(o.contact.geometry,material({uniforms,fragmentShader:basis+footprint+collect}))
  try{
    lab.setupTake(ride,g,clip)
    g.render(ride,0)
    for(let i=0;i<3;i++){
      ride.step(1/60,{watts:clip.watts})
      g.render(ride,1/60,false);ride.events.length=0
      if(i===1){
        ren.setRenderTarget(previous);ren.render(record,o.camera);ren.setRenderTarget(null)
      }
    }
    ren.setRenderTarget(teacher);ren.render(o.world,g.cam);ren.setRenderTarget(null)
    const count=target.width*target.height
    const dst=new Uint16Array(count*28)
    const pixels=new Uint16Array(count*4)
    for(let i=0;i<7;i++){
      uniforms.selector.value=i
      ren.setRenderTarget(target);ren.render(mesh,o.camera)
      ren.readRenderTargetPixels(target,0,0,target.width,target.height,pixels)
      for(let j=0;j<count;j++){
        dst.set(pixels.subarray(j*4,j*4+4),28*j+4*i)
      }
    }
    if(lab.shaderError||ren.getContext().getError())throw Error('Field shader '+String(lab.shaderError).slice(0,560))
    let n=0
    for(let i=0;i<dst.length;i+=28)if(dst[i+27]){
      if(i!==n)dst.copyWithin(n,i,i+28)
      n+=28
    }
    const bytes=new Uint8Array(dst.buffer,0,n*2)
    return bytes.toBase64()
  }finally{
    ren.setRenderTarget(null)
    mesh.material.dispose();record.material.dispose()
    previous.dispose();target.dispose();teacher.dispose()
  }
}
