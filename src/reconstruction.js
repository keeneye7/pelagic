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

export class SurfaceHistory{
  constructor(U,pass,basis){
    this.U=U
    Object.assign(U,{
      bikes:{value:[new Vector3(),new Vector3()]},
      prevSurface:{value:null},surfaceMotion:{value:0}
    })
    this.mesh=pass(basis+reconstruct)
    this.buffers=Array.from({length:2},()=>new WebGLRenderTarget(1,1,{type:HalfFloatType,depthBuffer:false}))
  }
  resize(width,height,enabled){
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
    ren.setRenderTarget(next);ren.render(this.mesh,o.camera)
    U.sceneTex.value=next.texture
    this.buffers.reverse()
  }
}
