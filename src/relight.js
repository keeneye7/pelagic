import {Matrix4, Vector3, WebGLRenderTarget, HalfFloatType, NearestFilter} from 'three'
import {gatherLight} from './irradiance.js'
import {relightMLP} from './relightWeights.js'

// Motion and depth only reproject indirect illumination. The previous
// camera image, HUD, cockpit and particles never feed back into the scene.
export const relightPass='#define PROBES 8\n'+gatherLight+relightMLP+`
uniform sampler2D priorLight;
uniform mat4 toPrevious;
uniform float reuse;

vec3 stabilise(vec3 estimate,vec3 cameraPoint){
  if(reuse<.01||-cameraPoint.z<1.1||texture2D(sceneTex,vUv).a>1.01)return estimate;
  vec4 prev=toPrevious*vec4(cameraPoint,1.);
  vec2 q=.5+.5*prev.xy/max(.001,prev.w);
  if(prev.w<.1||any(lessThanEqual(q,vec2(0.)))||any(greaterThanEqual(q,vec2(1.))))return estimate;
  vec4 old=texture2D(priorLight,q);
  // Discard newly uncovered surfaces, particularly spokes, cables and railings.
  float dz=abs(old.a-prev.w)/(.008+.015*prev.w);
  float stable=(1.-smoothstep(.42,1.31,dz))*smoothstep(1.1,3.,prev.w);
  vec3 diff=old.rgb-estimate;
  // Only light of a comparable value can contribute on a moving surface.
  stable*=1.-smoothstep(.055,.233,max(abs(diff.x),max(abs(diff.y),abs(diff.z))));
  return estimate+clamp(diff,-.086,.086)*(stable*reuse);
}
void main(){
  vec2 px=clamp(vUv*screen,vec2(1.),screen-2.);
  vec3 p=atPixel(px);
  float z=-p.z;
  if(z>106.||z<.125){gl_FragColor=vec4(0.,0.,0.,600.);return;}
  Surface s=atSurface(px,p);
  LocalLight f=measureLight(s,px);
  vec4 transport=inferLight(f);
  float shadow=min(.84,transport.x);
  // Incident light is capped by the size of the occluding lobe. A dark
  // recess steals cold skylight, a bright neighbour returns its own hue.
  vec3 back=min(transport.yzw,vec3(.62*shadow));
  float shade=1.-smoothstep(.02,.49,f.a.w);
  vec3 loss=shadow*(.76+.19*shade)*vec3(.981,1.,1.026)-back*(.83+shade*1.12);
  loss=clamp(loss,-.12,.735)*smoothstep(.129,.412,z)*(1.-smoothstep(46.,105.,z));
  gl_FragColor=vec4(stabilise(loss,p),z);
}`

export class LightHistory{
  constructor(uniforms,pass,basis,half){
    this.capable=!!half
    this.U=uniforms
    const make=()=>new WebGLRenderTarget(1,1,{type:HalfFloatType,depthBuffer:false,
      minFilter:NearestFilter,magFilter:NearestFilter})
    this.buffers=[make(),make()]
    this.origin=new Vector3()
    this.offset=new Vector3()
    this.fromWorld=new Matrix4()
    this.delta=new Matrix4()
    Object.assign(uniforms,{
      useRelight:{value:0},sampleSpin:{value:0},reuse:{value:0},
      toPrevious:{value:new Matrix4()},priorLight:{value:null}
    })
    this.mesh=pass(basis+relightPass)
  }
  resize(w,h,level){
    this.enabled=this.capable&&level>=2
    this.valid=false
    for(const rt of this.buffers)rt.setSize(this.enabled?w:1,this.enabled?h:1)
  }
  advance(cam,origin,coherent){
    const {U,offset}=this
    if(typeof origin==='number')offset.set(0,0,origin)
    else offset.copy(origin)
    const keep=this.valid&&coherent
    if(keep){
      // Subtract the two origins in JS double precision before uploading.
      // This stays accurate even on a ride far beyond the first loop.
      this.delta.makeTranslation(offset.x-this.origin.x,offset.y-this.origin.y,offset.z-this.origin.z)
      U.toPrevious.value.copy(this.fromWorld).multiply(this.delta).multiply(cam.matrixWorld)
    }
    this.origin.copy(offset)
    this.fromWorld.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    this.valid=true
    U.reuse.value=keep?.714:0
    U.sampleSpin.value=keep?(U.sampleSpin.value+.38196601125)%1:0
  }
  draw(optics,origin){
    const {ren,cam,camera,U}=optics
    this.advance(cam,origin,!!U.measured.value&&!optics.cut&&U.liftFade.value<.01)
    const [previous,next]=this.buffers
    U.priorLight.value=previous.texture
    ren.setRenderTarget(next);ren.render(this.mesh,camera)
    U.ambientTex.value=next.texture
    this.buffers.reverse()
  }
}
