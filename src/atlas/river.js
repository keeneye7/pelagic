import * as T from 'three'

// The reflected view has its own frustum. No previous-frame screen colour
// is reused here: trains and boats move in lockstep with their reflections.
const vertexShader=`
varying vec3 wpos;
varying vec4 plane;
uniform mat4 mirrorVP;
void main(){
  wpos=(modelMatrix*vec4(position,1.)).xyz;
  plane=mirrorVP*vec4(wpos,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(wpos,1.);
}
`
const fragmentShader=`
varying vec3 wpos;
varying vec4 plane;
uniform sampler2D image,capillary;
uniform vec3 sun,lightTint;
uniform float now,dusk,amplitude;
uniform vec3 silt;
float hiddenVariance;
uniform vec3 haze;
// Each wave contributes half of its peak squared slope to the expected
// variance. Return resolved normals to the facet and use only lost variance
// for the reflection cone, so a distant river never turns into a mirror.
vec2 train(float gain,vec2 p,vec2 direction,float omega,float k,float phase){
  float wave=k*dot(p,direction)+now*omega+phase;
  // Filter each projected wave in its actual direction. Even if a
  // wave is too narrow to draw, its slope still scatters reflected light.
  float footprint=length(vec2(dFdx(wave),dFdy(wave)));
  float keep=1.-smoothstep(.96,3.41,footprint);
  hiddenVariance+=.5*gain*gain*(1.-keep*keep);
  return gain*direction*(cos(wave)+.11*cos(2.*wave)*keep)*keep;
}
void main(){
  vec2 p=wpos.xz;
  vec3 toEye=cameraPosition-wpos;
  float dist=length(toEye);
  vec3 V=toEye/dist;
  float fog=1.-exp(-dist*.00073);
  vec2 slope=vec2(0.);
  hiddenVariance=0.;
  float reach=length(fwidth(p));
  float breeze=.47*sin(.041*p.x+.026*p.y-now*.173)+.53*cos(.028*p.x-.084*p.y+now*.194);
  float shift=sin(.347*p.x+.059*p.y+.791*now);
  slope+=train(.009,p,vec2(.827,.562),1.037,.1096,.84*breeze);
  slope+=train(.014,p,vec2(-.328,.9447),1.584,.256,.97*breeze);
  slope+=train(.015,p,vec2(.651,.759),1.941,.384,.97*shift+.47*breeze);
  slope+=train(.026,p,vec2(.41,.912),2.476,.712,.56*shift);
  slope+=train(.031,p,vec2(.11,-.994),3.276,1.411,.92*shift);
  slope+=train(.022,p,vec2(-.529,.849),4.427,2.942,1.121*shift);
  slope+=train(.029,p,vec2(.302,.954),6.104,5.123,1.83*shift);
  slope+=train(.023,p,vec2(.902,.432),8.381,9.942,.76*shift);
  vec2 a=texture2D(capillary,vec2(.41,.149)*p+vec2(.0167,.0861)*now+.136*slope).rg-.5;
  vec2 b=texture2D(capillary,vec2(.492,-.716)*p.yx+vec2(.0249,-.0741)*now-.19*slope).rg-.5;
  slope+=.32*a+.208*b;
  slope*=1.+.235*breeze;
  float rough=sqrt(max(.0,390.*hiddenVariance+.046*smoothstep(.14,.99,reach)))*amplitude;
  float fetch=1.+.226*breeze;
  vec3 normal=normalize(vec3(-slope.x*amplitude,1.,-slope.y*amplitude));
  vec3 ray=reflect(-V,normal);
  float glancing=clamp(dot(V,normal),0.,1.);
  float fresnel=.071+.854*pow(1.-glancing,3.97);
  vec2 uv=plane.xy/plane.w*.5+.5;
  vec2 right=normalize(vec2(V.z,-V.x));
  vec2 delta=vec2(dot(right,slope),dot(V.xz,slope))*
    vec2(.119,.991)*amplitude*mix(1.,.507,smoothstep(42.,526.,dist));
  vec2 q=uv+delta;
  float edge=1.-smoothstep(.397,.496,max(abs(q.x-.5),abs(q.y-.5)));
  // Blur mostly vertically. A remote building must break up even
  // when the physical ripple length is below a single screen pixel.
  float radius=(.00112+.0417*rough)*fetch;
  vec2 blur=radius*vec2(.097+.048*breeze,1.);
  vec3 mirrored=.263*texture2D(image,q).rgb
    +.188*(texture2D(image,q+.31*blur).rgb+texture2D(image,q-.31*blur).rgb)
    +.123*(texture2D(image,q+.657*blur).rgb+texture2D(image,q-.657*blur).rgb)
    +.0575*(texture2D(image,q+blur).rgb+texture2D(image,q-blur).rgb);
  vec3 skyline=mix(vec3(.268,.482,.687),haze,.74-.6*max(0.,ray.y));
  mirrored=mix(skyline,mirrored,edge);
  vec3 deep=mix(vec3(.021,.122,.129),vec3(.024,.067,.104),dusk);
  deep*=silt*(.742+.37*max(0.,dot(normal,sun))+.089*shift);
  float rim=.056*pow(1.-smoothstep(.02,.48,glancing),2.);
  mirrored=mix(mirrored,skyline,(.062+rim)*rough);
  vec3 color=mix(deep,mirrored,.203+.697*fresnel);
  float spec=max(0.,dot(ray,sun));
  float spread=rough*rough*.0071;
  vec3 widths=vec3(62.,404.,1740.);
  vec3 coeff=1./(1.+widths*spread);
  float sparkle=dot(vec3(.215,1.264,6.77),coeff*pow(vec3(spec),widths*coeff));
  color+=lightTint*sparkle*(.273+.37*fresnel)*(1.-fog);
  gl_FragColor=vec4(mix(color,haze,.64*fog),2.);
}
`
export class River {
  constructor(root,art,U,mode,scene){
    this.camera=new T.PerspectiveCamera()
    this.target=new T.WebGLRenderTarget(4,4)
    this.matrix=new T.Matrix4()
    this.dir=new T.Vector3()
    this.level=2
    const mat=new T.ShaderMaterial({uniforms:{mirrorVP:{value:this.matrix},image:{value:this.target.texture},
      amplitude:{value:mode==='tokyo'?.61:mode==='seoul'?.79:1.06},
      silt:{value:mode==='nyc'?new T.Vector3(1.51,.81,.766):mode==='seoul'?new T.Vector3(.91,1.16,.918):new T.Vector3(.79,1.11,1.23)},
      capillary:{value:art.normal},sun:U.sun,now:U.now,dusk:U.dusk,lightTint:U.lightTint,haze:{value:scene.fog.color}},
      vertexShader,fragmentShader})
    const mesh=new T.Mesh(new T.PlaneGeometry(17000,17000),mat)
    mesh.rotation.x=-Math.PI*.5
    root.add(mesh)
  }
  render({ren,cam,main,world,sky}){
    const mirror=this.camera
    const scale=[.245,.327,.426,.562][this.level]
    if(main.texture.type!==this.target.texture.type){
      this.target.dispose()
      this.target.texture.type=main.texture.type
    }
    this.target.setSize(Math.max(32,Math.floor(main.width*scale)),Math.max(32,Math.floor(main.height*scale)))
    mirror.position.copy(cam.position)
    mirror.position.y*=-1
    cam.getWorldDirection(this.dir)
    this.dir.y*=-1
    mirror.up.set(0,1,0).applyQuaternion(cam.quaternion)
    mirror.up.y*=-1
    mirror.lookAt(this.dir.add(mirror.position))
    mirror.aspect=cam.aspect;mirror.fov=Math.min(110,cam.fov*1.13)
    mirror.near=.26;mirror.far=13900
    mirror.layers.set(4)
    mirror.updateProjectionMatrix();mirror.updateMatrixWorld()
    this.matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const auto=ren.shadowMap.autoUpdate
    const previous=ren.getRenderTarget()
    try{
      ren.shadowMap.autoUpdate=false
      sky.position.copy(mirror.position)
      ren.setRenderTarget(this.target)
      ren.render(world,mirror)
    }finally{
      ren.shadowMap.autoUpdate=auto
      sky.position.copy(cam.position)
      ren.setRenderTarget(previous)
    }
  }
  dispose(){this.target.dispose()}
}
