// SPDX-License-Identifier: MIT
// 성수대교 · Pelagic 원본의 3D 화면과 WebGPU 변형 실험. 게임이나 배포 서버에 설치하지 않는 독립 검증 도구.
// Pelagic-Korea 디렉터리에서 node tools/gpu/study/seongsu-webgpu-lab.mjs 실행.
// 기존 three 모듈·게임 자산 필요. Chrome에서 표시되는 루프백 주소만 열기. 종료는 Ctrl+C.
// 기준 198f719. 테스트 동안 계정, 트레이너, 외부 네트워크, localStorage에 접근하지 않음.
// 유나 자세·머리카락·의상 변형을 WGSL에서 계산하고 기존 WebGL 2 렌더러가 그린다.
// 시간은 사전 계산된 동일 포즈부터 1픽셀 동기화까지. 화면 표시 속도, 실제 라이딩과 발열은 별도 검증 필요.
import {createServer} from 'node:http'
import {readFile,stat,realpath} from 'node:fs/promises'
import {extname,resolve} from 'node:path'
import {createReadStream} from 'node:fs'
const allowed=['src/','public/','node_modules/three/']
const home=process.cwd()
const front=`<!doctype html><html lang="ko"><meta charset="utf-8"><title>Pelagic · 성수대교 렌더링 비교</title><link rel="icon" href="data:,"><style>body{margin:0;background:#11181f;color:#e7eedf;font:14px system-ui}main{padding:24px}h1{font-size:21px}#status{color:#7ecfcb}canvas{display:block}#c{width:960px;height:540px;max-width:100%;object-fit:contain}</style><script type=importmap>{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/","three/webgpu":"/node_modules/three/build/three.webgpu.js","three/tsl":"/node_modules/three/build/three.tsl.js"}}</script><main><h1>Pelagic &nbsp;·&nbsp; 성수대교　 렌더링 연구</h1><p id=status>독립 비교 세션</p><canvas width=960 height=540 id=c></canvas><style>body{background:#10171d;color:#f4f6f2;font:15px/1.55 system-ui}#c{position:fixed;left:-1600px;top:0}button,select{font:inherit;color:inherit;background:#20373b;padding:8px 12px;border:1px solid #638484;border-radius:9px}h1{letter-spacing:-.6px}#details{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:12px;margin-top:20px}figure{margin:0;overflow:auto}figcaption{color:#e2ebd7;margin:6px 0}figure canvas{width:100%;cursor:zoom-in}#details.large{display:block}#details.large canvas{width:960px;cursor:zoom-out}pre{font:13px/1.6 monospace;overflow:auto}small{display:block;margin-top:12px;color:#a6c6c1}</style>
<p>유나 · 36 km/h · 180 W · 84 rpm · 고정 조명 · 화면 출력 960×540</p>
<select aria-label="시점" id="compare" disabled><option value="7576,1,1.25">진입 · 측면</option><option value="7614.6,1,5.11">교량 아래 · 측면</option><option value="7654,1,9.05">통과 · 측면</option><option value="7576,0,1.25">진입 · 추적</option><option value="7614.6,0,5.11">교량 아래 · 추적</option><option value="7654,0,9.05">통과 · 추적</option><option value="7576,3,1.25">진입 · 정면</option><option value="7614.6,3,5.11">교량 아래 · 정면</option><option value="7654,3,9.05">통과 · 정면</option></select> <button id="run" disabled>네 가지 조건 비교 실행</button>
<small>A와 B는 960×540, C와 D는 1200×675에서 렌더링 후 960×540으로 축소합니다. A와 D는 JS, B와 C는 WebGPU로 의상과 모발을 계산합니다. 네 조건 모두 장면은 WebGL 2로 그립니다.</small>
<div id="details"></div><small>수치는 처리 시간(ms)의 중앙값과 95백분위입니다. 화면 오차 배열은 전체, 유나 순입니다. 각 행은 지표 이름, 원본, 후보, 감소율(%), 감소한 수, 최소·최대 감소율입니다. contrast는 1에 가까울수록 기준과 유사합니다.</small>
<pre id="report"></pre><script type="module" src="/study.js"></script></main></html>`
async function runInBrowser(){
const POSE_WGSL=`@group(0) @binding(0) var<storage,read> s:array<f32>;
@group(0) @binding(1) var<storage,read> d:array<f32>;
@group(0) @binding(2) var<storage,read_write> result:array<f32>;
@group(0) @binding(3) var<storage,read_write> moves:array<vec4f>;
fn s3(k:u32)->vec3f{return vec3f(s[k],s[k+1],s[k+2]);}
fn d3(k:u32)->vec3f{return vec3f(d[k],d[k+1],d[k+2]);}
fn save(k:u32,v:vec3f){result[k]=v.x;result[k+1]=v.y;result[k+2]=v.z;}
fn turn(p:vec3f,v:vec3f,r:f32)->vec3f{let c=cross(v,p);return p+c+cross(v,c)*r;}
@compute @workgroup_size(64)
fn knots(@builtin(global_invocation_id) g:vec3u){
 let k=g.x;if(k>=N_RING){return;}
 let m=s3(S_mapping+3*k);
 var v=vec3f(0.0);
 if(m.x<0.){v=d3(D_root)*m.z;}
 else {
  let a=u32(m.x)*3;let b=u32(m.y)*3;
  let lo=d3(D_knots+a)-s3(S_rest+a);let hi=d3(D_knots+b)-s3(S_rest+b);
  v=lo+(hi-lo)*m.z;
 }
 moves[k]=vec4f(v,0.);
}
@compute @workgroup_size(64)
fn strands(@builtin(global_invocation_id) g:vec3u){
 let k=g.x;if(k>=N_RING){return;}
 let first=u32(s[S_sections+2*k])*3;let end=first+3*u32(s[S_sections+2*k+1]);
 let m=s3(S_mapping+3*k);let v=moves[k].xyz;
 if(m.x<0.){
   for(var p=first;p<=end;p+=3){
    save(O_hair+p,s3(S_bind+p)+v);save(O_axis+p,s3(S_axis+p));save(O_normal+p,s3(S_restNormal+p));
   }
   return;
 }
 let prev=k-1;let next=select(k+1,k,m.x==m.y);
 let len=max(1e-4,length(s3(S_centres+3*next)-s3(S_centres+3*prev)));
 let u=s3(S_axis+first);let q=u+(moves[next].xyz-moves[prev].xyz)/len;
 let axis=q/max(1e-6,length(q));let w=cross(u,axis);let r=1./max(1e-6,1.+dot(u,axis));
 let centre=s3(S_centres+3*k);
 for(var j=first;j<=end;j+=3){
   save(O_hair+j,centre+v+turn(s3(S_bind+j)-centre,w,r));
   save(O_normal+j,turn(s3(S_restNormal+j),w,r));save(O_axis+j,axis);
 }
}

fn grid(p:u32,a:u32,b:u32,n:u32,u:f32,v:f32)->f32{
 return ((1.-u)*d[p+a]+u*d[p+b])*(1.-v)+((1.-u)*d[p+a+n]+u*d[p+b+n])*v;
}
@compute @workgroup_size(64)
fn clothes(@builtin(global_invocation_id) g:vec3u){
 let j=g.x;if(j>=N_PATCH){return;}
 let i=u32(s[S_ids+j]);let p=i*3;let w=S_modes+13*j;let map=S_maps+4*j;let side=u32(s[map]);
 var bulge=0.;var slide=0.;var tone=0.;
 for(var l=0u;l<7u;l++){
  let q=s[w+l];
  if(q!=0.){
   let a=u32(s[S_samples+j*7+l]);let f=s[S_mixes+j*7+l];
   let t=D_radial+a;let x=D_glide+a;
   bulge+=q*(d[D_skin+side+l]+(d[t]+(d[t+1]-d[t])*f));
   slide+=q*(d[x]+(d[x+1]-d[x])*f);
   tone+=q*d[D_tension+side+l];
  }
 }
 let seat=s[w+8]*(1.-d[D_motion]);let base=(bulge+s[w+7]*d[D_motion+1])*(1.-.75*seat)-.0024*seat;
 var shift=vec3f(0.);
 if(s[w+9]>0.){
  let panel=S_panel+u32(s[map+1])*3;let ofs=u32(s[panel]);let cols=u32(s[panel+1]);let count=u32(s[panel+2]);
  let a=u32(s[map+2]);let b=u32(s[map+3]);let u=s[S_uv+2*j];let v=s[S_uv+2*j+1];
  shift=s[w+9]*vec3f(grid(ofs,a,b,cols,u,v),grid(ofs+count,a,b,cols,u,v),grid(ofs+2*count,a,b,cols,u,v));
 }
 let rad=clamp(base+shift.x,-.0048,.0105);let along=clamp(slide+shift.y,-.006,.006);
 let dis=s3(w+10)*along;let norm=s3(S_bodyNormal+p);
 save(O_body+p,s3(S_restBody+p)+norm*(rad-dot(dis,norm))+dis);
 let z=O_live+4*i;result[z]=rad;result[z+1]=shift.z;result[z+2]=shift.y;result[z+3]=min(1.,tone);
}`
// JS와 WGSL에서 기존 매핑·시뮬레이션을 공유한다. output은 연구용 중간 버퍼다.
// 제품에서는 readback 대신 GPUBufferUsage.VERTEX / STORAGE로 직접 소비할 것.
async function bootPelagic(){
 const [{Engine},{loadIndex,StageStore},{KoreaRide},{KoreaWorld}]=await Promise.all(
  ['/src/engine.js','/src/korea/course.js','/src/korea/journey.js','/src/korea/world.js'].map(x=>import(x)))
 const cv=document.querySelector('#c')
 cv.style.width='960px';cv.style.height='540px';cv.style.maxWidth='none'
 const gl=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 if(!gl||!navigator.gpu)throw Error('WebGL 2와 WebGPU가 모두 필요합니다')
 const g=new Engine()
 g.pixelScale=1/devicePixelRatio
 const [bundle]=await Promise.all([loadIndex().then(index=>new StageStore(index).load('kr-river-01')),g.load(cv,gl)])
 g.korea=new KoreaWorld(g)
 g.korea.prepare(bundle)
 const ride=new KoreaRide(bundle.route,{start:7576,config:{pilot:{id:-1,role:'road'},seed:7,density:0,view:1,film:true,cast:null}})
 const a=window.ab={g,ride,gl,cv,bundle}
 ride.seek(7576);ride.focus=null;g.clock=ride.time=1.25;ride.ticks=150;ride.speed=10;ride.watts=180;ride.rpm=84;ride.crank=1.02;ride.wheel=12.5/.352;ride.skyMode=0;g.reduced=true;g.level=2;g.resize()
 g.render(ride,0,false);g.render(ride,0,false)
 return [a.ride.mode,g.hero.profile.hair,g.hero.profile.outfit,cv.width,cv.height,g.hero.moveHair.strands.q.length,gl.getError()]
}
async function setupYuna(){
 const config=await (async function initPose(){
 const a=ab, gl=ab.gl, r=ab.g.hero,h=r.moveHair.strands,b=r.suit, patch=b.surface.binding, panels=b.surface.panels,d=r.dynamics;
 const g=b.mesh.geometry.attributes, attrs=[h.position,h.tangent,h.normal,g.position,g.living];
 b.surface.unpose();const base=g.position.array.slice();b.surface.apply(d)
 const names=['hair','axis','normal','body','live'], out={},slots={},dyn={},ss=[],dd=[];
 let ns=0,nd=0,no=0;
 function addS(key,x){slots[key]=ns;ns+=x.length;ss.push(x)}
 function addD(key,x){dyn[key]=nd;dd.push(x);nd+=x.length}
 let head=new Float32Array(3)
 addD('root',h.anchor);addD('knots',h.q);addD('motion',head);for(let k of ['skin','glide','radial','tension'])addD(k,d[k])
 const cloth=[]
 for(let i=0;i<panels.length;i++){
   const p=panels[i];cloth.push(nd,p.columns,p.count)
   for(let k of ['lift','slip','strain'])addD(k+i,p[k])
 }
 for(let k of ['bind','axis','restNormal','centres','mapping','sections','rest'])addS(k,h[k])
 addS('restBody',base);addS('bodyNormal',g.normal.array);addS('panel',cloth)
 for(let k of ['ids','maps','modes','uv','samples','mixes'])addS(k,patch[k])
 for(let i=0;i<attrs.length;i++){out[names[i]]=no;no+=attrs[i].array.length}
 let st=new Float32Array(ns),motion=new Float32Array(nd),virt=new Float32Array(no)
 let i=0;for(let arr of ss){st.set(arr,i);i+=arr.length}
 virt.set(base,out.body)
 function pack(){head[0]=d.rise;head[1]=d.breath;let p=0;for(let arr of dd){motion.set(arr,p);p+=arr.length}return motion}
 function cpu(){b.surface.invalidate();b.surface.apply(d);h.render({x:h.anchor[0],y:h.anchor[1],z:h.anchor[2]})}
 const shaderConsts=[['S',slots],['D',dyn],['O',out]].map(([prefix,t])=>Object.keys(t).filter(k=>!k.match(/\d+$/)).map(k=>'const '+prefix+'_'+k+':u32='+t[k]+'u;').join('\n')).join('\n')
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
 const gpu=await adapter.requestDevice({requiredFeatures:adapter.features.has('timestamp-query')?['timestamp-query']:[]})
 const U=GPUBufferUsage,bf=(size,usage)=>gpu.createBuffer({size,usage}),buf=(arr,usage)=>{let b=bf(arr.byteLength,usage|U.COPY_DST);gpu.queue.writeBuffer(b,0,arr);return b}
 const fixed=buf(st,U.STORAGE),dynamic=buf(pack(),U.STORAGE),output=buf(virt,U.STORAGE|U.COPY_SRC|U.VERTEX),offset=bf((h.mapping.length/3)*16,U.STORAGE)
 const staging=bf(virt.byteLength,U.MAP_READ|U.COPY_DST)
 const errors=[]
 gpu.addEventListener('uncapturederror',e=>{errors.push(e.error.message)})
 const layout=gpu.createBindGroupLayout({entries:[0,1,2,3].map(binding=>({binding,visibility:GPUShaderStage.COMPUTE,buffer:{type:binding<2?'read-only-storage':'storage'}}))})
 const group=gpu.createBindGroup({layout,entries:[fixed,dynamic,output,offset].map((buffer,binding)=>({binding,resource:{buffer}}))})
 const config={rings:h.mapping.length/3,patches:patch.ids.length,hair:h.position.count,body:g.position.count,motion:motion.byteLength,output:virt.byteLength,fixed:st.byteLength,timestamp:gpu.features.has('timestamp-query')}
 const WG=ab.wg={r,h,b,base,d,attrs,out,pack,config,patch,panels,cpu,gpu,slots,dyn,layout,group,output,offset,dynamic,staging,fixed,virt,errors,shaderConsts:shaderConsts+'\nconst N_RING:u32='+config.rings+'u; const N_PATCH:u32='+config.patches+'u;'}
 return config
})()
 const pose=await (async (src)=>{
 const w=ab.wg,{gpu,layout,group,dynamic,pack,output,staging,config,attrs,out}=w
 let module=gpu.createShaderModule({code:w.shaderConsts+'\n'+src})
 let info=await module.getCompilationInfo();if(info.messages.some(m=>m.type==='error'))return info.messages.map(m=>[m.lineNum,m.message])
 const pl=gpu.createPipelineLayout({bindGroupLayouts:[layout]})
 const pipes=await Promise.all(['knots','strands','clothes'].map(entryPoint=>gpu.createComputePipelineAsync({layout:pl,compute:{entryPoint,module}})))
 w.dispatch=(pass)=>{pass.setBindGroup(0,group);for(let i=0;i<3;i++){pass.setPipeline(pipes[i]);pass.dispatchWorkgroups(Math.ceil((i===2?config.patches:config.rings)/64))}}
 w.submit=(read=false,td=null,src=pack())=>{
   const encoder=gpu.createCommandEncoder()
   gpu.queue.writeBuffer(dynamic,0,src)
   let pass=encoder.beginComputePass(td||{});w.dispatch(pass);pass.end()
   if(read)encoder.copyBufferToBuffer(output,0,staging,0,config.output)
   gpu.queue.submit([encoder.finish()])
 }
 w.read=async()=>{w.submit(true);await staging.mapAsync(GPUMapMode.READ);w.virt.set(new Float32Array(staging.getMappedRange()));staging.unmap();return w.virt}
 w.chunks=()=>Object.values(out).map((k,i)=>w.virt.subarray(k,k+attrs[i].array.length))
 w.diff=()=>w.chunks().map((v,j)=>{let err=0,total=0,N=0,maxID=-1;const ref=attrs[j].array;for(let i=0;i<v.length;i++){
   let delta=Math.abs(v[i]-ref[i]);if(!Number.isFinite(delta))throw Error('nonfinite '+j+' '+i);if(delta>err){err=delta;maxID=i}total+=delta*delta;if(delta>1e-5)N++;
 }return {max:err,rms:Math.sqrt(total/v.length),N,maxID}})
 await w.read();return [w.diff(),w.errors,config]
})(POSE_WGSL)
 if(!ab.wg.read)throw Error(JSON.stringify(pose))
 const control=await (async function visual(){
 const a=ab,w=ab.wg,{g,ride,gl,cv}=a
 const pixels=()=>{const buf=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,buf);return buf}
 const shot=(v,width=cv.width,height=cv.height)=>{const c=document.createElement('canvas');c.width=width;c.height=height;const ctx=c.getContext('2d'),m=ctx.createImageData(width,height)
 for(let j=0;j<height;j++)m.data.set(v.subarray((height-1-j)*width*4,(height-j)*width*4),j*width*4)
 ctx.putImageData(m,0,0);return c}
 const measure=(x,y)=>{if(x.length!==y.length)throw Error('length');let n=0,changed=0,rms=0,mae=0,mx=0,four=0; for(let j=0;j<x.length;j+=4){let dt=0;for(let c=0;c<3;c++){let delta=Math.abs(x[j+c]-y[j+c]);mae+=delta;rms+=delta*delta;dt=Math.max(dt,delta)}
 if(dt>0)changed++;if(dt>=4)four++;mx=Math.max(mx,dt);n++}return {mae:mae/(n*3),rmse:Math.sqrt(rms/(n*3)),mx,changed,four}}
 a.frame={shot,pixels,measure}
 a.show=(s,view=1,t=1.25)=>{
   ride.seek(s);ride.changeCast({pilot:{id:-1,role:'road'},view,density:0,film:true,cast:null});ride.focus=null;
   g.clock=t;ride.time=t;ride.ticks=Math.round(t*120);ride.speed=10;ride.watts=180;ride.rpm=84;ride.crank=(1.02+(t-1.25)*2*Math.PI*84/60)%(Math.PI*2);ride.wheel=t*10/.352;ride.skyMode=0;g.reduced=true
   g.render(ride,0,false);g.render(ride,0,false)
   if(g.hero.moveHair.strands!==w.h)throw Error("changed hair")
 }
 w.paint=(query)=>{for(let i=0;i<w.attrs.length;i++){let attr=w.attrs[i];attr.array.set(query[i]);attr.needsUpdate=true}}
 a.compare=async(s,view,t=1.25)=>{
  a.show(s,view,t)
  const snapshot=w.attrs.map(x=>x.array.slice());const versions=w.attrs.map(x=>x.version),ser=w.d.serial
  await w.read()
  const errs=w.diff()
  const draw=()=>{g.render(ride,0,false);return pixels()}
  const a0=draw();w.paint(w.chunks());const b0=draw(),after=w.diff();w.paint(snapshot);const c0=draw();
  const out={s,view,t,gpuVsCpu:errs.map(x=>x.max),rewritten:Math.max(...after.map(x=>x.max)),slip:w.d.serial-ser,repeat:measure(a0,c0),image:measure(a0,b0),gl:gl.getError(),w:cv.width,h:cv.height}
  a.last={a0,b0,c0,view,s,t,out};return out
 }
 return await a.compare(7576,1)
})()
 const errors=await (async function setupBench(){
 const {wg:w,gl,g,ride}=ab,{gpu,output,dynamic,staging,attrs,h,b,d,panels}=w
 ab.show(7614.6,1,5.11)
 const a=ab.tests={};const refs=[h.anchor,h.q,null,d.skin,d.glide,d.radial,d.tension,...panels.flatMap(p=>[p.lift,p.slip,p.strain])]
 a.frames=[];a.ticks=[]
 for(let j=0;j<12;j++){
   const t=5.11+j/60;ride.time=g.clock=t;ride.crank=(1.02+(t-1.25)*2*Math.PI*84/60)%(2*Math.PI);ride.wheel=t*10/.352;ride.ticks=Math.round(t*120);
   ride.seek(7614.6+j/6);g.korea.rider(g,ride,false)
   if(w.h!==g.hero.moveHair.strands)throw Error('hair changed')
   a.frames.push(w.pack().slice());a.ticks.push(d.serial)
 }
 const P=Object.create(d);P.serial=-1
 const delta={x:0,y:0,z:0}
 a.setFrame=i=>{
  let p=0;let x=a.frames[i%a.frames.length];
  for(const dst of refs){
   if(!dst){P.rise=x[p];P.breath=x[p+1];p+=3}
   else{dst.set(x.subarray(p,p+dst.length));p+=dst.length}
  }
  delta.x=x[0];delta.y=x[1];delta.z=x[2];
  b.surface.invalidate();
 }
 a.cpu=()=>{b.surface.apply(P);h.render(delta)}
 a.check=async i=>{a.setFrame(i);a.cpu();w.submit(true,null,a.frames[i]);await staging.mapAsync(GPUMapMode.READ);w.virt.set(new Float32Array(staging.getMappedRange()));staging.unmap();return w.diff().map(x=>x.max)}
 a.sync=()=>{const z=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,z)}
 a.draw=()=>{g.optics.cut=true;g.optics.render(ride.speed,0,false,0,ride)}
 a.restore=()=>{a.setFrame(11);a.cpu();a.sync()}
 a.pack=(i)=>{let x=w.pack(),k=w.dyn.motion; x[k]=a.frames[i][k];x[k+1]=a.frames[i][k+1];return x}

 a.mixed=async(i)=>{
  w.submit(true,null,a.pack(i));await staging.mapAsync(GPUMapMode.READ)
  const result=new Float32Array(staging.getMappedRange())
  let p=0
  for(let x of attrs){x.array.set(result.subarray(p,p+x.array.length));x.needsUpdate=true;p+=x.array.length}
  staging.unmap()
 }
 return await (async function fair(){
  const a=ab.tests,w=ab.wg,{b,h,d}=w
  if(!a.unmodifiedSet)a.unmodifiedSet=a.setFrame
  const delta={x:0,y:0,z:0}
  a.setFrame=i=>{a.unmodifiedSet(i);let f=a.frames[i];delta.x=f[0];delta.y=f[1];delta.z=f[2];a.live=i}
  a.cpu=()=>{const serial=d.serial,rise=d.rise,breath=d.breath,fr=a.frames[a.live],k=w.dyn.motion
    try{d.serial=-1;d.rise=fr[k];d.breath=fr[k+1];b.surface.apply(d);h.render(delta)}
    finally{d.serial=serial;d.rise=rise;d.breath=breath}}
  let errors=[]
  for(let i=0;i<12;i++)errors.push(await a.check(i))
  return errors[0].map((_,i)=>Math.max(...errors.map(e=>e[i])))
})()
})()
 ab.refs=async function refs(s=7576,view=1,t=1.25,keep=false){
 const a=ab,{g,ride,gl,wg:w}=a
 const size=(x)=>{g.pixelScale=x/devicePixelRatio;g.resize()}
 const {pixels,measure}=a.frame
 const tick=()=>{g.render(ride,0,false);return pixels()}
 const mat=()=>[...g.cam.matrixWorld.elements,...g.cam.projectionMatrix.elements]
 size(1);a.show(s,view,t)
 const A=tick(),orig=mat(),kit=g.hero.kit;
 let minus
 const render=g.optics.render
 try{g.optics.render=function(...params){const vis=kit.visible;kit.visible=false;try{return render.call(this,...params)}finally{kit.visible=vis}};minus=tick()}
 finally{g.optics.render=render}
 const restored=tick();const mask=new Uint8Array(A.length/4);let n=0,x0=960,x1=0,y0=540,y1=0;
 for(let i=0;i<A.length;i+=4){
  const k=i>>2,dx=Math.abs(A[i]-minus[i])+Math.abs(A[i+1]-minus[i+1])+Math.abs(A[i+2]-minus[i+2])
  if(dx>=36){
    mask[k]=1;n++
    const x=k%960,y=Math.floor(k/960)
    x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)
  }
 }
 const saved=w.attrs.map(x=>x.array.slice())
 await w.read();const err=w.diff().map(x=>x.max)
 let B;
 try {w.paint(w.chunks());B=tick();if(w.diff().some(x=>x.max>0))throw Error('Buffer replaced during draw')}
 finally{w.paint(saved)}
 size(2);g.render(ride,0,false)
 const big=tick()
 const cameraDiff=mat().reduce((n,v,i)=>Math.max(n,Math.abs(v-orig[i])),0)
 if(big.length!==1920*1080*4)throw Error('not double '+big.length)
 const R=new Uint8ClampedArray(A.length)
 for(let y=0;y<540;y++)for(let x=0;x<960;x++){
  let i=(960*y+x)*4,j=(1920*y+x)*8
  for(let c=0;c<3;c++)R[i+c]=(big[j+c]+big[j+4+c]+big[j+7680+c]+big[j+7684+c])*.25
  R[i+3]=255
 }
 size(1);g.render(ride,0,false);const last=tick()
 const check={s,view,t,n,box:[x0,y0,x1,y1],err,ctrl:measure(A,restored),resizeCtrl:measure(A,last),projection:measure(A,B),cameraDiff,src:measure(A,R),gl:gl.getError()}
 a.ss={s,view,t,A,B,mask,R,check};if(keep)(a.frameset??=[]).push(a.ss)
 return check
}
 ab.score=function score(test,dst,ref,mask){
 const n={all:0,mask:0},raw=()=>({se:0,mae:0,ge:0,contrast:0,rcontrast:0,N:0,E:0,over:0,large:0})
 const total=[raw(),raw()],Y=(a,p)=>.2126*a[p]+.7152*a[p+1]+.0722*a[p+2]
 const sq=x=>x*x
 for(let y=1;y<539;y++)for(let x=1;x<959;x++){
   const i=y*960+x,j=i*4
   let se=0,ae=0,m=0
   for(let k=0;k<3;k++){let delta=Math.abs(dst[j+k]-ref[j+k]);ae+=delta;se+=delta*delta;m=Math.max(m,delta)}
   let d1=Y(dst,j+4)-Y(dst,j-4),d2=Y(dst,j+3840)-Y(dst,j-3840),e1=Y(ref,j+4)-Y(ref,j-4),e2=Y(ref,j+3840)-Y(ref,j-3840)
   let contrast=d1*d1+d2*d2,rcontrast=e1*e1+e2*e2,ge=sq(d1-e1)+sq(d2-e2)
   for(let v=0;v<=mask[i];v++){
     const a=total[v];a.N++;a.se+=se;a.mae+=ae;a.ge+=ge;a.over+=+(m>=4);a.large+=+(m>=16)
     if(rcontrast>=24*24){a.E++;a.contrast+=contrast;a.rcontrast+=rcontrast}
   }
 }
 return total.map(a=>({n:a.N,rmse:Math.sqrt(a.se/(a.N*3)),mae:a.mae/(a.N*3),grad:Math.sqrt(a.ge/(a.N*2)),contrast:Math.sqrt(a.contrast/a.rcontrast),e:a.E,over:a.over,large:a.large}))
}

 ab.benchGL=async function benchGL(view=1,s=7614.6,t=5.11,repeat=2){
 const a=ab.tests,w=ab.wg,{gl,g,ride}=ab
 const set=k=>{ab.resolve.resize(k>1);ab.show(s,view,t);a.sync()}
 const run=async(m,i)=>{
    const compute=m==='B'||m==='C'
    a.setFrame(i)
    const t0=performance.now()
    if(!compute)a.cpu()
    else await a.mixed(i)
    const p=performance.now()
    a.draw()

    a.sync()

    return [performance.now()-t0,p-t0]
 }
 const runs=[],blocks=[]
 try{
  for(let j=0;j<repeat;j++){
   let rows=Array.from({length:12},(_,i)=>({i,s,view,block:j}))
   for(let hi of (j%2?[1,0]:[0,1])){
    set(hi?1.25:1)
    const modes=hi?['C','D']:['A','B']
    for(let i=-4;i<12;i++)for(const k of (i%2===0?[0,1]:[1,0])){
      const m=modes[(k+j)%2],r=await run(m,(i+12)%12)
      if(i>=0)rows[i][m]=r
    }
    blocks.push([g.optics.main.width,g.optics.main.height,gl.getError()])
   }
   runs.push(...rows)
  }
 } finally {set(1);a.restore()}
 return {runs,gl:gl.getError(),blocks,errors:w.errors,visible:document.visibilityState}
}
 ab.refGL=async function refGL(s,view,t){
 const {g,gl,ride,wg:w,resolve,frame:{pixels,measure}}=ab
 const check=await ab.refs(s,view,t)
 const {A,R,mask}=ab.ss,mat=()=>[...g.cam.matrixWorld.elements,...g.cam.projectionMatrix.elements],M=mat()
 const saved=w.attrs.map(x=>x.array.slice());let C,D,delta
 try{
   resolve.resize(true)
   g.render(ride,0,false);g.render(ride,0,false)
   D=pixels()
   await w.read();w.paint(w.chunks())
   g.render(ride,0,false);g.render(ride,0,false)
   if(w.diff().some(x=>x.max>0))throw Error('data changed')
   delta=mat().reduce((n,v,i)=>Math.max(n,Math.abs(v-M[i])),0)
   C=ab.ss.C=pixels()
 }finally{
   w.paint(saved);resolve.resize(false);g.render(ride,0,false);g.render(ride,0,false)
 }
 return {s,view,orig:ab.score(0,A,R,mask),cand:ab.score(0,C,R,mask),ctrl:check.ctrl.changed,resize:Math.max(check.resizeCtrl.changed,measure(A,pixels()).changed),cam:Math.max(delta,check.cameraDiff),copy:measure(C,D),gl:gl.getError()}
}
 ab.motionGL=async function motion(s0,view,t0,count=6){
 const result=[],temporal=[]
 let old=null
 const delta=(p,q,w)=>{let n=[0,0],e=[0,0],l=[0,0]
   for(let i=0;i<p.A.length/4;i++){
    let err=0,y=i*4
    for(let k=0;k<3;k++){let j=y+k,d=p[w][j]-q[w][j]-(p.R[j]-q.R[j]);err+=d*d}
    n[0]++;e[0]+=err
    if(p.mask[i]&&q.mask[i]){n[1]++;e[1]+=err}
   }
   return n.map((v,i)=>Math.sqrt(e[i]/(v*3)))
 }
 for(let i=0;i<count;i++){
  const s=s0+i*10/60,t=t0+i/60;
  let r=await ab.refGL(s,view,t);result.push(r)
  let f=ab.ss
  if(old)temporal.push({s,view,orig:delta(f,old,'A'),cand:delta(f,old,'C')})
  old=f
 }
 return {result,temporal,errors:ab.wg.errors.slice(0,3)}
}
 const filter=await (async function createResolve(n=4){
 const T=await import('three')
 const {g}=ab,o=g.optics,r=g.ren,w=960,h=540,x=w*(n+1)/n,y=h*(n+1)/n
 if(!Number.isInteger(x)||!Number.isInteger(y))throw Error('scale')
 const high=new T.WebGLRenderTarget(x,y,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false,stencilBuffer:false})
 const mat=new T.ShaderMaterial({
  uniforms:{uHi:{value:high.texture}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform highp sampler2D uHi;
   vec3 readRGB(ivec2 i){return texelFetch(uHi,clamp(i,ivec2(0),textureSize(uHi,0)-1),0).rgb;}
   void main(){
     ivec2 ip=ivec2(gl_FragCoord.xy);
     ivec2 xy=ip+ip/${n};
     vec2 w=(1.+vec2(ip%${n}))/${n+1}.;
     ivec2 ex=ivec2(1,0),ey=ivec2(0,1);
     vec3 a=readRGB(xy),b=readRGB(xy+ex),c=readRGB(xy+ey),d=readRGB(xy+ex+ey);
     vec3 v=mix(mix(a,b,w.x),mix(c,d,w.x),w.y);
     vec3 l=mix(readRGB(xy-ex),readRGB(xy-ex+ey),w.y);
     vec3 right=mix(readRGB(xy+2*ex),readRGB(xy+2*ex+ey),w.y);
     vec3 up=mix(readRGB(xy-ey),readRGB(xy+ex-ey),w.x);
     vec3 low=mix(readRGB(xy+2*ey),readRGB(xy+ex+2*ey),w.x);
     vec3 s=.5*(mix(l,right,(1.+w.x)/3.)+mix(up,low,(1.+w.y)/3.));
     vec3 corr=clamp((v-s)*.287,-.091,.091);
     gl_FragColor=vec4(clamp(v+corr,min(min(a,b),min(c,d)),max(max(a,b),max(c,d))),1.);
   }`,depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending})
 const m=new T.Mesh(o.koreaFinish.geometry,mat);m.frustumCulled=false
 const orig=r.render
 const resize=hi=>{
   g.pixelScale=(hi?x/w:1)/devicePixelRatio;g.resize()
   if(hi&&o.main.width!==x)throw Error('분해능 제한')
   if(hi)r.setSize(w,h,false)
   r.render=hi?function(scene,cam,...args){
      if(scene!==o.koreaFinish)return orig.call(r,scene,cam,...args)
      r.setRenderTarget(high)
      try{orig.call(r,scene,cam,...args)}finally{r.setRenderTarget(null)}
      orig.call(r,m,cam)
   }:orig
 }
 ab.resolve={resize,n,x,y,dispose(){resize(false);mat.dispose();high.dispose()}}
 return [x,y]
})(4)
 return {config,control,errors,filter}
}
async function staticNine(){
 const result=[]
 for(const x of [[7576,0,1.25],[7576,1,1.25],[7576,3,1.25],[7614.6,0,5.11],[7614.6,1,5.11],[7614.6,3,5.11],[7654,0,9.05],[7654,1,9.05],[7654,3,9.05]])result.push(await ab.refGL(...x))
 return {result,errors:ab.wg.errors,gl:ab.gl.getError()}
}
const summary=timings=>{
  let all=timings.flatMap(t=>t.runs),sum={}
  for(let name of ['A','B','C','D']){
   let arr=all.map(x=>x[name][0]).sort((a,b)=>a-b),v=all.map(x=>x[name][1]).sort((a,b)=>a-b)
   let p=a=>(a[(a.length-1)>>1]+a[a.length>>1])/2
   sum[name]={medianMs:p(arr),p95Ms:arr[Math.ceil(arr.length*.95)-1],poseMedianMs:p(v),meanMs:arr.reduce((a,b)=>a+b,0)/arr.length}
  }
  const reduction=(a,b)=>100*(1-b/a)
  return {n:all.length,...sum,wallImprovementPct:reduction(sum.A.medianMs,sum.C.medianMs),sameResolutionPosePct:reduction(sum.A.poseMedianMs,sum.B.poseMedianMs),sameHighQualityTotalPct:reduction(sum.D.medianMs,sum.C.medianMs),wins:[['B','A'],['C','A'],['C','D']].map(([m,n])=>[m,n,all.filter(x=>x[m][0]<x[n][0]).length])}
}
const details=data=>{const avg=z=>z.reduce((s,x)=>s+x,0)/z.length
const round=x=>+x.toFixed(3),modes=['rmse','mae','grad','contrast','large','over']
const ar=data.result,o=data.temporal||[]
return {n:ar.length,control:[...new Set(ar.map(r=>[r.cam,r.resize,r.gl,r.ctrl,r.copy?.mx].join('/')))],errors:data.errors,spatial:[0,1].map(k=>modes.map(metric=>{let a=ar.map(r=>r.orig[k][metric]),b=ar.map(r=>r.cand[k][metric]),red=a.map((x,i)=>100*(1-b[i]/x));return [metric,round(avg(a)),round(avg(b)),round(100*(1-avg(b)/avg(a))),red.filter(x=>x>0).length,round(Math.min(...red)),round(Math.max(...red))]})),temporal:o.length?[0,1].map(k=>{let a=o.map(r=>r.orig[k]),b=o.map(r=>r.cand[k]);return [o.length,round(avg(a)),round(avg(b)),round(100*(1-avg(b)/avg(a))),b.filter((x,i)=>a[i]>x).length]}):[]}}
const sampleTimes=[[1,7614.6,5.11,2],[0,7576,1.25,2],[3,7654,9.05,2]]
const motionSamples=[[7602,0,3.85,6],[7630,1,6.65,6],[7590,3,2.65,6]]
const statusEl=document.querySelector('#status'),stage=document.querySelector('#details')
const report=document.querySelector('#report'),run=document.querySelector('#run'),compare=document.querySelector('#compare')
let lab=null
const print=x=>report.textContent=JSON.stringify(x,(_,v)=>typeof v==='number'?Number(v.toFixed(4)):v,2)
async function view(){
 const [s,v,t]=compare.value.split(',').map(Number)
 await ab.refGL(s,v,t)
 const result=ab.ss
 stage.replaceChildren()
 for(const [k,title] of [['A','A · 기존 화면'],['C','C · WebGPU 계산과 고화질'],['R','R · 1920×1080 기준 축소']]){
  const f=document.createElement('figure'),cap=document.createElement('figcaption')
  cap.textContent=title
  f.append(cap,ab.frame.shot(result[k]));stage.append(f)
 }
}
const runner=async fn=>{
 run.disabled=compare.disabled=true
 try{await fn();statusEl.textContent='완료 · 결과 화면을 눌러 원래 크기로 볼 수 있습니다.'}
 catch(e){statusEl.textContent='중단 · '+String(e);console.error(e);throw e}
 finally{run.disabled=compare.disabled=!lab}
}
stage.onclick=e=>{if(e.target.tagName==='CANVAS')stage.classList.toggle('large')}
compare.onchange=()=>runner(view)
run.onclick=()=>runner(async()=>{
 const time=[],holdout={result:[],temporal:[],errors:[]}
 statusEl.textContent='고정 화면 9개 비교 중'
 const frozen=await staticNine()
 for(const indices of [[0,1,2],[2,0,1],[1,2,0]]){
  for(const n of indices){
   statusEl.textContent='처리 시간 비교 중 · '+(time.length+1)+' / 9'
   time.push(await ab.benchGL(...sampleTimes[n]))
  }
 }
 for(const points of motionSamples){
   statusEl.textContent='추가 시점의 연속 화면 검증 중'
   const t=await ab.motionGL(...points)
   for(const k of Object.keys(holdout))holdout[k].push(...t[k])
 }
 window.seongsuResult={time,frozen,holdout,setup:lab}
 print({timing:summary(time),frozen:details(frozen),holdout:details(holdout),gl:ab.gl.getError(),webgpu:ab.wg.errors})
 await view()
})
await runner(async()=>{
 statusEl.textContent='한국 코스와 유나 불러오는 중'
 const boot=await bootPelagic()
 statusEl.textContent='WebGPU 계산과 원본 대조 중'
 lab=await setupYuna()
 if(lab.errors.some(x=>x>1e-5)||ab.wg.errors.length)throw Error('계산 검증 실패')
 print({boot,lab})
 await view()
})
}
const script='await ('+runInBrowser.toString()+')()'
const types={'.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.svg':'image/svg+xml','.wasm':'application/wasm'}
let server=createServer(async(req,res)=>{
 const origin='http://127.0.0.1:'+server.address().port
 res.setHeader('Cache-Control','no-store');res.setHeader('Cross-Origin-Opener-Policy','same-origin');res.setHeader('Cross-Origin-Embedder-Policy','require-corp');res.setHeader('Cross-Origin-Resource-Policy','same-origin')
 if(req.headers.host!==origin.slice(7)||!['GET','HEAD'].includes(req.method)||(req.headers.origin&&req.headers.origin!==origin)||req.headers['sec-fetch-site']==='cross-site'){res.writeHead(403);res.end();return}
 try{
 const u=new URL(req.url,origin)
 if(u.pathname==='/study.js'){res.writeHead(200,{'Content-Type':'text/javascript;charset=utf-8'});res.end(script);return}
 if(u.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(front);return}
 const key=decodeURIComponent(u.pathname.slice(1));let name=allowed.some(p=>key.startsWith(p))?key:'public/'+key
 if(name.includes('..')||name.includes('/.')||name.includes('\\'))throw 0
 const file=await realpath(resolve(name));if(!allowed.some(p=>file.startsWith(home+'/'+p)))throw 0
 if(u.searchParams.has('url')){res.writeHead(200,{'Content-Type':'text/javascript'});res.end('export default '+JSON.stringify("data:application/octet-stream;base64,"+(await readFile(file)).toString('base64')));return}
 const st=await stat(file);if(!st.isFile())throw 0
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':st.size})
 createReadStream(file).pipe(res)
 }catch{res.writeHead(404);res.end()}
})
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
setTimeout(()=>process.exit(0),3000000).unref()