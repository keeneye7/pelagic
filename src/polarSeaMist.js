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
  vec2 lag;
  float impactX;
};
Throw release(Cross r,vec3 start){
  float z=r.z+waterPhase.x,t=waterClock.x;
  float wind=.5+.213*sin(.635*z+1.27*t)+.136*sin(1.41*z-.61*t)+.129*sin(.257*z-.327*t);
  vec2 tangent=normalize(vec2(r.width*cos(r.span)+r.shift*sin(r.span),
                                  max(.01,r.radius)*sin(r.span)));
  float lip=smoothstep(2.13,3.68,r.span);
  vec2 speed=vec2(-.69-7.51*lip*max(.03,-tangent.x),-.33-5.95*max(.0,-tangent.y));
  float spent=smoothstep(3.15,4.42,r.span);
  speed.y-=spent*(.64+.54*r.packet.z);
  float deep=smoothstep(2.81,3.67,r.span);
  float height=max(.04,start.y-r.tide);
  float rain=mix(.113+.782*wind*wind,height+.31,deep);
  float duration=(sqrt(speed.y*speed.y+19.62*rain)+speed.y)/9.81;
  // A pitching lip overtakes the trough. Bound its run-out by the
  // height of the set to keep the plunging edge over open water.
  float runout=13.87+.67*r.packet.x+.517*r.packet.y+.318*r.packet.z;
  float along=(r.x-runout-start.x)*(.536+1./max(.49,duration));
  float releaseSpeed=.5*(along+speed.x-length(vec2(.71,along-speed.x)));
  speed.x=mix(speed.x,max(-16.8,releaseSpeed),smoothstep(2.88,3.42,r.span));
  float entering=smoothstep(3.11,3.79,r.span);
  float landed=smoothstep(3.02,3.79,r.prior);
  float splash=mix(entering,landed,.641);
  vec2 lag=arc(r,r.prior)-arc(r,r.span);
  lag=lag/(1.+abs(lag)*vec2(.24,.36));
  float reached=start.x+speed.x*duration/(1.+.536*duration);
  float impact=mix(r.x-runout,reached,smoothstep(3.26,3.71,r.span));
  return Throw(start,speed,duration,splash,wind,lag,impact);
}
// Smooth footprint on the trough. The small-scale folds of an
// airborne sheet do not survive the shock at the foot of the fall.
Throw bulkRelease(Cross r){
  return release(r,vec3(arc(r,r.span)+vec2(r.x,0.),r.z));
}
float landX(Throw c){
  return c.impactX+.36*(c.wind-.5);
}
vec3 curtain(Throw c,float f){
  float time=c.duration*f;
  vec2 delta=c.speed*time-vec2(0.,4.905*time*time);
  // The pitching edge slows laterally as it breaks up in the wind.
  delta.x/=1.+.536*time;
  // Water partway through its fall left a different crest position.
  // The impact line already contains the final displacement.
  delta+=c.lag*(min(1.,time/.79)*(1.-f)*1.12);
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
    float earlier=mix(r.span,r.prior,min(1.,flight/.79));
    float pressure=smoothstep(2.37,3.21,earlier);
    alpha*=smoothstep(1.51,2.61,r.span)*(1.-smoothstep(.31+.26*pressure,.54+.58*pressure,f));
  }else if(layer>2.5){
    // A low-pressure side of the jet peels into slender, independently
    // accelerating fingers. The air between them catches the sun.
    float gust=sin(2.67*t+.47*now+1.19*sin(.81*t-1.924*now));
    float reach=.29+.48*breeze+.16*c.wind+.091*gust;
    float theta=f*reach;
    p=curtain(c,theta);
    float force=smoothstep(0.,.3,f)*(.38+.78*breeze+.26*c.wind);
    float kick=.53+.24*gust+.28*sin(3.37*t+2.14*now+2.71*f);
    p.xy+=force*vec2(.23+.63*theta,-kick*(.157+1.37*theta));
    p.z+=force*.273*sin(2.39*t+3.17*now-2.21*f);
    flight=theta*c.duration;
    alpha*=smoothstep(1.87,2.63,r.span)*smoothstep(.0,.227,f)*
           (1.-smoothstep(.36,.99,f))*(.59+.64*breeze);
  }else{
    // Two curved fans on opposite sides of the impact line. Mist right
    // above the surface is dense and shadowed. High plumes break apart.
    float wing=layer<1.5?-1.:1.;
    p=vec3(landX(bulkRelease(r)),0.,r.z);
    float strike=smoothstep(.12,.87,c.splash);
    float surge=sin(.74*t+now*2.13+1.59*sin(.41*t-now*.817)+1.73*wing);
    float direction=wing*(.37+f*(.99+.46*c.wind))+.131*breeze;
    p.x+=direction+f*.314*surge;
    float height=1.38+1.86*c.wind+1.93*breeze+1.16*r.crash;
    height+=.921*surge+.26*sin(2.91*t-3.751*now+2.*f);
    p.y=r.tide-.36+height*f*(1.38-.411*f)*(.67+.36*strike);
    p.z+=f*(.23+.14*wing+.28*c.wind+.28*surge);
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

// One material straddles the curved crest and the ballistic curtain.
// age is negative before separation, then advances in flight seconds.
// Large rolling clear patches open between turbid, faster filaments.
export const jetMaterial=`
vec4 jetFilm(float s,float f,float age,float plunge,vec3 V){
  float t=waterClock.y;
  vec2 bodyUV=vec2(.019*s+.003*t,.113*(age-t)+.023*f);
  vec4 tide=texture2D(polarMap,bodyUV);
  vec2 slip=.035*(tide.ag-.5);
  vec2 spool=vec2(s*.068+.006*t,.074*f+.219*age-.236*t)+slip;
  vec4 broad=texture2D(polarMap,spool);
  vec2 streak=vec2(s*.193-.012*t,.141*f+.519*age-.594*t)+.043*(broad.ga-.5);
  vec4 thin=texture2D(polarMap,streak+slip);
  vec4 rope=texture2D(waterMap,streak*vec2(2.,1.5)+.019*(thin.ag-.5)+.027*(broad.ga-.5));
  vec4 micro=texture2D(polarMap,streak*vec2(3.,4.)+.112*(thin.ga-.5)+t*vec2(.009,-.05));
  float clear=smoothstep(.254,.757,.48*tide.a+.21*broad.g+.31*broad.a);
  float air=smoothstep(.23,.79,.37*broad.g+.22*broad.a+.23*thin.a+.18*micro.g);
  float sheet=.59*thin.a+.24*broad.g+.17*rope.b;
  float sweep=smoothstep(.172,.812,.43*sheet+.31*broad.a+.26*tide.g);
  float stringer=smoothstep(.327,.755,.49*thin.r+.31*rope.b+.2*micro.r);
  float body=.38*tide.g+.41*broad.a+.21*thin.g;
  float ends=smoothstep(.13,.843,.54*sheet+.46*body);
  float turbulence=.487*plunge*f*f;
  float edge=.17*thin.g+.29*air+.38*sweep+.18*rope.r;
  float torn=1.-smoothstep(.12+.31*ends,.33+.66*ends,f);
  float thick=smoothstep(.07,.77,.66*body+.34*sheet+.19*stringer-.13*f);
  float holes=smoothstep(.073,.33,body+.13*thin.r-.067*f);
  float opacity=mix(torn,.841+.16*thick,plunge)*(.91+.093*thick+.06*air);
  opacity=mix(1.,opacity*holes,smoothstep(.016,.46,f));
  opacity*=1.-smoothstep(.682,.977,f);
  #ifdef SHEET_DEPTH
  return vec4(0.,0.,0.,opacity);
  #else
  float rim=pow(max(.0,dot(-V,sun)),4.);
  float flare=smoothstep(.28,.822,.62*micro.b+.22*rope.b+.16*tide.g);
  vec3 deep=mix(vec3(.003,.073,.093),vec3(.039,.293,.324),clear);
  vec3 tint=mix(lightTint,vec3(1.),.28);
  vec3 glass=deep*(.67+.71*edge+.67*flare+.43*rim);
  glass+=tint*vec3(.116,.202,.251)*rim*(.39+.61*thin.g);
  float scattered=.13+.367*air+.284*edge+.197*micro.g;
  vec3 foam=mix(vec3(.071,.182,.219),vec3(1.17,1.26,1.31),smoothstep(.18,.781,scattered));
  float ribbon=smoothstep(.316,.984,.147*micro.r+.28*thin.g+.157*sweep+
                     .22*air+.41*stringer+turbulence-.124*clear);
  vec3 scatter=mix(glass,foam,ribbon);
  scatter*=.614+.317*tide.a+.31*air;
  float back=.176+.413*air+.91*rim;
  scatter+=tint*back*(.391*flare+.201*stringer)*(.43+.67*air);
  return vec4(scatter,opacity);
  #endif
}
vec3 sprayLight(vec3 colour,vec3 V,float a){
  float rim=pow(max(dot(-V,sun),0.),6.);
  colour+=lightTint*(.53*rim+.024)*(.46+.54*a);
  vec3 lowSun=colour*vec3(.861,.407,.351)+vec3(.36,.207,.133)*colour.g;
  return mix(colour,lowSun,gold)*(1.-.33*marine);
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
${jetMaterial}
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
    float density=smoothstep(.318,.771,water+.184*tuft-.181*f);
    float extinction=air*density*lengthStep*4.68;
    float beam=exp(-1.59*shadow*(.67+air-.42*f));
    float edge=smoothstep(.334,.712,.51*swirl.r+.28*cloud.r+.21*swirl.g);
    float radiance=.057+.183*f+.377*edge+1.21*beam*beam+.43*incident;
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
  float a=emitter.x;
  vec3 colour;
  if(layer<.5){
    vec4 film=jetFilm(s,f,run.z,emitter.w,V);
    a*=film.a;
    #ifdef SHEET_DEPTH
    if(a*emitter.z<.153)discard;
    gl_FragColor=vec4(0.);
    return;
    #endif
    colour=film.rgb;
  }else if(layer>2.5){
    float age=run.z;
    vec2 uv=vec2(.123*s+.026*t,.27*age+.137*f-.396*t);
    vec4 strand=texture2D(polarMap,uv);
    vec4 rope=texture2D(polarMap,uv*vec2(2.5,2.)+.047*(strand.ga-.5));
    vec4 drops=texture2D(polarMap,uv.yx*vec2(4.,6.)+.07*(rope.ga-.5));
    float fibre=.21*strand.r+.24*strand.g+.21*rope.g+.19*rope.r+.15*drops.r;
    float decay=smoothstep(.347,.714,fibre-.217*f);
    a*=decay;
    float scatter=.32*rope.g+.23*strand.g+.21*drops.r+.24*strand.a;
    colour=mix(vec3(.047,.25,.266),vec3(1.47,1.59,1.61),smoothstep(.26,.784,scatter));
  }else{
    // Co-moving vortices shear the low mist, tearing filaments off its
    // upper surface. Each shell occupies a different strip in world space.
    vec2 material=vec2(.089*s+.273*layer,.283*f-.046*s+.31*layer)+t*vec2(-.054,-.171);
    vec4 cloud=texture2D(polarMap,material);
    vec4 lace=texture2D(polarMap,2.*material+.11*(cloud.ga-.5)+vec2(.023,-.079)*t);
    float air=.56*cloud.a+.29*cloud.g+.15*lace.g;
    float grain=.33*lace.g+.42*cloud.g+.25*lace.r;
    float tuft=smoothstep(.19,.8,.73*air+.27*grain+.096*(elevation-.5));
    float soft=1.-smoothstep(.029+.157*tuft,.486+.51*tuft,f);
    float shade=.45*grain+.43*air+.12*f;
    float opacity=soft*(1.18+2.46*tuft+.99*grain)*(1.-.76*f)*smoothstep(.037,.218,f);
    colour=mix(vec3(.114,.282,.314),vec3(1.36,1.44,1.59),smoothstep(.208,.676,shade));
    float density=1.-exp(-opacity);
    if(seaDetail>.5){
      vec4 mist=mistVolume(V,cloud.ag-.5,tuft,soft);
      density=mix(density,mist.a,.83);
      colour=mix(colour,mist.xyz,.761);
    }
    a*=density*(.74+.26*tuft);
  }
  if(a<.003)discard;
  colour=sprayLight(colour,V,a);
  gl_FragColor=vec4(colour,min(.985,a));
}`

export function fallingWater(guide,uniforms,start){
  const verts=[],indices=[]
  let economy=0,sheet=0
  // The two quality tiers share geometry up to the extra impact fan.
  for(const [layer,columns] of [[0,16],[2,8],[1,8],[3,12]]){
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
uniform float pixels,seaDetail,mistRate;
uniform vec3 board,sun;
varying vec4 data;
varying vec4 motion;
varying vec2 offset;
void main(){
  Cross r=readRow(int(position.y));
  float z=r.z+waterPhase.x,t=waterClock.x;
  float world=r.z+waterPhase.y;
  float wind=1.-step(.248,seed.z);
  float lip=step(.248,seed.z)*(1.-step(.673,seed.z));
  float surf=step(.673,seed.z);
  float cloud=step(.764-.124*wind,seed.y);
  float raw=smoothstep(.48,.92,r.surf);
  // Keep individual droplets. Mist sprites occupy thousands of pixels
  // each and overlap within a few metres of the board. Sample a stable
  // subset of that population, before evaluating its ballistic path.
  if(raw<.001||seed.w>.64+.37*seaDetail||
     (cloud>.5&&fract(56.71*seed.x+29.37*seed.w)*mistRate>=1.)){
    gl_PointSize=1.;gl_Position=vec4(2.,2.,2.,1.);return;
  }
  Throw c=release(r,shape(r,1.));
  float alpha=raw*(wind+lip+surf*c.splash);
  if(alpha<.002){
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
  float burst=smoothstep(.24,.83,.49+.216*sin(.347*z-1.743*t)+
                         .197*sin(1.77*z+2.16*t)+.13*sin(3.51*z-3.17*t));
  float size=(.0037+.0147*seed.w*seed.w)*(.721+.962*burst);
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
    alpha*=pressure*(.38+.97*launch)*(1.+.36*burst);
    alpha*=mix(1.,smoothstep(-.16,.18,p.y-top),overhang);
    diffuse=.93;
    if(cloud>.5)size=.261+.843*seed.w+.72*u;
  }else if(lip>.5&&seed.z<.377){
    // Released from the inner arc while the lip pitches, not from a
    // fixed screen position. A short flight keeps these close to the rim.
    float near=smoothstep(2.16,3.72,r.span);
    float at=1.-(.112+.112*near)*(.49+.48*f+.091*jitter);
    float phi=r.span*at;
    p=shape(r,at);
    vec2 edge=normalize(vec2(r.width*cos(phi)+r.shift*sin(phi),
                            max(.01,r.radius)*sin(phi)));
    float fall=age*.667;
    vec2 slip=edge*(2.31+4.57*seed.w+1.34*c.wind)-.391*vec2(along,f);
    vec2 inward=vec2(-edge.y,edge.x);
    v=vec3(slip+inward*(.387+1.82*launch+1.73*burst),1.21+2.49*along);
    p+=fall*v;
    p.y-=4.905*fall*fall;
    v.y-=9.81*fall;
    alpha*=.26+.94*burst;
    diffuse=.49;
    if(cloud>.5)size=.176+.43*seed.w+.37*u;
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
    alpha*=.52+.37*launch+.771*burst;
    diffuse=.3+reach*.21;
    if(cloud>.5)size=.186+.57*seed.w+.237*u;
  }else{
    p=vec3(landX(bulkRelease(r)),r.tide+.04,r.z);
    p.x+=.56*jitter;
    float jet=smoothstep(.62,1.,seed.x)*(1.-cloud)*(.51+1.24*burst);
    float energy=(1.92+2.78*launch+2.24*seed.w+2.32*jet)*(.68+.28*r.crash+.47*burst);
    v=vec3(3.17*f+.94*along,energy-.85*f,1.66+.42*launch+2.37*along);
    p+=age*v;
    p.y-=4.905*age*age;
    v.y-=9.81*age;
    alpha*=.92+.51*launch;
    diffuse=1.;
    if(cloud>.5)size=.227+.727*seed.w+.58*u;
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
  float diameter=pixels*size/dist;
  float stretch=1.+min(3.67,speed*.354)*smoothstep(.52,2.3,diameter)*(1.-cloud);
  float px=diameter*stretch;
  gl_PointSize=clamp(px,1.38,mix(22.,198.,cloud));
  gl_Position=projectionMatrix*q;
  alpha*=mix(smoothstep(.179,.983,diameter),.48+.52*diffuse,cloud);
  float rim=pow(max(.0,dot(normalize(p-cameraPosition),sun)),3.46);
  float lit=clamp(.184+.36*launch+.33*along+.147*u+.31*seed.w,0.,1.);
  // The fragment shader rejects these uniformly invisible points, even
  // when a large sprite covers the entire near plane.
  if(alpha<.003){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;}
  data=vec4(alpha,cloud,lit+.497*rim+.217*burst,u);
  motion=vec4(normalize(dir+vec2(.0001)),stretch,diffuse);
  offset=vec2(seed.x+world*.187+u*.076,seed.z+u*.114);
}`
export const sprayFragment=`
uniform sampler2D polarMap;
uniform float mistRate;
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
    a*=smoothstep(.0,.247,.493-d)*density*(.367+.134*motion.w);
    // Preserve optical density for a stack of independent alpha layers.
    if(mistRate>1.)a=1.-pow(max(.0,1.-a),mistRate);
    l=.48*l+.416*air+.42*p.y;
  }else{
    float r=length(q*vec2(1.,motion.z));
    a*=.941*(1.-smoothstep(.19,.493,r));
  }
  if(a<.003)discard;
  vec3 scatter=mix(vec3(.082,.176,.221),vec3(1.44,1.57,1.65),l*l);
  scatter*=mix(vec3(1.),vec3(1.17,.62,.37),gold)*(1.-.35*marine);
  gl_FragColor=vec4(scatter,min(1.,a));
}`
