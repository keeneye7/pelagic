import * as T from 'three'
import {max,min,clamp,mix,smooth,sin,cos} from './route.js'

const quad=`varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`

export const skyGLSL=`
uniform vec3 sun;
uniform vec3 lightTint;
uniform float evening;
uniform float alps;
uniform float frost;
uniform float air;
uniform float now;
float sat(float x){return clamp(x,0.,1.);}
float hash12(vec2 p){
  vec3 p3 = fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),
             mix(hash12(i+vec2(0.,1.)),hash12(i+1.),f.x),f.y);
}
float fbm(vec2 p) {
  float n=noise(p);p=mat2(1.79,1.07,-1.07,1.79)*p;
  n+=.5*noise(p);p=mat2(1.79,1.07,-1.07,1.79)*p;
  n+=.25*noise(p); n+=.125*noise(2.07*p);return n*.5333;
}
vec3 skyBase(vec3 d){
  float h=max(.0,d.y), mu=max(0.,dot(d,sun));
  vec3 top=mix(vec3(.037,.233,.59),vec3(.056,.105,.285),evening);
  vec3 mid=mix(vec3(.243,.559,.984),vec3(.42,.31,.49),evening);
  vec3 hori=mix(vec3(.93,1.18,1.41),vec3(1.36,.63,.29),evening);
  vec3 k=mix(mid,top,smoothstep(.055,.72,h));
  k=mix(k,hori,exp(-h*10.2));
  vec3 glow=lightTint*(.25*pow(mu,6.)+.59*pow(mu,32.)+2.1*pow(mu,320.)+12.*pow(mu,3500.));
  k*=mix(vec3(1.),vec3(.58,.76,1.)-vec3(.165,.145,.083)*frost,alps*smoothstep(.005,.42,d.y));
  return k+glow+lightTint*24.*smoothstep(.99986,.99995,mu);
}
vec3 skyColor(vec3 d) {
  vec3 c=skyBase(d);
  vec2 uv=d.xz/(max(.001,d.y)+.21);
  uv=mat2(.9,.43,-.43,.9)*uv;
  float cirrus=fbm(uv*vec2(2.,7.)+now*.002);
  cirrus=smoothstep(.46,.79,cirrus)*smoothstep(.02,.3,d.y);
  return mix(c,c*.75+lightTint*.57,cirrus*.55);
}
`
const basis=`varying vec2 vUv;
uniform mat3 viewToWorld;
uniform vec2 screen;
uniform vec3 eye;
uniform vec2 lens;
uniform vec2 clipRange;
uniform sampler2D zbuf;
vec3 sight(vec2 uv){return viewToWorld*vec3((uv*2.-1.)*lens,-1.);}
float rangeOf(float z){return clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));}
`
const volumeFrag=skyGLSL+basis+`
uniform highp sampler3D vapor;
uniform float zTravel;
uniform float fidelity;
void main(){
  vec3 ray=sight(vUv);float k=length(ray);
  vec3 d=ray/k;
  float rawZ=texture2D(zbuf,vUv).x;
  float limit=min(mix(2700.,7300.,alps),rangeOf(rawZ)*k);
  float height=mix(mix(357.,199.,air),1270.,alps);
  float depth=mix(mix(417.,221.,air),860.,alps);
  float ylo=height-depth*.31,yhi=height+depth*.49;
  float dy=abs(d.y)<.0001?.0001:d.y;
  float a=(ylo-eye.y)/dy,b=(yhi-eye.y)/dy;
  float lo=max(0.,min(a,b)),hi=min(max(a,b),limit);
  if(lo>=hi){gl_FragColor=vec4(0.);return;}
  float phase=pow(max(dot(sun,d),0.),9.);
  float edge=pow(max(dot(sun,d),0.),60.);
  
  float stepSize=max((hi-lo)/(fidelity*1.65),depth/(fidelity*2.7));
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float t=lo+jitter*stepSize;
  float T=1.;vec3 L=vec3(0.);
  float warm=evening;
  vec3 bounce=mix(vec3(.30,.47,.75),vec3(.23,.187,.32),warm);
  vec3 zen=mix(vec3(.65,.85,1.2),vec3(.57,.42,.66),warm);
  for(int i=0;i<76;i++){
    if(t>hi||T<.015) break;
    vec3 p=eye+d*t;
    vec3 uv=vec3(p.x+now*1.24,p.y-height,p.z+zTravel+now*.59)/depth;
    uv.y+=.423;
    vec4 m=texture(vapor,uv);
    float mass=m.r;
    if(mass>.018){
      float micro=texture(vapor,uv*vec3(4.8,4.4,4.8)+vec3(.2,now*.00071,.5)).r;
      float dens=max(0.,mass-.13+.21*micro)*smoothstep(3.,mix(155.,48.,air),t);
      float trans=exp(-dens*stepSize*20./depth);
      float lit=mix(m.b,m.g,warm);
      float soft=m.a;
      vec3 cloud=mix(bounce,zen,.7*soft+.27*smoothstep(.21,.65,uv.y));
      cloud+=lightTint*((.6+.96*phase+1.4*edge)*lit+.19*soft);
      cloud+=lightTint*(.36+phase)*pow(max(0.,1.-mass),3.)*lit;
      cloud=mix(cloud,skyBase(d),smoothstep(310.,3000.,t)*.68);
      L+=T*(1.-trans)*cloud;
      T*=trans;
    }
    t+=stepSize*mix(1.,1.95,step(.015-mass,0.)==1.?0.:1.);
  }
  gl_FragColor=vec4(L,1.-T);
}`
const composite=skyGLSL+basis+`
uniform sampler2D sceneTex;
uniform sampler2D cloudsTex;
uniform vec2 sunScreen;
uniform vec2 cloudSize;
uniform float flare;
uniform float boost;
uniform float grain;
uniform float velo;
uniform float optics;
vec3 film(vec3 c){
  c=max(c,vec3(0.));
  // Smooth highlight shoulder and a restrained toe.
  vec3 o=(c*(2.43*c+.11))/(c*(2.09*c+.74)+.17);
  float l=dot(o,vec3(.2126,.7152,.0722));
  o=mix(vec3(l),o,1.095);
  o=pow(clamp(o,0.,1.),vec3(.4545));
  return o;
}
vec3 base(vec2 uv){
  vec3 c=texture2D(sceneTex,uv).rgb;
  vec4 v=texture2D(cloudsTex,uv);
  return c*(1.-v.a)+v.rgb;
}
void main(){
  vec2 uv=vUv,p=uv-.5;
  float edge=dot(p,p), depth=rangeOf(texture2D(zbuf,uv).x);
  vec3 color=base(uv);
  float blur=(boost*.056+.008*velo)*smoothstep(.028,.37,edge)*optics;
  if(blur>.001){
    vec2 v=p*blur;
    color=(color+base(uv+v*.27)+base(uv+v*.59)+base(uv+v*.8)+base(uv+v))*.2;
  }
  vec2 toward=sunScreen-uv;
  vec2 asp=vec2(screen.x/screen.y,1.);
  float radial=length(toward*asp);
  vec3 halo=vec3(0.);
  if(flare>.001){
    float rays=0.;
    for(int i=0;i<9;i++){
      vec2 q=uv+toward*(float(i)+hash12(gl_FragCoord.xy))*.062;
      rays+=step(.99991,texture2D(zbuf,q).x)*(1.-texture2D(cloudsTex,q).a);
    }
    halo=lightTint*(.07+.13*evening)*rays/9.*pow(max(1.-radial,0.),3.);
    vec2 q=(p+(.5-sunScreen)*(-.58))*asp;
    vec2 q2=(p+(.5-sunScreen)*(-1.14))*asp;
    halo+=vec3(.038,.08,.081)*smoothstep(.059,.051,length(q))*optics;
    halo+=vec3(.11,.048,.009)*smoothstep(.1,.0,length(q2))*optics;
    halo+=lightTint*.04*exp(-abs(length(q)-.39)*60.)*optics;
  }
  vec3 bloom=vec3(0.);
  if(max(color.r,max(color.g,color.b))>1.2 || radial<.34 || boost>.01) {
    for(int i=0;i<8;i++){
      float a=2.4*float(i);
      vec2 delta=vec2(cos(a),sin(a))*(2.+float(i)*.7)/screen;
      bloom+=max(base(uv+delta)-1.15,vec3(0.));
    }
  }
  color+=bloom*.011+halo*flare;
  color*=1.-.58*edge;
  color=film(color*.91);
  color+=grain*(hash12(gl_FragCoord.xy+fract(now))-.5)/150.;
  gl_FragColor=vec4(color,1.);
}`
const uniform=v=>({value:v})
export function lighting(){
  return {sun:uniform(new T.Vector3(.44,.46,-.83).normalize()),lightTint:uniform(new T.Color(1,.84,.65)),
    alps:uniform(0),frost:uniform(0),evening:uniform(.22),air:uniform(0),now:uniform(0),zTravel:uniform(0)}
}
export function environment(l,key,fill,world,cam,r,time,base,snow=0){
  l.alps.value=+!!r.alpine;l.frost.value=snow
  if(r.alpine){
    l.evening.value=0;l.air.value=0;l.now.value=time;l.zTravel.value=0
    const dir=l.sun.value.set(-1,.97,-.5).normalize()
    l.lightTint.value.setRGB(1.118,1.02,.895)
    const anchor=key.target.position.set(r.x+r.dx*17,r.y+r.dy*15,r.z-r.dn*17)
    key.position.copy(anchor).addScaledVector(dir,128)
    key.color.copy(l.lightTint.value);key.intensity=3.42
    fill.color.setRGB(.427-.21*snow,.66-.25*snow,1.11)
    fill.groundColor.setRGB(.377+.05*snow,.327+.2*snow,.342+.39*snow)
    fill.intensity=1.43
    world.fog.color.setRGB(.682,.84,1.08)
    world.fog.density=.000247
    return
  }
  let air=smooth(91,182,r.y)
  const eve=clamp(.14+.15*sin(r.s*.002-1)+.78*air)
  l.evening.value=eve;l.air.value=air;l.now.value=time;l.zTravel.value=-(base%92160)
  const dir=l.sun.value.set(.45,mix(.47,.148,eve),-.89).normalize()
  l.lightTint.value.setRGB(1.08,.965-.31*eve,.85-.49*eve)
  const anchor=key.target.position.set(r.x+r.dx*14,r.y+r.dy*8,-r.s+base-14)
  key.position.copy(anchor).addScaledVector(dir,128)
  key.color.copy(l.lightTint.value);key.intensity=3.14-.26*eve
  fill.color.setRGB(.55+.07*eve,.74-.15*eve,1.07)
  fill.groundColor.setRGB(.405+.05*eve,.347-.015*eve,.285+.13*air)
  fill.intensity=1.41
  world.fog.color.setRGB(mix(.66,.98,eve),mix(.88,.61,eve),mix(1.1,.54,eve))
  world.fog.density=.0024-.00068*air
}

export class Optics {
  constructor(renderer,cam,world,light,airData){
    this.ren=renderer;this.cam=cam;this.world=world;this.light=light
    const half=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
    const type=half?T.HalfFloatType:T.UnsignedByteType
    this.main=new T.WebGLRenderTarget(4,4,{type,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)})
    this.haze=new T.WebGLRenderTarget(4,4,{type,depthBuffer:false})
    const field=new T.Data3DTexture(new Uint8Array(airData),128,128,128)
    field.minFilter=field.magFilter=T.LinearFilter;field.format=T.RGBAFormat
    field.wrapS=field.wrapT=field.wrapR=T.RepeatWrapping;field.needsUpdate=true
    this.U={...light,vapor:uniform(field),viewToWorld:uniform(new T.Matrix3()),eye:uniform(cam.position),
      lens:uniform(new T.Vector2()),clipRange:uniform(new T.Vector2(cam.near,cam.far)),screen:uniform(new T.Vector2()),
      zbuf:uniform(this.main.depthTexture),sceneTex:uniform(this.main.texture),cloudsTex:uniform(this.haze.texture),
      cloudSize:uniform(new T.Vector2()),sunScreen:uniform(new T.Vector2()),flare:uniform(0),boost:uniform(0),
      grain:uniform(1),velo:uniform(0),fidelity:uniform(37),optics:uniform(1)}
    const sky=new T.Mesh(new T.SphereGeometry(2600,24,20),new T.ShaderMaterial({
      uniforms:light,side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:skyGLSL+`varying vec3 dir;void main(){gl_FragColor=vec4(skyColor(normalize(dir)),1.);}`}))
    sky.renderOrder=-999;sky.frustumCulled=false;world.add(sky);this.sky=sky
    this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
    const pass=(source)=>{
      const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
        depthTest:false,depthWrite:false,uniforms:this.U,vertexShader:quad,fragmentShader:source}))
      m.frustumCulled=false;return m
    }
    this.volume=pass(volumeFrag);this.finish=pass(composite)
  }
  resize(w,h,level) {
    const target=[680000,1260000,2310000,8300000][level]
    const scale=min(Math.sqrt(target/(w*h)),window.devicePixelRatio||1)
    const a=max(2,Math.round(w*scale)),b=max(2,Math.round(h*scale))
    this.ren.setSize(a,b,false);this.main.setSize(a,b)
    const down=[3.7,3,2.6,2.48][level]
    this.haze.setSize(Math.ceil(a/down),Math.ceil(b/down))
    this.U.screen.value.set(a,b);this.U.cloudSize.value.set(this.haze.width,this.haze.height)
    this.U.fidelity.value=[21,29,37,45][level]
    this.main.samples=level>=2?4:0
  }
  render(speed,boost,optics){
    const {ren,main,haze,cam,U,light,world}=this
    cam.updateMatrixWorld()
    this.sky.position.copy(cam.position)
    U.viewToWorld.value.setFromMatrix4(cam.matrixWorld)
    const f=Math.tan(cam.fov*Math.PI/360)
    U.lens.value.set(f*cam.aspect,f)
    const sun=new T.Vector3().copy(cam.position).addScaledVector(light.sun.value,500).project(cam)
    U.sunScreen.value.set(.5+.5*sun.x,.5+.5*sun.y)
    U.flare.value=sun.z<1?1-smooth(.84,1.08,max(Math.abs(sun.x),Math.abs(sun.y))):0
    U.boost.value=boost;U.velo.value=clamp(speed/18);U.optics.value=optics?1:0
    ren.setRenderTarget(main);ren.render(world,cam)
    ren.setRenderTarget(haze);ren.render(this.volume,this.camera)
    ren.setRenderTarget(null);ren.render(this.finish,this.camera)
  }
}
