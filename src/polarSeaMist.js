import * as T from 'three'

// A pressure release at the travelling lip sends a thin, fast sheet into
// the trough. Speeds are in m/s. The motion follows the arc tangent, then
// gravity. While the lip is upright the sheet is still breaking into spray.
export const launchGLSL=`
struct Throw{
  vec3 start;
  vec2 speed;
  float duration;
  float splash;
  float wind;
};
Throw release(Cross r,vec3 start){
  float z=r.z+waterPhase.x,t=waterClock.x;
  float wind=.5+.213*sin(.635*z+1.27*t)+.136*sin(1.41*z-.61*t)+.129*sin(.257*z-.327*t);
  vec2 tangent=normalize(vec2(r.width*cos(r.span)+r.shift*sin(r.span),
                                  max(.01,r.radius)*sin(r.span)));
  float lip=smoothstep(2.13,3.68,r.span);
  vec2 speed=vec2(-.69-7.51*lip*max(.03,-tangent.x),-.33-5.95*max(.0,-tangent.y));
  float deep=smoothstep(2.81,3.67,r.span);
  float height=max(.04,start.y-r.tide);
  float rain=mix(.113+.782*wind*wind,height+.31,deep);
  float duration=(sqrt(speed.y*speed.y+19.62*rain)+speed.y)/9.81;
  float splash=smoothstep(3.25,4.01,r.span);
  return Throw(start,speed,duration,splash,wind);
}
// Smooth footprint on the trough. The small-scale folds of an
// airborne sheet do not survive the shock at the foot of the fall.
Throw bulkRelease(Cross r){
  return release(r,vec3(arc(r,r.span)+vec2(r.x,0.),r.z));
}
float landX(Throw c){
  return c.start.x+c.speed.x*c.duration/(1.+.536*c.duration)+.36*(c.wind-.5);
}
vec3 curtain(Throw c,float f){
  float time=c.duration*f;
  vec2 delta=c.speed*time-vec2(0.,4.905*time*time);
  // The pitching edge slows laterally as it breaks up in the wind.
  delta.x/=1.+.536*time;
  #ifdef SHEET_DEPTH
  return c.start+vec3(delta,0.);
  #else
  float z=c.start.z+waterPhase.x;
  float flutter=.12*sin(1.89*z+2.71*waterClock.x-3.4*time)+.052*sin(5.43*z-5.06*waterClock.x+6.08*f);
  float gust=sin(2.162*z+waterClock.x*3.81-3.62*time+.61*flutter);
  float turbulence=sin(z*5.441-3.24*waterClock.x+2.3*gust+7.1*f);
  delta.x+=(flutter+.204*gust+.118*turbulence)*f+.43*(c.wind-.5)*f*f;
  delta.y+=.64*f*(1.-f)*turbulence;
  return c.start+vec3(delta,.139*f*sin(.827*z+1.282*waterClock.x+1.11*gust));
  #endif
}
`

const wallV=`
uniform vec3 board;
varying vec4 emitter;
varying vec4 run;
varying vec3 at;
void main(){
  Cross r=readRow(int(position.y));
  float f=position.x,layer=position.z;
  float s=r.z+waterPhase.y,t=r.z+waterPhase.x;
  float now=waterClock.x;
  Throw c=release(r,shape(r,1.));
  float raw=smoothstep(.49,.92,r.surf);
  float alpha=raw;
  float flight=f;
  vec3 p;
  float breeze=.49+.23*sin(t*1.74+now*2.61)+.137*sin(t*.88-now*1.39)+.11*sin(t*3.89-now*2.04);
  if(layer<.5){
    #ifdef SHEET_DEPTH
    // Trace the bulk of the sheet for the camera. Its transient folds
    // should not cast deep contact shadows on overlapping mist particles.
    vec3 root=vec3(arc(r,r.span)+vec2(r.x,0.),r.z);
    c=release(r,mix(c.start,root,smoothstep(0.,.36,f)));
    #endif
    p=curtain(c,f);
    flight=c.duration*f;
    alpha*=smoothstep(1.51,2.61,r.span);
  }else{
    // Two curved fans on opposite sides of the impact line. Mist right
    // above the surface is dense and shadowed. High plumes break apart.
    float wing=layer<1.5?-1.:1.;
    p=vec3(landX(bulkRelease(r)),0.,r.z);
    float direction=wing*(.384+f*(.68+.22*c.wind))+.131*breeze;
    p.x+=direction+f*.093*sin(t*.932+now*.966+1.73*wing);
    float height=(1.21+1.42*c.wind+1.44*breeze+.86*r.crash)*f;
    p.y=r.tide-.34+height*(1.16-.41*f);
    p.z+=f*(.29+.13*wing+.21*c.wind);
    alpha*=c.splash;
  }
  float d=length(cameraPosition-p);
  alpha*=1.-smoothstep(43.,83.,d);
  alpha*=1.-smoothstep(13.,27.,r.z-board.z);
  alpha*=smoothstep(.53,2.16,d);
  at=p;
  run=vec4(s,f,flight,layer);
  emitter=vec4(alpha,c.wind,smoothstep(2.69,3.34,r.span),c.splash);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const wallF=`
uniform float gold,marine,seaDetail;
uniform vec3 sun,lightTint;
uniform vec4 waterClock;
uniform sampler2D polarMap;
uniform sampler2D waterMap;
varying vec4 emitter;
varying vec4 run;
varying vec3 at;
// The turbulent fan is thickest at the break and thins as the air
// rises. Integrate a short path through it along the camera and sample
// another point towards the sun for the cast shadow at each depth.
vec4 mistVolume(vec3 V,vec2 warp,float tuft,float soft){
  float z=run.x,f=run.y,t=waterClock.y;
  vec3 p=vec3(at.xy,z);
  float thickness=1.54*(1.-.57*f)*(.71+.68*tuft);
  float spread=thickness/(.71+.33*abs(V.x));
  float lengthStep=spread*.25;
  float transmittance=1.;
  vec3 scattered=vec3(0.);
  vec2 drift=warp*.064+vec2(-.083,-.179)*t;
  float incident=pow(max(dot(-V,sun),.0),4.);
  float air=soft*smoothstep(.019,.19,f);
  vec3 ray=V*lengthStep;
  for(int i=0;i<4;i++){
    vec3 sampleAt=p+(1.51-float(i))*ray;
    vec2 uv=vec2(.093*sampleAt.z+.048*sampleAt.x,.084*sampleAt.y-.029*sampleAt.z)+drift;
    vec4 cloud=texture2D(polarMap,uv);
    vec2 rayUV=vec2(.093*sun.z+.048*sun.x,.084*sun.y-.029*sun.z);
    float shadow=texture2D(polarMap,uv+.37*rayUV).a;
    vec2 strand=vec2(.221*sampleAt.x-.113*sampleAt.z,.286*sampleAt.y+.157*sampleAt.z);
    vec4 swirl=texture2D(polarMap,strand+vec2(.093,-.467)*t+.056*(cloud.ag-.5));
    float water=.42*cloud.a+.18*cloud.g+.22*swirl.g+.18*swirl.a;
    float density=smoothstep(.283,.701,water+.154*tuft-.134*f);
    float extinction=air*density*lengthStep*4.68;
    float beam=exp(-1.59*shadow*(.67+air-.42*f));
    float edge=smoothstep(.334,.712,.51*swirl.r+.28*cloud.r+.21*swirl.g);
    float radiance=.041+.092*f+.376*edge+1.42*beam*beam+.43*incident;
    vec3 scatter=vec3(.69,.831,.925)*radiance+vec3(.022,.066,.076)*(1.-beam);
    float attenuation=exp(-extinction);
    scattered+=transmittance*(1.-attenuation)*scatter;
    transmittance*=attenuation;
  }
  return vec4(scattered/max(.001,1.-transmittance),1.-transmittance);
}
void main(){
  if(emitter.x<.002)discard;
  float s=run.x,f=run.y,layer=run.w;
  float t=waterClock.y;
  float elevation=emitter.y;
  vec3 V=normalize(cameraPosition-at);
  float rim=pow(max(dot(-V,sun),0.),6.);
  float a=emitter.x;
  vec3 colour;
  if(layer<.5){
    // Film coordinates travel with a parcel of water. Advection along
    // the sheet depends on time of flight, including acceleration.
    float age=run.z;
    vec2 spool=vec2(s*.083+.003*t,.16*f+.51*age-.591*t);
    vec4 broad=texture2D(polarMap,spool);
    vec2 streak=vec2(s*.227-.012*t,.12*f+.573*age-.618*t)+.043*(broad.ga-.5);
    vec4 thin=texture2D(polarMap,streak);
    vec4 rope=texture2D(waterMap,streak*vec2(2.,1.5)+.016*(thin.ag-.5));
    vec4 micro=texture2D(polarMap,streak*vec2(3.,4.)+.117*(thin.ga-.5)+t*vec2(.009,-.05));
    float strands=.42*thin.a+.24*thin.r+.17*rope.b+.17*broad.g;
    float body=.51*broad.a+.32*broad.g+.17*thin.g;
    float ends=smoothstep(.17,.82,.47*strands+.53*body);
    float solid=smoothstep(.13,.66,body+.21*thin.r-.085*f);
    float glass=smoothstep(.29,.77,.42*broad.a+.31*thin.g+.27*micro.g);
    float pour=smoothstep(.34,.78,.52*strands+.29*body+.19*rope.r);
    float torn=1.-smoothstep(.18+.21*ends,.34+.64*ends,f);
    a*=mix(torn,.952+.054*solid,emitter.w)*(.812+.197*solid+.146*pour-.096*glass);
    a*=1.-smoothstep(.74,.971,f)*mix(1.,.978,emitter.w);
    #ifdef SHEET_DEPTH
    if(a*emitter.z<.153)discard;
    gl_FragColor=vec4(0.);
    return;
    #endif
    // The glass between the streaks keeps a blue-green tint.
    float shine=smoothstep(.426,.794,.38*thin.r+.22*micro.b+.27*broad.g+.13*rope.b);
    vec3 clear=vec3(.018,.123,.126)*(.34+body+1.11*glass)+vec3(.054,.12,.12)*rim;
    clear+=vec3(.071,.143,.137)*micro.g*glass;
    vec3 white=mix(vec3(.169,.352,.395),vec3(1.06,1.18,1.21),.13+.47*pour+.46*micro.g);
    float turbidity=.19*thin.r+.13*micro.r+.17*broad.g+.32*shine+.49*emitter.w*f*f;
    colour=mix(clear,white,smoothstep(.06,.84,turbidity));
    colour+=vec3(.29,.48,.51)*shine*smoothstep(.37,.94,thin.a);
    float tendon=1.-smoothstep(.012,.089+.19*thin.a,f);
    vec3 blade=mix(vec3(.161,.334,.382),vec3(1.13,1.31,1.42),
      smoothstep(.24,.78,.52*broad.g+.33*thin.r+.15*micro.g));
    colour=mix(colour,blade,tendon*.86);
  }else{
    // Co-moving vortices shear the low mist, tearing filaments off its
    // upper surface. Each shell occupies a different strip in world space.
    vec2 material=vec2(.089*s+.273*layer,.283*f-.046*s+.31*layer)+t*vec2(-.054,-.171);
    vec4 cloud=texture2D(polarMap,material);
    vec4 lace=texture2D(polarMap,2.*material+.11*(cloud.ga-.5)+vec2(.023,-.079)*t);
    float air=.56*cloud.a+.29*cloud.g+.15*lace.g;
    float grain=.33*lace.g+.42*cloud.g+.25*lace.r;
    float tuft=smoothstep(.19,.8,.73*air+.27*grain+.096*(elevation-.5));
    float soft=1.-smoothstep(.05+.19*tuft,.59+.41*tuft,f);
    float shade=.45*grain+.43*air+.12*f;
    float opacity=soft*(1.18+2.46*tuft+.99*grain)*(1.-.76*f)*smoothstep(.037,.218,f);
    colour=mix(vec3(.114,.282,.314),vec3(1.36,1.44,1.59),smoothstep(.208,.676,shade));
    float density=1.-exp(-opacity);
    if(seaDetail>.5){
      vec4 mist=mistVolume(V,cloud.ag-.5,tuft,soft);
      density=mix(density,mist.a,.83);
      colour=mix(colour,mist.xyz,.761);
    }
    a*=density;
  }
  if(a<.003)discard;
  colour+=lightTint*(.53*rim+.024)*(.46+.54*a);
  colour*=mix(vec3(1.),vec3(1.1,.557,.358),gold)*(1.-.33*marine);
  gl_FragColor=vec4(colour,min(.985,a));
}`

export function fallingWater(guide,uniforms,start){
  const verts=[],indices=[]
  let economy=0,sheet=0
  // The two quality tiers share geometry up to the extra impact fan.
  for(const [layer,columns] of [[0,16],[2,8],[1,8]]){
    for(let row=1;row<=560;row++)for(let j=0;j<=columns;j++){
      const i=verts.length/3
      if(row>1&&j)indices.push(i-columns-2,i-columns-1,i-1,i-1,i-columns-1,i)
      verts.push(j/columns,start+row,layer)
    }
    if(layer===0)sheet=indices.length
    if(layer===2)economy=indices.length
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setIndex(indices)
  const m=new T.ShaderMaterial({uniforms,vertexShader:guide+wallV,fragmentShader:wallF,
     transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const curtain=new T.Mesh(geometry,m)
  curtain.frustumCulled=false
  curtain.renderOrder=3
  curtain.userData.economy=economy
  // Mist and droplets must blend before the depth of the transparent
  // film is committed. Otherwise clouds composited after the scene can
  // appear in front of a breaking sheet. Reuse the same GPU buffers.
  const edge=new T.BufferGeometry()
  edge.setAttribute('position',geometry.attributes.position)
  edge.setIndex(geometry.index)
  edge.setDrawRange(0,sheet)
  const close=new T.Mesh(edge,new T.ShaderMaterial({
    defines:{SHEET_DEPTH:1},uniforms,vertexShader:guide+wallV,fragmentShader:wallF,
    side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:true,colorWrite:false
  }))
  close.frustumCulled=false
  close.renderOrder=12
  curtain.add(close)
  return curtain
}

// Spherical drops have streaks along their screen-space motion. A much
// smaller population tracks parcels of entrained air. Their changing
// cross-section is sampled in the same moving frame as the ballistic sheet.
export const sprayVertex=`
attribute vec4 seed;
uniform float pixels,seaDetail;
uniform vec3 board;
varying vec4 data;
varying vec4 motion;
varying vec2 offset;
void main(){
  Cross r=readRow(int(position.y));
  float z=r.z+waterPhase.x,t=waterClock.x;
  float world=r.z+waterPhase.y;
  float wind=1.-step(.294,seed.z);
  float lip=step(.294,seed.z)*(1.-step(.649,seed.z));
  float surf=step(.649,seed.z);
  float cloud=step(.822-.162*wind,seed.y);
  float raw=smoothstep(.48,.92,r.surf);
  Throw c=release(r,shape(r,1.));
  float alpha=raw*(wind+lip+surf*c.splash);
  if(alpha<.002||seed.w>.64+.37*seaDetail){
    gl_PointSize=1.;gl_Position=vec4(2.,2.,2.,1.);return;
  }
  // Re-use the small seed group at each world row with a different phase.
  // Rates span whole cycles of the 1,000 s clock, even after a long ride.
  float jitter=sin(.917*z+84.64*seed.z+1.18*sin(1.117*z+47.19*seed.x));
  float angle=6.283185*fract(seed.y+world*.151+.31*jitter);
  float along=cos(angle),f=sin(angle);
  float rate=.732+round(seed.w*1324.)*.001;
  float u=fract(seed.x+waterClock.y*rate+world*.237+.48*jitter);
  float age=u/rate;
  float gust=.5+.29*sin(z*.359+t*1.16)+.16*sin(z*.91-t*.581);
  float launch=clamp(.29+.42*c.wind+.46*gust,.08,1.13);
  float size=.0027+.0136*seed.w*seed.w;
  float diffuse=0.;
  vec3 p,v;
  if(wind>.5){
    // Loose spindrift shears off the top even when the leading edge
    // has already folded. The particles separate and catch the wind.
    // When the barrel closes, the visible crest is on the *outer*
    // surface. Emitting at the inner ceiling would form a straight
    // column of droplets down the middle of the tube.
    float overhang=clamp((r.span-3.108)/max(.001,r.span-2.61),0.,1.);
    p=shape(r,1.+.5*overhang);
    float top=p.y;
    float pressure=smoothstep(1.14,1.87,r.span);
    v=vec3(1.32+2.73*launch+1.78*f,2.39+3.23*launch+1.72*along,3.58+1.61*along);
    v.y+=.33*sin(z*.36-t*1.117);
    p+=age*v;
    p.y-=4.905*age*age;
    v.y-=9.81*age;
    alpha*=pressure*(.31+1.11*launch);
    alpha*=mix(1.,smoothstep(-.16,.18,p.y-top),overhang);
    diffuse=.93;
    if(cloud>.5)size=.31+.76*seed.w+1.03*u;
  }else if(lip>.5){
    // Separate thick and thin portions across the free surface.
    float reach=min(1.,u*(.911+.34*seed.w));
    p=curtain(c,reach);
    float drag=1.+.536*reach*c.duration;
    v=vec3(c.speed.x/(drag*drag),c.speed.y-reach*c.duration*9.81,0.);
    vec3 spread=vec3(f*1.35-.56*launch,.41+1.28*along,1.39*sin(2.*angle));
    p+=spread*(.096+u*(.37+seed.w*.52));
    p.y+=.426*u*(1.-u);
    v+=spread;
    alpha*=.52+.56*launch;
    diffuse=.3+reach*.21;
    if(cloud>.5)size=.133+.63*seed.w+.274*u;
  }else{
    p=vec3(landX(bulkRelease(r)),r.tide+.04,r.z);
    p.x+=.56*jitter;
    float jet=smoothstep(.69,1.,seed.x)*(1.-cloud);
    float energy=(2.26+2.71*launch+2.68*seed.w+2.19*jet)*(.78+.32*r.crash);
    v=vec3(3.17*f+.94*along,energy-.85*f,1.66+.42*launch+2.37*along);
    p+=age*v;
    p.y-=4.905*age*age;
    v.y-=9.81*age;
    alpha*=.92+.51*launch;
    diffuse=1.;
    if(cloud>.5)size=.291+.779*seed.w+.43*u;
  }
  p.x+=.069*f;p.z+=.117*along;
  vec4 q=viewMatrix*vec4(p,1.);
  float dist=max(.16,-q.z);
  alpha*=smoothstep(.004,.094,u)*(1.-smoothstep(.36,.99,u));
  float cutoff=mix(.405,.924,seaDetail);
  alpha*=smoothstep(.28,1.24,dist)*(1.-smoothstep(44.*cutoff,77.*cutoff,dist));
  alpha*=1.-smoothstep(13.,26.,r.z-board.z);
  alpha*=smoothstep(-.14,.127,p.y-r.tide);
  vec3 delta=mat3(viewMatrix)*v;
  vec2 dir=delta.xy+q.xy*(delta.z/dist);
  float speed=length(dir);
  float stretch=mix(1.+min(3.31,speed*.309),1.,cloud);
  float px=pixels*size*stretch/dist;
  gl_PointSize=clamp(px,1.,mix(18.,218.,cloud));
  gl_Position=projectionMatrix*q;
  alpha*=mix(smoothstep(.19,1.12,px),.47+.53*diffuse,cloud);
  float lit=clamp(.27+.41*launch+.32*along+.2*u+.13*seed.w,0.,1.);
  data=vec4(alpha,cloud,lit,u);
  motion=vec4(normalize(dir+vec2(.0001)),stretch,diffuse);
  offset=vec2(seed.x+world*.187+u*.076,seed.z+u*.114);
}`
export const sprayFragment=`
uniform sampler2D polarMap;
uniform float gold,marine;
varying vec4 data;
varying vec4 motion;
varying vec2 offset;
void main(){
  vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.);
  float a=data.x;
  float l=data.z;
  float d=length(p);
  if(d>.495||a<.003)discard;
  vec2 q=vec2(dot(p,motion.xy),dot(p,motion.yx*vec2(1.,-1.)));
  if(data.y>.5){
    vec4 m=texture2D(polarMap,offset+q*vec2(.196,.113));
    float air=.45*m.g+.33*m.a+.22*m.r;
    float density=smoothstep(.316,.819,air+.41*(.26-d));
    a*=smoothstep(.0,.267,.493-d)*density*(.243+.05*motion.w);
    l=.26*l+.61*air+.43*p.y;
  }else{
    float r=length(q*vec2(1.,motion.z));
    a*=.92*(1.-smoothstep(.153,.491,r));
  }
  if(a<.003)discard;
  vec3 scatter=mix(vec3(.082,.176,.221),vec3(1.44,1.57,1.65),l*l);
  scatter*=mix(vec3(1.),vec3(1.17,.62,.37),gold)*(1.-.35*marine);
  gl_FragColor=vec4(scatter,min(1.,a));
}`
