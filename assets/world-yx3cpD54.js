const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./nyc-CRiZedEQ.js","./three-core-ySAVQypf.js","./index-C-93jzJU.js","./three-webgl-C4z0zTnS.js","./index-BiNxcjo_.css","./ferry-DdNqiiLU.js","./fountain-BZIEAvX6.js","./sakura-BgFpFju1.js","./brooklyn-bpMyezc1.js","./hangang-NwlL_EQ6.js","./asakusa-TK3VQRU_.js","./parks-TQQ5AxL1.js"])))=>i.map(i=>d[i]);
import{s as J,p as Mt,c as Se,m as Y,a as N,b as V,r as Zt,d as Xt,e as re,h as me,V as H,n as Ee,T as te,F as be,f as lt,g as Kt,i as kt,j as $t,A as Ht,_ as we,k as Jt,l as Qt,o as zt}from"./index-C-93jzJU.js";import{c7 as He,i as eo,a1 as It,a3 as Je,L as Qe,aL as to,cf as ie,D as ge,cp as Ut,S as oo,an as ke,av as ht,cg as Ft,al as Ne,c8 as ye,cr as no,V as le,g as et,P as ao,b as Ke,M as Ce,ak as Vt,am as Te,cB as so,C as Z,cl as qe,ce as Be,cC as ro,cD as mt,cm as ft,cb as io,ay as St,n as Ct,m as _t,ah as co,cc as lo,cE as fo,bx as uo,aJ as po,a as ho,cF as mo,cG as rt}from"./three-core-ySAVQypf.js";import"./three-webgl-C4z0zTnS.js";function go(){const t=new Uint8Array(262144);let e=1292392;const n=()=>((e=Math.imul(e,1664525)+1013904223>>>0)>>>8)/16777216,o=Float32Array.from({length:256*256},n),r=(f,u)=>o[(u&255)*256+(f&255)];function i(f,u,p,m){const l=f*p/256,d=u*m/256,c=Math.floor(l),w=Math.floor(d),x=(c+1)%p,g=(w+1)%m,z=l-c,b=d-w,v=z*z*(3-2*z),M=b*b*(3-2*b);return(r(c,w)*(1-v)+r(x,w)*v)*(1-M)+(r(c,g)*(1-v)+r(x,g)*v)*M-.5}const a=f=>Math.max(0,Math.min(255,128+255*f));for(let f=0;f<256;f++)for(let u=0;u<256;u++){const p=(u+256*f)*4,m=n()-.5,l=i(u,f,92,92)*.39+m*.47+(n()<.016?-.47:0),d=.41*i(u,f,5,5)+.38*i(u,f,14,14)+.33*i(u,f,37,37),c=.47*i(u,f,18,3)+.35*i(u,f,52,8)+.34*i(u,f,128,4)+.18*i(u,f,78,21),w=f>>4,x=u+16*(w&1),g=(x&31)+.5,z=(f&15)+.5,b=Math.min(g,32-g,z,16-z)+l*.93,v=r((x>>5&7)+121,w+98)-.5,M=b<1.02?.322:b<1.78?-.205:.54*v+l*.24+c*.129;t[p]=a(d+l*.42),t[p+1]=a(c),t[p+2]=a(M),t[p+3]=a(l)}const h=new He(t,256,256,eo);return h.wrapS=h.wrapT=It,h.generateMipmaps=!0,h.magFilter=Je,h.minFilter=Qe,h.anisotropy=2,h.needsUpdate=!0,h}function vo(){const t=new Uint8Array(32768);let e=7183;const n=()=>((e=Math.imul(e,1664525)+1013904223>>>0)>>>8)/16777216;for(let r=0;r<128;r++){const i=n(),a=n();let h=0;for(let f=0;f<128;f++){f%3===0&&(h=n());const u=(128*r+f)*2,p=.22*i+.45*h+.33*n();t[u]=p>.667?119+136*n():0,t[u+1]=255*(.411*a+.281*h+.308*n())}}const o=new He(t,128,128,to);return o.wrapS=o.wrapT=It,o.generateMipmaps=!0,o.magFilter=Je,o.minFilter=Qe,o.anisotropy=4,o.needsUpdate=!0,o}const xo=`
varying vec4 pane;
varying vec3 pointEN;
varying vec3 wallN;
uniform float dusk;
uniform vec3 bearingSun;

float lot(vec2 xy){
  vec3 h=fract(vec3(xy.xyx)*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float border(float d,float extent,float aa){
  return 1.-smoothstep(extent-aa,extent+aa,abs(d));
}
// Integrate a repeated strip across the screen footprint. Using a centred
// coordinate keeps this accurate even on towers with hundreds of floors.
float coverage(float q,float radius,float delta){
  float w=clamp(delta*1.47,.002,1.);
  vec2 edge=q+.5+w*vec2(-.5,.5);
  vec2 box=floor(edge)*(2.*radius)+clamp(fract(edge)-.5+radius,0.,2.*radius);
  return clamp((box.y-box.x)/w,0.,1.);
}
float opening(vec2 q,vec2 size,vec2 filterSize){
  vec2 a=1.-smoothstep(size-filterSize,size+filterSize,abs(q));
  return a.x*a.y;
}
#ifdef REFLECT_BLOCKS
uniform sampler2D roofline;
uniform sampler2D builtSurface;
uniform sampler2D roomPower;
uniform vec3 blockCentre;

// Trace the local roof-depth field with a progressively widening cone.
// Keep the fade tied to the viewer rather than snapped light-map cells.
float neighbour(vec3 ray,vec3 normalOut,float eyeDistance){
  float weight=1.-smoothstep(251.,439.,eyeDistance);
  if(weight<.001)return 0.;
  vec3 start=pointEN+vec3(normalOut.x,0.,normalOut.z)*2.34;
  float hit=0.,travel=4.8;
  for(int j=0;j<10;j++){
    vec3 p=start+ray*travel;
    vec2 uv=.5+(p.xz-blockCentre.xz)*vec2(1.,-1.)/1536.;
    float height=768.*(1.-textureLod(roofline,uv,0.).r);
    float edge=.78+.023*travel;
    float block=smoothstep(-edge,edge,height-p.y)*smoothstep(2.,7.,height);
    hit=max(hit,block*(1.-.00252*travel));
    travel=travel*1.389+2.13;
  }
  return weight*hit;
}

// A glass pane sees the warm horizon, upper clouds or the shaded wall
// opposite. Incidence and building height matter even at subpixel bays.
vec3 reflectionField(vec3 ray,vec3 n,float fresnel,float distanceEye,float tone,float azimuth){
  float altitude=clamp(ray.y+.00061*min(pointEN.y,200.),0.,1.);
  float sky=smoothstep(-.055,.16,altitude+.007-.126*azimuth);
  float bright=clamp(dot(ray,bearingSun),0.,1.);
  vec3 haze=mix(vec3(.73,.817,.908),vec3(.77,.421,.27),dusk*bright);
  vec3 dome=mix(vec3(.14,.332,.575),vec3(.172,.212,.334),dusk);
  vec3 cloud=mix(vec3(.889,.931,.963),vec3(.93,.649,.488),dusk);
  vec2 cloudUV=ray.xz*(.091/(.148+altitude));
  vec2 vapor=textureLod(builtSurface,cloudUV,3.1).rg;
  float high=smoothstep(.27,.715,vapor.x+.13*vapor.y+.17*bright);
  vec3 atmosphere=mix(haze,dome,smoothstep(.05,.536,altitude));
  atmosphere=mix(atmosphere,cloud,.63*high);
  vec3 shade=mix(vec3(.076,.117,.166),vec3(.197,.206,.219),tone);
  float blocked=neighbour(ray,n,distanceEye);
  // Dim rows across the street move in the opposite direction inside
  // the pane. The measured skyline controls where these reflections end.
  if(blocked>.01&&distanceEye<155.){
    vec3 wall=pointEN+ray*(14.73/max(.21,abs(dot(n,ray))));
    vec2 blockUV=vec2((wall.x+.69*wall.z)*.378,wall.y*.29);
    vec2 cell=fract(blockUV)-.5;
    vec2 filterSize=clamp(vec2(.008)*distanceEye,.011,.438);
    float windows=opening(cell,vec2(.342,.37),filterSize);
    float reflected=1.-smoothstep(32.,147.,distanceEye);
    shade*=1.+blocked*reflected*(.42-.919*windows);
    shade+=vec3(.148,.092,.047)*blocked*windows*reflected*
      smoothstep(.61,.88,textureLod(builtSurface,wall.xy*.046,3.).r);
  }
  vec3 view=mix(shade,atmosphere,sky*(1.-blocked*.903));
  view*=mix(vec3(.784,.91,1.064),vec3(.954,.868,.844),dusk*bright);
  vec3 tint=mix(vec3(.52,.831,1.182),vec3(1.16,.936,.795),tone);
  vec3 glint=vec3(1.45,1.162,.822)*pow(bright,189.)*(1.-blocked);
  return view*tint*(.296+.517*fresnel)+glint;
}
#endif
`,yo=`
  float kind=floor(pane.z+.5);
  float glazing=kind==2.?1.:0.;
  vec3 flare=vec3(0.);
  vec3 facadeColor=diffuseColor.rgb;
  float finishRough=abs(pane.w);
  vec3 surfaceSlope=vec3(0.);
  vec3 toEye=cameraPosition-pointEN;
  float fade=max(.001,length(toEye));
  vec3 eye=toEye/fade;
  vec3 flatN=wallN*inversesqrt(max(.00001,dot(wallN,wallN)));
  vec3 outward=flatN*(dot(flatN,eye)<0.?-1.:1.);
  vec3 ray=reflect(-eye,outward);
  float cosine=abs(dot(eye,flatN));
  float grazing=pow(1.-clamp(cosine,0.,1.),3.);
  vec3 across=vec3(-flatN.z,0.,flatN.x);
  across*=inversesqrt(max(.00001,dot(across,across)));
  vec2 st=abs(flatN.y)>.703?pointEN.xz:vec2(dot(pointEN,across),pointEN.y);
  // Evaluate derivatives before any distance-dependent branches.
  vec2 dx=dFdx(st),dy=dFdy(st);
  vec2 bayDx=dFdx(pane.xy),bayDy=dFdy(pane.xy);
  vec2 dp=max(abs(dx)+abs(dy),vec2(.001));
  vec2 fine=max(abs(bayDx)+abs(bayDy),vec2(.00025));
  float screenCell=max(fine.x,fine.y);
  float materialLOD=1.-smoothstep(.032,.278,max(dp.x,dp.y));

  if(kind>4.5){
    // A single stable parcel carries the colour and the structural rhythm
    // around corners. Distinct addresses keep tenancies independent.
    float addressID=floor((pane.z-kind)*512.+.5);
    float parcel=addressID/191.;
    float roof=max(.0,abs(pane.w)-pointEN.y);
    float office=1.-step(5.5,kind);
    float fluted=step(.527,parcel)*(1.-step(.736,parcel));
    float ribbons=step(.295,parcel)*(1.-step(.56,parcel));
    float masonry=step(5.5,kind)*(1.-step(7.5,kind));
    float brick=step(6.5,kind)*masonry;
    float home=step(7.5,kind);
    vec2 uv=pane.xy;
    vec2 address=vec2(addressID,13.)+floor(abs(flatN.xz)*131.+.5);
    vec2 grid=floor(uv),p=fract(uv)-.5;
    vec2 aa=clamp(fine*.547,.001,.48);
    float nearBay=1.-smoothstep(.094,.398,screenCell);
    float visibleBay=1.-smoothstep(.126,.538,screenCell);
    float visibleGroup=1.-smoothstep(.671,1.43,screenCell);
    float room=lot(floor(uv*vec2(.32,1.))+address);
    vec2 field=vec2(.043,.5);
    #ifdef REFLECT_BLOCKS
      // At arm's length sample one fixed address per room. Minified
      // windows share the same field, low-passed over the pixel's rays.
      vec2 occupancyUV=(mix(uv,grid+.5,nearBay)+address)/128.;
      field=textureGrad(roomPower,occupancyUV,bayDx*.0105,bayDy*.0105).rg;
    #endif
    float paneSeed=lot(grid+address*3.);
    float storey=lot(address+vec2(35.,grid.y));
    float riser=lot(address+vec2(grid.x,-41.));
    float tenant=mix(field.g,lot(floor(uv*vec2(.154,.34))+address+91.),visibleBay);
    float rowTint=(storey-.5)*visibleBay;
    float unitTint=(room-.5)*visibleBay;
    float cool=lot(vec2(addressID,17.));
    float curtainWall=office*step(.42,parcel);
    float family=3.+floor(parcel*4.499);
    float pilaster=border(fract(uv.x/family+.5)-.5,(.09+.179*home+.066*masonry+.275*fluted)/family,aa.x/family);
    float piers=pilaster*(.66+.34*step(.34,cool))*visibleGroup;
    float plinth=1.-smoothstep(.87,1.034,uv.y);
    float modules=6.+floor(11.*cool);
    float gap=border(fract((uv.y-.5)/modules+.5)-.5,.456/modules,aa.y/modules);
    float service=gap*step(.29,parcel)*office*step(19.,pointEN.y);
    float terminal=1.-smoothstep(.08,1.072+2.44*office+1.15*home,roof);
    service=max(service,terminal*.77);
    vec2 halfBay=vec2(.309+.043*parcel,.342-.079*parcel);
    halfBay+=vec2(.094,.023)*office+vec2(.038,.074)*curtainWall;
    halfBay+=vec2(.102,.027)*home+vec2(.04,.068)*brick;
    halfBay+=ribbons*vec2(.113,-.071)+fluted*vec2(-.035,.087);
    halfBay+=brick*vec2(-.087,-.09)*smoothstep(28.,64.,abs(pane.w));
    halfBay+=vec2(.061,.063)*plinth*(1.-office);
    halfBay=min(halfBay,vec2(.475,.438));
    float paneFraction=4.*halfBay.x*halfBay.y;
    float rowArea=coverage(p.y,halfBay.y,fine.y);
    float frame=coverage(p.x,halfBay.x,fine.x)*rowArea;
    // A floor can still subtend several scan lines after narrow
    // vertical bays have merged. Preserve its rhythm independently.
    float courses=(1.-visibleBay)*(1.-smoothstep(.391,.699,fine.y));
    paneFraction=mix(paneFraction,2.*halfBay.x*rowArea,.91*courses);
    float band=.069+.067*home;
    float courseShade=courses*(coverage(p.y+.489,band,fine.y)-2.*band);
    float stair=home*step(.753,cool)*step(.891,riser)*visibleBay;
    glazing=mix(paneFraction,frame,visibleBay)*(1.-.759*piers)*(1.-.787*service)*(1.-.854*stair);
    float seam=border(.5-abs(p.y),.019,aa.y);
    float down=border(p.y+halfBay.y+.016,.028,aa.y);
    float head=coverage(p.y-halfBay.y-.018,.032,fine.y);
    float sill=border(p.y+.464,.034,aa.y);
    float slab=coverage(p.y-.433,.068+.043*home,fine.y);
    float column=coverage(abs(p.x)-.477,.019+.042*office,fine.x);

    vec3 original=facadeColor;
    facadeColor*=mix(vec3(.865,.88,.937),vec3(1.082,.982,.861),parcel);
    facadeColor*=mix(.702,1.42,cool);
    vec3 clay=mix(vec3(.197,.082,.048),vec3(.464,.219,.109),cool);
    clay=mix(original*vec3(.893,.812,.656),clay,smoothstep(.105,.282,original.g));
    facadeColor=mix(facadeColor,clay,brick*.841);
    facadeColor*=1.+visibleBay*(.11*(riser-.5)-.21*seam-.182*slab-.29*head+.24*sill+.23*down);
    facadeColor*=1.+piers*mix(-.32,.43,cool)-.316*service;
    facadeColor*=1.+(.125-.287*parcel)*column*visibleBay+.13*rowTint;
    facadeColor*=1.-.232*exp(-.304*max(.0,uv.y));
    float nearShade=smoothstep(.43,1.7,uv.y);
    float shadeHeight=1.-.453*exp(-.036*max(.0,pointEN.y-2.));
    // Separate the masonry crown, occupied floors and shaded mechanical belt.
    float crown=(1.-smoothstep(.411,1.027,roof))*.68;
    float spindle=(.163+.384*fluted)*piers-.251*slab*ribbons*visibleBay;
    float layered=step(.473,storey)*.243-.084;
    float deckShading=border(p.y-.365,.058,aa.y)*home*visibleBay;
    facadeColor*=1.-.237*courseShade+spindle-.431*deckShading+layered*service*visibleBay+.071*column*visibleGroup;
    facadeColor*=mix(vec3(1.),vec3(.814,.832,.864),office);
    float copper=smoothstep(.722,.961,parcel);
    facadeColor+=vec3(.06,.045,.01)*copper*crown;
    facadeColor+=crown*vec3(.147,.152,.143);

    // The returns of a recessed window occlude the far jamb. Intersect
    // the view with its room box to keep the ceiling in perspective.
    vec2 slope=vec2(dot(eye,across),eye.y)/max(.18,cosine);
    vec2 recess=p-slope*mix(vec2(.064,.053),vec2(.021,.017),office);
    float reveal=frame*(1.-opening(recess,halfBay,aa))*nearBay;
    float rail=coverage(p.y+.071,.012,fine.y)+coverage(p.x,.014,fine.x);
    rail+=brick*coverage(abs(p.x)-.183,.0064,fine.x);
    rail+=home*coverage(p.y+.238,.017,fine.y);
    rail=min(rail,1.)*nearBay*(.856-.567*office);
    vec2 roomRay=-slope/halfBay*vec2(1.17,.89);
    vec2 startCell=p/halfBay;
    vec2 tSide=(1.-sign(roomRay)*startCell)/max(vec2(.0005),abs(roomRay));
    float tRoom=clamp(min(tSide.x,tSide.y),0.,1.);
    vec2 inside=startCell+tRoom*roomRay;
    float ceiling=smoothstep(.94,.998,inside.y);
    float fixture=ceiling*border(tRoom-.643,.141,.039+aa.y)*border(inside.x,.674,.058+aa.x);
    float inner=.269+.489*tRoom+.199*ceiling+.782*fixture;
    float blind=step(.439,room)*smoothstep(.47,.503,p.y+.63*room+.11*paneSeed);
    float halfShut=smoothstep(.54,.63,paneSeed);
    float shutters=smoothstep(.21,.78,room+.071*floor(p.x*2.))*halfShut;
    float paneLight=lot(floor(uv*vec2(.443,.92))+address+293.);
    float occupied=field.r*smoothstep(.542-.109*dusk,.783-.109*dusk,field.r);
    vec3 lamp=mix(vec3(1.61,.763,.348),vec3(.966,.933,.877),smoothstep(.34,.81,paneLight));
    lamp*=mix(.56,1.18,tenant);
    vec3 interior=lamp*occupied*(.051+.783*dusk*dusk)*(.32+.751*paneLight)*mix(.731,inner,nearBay);
    vec3 meanLamp=vec3(1.241,.804,.506)*(.013+.363*dusk*dusk)*field.r;
    interior=mix(meanLamp,interior,visibleBay);
    float covered=mix(.04,.98,blind);
    float blindBars=1.-.143*border(fract(uv.y*43.)-.5,.14,.083)*(1.-smoothstep(.005,.029,fine.y));
    interior*=mix(1.,.747*blindBars,covered*nearBay);

    float tone=mix(.52,parcel,.79);
    float falloff=mix(1.,.45+.6*tenant,visibleGroup);
    float mirror=.968+.481*(field.g-.5)+visibleBay*(.413*(paneSeed-.5)+.417*unitTint+.281*rowTint);
    vec3 glass=mix(vec3(.048,.069,.092),original,.176);
    glass+=shutters*vec3(.135,.114,.086)*visibleBay;
    glass*=mix(.65,1.24,cool)*falloff;
    glass+=vec3(.274,.256,.218)*blind*nearBay*.72;
    vec3 outside=vec3(.057,.094,.127);
    #ifdef REFLECT_BLOCKS
      float tangent=smoothstep(-.71,.94,dot(ray.xz,vec2(.86,.51)));
      vec3 paneRay=ray+visibleBay*(.008*(paneSeed-.5)*across+vec3(0.,.008*rowTint,0.));
      outside=reflectionField(paneRay,outward,grazing,fade,tone,tangent);
    #endif
    float silver=mix(.402,.879,cool)*(.713+.343*office+.127*curtainWall);
    float transom=coverage(.357-abs(p.y),.072,fine.y)*visibleBay;
    float sheet=coverage(abs(p.x)-.397,.032,fine.x)*nearBay;
    // A partial pull-down shade changes the contrast and colour at
    // individual windows without changing the reflected horizon.
    float canvas=smoothstep(.47,.81,paneSeed)*
      smoothstep(.47-aa.y,.517+aa.y,p.y+.761*room)*nearBay;
    outside*=1.-.32*transom-.146*sheet-.287*canvas;
    glass+=vec3(.124,.116,.096)*canvas;
    // A few open floors show lit ceiling strips or the dark ceiling
    // edge. Their apparent depth moves as the rider passes the building.
    float revealFloor=smoothstep(.027,.267,p.y+.033)*office;
    float lantern=occupied*office*(.52*fixture+.051*ceiling+.034)*(1.-canvas);
    interior+=nearBay*lantern*vec3(.669,.518,.374);
    outside*=1.-nearBay*(.185*revealFloor+.246*shutters+.122*ceiling);
    outside*=mix(vec3(1.),vec3(.624,.878,1.068),office*step(.74,parcel));
    outside+=vec3(.105,.133,.161)*unitTint*smoothstep(.53,.967,paneSeed)*visibleBay;
    outside*=mix(vec3(1.),mix(vec3(.497,1.057,1.24),vec3(1.26,.936,.74),cool),office*.83);
    flare=(outside*silver*mirror*falloff+interior)*glazing*(1.-rail)*(1.-.901*reveal);
    flare*=mix(.71,1.,nearShade)*(.67+.33*shadeHeight)*(1.-.489*courseShade);
    float trim=border(abs(p.x)-.278,.014,aa.x)*nearBay*masonry;
    flare+=vec3(.006,.008,.009)*trim*glazing;
    flare*=1.-.162*trim;
    float cc=step(.613,riser)*step(.634,paneLight);
    float unit=opening(p-vec2(.073,-.234),vec2(.103,.067),aa)*cc*visibleBay*masonry;
    float grille=border(fract(uv.y*47.)-.5,.217,.116)*(1.-smoothstep(.009,.023,fine.y));
    flare=mix(flare,vec3(.063,.067,.073)*(.61+.35*room)*(1.-.52*grille),unit);
    vec3 frames=mix(vec3(.028,.036,.041),original*.62,.49*office+.14*home);
    glass=mix(glass,frames,min(1.,rail+reveal));
    diffuseColor.rgb=mix(facadeColor,glass,glazing)*shadeHeight;
    diffuseColor.rgb*=1.-.656*reveal;
    finishRough=.663;
  }else if(kind>2.5&&kind<3.5){
    flare=facadeColor*(1.04+3.087*dusk);
    #ifdef REFLECT_BLOCKS
      float corner=smoothstep(.381,.524,max(abs(pane.x-.5),abs(pane.y-.5)));
      flare*=1.-.249*corner*(1.-smoothstep(.03,.29,screenCell));
    #endif
  }else if(kind>1.5&&kind<2.5){
    #ifdef REFLECT_BLOCKS
      vec3 field=reflectionField(ray,outward,grazing,fade,.475,.34);
      float weather=border(pane.x-.52,.42,.126)*border(pane.y-.5,.435,.114);
      flare=field*(.479+.246*abs(flatN.x))*(.261+.714*weather);
      diffuseColor.rgb*=.586;
    #endif
  }
  #ifdef REFLECT_BLOCKS
    // Keep the microdetail anchored to the wall in metres. Mipmaps filter
    // the four fields independently of the procedural panel-edge masks.
    if(materialLOD>.001&&pane.w>0.&&(kind<1.5||kind>3.5)){
      float vertical=1.-smoothstep(.24,.82,abs(flatN.y));
      float sides=vertical*(1.-smoothstep(.23,1.73,screenCell));
      float metal=step(.5,kind)*(1.-step(1.5,kind));
      float stone=1.-step(.5,kind);
      float ordinary=1.-step(4.5,kind);
      float roll=step(1.207,pane.z)*metal;
      float flange=step(1.016,pane.z)*metal*(1.-roll);
      float terracotta=step(6.5,kind)*(1.-step(7.5,kind));
      float sienna=smoothstep(.039,.098,facadeColor.r-facadeColor.g);
      float brick=vertical*max(terracotta,sienna*stone);
      vec2 stable=st+vec2(dot(pointEN,flatN)*.177,0.);
      vec2 broad=vec2(.159,.11),bondSize=vec2(.491,.764);
      vec4 macro=textureGrad(builtSurface,stable*broad,dx*broad,dy*broad)-.5;
      vec4 fleck=textureGrad(builtSurface,st*bondSize,dx*bondSize,dy*bondSize)-.5;
      vec2 small=textureGrad(builtSurface,stable*2.414,dx*2.414,dy*2.414).ra-.5;
      float stain=max(0.,macro.g+.29*macro.r);
      float dust=.438*fleck.r+.259*fleck.a+.371*small.x+.225*small.y;
      float noiseValue=dust+.62*macro.r;
      vec2 local=abs(pane.xy-.5);
      vec2 smoothEdge=max(.56*fine,vec2(.00008));
      vec2 lip=smoothstep(.47-smoothEdge,.5+smoothEdge,local);
      float edge=max(lip.x,lip.y)*ordinary;
      float farCorner=smoothstep(.354,.497,local.x)*ordinary;
      float leaks=.157+.35*farCorner+.42*max(.0,pane.y*ordinary-.31);
      float soil=max(.0,stain+.072)*leaks;
      float grime=mix(.13,.68,vertical)*stain+.041;
      float weather=1.+noiseValue*.579-soil-.396*grime;
      vec3 tint=vec3(.0);
      float depth=noiseValue*.113;
      if(stone>.5){
        // Formwork joints, recessed tie holes and a capillary tide line.
        vec2 pitch=mix(vec2(1.412,1.03),vec2(1.832,1.219),vertical);
        vec2 coord=st/pitch;
        vec2 q=fract(coord)-.5;
        vec2 aa=max(dp/pitch*.59,vec2(.0001));
        float forms=1.-opening(q,vec2(.495,.491),aa);
        float panel=lot(floor(coord));
        float tie=border(length((abs(q)-vec2(.306,.246))*pitch),.023,.62*length(dp));
        tie*=vertical*(1.-smoothstep(.021,.079,length(dp)));
        float flood=1.-smoothstep(.23,1.391,pointEN.y+.511*macro.r);
        float pits=step(.214,small.y)*small.y*(1.-smoothstep(.003,.028,length(dp)));
        float chip=smoothstep(.28,.61,stain+.121*fleck.a);
        float aged=1.+.104*(panel-.5)-.366*forms-.476*tie-.596*pits;
        float efflorescence=max(.0,macro.g+.206*macro.r-.18);
        weather*=mix(aged,1.,brick)*(1.-.37*flood-.254*chip);
        tint+=vec3(.047,.032,.018)*efflorescence;
        depth+=.053*(panel-.5)-.27*tie-.168*forms;
      }
      if(brick>.032){
        float row=1.-smoothstep(.027,.072,dp.y);
        float bond=fleck.b*brick*row;
        weather+=.868*bond+.336*macro.g*brick;
        tint+=vec3(.098,.115,.094)*max(.0,bond);
        depth+=.337*bond;
      }
      if(metal>.5){
        float worn=smoothstep(.284,.584,macro.g+.333*fleck.r+.224*edge);
        float oxidized=worn*.369;
        weather=mix(1.,weather,.698)-.217*farCorner-.212*oxidized;
        tint+=vec3(.153,.063,.012)*oxidized;
        float join=border(fract(st.x*.42+.211)-.5,.004,max(.0009,.294*dp.x));
        float top=border(local.y-.374,.014,smoothEdge.y);
        float pin=border(fract(st.x*3.71)-.5,.049,max(.002,2.1*dp.x));
        float fix=pin*top*sides*(1.-smoothstep(.014,.114,dp.x));
        weather-=.251*join+.379*fix;
        depth-=fix*.161;
        if(flange>.5){
          // Cover plates with a bolted splice under a long steel member.
          // Use the actual member length to keep fittings in proportion.
          float metres=(pane.z-1.02)*300.;
          float span=metres*pane.x;
          float foot=max(.003,fine.x*metres),rim=max(.002,.684*fine.y);
          float cross=local.y;
          float lip=border(cross-.439,.021,rim);
          float seam=coverage(span/metres-.5,.412/metres,foot/metres);
          float plate=border(cross,.368,rim)*seam;
          vec2 hole=(fract(vec2(span*5.,cross*3.65)+.5)-.5);
          float pin=border(length(hole),.126,foot*3.91+.62*rim);
          float fasten=plate*pin*(1.-smoothstep(.027,.081,foot));
          float stain=seam*max(.0,macro.g+.275);
          weather*=1.+.186*plate-.529*fasten-.151*stain;
          depth+=.079*plate-.254*fasten;
          float sky=1.-smoothstep(.035,.233,fine.y);
          flare+=sky*materialLOD*vec3(.037,.052,.064)*(.149+.913*lip+.472*grazing);
          tint+=stain*vec3(.047,.018,.004);
        }
        if(roll>.5){
          // Corrugations, runoff under the canopy and recessed tracks.
          float ribs=sin(96.77*pane.y-.97);
          float blend=1.-smoothstep(.023,.074,fine.y);
          float rail=border(local.x-.41,.009,smoothEdge.x);
          weather*=1.+.091*ribs*blend-.43*pow(local.x*2.,7.)-.491*pow(local.y*2.,5.)-.196*rail;
          vec2 diff=vec2((pane.x-.5)*3.71,(1.-pane.y)*2.37);
          float shaft=pow(1.+1.654*dot(diff,diff),-2.31);
          flare+=vec3(.099,.063,.038)*shaft*(.398+dusk)*materialLOD;
          tint+=vec3(.16,.071,.018)*max(0.,stain-.176)*pow(max(0.,1.-pane.y),3.);
          depth+=.327*ribs*blend;
        }
      }
      if(kind>4.5){
        weather=1.+noiseValue*.47-.854*soil+brick*(.956*fleck.b+.208*macro.r);
        weather=mix(weather,1.+macro.g*.125,glazing);
        depth*=1.-glazing*.95;
      }
      float lipLight=edge*(.069+.103*metal)*(1.-smoothstep(.072,.338,screenCell));
      float bed=1.-.431*vertical*exp(-.597*max(.0,pointEN.y-.34));
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*clamp(weather*bed,.21,1.79)+tint+vec3(.099,.107,.122)*lipLight,materialLOD);
      surfaceSlope=materialLOD*(depth*across+vec3(0.,.098*fleck.a-.046*macro.g,0.));
      finishRough=clamp(finishRough+materialLOD*(.131*noiseValue+.184*grime),.169,.957);
    }
  #else
    // The stand-alone ferry and mountain courses have no city depth pass.
    if(kind<2.5||(kind>3.5&&kind<4.5)){
      float tone=1.+.036*sin(pointEN.y*3.17+1.3*pointEN.x+.3*pointEN.z);
      diffuseColor.rgb*=tone;
      if(kind<.5){
        vec2 plane=vec2(pointEN.x+.79*pointEN.z,pointEN.y);
        vec2 uv=plane*vec2(.303,.473);
        vec2 mid=abs(fract(uv)-.5);
        float stone=lot(floor(uv)*.972);
        float edge=smoothstep(.489,.5,max(mid.x,mid.y));
        float detail=1.-smoothstep(42.,172.,fade);
        diffuseColor.rgb*=1.+detail*(.106*(stone-.5)-.22*edge-.147*exp(-.41*max(0.,pointEN.y)));
      }
    }
  #endif
`;function bo(s){const t=new ie({side:ge,vertexColors:!0,roughness:.65});t.shadowSide=ge;let e,n;return t.addEventListener("dispose",()=>{e?.dispose(),n?.dispose()}),t.onBeforeCompile=o=>{t.defines?.REFLECT_BLOCKS&&(e??=go(),n??=vo(),o.uniforms.roomPower={value:n},o.uniforms.builtSurface={value:e}),o.uniforms.dusk=s.dusk,o.uniforms.bearingSun=s.sun,o.vertexShader=`attribute vec4 panel;varying vec4 pane;varying vec3 pointEN;varying vec3 wallN;
`+o.vertexShader.replace("#include <color_vertex>",`
        #include <color_vertex>
        vColor.rgb=pow(vColor.rgb,vec3(2.19));
        pane=panel;
        pointEN=(modelMatrix*vec4(position,1.)).xyz;
        wallN=mat3(modelMatrix)*normal;
      `),o.fragmentShader=xo+o.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+yo).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=mix(finishRough,.218,glazing);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor=kind>.5&&kind<1.5?.401:glazing*.286;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal=normalize(normal+mat3(viewMatrix)*surfaceSlope);`).replace("#include <opaque_fragment>",`if(kind>4.5)outgoingLight*=1.-glazing*.62;outgoingLight+=flare;
#include <opaque_fragment>
if(pane.w<0.)gl_FragColor.a=2.;`)},t}const it=["stone","metal","glass","light","dark"],se=(s,t,e=1)=>[s[0]+t[0]*e,s[1]+t[1]*e,s[2]+t[2]*e],Oe=(s,t)=>[s[0]-t[0],s[1]-t[1],s[2]-t[2]],je=(s,t)=>[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],Pe=s=>{const t=Math.hypot(...s)||1;return[s[0]/t,s[1]/t,s[2]/t]},dt=s=>typeof s=="number"?s:parseInt(s.replace(/^#/,""),16),Nt=[0,0,1,0,1,1,0,1],wo=[0,0,0,1,1,1,1,0],qt=[.78,.37,.136,.57,.93],At=[0,0,1];class Mo{constructor(){this.p=[],this.paint=[],this.panel=[],this.indices=[]}write(t,e,n,o,r,i,a=Nt,h=qt[i]??.48){const f=dt(r),u=f>>16,p=f>>8&255,m=f&255,l=this.p.length/3,d=o?[t,e,n,o]:[t,e,n];for(let c=0;c<d.length;c++){const w=d[c];this.p.push(w[0],w[2],-w[1]),this.paint.push(u,p,m),this.panel.push(a[c*2],a[2*c+1],i,h)}this.indices.push(l,l+1,l+2),o&&this.indices.push(l,l+2,l+3)}build(t,e){if(e)for(let r=3;r<this.panel.length;r+=4)this.panel[r]*=-1;const n=new Ne;n.setAttribute("position",new ye(this.p,3)),n.setAttribute("color",new no(this.paint,3,!0)),n.setAttribute("panel",new ye(this.panel,4)),n.setIndex(this.indices),n.computeVertexNormals(),n.computeBoundingSphere();const o=new ke(n,t);return o.layers.enable(4),o.castShadow=o.receiveShadow=!0,o}}class gt{constructor(t,e,n,o,r){this.root=t,this.data=e,this.route=n,this.U=o,this.material=r||bo(o),this.walks=[],this.grid=new Map,this.omitted=new Set,this.actors=[],this.textures=new Map}ground(t){const{id:e,buildingGround:n}=this.data;return e==="nyc"?Math.max(1.9,n[t]??3.1):e==="seoul"?4.3:3.1}at(t,e=0,n=0){return this.route.at(t,e,n)}exclude(t){Number.isInteger(t)&&this.omitted.add(t)}chunk(t){const e=Math.floor(t[0]/614)*1e3+Math.floor(t[1]/614);let n=this.grid.get(e);return n||(n=new Mo,this.grid.set(e,n)),n}flush(){for(const t of this.grid.values())t.p.length&&this.root.add(t.build(this.material,this.animated));this.grid.clear()}face(t,e,n,o,r,i="stone"){const a=typeof i=="number"?i:Math.max(0,it.indexOf(i)),h=a===1&&o&&Math.abs(t[2]-e[2])<.001&&n[2]-e[2]>2.8&&n[2]-e[2]<3.8&&Math.hypot(e[0]-t[0],e[1]-t[1])>2.82;this.chunk(t).write(t,e,n,o,r,h?1.25:a)}facade(t,e,n,o,r,i={}){const{floor:a=3.45,bay:h=2.2,style:f=0,offsetZ:u=t[2]}=i,p=Oe(e,t),m=Oe(n,o),l=Pe(Math.hypot(...p)>Math.hypot(...m)?p:m),d=i.parcel==null?0:Math.hypot(...p),c=d>1?d/Math.max(1,Math.round(d/h)):h,w=[t,e,n,o].flatMap(v=>[((v[0]-t[0])*l[0]+(v[1]-t[1])*l[1])/c,(v[2]-u)/a]),x=this.chunk(t),g=Math.max(.5,n[2],o[2]),z=i.parcel??(Math.trunc(g*157)+dt(r)*19)%191/191,b=5+f+Math.floor(z*192)/512;Math.hypot(...p)<.001?x.write(e,n,o,null,r,b,w.slice(2),g):x.write(t,e,n,Math.hypot(...m)<.001?null:o,r,b,w,g)}solid(t,e,n,o,r,i){const a=se(se(se(t,e,-.5),n,-.5),o,-.5),h=se(a,e),f=se(h,n),u=se(a,n),p=se(a,o),m=se(h,o),l=se(f,o),d=se(u,o),c=this.chunk(t),w=dt(r),x=Math.max(0,it.indexOf(i));let g=x,z=Nt;if(x===1&&o[2]>.06&&o[2]<2.5&&!e[2]&&!n[2]){const b=Math.hypot(...e),v=Math.hypot(...n),M=Math.max(b,v),y=Math.min(b,v);M>6&&y>.36&&y<1.6&&(g=1.02+Math.min(48,M)/300,b<v&&(z=wo))}c.write(u,f,h,a,w,g,z,qt[x]),c.write(p,m,l,d,w,x),c.write(a,h,m,p,w,x),c.write(h,f,l,m,w,x),c.write(f,u,d,l,w,x),c.write(u,a,p,d,w,x)}box(t,[e,n,o],r,i=0,a="stone"){const h=Math.cos(i),f=Math.sin(i);this.solid(t,[e*h,e*f,0],[-n*f,n*h,0],[0,0,o],r,a)}beam(t,e,n,o,r,i="metal"){const a=Oe(e,t);if(Math.hypot(...a)<1e-5)return;const h=Pe(Math.hypot(a[0],a[1])<1e-7?[1,0,0]:je(At,a)),f=Pe(je(a,h));this.solid(se(t,a,.5),h.map(u=>u*n),f.map(u=>u*o),a,r,i)}tube(t,e,n,o,r=6,i=n,a="metal"){const h=Pe(Oe(e,t)),f=Math.abs(h[2])>.99?Pe(je([0,1,0],h)):Pe(je(At,h)),u=je(h,f),p=this.chunk(t),m=Math.max(0,it.indexOf(a));let l=se(t,f,n),d=se(e,f,i);for(let c=1;c<=r;c++){const w=2*Math.PI*c/r,x=se(f.map(b=>b*Math.cos(w)),u,Math.sin(w)),g=se(t,x,n),z=se(e,x,i);n>1e-4&&p.write(t,g,l,null,o,m),i>1e-4&&p.write(e,d,z,null,o,m),p.write(l,g,z,i>1e-4?d:null,o,m),l=g,d=z}}label(t,e,n,o,r,i="#fff",a="#123945"){const h=[t,o/r,i,a].join("|");let f=this.textures.get(h);if(!f){const p=document.createElement("canvas");p.width=1024,p.height=Math.min(1024,Math.max(72,Math.round(1024*r/o)));const m=p.getContext("2d"),l=c=>typeof c=="number"?"#"+c.toString(16).padStart(6,"0"):c;m.fillStyle=l(a),m.fillRect(0,0,p.width,p.height),m.fillStyle=l(i),m.strokeStyle=l(i),m.lineWidth=p.height*.025,m.strokeRect(10,8,p.width-20,p.height-16),m.textAlign="center",m.textBaseline="middle",m.font=`bold ${Math.floor(p.height*.61)}px system-ui, sans-serif`,m.fillText(t,p.width/2,p.height*.504,p.width*.9);const d=new Ut(p);d.colorSpace=oo,d.anisotropy=4,f=new ie({map:d,side:ge,roughness:.57,emissiveMap:d,emissive:5789011}),this.textures.set(h,f)}const u=new ke(new ht(o,r),f);return u.position.set(e[0],e[2],-e[1]),u.rotation.y=Math.atan2(n[0],-n[1]),u.receiveShadow=!0,this.root.add(u),u}footpath(t,e){const n=this.walks.at(-1),o=n?.at(-1);o&&Math.hypot(t[0]-o[0],t[1]-o[1],t[2]-o[2])<.05?n.push(e):this.walks.push([t,e])}mover(t,e){const n=new Ft,o=new gt(n,this.data,this.route,this.U,this.material);o.animated=!0,t(o),o.flush(),this.root.add(n),this.actors.push({group:n,animate:e})}step(t){for(const{group:e,animate:n}of this.actors){const[o,r,i,a=0,h=0]=n(t);e.position.set(o,i,-r),e.rotation.set(0,a,h,"YXZ")}}}const ko={nyc:[[462,292,-19,5.36,1.76,46,1.24],[800,109,-27,4.21,1.51,48,1.26],[1150,126,-47,3.51,1.43,51,1.277],[1418,140,-44,3.47,1.31,51,1.37],[1775,193,-33,4.21,1.64,47,1.45],[2056,114,-58,3.14,1.342,55,1.312],[2225,131,-34,4.12,1.06,48,1.362],[2355,91,-25,4.81,1.124,48,1.461],[2741,186,12,6.4,2.16,43,1.1],[2982,81,-29,4.68,1.19,49,1.51],[3478,178,23,5.47,1.62,43,1.06],[3994,156,-13,5.8,1.21,41,1.279],[4538,219,14,6.21,1.267,52,1.624],[4855,152,26,3.72,1.26,47,1.18],[5156,181,18,5.19,1.61,46,1.26],[5540,181,0,10.4,3.61,37,1.47],[5848,123,-12,6.73,1.36,42,1.31]],seoul:[[257,205,-34,4.19,1.35,46,1.323],[692,146,4,9.65,3.253,41,1.73],[912,147,29,4.256,1.39,51,1.192],[1163,156,-51,3.11,1.09,56,1.214],[1398,116,32,4.04,1.21,51,1.29],[1642,129,-27,5.06,1.22,48,1.25],[2140,276,-23,5.596,1.478,44,1.5],[2580,205,-12,10.21,3.89,39,1.672],[3098,174,-16,8.13,3.27,39,1.664],[3490,221,-29,4.538,1.241,46,1.262],[3903,203,12,8,4.46,39,1.46],[4347,291,-26,4.77,1.551,44,1.33],[4807,173,-16,7.32,2.75,36,1.649],[5351,221,-21,6.18,1.26,44,1.56],[5814,241,-47,3.45,1.44,52,1.278],[6219,182,-55,3.29,1.248,53,1.196],[6721,244,-46,3.45,1.273,48,1.304],[7113,165,-22,6.42,1.783,44,1.336],[7355,124,-57,3.11,1.22,56,1.198],[7775,137,-43,3.647,1.29,52,1.318],[8126,179,-43,3.451,1.33,52,1.284],[8445,151,-28,5.49,2.307,46,1.74]],tokyo:[[62,85,32,4.1,1.214,47,1.449],[369,167,16,5.81,1.35,45,1.65],[688,113,32,4.6,1.34,46,1.32],[973,151,36,4.224,1.343,43,1.423],[1358,123,44,3.657,1.134,54,1.426],[1542,90,34,4.27,1.14,46,1.452],[1839,137,47,3.35,1.158,52,1.488],[2110,161,39,4.006,1.197,53,1.56],[2410,104,12,5.431,1.293,47,1.64],[2667,165,4,7.94,1.428,38,1.56],[2891,107,28,4.59,1.45,48,1.27],[3252,137,-18,5.961,1.239,43,1.407],[3530,149,14,7.51,3.241,33,1.319],[3890,234,34,4.49,1.47,46,1.193]],zion:[[381,292,15,9.191,2.91,47,2.13],[814,247,3,15.57,6.58,49,4.826],[1248,208,-34,5.23,1.081,51,1.591],[2110,393,3,12.82,4.22,49,3.83],[2612,219,0,8.31,1.67,49,2.151],[3302,357,-10,11.7,3.751,44,2.381],[4322,496,4,14.22,7.26,42,4.462],[5098,300,19,6.61,1.091,44,1.961],[5942,385,9,11.21,4.618,53,4.34],[6750,439,15,6.714,1.283,42,1.63],[7330,257,0,13.802,5.15,44,3.163],[8030,375,20,6.81,1.327,41,1.843],[9170,506,6,12.292,3.78,44,3.416]],yosemite:[[684,316,5,10.64,2.461,41,1.83],[1760,336,-21,6.265,1.486,46,1.74],[2728,401,17,6.713,1.168,48,1.782],[3430,358,4,11.957,3.53,42,2.834],[4638,480,-17,6.43,1.286,53,2.259],[5416,352,-4,17.04,6.373,45,5.411],[6828,495,22,6.233,1.304,48,1.631],[7664,394,7,9.182,1.947,49,2.363],[9230,401,-16,7.05,1.51,43,1.782],[10521,460,4,9.723,2.603,44,2.2],[12440,321,15,7.294,1.316,51,2.183],[13874,391,-7,10.24,1.341,42,2.311],[15539,581,0,10.891,1.924,39,2.568],[16860,761,17,6.516,1.384,53,2.14],[18740,451,-7,10.82,2.321,45,2.328],[19640,405,18,6.74,1.346,45,1.785]]},Bt=new WeakMap;function zo(s,t){let e=Bt.get(s);if(!e){const o=s.length;e=new Float32Array(o+1);for(let r=0;r<=o;r++){const i=J(.028,.089,Math.abs(s.bends[r]));if(i)for(let a=-28;a<=36;a++){const h=s.loop?s.station(r+a):Se(r+a,0,o);e[h]=Math.max(e[h],i*(1-J(4,32,Math.abs(a-4))))}}s.loop&&(e[o]=e[0]),Bt.set(s,e)}const n=Math.min(s.length-1,Math.floor(t));return Y(e[n],e[n+1],t-n)}const We=new le,Dt=new le;function So(s,t,e,n,o){const{route:r,r:i,lane:a}=t,h=i.p,f=r.loop?Math.PI*2*11*h/r.length:h*.0198,u=o?0:V(f),p=o?0:V(e*.429);let m=11*u,l=r.park?6.56:5.09,d=1.493,c=47,w=r.park?1.643:1.19;for(const[C,D,k,A,L,B,E]of ko[r.mode]){const P=1-J(.244,1,Math.abs(C-h)/D);P&&(m=Y(m,k,P),l=Y(l,A,P),d=Y(d,L,P),c=Y(c,B,P),w=Y(w,E,P))}const x=zo(r,h);m*=1-.89*x,d=Y(d,2.88,x),w=Y(w,.72,x),l=Y(l,5.51,x),c=Y(c,52,x);const g=m*Math.PI/180+.028*p,z=r.park?3.112:i.width-.182,b=Y(Se(a-l*V(g),-z,z),0,x),v=Math.max(l*N(g),Math.sqrt(Math.max(0,l*l-(b-a)**2))),M=r.sample(h-v,!0,!0);s.position.fromArray(Mt(M,b,d+.046*p)),!r.loop&&h<v&&(Dt.set(M.dx,M.dy,-M.dn),s.position.addScaledVector(Dt,h-v));const y=Math.hypot(s.position.x-i.x-a*i.dn,s.position.z-i.z-a*i.dx),S=.335*Math.max(1.65,Math.min(l,y))*Math.tan(c*Math.PI/360)*2;if(We.fromArray(Mt(i,a,Math.min(w,S))),s.lookAt(We),x>.001){const C=r.axis(h+10,0)-r.axis(h-16,0),D=r.axis(h+10,1)-r.axis(h-16,1),k=We.x-s.position.x,A=s.position.z-We.z,L=Math.atan2(C*A-D*k,C*k+D*A);s.rotateY(-x*.371*Math.tanh(2.014*L))}const _=n?.172:-.214*V(g*1.768);s.rotateY(_),s.rotateZ(.063*t.lean),s.fov=c+(s.aspect<1?10:0),s.aspect<.94&&s.rotateY(-_*.733)}function Co(){const s=document.createElement("canvas");s.width=256,s.height=512;const t=s.getContext("2d");t.fillStyle="#000",t.fillRect(0,0,256,512),t.strokeStyle=t.fillStyle="#fff",t.lineWidth=12,t.lineJoin="round",t.lineCap="round";for(const n of[292,440])t.beginPath(),t.ellipse(128,n,70,45,0,0,2*Math.PI),t.stroke();t.beginPath();for(const[n,o]of[[128,440],[81,356],[169,363],[128,440],[119,320],[128,292],[93,269],[64,284]])t.lineTo(n,o);t.moveTo(81,356),t.lineTo(119,320),t.moveTo(159,363),t.lineTo(193,363),t.stroke(),t.beginPath();for(const[n,o]of[[128,14],[217,114],[149,80],[149,192],[107,192],[107,80],[39,114]])t.lineTo(n,o);t.closePath(),t.fill();const e=new Ut(s);return e.anisotropy=8,e}const _o=`
  float along=axisInfo.y;
  float lateral=axisInfo.x;
  float sideDist=abs(lateral);
  float curb=axisInfo.z-sideDist;
  float shoulder=1.-smoothstep(.015,.75,curb);
  vec2 st=vMapUv;
  float grains=dot(diffuseColor.rgb,vec3(.228,.704,.068));
  float dust=texture2D(gravel,st*1.56).g;
  float film=texture2D(gravel,st.yx*vec2(.153,.88)).r;
  float age=texture2D(gravel,st*.06).g;
  float shift=.45*sin(along*.173)+.09*sin(.46*along);
  vec3 mending=texture2D(repairMap,vec2(.5+(lateral+.063*shift)/9.,(along+shift)/119.)).rgb;
  float travel=sideDist-axisInfo.z*.49+.052*shift;
  float rubber=1.-smoothstep(.023,.273,abs(travel+sin(along*.15)*.042));
  float chip=clamp(.972+1.742*(grains-.129)+.41*(dust-.164)-mending.g*.42,.33,1.);
  float aa=max(.004,fwidth(lateral)),fs=max(.005,fwidth(along));
  float ageBias=.5+.317*sin(along*.0145)+.144*sin(along*.231);
  float white=coverage(curb-.166+.012*shift,.109,aa);
  float yellow=coverage(lateral+.009*shift,.088,aa)*coverage(mod(along,6.)-3.,2.4,fs);
  float grime=clamp(.36*mending.r+.31*mending.g+.584*mending.b,0.,.693);
  float wet=smoothstep(.149,.296,.61*film+.39*age+.047*shift-.024*rubber+.025*shoulder);
  float solids=max(.069,.117+grains*1.174+.23*(dust-.175)+.32*(film-.188));
  vec3 paint=vec3(.762,.756,.672);
  vec3 paving=vec3(.625,.677,.699)*solids;
  float nightPool=0.;
  float crumbled=clamp((.147-grains)*3.83+(.174-dust)*2.17+.17*mending.b,0.,.724);
  float binder=texture2D(map,st*vec2(.481,.173)+film*.027).r;
  float station=along+3.1*sin(.046*along)+.149*sin(.374*along);
  vec3 secondPass=texture2D(repairMap,vec2(.5-lateral/9.,(station*.793+46.)/119.)).rgb;
  grime=clamp(grime+.209*secondPass.r+.271*secondPass.b+.149*secondPass.g,.0,.829);
  solids*=clamp(.893+1.26*binder-.421*secondPass.g,.58,1.21);
  float soot=1.;
  if(area>2.5){
    yellow=coverage(sideDist-.104,.094,aa);
    if(area<3.5){
      paving=vec3(.991,.506,.361)*solids;
      wet*=.041;
      yellow*=.87;
    }else{
      paving=vec3(.675,.684,.701)*solids;
      wet*=.331;
      yellow=0.;
      white+=coverage(lateral-.007,.117,aa)*coverage(mod(along,10.)-5.,3.33,fs);
    }
    float rut=abs(abs(travel)-.698);
    float wear=1.-smoothstep(.034,.539,rut);
    float tread=texture2D(map,vec2(1.881*travel+.27,st.y*.082)).r;
    soot-=wear*(.096+clamp(.432*(tread-.112),-.089,.093));
    float brake=smoothstep(.235,.397,tread+.184*ageBias)*wear;
    soot-=.128*brake;
    float seal=clamp(.73*mending.r+.51*secondPass.r,0.,.91);
    float groove=coverage(lateral-.053+shift*.112+.033*(dust-.177),.018,aa);
    paving=mix(paving,vec3(.047,.043,.04),.654*seal+.44*groove);
    // Red aggregate at the Utah road cut. Sierra shoulders are pale,
    // weathered and flecked with loose granite at the edge of the lane.
    vec3 gravelTint=area<3.5?vec3(1.35,.808,.49):vec3(1.064,.95,.733);
    float fray=1.-smoothstep(-.29,.369,curb+.632*(dust-.19)+.221*(binder-.113));
    float grit=texture2D(gravel,st.yx*.641+dust*.05).g;
    paving=mix(paving,gravelTint*(.095+.63*grit+.345*dust),fray*.916);
    chip*=clamp(1.-.826*crumbled-.128*ageBias-.389*seal,.17,1.);
    white*=1.-.27*fray;
    soot+=.113*ageBias+.065*(film-.23);
  }else{
    if(area<.5){
      float green=1.-smoothstep(3780.,3830.,along);
      float fresh=.392+.164*sin(along*.021);
      paving=mix(vec3(.517,.531,.523),vec3(.116,.624,.431),fresh+.42*green)*solids;
    }else if(area<1.5){
      float bridge=smoothstep(766.,798.,along)*(1.-smoothstep(1712.,1762.,along));
      paving=mix(vec3(.902,.303,.212),vec3(.558,.586,.58),bridge)*solids;
      wet=clamp(wet+.28*ageBias,0.,1.);
    }else{
      vec2 slab=vec2(lateral/.483,along/.29);
      slab.x+=.5*mod(floor(slab.y),2.);
      float grout=max(coverage(fract(slab.x)-.5,.024,aa*2.),coverage(fract(slab.y)-.5,.022,fs*3.45));
      float variation=.948+.098*fract(sin(dot(floor(slab),vec2(17.77,3.252)))*543.);
      float sizeAtt=1.-smoothstep(.04,.38,max(aa,fs));
      paving=vec3(1.34,1.19,1.01)*solids*(1.+sizeAtt*(variation-1.-.29*grout));
      paving=mix(paving,vec3(.663,.467,.329)*solids,step(.0,.267-curb));
      yellow=0.;white=0.;grime*=.213;wet*=.58;
    }
    vec2 stamp=vec2(travel*.946,(mod(along+7.,48.)-24.)*.395*sign(lateral))+.5;
    float signInk=texture2D(symbolMap,stamp).r;
    if(area<1.5)white=max(white,signInk*(1.-smoothstep(.03,.37,fs)));
    float seals=clamp(mending.r+.63*secondPass.r,.0,1.);
    paving=mix(paving,paving*.41+vec3(.012),seals*.76);
    chip*=1.-.37*crumbled-.146*ageBias-.28*seals;
    wet*=.727+.226*smoothstep(.105,.239,binder);
    float lampLateral=area<.5?-1.47:1.61;
    vec2 bulb=vec2(lateral-lampLateral,mod(along+7.,34.)-17.);
    nightPool=dusk*dusk*exp(-dot(bulb,bulb)*.084);
  }
  paving*=1.-.13*shoulder-.068*rubber-.141*ageBias;
  paving=mix(paving,paint,clamp(white*chip,0.,1.));
  paving=mix(paving,vec3(.929,.578,.061),yellow*chip);
  diffuseColor.rgb=paving*(1.-grime)*soot*(1.-.473*wet);
`;function Ao(s,t,e){const n=new ie({map:t.pavement,normalMap:t.normal,roughness:.65,normalScale:new et(.253,.253),side:ge}),o=e(Zt()),r=e(Co());return n.onBeforeCompile=i=>{Object.assign(i.uniforms,{repairMap:{value:o},symbolMap:{value:r},gravel:{value:t.dirt},area:{value:["nyc","seoul","tokyo","zion","yosemite"].indexOf(s.data.id)},dusk:s.U.dusk}),i.vertexShader=`attribute vec3 pavingAxis;varying vec3 axisInfo;
`+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
axisInfo=pavingAxis;`),i.fragmentShader=Xt+`
      uniform float area,dusk;
      uniform sampler2D gravel,symbolMap;
      varying vec3 axisInfo;
    `+i.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
`+_o).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=mix(.796,.196,wet);`).replace("#include <opaque_fragment>",`
        outgoingLight+=nightPool*vec3(.794,.397,.153)*(.105+diffuseColor.rgb);
        #include <opaque_fragment>
        gl_FragColor.a=-wet;
      `)},n}function Bo(s,t,e){const{data:n,route:o,root:r}=s,i=Ao(s,t,e),a=n.id==="nyc",h=n.id==="tokyo",f=n.id==="seoul",u=c=>o.park?n.bridges.some(([w,x])=>c>w&&c<x):a?c>3788:f?c>767&&c<1754||c>7186&&c<7452:!1,p=o.park?2:1,m=o.length;function l(c,w,x){const g=o.sample(c,!0,!0),z=o.loop?0:c-Se(c,0,m);return[g.x+g.dn*w+g.dx*z,-g.z-g.dx*w+g.dn*z,g.y+g.bank*w+x]}for(let c=o.loop?0:-28;c<m+(o.loop?0:39);c+=320){const w=Math.min(c+320,m+(o.loop?0:39)),x=[],g=[],z=[],b=[],v=Math.ceil((w-c)/p);for(let S=0;S<=v;S++){const _=c+(w-c)*S/v,C=o.widthAt(_),D=u(_)?.282:o.park?.439:h?.433:.198,k=x.length/3,A=[[-C-D,-(u(_)?.482:.428)],[-C-D,-.047],[-C,-.012],[0,0],[C,-.012],[C+D,-.047],[C+D,-(u(_)?.482:.428)]];for(let L=0;L<A.length;L++){const[B,E]=A[L],[P,T,j]=l(_,B,E);if(x.push(P,j,-T),g.push(B*.211,_*.211),z.push(B,_,C),S&&L){const I=k+L,R=I-A.length;b.push(R-1,R,I-1,I-1,R,I)}}S&&u(_)&&b.push(k-7,k-1,k,k,k-1,k+6)}const M=new Ne;M.setAttribute("position",new ye(x,3)),M.setAttribute("uv",new ye(g,2)),M.setAttribute("pavingAxis",new ye(z,3)),M.setIndex(b),M.computeVertexNormals();const y=new ke(M,i);y.receiveShadow=!0,y.castShadow=!0,y.layers.enable(4),r.add(y)}const d=re(12985);for(let c=0;c<m;c+=3){const w=Math.min(m,c+3),x=o.widthAt(c),g=o.widthAt(w),z=h?5852229:a?5266787:8885402,b=h?5523768:4804177,v=u(c),M=h||f&&c<760?1:-1,y=v?[1,-1]:o.park?[]:a&&c>3027?[]:f&&c<1810?[]:[M];for(const S of y){const _=(x+(v?.163:h?.323:.25))*S,C=(g+(v?.163:h?.323:.25))*S,D=B=>l(c,_,B),k=B=>l(w,C,B);s.beam(D(-.082),k(-.082),.277,.305,10130570,"stone");const A=v?1.298:1.063;s.beam(D(.058),D(A),.061,.066,b),s.beam(D(A),k(A),.079,.072,z);const L=o.park?2:v?4:3;for(let B=1;B<=L;B++){const E=.124+(A-.124)*B/(L+1);s.beam(D(E),k(E),v?.031:.024,o.park?.181:v?.022:.019,z)}a&&c>3910&&c<5650&&(s.beam(D(A),D(2.06),.044,.061,z),s.beam(D(2.06),k(2.06),.032,.041,z)),v&&c%12===0&&s.beam(D(.519),D(.69),.088,.092,S>0?16764042:16479834,"light")}if(v&&c%24===0&&(!a||c<4310||c>5680)){const S=o.park?9:a?Math.max(4,o.y(c)-4.1):o.y(c)+2;let _=!1;if(a&&c<4310){for(let C=0;C<c-72;C+=2)if((o.axis(c,0)-o.axis(C,0))**2+(o.axis(c,1)-o.axis(C,1))**2<(o.widthAt(C)+1.42)**2){_=!0;break}}_||s.beam(l(c,0,-.43),l(c,0,-S),1.32,1.21,7960177,"stone"),s.beam(l(c,-x,-.58),l(c,x,-.58),.98,.49,9671050,"stone")}}if(!o.park)for(let c=10;c<m;c+=34){if(f&&u(c)||h&&n.bridges.some(v=>Math.abs(c-v.station)<v.width*.64+9))continue;const w=a||h?-1:1,x=w*(o.widthAt(c)+(u(c)?.156:h?1.46:.322)),g=(v,M)=>l(c,x-w*v,M),z=u(c)?4.84:4.62,b=h?5457982:4278346;if(s.tube(g(0,-.442),g(0,z),.081,b,7,.041),s.tube(g(0,-.131),g(0,.52),.128,b,6,.104),s.beam(g(0,z-.31),g(.71,z+.04),.079,.073,b),s.beam(g(.61,z),g(1.18,z),.211,.087,b),s.beam(g(.635,z-.057),g(1.13,z-.057),.161,.046,16765843,"light"),!u(c)&&d()<.31){const v=a?1:h?-1:1,M=v*(o.widthAt(c)+1.55);for(let y=0;y<4;y++){const S=.41+(y>1?(y-1)*.177:0),_=M+v*(y>1?.265:y*.201);s.beam(l(c-5,_,S),l(c-3,_,S),.164,.068,8673092,"stone")}for(const y of[c-4.74,c-3.26])s.beam(l(y,M,-.21),l(y,M,.414),.094,.081,b),s.beam(l(y,M+.25*v,-.17),l(y,M+.258*v,.844),.091,.081,b)}}}const Do=`
varying vec3 wpos;
varying vec4 plane;
uniform mat4 mirrorVP;
void main(){
  wpos=(modelMatrix*vec4(position,1.)).xyz;
  plane=mirrorVP*vec4(wpos,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(wpos,1.);
}
`,Lo=`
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
`;class Po{constructor(t,e,n,o,r){this.camera=new ao,this.target=new Ke(4,4),this.matrix=new Ce,this.dir=new le,this.level=2;const i=new Vt({uniforms:{mirrorVP:{value:this.matrix},image:{value:this.target.texture},amplitude:{value:o==="tokyo"?.61:o==="seoul"?.79:1.06},silt:{value:o==="nyc"?new le(1.51,.81,.766):o==="seoul"?new le(.91,1.16,.918):new le(.79,1.11,1.23)},capillary:{value:e.normal},sun:n.sun,now:n.now,dusk:n.dusk,lightTint:n.lightTint,haze:{value:r.fog.color}},vertexShader:Do,fragmentShader:Lo}),a=new ke(new ht(17e3,17e3),i);a.rotation.x=-Math.PI*.5,t.add(a)}render({ren:t,cam:e,main:n,world:o,sky:r}){const i=this.camera,a=[.245,.327,.426,.562][this.level];n.texture.type!==this.target.texture.type&&(this.target.dispose(),this.target.texture.type=n.texture.type),this.target.setSize(Math.max(32,Math.floor(n.width*a)),Math.max(32,Math.floor(n.height*a))),i.position.copy(e.position),i.position.y*=-1,e.getWorldDirection(this.dir),this.dir.y*=-1,i.up.set(0,1,0).applyQuaternion(e.quaternion),i.up.y*=-1,i.lookAt(this.dir.add(i.position)),i.aspect=e.aspect,i.fov=Math.min(110,e.fov*1.13),i.near=.26,i.far=13900,i.layers.set(4),i.updateProjectionMatrix(),i.updateMatrixWorld(),this.matrix.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse);const h=t.shadowMap.autoUpdate,f=t.getRenderTarget();try{t.shadowMap.autoUpdate=!1,r.position.copy(i.position),t.setRenderTarget(this.target),t.render(o,i)}finally{t.shadowMap.autoUpdate=h,r.position.copy(e.position),t.setRenderTarget(f)}}dispose(){this.target.dispose()}}function Eo(s,t,e){let n=!1,o=1/0;for(let r=0,i=s.length-1;r<s.length;i=r++){const[a,h]=s[i],[f,u]=s[r],p=f-a,m=u-h;h>e!=u>e&&t<a+p*(e-h)/m&&(n=!n);const l=Math.max(0,Math.min(1,((t-a)*p+(e-h)*m)/(p*p+m*m||1)));o=Math.min(o,(t-a-l*p)**2+(e-h-l*m)**2)}return n?Math.sqrt(o)-.23:-1}function To(s,t,e,n,o,r){const{id:i,buildings:a}=s.data,[h,f]=a[t],u=i==="nyc",p=i==="tokyo";if(h<(p?19:28)||me(t+1827)>(h>=100?.88:u?.44:p?.39:.27))return;const l=Eo(f,e,n);if(l<2.38)return;const d=me(t+12721),c=me(t+64131),w=Math.cos(r),x=Math.sin(r),g=(M,y,S)=>[e+M*w-y*x,n+M*x+y*w,o+S];function z(M,y,S,_,C,D,k){s.box(g(M,y,S+D*.5),[_,C,D],k,r,"metal")}const b=d>.46?8685955:10986656,v=c>.55?4540744:5988964;if(u&&h<115&&d>.725){const M=Math.min(l*.84,1.58+.78*c),y=.72+1.09*c;for(const S of[-1,1])z(S*M*.61,0,0,.24,M*1.19,y,v);s.tube(g(0,0,y),g(0,0,y+2.32*M),M,c>.44?8741708:6507579,8,M,"dark"),s.tube(g(0,0,y+2.32*M),g(0,0,y+2.87*M),M*1.11,v,8,0)}else{const M=Math.min(l*1.58,7+h*(p?.114:.079)),y=M*(.431+.207*c),S=Math.min(8.84,1.61+h*(.012+.027*d));z(0,0,0,M,y,S,b),z(0,0,S,M*.979,y*.97,Math.max(.44,S*.273),v);const _=S+Math.max(.44,S*.273);if(z(M*.144,0,_,M*(.249+.341*d),y*.746,1.04+c*1.78,b),d>.58&&l>3.2){const C=2.39+Math.min(h*.071,12)*c;s.tube(g(-M*.361,0,_),g(-M*.361,0,_+C),.142,v,4,.063)}}}const jo={nyc:[[6718866,9545641,9018530,5599872],[11772811,12500408,12759698,12757912],[9790285,8016453,7687746,10188638,6179910],[10850948,8946557,10784899]],seoul:[[7833235,7837346,9873844,6520203],[12893358,14932169,12630178,11708565],[9398359,11110001,11773078],[13946304,13023921,13684936,12500412]],tokyo:[[8030357,10400696,11447466,7700101],[12499367,11709088,13748154],[12162942,11904665,9268063,11635313],[12035225,13549226,13419451,11121081]]};function Ro(s){const{data:t}=s,e=re(83189),n=jo[t.id];for(let o=0;o<t.buildings.length;o++){if(s.omitted.has(o))continue;const[r,i]=t.buildings[o],a=i.length;if(a<3||r<1)continue;const h=t.buildingClasses?.[o],f=r>51||e()<.54,u=h==="A"?3:r>92||h==="O"?e()<.75?0:1:t.id==="nyc"?f?1:2:e()<.54?3:f?1:2,p=r/Math.max(1,Math.round(r/(u===0?3.79:2.96+e()*.49))),m={style:u,floor:p,bay:u===0?1.4+.81*e():2.24+e()*.93},l=n[u][Math.floor(e()*n[u].length)],d=s.ground(o),c=d+r;m.offsetZ=d,m.parcel=me(o+19303),t.id==="nyc"&&u===1&&r<96&&m.parcel<.547&&(m.style=2),t.id==="tokyo"&&r>25&&m.parcel>.74&&(m.style=0,m.bay=1.64+.407*me(o+51283));let w=0,x=0,g=0,z=0;const b=[];for(let S=0;S<a;S++){const[_,C]=i[S],[D,k]=i[(S+1)%a];w+=_,x+=C,b.push(new et(_,C));const A=Math.hypot(D-_,k-C);if(A<.01)continue;A>g&&(g=A,z=Math.atan2(k-C,D-_));const L=Math.min(-.27,d-4);s.facade([_,C,L],[D,k,L],[D,k,c],[_,C,c],l,m)}w/=a,x/=a;const v=S=>[i[S][0],i[S][1],c],M=me(51241+o)>.52?9210499:7828587;for(const[S,_,C]of so.triangulateShape(b,[]))s.face(v(S),v(_),v(C),null,M);let y=!1;if(g>13&&r>13&&e()<.48){y=!0;const S=Math.min(5.4,r*.058),_=Math.min(10,g*.29);s.box([w,x,c+S*.5],[_,_*.73,S],M,z,"metal"),r>56&&e()<.46&&(s.tube([w,x,c+S],[w,x,c+S+5.4],.108,7694428,4,.047),s.box([w,x,c+S+5.4],[.26,.26,.34],16665650,0,"light"))}y||To(s,o,w,x,c,z)}}function Io(s){if(s.mode!=="nyc")return()=>0;const t=new Map,e=(n,o)=>4096*Math.floor(n/48)+Math.floor(o/48);for(let n=0;n<=s.length;n+=6){const o=s.axis(n,0),r=-s.axis(n,1),i=e(o,r);t.has(i)||t.set(i,[]),t.get(i).push(o,r,n)}return(n,o,r)=>{if(r>45)return 0;let i=1/0,a=1300;const h=e(n,o);for(let u=-1;u<=1;u++)for(let p=-1;p<=1;p++){const m=t.get(h+u+p*4096);if(m)for(let l=0;l<m.length;l+=3){const d=(m[l]-n)**2+(m[l+1]-o)**2;d<i&&(i=d,a=m[l+2])}}return(1-J(859,880,a)+J(2468,2482,a))*(1-J(12,a>3760?44:21,r))}}function Uo(s,t){const e=new ie({map:s.grass,roughness:.92});return e.onBeforeCompile=n=>{n.uniforms.fines={value:s.dirt},n.uniforms.grit={value:s.pavement},n.uniforms.town={value:t.id==="tokyo"?2:t.id==="seoul"?1:0},n.vertexShader=`
      attribute vec2 verge;
      attribute float apron;
      varying float built;
      varying vec2 vStrip;
      varying vec3 bankXYZ;
    `+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      bankXYZ=position;
      vStrip=verge;built=apron;
    `),n.fragmentShader=`
      uniform sampler2D fines,grit;
      uniform float town;
      varying float built;
      varying vec3 bankXYZ;
      varying vec2 vStrip;
    `+n.fragmentShader.replace("#include <map_fragment>",`
      vec2 uvMap=bankXYZ.xz*.18;
      vec3 grass=texture2D(map,uvMap).rgb;
      float dust=texture2D(fines,uvMap*.587).r;
      float urban=texture2D(grit,uvMap*.82).g;
      float track=vStrip.x;
      float margin=vStrip.y;
      float shade=texture2D(fines,uvMap*.119).r;
      float grassLimit=(town>.5&&town<1.5)?2.76:3.51;
      // The source texture is dry straw. Retain its luminance at two
      // scales, then grade the turf from clipped tips to moist banks.
      vec2 crossGrain=uvMap*mat2(2.132,-1.519,1.519,2.132);
      float tips=texture2D(map,crossGrain+shade*.23).g;
      float blades=dot(grass,vec3(.32,.57,.11))+.73*(tips-.119);
      float growth=smoothstep(.093,.254,shade*.79+dust*.21);
      float wet=1.-smoothstep(1.5,10.,margin);
      vec3 greens=mix(vec3(.831,1.046,.399),vec3(.367,.966,.313),
        min(1.,.082+.789*growth+.235*wet));
      greens*=max(.042,blades)*(.714+1.49*shade)*(1.-.169*wet);
      float cityBlock=smoothstep(38.,127.,track+.51*margin);
      float vegetation=smoothstep(grassLimit,grassLimit+.42,track+.17*(shade-.19));
      vegetation*=(1.-cityBlock)*smoothstep(.38,1.4,margin);
      if(town>1.5)vegetation*=smoothstep(6.63,7.,track);
      vegetation*=1.-smoothstep(.26,.81,built);
      vec2 stone=(bankXYZ.xz*mat2(.75,.6614,-.6614,.75))*vec2(1.4,2.54);
      float seam=smoothstep(.469,.5,max(abs(fract(stone.x)-.5),abs(fract(stone.y)-.5)));
      seam*=1.-smoothstep(.03,.27,length(fwidth(stone)));
      vec3 ground=vec3(1.019,.971,.89)*(.123+.741*urban+.16*dust)*(1.-.261*seam);
      if(town>1.5)ground*=1.19;
      vec2 slabs=abs(fract(bankXYZ.xz*mat2(.766,.643,-.643,.766)*.308)-.5);
      float joint=smoothstep(.492,.499,max(slabs.x,slabs.y));
      vec3 lot=vec3(.060+.43*urban+.12*dust)*vec3(.97,.94,.901)*(1.-.22*joint);
      ground=mix(ground,lot,built*smoothstep(5.27,5.63,track));
      ground*=1.-.55*cityBlock;
      diffuseColor.rgb=mix(ground,greens,vegetation);
      diffuseColor.rgb*=.84+.139*smoothstep(1.8,4.3,track);
    `).replace("#include <lights_fragment_end>",`
      #include <lights_fragment_end>
      reflectedLight.directSpecular*=1.-.947*vegetation;
      reflectedLight.indirectSpecular*=1.-.879*vegetation;
    `)},e}function Fo(s,t,e){const[n,o,r,i]=new Uint32Array(e,0,4);let a=16;const h=(b,v)=>{const M=new b(e,a,v);return a+=b.BYTES_PER_ELEMENT*v,M},f=h(Float32Array,n*5),u=h(Uint32Array,o*3),p=h(Uint32Array,r*2),m=h(Float32Array,i*3);if(e.byteLength!==a)throw Error("Riverbank file is incomplete");const l=new Float32Array(n*3),d=new Float32Array(n*2),c=new Float32Array(n),w=Io(s.route);for(let b=0;b<n;b++)l[b*3]=f[b*5],l[b*3+1]=f[b*5+2],l[b*3+2]=-f[b*5+1],d[b*2]=f[b*5+3],d[b*2+1]=f[b*5+4],c[b]=w(f[b*5],-f[b*5+1],f[b*5+3]);const x=new Ne;x.setAttribute("position",new Te(l,3)),x.setAttribute("apron",new Te(c,1)),x.setAttribute("verge",new Te(d,2)),x.setIndex(new Te(u,1)),x.computeVertexNormals();const g=new ke(x,Uo(t,s.data));g.layers.enable(4),g.receiveShadow=!0,s.root.add(g);const z=b=>[f[5*b],f[5*b+1],f[5*b+2]];for(let b=0;b<p.length;b+=2){const v=z(p[b]),M=z(p[b+1]),y=([S,_])=>[S,_,-.84];s.face(v,M,y(M),y(v),7893867),f[p[b]*5+3]<83&&s.data.id!=="seoul"&&s.beam(v,M,.4,.227,11246984,"stone")}return m}function Vo(s,t){const[e,n,o,r,i]=new Int16Array(t,0,5),a=new Int16Array(t,10),h=new Float32Array(e*n*3),f=new Float32Array(h.length),u=[];for(let l=0;l<n;l++)for(let d=0;d<e;d++){const c=l*e+d,w=a[c]*.25;h[3*c]=r+d*o,h[3*c+1]=w,h[3*c+2]=l*o-i;const x=.64+.46*me(c);f[3*c]=.079*x,f[3*c+1]=.123*x,f[3*c+2]=.062*x,d&&l&&Math.max(a[c],a[c-1],a[c-e],a[c-e-1])>3&&u.push(c-e-1,c-1,c-e,c-e,c-1,c)}const p=new Ne;p.setAttribute("position",new Te(h,3)),p.setAttribute("color",new Te(f,3)),p.setIndex(u),p.computeVertexNormals();const m=new ke(p,new ie({vertexColors:!0,roughness:1}));m.layers.enable(4),s.add(m)}const Lt=new WeakMap,he=s=>Math.floor(s/18),$e=(s,t)=>65536*s+t;function Gt(s,t,e){const n=s.get(t);n?n.push(e):s.set(t,[e])}function No(s){const{position:t,verge:e}=s.attributes,n=t.array,o=e.array,r=s.index.array,i=new Map;for(let a=0;a<r.length;a+=3){const h=r[a],f=r[a+1],u=r[a+2];if(Math.min(o[2*h],o[2*f],o[2*u])>142)continue;const p=n[3*h],m=-n[3*h+2],l=n[3*f],d=-n[3*f+2],c=n[3*u],w=-n[3*u+2],x=he(Math.max(p,l,c)),g=he(Math.max(m,d,w));for(let z=he(Math.min(p,l,c));z<=x;z++)for(let b=he(Math.min(m,d,w));b<=g;b++)Gt(i,$e(z,b),a)}return function(h,f,u){const p=i.get($e(he(h),he(f)));if(!p)return null;for(let m=0;m<p.length;m++){const l=p[m],d=r[l],c=r[l+1],w=r[l+2],x=n[3*d],g=-n[3*d+2],z=n[3*c]-x,b=-n[3*c+2]-g,v=n[3*w]-x,M=-n[3*w+2]-g,y=z*M-b*v;if(Math.abs(y)<1e-10)continue;const S=((h-x)*M-(f-g)*v)/y;if(S<-1e-7||S>1.0000001)continue;const _=((f-g)*z-(h-x)*b)/y,C=1-S-_;if(_<-1e-7||C<-1e-7)continue;const D=C*n[3*d+1]+S*n[3*c+1]+_*n[3*w+1];return u?[D,C*o[2*d]+S*o[2*c]+_*o[2*w],C*o[2*d+1]+S*o[2*c+1]+_*o[2*w+1]]:D}return null}}function qo(s,t){const e=new Map,n=(o,r)=>Gt(e,$e(he(o),he(r)),[o,r]);for(const o of s.children){if(!o.isInstancedMesh||!o.instanceColor||!o.material.map||!o.layers.isEnabled(4))continue;const r=o.instanceMatrix.array;for(let i=0;i<o.count;i++)n(r[16*i+12],-r[16*i+14])}return e}function vt(s,t){const e=Lt.get(s);if(e?.indexed)return e.sampler;const n=s.root.children.find(a=>a.geometry?.attributes?.verge);if(!n)throw Error("Bank geometry must be loaded before shoreline scenery");const o=e?.lookup??No(n.geometry),r=qo(s.root),i={ground:(a,h)=>o(a,h,!1),sample:(a,h)=>o(a,h,!0),clear(a,h,f=1){const u=he(a+f),p=he(h+f),m=f*f;for(let l=he(a-f);l<=u;l++)for(let d=he(h-f);d<=p;d++){const c=r.get($e(l,d));if(c){for(const[w,x]of c)if((w-a)**2+(x-h)**2<=m)return!1}}return!0}};return Lt.set(s,{lookup:o,sampler:i,indexed:r.size>0||t!=null}),i}function Re(s,t){const e=new be,n=re(s*91+777),o=s%4*.25,r=.75-.25*Math.floor(s/4);for(let i=0;i<t;i++){const a=i*2.39996,h=i>2?.43*n():0,f=h*N(a),u=h*V(a),p=1-h*.68-.17*n(),m=p*(.55+n()*.229),l=m*N(a+.72),d=m*V(a+.72),c=new Z(.286,.297,.218),w=new Z(1.129,1.036,.982),x=e.add(f-l,-.063,u-d,o+.002,r+.002,c);e.add(f+l,-.063,u+d,o+.248,r+.002,c),e.add(f*1.54-l,p,u*1.54-d,o+.002,r+.248,w),e.add(f*1.54+l,p,u*1.54+d,o+.248,r+.248,w),e.quad(x,x+1,x+2,x+3)}return e.build(!0)}function Go(s,t){const e=new ie({map:s.canopy,roughness:1,side:ge,vertexColors:!0,alphaTest:.279});return e.userData.underWoods=!0,e.onBeforeCompile=n=>{n.uniforms.breeze=t.now,n.vertexShader=`uniform float breeze;
`+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 here=instanceMatrix[3].xyz;
      float leafDist=length(here-cameraPosition);
      float gust=.731*sin(breeze*1.6+here.x*.36+here.z*.58)+.291*sin(breeze*2.93+here.z*3.);
      transformed.x+=.116*position.y*position.y*gust;
    `),n.fragmentShader=n.fragmentShader.replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directSpecular*=.054;
        reflectedLight.indirectSpecular*=.069;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.157;
      `)},e}function Pt(s,t){const e=new ro(1,t),n=e.attributes.position,o=[];for(let r=0;r<n.count;r++){const i=n.getX(r),a=n.getY(r),h=n.getZ(r),f=1+.18*V(4.8*i+s)*N(3*a+7*h+.53*s),u=Math.min(a*f,.62+.16*i+.106*h)+.134*i-.157*h;n.setXYZ(r,f*i,u,f*h);const p=.53+.51*J(-.17,.62,u)+.082*N(i*11+h*9);o.push(p,p,p)}return e.setAttribute("color",new ye(o,3)),e.computeVertexNormals(),e}function Oo(s){const t=new ie({vertexColors:!0,roughness:.951});return t.userData.underWoods=!0,t.onBeforeCompile=e=>{e.uniforms.rockField={value:s.rock};const n=`varying vec3 boulderP,boulderN;
`;e.vertexShader=n+e.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      boulderP=(instanceMatrix*vec4(position,1.)).xyz;
      boulderN=normalize(mat3(instanceMatrix)*normal);
    `),e.fragmentShader=n+`uniform sampler2D rockField;
`+e.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 w=pow(abs(boulderN),vec3(3.));
      w/=max(.001,w.x+w.y+w.z);
      vec3 p=boulderP*.277;
      vec3 sunward=w.x*texture2D(rockField,p.zy).rgb+w.y*texture2D(rockField,p.xz).rgb+
        w.z*texture2D(rockField,p.xy).rgb;
      diffuseColor.rgb*=vec3(.073)+sunward*.902;
    `)},t}class Wo{constructor(t,e){this.kit=t,this.cells=new Map,this.stamp="",t.contacts=[];const n=Go(e,t.U),o=Oo(e),r=(a,h,f,u,p=!1)=>{const m=new qe(a,h,f);return m.count=0,m.frustumCulled=!1,m.castShadow=p,m.receiveShadow=!0,m.instanceMatrix.setUsage(Be),m.setColorAt(0,new Z(1,1,1)),t.root.add(m),{item:m,span:u,cap:f}},i=new ie({map:e.basalt.diffuse,normalMap:e.basalt.normal,normalScale:new et(.761,.761),vertexColors:!0,roughness:.836});i.userData.underWoods=!0,this.batches=[r(Re(0,3),n,8920,78),r(Re(1,4),n,5400,94),r(Re(4,5),n,5920,212,!0),r(Re(3,4),n,2642,95),r(Pt(5,0),o,2368,121,!0),r(Pt(14,1),o,1712,294,!0),r(Re(2,3),n,3140,87),...e.basalt.stones.map(a=>r(a.clone(),i,73,294,!0))]}put(t,e,n,o,r,i,a,h,f){const u=Math.floor(e/80)*4096+Math.floor(o/80);let p=this.cells.get(u);p||this.cells.set(u,p=[]),p.push([t,e,n,o,r,i,a,h,...f]),i>.54&&(t===2||t===4||t===5)&&this.kit.contacts.push([e,o,i,Math.max(.495,r),.732])}update(t,e){const{x:n,z:o}=t.position,r=[Math.floor(n/9),Math.floor(o/9),e].join(":");if(this.stamp===r)return;this.stamp=r;const i=new Ce,a=new Z,h=H(),f=[.49,.673,.862,1][e];for(const p of this.batches)p.item.count=0;const u=1+Math.ceil(294*f/80);for(let p=-u;p<=u;p++)for(let m=-u;m<=u;m++){const l=this.cells.get((Math.floor(n/80)+p)*4096+Math.floor(o/80)+m);if(l)for(let d=0;d<l.length;d++){const c=l[d],w=(n-c[1])**2+(o-c[3])**2;let x=c[0];if(x===5&&w<(.72+f*.28)**2*4410&&e>0){const S=7+Math.floor(c[7]*1.359)%3;this.batches[S].item.count<this.batches[S].cap&&(x=S)}const{item:g,span:z,cap:b}=this.batches[x];if(g.count>=b||w>(z*f)**2)continue;const v=J(1,.641,Math.sqrt(w)/(z*f)),M=x>6?1.25:1,y=x===7?1.425:x===9?1.631:x===8?.819:1;i.makeRotationY(c[7]).scale(h.set(M*c[4],y*c[5]*(.048+.952*v),M*c[6])),i.setPosition(c[1],c[2]-(1-v)*.12,c[3]),g.setMatrixAt(g.count,i),a.setRGB(c[8],c[9],c[10]),x>6&&a.multiplyScalar(2.14),g.setColorAt(g.count++,a)}}for(const{item:p}of this.batches)p.instanceMatrix.needsUpdate=!0,p.instanceColor.needsUpdate=!0}}function Yo(s){const t=new Map,e=14;for(let n=0;n<=s.length;n+=2){const o=s.axis(n,0),r=-s.axis(n,1),i=Math.floor(o/e)*4096+Math.floor(r/e);t.has(i)||t.set(i,[]),t.get(i).push(o,r)}return(n,o,r)=>{const i=Math.floor(n/e)*4096+Math.floor(o/e),a=(s.widthAt(0)+r)**2+1.21;for(let h=-1;h<=1;h++)for(let f=-1;f<=1;f++){const u=t.get(i+h*4096+f);if(u){for(let p=0;p<u.length;p+=2)if((n-u[p])**2+(o-u[p+1])**2<a)return!0}}return!1}}function Zo(s,t,e,n){const{route:o,data:r}=s,i=r.id==="zion",a=re(33101),h=(l,d)=>e.sample(l,d),f=Yo(o),u=i?[1.52,.888,.596]:[1,.991,1.06],p=i?[1.252,1.065,.847]:[.836,.913,.928],m=(l,d,c,w)=>{if(f(l,d,c+.23)||n?.(l,-d,c+.19))return;const x=c*(.527+a()*.672);t.put(c>.694?5:4,l,h(l,d)-.153*x,d,c,x,c*(.55+a()*.48),a()*te,u.map(g=>g*w))};for(let l=0;l<o.length;l+=2){if(r.bridges.some(([c,w])=>l>c&&l<w))continue;const d=o.sample(l,!0,!0);for(const c of[-1,1]){const w=l+800*c,x=1.22*Ee(.0138*w,802)+.37*Ee(.107*w,666),g=Ee(.021*w,933),z=c*28,b=h(d.x+z*d.dn,d.z+z*d.dx)-d.y,v=x+.5*J(1,7,b);for(let M=0;M<12;M++){const y=M<4,S=i?a()*1.6:.88,_=d.width+(y?.45+2.04*a():1.83+a()**1.37*(M<8?9:56)),C=_*c,D=a()*2,k=d.x+d.dn*C+d.dx*D,A=d.z+d.dx*C-d.dn*D,L=h(k,A),B=.621+.56*a();if(!y&&a()<(i?.68:.44)){const G=_>8&&a()<.38,X=G?1.6*a()**2+.31:.127+.61*a();if(a()<v*(i?.669:.537)){if(m(k,A,X*(G?1+.84*J(3,11,b):1),B),G)for(let de=0;de<4;de++)m(k+(a()-.5)*X*3.7,A+(a()-.5)*X*3.7,X*a()*.64,B);continue}}if(y&&a()<.282){m(k,A,a()**2*.174+.043,B);continue}if(g<.31&&a()>.36||!y&&Math.abs(L-d.y)>.99*_)continue;const E=!y&&a()<.51,P=E?2:a()<(i?.54:.162)?1:a()<.082?3:a()<.24?6:0,T=(E?.561+S*.72+.512*a():.129+a()**1.8*.533)*(y?.621:1),j=T*(E?1.466:1.146);if(!y&&f(k,A,j*.69+.08)||n?.(k,-A,j*.56))continue;const I=i&&P!==2?.86+.644*a():.873+.38*a(),R=Ee(.031*l+c*221.6+.087*_,862),U=P===2?i?1.47+1.16*R:.896+.867*R:1,F=i?.766+R*.353:.958+R*.12,q=j*(.68+.54*R),O=a()*te;i&&s.onGravelBar?.(k,A,1.55*Math.max(j,q))||t.put(P,k,L-.094*T,A,j,T,q,O,[p[0]*B*I*U,p[1]*B*F,p[2]*B*(P===2?1.52:.92)])}}}for(const l of r.rivers)if(!l.falls)for(let d=1;d<l.points.length;d++){const c=l.points[d],w=l.points[d-1],x=Math.atan2(w[1]-c[1],c[0]-w[0]);for(let g=0;g<5;g++){const z=(c[3]+a()*4-2.76)*(a()<.5?-1:1),b=c[0]-z*V(x),v=-c[1]+z*N(x);m(b,v,.206+a()**2*1.53,.878+a()*.36)}}}function Xo(s,t,e){const{route:n,data:o}=s,r=re(5760),{sample:i}=vt(s);for(let a=0;a<n.length;a+=2){const h=n.sample(a,!0,!0);if(o.id==="nyc"&&a>3794||o.id==="seoul"&&(a>762&&a<1758||a>7182&&a<7463))continue;const f=o.id==="tokyo";for(let u=0;u<14;u++){const p=u<6,m=r()>.49?1:-1,l=m*(p?3.16+r()*3.2:5.1+r()**1.6*43),d=r()*2,c=h.x+l*h.dn+d*h.dx,w=-h.z-l*h.dx+d*h.dn,x=i(c,w);if(!x||x[1]<(f?7.2:4.08)||x[2]<1.24||e?.(c,w,1.1,!0)||o.id==="nyc"&&(a<867||a>2476)&&x[1]<9.7)continue;const g=Ee(a*.038+m*712,92)*.74+Ee(a*.167+l*.21,308)*.26;if(g<.396||p&&g<.498)continue;const z=!p&&r()<.59||p&&r()<.23,b=z?2:r()<.261?3:r()<.43?1:6,v=(p?.118:.231)+(z?.93:.492)*(.18+.841*r()),M=v*(z?1.92:1.17),y=.736+.497*r();t.put(b,c,x[0]-.067*v,-w,M,v,M,r()*te,[y*.931,y,y*.853])}}}function Ko(s,t,e,n){const o=new Wo(s,t);return e?Zo(s,o,e,n):Xo(s,o,n),o}const $o={zion:{walls:[[365,407,1],[794,852,1],[1218,1251,1],[1654,1704,1],[2026,2050,1],[3521,3587,1],[4123,4157,1],[7441,7475,1],[7671,7745,1],[8029,8073,1],[8518,8553,1],[9152,9182,1]],fences:[[511,568,1],[4340,4385,-1],[4450,4497,-1],[4949,5008,1],[6336,6384,-1],[6892,6947,1],[8764,8837,1]],stones:[[54,77,1],[2440,2478,1],[5472,5518,-1],[9760,9796,1]],boards:[[43,1,"Riverside Walk"],[4426,-1,"The Grotto"]],markers:[1591,1619,2495,2524,2633,2754,3211,3256,3990,4045,7370,7402,7836,7888,8657,8690,9443,9476]},yosemite:{walls:[[365,404,-1],[2282,2316,-1],[2841,2897,-1],[16618,16648,-1],[19305,19356,-1],[19636,19668,-1]],fences:[[561,629,-1],[1736,1814,-1],[2057,2124,-1],[3747,3847,-1],[4088,4150,-1],[5480,5559,-1],[7264,7370,-1],[7799,7874,1],[8386,8468,1],[9341,9397,1],[9632,9741,1],[10636,10699,-1],[11202,11294,-1],[11998,12059,-1],[13730,13821,-1],[14914,14980,-1],[17076,17190,-1],[17331,17435,-1],[17594,17677,-1]],stones:[[1587,1618,1],[4550,4595,-1],[6790,6819,-1],[11436,11479,-1],[12929,12961,1],[15645,15681,-1],[18136,18174,-1],[19876,19901,-1]],boards:[[1487,1,"Bridalveil Fall"],[17315,-1,"El Capitan Meadow"],[19920,-1,"Valley View"]],markers:[107,143,973,1013,2590,2624,3423,3459,6245,6287,8215,8241,9801,9824,9963,9997,12353,12392,12506,12539,14263,14312,16268,16304,18736,18777,20126,20163]}},Ho=[12154451,11298631,12024149,11036747,12354912,11231298,12814433],Jo=[9867401,9604997,8617849,9473672,10394256,8486518,9736846],Ye=[8414022,8546125,9466707,7625539,10190174,8282953,9203800],ne=(s,t)=>{const e=n=>Math.min(255,Math.round((n&255)*t));return e(s>>16)<<16|e(s>>8)<<8|e(s)};function Ie(s){return()=>(s=1664525*s+1013904223>>>0)/4294967296}const Ze=(s,t)=>s[Math.floor(t()*s.length)],Fe=(s,t,e)=>s.map((n,o)=>n+(t[o]-n)*e);function Et(){const s=new Map,t=(r,i)=>r*65536+i,e=r=>Math.floor(r/10);function n(r,i,a){const h=r[0],f=r[1],u=i[0]-h,p=i[1]-f,m={x:h,n:f,dx:u,dn:p,r:a,inv:1/(u*u+p*p||1)};for(let l=e(Math.min(h,i[0])-a);l<=e(Math.max(h,i[0])+a);l++)for(let d=e(Math.min(f,i[1])-a);d<=e(Math.max(f,i[1])+a);d++){const c=t(l,d),w=s.get(c);w?w.push(m):s.set(c,[m])}}function o(r,i,a=0){for(let h=e(r-a);h<=e(r+a);h++)for(let f=e(i-a);f<=e(i+a);f++){const u=s.get(t(h,f));if(u)for(const p of u){const m=r-p.x,l=i-p.n,d=Math.min(1,Math.max(0,(m*p.dx+l*p.dn)*p.inv));if((m-d*p.dx)**2+(l-d*p.dn)**2<=(p.r+a)**2)return!0}}return!1}return{put:n,hit:o}}function Tt(s,t,e,n,o,r=null){for(let i=0;i<t.length;i++){const a=(i+1)%t.length;if(r&&!a){const{lo:h,hi:f,ridge:u}=r,p=Fe(t[i],t[a],h),m=Fe(e[i],e[a],f),l=Fe(p,m,.44);l[0]+=u[0],l[1]+=u[1],s.face(t[i],p,l,e[i],n[i],"dark"),s.face(e[i],l,m,null,ne(n[i],.972),"dark"),s.face(p,t[a],e[a],l,ne(n[i],.921),"dark"),s.face(l,e[a],m,null,ne(n[i],.898),"dark")}else s.face(t[i],t[a],e[a],e[i],n[i],"dark")}for(let i=2;i<t.length;i++)s.face(t[0],t[i],t[i-1],null,o,"dark"),s.face(e[0],e[i-1],e[i],null,o,"dark")}function Qo(s,t){const{route:e,data:n}=s,o=$o[n.id],r=Et(),i=Et();if(!o)return r.hit;const a=n.id==="zion",h=a?Ho:Jo,f=g=>t.sample(g[0],-g[1]);for(const g of s.root.children){if(!g.isInstancedMesh||!g.instanceColor||g.renderOrder!==2)continue;const z=g.instanceMatrix.array;for(let b=0;b<g.count*16;b+=16){const v=[z[b+12],-z[b+14]];i.put(v,v,Math.max(.37,.023*z[b+5]))}}function u(g,z,b){const v=e.sample(g,!0,!0),M=z*(v.width+b),y=v.x+v.dn*M,S=-v.z-v.dx*M,_=v.y+v.bank*M;function C(D,k,A=0){return[y+v.dn*D*z+v.dx*A,S-v.dx*D*z+v.dn*A,_+k]}return{point:C,x:y,n:S,h:_,floor:t.sample(y,-S)-_,dx:v.dx,dn:v.dn}}function p(g,z){return n.bridges.some(([b,v])=>g>=b-z&&g<=v+z)}function m(g,z,b){const v=Ie(g+349),M=Ie(739+g),y=B=>u(B,b,1.06),S=(a?.534:.414)+.084*v(),_=a?7357233:5262921,C=a?[0,.12,.48,.78,1]:[0,.22,.69,1],D=C.length-1;function k(B,E,P){if(!E)return Math.min(f(P.point(.34,0)),f(P.point(-.34,0)))-P.h-.115;const T=Math.min(1,(B-g)/2.4,(z-B)/2.4),j=.45+.55*T*T*(3-2*T),I=C[E],R=.016*Math.sin(.89*B+E*1.6)+.009*Math.sin(2.13*B-.91*E);return-.101+(S+.101)*j*I+R}const A=Math.ceil((z-g)/1.25);let L;for(let B=0;B<=A;B++){const E=g+(z-g)*B/A,P=y(E);if(p(E,8)||i.hit(P.x,P.n,.526))return}for(let B=0;B<=A;B++){const E=g+(z-g)*B/A,P=y(E),T=k(E,D,P)-.075,j=k(E,0,P)+.023,I=[P.point(-.212,j),P.point(.212,j),P.point(.212,T),P.point(-.212,T)];if(L){for(let R=1;R<4;R++){const U=(R+1)%4;s.face(L[R],L[U],I[U],I[R],_,"dark")}r.put(Fe(L[0],L[1],.5),Fe(I[0],I[1],.5),.41)}L=I}for(let B=0;B<D;B++){const E=B===D-1;let P=g;for(;P<z;){let U=function(X,de){const ue=y(X),W=k(X,B,ue)+.006,oe=k(X,B+1,ue)-.005,Q=Math.min((oe-W)*.29,.029+v()*.057),K=R-.019*v(),$=-R+.036*v(),ee=(ve,ce)=>ue.point(ve,ce,de*(.008+.013*v()));return[ee($,W+Q*.56),ee($+Q*.72,W),ee(K,W),ee(K-.017,oe-.58*Q),ee(K-Q,oe),ee($+Q,oe),ee($+.011,oe-Q)]};const T=P+(B===1?.45:.66)+(E?.79:.72)*v(),j=z-T<.47?z:T,I=ne(Ze(h,v),(E?1.097:.906+B*.031)*(.943+.125*v())),R=.291+.035*v()-(E?-.025:.015*B),F=[.78,.69,.91,.98,1.051,1.096,1],q=y(P),O=b*(.012+.032*M()),G=E||M()<.267?null:{lo:.27+.43*M(),hi:.23+.54*M(),ridge:[-q.dn*O,q.dx*O]};Tt(s,U(P,1),U(j,-1),F.map(X=>ne(I,X)),ne(I,.89),G),P=j}}}function l(g,z,b){const v=Ie(g+2131),M=Ie(g+6391),y=Math.round((z-g)/(a?2.78:3.04)),S=1.35+.18*v();let _;for(let C=0;C<=y;C++){let T=function(F,q,O){const G=O>0?1:0;return k.point(F*L+G*E,O+G*(q*P-.018*F),q*L+.013*G)};const D=g+(z-g)*C/y,k=u(D,b,S+.064*Math.sin(.11*D)+.04*v());if(p(D,8)||i.hit(k.x,k.n,.275)){_=void 0;continue}const A=ne(Ze(Ye,v),a?1.081:.895),L=.08+.025*v(),B=.75+.102*v(),E=.055*v()-.027,P=.053*v()-.026,j=[[-1,-.79],[-.62,-1],[1,-.86],[.88,.972],[-.79,1],[-1,.57]],I=j.map(([F,q])=>T(F,q,k.floor-.133)),R=j.map(([F,q])=>T(F,q,B));Tt(s,I,R,[.89,.84,.88,.93,1.12,1].map(F=>ne(A,F)),ne(A,1.31));const U=[.124+.037*v(),.549+.036*v()].map(F=>k.point(E*F/B,F));if(_){for(let F=0;F<2;F++){let ue=function(K,$,ee){const ve=.22-.76*M();return[[-1,-.53],[.31,-1],[1,-.27],[.84,.88],[-.86,1],[-.92,ve+.214],[-.82,ve+.042],[-1,ve]].map(([ae,fe])=>[$[0]+b*K.dn*ae*X,$[1]-b*K.dx*ae*X,$[2]+de*(fe+ee*ae)])};const q=_.rails[F],O=U[F],G=ne(Ze(Ye,v),a?1.097:1.024),X=(a?.066:.058)+.011*v(),de=X*(.89+.31*v()),W=ue(_,q,.28*v()-.14),oe=ue(k,O,.28*v()-.14),Q=[.62,.77,.87,1.22,1.054,.805,.976,.921];for(let K=0;K<W.length;K++){const $=(K+1)%W.length;s.face(W[K],W[$],oe[$],oe[K],ne(G,Q[K]),"dark")}}r.put(_.rails[0],U[0],.214)}if(C===0||C===y){const q=u(D+1.621*(C===0?1:-1),b,S+.324),O=q.point(0,q.floor-.074),G=k.point(.068,.514);s.beam(O,G,.105,.116,ne(A,.943),"dark"),r.put(O,G,.188)}r.put(U[0],U[0],.25),_={dx:k.dx,dn:k.dn,rails:U}}}function d(g,z,b){const v=Ie(g+1601);for(let M=g;M<z;M+=1.995+1.16*v()){const y=u(M,b,1.52+.59*v());if(p(M,7)||i.hit(y.x,y.n,.7))continue;const S=Ze(h,v),_=.357+.226*v(),C=.292+.143*v(),D=.332+.342*v(),k=a?6:8,A=[],L=[],B=[],E=.226*v()-.113,P=.34+.51*v();for(let T=0;T<k;T++){const j=2*Math.PI*(T+.194*v())/k,I=C*Math.cos(j),R=_*Math.sin(j),U=y.point(I,y.floor,R);U[2]=f(U)-.172,A.push(U),L.push(y.point(I+.076*Math.sin(j*3.7),y.floor+D*(.35+.36*v()),R+.086*Math.sin(j*2.1))),B.push(y.point(I*P+E,y.floor+D+.053*v()+E*R,P*R))}for(let T=0;T<k;T++){const j=(T+1)%k;s.face(A[T],A[j],L[j],L[T],ne(S,.69+.161*v()),"dark");const I=.891+.179*v();s.face(L[T],L[j],B[j],null,ne(S,I),"dark"),s.face(B[j],B[T],L[T],null,ne(S,I+.052),"dark"),T>=2&&s.face(B[0],B[T-1],B[T],null,ne(S,1.113),"dark")}r.put(y.point(0,0,-_*.57),y.point(0,0,_*.57),C+.112)}}function c(g,z){const b=u(g,z,.93);if(p(g,10)||i.hit(b.x,b.n,.28))return;const v=a?8412228:7103057,M=a?11635305:10195073,y=z===1?14999491:15119978,S=Math.atan2(-b.dx,b.dn),_=(.643+b.floor)*.5;s.box(b.point(0,_),[.113,.101,.9-b.floor],v,S,"dark"),s.box(b.point(0,.763),[.115,.103,.041],M,S,"dark");for(const C of[-1,1]){const D=(A,L)=>b.point(A,L,C*.053);s.face(D(-.048,.555),D(.048,.555),D(.048,.736),D(-.048,.736),4471346,"metal");const k=(A,L)=>b.point(A,L,C*.057);s.face(k(-.037,.59),k(.037,.59),k(.037,.705),k(-.037,.705),y,"stone")}r.put(b.point(0,0),b.point(0,0),.159)}function w(g,z,b){const v=u(g,z,2.997);if(p(g,12)||i.hit(v.x,v.n,1.85))return;const M=b.length>15?2.959:b.length>12?2.628:2.216,y=Math.atan2(-v.dx,v.dn)-z*.316,S=Math.cos(y),_=Math.sin(y),C=(B,E,P)=>[v.x+B*S+E*_,v.n+B*_-E*S,v.h+P],D=(B,E,P,T,j,I="dark")=>s.box(C(B,E,P),T,j,y,I),k=a?5781283:4798762,A=a?9985336:7689531,L=1.202+v.floor;for(const B of[-1,1]){const E=B*(M*.5-.26),P=f(C(E,0,0))-v.h-.129;D(E,-.101,(L+.266+P)*.5,[.171,.187,L+.266-P],A),D(E,-.101,L+.268,[.185,.196,.039],9596495);for(const T of[-.172,.172]){const j=B*(M*.5-.06);s.tube(C(j,.088,L+T),C(j,.109,L+T),.023,8417114,6)}D(E,-.101,P+.155,[.205,.207,.17],5326142,"metal")}D(0,.039,L,[M,.109,.572],k),D(0,.021,L+.306,[M+.099,.185,.074],A),D(0,.033,L-.303,[M+.035,.15,.056],ne(A,.824));for(let B=0;B<3;B++)D(0,-.035,L+.177*(B-1),[M-.045,.039,.168],ne(A,.76+.047*B));s.label(b,C(0,.101,L),[_,-S],M-.218,.423,16182218,k),r.put(C(-M*.5,0,0),C(M*.5,0,0),.296)}function x(g,z){const b=u(g,z,3.196);if(p(g,10)||i.hit(b.x,b.n,1.48))return;const v=(y,S,_)=>b.point(y,b.floor+S,_),M=Math.atan2(b.dn,b.dx);for(const y of[-.659,.659]){const S=f(v(0,0,y))-b.h-b.floor-.092;s.box(v(0,(.313+S)*.5,y),[.232,.398,.313-S],h[2],M,"dark"),s.box(v(0,.352,y),[.131,.565,.119],5455407,M,"dark"),s.beam(v(.196,.254,y),v(.296,.947,y),.075,.082,6047027,"dark")}for(let y=0;y<3;y++)s.box(v(y*.175-.175,.436,0),[1.864,.161,.063],Ye[y+1],M,"dark");for(let y=0;y<2;y++)s.box(v(.193+y*.022,.707+y*.165,0),[1.902,.064,.152],Ye[y+3],M,"dark");r.put(v(0,0,-.807),v(0,0,.807),.499)}for(const g of o.walls)m(...g);for(const g of o.fences)l(...g);for(const g of o.stones)d(...g);for(const g of o.boards)w(...g);for(const g of o.markers)c(g,-1),c(g,1);return a?(x(51,1),x(4433,-1)):(x(1496,1),x(17308,-1)),r.hit}function en(s){const t=new be,e=re(55372+s),n=s===0?19:s===1?29:14,o=s===2,r=s===1,i=r?new Z(.242,.319,.142):new Z(.381,.291,.089),a=r?new Z(.512,.671,.328):new Z(.812,.658,.324);function h(f,u,p,m,l,d,c,w,x,g){let z=-1;const b=N(m),v=V(m);for(let M=0;M<=3;M++){const y=M/3,_=(y*y*.54+.46*y)*d,C=c*(1-y*y*.92)*(.77+.26*V(y*4.1)),D=f+b*_,k=p+v*_,A=u+y*l-g*y*y*y,L=w.clone().lerp(x,y*.854),B=t.add(D-C*v,A,k+C*b,0,0,L);t.add(D+C*v,A+C*.47,k-C*b,0,0,L),M&&t.quad(z,z+1,B,B+1),z=B}}for(let f=0;f<n;f++){const u=f*2.3999,p=r?.04:.327*e(),m=.35+e()*.65,l=i.clone().multiplyScalar(.114+.163*e()),d=a.clone().multiplyScalar(.641+.514*e());if(r){const x=f/n,g=.378+.683*x;h(p*N(u),-.14,p*V(u),u,g,(.34+.752*m)*(1.14-.914*x),.052,l,d,(1-x)*.19);continue}const c=p*N(u),w=p*V(u);if(h(c,-.075,w,u+.682,m*(o?.62:1),.083+.409*e(),.012+.023*e(),l,d,.31*e()),f<5&&o){const x=.513+.4*m;h(c,-.04,w,u,x,.057,.012,l,i,0);const g=c+.057*N(u),z=w+.057*V(u),b=f%2?new Z(1.137,.509,.037):new Z(1.204,.749,.113);for(let v=0;v<6;v++){const M=v*te/6;h(g,x-.067,z,M,.066,.078,.029,b,b,.014)}}if(!o&&f<4){const x=.648+.389*e();h(c,-.04,w,u,x,.159,.012,i,d,0);const g=d.clone().multiplyScalar(1.42);h(c+.159*N(u),x-.06,w+.159*V(u),u,.232,.083,.026,d,g,.086)}}return t.build(!0)}function tn(s){const t=new ie({side:ge,vertexColors:!0,roughness:.962});return t.userData.underWoods=!0,t.onBeforeCompile=e=>{e.uniforms.windTime=s.now,e.vertexShader=`uniform float windTime;
`+e.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 pos=instanceMatrix[3].xyz;
      float bend=sin(windTime*2.27+.54*pos.z+.51*pos.x+position.z)+.329*sin(windTime*3.48+pos.x*.667);
      float gust=.68+.32*sin(pos.x*.123+windTime*1.11);
      transformed.xz+=vec2(.114,.051)*bend*gust*pow(max(0.,position.y),2.);
    `),e.fragmentShader=e.fragmentShader.replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(.082+.27*edge);
        reflectedLight.directSpecular*=.147;
      `)},t}function on(s,t,e){const{route:n,data:o,U:r}=s,i=o.id==="zion",a=tn(r),h=new Ce,f=new Z,u=new le,p=[1600,325,216].map((d,c)=>{const w=new qe(en(c),a,d);return w.instanceMatrix.setUsage(Be),w.count=0,w.frustumCulled=!1,w.receiveShadow=!0,w.setColorAt(0,f),s.root.add(w),w});let m;function l(d,c){const w=Math.floor(c/7);if(m===w*10+d)return;m=w*10+d;const x=[0,27,41,60][d];for(const z of p)z.count=0;const g=w*7+3.5;if(d>0)for(let z=1-x;z<x;z++){const b=Math.round(g+z);if(!n.loop&&(b<0||b>=n.length))continue;const v=n.sample(b,!0);if(o.bridges.some(([S,_])=>v.p>S-2&&v.p<_+2))continue;const M=re(98791+Math.round(v.p)*373),y=1-Math.max(0,(Math.abs(z)/x-.617)/.383);for(const S of[-1,1]){const _=V(.018*v.p+S*6.6)+.511*V(.331*v.p+.44*S)+.62*N(.46*S+.117*v.p);if(!(_<-.91&&M()<.7))for(let C=0;C<7;C++){const D=M()-.5,k=C<4,A=v.width+.461+(k?1.57:10.67)*M()**1.47,L=v.x+v.dx*D+S*v.dn*A,B=v.z-v.dn*D+S*v.dx*A,E=t.sample(L,B),P=M(),T=k?P<.059&&_>.363?2:0:P<(i?.273:.053)?1:P<.41&&_>.184?2:0,j=(T===1?.349+M()*.849:T===2?.21+M()*.341:.116+M()**1.432*(k?.336:.623))*(1+_*.171),I=j*(.964+M()*.487),R=.62+M()*.56,U=M()*te;if(Math.abs(E-v.y)>.536*A||A-I*.641<v.width+.084||e?.(L,-B,I*.58))continue;const F=p[T];if(F.count>=F.instanceMatrix.count)continue;h.makeRotationY(U).scale(u.set(I,j*y,I)).setPosition(L,E-.057*j,B);const q=i?.384+.3*M():.606+M()*.422;T===1?f.setRGB(R*.343,R*.405,R*.521):T===2?f.setRGB(R,R,i?R*.676:R*.951):f.setRGB((1.239-.91*q)*R,(.618+.236*q)*R,(.554+.414*q)*R),F.setMatrixAt(F.count,h),F.setColorAt(F.count++,f)}}}for(const z of p)z.visible=z.count>0,z.instanceMatrix.needsUpdate=z.instanceColor.needsUpdate=!0}return l}const ut=8,Ot=4608,ze=s=>Math.floor(s/ut),Ve=(s,t)=>65536*s+t;function nn(){const s=[],t=[],e=[],n=[],o=re(35467),r=new mt;function i(a,h,f,u,p,m){s.push(a,h,f),t.push(u,.963,p),e.push(...m)}for(let a=0;a<14;a++){const h=a*2.39996+o()*.812,f=Math.cos(h),u=Math.sin(h),p=.073+.167*o(),m=.053+.34*o(),l=f*p,d=u*p,c=.034+.042*o(),w=.386+.651*o(),x=s.length/3,g=[.016,.037,.011],z=[.093,.183,.031],b=a%5?[.233,.347,.089]:[.397,.396,.149];i(l-u*c,-.133,d+f*c,.1*f,.1*u,g),i(l+u*c,-.133,d-f*c,.1*f,.1*u,g),a<5&&(i(l+f*m*.36-u*c*.64,w*.62,d+u*m*.36+f*c*.64,.23*f,.23*u,z),i(l+f*m*.36+u*c*.64,w*.62,d+u*m*.36-f*c*.64,.23*f,.23*u,z),n.push(x,x+1,x+2,x+2,x+1,x+3)),i(l+f*m,w,d+u*m,f*.48,u*.48,b);const v=s.length/3;n.push(v-3,v-2,v-1)}r.setIndex(n),r.setAttribute("position",new ye(s,3)),r.setAttribute("normal",new ye(t,3)),r.setAttribute("color",new ye(e,3));for(const a of["tuft","tint"])r.setAttribute(a,new ft(new Float32Array(Ot*4),4).setUsage(Be));return r.instanceCount=0,r}function an(s,t){const e=new ie({vertexColors:!0,side:ge,roughness:1});return e.userData.underWoods=!0,e.onBeforeCompile=n=>{n.uniforms.meadowTime=s,n.uniforms.meadowRange=t,n.vertexShader=`
      uniform float meadowTime,meadowRange;
      attribute vec4 tuft,tint;
    `+n.vertexShader.replace("#include <beginnormal_vertex>",`
      #include <beginnormal_vertex>
      float a=cos(tuft.w), b=sin(tuft.w);
      mat2 yaw=mat2(a,b,-b,a);
      objectNormal.xz=yaw*objectNormal.xz;
    `).replace("#include <begin_vertex>",`
      #include <begin_vertex>
      float falloff=1.-smoothstep(meadowRange*.633,meadowRange,distance(cameraPosition.xz,tuft.xz));
      float phase=dot(tuft.xz,vec2(.731,-.518));
      float wind=sin(phase+1.73*meadowTime)+.37*sin(tuft.w+phase*2.14+meadowTime*2.61);
      transformed.xz=tuft.xz+falloff*(yaw*position.xz*tint.x+
        vec2(.167,.084)*wind*tint.y*position.y*position.y);
      // Sink the two buried root vertices an extra 5 cm at full extent.
      // At the edge of the batch, collapse the tuft to one point as before.
      transformed.y=tuft.y+(tint.y*position.y-(position.y<0.?.053:0.))*falloff;
      vColor.rgb*=tint.z*mix(vec3(.824,1.,.938),vec3(1.323,.942,1.063),tint.w);
    `),n.fragmentShader=n.fragmentShader.replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directSpecular*=.062;
        reflectedLight.indirectSpecular*=.036;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.107;
      `)},e}function sn(s,t){const{data:e,route:n}=s,o=e.id==="seoul",r=e.id==="tokyo",i=o?3.64:r?7.45:4.4,a=o?39:r?23:29,{clear:h}=vt(s),f=s.root.children.find(y=>y.geometry?.attributes.verge).geometry,{position:u,verge:p,apron:m}=f.attributes,l=f.index.array,d=u.array,c=p.array,w=m.array,x=new Map;function g(y,S,_,C,D){for(let k=ze(y);k<=ze(_);k++)for(let A=ze(S);A<=ze(C);A++)D(Ve(k,A))}for(let y=0;y<l.length;y+=3){const S=l[y],_=l[y+1],C=l[y+2],D=Math.min(c[2*S],c[2*_],c[2*C]),k=Math.max(c[2*S],c[2*_],c[2*C]);if(D>a||k<i||Math.min(w[S],w[_],w[C])>.15)continue;const A=d[S*3],L=-d[S*3+2],B=d[_*3]-A,E=-d[_*3+2]-L,P=d[C*3]-A,T=-d[C*3+2]-L,j=B*T-E*P;if(Math.abs(j)<1e-6)continue;const I={x:A,n:L,a:S,b:_,c:C,u:B,t:E,w:P,h:T,inv:1/j};g(A+Math.min(0,B,P),L+Math.min(0,E,T),A+Math.max(0,B,P),L+Math.max(0,E,T),R=>{let U=x.get(R);U||x.set(R,U={faces:[],cuts:[]}),U.faces.push(I)})}function z(y,S,_){const C=y[0],D=y[1],k=S[0]-C,A=S[1]-D,L={x:C,n:D,u:k,w:A,pad:_*_,inv:1/(k*k+A*A||1)};g(Math.min(C,S[0])-_,Math.min(D,S[1])-_,Math.max(C,S[0])+_,Math.max(D,S[1])+_,B=>x.get(B)?.cuts.push(L))}function b(y,S){for(let _=1;_<y.length;_++)z(y[_-1],y[_],S)}for(const y of s.walks)b(y,1.65);for(const y of e.water)b(y,.81),y.length&&z(y.at(-1),y[0],.81);for(const y of e.floatingWalks||[])b(y.axis,2.56);for(const y of e.trees||[])z(y,y,.57);for(const y of e.bridges)b(y.axis,y.width*.54+1.71);for(let y=0;y<n.length;y+=3)z(n.at(y),n.at(y+3),n.widthAt(y)+.82);for(const[,y]of e.buildings){let S=1/0,_=-1/0,C=1/0,D=-1/0;for(const[A,L]of y)S=Math.min(S,A),_=Math.max(_,A),C=Math.min(C,L),D=Math.max(D,L);const k={x0:S-.71,x1:_+.71,y0:C-.71,y1:D+.71};g(k.x0,k.y0,k.x1,k.y1,A=>x.get(A)?.cuts.push(k))}function v(y,S,_,C){for(const D of y.cuts)if(D.x0!==void 0){if(S>=D.x0&&S<=D.x1&&_>=D.y0&&_<=D.y1)return!0}else{const k=S-D.x,A=_-D.n,L=Math.max(0,Math.min(1,(k*D.u+A*D.w)*D.inv));if((k-L*D.u)**2+(A-L*D.w)**2<D.pad)return!0}return!h(S,_,C)||t?.(S,_,C,!0)}function M(y,S){const _=x.get(Ve(y,S));if(!_)return null;const C=re(Math.imul(Ve(y,S),51893)^756109),D=[],k=13;for(let A=0;A<k*k;A++){const L=(y+(A%k+C())/k)*ut,B=(S+(Math.floor(A/k)+C())/k)*ut,E=.508+.167*Math.sin(L*.32+B*.483+1.72*Math.sin(B*.267))+.166*Math.cos(B*.819-L*.431)+.125*Math.sin(L*1.77+B*.617);if(!(C()>.057+.927*E))for(const P of _.faces){const T=((L-P.x)*P.h-(B-P.n)*P.w)*P.inv;if(T<0||T>1)continue;const j=((B-P.n)*P.u-(L-P.x)*P.t)*P.inv,I=1-T-j;if(j<0||I<0)continue;const{a:R,b:U,c:F}=P,q=c[2*R]*I+c[2*U]*T+c[2*F]*j,O=c[2*R+1]*I+c[2*U+1]*T+c[2*F+1]*j;if(q<i||q>a||O<1.917||q+.51*O>81||w[R]*I+w[U]*T+w[F]*j>.15||v(_,L,B,.527))break;const G=d[3*R+1]*I+d[3*U+1]*T+d[3*F+1]*j,X=(1-J(2,7,O))*J(5,9,q),de=.075+(.065+.155*C())*E+.199*X,ue=.284+C()*.171+.126*E,W=.772+C()*.397,oe=.827*C()*(1-.36*E)+.21*X;D.push(L,G-.009,-B,C()*te,ue,de,W,oe);break}}return new Float32Array(D)}return M}function rn(s,t,e){const n=sn(s,e),o={value:0},r={value:1},i=nn(),a=an(o,r),h=new ke(i,a);h.frustumCulled=!1,h.receiveShadow=!0,s.root.add(h);const{tuft:f,tint:u}=i.attributes;let p=new Map,m;return(l,d,c,w)=>{o.value=c;const x=4*Math.round(l.position.x/4),g=-4*Math.round(l.position.z/4),z=Ve(x,g)*4+d;if(z===m)return;m=z;const b=r.value=[0,14,21,28][d];if(i.instanceCount=0,!b){p.clear();return}const v=new Map,M=b+3;for(let y=ze(x-M);y<=ze(x+M);y++)for(let S=ze(g-M);S<=ze(g+M);S++){const _=Ve(y,S),C=p.has(_)?p.get(_):n(y,S);if(v.set(_,C),!!C)for(let D=0;D<C.length&&i.instanceCount<Ot;D+=8){if((C[D]-x)**2+(C[D+2]+g)**2>M*M)continue;const k=i.instanceCount++;f.setXYZW(k,C[D],C[D+1],C[D+2],C[D+3]),u.setXYZW(k,C[D+4],C[D+5],C[D+6],C[D+7])}}p=v;for(const y of[f,u])y.clearUpdateRanges(),i.instanceCount&&(y.addUpdateRange(0,4*i.instanceCount),y.needsUpdate=!0)}}const cn=new le(0,1,0),ln=[13207394,9066052,14066815,15449241,8737348,12684142,7620146,13604473],fn=[16248547,13946561,2043193,4543572,14262348,6716261,9782058,3427939,9987925,6833756],dn=[2237482,5265516,3686468,4468275,3750975,2238265,6905426],un=[2630690,5718067,2039582,7627100,3747885,3879213],pn=[14932165,12270369,3095635,5199967,2368553,13159372,16446957];function hn(s,t,e,n){const o=lt(s/t+(e>0?.5:0),1),r=n?.36:.567,i=Se((o-r)/(1-r)),a=V(Math.PI*i);return{ahead:t*(.5*r-o+J(0,1,i)),height:(n?.297:.136)*a*a*(1.31-.704*i),toe:a*(n?-1.01:-.574)*(1-i*1.08),phase:o,contact:r}}function mn(s,t){const{clear:e,sample:n}=vt(s),o=s.data.id==="tokyo",r=s.data.id==="seoul",i=o?s.data.trees:[],a=[];function h(f){const u=f.at(-1)?.s??0;if(u<12.5)return;const p=f[0];let m=p.x,l=p.x,d=p.z,c=p.z;for(const w of f)m=Math.min(w.x,m),l=Math.max(w.x,l),d=Math.min(w.z,d),c=Math.max(w.z,c);a.push({points:f,length:u,minX:m,maxX:l,minZ:d,maxZ:c})}for(const f of s.walks){let u=[];for(let p=0;p<f.length;p++){const[m,l,d]=f[p],c=u.at(-1),w=c?Math.hypot(m-c.x,l+c.z):0,x=n(m,l);if(!x||x[1]<(o?3.77:3.71)||x[2]<.705||!e(m,l,.88)||!r&&t(m,l,.54)||c&&(w>3.74||Math.abs(d-c.y)>.095*w)||o&&i.some(g=>(m-g[0])**2+(l-g[1])**2<.852)){h(u),u=[];continue}c&&w<.001||u.push({x:m,y:d,z:-l,s:(c?.s??0)+w})}h(u)}return a}function Xe(s,t){let e=0,n=s.length-1;for(;n-e>1;){const a=e+n>>1;s[a].s<t?e=a:n=a}const o=s[e],r=s[n],i=Se((t-o.s)/(r.s-o.s));return new le(Y(o.x,r.x,i),Y(o.y,r.y,i),Y(o.z,r.z,i))}function Ue(s,t=10){const e=[],n=[],o=[];for(const[i,[a,h,f,u=0,p=1]]of s.entries())for(let m=0;m<t;m++){const l=te*m/t;e.push(h*N(l)+u,a,f*V(l)),n.push(p,p,p);const d=i*t+m,c=i*t+(m+1)%t;i&&o.push(d-t,d,c,c,c-t,d-t)}const r=new Ne;return r.setAttribute("position",new ye(e,3)),r.setAttribute("color",new ye(n,3)),r.setIndex(o),r.computeVertexNormals(),r}function gn(s,t){const e=re(18824),n=[],o=S=>S[Math.floor(e()*S.length)],r=mn(s,t);for(const S of r){const _=Math.max(1,Math.floor(S.length/(38+e()*34)));if(!(S.length<23&&e()<.36))for(let C=0;C<_;C++){const D=.91+.178*e(),k=e()<(s.data.id==="seoul"?.413:.249),A=(k?1.967:1.262)*D*(.955+.136*e()),L=A*(k?1.409:.875)*(.898+e()*.21);n.push({...S,tall:D,jog:k,stride:A,speed:L,origin:e()*488,coating:o(fn),pants:o(dn),skin:o(ln),hair:o(un),shoe:o(pn),pack:!k&&e()<.42,hat:e()<(k?.43:.16),wide:.916+e()*.233,from:C*S.length/_+1,span:S.length/_-2})}}const i=s.root,a=[],h=new ie({roughness:.842,vertexColors:!0});h.onBeforeCompile=S=>{S.fragmentShader=S.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
 gl_FragColor.a=2.;`)};const f=26,u=new Z,p=new le,m=new Ce,l=new Ce,d=new io,c=new le;function w(S,_=1){const C=new qe(S,h,f*_);return C.count=0,C.frustumCulled=!1,C.castShadow=C.receiveShadow=!0,C.instanceMatrix.setUsage(Be),C.setColorAt(0,u),a.push(C),i.add(C),(D,k,A,L,B=1,E=1,P=1,T=0)=>{typeof T=="number"?m.makeRotationZ(T):m.makeRotationFromQuaternion(T),m.scale(p.set(B,E,P)).setPosition(k,A,L).premultiply(l),C.setMatrixAt(C.count,m),C.setColorAt(C.count++,u.setHex(D))}}const x=w(Ue([[-.042,.018,.036,0,.38],[-.026,.116,.141,0,.722],[.014,.152,.17,0,.856],[.11,.137,.144,0,.775],[.221,.127,.144,0,.917],[.361,.145,.18,.016],[.442,.113,.214,0,.93],[.49,.094,.182,0,.887],[.548,.069,.073,0,.514],[.556,.012,.014]],14)),g=w(Ue([[0,.02,.042,.044,.42],[.027,.074,.074,.028,.712],[.084,.099,.087,.01,.91],[.109,.104,.093,.008],[.173,.1,.09,-.002,.921],[.211,.071,.068,-.012],[.223,.012,.013,0,.74]],14)),z=w(Ue([[-1,.05,.05,0,.61],[-.75,.661,.661,0,.71],[-.4,.918,.918],[0,1,1],[.41,.913,.915],[.76,.64,.661],[1,.062,.062]],10),22),b=w(Ue([[-.569,.19,.16,0,.673],[-.456,.83,.743,0,.874],[-.261,.928,.931,.033],[.16,1,1],[.422,.938,.871,0,.887],[.563,.32,.32,0,.687]],9),17),v=w(Ue([[-.074,.073,.047,.058,.53],[-.057,.133,.057,.045,.69],[-.012,.123,.051,.037],[.011,.071,.046,.001],[.041,.051,.031,0,.79]],12),2);function M(S,_,C,D,k,A,L,B,E=B){c.set(k-_,A-C,L-D);const P=c.length();d.setFromUnitVectors(cn,c.normalize()),b(S,(_+k)*.5,(C+A)*.5,(D+L)*.5,B,P,E,d)}function y(S,_){const{span:C,tall:D,jog:k,stride:A,skin:L,coating:B,pants:E,wide:P}=S,j=C+(k?2.62:1.41),I=lt(_*S.speed+S.origin,2*j),R=I>=j?-1:1,U=lt(I,j),F=S.from+(R>0?Math.min(C,U):Math.max(0,C-U)),q=J(C,j,U),O=J(0,.621,U)*J(C,C-.661,U),G=Xe(S.points,F),X=Xe(S.points,F+.572).sub(Xe(S.points,F-.572)),de=Math.atan2(-X.z,X.x)+(R>0?0:Math.PI)+q*Math.PI;l.makeRotationY(de).scale(p.setScalar(D)).setPosition(G);const ue=U*te/A,W=.914-O*((k?.04:.021)*N(2*ue-2.11)+(k?.054:.018)),oe=k?.146:.044,Q=.49*oe;x(B,0,W,0,P,1,P,-oe),z(L,Q,W+.538,0,.067,.098,.064);const K=Q+.043;g(L,K,W+.546,0,1,1,1,-.054),z(L,K+.104,W+.637,0,.021,.029,.019,-.17),z(S.hair,K-.032,W+.699,0,.101,.105,.1),z(S.hair,K-.081,W+.645,0,.047,.081,.09),S.hat&&(z(E,K-.01,W+.721,0,.125,.088,.11),z(E,K+.101,W+.714,0,.084,.009,.091,-.052)),S.pack&&(z(3488060,Q-.202,W+.294,0,.107,.218,.154,-oe),z(E,Q-.269,W+.239,0,.072,.124,.128));for(const $ of[-1,1]){const ee=hn(U,A,$,k),ve=ee.ahead*O*R,ce=Xe(S.points,F+ve),ae=O*ee.toe,fe=(ce.y-G.y)/D+.074+O*ee.height,xe=O*ee.ahead/D,pe=(k?.057:.101)*$,De=Math.hypot(xe,W-fe),Ge=Math.sqrt(Math.max(7e-4,.451**2-(De*.5)**2)),Me=.5*xe+(W-fe)/De*Ge,_e=.5*(W+fe)+xe/De*Ge,tt=$*.098*P;M(E,-.017,W,tt,Me,_e,pe,.094*P,.084*P),k&&M(L,.7*Me,Y(W,_e,.7),pe,Me,_e-.03,pe,.086,.073),M(k?L:E,Me,_e,pe,xe,fe,pe,k?.058:.074,k?.053:.067),k&&M(14802649,Y(xe,Me,.32),Y(fe,_e,.32),pe,xe,fe,pe,.052),v(S.shoe,xe,fe,pe,1,1,1,ae),z(15196632,xe+.054,fe-.061,pe,.144,.018,.056,ae);const ot=(k?.612:.47)*O*N(te*(ee.phase-.022)),xt=.419+W,nt=Q-.299*V(ot+.15),at=xt-.3*N(ot+.15),Le=.207*P*$,yt=Le*1.239;M(B,Q,xt,Le,nt,at,yt,.067*P,.066*P);const st=(k?1.246:.435)-ot*.947,bt=nt+.266*V(st),wt=at-.266*N(st);M(k?L:B,nt,at,yt,bt,wt,Le,.054,.049),z(L,bt,wt,Le,.043,.061,.036,st),S.pack&&M(3158325,Q+.074,W+.47,Le*.613,Q+.108,W+.244,Le*.61,.022,.027),z(L,K-.021,W+.631,$*.09,.017,.027,.014)}}return{count:n.length,update(S,_,C){for(const B of a)B.count=0;const{x:D,z:k}=S.position,A=[64,94,132,179][_];let L=0;for(const B of n)if(!(D<B.minX-A||D>B.maxX+A||k<B.minZ-A||k>B.maxZ+A)&&(y(B,C),++L===f))break;for(const B of a)B.visible=B.count>0,B.visible&&(B.instanceMatrix.needsUpdate=!0,B.instanceColor.needsUpdate=!0)}}}const vn=`
uniform mat4 districtVP;
uniform sampler2D districtZ;
uniform float districtTexel;
varying vec3 cityAt;
float lightAt(vec2 st,float d){
  return smoothstep(-.000118,.000061,texture2D(districtZ,st).x-d);
}
float skyGap(){
  vec3 ground=(districtVP*vec4(cityAt,1.)).xyz*.5+.5;
  vec2 origin=ground.xy;
  float margin=max(abs(origin.x-.5),abs(origin.y-.5));
  if(margin>.496)return 1.;
  float z=ground.z-(.048/512.)-.000146-clamp(fwidth(ground.z)*.39,.0,.00179);
  vec2 s=origin/districtTexel-.5;
  vec2 uv=(floor(s)+.5)*districtTexel;
  vec2 f=fract(s);
  float x0=lightAt(uv,z);
  float x1=lightAt(uv+vec2(districtTexel,0.),z);
  float x2=lightAt(uv+vec2(0.,districtTexel),z);
  float x3=lightAt(uv+districtTexel,z);
  float visible=mix(mix(x0,x1,f.x),mix(x2,x3,f.x),f.y);
  return mix(visible,1.,smoothstep(.383,.49,margin));
}
`,xn=`
  float directGap=skyGap();
  reflectedLight.directDiffuse*=.116+.884*directGap;
  reflectedLight.directSpecular*=.154+.846*directGap;
  reflectedLight.indirectDiffuse*=.741+.259*directGap;
  reflectedLight.indirectSpecular*=.691+.309*directGap;
`;class yn{constructor(t,e){const{root:n,material:o}=t;this.camera=new St(-1920,1920,1260,-1260,5,10800),this.camera.layers.set(5),this.top=new St(-768,768,768,-768,1,769),this.top.layers.set(5),this.top.up.set(0,0,-1),this.roofs=e(new Ke(4,4,{depthTexture:new Ct(4,4,_t)})),o.defines={...o.defines,REFLECT_BLOCKS:1},this.bias=new Ce,this.sun=new le,this.centre=new le(1/0,0,1/0),this.step={value:1/2048},this.target=e(new Ke(4,4,{depthTexture:new Ct(4,4,_t)})),this.override=e(new co({side:ge,colorWrite:!1,depthWrite:!0}));const r=new Set;n.traverse(i=>{const a=i.material;if(!a||r.has(a)||a!==o&&!i.geometry.attributes.pavingAxis&&!i.geometry.attributes.verge&&!a.userData?.underWoods&&!i.isInstancedMesh||!a.isMeshStandardMaterial)return;r.add(a);const h=a.onBeforeCompile,f=a.customProgramCacheKey();a.customProgramCacheKey=()=>f+"/district",a.onBeforeCompile=(u,p)=>{h.call(a,u,p),u.uniforms.districtVP={value:this.bias},u.uniforms.districtZ={value:this.target.depthTexture},u.uniforms.districtTexel=this.step,a===o&&(u.uniforms.roofline={value:this.roofs.depthTexture},u.uniforms.blockCentre={value:this.centre}),u.vertexShader=`varying vec3 cityAt;
`+u.vertexShader.replace("#include <project_vertex>",`
          #include <project_vertex>
          vec4 districtVertex=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            districtVertex=instanceMatrix*districtVertex;
          #endif
          cityAt=(modelMatrix*districtVertex).xyz;
        `),u.fragmentShader=vn+u.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+xn)}})}draw(t){const{ren:e,scene:n,cam:o,light:r,level:i}=t,a=i>=2?3072:1536,h=r.sun.value,f=Math.round(o.position.x/192)*192,u=Math.round(o.position.z/192)*192;if(this.centre.x===f&&this.centre.z===u&&this.sun.dot(h)>.99974&&this.target.width===a)return;const p=this.centre.x!==f||this.centre.z!==u||this.target.width!==a;this.target.setSize(a,a),this.step.value=1/a,this.sun.copy(h),this.centre.set(f,0,u);const m=this.camera;m.position.copy(this.centre).addScaledVector(h,5e3),m.lookAt(this.centre),m.updateMatrixWorld();const{elements:l}=m.matrixWorldInverse,d=3840/a,c=2520/a;l[12]=Math.round(l[12]/d)*d,l[13]=Math.round(l[13]/c)*c,m.matrixWorld.copy(m.matrixWorldInverse).invert(),m.matrixAutoUpdate=!1,m.matrixWorldAutoUpdate=!1,m.matrix.copy(m.matrixWorld),this.bias.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse);const w=e.getRenderTarget(),x=n.overrideMaterial,g=e.shadowMap.autoUpdate;try{if(e.shadowMap.autoUpdate=!1,n.overrideMaterial=this.override,p){const z=i>=2?1536:768;this.roofs.setSize(z,z),this.top.position.set(f,769,u),this.top.lookAt(this.centre),e.setRenderTarget(this.roofs),e.render(n,this.top)}e.setRenderTarget(this.target),e.render(n,m)}finally{n.overrideMaterial=x,e.shadowMap.autoUpdate=g,e.setRenderTarget(w),m.matrixAutoUpdate=!0,m.matrixWorldAutoUpdate=!0}}}const bn=`
attribute vec4 crown;
attribute vec3 shade;
uniform vec2 centre;
uniform vec3 lamp;
varying vec2 pos;
varying vec3 strength;
void main(){
  vec2 sun=normalize(lamp.xz);
  vec2 across=vec2(sun.y,-sun.x);
  float root=shade.x;
  float projected=crown.z*min(4.32,.748/max(.083,lamp.y));
  vec2 extent=mix(vec2(max(crown.w,1.32),crown.w+projected*.56),vec2(crown.w*1.46),root);
  vec2 axis=crown.xy-sun*projected*.569*(1.-root);
  vec2 q=axis+across*position.x*extent.x+sun*position.y*extent.y;
  pos=position.xy;
  strength=shade;
  gl_Position=vec4((q-centre)/288.,0.,1.);
}
`,wn=`
varying vec2 pos;
varying vec3 strength;
void main(){
  vec2 uv=pos;
  float r=dot(uv,uv);
  float broad=(1.-smoothstep(.13,.991,r))*.37+.63*exp(-4.*r);
  float root=exp(-51.*r);
  float glass=1.-smoothstep(.15,.91,r+.063*sin(16.*uv.y+9.*uv.x));
  gl_FragColor=vec4(strength.x*strength.y*(.671*broad+.48*root),
    (1.-strength.x)*strength.y*glass,strength.z*broad,0.);
}
`;class Mn{constructor(t,e,n){this.U=t.U,this.centre=new et(1/0,1/0),this.sun=new le,this.scene=new lo,this.camera=new fo;const o=this.target=n(new Ke(1152,1152,{depthBuffer:!1})),r=[],i=[];function a(l,d,c,w,x=.67){r.push(l,d,c,w,l,d,c,w),i.push(1,x,.371*x,0,x,0)}for(const l of t.root.children){if(!l.isInstancedMesh||!l.count||!l.instanceColor||!l.material.map)continue;const d=l.material.map===e.fir;if(!d&&l.material.map!==e.canopy)continue;const c=l.instanceMatrix.array;for(let w=0;w<l.count;w++){const x=w*16,g=c[x+5];if(g<1.1)continue;const z=Math.hypot(c[x],c[x+2]);a(c[x+12],c[x+14],g,z*(d?.244:.416),.756)}}for(const[l,d,c,w,x]of t.contacts||[])a(l,d,c,w,x);const h=new Vt({uniforms:{centre:{value:this.centre},lamp:{value:this.sun}},transparent:!0,depthTest:!1,depthWrite:!1,blending:uo,premultipliedAlpha:!0,vertexShader:bn,fragmentShader:wn}),f=n(new ht(2,2)),u=n(new mt);u.index=f.index,u.attributes.position=f.attributes.position,u.setAttribute("crown",new ft(new Float32Array(r),4)),u.setAttribute("shade",new ft(new Float32Array(i),3)),u.instanceCount=r.length/4;const p=new ke(u,n(h));p.frustumCulled=!1,this.scene.add(p),this.scene.background=new Z(0);const m=new Set;t.root.traverse(l=>{const d=l.material;if(!(l.geometry?.attributes.verge||l.geometry?.attributes.pavingAxis||d?.userData?.underWoods)||m.has(d))return;m.add(d);const c=d.onBeforeCompile,w=d.customProgramCacheKey();d.customProgramCacheKey=()=>w+"/wood-cover",d.onBeforeCompile=(x,g)=>{c.call(d,x,g),x.uniforms.dapple={value:o.texture},x.uniforms.standOrigin={value:this.centre};const z=`varying vec2 stemCoords;
`;x.vertexShader=z+x.vertexShader.replace("#include <project_vertex>",`
          #include <project_vertex>
          vec4 stampP=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            stampP=instanceMatrix*stampP;
          #endif
          stemCoords=(modelMatrix*stampP).xz;
        `),x.fragmentShader=z+`uniform sampler2D dapple;uniform vec2 standOrigin;
`+x.fragmentShader.replace("#include <opaque_fragment>",`
            float treeDist=distance(cameraPosition.xz,stemCoords);
            vec3 standShade=texture2D(dapple,.5+(stemCoords-standOrigin)/576.).rgb;
            standShade*=1.-smoothstep(142.,225.,treeDist);
            float farShade=.136+.864*smoothstep(17.,46.,treeDist);
            outgoingLight*=1.-vec3(.64,.61,.542)*standShade.r;
            outgoingLight*=1.-vec3(.693,.644,.583)*standShade.g*farShade;
            #include <opaque_fragment>
          `)}})}draw(t){const{x:e,z:n}=t.cam.position,o=96*Math.round(e/96),r=96*Math.round(n/96);if(this.centre.x===o&&this.centre.y===r&&this.sun.dot(this.U.sun.value)>.9992)return;this.centre.set(o,r),this.sun.copy(this.U.sun.value);const i=t.ren.getRenderTarget();try{t.ren.setRenderTarget(this.target),t.ren.render(this.scene,this.camera)}finally{t.ren.setRenderTarget(i)}}}function Wt(...s){let t=0;for(const e of s){const n=e.attributes.position;for(let o=0;o<n.count;o++)t=Math.max(t,Math.hypot(n.getX(o),n.getZ(o)))}return t+.006}function kn(s){const t=new Map,e=i=>Math.floor(i/24),n=(i,a)=>i*65536+a,o=s.length,r=s.data;for(let i=0;i<o;i++){const a=r[i*3],h=-r[i*3+1],f=r[i*3+3]-a,u=-r[i*3+4]-h,p={x:a,z:h,u:f,v:u,inv:1/Math.max(1e-8,f*f+u*u),span:s.widthAt(i+.5)},m=e(Math.min(a,a+f)),l=e(Math.max(a,a+f)),d=e(Math.min(h,h+u)),c=e(Math.max(h,h+u));for(let w=m;w<=l;w++)for(let x=d;x<=c;x++){const g=n(w,x);t.has(g)||t.set(g,[]),t.get(g).push(p)}}return(i,a,h)=>{let f=h;const u=h+4.4;for(let p=e(i-u);p<=e(i+u);p++)for(let m=e(a-u);m<=e(a+u);m++){const l=t.get(n(p,m));if(l)for(const d of l){const c=i-d.x,w=a-d.z,x=Math.max(0,Math.min(1,(d.u*c+d.v*w)*d.inv)),g=(c-x*d.u)**2+(w-x*d.v)**2;g<(f+d.span+.35)**2&&(f=Math.min(f,Math.sqrt(g)-d.span-.35))}}return Math.max(0,f)}}function zn(s){const t=s.root.children.find(x=>x.material?.userData?.resolution)?.material;if(!t)return;const[e,n,o]=s.data.sun,r=2048,i=1024,a=5.5,h=-395,f=665,u=new Uint8Array(r*i),p=Math.hypot(e,o),m=e/p,l=o/p;for(const x of s.root.children){if(x.renderOrder!==2)continue;const{seedling:g,habit:z}=x.geometry?.attributes||{};if(!g&&(!x.isInstancedMesh||!x.instanceColor))continue;const b=x.instanceMatrix?.array,v=g?g.count:x.count;for(let M=0;M<v;M++){const y=M*16,S=g?z.getX(M):Math.hypot(b[y],b[y+2]),_=g?g.getW(M):b[y+5],C=g?g.getX(M):b[y+12],D=g?g.getZ(M):b[y+14],k=S*.303/a+.726,A=p/n*_*.448/a,L=k+A,B=r*.5+(C-h)/a-m*A-.5,E=i*.5+(D-f)/a-l*A-.5,P=Math.max(0,Math.ceil(E-L)),T=Math.min(i-1,Math.floor(E+L)),j=Math.max(0,Math.ceil(B-L)),I=Math.min(r-1,Math.floor(B+L));for(let R=P;R<=T;R++)for(let U=j;U<=I;U++){const F=((U-B)*m+(R-E)*l)/L,q=((U-B)*l-(R-E)*m)/k,O=1-F*F-q*q;if(O<=0)continue;const G=R*r+U;u[G]+=(255-u[G])*.878*O*O}}}const d=new He(u,r,i,po);d.generateMipmaps=!0,d.magFilter=Je,d.minFilter=Qe,d.needsUpdate=!0,t.addEventListener("dispose",()=>d.dispose());const c=t.onBeforeCompile,w=t.customProgramCacheKey();t.customProgramCacheKey=()=>w+"/canopy",t.onBeforeCompile=function(x,g){c.call(this,x,g),x.uniforms.forestCover={value:d},x.uniforms.coverGrid={value:new ho(h,f,1/(r*a),1/(i*a))},x.fragmentShader=`uniform sampler2D forestCover;uniform vec4 coverGrid;
`+x.fragmentShader.replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        vec2 coverUV=.5+(mapPoint.xz-coverGrid.xy)*coverGrid.zw;
        float coverAmount=texture2D(forestCover,coverUV).r*smoothstep(133.,217.,range);
        reflectedLight.directDiffuse*=1.-coverAmount*.803;
        reflectedLight.indirectDiffuse*=1.-coverAmount*vec3(.572,.525,.421);
      `)}}function Sn(s){const t=re(8712+s*2157),e=s===0,n=s===2,o=[.399,.157,.303][s],r=[17,23,19][s],i=f=>[.004*V(f*8+s)*f,f,.005*V(f*6-s)*f],a=[-.086,.071,.16,.31,.47,.63,.77,.87,.94,.981].map(i),h=[];for(let f=-6;f<r;f++){if(f<0&&t()<.31)continue;const u=(f+.61*t())/r,p=f<0?o*(1+f*.126):Y(o,.968,u),m=te*t(),l=f<0?1:2+Math.floor(t()*4.38),d=[.208,.206,.217][s]*Math.pow(1-Se(u),n?.448:e?.376:.486),c=(.689+.375*t())*(e&&f===3?.393:n&&f===7?.347:1);for(let w=0;w<l;w++){const x=m+te*(w+t()*.77)/l,g=f<0||f>0&&f<r*.35&&t()<.18,z=d*c*(g?.084+.274*t():.626+.501*t()),b=z*((e?.056:-.198)+(t()-.547)*.71+.31*Math.max(0,u)),v=x+.59*(t()-.5),M=i(p+t()*.019-.01),y=[M[0]+N(x)*z*.51,M[1]+.283*b-z*.055,M[2]+V(x)*z*.51],S=[y[0]+N(v)*z*.49,M[1]+b,y[2]+V(v)*z*.49];h.push({p:M,q:y,tip:S,r:z,az:v,dead:g,shade:.601+.439*t()})}}for(let f=0;f<5;f++){const u=f/5,p=2.4*f+s,m=i(.903+.058*u),l=i(.936+.042*u),d=.042-.023*u,c=[l[0]+d*.521*N(p),.974+.043*u,l[2]+d*.521*V(p)];h.push({p:m,q:l,tip:c,r:d,az:p,dead:!1,shade:.892})}return{bole:a,arms:h}}function Cn(s){const e=new Uint8Array(4194304),n=re(18099),o=()=>n()+n()+n()-1.5;let r,i;function a(m,l,d,c,w,x){const g=Math.max(2,Math.floor(m-d)),z=Math.min(253,Math.ceil(m+d)),b=Math.max(2,Math.floor(l-d)),v=Math.min(509,Math.ceil(l+d));for(let M=b;M<=v;M++)for(let y=g;y<=z;y++){const S=m-y,_=l-M;if(S*S+_*_>d*d)continue;const C=4*((i+M)*1024+r+y);e[C]=Se(c)*255,e[C+1]=w,e[C+2]=Se(x)*255,e[C+3]=255}}function h(m,l,d,c,w,x,g,z,b){const v=Math.max(1,Math.ceil(Math.hypot(d-m,c-l)));for(let M=0;M<=v;M++){const y=M/v;a(Y(m,d,y),Y(l,c,y),Y(w,x,y),g,z,b)}}function f(m,l){const d=g=>[128+(g[0]*N(l)-g[2]*V(l))*488,36+g[1]*461,g[0]*V(l)+g[2]*N(l)];function c(g,z,b,v,M){const[y,S]=d(g),[_,C]=d(z);h(y,S,_,C,b,v,M,255,.5)}const w=[...m.arms].sort((g,z)=>d(g.tip)[2]-d(z.tip)[2]);let x=!1;for(const{p:g,q:z,tip:b,r:v,dead:M,shade:y}of w){const[S,_,C]=d(b);if(!x&&C>=0){for(let B=1;B<m.bole.length;B++){const E=m.bole[B-1],P=m.bole[B];c(E,P,5.15-4.31*E[1],5.15-4.31*P[1],.507+.16*P[1])}x=!0}if(c(g,z,.79+5*v,.78,.421),c(z,b,.77,.57,.537),M)continue;const[D,k]=d(g),A=Math.pow(v,.762)*43,L=y*(.596+.235*g[1]+.941*C);for(let B=0;B<9;B++){const E=.281+.796*n(),P=Y(D,S,E)+A*o()*.971,T=Y(k,_,E)+A*o()*.973,j=.5+(P-128)*.006,I=L*(.514+.446*n());for(let R=0;R<31;R++){const U=o(),F=P+A*o()*.896,q=T+A*U*.707,O=n(),G=(S-D)*.071+A*o()*.693,X=A*(-.21+.926*O);h(F,q,F+G,q+X,1.015,.509,I+.204*U+o()*.18,0,j+.242*o())}}}}function u(m){let l=128,d=5;for(let c=0;c<28;c++){const w=(c+.21)/28,x=13+449*w,g=128+8*V(6*w+m);h(l,d,g,x,4.6-3.6*w,4.4-3.6*w,.52,239,.5),l=g,d=x;const z=c%2?1:-1,b=(.233+.799*n())*(.55+.45*Math.sin(3.79*w+.17))*(1-.52*w),v=g+z*(88+11*n())*b,M=x+81*b;if(h(g,x,v,M,2.79-1.5*w,1.03,.45,219,.56),w<.064)continue;const y=(.492+.188*n())*(.814+.304*w);for(let S=0;S<7;S++){const _=.04+n()*.95,C=Y(g,v,_),D=Y(x,M,_),k=z*(n()-.25)*2.34,A=10+n()*(24-9*w),L=C+A*V(k),B=D+A*N(k),E=y+.218*o(),P=.5+.38*V(k);h(C,D,L,B,1.76,.96,E*.74,74,P);for(let T=0;T<39;T++){const j=k+o()*2.19,I=5+11*n(),R=.196+.79*n(),U=Y(C,L,R)+o()*4,F=Y(D,B,R)+o()*4;h(U,F,U+I*V(j),F+I*N(j),1.13,.596,E+o()*.203+.127*R,0,P)}}}}for(let m=0;m<8;m++)r=m%4*256,i=m<4?0:512,m<6?f(s[m>>1],m%2?.153:1.562):u(m%2);const p=new He(e,1024,1024);return p.generateMipmaps=!0,p.anisotropy=2,p.magFilter=Je,p.minFilter=Qe,p.needsUpdate=!0,p}function _n(s,t){const e=new be,n=new be,o=re(72164+t*1297),r=new Z,i=s.bole,a=8;for(let l=0;l<i.length;l++){const[d,c,w]=i[l],x=(.0125-.0113*c)*(l===0?1.83:l===1?1.19:1);for(let g=0;g<a;g++){const z=te*g/a,b=x*(.916+.177*o());r.setRGB(.206,.131,.086).multiplyScalar(.471+.312*o()+.19*c);const v=e.add(d+N(z)*b,c,w+V(z)*b,0,0,r);if(l){const M=g?v-1:v+a-1;e.quad(M-a,M,v-a,v)}}}function h(l,d,c,w,x){const g=N(w),z=V(w);r.setRGB(.135,.088,.062).multiplyScalar(x);for(let b=0;b<3;b++){const v=te*b/3,M=V(v)*c,y=e.add(l.x+M*g,l.y+c*N(v),l.z+M*z,0,0,r);e.add(d.x+M*g*.36,d.y+c*.36*N(v),d.z+M*z*.36,0,0,r);const S=b?y-2:y+4;e.quad(S,S+1,y,y+1)}}function f(l,d,c,w,x,g){const z=N(x)*c*N(w),b=V(x)*c*N(w),v=V(w)*c,M=o()>.5?.501:.751;r.setScalar(g*.509);const y=n.add(l.x-z,l.y-v,l.z-b,M,.502,r);n.add(l.x+z,l.y+v,l.z+b,M+.248,.502,r),r.setScalar(g*1.154),n.add(d.x-z,d.y-v,d.z-b,M,.998,r),n.add(d.x+z,d.y+v,d.z+b,M+.248,.998,r),n.quad(y,y+1,y+2,y+3)}for(const l of s.arms){const{r:d,dead:c,shade:w,az:x}=l,g=H(...l.p),z=H(...l.q),b=H(...l.tip),v=x+Math.PI*.5;if(c){h(g,z,.00273,v,.79),h(z,b,.00147,v,.94),o()<.69&&h(z,z.clone().add(H(.47*d*N(x+1),.29*d,.47*d*V(x+1))),.00126,x,.82);continue}d>.127&&h(g,z,.0017+.0072*d,v,w*.818);const M=.312*d+.0097,y=(o()-.5)*1.16;f(g,b,M,y,v,w),f(g,b,M*.835,y+1.52,v,w);const S=d>.129?3:2;for(let _=0;_<S;_++){const C=x+(_%2?1:-1)*(.474+.878*o()),D=d*(.381+.312*o()),k=z.clone().lerp(b,o()*.632-.209),A=k.clone().add(H(D*N(C),D*(-.187+.781*o()),D*V(C)));f(k,A,M*(.512+.374*o()),.4+o()*2,C+1.57,w*(.782+.437*o()))}}const u=n.build(!1),{position:p,normal:m}=u.attributes;for(let l=0;l<p.count;l++){const d=p.getY(l),c=H(p.getX(l),.015+.053*d,p.getZ(l)),w=m.getY(l)<0?-.042:.042;c.addScaledVector(H().fromBufferAttribute(m,l),w).normalize(),m.setXYZ(l,c.x,c.y,c.z)}return{wood:e.build(!1),leaf:u}}function ct(s,t,e,n,o=!1){const r=o||!!n,i=n||s,a=new ie({map:i,roughness:1,side:ge,alphaTest:r?.486:.454,vertexColors:!0});return a.customProgramCacheKey=()=>o?"sierra-slope":r?"sierra-edge":"sierra-shoots",a.onBeforeCompile=h=>{h.uniforms.standLimit=e,r&&(h.uniforms.crowns={value:s}),h.uniforms.sunRay=t.sun,h.uniforms.breeze=t.now;const f=`varying float tip,transition;
`,u=o?`attribute vec4 seedling;attribute vec3 habit;
`:"";h.vertexShader=u+f+`uniform float standLimit,breeze;
`+h.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec2 axis=${o?"seedling.xz":"instanceMatrix[3].xz"};
        vec2 delta=cameraPosition.xz-axis;
        float r=length(delta);
        transition=clamp((r/standLimit-.438)/.562,0.,1.);
        tip=position.y;
        ${r?`
        vec2 right=vec2(delta.y,-delta.x)/max(.001,r);
        float view=fract(axis.x*.714+axis.y*.831);
        if(fract(view*2.)>.5)right*=-1.;
        vMapUv.x+=floor(view*2.)*.25;
        ${o?`
          transformed.xz=axis+right*(position.x*habit.x)+vec2(1.,.48)*habit.y*position.y;
          transformed.y=seedling.y+seedling.w*position.y;
          vMapUv+=vec2(mod(habit.z,2.),floor(habit.z*.5))*.5;
        `:`
          vec2 localX=normalize(instanceMatrix[0].xz);
          vec2 localZ=normalize(instanceMatrix[2].xz);
          transformed.xz=position.x*vec2(dot(right,localX),dot(right,localZ));
        `}
        `:`
        float phase=instanceMatrix[3].x*.127+instanceMatrix[3].z*.091+breeze;
        transformed.x+=.011*length(position.xz)*tip*(sin(phase+tip*12.)+.63*sin(phase*1.67+position.z*14.));
        `}
      `),h.fragmentShader=f+`uniform sampler2D crowns;uniform vec3 sunRay;
`+h.fragmentShader.replace("#include <map_fragment>",`
        vec4 spray=texture2D(${r?"crowns":"map"},vMapUv,-.21);
        vec3 fill=spray.rgb/max(.001,spray.a);
        float exposed=fill.r;
        float wood=fill.g;
        float t=smoothstep(.16,1.,tip);
        vec3 pigment=vec3(.094,.14,.074)*(.116+exposed*exposed*1.544);
        vec3 stem=vec3(.082,.059,.047)*(.37+.91*exposed);
        diffuseColor*=vec4(mix(pigment,stem,wood),spray.a);
        ${r?`
          float reach=2.*abs(fract(vMapUv.x*4.)-.5);
          float phase=clamp(.146+.679*reach+.289*(.562-exposed)+.101*(fill.b-.5)+.427*smoothstep(.902,.99,tip),.087,.823);
          diffuseColor.a*=smoothstep(phase-.157,phase+.157,transition);
          diffuseColor.a*=1.-wood*(1.-smoothstep(.684,.864,transition));
          diffuseColor.a*=1.+.576*wood+.442*smoothstep(374.,1268.,length(vViewPosition));`:`
          float phase=clamp(.241+.52*fract(vMapUv.y*2.)+.547*(exposed-.586),.138,.871);
          diffuseColor.a*=1.-smoothstep(phase-.126,phase+.126,transition);`}
      `).replace("#include <normal_fragment_maps>",r?`
        vec2 delta=normalize((transpose(mat3(viewMatrix))*vViewPosition).xz);
        float a=(fill.b-.5)*2.31;
        vec2 v=delta*.324+vec2(delta.y,-delta.x)*a;
        normal=mat3(viewMatrix)*normalize(vec3(v.x,.143+.113*t,v.y));
      `:"normal=normalize(vNormal);").replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float back=max(0.,dot(normalize(-vViewPosition),mat3(viewMatrix)*sunRay));
        reflectedLight.directDiffuse*=.548+.593*t;
        reflectedLight.indirectDiffuse*=.584+.577*t;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.144,.162,.178)+
          vec3(.439,.413,.192)*(.36+.64*t)*back*exposed*(1.-wood));
        reflectedLight.directSpecular*=.102;
        reflectedLight.indirectSpecular*=.089;
      `)},a}function jt(s){const t=new be,e=new Z(1,1,1),n=s%2*.5,o=s<2?0:.5;for(let r=0;r<2;r++)for(let i=0;i<2;i++)t.add((i-.5)*.52459,(r*512-36)/461,0,n+.25*i,o+.5*r,e);return t.quad(0,1,2,3),t.build(!1)}function An(s,t){const e=new ie({vertexColors:!0,side:ge,roughness:1});return e.onBeforeCompile=n=>{n.uniforms.plates={value:s.bark},n.uniforms.standLimit=t,n.vertexShader=`uniform float standLimit;varying vec3 rings;
`+n.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 axis=instanceMatrix[3].xyz;
        float fade=smoothstep(.791*standLimit,standLimit,distance(axis.xz,cameraPosition.xz));
        transformed.xz*=1.-fade;
        rings=position*vec3(length(instanceMatrix[0].xz),instanceMatrix[1].y,length(instanceMatrix[0].xz));
      `),n.fragmentShader=`uniform sampler2D plates;varying vec3 rings;
`+n.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 p=vec2(rings.x+rings.z*.573,rings.y);
        float ridge=texture2D(plates,p*vec2(1.49,.319)).r;
        float scale=texture2D(plates,p*vec2(3.77,.44)+.154*ridge).g;
        float cut=texture2D(plates,p*vec2(11.1,.96)+vec2(scale*.133,ridge)).r;
        diffuseColor.rgb*=clamp(.095+2.1*ridge+3.3*scale+1.45*cut,.113,1.498);
        diffuseColor.rgb*=mix(vec3(.468,.531,.577),vec3(1.),smoothstep(.079,.241,rings.y*.061));
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directSpecular*=.157;
        reflectedLight.directDiffuse*=.762;
      `)},e}function Bn(s){const t=new Map,e=o=>Math.floor(o/48),n=(o,r)=>o*4096+r;for(const o of s)for(const r of o.points){const[i,a,,h]=r,f=h+5;for(let u=e(i-f);u<=e(i+f);u++)for(let p=e(-a-f);p<=e(-a+f);p++){const m=n(u,p);t.has(m)||t.set(m,[]),t.get(m).push(r)}}return(o,r)=>!!t.get(n(e(o),e(r)))?.some(([a,h,,f])=>(a-o)**2+(h+r)**2<(f+4.81)**2)}function Dn(s,t,e,n,o){const{root:r,U:i}=s,a=[0,1,2].map(Sn),h=Cn(a),f={value:73},u=ct(h,i,f,n.fir),p=ct(h,i,f,!1),m=An(n,f);u.addEventListener("dispose",()=>h.dispose());const l=a.map((k,A)=>{const L=_n(k,A),B=jt(A);return{...L,panel:B,stand:[],radius:Wt(B,L.wood,L.leaf)+.025}}),d=new Map,c=Bn(s.data.rivers),w=new Set;let x=[];const g=(k,A)=>Math.floor(k/112)*4096+Math.floor(A/112),z=s.route.data;for(let k=0;k<z.length;k+=27)for(let A=-2;A<=2;A++)for(let L=-2;L<=2;L++){const B=g(z[k]+112*A,-z[k+1]+112*L);w.add(B),Math.max(Math.abs(A),Math.abs(L))<2&&!d.has(B)&&d.set(B,[])}const b=new Set,v=(k,A)=>Math.floor(k*1.23)*32768+Math.floor(A*1.23);for(let k=0;k<o.length;k+=4)b.add(v(.5*o[k],-.5*o[k+1]));function M(k,A){const L=v(k,A);for(let B=-1;B<=1;B++)for(let E=-1;E<=1;E++)if(b.has(L+B*32768+E))return!0;return b.add(L),!1}const y=(k,A,L,B,E,P,T,j,I)=>{const R=l[j],U=Math.min(E,I/R.radius);if(U<.32)return;const F=Math.min(B,U*4.52),q=V(k*1.117+A*1.79)*.021*U,O=g(k,A);if(L-=.024*F,!w.has(O)){x.push(k,L,A,F,U,q,j,T.r,T.g,T.b);return}P.scale(H(U,F,U)).setPosition(k,L,A),P.elements[4]=q,P.elements[6]=.48*q;const G={x:k,z:A,kind:R,mat:P,color:T};R.stand.push(G),d.get(O)?.push(G)};function S(k,A,L,B,E,P,T,j,I){const R=me(I+7817),U=R<.383?0:R<.74?1:2,F=E*(1.121+.191*me(I+721)),q=B*(.963+.167*me(I+7101)),O=J(.911,.992,me(I+991));T.r*=1+O*.441,T.g*=1-O*.192,T.b*=1-O*.087,c(k,A)||y(k,A,L,q,F,P,T,U,e(k,A,F*l[U].radius));const G=re(I*491+878776),X=t.sample(k+3,A)-t.sample(k-3,A),de=t.sample(k,A+3)-t.sample(k,A-3),ue=Math.hypot(X,de)/6,W=J(.12,.53,ue),oe=J(1260,1420,L),Q=J(.296,.791,j),K=Math.floor(G()+(.298+Q*.777+W*4.69+oe*11.2)*(.447+1.15*G()));for(let $=0;$<K;$++){const ee=G()*te,ve=3.1+G()*(10.1+W*9+oe*21),ce=k+ve*N(ee),ae=A+ve*V(ee);if(e(ce,ae,18)<18||c(ce,ae))continue;const fe=t.sample(ce,ae);if(Math.abs(fe-L)>ve*.884)continue;const xe=t.sample(ce+3,ae)-t.sample(ce-3,ae),pe=t.sample(ce,ae+3)-t.sample(ce,ae-3);if(xe*xe+pe*pe>30||M(ce,ae))continue;const De=(4.37+G()**1.26*(10.4+B*.361))*(1+.17*oe),Ge=.452+G()*.442,Me=G(),_e=new Z(.884+Me*.23,.935+Me*.114,1.05-Me*.29).multiplyScalar(Ge),tt=G()<.53?1:G()<.61?2:0;y(ce,ae,fe,De,De*(.624+.531*G()),new Ce().makeRotationY(ee),_e,tt,18)}}function _(k,A,L,B){const E=new qe(k,A,L);return E.castShadow=E.receiveShadow=B,E.frustumCulled=!1,E.renderOrder=B?0:2,E.name=B?"Sierra branches":"Sierra stand",r.add(E),E}function C(){b.clear();for(const B of l){const E=_(B.panel,u,B.stand.length,!1);B.stand.forEach((P,T)=>{E.setMatrixAt(T,P.mat),E.setColorAt(T,P.color)}),B.stand=null,B.lod=[_(B.leaf,p,164,!0),_(B.wood,m,164,!0)];for(const P of B.lod)P.setColorAt(0,new Z),P.count=0,P.instanceMatrix.setUsage(Be),P.instanceColor.setUsage(Be)}const k=new mo(new Float32Array(x),10),A=new mt().copy(jt(0));A.setAttribute("seedling",new rt(k,4,0)),A.setAttribute("habit",new rt(k,3,4)),A.setAttribute("color",new rt(k,3,7)),A.instanceCount=k.count;const L=new ke(A,ct(h,i,f,null,!0));L.name="Sierra slopes",L.frustumCulled=!1,L.renderOrder=2,r.add(L),zn(s),x=null,w.clear()}function D(k,A,L){const B=[];f.value=L-13;for(let E=-1;E<=1;E++)for(let P=-1;P<=1;P++){const T=d.get(g(k+112*E,A+112*P));if(T)for(const j of T)j.dist=(j.x-k)**2+(j.z-A)**2,j.dist<L*L&&B.push(j)}B.sort((E,P)=>E.dist-P.dist);for(const E of l)E.count=0;for(const E of B){if(E.kind.count>=164)continue;const P=E.kind.count++;for(const T of E.kind.lod)T.setMatrixAt(P,E.mat),T.setColorAt(P,E.color)}for(const E of l)for(const P of E.lod)P.count=E.count,P.instanceMatrix.needsUpdate=P.instanceColor.needsUpdate=!0}return{seed:S,finish:C,update:D}}function Rt(s,t,e,n,o,r,i,a,h,f=1){const u=t%4*.25,p=.75-Math.floor(t/4)*.25,m=.5*r*N(a),l=-.5*r*V(a),d=new Z(f,.928*f,1.08*f),c=d.clone().multiplyScalar(.53),w=s.add(e-m,n,o-l,u+.003,p+.003,c);s.add(e+m,n,o+l,u+.247,p+.003,c),e+=V(h)*V(a)*i,o+=V(h)*N(a)*i,n+=N(h)*i,s.add(e-m,n,o-l,u+.003,p+.247,d),s.add(e+m,n,o+l,u+.247,p+.247,d),s.quad(w,w+1,w+2,w+3)}function Ae(s,t,e,n,o){const r=e.clone().sub(t).normalize(),i=H(1,0,0).cross(r).normalize(),a=r.clone().cross(i),h=new Z(.274,.184,.132),f=5;for(let u=0;u<=f;u++){const p=i.clone().multiplyScalar(N(u*te/f)).addScaledVector(a,V(u*te/f)),m=t.clone().addScaledVector(p,n),l=e.clone().addScaledVector(p,o),d=s.add(m.x,m.y,m.z,u/f,.01,h);s.add(l.x,l.y,l.z,u/f,.82,h),u&&s.quad(d-2,d,d-1,d+1)}}function Ln(s){const t=new be,e=new be,n=new be,o=re(20833+s*243),r=s===2?.483:.87+s*.172;for(let p=0;p<3;p++)Rt(t,s+12,0,0,0,r,1,p*Math.PI/3,0,.89);const i=H(.012,.282,-.021),a=H(.029,.631,.017);Ae(n,H(0,-.104,0),i,.021,.017),Ae(n,i,a,.017,.009);for(let p=0;p<13;p++){const m=p/13,l=p*2.39996+o()*.63,d=i.clone().lerp(a,m),c=r*(.23+.11*o())*Math.sqrt(1-m*.88),w=H(N(l)*c,.458+.388*m+.043*o(),V(l)*c),x=d.clone().lerp(w,.666);x.y-=.053*o(),Ae(n,d,x,.0088,.0054),Ae(n,x,w,.0054,.0026);for(let g=0;g<7;g++){const z=l+(o()-.5)*3,b=r*(.053+o()*.129),v=w.clone().add(H(b*N(z),.026+.077*o(),b*V(z)));g<4&&Ae(n,x,v,.0039,96e-5);for(let M=0;M<3;M++){const y=o()*te,S=.53+.57*o();Rt(e,8+Math.floor(o()*4),v.x,v.y-.054,v.z,(.09+.12*o())*r,.092+.164*o(),y,1.61*(o()-.42),S)}}}const h=e.build(!1),f=h.attributes.position,u=h.attributes.normal;for(let p=0;p<f.count;p++){const m=H(f.getX(p),.22+f.getY(p)-.59,f.getZ(p));m.x+=u.getX(p)*.114,m.y+=u.getY(p)*.139,m.z+=u.getZ(p)*.109,m.normalize(),u.setXYZ(p,m.x,m.y,m.z)}return[t.build(!0),h,n.build(!1)]}function Pn(){const s=new be;let t=H(0,-.091,0);for(let n=1;n<=6;n++){const o=H(.012*V(n),.15*n,.006*n);if(Ae(s,t,o,.0138-.0017*n,.0123-.0017*n),t=o,!(n<2))for(let r=0;r<5;r++){const i=n*5.91+r*te/5,a=.169-.0184*n;Ae(s,o,o.clone().add(H(a*N(i),.016,a*V(i))),.0037,9e-4)}}const e=n=>{const o=n.attributes.position;for(let r=0;r<o.count;r++){const i=o.getY(r);o.setXYZ(r,o.getX(r)*.773,.14+.86*i,o.getZ(r)*.773)}return n};return[e(kt()),e(kt(!0,!0)),s.build()]}function En(s,t){const e=Kt(s.fir,{value:0}),n=e.onBeforeCompile;return e.customProgramCacheKey=()=>"sierra-pine",e.onBeforeCompile=o=>{n(o),o.uniforms.sunPine=t.sun,o.vertexShader=`varying float apex;
`+o.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        apex=position.y;
        float shelter=.5+.5*sin(instanceMatrix[3].x*11.1+instanceMatrix[3].z);
        transformed.y=mix(.016+.993*position.y,.26+.74*position.y,shelter);
      `),o.fragmentShader=`varying float apex; uniform vec3 sunPine;
`+o.fragmentShader.replace("vec3 pine=vec3(.067,.158,.091)*(.129+1.22*sunlight*sunlight);",`
        vec3 pine=vec3(.079,.147,.075)*(.129+1.66*sunlight*sunlight);
      `).replace("reflectedLight.indirectDiffuse+=diffuseColor.rgb*.21;",`
        float top=smoothstep(.17,.94,apex);
        float back=clamp(dot(normalize(-vViewPosition),mat3(viewMatrix)*sunPine),0.,1.);
        reflectedLight.directDiffuse*=.684+top*.536;
        reflectedLight.indirectDiffuse*=.539+.656*top;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.196,.193,.175)+
          vec3(.467,.441,.205)*(.35+.65*top)*back*sunlight);
        reflectedLight.indirectSpecular*=.113;
        reflectedLight.directSpecular*=.142;
      `)},e}function Tn(s,t){const e=new ie({map:s.canopy,side:ge,vertexColors:!0,roughness:.991,alphaTest:.31});return e.onBeforeCompile=n=>{n.uniforms.breeze=t.now,n.vertexShader=`uniform float breeze;varying vec3 volume;
    `+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      volume=instanceMatrix[3].xyz;
      transformed.x+=.0028*position.y*(sin(breeze*1.21+volume.x*.14+14.*position.z)+
        .52*sin(breeze*2.15+volume.z*.74+33.*position.y));
    `),n.fragmentShader=`varying vec3 volume;
`+n.fragmentShader.replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <color_fragment>",`
        #include <color_fragment>
        float g=dot(diffuseColor.rgb,vec3(.24,.67,.09));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(g),.242)*vec3(.91,.921,1.138);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.634,.812,.85),1.-smoothstep(.23,.266,vMapUv.y));
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directSpecular*=.047;
        reflectedLight.indirectSpecular*=.041;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.119;
      `)},e}function jn(s,t,e,n){const{data:o,root:r,U:i}=s,a=re(187681),h=new Map,f=o.park?o.id==="zion"?.16:.832:0,u=Tn(t,i),p=new ie({vertexColors:!0,roughness:1,side:ge});p.onBeforeCompile=b=>{b.uniforms.furrows={value:t.bark},b.vertexShader=`varying vec3 trunkPos;
`+b.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      trunkPos=(instanceMatrix*vec4(position,1.)).xyz;
    `),b.fragmentShader=`varying vec3 trunkPos; uniform sampler2D furrows;
`+b.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 uv=vec2(trunkPos.x*.84+trunkPos.z*.54,trunkPos.y)*vec2(.72,.39);
        float a=texture2D(furrows,uv).r;
        float b=texture2D(furrows,uv*vec2(3.96,.987)+a*.033).g;
        diffuseColor.rgb*=min(1.59,.423+2.59*a+2.86*b);
      `).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
 reflectedLight.directSpecular*=.273;`)};const m=kn(s.route),l=o.id==="yosemite"?Dn(s,n,m,t,e):null,d=l?null:En(t,i),c=Array.from({length:f&&!l?4:3},(b,v)=>{const[M,y,S]=v===3?Pn():Ln(v);return{geo:M,detail:y,wood:S,m:v===3?d:u,stand:[]}});for(const b of c)b.radius=Wt(b.geo,b.detail,b.wood);const w=o.park?4:3,x=(b,v)=>Math.floor(b/100)*1e3+Math.floor(v/100);for(let b=0;b<e.length;b+=w){const v=o.park?e[b]*.5:e[b],M=o.park?-e[b+1]*.5:-e[b+1],y=o.park?n?.sample(v,M)??e[b+2]*.1:e[b+2],S=o.park?e[b+3]*.001:0,_=a()<(o.id==="zion"?f*(1.36-S):f),C=_?3:Math.floor(a()*2.58),D=_?(o.id==="zion"?5.3:13)*(.71+1.84*a()):(o.id==="zion"?2.58+10.91*S*S:o.id==="yosemite"?9.7:7.44)*(.649+.992*a()),k=D*(_?.619+a()*.372:.728+a()*.471),A=new Ce().makeRotationY(a()*te),L=(.56+a()*.49)*(o.park?.74+S*.641:1),B=o.id==="zion"?new Z(1.328,1.018,.786):o.id==="nyc"?new Z(1.13,.948,.91):new Z(.982,.952,1);if(_){const R=me(b+61015);B.setRGB(.784+R*.713,.913+R*.293,1-R*.298)}if(o.id==="nyc"&&a()<.17&&B.setRGB(1.61,.913,.69),B.multiplyScalar(L),_&&l){l.seed(v,M,y,D,k,A,B,S,b);continue}const E=c[C].radius,P=m(v,M,k*E)/E;if(P<.23)continue;const T=Math.min(D,P*(_?4.6:2.74));A.scale(H(P,T,P)).setPosition(v,y-(o.park?.05*T:.233),M);const j=x(v,M),I={x:v,z:M,index:C,mat:A,color:B};h.has(j)||h.set(j,[]),h.get(j).push(I),c[C].stand.push(I)}function g(b,v,M,y,S){const _=new qe(b,v,M);return _.castShadow=y,_.receiveShadow=y,_.frustumCulled=!1,S&&_.layers.enable(4),r.add(_),_}for(const b of c){const{geo:v,m:M,stand:y}=b,S=g(v,M,y.length,!1,!o.park);if(S.renderOrder=2,b.m===d){const C=new be;for(let k=0;k<2;k++){const A=k?.012:0,L=k?0:.012,B=new Z(.083,.057,.033),E=new Z(.109,.087,.059),P=C.add(-A,-.074,-L,0,0,B);C.add(A,-.074,L,1,0,B),C.add(-A*.716,.519,-L*.716,0,1,E),C.add(A*.716,.519,L*.716,1,1,E),C.quad(P,P+1,P+2,P+3)}const D=g(C.build(!1),p,y.length,!1,!1);for(let k=0;k<y.length;k++)D.setMatrixAt(k,y[k].mat)}for(let C=0;C<y.length;C++)S.setMatrixAt(C,y[C].mat),S.setColorAt(C,y[C].color);const _=b.limit=b.m===d?384:228;b.lod=[g(b.detail,M,_,!0,!1)],b.wood&&b.lod.push(g(b.wood,p,_,!0,!1));for(const C of b.lod)C.setColorAt(0,new Z(1,1,1)),C.count=0,C.instanceMatrix.setUsage(Be)}l?.finish();let z="";return(b,v)=>{const{x:M,z:y}=b.position,S=Math.floor(M/9)+":"+Math.floor(y/9)+":"+v;if(z===S)return;z=S;const _=[40,52,76,93][v];l?.update(M,y,_);const C=[];for(let D=-1;D<=1;D++)for(let k=-1;k<=1;k++){const A=h.get(x(M+100*D,y+100*k));if(A)for(const L of A)L.dist=(M-L.x)**2+(y-L.z)**2,L.dist<_*_&&C.push(L)}C.sort((D,k)=>D.dist-k.dist);for(const D of c)D.count=0;for(const D of C){const k=c[D.index];if(k.count>=k.limit)continue;const A=k.count++;for(const L of k.lod)L.setMatrixAt(A,D.mat),L.setColorAt(A,D.color)}for(const D of c)for(const k of D.lod)k.count=D.count,k.instanceMatrix.needsUpdate=!0,k.instanceColor.needsUpdate=!0}}const Rn={nyc:()=>we(()=>import("./nyc-CRiZedEQ.js"),__vite__mapDeps([0,1,2,3,4]),import.meta.url),seoul:()=>we(()=>import("./seoul-B6T84udZ.js"),[],import.meta.url),tokyo:()=>we(()=>import("./tokyo-CYuozJsj.js"),[],import.meta.url)},In={nyc:()=>we(()=>import("./ferry-DdNqiiLU.js"),__vite__mapDeps([5,3,1,2,4]),import.meta.url),seoul:()=>we(()=>import("./fountain-BZIEAvX6.js"),__vite__mapDeps([6,1]),import.meta.url),tokyo:()=>we(()=>import("./sakura-BgFpFju1.js"),__vite__mapDeps([7,1]),import.meta.url)},Un={nyc:()=>we(()=>import("./brooklyn-bpMyezc1.js"),__vite__mapDeps([8,2,3,1,4]),import.meta.url),seoul:()=>we(()=>import("./hangang-NwlL_EQ6.js"),__vite__mapDeps([9,2,3,1,4]),import.meta.url),tokyo:()=>we(()=>import("./asakusa-TK3VQRU_.js"),__vite__mapDeps([10,2,3,1,4]),import.meta.url)},pt=s=>Jt("atlas/"+s),Fn=async s=>JSON.parse(new TextDecoder().decode(await pt(s+".json")));function Vn(s,t,e,n,o){const r=t.light,i=t.sun,a=t.sky,h=t.cam,{r:f}=e,{data:u}=s,p=u.id==="seoul",m=u.id==="tokyo",l=e.skyMode||0;Qt(r,i,a,t.scene,h,{...f,liftFade:o?0:e.lift},t.clock,0);const d=l?+(l===1):p?.87:m?.076:u.park?.037:.625,c=l===2?1:0,w=n<=0||t.optics.cut||s.sunset==null;s.sunset=w?d:zt(s.sunset,d,1.84,n),s.mist=w?c:zt(s.mist,c,2.3,n);const x=s.sunset,g=s.mist;s.U.dusk.value=x,r.evening.value=x,r.gold.value=x,r.marine.value=g,r.alps.value=u.park?.782:.041,r.fieldY.value=h.position.y+(u.park?267:134),r.fieldSize.value=u.park?2.7:1.62,u.park||(r.inland.value=p?.98:m?.61:.73,r.hazeVisibility.value=(p?.68:m?.782:.86)*(1-.57*g),r.fieldY.value=h.position.y+(p?365:m?194:267),r.fieldSize.value=p?2.34:m?1.84:2.1,r.drift.value.set(t.clock*3.82,-t.clock*1.61));const z=r.sun.value;u.park?z.fromArray(u.sun):p?z.set(-.976,.744,.237):m?z.set(.904,.884,-.455):z.set(-.89,.736,-.414),z.y=Y(z.y,.082,Math.pow(x,.725)),z.normalize();const b=i.target.position.set(f.x+f.dx*14,f.y+f.dy*9,f.z-14*f.dn);i.position.copy(b).addScaledVector(z,131),r.lightTint.value.setRGB(1.127+.221*x,1.006-.328*x,.892-.594*x),i.color.copy(r.lightTint.value),i.intensity=(3.892-.837*x-1.08*x**4)*(1-.814*g),a.color.setRGB(.498+.099*g,.73-.22*x+.13*g,1.08-.181*x),a.groundColor.setRGB(.367+.078*x,.302,.258+.068*x),a.intensity=1.072-.21*x+.251*g;const v=t.scene.fog;v.color.setRGB(.58+.038*x,.756-.293*x,.978-.621*x),g&&v.color.lerp(new Z(.46,.559,.669),g),v.density=(u.park?131e-6:p?167e-6:m?302e-6:254e-6)+437e-6*g}class Yt{constructor(t,e){this.root=new Ft,this.data=e,this.route=new Ht(e),this.U={sun:t.light.sun,now:t.light.now,lightTint:t.light.lightTint,dusk:{value:0}},this.own=new Set}async build(t){const{data:e,root:n,route:o,U:r}=this,i=p=>(this.own.add(p),p),a=this.kit=new gt(n,e,o,r);let h,f;if(e.park){const m=await(await we(()=>import("./parks-TQQ5AxL1.js"),__vite__mapDeps([11,2,3,1,4]),import.meta.url)).landscape(a,t.art,i);h=m.trees,this.terrain=m}else{const[p,m,l,d,c]=await Promise.all([pt(e.id+"-bank.bin"),Rn[e.id](),e.id==="seoul"?pt("seoul-ridges.bin"):null,In[e.id](),Un[e.id]()]);f=c.riverside,m.buildCity(a),h=Fo(a,t.art,p),m.eastRiver&&(h=m.eastRiver(a,h)),Ro(a),a.flush();for(const w of n.children)w.material===a.material&&w.layers.enable(5);l&&Vo(n,l),this.river=new Po(n,t.art,r,e.id,t.scene),this.motion=e.id==="tokyo"?d.sakura(n,o,e,t.art,r):e.id==="seoul"?d.fountain(n,o,r):d.ferry(n,o,e,r)}this.wood=jn(a,t.art,h,this.terrain?.heights),Bo(a,t.art,i);const u=f?f(a):Qo(a,this.terrain.heights);f&&(this.people=gn(a,u),this.meadow=rn(a,t.art,u)),e.park&&(this.blades=on(a,this.terrain.heights,u)),this.detail=Ko(a,t.art,this.terrain?.heights,u),a.flush(),e.park?o.riverMotion=e.rivers:o.railMotion=a.actors.map(({animate:p})=>p),this.terrain?.finish(),this.contact=new Mn(a,t.art,i),e.park||(this.cascades=new yn(a,i));for(const p of a.textures.values())i(p.map);if(n.visible=!1,t.scene.add(n),this.river)for(const p of[t.optics.sky,t.sun,t.sky])p.layers.enable(4)}update(t,e,n,o){const{cam:r,level:i,clock:a}=t;(o||t.pov===2)&&(So(r,e,a,o,t.reduced),t.compose(o)),Vn(this,t,e,n,o),this.contact.draw(t),this.cascades?.draw(t),this.river&&(this.river.level=i),this.kit.step(a),this.wood(r,i),this.detail.update(r,i),this.blades?.(i,e.r.p),this.people?.update(r,i,a),this.meadow?.(r,i,a,e.r.p),this.motion?.(a,i,e.r.p,r),this.terrain?.update(a,i,e.r.p,r)}dispose(){this.route.railMotion=null,this.route.riverMotion=null,this.root.removeFromParent();const t=new Set;this.root.traverse(e=>{if(e.isInstancedMesh&&t.add(e),e.geometry&&t.add(e.geometry),e.material)for(const n of[].concat(e.material))t.add(n)});for(const e of[...t,...this.own])e.dispose();this.river?.dispose()}}async function Nn(s,t){if(!$t(t))throw Error("Unknown course");const e=await Fn(t);if(e.id!==t)throw Error("Incorrect course database");const n=new Yt(s,e);try{return await n.build(s),n}catch(o){throw n.dispose(),o}}const Wn=Object.freeze(Object.defineProperty({__proto__:null,AtlasWorld:Yt,loadCourse:Nn},Symbol.toStringTag,{value:"Module"}));export{gt as K,vt as s,Wn as w};
