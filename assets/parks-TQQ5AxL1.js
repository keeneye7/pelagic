import{s as _,m as ee,c as C,e as te,k as q,q as H}from"./index-C-93jzJU.js";import{c7 as K,aK as oe,ar as ae,a6 as se,ch as ie,V as Y,M as Z,cl as re,ce as ne,F as le,al as V,c8 as L,cf as ce,e as de,g as X,aJ as fe,U as me,a3 as pe,a as ve,ak as Q,D as he,bC as ue,an as xe,c9 as ge,ca as W,S as R,a1 as be}from"./three-core-ySAVQypf.js";import{U as ye}from"./three-webgl-C4z0zTnS.js";function we([n,s],c){const l=new Uint8Array(c),i=n*s;if(l.length!==2*i||i>16777216)throw Error("Invalid relief dimensions");const e=new Uint16Array(i);for(let r=0;r<s;r++){let d=0;for(let f=0;f<n;f++){const t=f+n*r,x=l[t]|l[t+i]<<8;d+=x>>>1^-(x&1);const o=d+(r?e[t-n]:0);if(o<4e3||o>43e3)throw Error("Invalid altitude");e[t]=o}}return e}class Me{constructor(s,c,l){const[i,e,r]=s.grid;this.width=i,this.height=e,this.dx=r;const d=this.z=we(s.grid,l);for(let f=0;f<=c.length;f+=2){const t=c.sample(f,!0,!0),x=t.x/r+i/2,o=t.z/r+e/2,a=s.bridges.some(([m,v])=>f>m+4&&f<v-4);for(let m=Math.floor(o)-2;m<=Math.ceil(o)+2;m++)for(let v=Math.floor(x)-2;v<=Math.ceil(x)+2;v++){const p=(v-x)*r,b=(m-o)*r,w=p*t.dx-b*t.dn,u=p*t.dn+b*t.dx,h=Math.max(Math.abs(u)-3.48,0),g=1-_(1.44,4.27,Math.hypot(h,w));if(g<=0)continue;const y=m*i+v,k=(t.y+w*t.dy+u*t.bank-(a?.39:.242))*10;d[y]=Math.min(d[y],Math.round(ee(d[y],k,g)))}}}sample(s,c){const l=this.width,i=this.height,e=this.z,r=C(s/this.dx+l/2,0,l-1.001),d=C(c/this.dx+i/2,0,i-1.001),f=Math.floor(r),t=Math.floor(d),x=t*l+f,o=r-f,a=d-t;return .1*(o+a<1?(1-o-a)*e[x]+o*e[x+1]+a*e[x+l]:(o+a-1)*e[x+l+1]+(1-a)*e[x+1]+(1-o)*e[x+l])}texture(){const s=new K(this.z,this.width,this.height,oe,ae);return s.minFilter=s.magFilter=se,s.flipY=!1,s.needsUpdate=!0,s}}const A=64;function ze(n){const s=[],c=[],l=A/n;for(let e=0;e<=l;e++)for(let r=0;r<=l;r++){const d=s.length/3;s.push(r*n*4,0,e*n*4),r&&e&&c.push(d-l-2,d-1,d-l-1,d-l-1,d-1,d)}const i=new V;return i.setAttribute("position",new L(s,3)),i.setIndex(c),i}function ke(n,s,c){const l=s.width,i=s.height,e=s.z,r=[],d=A*4;for(let o=0;o<i;o+=A)for(let a=0;a<l;a+=A){let m=1/0,v=-1/0;for(let u=o;u<=Math.min(i-1,o+A);u++)for(let h=a;h<=Math.min(l-1,a+A);h++){const g=e[u*l+h]*.1;m=Math.min(g,m),v=Math.max(g,v)}const p=(a-l/2)*4,b=(o-i/2)*4,w=new ie(new Y(p,m-12,b),new Y(p+d,v+12,b+d));r.push({box:w,mat:new Z().makeTranslation(p,0,b)})}const f=[1,2,4,8,16].map(o=>{const a=new re(ze(o),c,r.length);return a.renderOrder=5+o,a.frustumCulled=!1,a.receiveShadow=!0,a.instanceMatrix.setUsage(ne),n.root.add(a),a}),t=new le,x=new Z;return function(a,m){a.updateMatrixWorld(),t.setFromProjectionMatrix(x.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse));for(const p of f)p.count=0;const v=[.57,.83,1.07,1.39][m];c.userData.resolution.value=v;for(const{box:p,mat:b}of r){if(!t.intersectsBox(p))continue;const w=a.position.x,u=a.position.z,h=Math.hypot(Math.max(0,p.min.x-w,w-p.max.x),Math.max(0,p.min.z-u,u-p.max.z))/v,g=h<625?0:h<1440?1:h<2860?2:h<4990?3:4,y=f[g];y.setMatrixAt(y.count++,b)}for(const p of f)p.instanceMatrix.needsUpdate=!0}}function Pe(n){const[,s,c]=n.grid,l=n.rivers[0].points,i=.3;let e=1/0,r=-1/0;for(const[o,a]of l)e=Math.min(e,o-i*a),r=Math.max(r,o-i*a);e-=88;const d=Math.ceil((r+88-e)/c),f=new Uint8Array(d*s);for(let o=1;o<l.length;o++){const[a,m,,v]=l[o-1],[p,b,,w]=l[o],u=p-a,h=b-m,g=1/Math.max(1e-4,u*u+h*h),y=a-i*m-e,k=p-i*b-e,j=Math.max(0,Math.floor((Math.min(y,k)-83)/c)),N=Math.min(d,Math.ceil((Math.max(y,k)+83)/c)),B=Math.max(0,Math.floor(s*.5-(Math.max(m,b)+75)/c)),P=Math.min(s,Math.ceil(s*.5-(Math.min(m,b)-75)/c));for(let z=B;z<P;z++){const D=(s*.5-z-.5)*c,U=e+i*D-a+c*.5,F=D-m;for(let S=j;S<N;S++){const I=S*c+U,M=Math.max(0,Math.min(1,(I*u+F*h)*g)),T=I-M*u,E=F-M*h,$=Math.sqrt(T*T+E*E)-(v+M*(w-v)),O=Math.round(255*(62-$)/76),J=S+z*d;O>f[J]&&(f[J]=Math.min(O,255))}}}const t=new K(f,d,s,fe,me);return t.magFilter=t.minFilter=pe,t.needsUpdate=!0,{tex:t,overlaps:(o,a,m)=>{const v=Math.floor((o+i*a-e)/c),p=Math.floor(s*.5+a/c);return v>=0&&v<d&&p>=0&&p<s&&62-f[p*d+v]*76/255<3.6+m},domain:new ve(e,i,1/(c*d),1/(c*s))}}const G=`
varying vec3 mapPoint;
varying vec2 surveyUV;
varying vec3 slopeNormal;
varying float concavity;
`,De=`
uniform highp usampler2D decimetres;
uniform vec2 mapSize;
uniform float resolution;
float terrain(ivec2 pos){
  ivec2 key=clamp(pos,ivec2(0),ivec2(mapSize)-1);
  return .1*float(texelFetch(decimetres,key,0).r);
}
float triangleAt(ivec2 p,int stepSize){
  ivec2 cell=(p/stepSize)*stepSize;
  vec2 f=vec2(p-cell)/float(stepSize);
  if(f.x+f.y==0.)return terrain(p);
  float b=terrain(cell+ivec2(stepSize,0));
  float c=terrain(cell+ivec2(0,stepSize));
  if(f.x+f.y<1.)return (1.-f.x-f.y)*terrain(cell)+f.x*b+f.y*c;
  float d=terrain(cell+ivec2(stepSize));
  return (f.x+f.y-1.)*d+(1.-f.y)*b+(1.-f.x)*c;
}
// Every vertex agrees on world-space radius. Finish morphing onto the
// coarser triangles before a neighbour can switch its index resolution.
// Even at 0.57x radius the overlap between bands exceeds a 256 m edge.
float lodHeight(ivec2 p,float r){
  if(r<357.)return terrain(p);
  int coarse=r<625.?2:r<1440.?4:r<2860.?8:16;
  float t=coarse==2?smoothstep(357.,625.,r):coarse==4?smoothstep(1120.,1440.,r):
          coarse==8?smoothstep(2170.,2860.,r):smoothstep(3780.,4990.,r);
  if(t>=1.)return triangleAt(p,coarse);
  float fine=triangleAt(p,coarse/2);
  if(t<=0.)return fine;
  return mix(fine,triangleAt(p,coarse),t);
}
`,Se=`
  vec2 plan=instanceMatrix[3].xz+position.xz;
  vec2 pix=plan*.25+mapSize*.5;
  ivec2 coord=ivec2(floor(pix+.5));
  float altitude=lodHeight(coord,distance(plan,cameraPosition.xz)/resolution);
  float west=terrain(coord-ivec2(1,0)),east=terrain(coord+ivec2(1,0));
  float north=terrain(coord-ivec2(0,1)),south=terrain(coord+ivec2(0,1));
  vec3 objectNormal=normalize(vec3(west-east,8.,north-south));
  slopeNormal=objectNormal;
  #if defined(YOSEMITE) || defined(ZION)
    // Compare the surveyed height at the vertex with an adjacent rock
    // rib. The occlusion datum must not rise and fall with a morphing LOD.
    float nativeHeight=terrain(coord);
    float nearBowl=(4.*nativeHeight-west-east-north-south)*objectNormal.y;
    float farBowl=4.*nativeHeight-terrain(coord-ivec2(7,0))-terrain(coord+ivec2(7,0))
                              -terrain(coord-ivec2(0,7))-terrain(coord+ivec2(0,7));
    concavity=clamp(.137*nearBowl+.019*farBowl*objectNormal.y,-1.,1.);
  #else
    concavity=clamp(.1*(4.*altitude-west-east-north-south),-1.,1.);
  #endif
  mapPoint=vec3(plan.x,altitude+position.y,plan.y);
  surveyUV=(pix+.5)/mapSize;
`,je=`
uniform sampler2D aerial,horizonMap,canyon,soil,cover,joints,scars,talus;
uniform float sandstone;
#ifdef ZION
uniform sampler2D northFork;
uniform vec4 forkDomain;
#endif
uniform vec3 direction;
vec3 layer(vec3 p,vec3 w){
  return w.x*texture2D(canyon,p.zy).rgb+w.z*texture2D(canyon,p.xy).rgb+
    w.y*texture2D(canyon,p.xz).rgb;
}
vec2 offsets(vec2 cell){
  vec3 seed=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
  seed+=dot(seed,seed.yzx+33.33);
  return fract((seed.xx+seed.yz)*seed.zy);
}
// Successive offsets along bedding retain the local mineral texture but
// displace repeated knots at a scale set in metres. All three gradients are
// those of the original face, independent of tile choice.
vec3 faultField(sampler2D tex,vec2 uv,vec2 domain){
  vec2 h=fract(domain);
  vec2 tile=floor(domain);
  float north=step(1.,h.x+h.y);
  vec2 center=tile+north;
  vec3 w=north>.5?vec3(h.x+h.y-1.,1.-h.y,1.-h.x):vec3(1.-h.x-h.y,h.x,h.y);
  w=pow(max(w,vec3(0.)),vec3(1.98));w/=max(.001,w.x+w.y+w.z);
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  vec3 a=textureGrad(tex,uv+offsets(center),dx,dy).rgb;
  vec3 b=textureGrad(tex,uv+offsets(tile+vec2(1,0)),dx,dy).rgb;
  vec3 c=textureGrad(tex,uv+offsets(tile+vec2(0,1)),dx,dy).rgb;
  return a*w.x+b*w.y+c*w.z;
}
#ifdef ZION
// A ledge has a soft underside and a narrower sunlit rim just above it.
// Fade unresolved beds and their reflected light together.
vec2 ledgePair(float turns,float span){
  float d=fract(turns+.5)-.5;
  float w=fwidth(turns);
  vec2 radius=span*vec2(1.,.60);
  vec2 reach=abs(vec2(d,d-span*.83));
  return (1.-smoothstep(vec2(0.),radius+min(w,.22),reach))*radius/(radius+w);
}
#endif
float stoneLight(vec3 c){return dot(c,vec3(.26,.649,.091));}
`,Ae=`
  vec3 skyMask=texture2D(horizonMap,surveyUV).rgb;
  vec3 photo=texture2D(aerial,surveyUV).rgb;
  float visibleSun=smoothstep(skyMask.r-.037,skyMask.r+.037,direction.y);
  float exposure=skyMask.g;
  float range=length(mapPoint-cameraPosition);
  float snowLine=smoothstep(1784.,2354.,mapPoint.y);
  vec3 N=normalize(slopeNormal);
  float climb=1.-N.y;
  vec3 w=pow(abs(N),vec3(3.19));
  w/=max(.001,w.x+w.y+w.z);
  float zion=sandstone;
  float wind=dot(mapPoint.xz,vec2(.00341,.01249));
  float rootHeight=mapPoint.y+3.749*sin(wind)+5.11*sin(.0124*mapPoint.x+.008*mapPoint.z);
  vec3 limestone=layer(vec3(mapPoint.x*.00683,rootHeight*.007317,mapPoint.z*.00709),w);
  float fault=stoneLight(limestone)-.176;
  float shiftX=mapPoint.x+.225*mapPoint.z+fault*14.;
  float shiftZ=mapPoint.z+.189*mapPoint.x-fault*8.;
  float rise=rootHeight+fault*22.+6.*sin(.0142*shiftX-.0213*shiftZ+.63*limestone.g);
  float elevation=rise+zion*9.43*sin(.0247*shiftX-.031*shiftZ+rise*.00621);
  float wallMask=smoothstep(.09,.392,climb);
  vec2 sideMix=pow(abs(N.xz),vec2(4.3));
  sideMix/=max(.0001,sideMix.x+sideMix.y);
  #ifdef YOSEMITE
    // The shorter set cuts across the upper slopes of the Three Brothers.
    vec2 east=vec2(mapPoint.z-.085*mapPoint.y+1.3*fault,rootHeight-.066*mapPoint.z)*vec2(.0063,.0068);
    vec2 south=vec2(mapPoint.x+.141*mapPoint.z+2.1*fault,rootHeight-.391*mapPoint.x)*vec2(.0058,.0061);
    vec3 fractured=texture2D(joints,east).rgb*sideMix.x+texture2D(joints,south).rgb*sideMix.y;
    vec3 dxJoint=texture2D(scars,east).rgb-.5;
    vec3 dzJoint=texture2D(scars,south).rgb-.5;
  #elif defined(ZION)
    // Long fractures cut across sandstone. A second, oblique projection
    // carries the much thinner laminae of an ancient dune slip face.
    vec2 valleyAxis=mapPoint.xz+vec2(.175,-.314)*mapPoint.zx;
    float datum=mapPoint.y+.014*mapPoint.x-.024*mapPoint.z;
    float shelfY=datum+1.84*sin(.008*valleyAxis.x)+.89*sin(.019*valleyAxis.y)+.68*fault;
    float crest=mapPoint.y+.216*valleyAxis.y+.064*mapPoint.x+
        5.2*sin(.019*mapPoint.x+.011*mapPoint.z)+.46*fault;
    vec2 east=vec2(valleyAxis.y-.082*datum+1.41*fault,shelfY-.058*mapPoint.z)*vec2(.00331,.00254);
    vec2 south=vec2(valleyAxis.x+.046*datum-1.27*fault,shelfY+.075*mapPoint.x)*vec2(.00371,.00263);
    vec3 fractured=texture2D(joints,east).rgb*sideMix.x+texture2D(joints,south).rgb*sideMix.y;
    vec3 dxJoint=texture2D(scars,east).rgb-.5;
    vec3 dzJoint=texture2D(scars,south).rgb-.5;
  #else
    vec2 east=vec2(shiftZ,elevation)*vec2(.0071,.0101);
    vec2 south=vec2(shiftX,elevation)*vec2(.0079,.0117);
    vec3 fractured=faultField(joints,east,east*.79)*sideMix.x+
      faultField(joints,south,south*.717)*sideMix.y;
    vec3 dxJoint=faultField(scars,east,east*.79)-.5;
    vec3 dzJoint=faultField(scars,south,south*.717)-.5;
  #endif
  vec3 chipped=vec3(dxJoint.r,dxJoint.g,0.)*sideMix.x+vec3(0.,dzJoint.g,-dzJoint.r)*sideMix.y;
  float exposed=fractured.r*.301+fractured.g*.61+fractured.b*.089;
  float bulge=dxJoint.b*sideMix.x+dzJoint.b*sideMix.y;
  vec3 sheets=layer(vec3(.0451*mapPoint.x,.068*elevation,.0487*mapPoint.z)+.21*limestone,w);
  vec3 gravel=texture2D(soil,mapPoint.xz*.197).rgb;
  float det=stoneLight(sheets);
  float dark=stoneLight(limestone);
  float grain=stoneLight(gravel);
  float intensity=stoneLight(photo);
  float bed=clamp(.35+.106*sin(.191*rise+1.28*det)+.076*sin(.739*elevation+6.17*dark)+.83*exposed,0.,1.);
  float pale=smoothstep(1644.,1991.,mapPoint.y+23.*det+139.*dark);
  float runnels=smoothstep(.14,.41,det+fault+.47*exposed);
  vec3 rust=mix(vec3(.313,.111,.055),vec3(.72,.396,.219),.64*bed+.33*pale);
  rust=mix(rust,vec3(.76,.642,.478),.59*pale);
  rust*=mix(vec3(.81,.677,.66),vec3(1.167,.978,1.),runnels);
  vec3 pluton=mix(vec3(.331,.324,.303),vec3(.612,.605,.562),.19+snowLine*.386+.36*bed);
  vec3 mineral=mix(pluton,rust,sandstone);
  float relief=clamp(.151+.817*dark+.93*det+1.077*exposed+.52*bulge,.176,1.573);
  vec3 cliff=mineral*relief*(1.+.284*fault);
  cliff*=mix(.593,1.211,smoothstep(.028,.4,intensity+.041*bed));
  cliff=mix(cliff,photo*1.083,(.186+.172*smoothstep(200.,1560.,range))*(1.-.731*wallMask));
  #ifdef YOSEMITE
    // Wide vertical joints and smaller flaking plates. Use the same rock
    // scan at two physical scales, with a fault oblique to the first.
    vec2 span=mapPoint.xz+vec2(.086,-.072)*mapPoint.y;
    vec2 split=vec2(span.x+.272*span.y,span.y-.271*span.x);
    split+=vec2(4.5,-5.)*fault;
    vec2 u=vec2(split.y,mapPoint.y-.178*split.y+fault*7.4)/vec2(565.,751.);
    vec2 v=vec2(split.x,mapPoint.y-.421*split.x-fault*10.)/vec2(592.,822.);
    vec3 plate=texture2D(joints,u).rgb*sideMix.x+texture2D(joints,v).rgb*sideMix.y;
    vec3 ribA=texture2D(scars,u,-.28).rgb;
    vec3 ribB=texture2D(scars,v,-.28).rgb;
    vec3 flake=ribA*sideMix.x+ribB*sideMix.y;
    // One extra sample towards the sun, roughly seven metres along
    // each projection. Recesses directly below a lip receive less sun.
    vec2 castA=vec2(direction.z,direction.y-.178*direction.z)*vec2(.0119,.00921);
    vec2 castB=vec2(direction.x,direction.y-.421*direction.x)*vec2(.0114,.00835);
    float over=sideMix.x*texture2D(scars,u+castA).b+sideMix.y*texture2D(scars,v+castB).b;
    float shelf=smoothstep(.113,.235,over-flake.b+.029*(1.-dot(direction,N)));
    float seams=stoneLight(plate);
    float cleft=1.-smoothstep(.026,.071,seams);
    float flakeDepth=1.-smoothstep(.337,.527,flake.b);
    float recess=smoothstep(.043,.862,-concavity);
    // Dark crustose lichen on seasonally wet runnels. The flow follows
    // gravity across ledges, independent of the tilt of the joint set.
    vec2 flow=vec2(mapPoint.x-.183*mapPoint.z,mapPoint.z+.193*mapPoint.x);
    flow+=vec2(4.,-4.55)*fault+vec2(-.66,.53)*bulge;
    vec2 aEast=vec2(flow.y,mapPoint.y)/vec2(197.,1790.);
    vec2 aSouth=vec2(flow.x,mapPoint.y)/vec2(233.,1670.);
    float trail=stoneLight(texture2D(canyon,aEast).rgb*sideMix.x+texture2D(canyon,aSouth).rgb*sideMix.y);
    float capillary=stoneLight(texture2D(joints,aEast*vec2(2.321,1.29)).rgb*sideMix.x+
      texture2D(joints,aSouth*vec2(2.62,1.53)).rgb*sideMix.y);
    float rain=smoothstep(.214,.588,climb)*(1.-smoothstep(.119,.185,trail+.393*capillary-.021*recess+.024*bulge));
    float ledge=smoothstep(.176,.411,.67-flake.g)*smoothstep(.004,.207,.644-flake.b);
    float shadowEdge=smoothstep(.21,.41,.15-(dxJoint.g*sideMix.x+dzJoint.g*sideMix.y));
    float worn=smoothstep(.024,.082,exposed);
    float lip=clamp(.764*ledge+shadowEdge*(1.-.67*worn)+.92*shelf,0.,1.);
    float darkBand=1.-smoothstep(.102,.185,dark+.061*(seams-.133)-.018*recess);
    // Distinct fields of grey diorite and warm feldspar-rich granite.
    float mass=stoneLight(texture2D(canyon,(mapPoint.xy+mapPoint.z*vec2(.531,-.239)+plate.gb*49.)*.000879).rgb);
    float diorite=1.-smoothstep(.11,.14,mass+.012*bulge+.049*fault);
    float quartz=smoothstep(.213,.284,mass+.029*bulge+.056*fault);
    float slabMask=smoothstep(.092,.343,climb);
    vec3 granite=mix(vec3(.216,.175,.128),vec3(.371,.364,.348),
       clamp(.031+.23*snowLine+.34*flake.b+.312*darkBand+.246*bed+1.82*(plate.g-plate.r),0.,1.));
    granite*=clamp(.33+1.53*seams+1.63*exposed+1.47*det+.534*fault,.25,1.52);
    // Diagonal splitting and thin dark streaks break up larger patches.
    vec2 axis=vec2(mapPoint.x+.392*mapPoint.z,mapPoint.z-.392*mapPoint.x);
    vec2 track=mapPoint.y+axis*vec2(.415,-.393)+vec2(.372,-.281)*bulge;
    vec2 faultAxis=(axis+track*vec2(.164,.208)+vec2(1.2,-1.5)*fault)*vec2(.01421,.01981);
    vec2 centre=.24+.52*fract(floor(faultAxis)*vec2(.6721,.3837));
    vec2 reach=abs(fract(faultAxis)-centre);
    vec2 footprint=.017+fwidth(faultAxis);
    vec2 line=(1.-smoothstep(vec2(0.),min(footprint,vec2(.23)),reach))*.017/footprint;
    float joint=dot(line.yx,sideMix)*smoothstep(.066,.156,.22-seams)*smoothstep(.21,.51,climb);
    float peak=smoothstep(.65,.812,flake.b)*smoothstep(.166,.23,exposed);
    granite*=1.-joint*.86+peak*.217;
    float oxide=smoothstep(.137,.214,mass)*smoothstep(.121,.262,capillary);
    granite*=mix(vec3(1.),vec3(1.17,1.084,.987),oxide);
    granite*=mix(vec3(1.),vec3(.515,.579,.644),diorite);
    granite=mix(granite,granite*vec3(1.57,1.651,1.791),quartz);
    granite*=.764+.371*smoothstep(.035,.39,intensity);
    granite*=mix(vec3(1.),vec3(.766,.786,.84),darkBand);
    granite*=mix(vec3(1.),vec3(.188,.221,.249),rain);
    granite*=(1.-.19*recess)*(1.-.09*lip)*(1.-.126*flakeDepth)*(1.-.19*cleft);
    cliff=mix(cliff,granite,slabMask);
  #elif defined(ZION)
    // The exposed Kayenta slopes give way to much taller Navajo faces.
    // Model a dipping contact and local bleaching, not one global colour.
    float feet=1.-smoothstep(1380.,1480.,shelfY+47.*fault);
    float hollows=smoothstep(.031,.93,-concavity);
    float wall=smoothstep(.122,.30,climb);
    float bedX=valleyAxis.x*.61-valleyAxis.y*.81;
    vec2 benchUV=vec2(bedX+9.*sin(.023*mapPoint.z),shelfY)*vec2(.00268,.0134);
    vec3 ledges=texture2D(scars,benchUV).rgb;
    float strata=stoneLight(texture2D(joints,benchUV).rgb);
    float lamina=stoneLight(texture2D(canyon,vec2(mapPoint.x+mapPoint.z*.542,crest)*vec2(.0113,.0531)).rgb);
    float bedding=stoneLight(texture2D(canyon,vec2(mapPoint.z-mapPoint.x*.347,shelfY)*vec2(.0022,.0059)).rgb);
    float grind=.84*bulge+.51*(exposed-.134)+.52*(det-.133);
    float ledgeAlt=shelfY+.311*grind;
    vec2 major=ledgePair(ledgeAlt*.0347+.127*sin(ledgeAlt*.061)+.28*strata,.073);
    vec2 minor=ledgePair(ledgeAlt*.106+.236*sin(ledgeAlt*.131)+.73*bedding,.061);
    vec2 bands=ledgePair(crest*.278+.152*sin(crest*.717)+.43*lamina,.082);
    float dome=smoothstep(.091,.225,bedding+.153*bulge+.192*(dark-.157));
    vec2 lip=(major*.796+minor*.58)*(.34+.66*dome+.36*feet)+
      bands*(.881-.34*feet)*smoothstep(.078,.187,lamina);
    // Stains along vertical fissures cut through the dune beds.
    vec2 stain=valleyAxis+vec2(3.25,-1.71)*fault+vec2(-1.04,.737)*bulge;
    float streak=sideMix.x*stoneLight(texture2D(canyon,vec2(stain.y,datum)*vec2(.00421,.000748)).rgb)+
                 sideMix.y*stoneLight(texture2D(canyon,vec2(stain.x,datum)*vec2(.00407,.000791)).rgb);
    float stainMask=1.-smoothstep(.084,.143,streak+.051*bulge+.108*(exposed-.129)-.016*hollows);
    float ribs=1.-smoothstep(.02,.074,exposed);
    float wash=smoothstep(.264,.554,climb)*stainMask;
    // Check for a neighbouring lip between this point and the sun.
    vec2 alongSun=vec2(direction.x*.61-direction.z*.81,direction.y);
    float over=texture2D(scars,benchUV+alongSun*vec2(.0094,.0469)).b;
    float ledgeDark=1.-smoothstep(.287,.511,ledges.b);
    float recess=smoothstep(.119,.281,over-ledges.b);
    float capstone=smoothstep(.603,.789,ledges.b);
    float joint=1.-smoothstep(.021,.066,strata);
    float red=smoothstep(.071,.197,bedding+.514*(strata-.132)+.181*fault+.043*grind);
    float bleach=smoothstep(1552.,1786.,shelfY+381.*(bedding-.159)+174.*fault+67.*grind);
    vec3 ochre=mix(vec3(.222,.084,.046),vec3(.393,.187,.113),red);
    ochre=mix(ochre,vec3(.597,.489,.362),bleach);
    ochre=mix(ochre,vec3(.258,.096,.052),.63*feet*(1.-dome));
    ochre*=.84+.277*smoothstep(.047,.294,intensity);
    ochre*=mix(vec3(1.),vec3(.354,.472,.537),.637*wash+.129*ribs);
    float ledgeWeight=.371+.423*feet+.212*red;
    float layers=.91+.706*(exposed-.128)+.557*(strata-.134)+.834*(lamina-.143)
             +1.14*(det-.149)+.611*(dark-.148)+.359*bulge+.161*capstone;
    layers+=.399*lip.y-.186*lip.x-.153*joint*ledgeWeight-.112*ribs-.147*ledgeDark;
    cliff=ochre*clamp(layers,.22,1.682);
  #endif
  float forest=smoothstep(.109,.68,skyMask.b)*(1.-smoothstep(.11,.67,climb));
  float ground=(1.-smoothstep(.19,.63,climb))*(1.-.79*smoothstep(47.,203.,range));
  vec3 vegetation=texture2D(cover,mapPoint.xz*.125+gravel.rg*.068).rgb;
  vec3 soilTint=mix(vec3(.761,.579,.397),vec3(1.412,.893,.528),sandstone);
  vec3 dust=soilTint*(grain+.051)*(.82+dark*.64);
  vec3 meadow=mix(vec3(.268,.291,.123)*(.97+.61*grain),vegetation*.873,.633);
  meadow*=vec3(.83,.926,.694)*(.54+.56*skyMask.b+1.37*dark);
  vec3 clearing=mix(dust,meadow,forest);
  clearing*=.84+.213*sin(.071*mapPoint.x+.14*mapPoint.z+3.74*grain);
  vec3 distant=photo*(1.16+.386*det);
  distant=mix(distant,vec3(.051,.082,.045)*(.57+3.81*det),forest*.482);
  float talusWeight=1.-smoothstep(.047,.325,climb);
  vec3 scree=texture2D(talus,mapPoint.xz*.013+limestone.rg*.043).rgb;
  float moss=smoothstep(.13,.33,climb);
  float diagonal=smoothstep(.018,.39,climb+.16*det-.23*forest);
  distant=mix(distant,mix(vec3(.227,.187,.119),vec3(.369,.167,.078),sandstone)*(.48+1.73*stoneLight(scree)),diagonal*.817);
  #ifdef YOSEMITE
    float gravelFan=smoothstep(.024,.242,climb)*(1.-smoothstep(.32,.454,climb));
    float chip=clamp(.312+2.14*exposed+2.23*seams,.369,1.417);
    distant*=mix(vec3(1.),vec3(.915,.915,.942)*chip,gravelFan);
  #elif defined(ZION)
    // Pale angular debris and sparse darker shrubs on the lower fans.
    // The riparian colour still follows the survey on the valley floor.
    vec2 fork=vec2(mapPoint.x+forkDomain.y*mapPoint.z-forkDomain.x,mapPoint.z);
    float bankM=62.-76.*texture2D(northFork,fork*forkDomain.zw+vec2(0.,.5)).r;
    float terrace=1.-smoothstep(.124,.283,climb);
    float riparian=terrace*(1.-smoothstep(8.,51.,bankM+33.*fault+12.*grind));
    vec2 fanUV=mapPoint.xz+vec2(.81,-.94)*fault+vec2(-.163,.202)*grind;
    float stones=stoneLight(texture2D(talus,fanUV*.0423).rgb);
    vec2 facets=vec2(mapPoint.x+.238*mapPoint.z,mapPoint.z-.21*mapPoint.x+.48*mapPoint.y);
    float grit=stoneLight(texture2D(joints,facets*vec2(.0432,.0611)).rgb);
    float powder=stoneLight(scree);
    float turf=smoothstep(44.,187.,range);
    float apron=mix(smoothstep(.001,.065,climb),.696+.304*smoothstep(.002,.046,climb),turf)*
      (1.-smoothstep(.336,.47,climb));
    float runout=smoothstep(.104,.246,stones+.167*grind+.312*fault+.186*(grit-.142));
    float clump=stoneLight(texture2D(cover,fanUV*.0213).rgb);
    float green=smoothstep(.134,.661,skyMask.b+.21*hollows+2.84*(photo.g-photo.r)+.275*riparian);
    float root=.612*powder+.228*stones+.773*(clump-.123)+.055*green+.107*fault+.167*(grit-.14);
    float shade=stoneLight(texture2D(talus,fanUV*.013+limestone.rg*.043+direction.xz*.011).rgb);
    float shrubs=smoothstep(.158,.192,root);
    float boulder=clamp(.264+1.67*stones+1.18*powder+.34*grind+1.35*grit,.363,1.42);
    float steppe=smoothstep(.069,.62,green+.21*bulge);
    vec3 gravelBed=mix(vec3(.164,.075,.051),vec3(.346,.188,.124),runout);
    gravelBed*=boulder*(.859+.231*concavity+.259*lip.y-.16*lip.x);
    gravelBed=mix(gravelBed,cliff,.471*smoothstep(.093,.236,climb));
    vec3 sage=mix(vec3(.042,.034,.021),vec3(.064,.084,.036),steppe);
    sage*=clamp(.682+3.34*(clump-.092)+5.93*(powder-shade),.32,1.589);
    gravelBed*=1.-.342*smoothstep(.131,.175,shade+.078*(green-.4))*(.48+.52*steppe);
    float canopy=shrubs*(.795+.205*steppe)*smoothstep(14.,58.,range);
    gravelBed=mix(gravelBed,sage,canopy);
    float bar=bankM+9.79*(stones-.175)+9.431*(clump-.118)+1.521*bulge+7.12*fault;
    float wet=1.-smoothstep(.08,3.11,bar);
    float beach=(1.-smoothstep(1.06,6.63,bar))*terrace;
    vec3 sand=mix(vec3(.296,.195,.122),vec3(.069,.041,.024),wet);
    sand*=clamp(.239+3.43*stones+1.72*grit,.338,1.543);
    vec3 willows=mix(vec3(.092,.131,.036),sage,shrubs)*boulder;
    gravelBed=mix(gravelBed,willows,.686*riparian*(.46+.54*steppe));
    gravelBed=mix(gravelBed,sand,beach);
    distant=mix(distant,gravelBed,max(.883*apron,max(beach,.72*riparian)));
    clearing=mix(clearing,gravelBed,max(.61*apron,max(beach,.47*riparian)));
    distant*=clamp(.507+1.48*stones+.974*powder+.14*grind+.575*grit,.447,1.584);
    distant=mix(distant,sage,.617*turf*(1.-apron)*canopy);
    talusWeight=1.-smoothstep(.175,.363,climb+.022*grind);
  #endif
  vec3 valley=mix(cliff,distant,talusWeight);
  valley=mix(valley,clearing,ground*(1.-smoothstep(57.,179.,range))*(1.-.844*diagonal));
  valley*=1.+diagonal*(1.-wallMask)*(2.26*stoneLight(scree)-.42+.431*fault);
  valley=mix(valley,photo*smoothstep(.0,.29,intensity)*1.13,.247*(1.-wallMask)*smoothstep(48.,242.,range));
  float weathering=.943+.174*concavity-.109*max(0.,1.-7.41*dark);
  diffuseColor.rgb=clamp(valley*weathering,vec3(.011),vec3(.834));
`;function Ne(n,s,c,l,i){const e=new ce({roughness:.961,side:de});n.data.id==="yosemite"&&(e.defines.YOSEMITE=1);const r=n.data.id==="zion"?Pe(n.data):null;r&&(e.defines.ZION=1,n.onGravelBar=r.overlaps,e.addEventListener("dispose",()=>r.tex.dispose())),e.userData.underWoods=!0,e.userData.resolution={value:1};const[d,f]=n.data.grid;return e.onBeforeCompile=t=>{r&&(t.uniforms.northFork={value:r.tex},t.uniforms.forkDomain={value:r.domain}),t.uniforms.resolution=e.userData.resolution,t.uniforms.decimetres={value:s},t.uniforms.mapSize={value:new X(d,f)},t.uniforms.direction=n.U.sun,t.uniforms.sandstone={value:+(n.data.id==="zion")},t.uniforms.aerial={value:c},t.uniforms.horizonMap={value:l},t.uniforms.joints={value:i.joints},t.uniforms.scars={value:i.scars},t.uniforms.talus={value:i.talus},t.uniforms.canyon={value:i.rock},t.uniforms.soil={value:i.dirt},t.uniforms.cover={value:i.grass},t.vertexShader=G+De+t.vertexShader.replace("#include <beginnormal_vertex>",Se).replace("#include <begin_vertex>","vec3 transformed=position+vec3(0.,altitude,0.);"),t.fragmentShader=G+je+t.fragmentShader.replace("#include <map_fragment>",Ae).replace("#include <normal_fragment_maps>",`
        vec3 geometric=normalize(cross(dFdx(mapPoint),dFdy(mapPoint)));
        geometric=normalize(mix(N,geometric,smoothstep(.11,.62,climb)*.307));
        float micros=.61*det+.39*grain;
        #ifdef ZION
          micros=mix(micros,.367*grit+.387*stones+.36*powder,.707*apron);
        #endif
        vec3 a=dFdx(mapPoint),b=dFdy(mapPoint);
        vec3 ax=cross(b,geometric),az=cross(geometric,a);
        vec3 grad=(ax*dFdx(micros)+az*dFdy(micros))/max(.00008,abs(dot(a,ax)));
        vec3 bump=normalize(geometric+wallMask*1.616*chipped-grad*(.346+climb*2.86));
        #ifdef YOSEMITE
          // Build the normal in the local wall frame. Weight the two
          // oriented slopes before adding them to avoid a flip at a ridge.
          vec3 across=vec3(N.z,0.,-N.x)*inversesqrt(max(.0001,dot(N.xz,N.xz)));
          vec3 upSlope=cross(N,across);
          vec2 tangent=sideMix*vec2(-N.x,N.z);
          vec3 faultSlope=across*dot(tangent,vec2(ribA.r,ribB.r)-.49)+upSlope*(flake.g-.645);
          float h=dxJoint.g*sideMix.x+dzJoint.g*sideMix.y;
          vec3 edgeSlope=across*dot(tangent,vec2(dxJoint.r,dzJoint.r))+upSlope*(h-.12);
          vec3 shard=normalize(geometric+1.311*faultSlope+1.613*edgeSlope-1.93*grad);
          bump=normalize(mix(bump,shard,slabMask));
        #elif defined(ZION)
          vec3 across=vec3(N.z,0.,-N.x)*inversesqrt(max(.0001,dot(N.xz,N.xz)));
          vec3 riseDir=cross(N,across);
          float dip=dot(vec2(dxJoint.r,dzJoint.r),sideMix*vec2(-N.x,N.z));
          float shelf=ledges.g-.612+.49*lip.y-.328*lip.x;
          float tilt=dxJoint.g*sideMix.x+dzJoint.g*sideMix.y-.099;
          vec3 face=normalize(geometric+1.191*dip*across+riseDir*(.68*tilt+.847*shelf)-1.37*grad);
          bump=normalize(mix(bump-.472*apron*grad,face,wall));
        #endif
        normal=normalize(mat3(viewMatrix)*bump);
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=.083+.917*visibleSun;
        #ifdef YOSEMITE
          float pocket=clamp(.462*cleft+.207*flakeDepth+.375*recess+1.089*lip+.266*joint,0.,.969);
          reflectedLight.directDiffuse*=1.-slabMask*pocket;
          reflectedLight.indirectDiffuse*=1.-slabMask*.438*pocket;
        #elif defined(ZION)
          float pocket=clamp(.302*ribs+.372*hollows+.103*wash+.578*lip.x+.61*recess+ledgeWeight*(.329*joint+.381*ledgeDark),0.,.94);
          reflectedLight.directDiffuse*=1.-wall*pocket;
          reflectedLight.indirectDiffuse*=1.-wall*.359*pocket;
        #endif
        reflectedLight.directSpecular*=visibleSun*.191;
        reflectedLight.indirectDiffuse*=.433+.706*exposure;
        vec3 bounced=mix(vec3(.067,.083,.109),vec3(.184,.074,.044),sandstone);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounced*(1.-exposure);
      `)},e}const Fe=`
#include <common>
#include <fog_pars_fragment>
uniform sampler2D gravel,waterN;
uniform vec3 ray;
uniform float now;
varying vec3 local;
varying vec3 wPos;
void main(){
  vec2 uv=vec2(local.x*.411,local.y-.95*now);
  vec2 a=texture2D(waterN,uv*vec2(1.51,.324)+.51).rg-.5;
  vec2 b=texture2D(waterN,uv.yx*vec2(.17,.41)+vec2(-now*.044,now*.039)).rg-.5;
  float peat=texture2D(gravel,wPos.xz*.079).g;
  float rumble=texture2D(gravel,uv*vec2(.791,.041)+a*.021).g;
  vec3 V=normalize(cameraPosition-wPos);
  #ifdef NORTH_FORK
    // Anchor shallow bars to the river bed. Carry glints and broken
    // ribbons of white water downstream through the bends.
    float speed=smoothstep(.004,.063,local.z);
    vec2 drift=vec2(6.*local.x,local.y);
    float bar=texture2D(gravel,wPos.xz*.0226).g;
    float chop=texture2D(gravel,drift*vec2(.104,.067)-vec2(0.,.098*now)).g;
    float ripple=texture2D(gravel,vec2(.143*drift.x-.061*drift.y,.218*drift.y-.304*now)).r;
    float shoal=smoothstep(.53,1.06,abs(local.x)+.903*(peat-.131)+1.09*(bar-.131));
    float turbulence=smoothstep(.134,.301,peat+.169*speed+.038*shoal);
    // Transform along/across flow derivatives into a horizontal frame.
    vec2 along=dFdx(wPos.xz)*dFdy(local.x)-dFdy(wPos.xz)*dFdx(local.x);
    vec2 river=along*inversesqrt(max(.0000000001,dot(along,along)));
    vec2 crossFlow=vec2(-river.y,river.x);
    vec2 tilt=river*(1.61*(chop-.121)+.73*(ripple-.178)+a.y)+crossFlow*(a.x+.66*b.x+.63*(rumble-.12));
    vec3 normal=normalize(vec3(0.,1.,0.)+vec3(tilt.x,0.,tilt.y)*(.477+.422*turbulence));
    vec3 fall=reflect(-V,normal);
    float fres=pow(clamp(1.-dot(normal,V),0.,1.),4.2);
    float opening=smoothstep(.044,.471,fall.y+.321*(bar-.132)-.151*shoal+.346*(ripple-.16));
    vec3 pool=vec3(.024,.098,.079)*(.594+.85*bar+1.73*chop);
    vec3 stones=vec3(.235,.169,.084)*(.386+2.41*peat);
    vec3 base=mix(pool,stones,shoal*.864);
    vec3 wall=mix(vec3(.043,.062,.029),vec3(.228,.102,.063),smoothstep(.061,.203,bar));
    vec3 reflected=mix(wall,vec3(.413,.598,.751),opening);
    float glitter=pow(clamp(dot(fall,ray),0.,1.),234.);
    vec3 color=mix(base,reflected,.127+.545*fres)+1.92*glitter;
    float aeration=chop+.826*rumble+.458*ripple+.069*speed+.124*turbulence;
    float thread=smoothstep(.081,.19,.63*bar+.52*rumble-.36*chop);
    float white=smoothstep(.467,.641,aeration)*(.316+.476*turbulence)*(1.-.543*shoal)*(.463+.537*thread);
    color=mix(color,vec3(.747,.814,.745),white);
    color*=mix(vec3(.286,.184,.149),vec3(1.),smoothstep(.032,.693,ray.y));
    gl_FragColor=vec4(color,2.);
  #else
  vec3 normal=normalize(vec3(.38*a.x+.38*b.x,1.,.81*a.y+.61*b.y));
  float fres=pow(clamp(1.-dot(normal,V),0.,1.),4.);
  vec3 fall=reflect(-V,normal);
  float stone=step(.78,abs(local.x));
  vec3 deep=vec3(.017,.097,.092)*(.513+.947*peat);
  vec3 base=mix(deep,vec3(.524,.413,.292)*(.23+.97*peat),stone*.38);
  vec3 reflected=mix(vec3(.043,.081,.041),vec3(.44,.681,.901),smoothstep(.061,.33,fall.y+rumble*.16));
  float sparkle=pow(clamp(dot(fall,ray),0.,1.),492.);
  vec3 color=mix(base,reflected,.166+.76*fres)+sparkle*2.68;
  float slope=smoothstep(.027,.31,local.z);
  float white=clamp((.31+1.82*rumble+1.714*a.x+.68*b.x)*slope+.2*stone,.0,1.);
  gl_FragColor=vec4(mix(color,vec3(.748,.847,.889),white),2.);
  #endif
  #include <fog_fragment>
}
`;function Le(n,s){const c=te(902),l=[],i=[];for(const[d,f,t,x]of s)for(let o=0;o<Math.min(600,Math.max(124,x*2.51));o++){l.push(d,f,t);const a=Math.PI*2*c(),m=(.42+c())*Math.min(x*.109,26);i.push(Math.cos(a)*m,Math.sin(a)*m,c(),c())}const e=new V;e.setAttribute("position",new L(l,3)),e.setAttribute("seed",new L(i,4));const r=new Q({transparent:!0,depthWrite:!1,uniforms:{now:n.U.now},vertexShader:`
      attribute vec4 seed;
      varying float alpha;
      uniform float now;
      void main(){
        float k=fract(seed.z+now*(.13+.09*seed.w));
        vec3 q=position+vec3(seed.x*k+3.7*k*k,(1.-k)*(.82+seed.w)*8.+sin(k*3.14)*9.,seed.y*k);
        vec4 v=modelViewMatrix*vec4(q,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((1.+seed.w+k)*3864./max(-v.z,1.),1.,48.);
        alpha=.187*sin(3.141593*k);
      }`,fragmentShader:`
      varying float alpha;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.885,.913,.942,alpha*(1.-smoothstep(.02,.49,r)));
      }`});n.root.add(new ge(e,r))}function Be(n,s,c){const l=new Q({side:he,fog:!0,uniforms:{...ue.clone(ye.fog),now:n.U.now,gravel:{value:s.dirt},waterN:{value:s.normal},ray:n.U.sun},vertexShader:`
    #include <common>
    #include <fog_pars_vertex>
    attribute vec3 current;
    varying vec3 local;
    varying vec3 wPos;
    uniform float now;
    void main(){
      local=current;
      vec3 q=position;
      q.y+=.037*sin(now*3.42-current.y*1.387+current.x*2.121);
      wPos=q;
      vec4 mvPosition=modelViewMatrix*vec4(q,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,fragmentShader:Fe});n.data.id==="zion"&&(l.defines.NORTH_FORK=1);const i=[];for(const{points:e,falls:r}of n.data.rivers){const d=[],f=[],t=[];let x=0,o=null;for(let m=0;m<e.length;m++){const[v,p,b,w]=e[m],u=e[Math.max(0,m-1)],h=e[Math.min(m+1,e.length-1)],g=h[0]-u[0],y=h[1]-u[1],k=Math.hypot(g,y)||1,j=Math.max(0,u[2]-h[2])/k;r&&(j>1.16&&o===null?o=b:j<.32&&o!==null&&(o-b>26&&i.push([v,b+1.75,-p,o-b]),o=null)),x+=Math.hypot(v-u[0],p-u[1],b-u[2]);const N=r?_(.38,1.2,j):0,B=w*(1+N*.818),P=7;for(let z=0;z<P;z++){const D=z/(P-1)*2-1,U=N*(1.46+.291*Math.sin(x*.294)),F=v+(g*U+y*D*B)/k,S=-p+(-y*U+g*D*B)/k,I=r&&b>=1240?Math.max(b,c.sample(F,S)+.71*N):b,M=d.length/3;d.push(F,I-.383*_(.82,1,Math.abs(D)),S),f.push(D,x,j),z&&m&&t.push(M-P-1,M-P,M-1,M-1,M-P,M)}}const a=new V;a.setAttribute("position",new L(d,3)),a.setAttribute("current",new L(f,3)),a.setIndex(t),n.root.add(new xe(a,l))}i.length&&Le(n,i)}function Ue(n,s,c){const l=new Set,[i,e,r]=n.data.grid;n.root.traverse(d=>{const f=d.material;if(!f||f===s||!f.isMeshStandardMaterial||l.has(f))return;l.add(f);const t=f.onBeforeCompile,x=f.customProgramCacheKey();f.customProgramCacheKey=()=>x+"/canyon",f.onBeforeCompile=function(o,a){t.call(this,o,a),o.uniforms.surveyLight={value:c},o.uniforms.bounds={value:new X(1/(i*r),1/(e*r))},o.uniforms.solarAxis=n.U.sun;const m=`varying vec2 atlasCoord;
`;o.vertexShader=m+`uniform vec2 bounds;
`+o.vertexShader.replace("#include <project_vertex>",`
          #include <project_vertex>
          vec4 atHill=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            atHill=instanceMatrix*atHill;
          #endif
          atlasCoord=.5+(modelMatrix*atHill).xz*bounds;
        `),o.fragmentShader=m+`uniform sampler2D surveyLight;uniform vec3 solarAxis;
`+o.fragmentShader.replace("#include <opaque_fragment>",`
          vec2 skyView=texture2D(surveyLight,atlasCoord).rg;
          float passSun=smoothstep(skyView.x-.052,skyView.x+.052,solarAxis.y);
          outgoingLight*=mix(vec3(.27,.346,.443),vec3(1.),passSun)*(.81+.19*skyView.y);
          #include <opaque_fragment>
        `)}})}async function Te(n,s,c){const{data:l,route:i}=n,e="atlas/"+l.id+"-",r=async(u,h)=>{const g=c(await new W().loadAsync(H(e+u+".jpg")));return g.flipY=!1,g.anisotropy=4,h&&(g.colorSpace=R),g},d=u=>{const h=c(u.clone());return h.anisotropy=1,h.needsUpdate=!0,h},f=async(u,h=!1)=>{const g=c(await new W().loadAsync(H("art/"+u+".jpg")));return g.wrapS=g.wrapT=be,g.anisotropy=2,h||(g.colorSpace=R),g},[t,x,o,a,m]=await Promise.all([q(e+"height.bin"),q(e+"trees.bin"),r("surface",!0),r("sky",!1),f("gray_rocks_Diffuse")]),v=new Me(l,i,t),p=Ne(n,c(v.texture()),o,a,{...s,rock:d(s.rock),joints:d(s.basalt.face),scars:d(s.basalt.relief),talus:m}),b=ke(n,v,p),w=new Int16Array(x);return Be(n,s,v),{trees:w,heights:v,finish(){Ue(n,p,a)},update(u,h,g,y){b(y,h)}}}export{Te as landscape};
