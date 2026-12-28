// The three levels carry radiance and log luminance, both in linear light.
// A centre-weighted meter runs entirely on the GPU. Only exposure, never the
// previous image, is carried between frames. Cuts and seeks meter immediately.
import * as T from 'three'

const common=`
varying vec2 vUv;
const vec3 cie=vec3(.2126,.7152,.0722);
float lum(vec3 c){return dot(c,cie);}
`
// In a covered road the outside is not lit by the tunnel lights. Trace
// from the optical centre to the actual depth along the road cross axis.
// Use the same unbounded daylight in the full pass and its glare pyramid.
export const tunnelLight=`
uniform vec3 roof,tangent;
vec3 portalLight(vec3 color,vec3 delta,float clearPath){
  if(roof.x<.001)return color;
  float side=-dot(delta.xz,vec2(-tangent.z,tangent.x));
  float along=dot(delta,normalize(tangent));
  float spill=smoothstep(5.14,8.02,side);
  spill*=1.-roof.y;
  float forward=smoothstep(roof.z+2.,roof.z+13.,along)*smoothstep(.01,3.,roof.z);
  float seen=max(spill,forward);
  float far=smoothstep(2.52,9.12,length(delta));
  float doorway=far*seen*roof.x*max(0.,clearPath);
  color*=1.+doorway*mix(4.68,4.84,roof.y);
  color+=vec3(.102,.113,.145)*doorway;
  float racer=(1.-smoothstep(.61,1.42,length(delta)))*roof.x;
  vec3 bounced=mix(vec3(.786,.812,.81),vec3(.432,.341,.269),roof.y);
  color*=mix(vec3(1.),bounced,racer);
  return color;
}`
const down=common+tunnelLight+`
uniform vec2 offsetPx;
uniform sampler2D sceneTex,cloudsTex,zbuf;
uniform vec2 clipRange,lens;
uniform mat3 viewToWorld;
vec4 collect(vec2 uv){
  vec4 fog=texture2D(cloudsTex,uv);
  float z=texture2D(zbuf,uv).r;
  float depth=clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));
  vec4 hit=texture2D(sceneTex,uv);
  vec3 c=hit.rgb;
  if(depth>11.)c=c*(1.-fog.a)+fog.rgb;
  c=max(c,vec3(0.));
  vec3 delta=viewToWorld*vec3((uv*2.-1.)*lens,-1.)*depth;
  vec3 halo=portalLight(c,delta,hit.a);
  float y=lum(c);
  // Soft saturation prevents one glint from changing the exposure.
  return vec4(halo/(1.+.046*y),clamp(log2(y+.003),-7.,4.));
}
void main(){
  vec2 d=offsetPx;
  gl_FragColor=.25*(collect(vUv+d)+collect(vUv-d)+collect(vUv+vec2(d.x,-d.y))+collect(vUv-vec2(d.x,-d.y)));
}`
const gather=common+`
uniform sampler2D stream;
uniform vec2 offsetPx;
void main(){
  vec2 d=offsetPx;
  vec4 c=texture2D(stream,vUv)*.16;
  c+=.147*(texture2D(stream,vUv+d)+texture2D(stream,vUv-d)
    +texture2D(stream,vUv+d*vec2(1.,-1.))+texture2D(stream,vUv+d*vec2(-1.,1.)));
  c+=.063*(texture2D(stream,vUv+vec2(1.84*d.x,0.))+texture2D(stream,vUv-vec2(1.84*d.x,0.))
    +texture2D(stream,vUv+vec2(0.,1.84*d.y))+texture2D(stream,vUv-vec2(0.,1.84*d.y)));
  gl_FragColor=c;
}`
const meter=common+`
uniform sampler2D wideField,previous;
uniform float elapsed,alps,frost,storm,air,marine,evening;
void main(){
  float y=0.,w=0.,lights=0.;
  for(int i=0;i<7;i++)for(int j=0;j<5;j++){
    vec2 h=vec2((float(i)+.5)/7.,(float(j)+.5)/5.);
    vec2 p=(h-vec2(.5,.465))*vec2(1.86,1.57);
    float weight=1./(.43+dot(p,p));
    vec4 tap=texture2D(wideField,h);
    y+=tap.a*weight;
    w+=weight;
    lights+=max(0.,lum(tap.rgb))*weight;
  }
  y/=w;
  lights/=w;
  // Calibrate the target for white snow and for backlight. A bright
  // sky is allowed to exceed diffuse white, even through a tunnel mouth.
  float snow=alps*frost;
  float target=mix(-2.35,-1.33,snow)-.59*storm-.3*evening+.24*air;
  float e=target-y;
  float ev=clamp(e*mix(.275,.46,smoothstep(.8,3.6,e)),-.485,1.72);
  ev-=.084*smoothstep(.72,2.4,lights);
  float was=texture2D(previous,vec2(.5)).r;
  float k=elapsed<=0.?1.:1.-exp(-elapsed*(ev<was?6.8:2.14));
  gl_FragColor=vec4(mix(was,ev,k),y,lights,1.);
}`

export function exposureDelta(previous,now,sameView){
  const dt=now-previous
  return sameView&&dt>0&&dt<.25?dt:0
}
export class Meter{
  constructor(optics,create,type){
    this.active=type===T.HalfFloatType
    const target=(w=1,h=1)=>new T.WebGLRenderTarget(w,h,{depthBuffer:false,type,
      minFilter:T.LinearFilter,magFilter:T.LinearFilter})
    this.layers=[target(),target(),target()]
    this.state=[target(),target()]
    this.U=optics.U
    const [near,mid,wide]=this.layers
    const u=value=>({value})
    const params={wideField:u(wide.texture),midField:u(mid.texture),nearField:u(near.texture),
      exposure:u(null),meterOn:u(0),previous:u(null),elapsed:u(0),
      offsetPx:u(new T.Vector2()),stream:u(null)}
    Object.assign(this.U,params)
    this.reduce=create(down)
    this.gather=create(gather)
    this.sample=create(meter)
  }
  resize(w,h,level){
    this.previousTime=undefined
    this.enabled=this.active&&level!==0
    this.U.meterOn.value=+this.enabled
    for(let i=0;i<this.layers.length;i++){
      const edge=(level===1?6:4)*4**i
      this.layers[i].setSize(Math.max(1,Math.ceil(w/edge)),Math.max(1,Math.ceil(h/edge)))
    }
  }
  run(ren,camera,view,now){
    if(!this.enabled)return
    const {U,layers,state}=this
    const [prev,next]=state
    U.elapsed.value=exposureDelta(this.previousTime,now,view===this.view)
    this.previousTime=now;this.view=view
    for(let i=0;i<layers.length;i++){
      const pass=layers[i]
      const d=i===0?.247:.286
      U.offsetPx.value.set(d/pass.width,d/pass.height)
      if(i>0)U.stream.value=layers[i-1].texture
      ren.setRenderTarget(pass)
      ren.render(i===0?this.reduce:this.gather,camera)
    }
    U.previous.value=prev.texture
    ren.setRenderTarget(next);ren.render(this.sample,camera)
    U.exposure.value=next.texture
    state.reverse()
  }
}
export const response=tunnelLight+`
uniform float meterOn;
uniform sampler2D exposure,wideField,midField,nearField;
// A smooth camera shoulder. The colour channels approach a shared white
// as exposure increases and retain their relative hue in the midtones.
vec3 film(vec3 c){
  const vec3 Y=vec3(.2126,.7152,.0722);
  c=max(c,vec3(0.));
  float y=dot(c,Y);
  float amount=.075+.126*smoothstep(.82,4.9,y);
  vec3 filmLight=mix(c,vec3(y),amount);
  vec3 s=pow(filmLight,vec3(1.246));
  s=pow(s/(s+.241),vec3(.702));
  float grey=dot(s,Y);
  vec3 result=mix(vec3(grey),s,1.045-.135*smoothstep(.59,.99,grey));
  result*=1.046;
  return clamp(.007+.989*result,0.,1.);
}
// Approximate in-lens scattering with three point-spread scales, allowing
// broad highlight shoulders while retaining local texture at smaller scales.
vec3 expose(vec3 c,vec2 uv){
  if(meterOn<.5)return c;
  float ev=texture2D(exposure,vec2(.5)).r;
  vec3 wide=texture2D(wideField,uv).rgb;
  vec3 mid=texture2D(midField,uv).rgb;
  vec3 local=texture2D(nearField,uv).rgb;
  const vec3 Y=vec3(.2126,.7152,.0722);
  vec3 bleed=wide*.012+mid*.021+local*.034;
  float luminance=dot(max(vec3(0.),c),Y);
  float surround=dot(mid,Y);
  float detail=clamp((luminance-surround)/(.068+luminance+surround),-.69,.69);
  float high=smoothstep(.35,3.,dot(wide+mid,Y));
  float wrap=.51+.53*high+1.11*roof.x;
  c+=wrap*(bleed-.067*c);
  return max(vec3(0.),c*(1.+.146*detail)*exp2(ev));
}`
