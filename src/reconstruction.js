import {puddles} from './puddles.js'
import {footprint} from './footprint.js'
import {surfaceMLP} from './surfaceWeights.js'
import {Vector3,HalfFloatType,WebGLRenderTarget} from 'three'

// Native-size MSAA resolve. Every predicted weight is nonnegative. The
// source pixel, the axial and diagonal pairs, and the validity-gated
// previous sample form a convex mixture bounded by the 3x3 footprint.
export const reconstruct=footprint+surfaceMLP+puddles+`
void main(){
  vec2 uv=vUv;
  float z=rangeOf(texture2D(zbuf,uv).r);
  vec4 surface=texture2D(sceneTex,uv);
  vec3 centre=surface.rgb;
  // Negative depth invalidates moving meshes and reflected road light
  // for the next frame. No generated samples are carried across a cut.
  bool reactive=surface.a>1.01||surface.a<-.025;
  if(z>12000.||z<.17){gl_FragColor=vec4(centre,z);return;}
  Field v=neighbourhood(uv,centre,z,reactive);
  vec4 k=inferKernel(v);
  vec3 correction=v.row*k.x+v.col*k.y+v.diagonal*k.z+v.prior*k.w;
  // A flake may cover one sample only. Bound the change against local
  // radiance so a dark branch cannot wash out in new snow.
  float mid=max(.0,luma(centre));
  float cap=.187*sqrt(.005+mid)*(1.+mid);
  float blend=min(1.,cap/(.00001+abs(luma(correction))));
  float edge=smoothstep(.062,.368,v.space.z);
  float preserve=mix(1.,.545,edge);
  if(reactive)preserve*=.68;
  blend*=min(preserve,mix(1.,.438,smoothstep(.13,.72,frost)));
  vec3 outRGB=centre+blend*correction;
  if(surface.a<-.025&&z<62.)outRGB=wetSurface(uv,outRGB,-surface.a,z);
  gl_FragColor=vec4(max(vec3(0.),outRGB),reactive?-z:z);
}`

// The real-time path still resolves wet asphalt, guards the rider and
// rejects disocclusions. A four-neighbour solve replaces the large surface
// network when MetalFX will perform its own edge reconstruction.
export const fastSurface=footprint+puddles+`
void main(){
  vec2 uv=vUv;
  float z=rangeOf(texture2D(zbuf,uv).r);
  vec4 source=texture2D(sceneTex,uv);
  vec3 centre=source.rgb;
  bool moving=source.a>1.01||source.a<-.025;
  vec3 colour=centre;
  if(z<12000.&&z>.17){
    vec2 dx=vec2(1./screen.x,0.),dy=vec2(0.,1./screen.y);
    vec3 e=texture2D(sceneTex,uv+dx).rgb,w=texture2D(sceneTex,uv-dx).rgb;
    vec3 n=texture2D(sceneTex,uv+dy).rgb,s=texture2D(sceneTex,uv-dy).rgb;
    vec3 lo=min(centre,min(min(n,s),min(e,w)));
    vec3 hi=max(centre,max(max(n,s),max(e,w)));
    float mid=.027+max(0.,luma(centre));
    vec3 row=(w+e)*.5-centre,col=(n+s)*.5-centre;
    float x=abs(luma(e-w)),y=abs(luma(s-n));
    float edge=smoothstep(.064,.635,(x+y)/mid);
    vec3 correction=mix(row,col,(x+.01)/(x+y+.02));
    float amount=(.18-.11*edge)*(1.-.46*frost);
    colour+=clamp(correction,vec3(-.34*mid),vec3(.34*mid))*amount;
    float history=(1.-surfaceMotion)*(1.-smoothstep(.11,.81,frost));
    if(!moving&&reuse>.01&&z>1.2&&history>.03){
      vec3 p=vec3((uv*2.-1.)*lens,-1.)*z;
      vec3 pos=eye+viewToWorld*p;
      vec4 prev=toPrevious*vec4(p,1.);
      vec2 q=.5+.5*prev.xy/max(.01,prev.w);
      float score=riderField(pos,bikes[0])*riderField(pos,bikes[1]);
      if(score>.01&&prev.w>1.&&all(lessThan(abs(q-.5),vec2(.49965)))){
        vec4 old=texture2D(prevSurface,q);
        float dz=abs(old.a-prev.w)/(.008+prev.w*.011);
        float valid=(1.-smoothstep(.24,1.46,dz))*score*history;
        valid*=1.-smoothstep(.16,.66,length(old.rgb-centre)/mid);
        valid*=1.-smoothstep(13.,43.,length((q-uv)*screen));
        colour=mix(colour,clamp(old.rgb,lo,hi),.24*valid);
      }
    }
    if(source.a<-.025&&z<62.)colour=wetSurface(uv,colour,-source.a,z);
  }
  gl_FragColor=vec4(max(vec3(0.),colour),moving?-z:z);
}`

export class SurfaceHistory{
  constructor(U,pass,basis){
    this.U=U
    Object.assign(U,{
      bikes:{value:[new Vector3(),new Vector3()]},
      prevSurface:{value:null},surfaceMotion:{value:0}
    })
    this.mesh=pass(basis+reconstruct)
    this.quick=pass(basis+fastSurface)
    this.buffers=Array.from({length:2},()=>new WebGLRenderTarget(1,1,{type:HalfFloatType,depthBuffer:false}))
  }
  resize(width,height,enabled,fast=false){
    this.fast=fast
    this.enabled=enabled
    for(const rt of this.buffers)rt.setSize(enabled?width:1,enabled?height:1)
  }
  draw(o){
    const {ren,U}=o
    const [prev,next]=this.buffers
    U.prevSurface.value=prev.texture
    for(let i=0;i<2;i++){
      const root=(i?o.friend:o.hero).root,b=U.bikes.value[i]
      if(root.visible){b.copy(root.position);b.y+=.78}
      else b.set(0,-32000,0)
    }
    U.surfaceMotion.value=o.waterMotion||0
    ren.setRenderTarget(next);ren.render(this.fast?this.quick:this.mesh,o.camera)
    U.sceneTex.value=next.texture
    this.buffers.reverse()
  }
}
