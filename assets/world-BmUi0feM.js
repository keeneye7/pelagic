const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./nyc-DW_Z2dUb.js","./three-core-B3m0PQ8P.js","./index-BitQQRkq.js","./three-webgl-4Aedilcn.js","./index-CqX77sLZ.css","./ferry-C_AQ5sPB.js","./fountain-C0Qzh9em.js","./sakura-C9VZXLmx.js","./brooklyn-y0VzZOvw.js","./hangang-DFx1F_We.js","./asakusa-tUXyI4MF.js","./parks-ej1s4vPY.js"])))=>i.map(i=>d[i]);
import{p as Zt,a as Mt,s as $,c as Se,m as Y,b as q,d as V,r as Kt,e as $t,f as re,h as me,V as Q,n as Ee,T as te,F as ye,g as lt,i as Ht,j as kt,k as Qt,A as Jt,_ as we,l as eo,o as to,q as oo,t as zt}from"./index-BitQQRkq.js";import{aD as He,aB as no,Q as Ut,X as Qe,L as Je,al as ao,co as ie,D as ge,cs as Ft,S as so,ag as ke,b5 as ht,cx as Vt,ae as qe,ar as be,cB as ro,g as le,ad as et,ay as io,b as Ke,M as Ce,ac as qt,af as Te,cU as co,C as X,cC as Ne,ci as Be,cV as lo,cK as mt,cL as ft,cl as fo,at as St,am as Ct,aq as _t,aa as uo,cM as po,cW as ho,b0 as mo,bg as go,V as vo,cX as xo,cY as rt}from"./three-core-B3m0PQ8P.js";import"./three-webgl-4Aedilcn.js";function bo(){const t=new Uint8Array(262144);let e=1292392;const n=()=>((e=Math.imul(e,1664525)+1013904223>>>0)>>>8)/16777216,o=Float32Array.from({length:256*256},n),r=(l,p)=>o[(p&255)*256+(l&255)];function i(l,p,h,m){const f=l*h/256,u=p*m/256,c=Math.floor(f),w=Math.floor(u),x=(c+1)%h,g=(w+1)%m,z=f-c,y=u-w,v=z*z*(3-2*z),M=y*y*(3-2*y);return(r(c,w)*(1-v)+r(x,w)*v)*(1-M)+(r(c,g)*(1-v)+r(x,g)*v)*M-.5}const a=l=>Math.max(0,Math.min(255,128+255*l));for(let l=0;l<256;l++)for(let p=0;p<256;p++){const h=(p+256*l)*4,m=n()-.5,f=i(p,l,92,92)*.39+m*.47+(n()<.016?-.47:0),u=.41*i(p,l,5,5)+.38*i(p,l,14,14)+.33*i(p,l,37,37),c=.47*i(p,l,18,3)+.35*i(p,l,52,8)+.34*i(p,l,128,4)+.18*i(p,l,78,21),w=l>>4,x=p+16*(w&1),g=(x&31)+.5,z=(l&15)+.5,y=Math.min(g,32-g,z,16-z)+f*.93,v=r((x>>5&7)+121,w+98)-.5,M=y<1.02?.322:y<1.78?-.205:.54*v+f*.24+c*.129;t[h]=a(u+f*.42),t[h+1]=a(c),t[h+2]=a(M),t[h+3]=a(f)}const d=new He(t,256,256,no);return d.wrapS=d.wrapT=Ut,d.generateMipmaps=!0,d.magFilter=Qe,d.minFilter=Je,d.anisotropy=2,d.needsUpdate=!0,d}function yo(){const t=new Uint8Array(32768);let e=7183;const n=()=>((e=Math.imul(e,1664525)+1013904223>>>0)>>>8)/16777216;for(let r=0;r<128;r++){const i=n(),a=n();let d=0;for(let l=0;l<128;l++){l%3===0&&(d=n());const p=(128*r+l)*2,h=.22*i+.45*d+.33*n();t[p]=h>.667?119+136*n():0,t[p+1]=255*(.411*a+.281*d+.308*n())}}const o=new He(t,128,128,ao);return o.wrapS=o.wrapT=Ut,o.generateMipmaps=!0,o.magFilter=Qe,o.minFilter=Je,o.anisotropy=4,o.needsUpdate=!0,o}const wo=`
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
`,Mo=`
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
`;function ko(s){const t=new ie({side:ge,vertexColors:!0,roughness:.65});t.shadowSide=ge;let e,n;return t.addEventListener("dispose",()=>{e?.dispose(),n?.dispose()}),t.onBeforeCompile=o=>{t.defines?.REFLECT_BLOCKS&&(e??=bo(),n??=yo(),o.uniforms.roomPower={value:n},o.uniforms.builtSurface={value:e}),o.uniforms.dusk=s.dusk,o.uniforms.bearingSun=s.sun,o.vertexShader=`attribute vec4 panel;varying vec4 pane;varying vec3 pointEN;varying vec3 wallN;
`+o.vertexShader.replace("#include <color_vertex>",`
        #include <color_vertex>
        vColor.rgb=pow(vColor.rgb,vec3(2.19));
        pane=panel;
        pointEN=(modelMatrix*vec4(position,1.)).xyz;
        wallN=mat3(modelMatrix)*normal;
      `),o.fragmentShader=wo+o.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+Mo).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=mix(finishRough,.218,glazing);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor=kind>.5&&kind<1.5?.401:glazing*.286;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
normal=normalize(normal+mat3(viewMatrix)*surfaceSlope);`).replace("#include <opaque_fragment>",`if(kind>4.5)outgoingLight*=1.-glazing*.62;outgoingLight+=flare;
#include <opaque_fragment>
if(pane.w<0.)gl_FragColor.a=2.;`)},t}const it=["stone","metal","glass","light","dark"],se=(s,t,e=1)=>[s[0]+t[0]*e,s[1]+t[1]*e,s[2]+t[2]*e],Oe=(s,t)=>[s[0]-t[0],s[1]-t[1],s[2]-t[2]],je=(s,t)=>[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],Pe=s=>{const t=Math.hypot(...s)||1;return[s[0]/t,s[1]/t,s[2]/t]},dt=s=>typeof s=="number"?s:parseInt(s.replace(/^#/,""),16),Nt=[0,0,1,0,1,1,0,1],zo=[0,0,0,1,1,1,1,0],Gt=[.78,.37,.136,.57,.93],At=[0,0,1];class So{constructor(){this.p=[],this.paint=[],this.panel=[],this.indices=[]}write(t,e,n,o,r,i,a=Nt,d=Gt[i]??.48){const l=dt(r),p=l>>16,h=l>>8&255,m=l&255,f=this.p.length/3,u=o?[t,e,n,o]:[t,e,n];for(let c=0;c<u.length;c++){const w=u[c];this.p.push(w[0],w[2],-w[1]),this.paint.push(p,h,m),this.panel.push(a[c*2],a[2*c+1],i,d)}this.indices.push(f,f+1,f+2),o&&this.indices.push(f,f+2,f+3)}build(t,e){if(e)for(let r=3;r<this.panel.length;r+=4)this.panel[r]*=-1;const n=new qe;n.setAttribute("position",new be(this.p,3)),n.setAttribute("color",new ro(this.paint,3,!0)),n.setAttribute("panel",new be(this.panel,4)),n.setIndex(this.indices),n.computeVertexNormals(),n.computeBoundingSphere(),e||Zt(n);const o=new ke(n,t);return o.layers.enable(4),o.castShadow=o.receiveShadow=!0,o}}class gt{constructor(t,e,n,o,r){this.root=t,this.data=e,this.route=n,this.U=o,this.material=r||ko(o),this.walks=[],this.grid=new Map,this.omitted=new Set,this.actors=[],this.textures=new Map}ground(t){const{id:e,buildingGround:n}=this.data;return e==="nyc"?Math.max(1.9,n[t]??3.1):e==="seoul"?4.3:3.1}at(t,e=0,n=0){return this.route.at(t,e,n)}exclude(t){Number.isInteger(t)&&this.omitted.add(t)}chunk(t){const e=Math.floor(t[0]/614)*1e3+Math.floor(t[1]/614);let n=this.grid.get(e);return n||(n=new So,this.grid.set(e,n)),n}flush(){for(const t of this.grid.values())t.p.length&&this.root.add(t.build(this.material,this.animated));this.grid.clear()}face(t,e,n,o,r,i="stone"){const a=typeof i=="number"?i:Math.max(0,it.indexOf(i)),d=a===1&&o&&Math.abs(t[2]-e[2])<.001&&n[2]-e[2]>2.8&&n[2]-e[2]<3.8&&Math.hypot(e[0]-t[0],e[1]-t[1])>2.82;this.chunk(t).write(t,e,n,o,r,d?1.25:a)}facade(t,e,n,o,r,i={}){const{floor:a=3.45,bay:d=2.2,style:l=0,offsetZ:p=t[2]}=i,h=Oe(e,t),m=Oe(n,o),f=Pe(Math.hypot(...h)>Math.hypot(...m)?h:m),u=i.parcel==null?0:Math.hypot(...h),c=u>1?u/Math.max(1,Math.round(u/d)):d,w=[t,e,n,o].flatMap(v=>[((v[0]-t[0])*f[0]+(v[1]-t[1])*f[1])/c,(v[2]-p)/a]),x=this.chunk(t),g=Math.max(.5,n[2],o[2]),z=i.parcel??(Math.trunc(g*157)+dt(r)*19)%191/191,y=5+l+Math.floor(z*192)/512;Math.hypot(...h)<.001?x.write(e,n,o,null,r,y,w.slice(2),g):x.write(t,e,n,Math.hypot(...m)<.001?null:o,r,y,w,g)}solid(t,e,n,o,r,i){const a=se(se(se(t,e,-.5),n,-.5),o,-.5),d=se(a,e),l=se(d,n),p=se(a,n),h=se(a,o),m=se(d,o),f=se(l,o),u=se(p,o),c=this.chunk(t),w=dt(r),x=Math.max(0,it.indexOf(i));let g=x,z=Nt;if(x===1&&o[2]>.06&&o[2]<2.5&&!e[2]&&!n[2]){const y=Math.hypot(...e),v=Math.hypot(...n),M=Math.max(y,v),b=Math.min(y,v);M>6&&b>.36&&b<1.6&&(g=1.02+Math.min(48,M)/300,y<v&&(z=zo))}c.write(p,l,d,a,w,g,z,Gt[x]),c.write(h,m,f,u,w,x),c.write(a,d,m,h,w,x),c.write(d,l,f,m,w,x),c.write(l,p,u,f,w,x),c.write(p,a,h,u,w,x)}box(t,[e,n,o],r,i=0,a="stone"){const d=Math.cos(i),l=Math.sin(i);this.solid(t,[e*d,e*l,0],[-n*l,n*d,0],[0,0,o],r,a)}beam(t,e,n,o,r,i="metal"){const a=Oe(e,t);if(Math.hypot(...a)<1e-5)return;const d=Pe(Math.hypot(a[0],a[1])<1e-7?[1,0,0]:je(At,a)),l=Pe(je(a,d));this.solid(se(t,a,.5),d.map(p=>p*n),l.map(p=>p*o),a,r,i)}tube(t,e,n,o,r=6,i=n,a="metal"){const d=Pe(Oe(e,t)),l=Math.abs(d[2])>.99?Pe(je([0,1,0],d)):Pe(je(At,d)),p=je(d,l),h=this.chunk(t),m=Math.max(0,it.indexOf(a));let f=se(t,l,n),u=se(e,l,i);for(let c=1;c<=r;c++){const w=2*Math.PI*c/r,x=se(l.map(y=>y*Math.cos(w)),p,Math.sin(w)),g=se(t,x,n),z=se(e,x,i);n>1e-4&&h.write(t,g,f,null,o,m),i>1e-4&&h.write(e,u,z,null,o,m),h.write(f,g,z,i>1e-4?u:null,o,m),f=g,u=z}}label(t,e,n,o,r,i="#fff",a="#123945"){const d=[t,o/r,i,a].join("|");let l=this.textures.get(d);if(!l){const h=document.createElement("canvas");h.width=1024,h.height=Math.min(1024,Math.max(72,Math.round(1024*r/o)));const m=h.getContext("2d"),f=c=>typeof c=="number"?"#"+c.toString(16).padStart(6,"0"):c;m.fillStyle=f(a),m.fillRect(0,0,h.width,h.height),m.fillStyle=f(i),m.strokeStyle=f(i),m.lineWidth=h.height*.025,m.strokeRect(10,8,h.width-20,h.height-16),m.textAlign="center",m.textBaseline="middle",m.font=`bold ${Math.floor(h.height*.61)}px system-ui, sans-serif`,m.fillText(t,h.width/2,h.height*.504,h.width*.9);const u=new Ft(h);u.colorSpace=so,u.anisotropy=4,l=new ie({map:u,side:ge,roughness:.57,emissiveMap:u,emissive:5789011}),this.textures.set(d,l)}const p=new ke(new ht(o,r),l);return p.position.set(e[0],e[2],-e[1]),p.rotation.y=Math.atan2(n[0],-n[1]),p.receiveShadow=!0,this.root.add(p),p}footpath(t,e){const n=this.walks.at(-1),o=n?.at(-1);o&&Math.hypot(t[0]-o[0],t[1]-o[1],t[2]-o[2])<.05?n.push(e):this.walks.push([t,e])}mover(t,e,n){const o=new Vt,r=new gt(o,this.data,this.route,this.U,this.material);r.animated=!0,t(r),r.flush(),this.root.add(o),this.actors.push({group:o,animate:e,period:n})}step(t){for(const{group:e,animate:n}of this.actors){const[o,r,i,a=0,d=0]=n(t);e.position.set(o,i,-r),e.rotation.set(0,a,d,"YXZ")}}}const Co={nyc:[[462,292,-19,5.36,1.76,46,1.24],[800,109,-27,4.21,1.51,48,1.26],[1150,126,-47,3.51,1.43,51,1.277],[1418,140,-44,3.47,1.31,51,1.37],[1775,193,-33,4.21,1.64,47,1.45],[2056,114,-58,3.14,1.342,55,1.312],[2225,131,-34,4.12,1.06,48,1.362],[2355,91,-25,4.81,1.124,48,1.461],[2741,186,12,6.4,2.16,43,1.1],[2982,81,-29,4.68,1.19,49,1.51],[3478,178,23,5.47,1.62,43,1.06],[3994,156,-13,5.8,1.21,41,1.279],[4538,219,14,6.21,1.267,52,1.624],[4855,152,26,3.72,1.26,47,1.18],[5156,181,18,5.19,1.61,46,1.26],[5540,181,0,10.4,3.61,37,1.47],[5848,123,-12,6.73,1.36,42,1.31]],seoul:[[257,205,-34,4.19,1.35,46,1.323],[692,146,4,9.65,3.253,41,1.73],[912,147,29,4.256,1.39,51,1.192],[1163,156,-51,3.11,1.09,56,1.214],[1398,116,32,4.04,1.21,51,1.29],[1642,129,-27,5.06,1.22,48,1.25],[2140,276,-23,5.596,1.478,44,1.5],[2580,205,-12,10.21,3.89,39,1.672],[3098,174,-16,8.13,3.27,39,1.664],[3490,221,-29,4.538,1.241,46,1.262],[3903,203,12,8,4.46,39,1.46],[4347,291,-26,4.77,1.551,44,1.33],[4807,173,-16,7.32,2.75,36,1.649],[5351,221,-21,6.18,1.26,44,1.56],[5814,241,-47,3.45,1.44,52,1.278],[6219,182,-55,3.29,1.248,53,1.196],[6721,244,-46,3.45,1.273,48,1.304],[7113,165,-22,6.42,1.783,44,1.336],[7355,124,-57,3.11,1.22,56,1.198],[7775,137,-43,3.647,1.29,52,1.318],[8126,179,-43,3.451,1.33,52,1.284],[8445,151,-28,5.49,2.307,46,1.74]],tokyo:[[62,85,32,4.1,1.214,47,1.449],[369,167,16,5.81,1.35,45,1.65],[688,113,32,4.6,1.34,46,1.32],[973,151,36,4.224,1.343,43,1.423],[1358,123,44,3.657,1.134,54,1.426],[1542,90,34,4.27,1.14,46,1.452],[1839,137,47,3.35,1.158,52,1.488],[2110,161,39,4.006,1.197,53,1.56],[2410,104,12,5.431,1.293,47,1.64],[2667,165,4,7.94,1.428,38,1.56],[2891,107,28,4.59,1.45,48,1.27],[3252,137,-18,5.961,1.239,43,1.407],[3530,149,14,7.51,3.241,33,1.319],[3890,234,34,4.49,1.47,46,1.193]],zion:[[381,292,15,9.191,2.91,47,2.13],[814,247,3,15.57,6.58,49,4.826],[1248,208,-34,5.23,1.081,51,1.591],[2110,393,3,12.82,4.22,49,3.83],[2612,219,0,8.31,1.67,49,2.151],[3302,357,-10,11.7,3.751,44,2.381],[4322,496,4,14.22,7.26,42,4.462],[5098,300,19,6.61,1.091,44,1.961],[5942,385,9,11.21,4.618,53,4.34],[6750,439,15,6.714,1.283,42,1.63],[7330,257,0,13.802,5.15,44,3.163],[8030,375,20,6.81,1.327,41,1.843],[9170,506,6,12.292,3.78,44,3.416]],yosemite:[[684,316,5,10.64,2.461,41,1.83],[1760,336,-21,6.265,1.486,46,1.74],[2728,401,17,6.713,1.168,48,1.782],[3430,358,4,11.957,3.53,42,2.834],[4638,480,-17,6.43,1.286,53,2.259],[5416,352,-4,17.04,6.373,45,5.411],[6828,495,22,6.233,1.304,48,1.631],[7664,394,7,9.182,1.947,49,2.363],[9230,401,-16,7.05,1.51,43,1.782],[10521,460,4,9.723,2.603,44,2.2],[12440,321,15,7.294,1.316,51,2.183],[13874,391,-7,10.24,1.341,42,2.311],[15539,581,0,10.891,1.924,39,2.568],[16860,761,17,6.516,1.384,53,2.14],[18740,451,-7,10.82,2.321,45,2.328],[19640,405,18,6.74,1.346,45,1.785]]},Bt=new WeakMap;function _o(s,t){let e=Bt.get(s);if(!e){const o=s.length;e=new Float32Array(o+1);for(let r=0;r<=o;r++){const i=$(.028,.089,Math.abs(s.bends[r]));if(i)for(let a=-28;a<=36;a++){const d=s.loop?s.station(r+a):Se(r+a,0,o);e[d]=Math.max(e[d],i*(1-$(4,32,Math.abs(a-4))))}}s.loop&&(e[o]=e[0]),Bt.set(s,e)}const n=Math.min(s.length-1,Math.floor(t));return Y(e[n],e[n+1],t-n)}const We=new le,Dt=new le;function Ao(s,t,e,n,o){const{route:r,r:i,lane:a}=t,d=i.p,l=r.loop?Math.PI*2*11*d/r.length:d*.0198,p=o?0:V(l),h=o?0:V(e*.429);let m=11*p,f=r.park?6.56:5.09,u=1.493,c=47,w=r.park?1.643:1.19;for(const[C,D,k,B,L,A,E]of Co[r.mode]){const P=1-$(.244,1,Math.abs(C-d)/D);P&&(m=Y(m,k,P),f=Y(f,B,P),u=Y(u,L,P),c=Y(c,A,P),w=Y(w,E,P))}const x=_o(r,d);m*=1-.89*x,u=Y(u,2.88,x),w=Y(w,.72,x),f=Y(f,5.51,x),c=Y(c,52,x);const g=m*Math.PI/180+.028*h,z=r.park?3.112:i.width-.182,y=Y(Se(a-f*V(g),-z,z),0,x),v=Math.max(f*q(g),Math.sqrt(Math.max(0,f*f-(y-a)**2))),M=r.sample(d-v,!0,!0);s.position.fromArray(Mt(M,y,u+.046*h)),!r.loop&&d<v&&(Dt.set(M.dx,M.dy,-M.dn),s.position.addScaledVector(Dt,d-v));const b=Math.hypot(s.position.x-i.x-a*i.dn,s.position.z-i.z-a*i.dx),S=.335*Math.max(1.65,Math.min(f,b))*Math.tan(c*Math.PI/360)*2;if(We.fromArray(Mt(i,a,Math.min(w,S))),s.lookAt(We),x>.001){const C=r.axis(d+10,0)-r.axis(d-16,0),D=r.axis(d+10,1)-r.axis(d-16,1),k=We.x-s.position.x,B=s.position.z-We.z,L=Math.atan2(C*B-D*k,C*k+D*B);s.rotateY(-x*.371*Math.tanh(2.014*L))}const _=n?.172:-.214*V(g*1.768);s.rotateY(_),s.rotateZ(.063*t.lean),s.fov=c+(s.aspect<1?10:0),s.aspect<.94&&s.rotateY(-_*.733)}function Bo(){const s=document.createElement("canvas");s.width=256,s.height=512;const t=s.getContext("2d");t.fillStyle="#000",t.fillRect(0,0,256,512),t.strokeStyle=t.fillStyle="#fff",t.lineWidth=12,t.lineJoin="round",t.lineCap="round";for(const n of[292,440])t.beginPath(),t.ellipse(128,n,70,45,0,0,2*Math.PI),t.stroke();t.beginPath();for(const[n,o]of[[128,440],[81,356],[169,363],[128,440],[119,320],[128,292],[93,269],[64,284]])t.lineTo(n,o);t.moveTo(81,356),t.lineTo(119,320),t.moveTo(159,363),t.lineTo(193,363),t.stroke(),t.beginPath();for(const[n,o]of[[128,14],[217,114],[149,80],[149,192],[107,192],[107,80],[39,114]])t.lineTo(n,o);t.closePath(),t.fill();const e=new Ft(s);return e.anisotropy=8,e}const Do=`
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
`;function Lo(s,t,e){const n=new ie({map:t.pavement,normalMap:t.normal,roughness:.65,normalScale:new et(.253,.253),side:ge}),o=e(Kt()),r=e(Bo());return n.onBeforeCompile=i=>{Object.assign(i.uniforms,{repairMap:{value:o},symbolMap:{value:r},gravel:{value:t.dirt},area:{value:["nyc","seoul","tokyo","zion","yosemite"].indexOf(s.data.id)},dusk:s.U.dusk}),i.vertexShader=`attribute vec3 pavingAxis;varying vec3 axisInfo;
`+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
axisInfo=pavingAxis;`),i.fragmentShader=$t+`
      uniform float area,dusk;
      uniform sampler2D gravel,symbolMap;
      varying vec3 axisInfo;
    `+i.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
`+Do).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=mix(.796,.196,wet);`).replace("#include <opaque_fragment>",`
        outgoingLight+=nightPool*vec3(.794,.397,.153)*(.105+diffuseColor.rgb);
        #include <opaque_fragment>
        gl_FragColor.a=-wet;
      `)},n}function Lt(s,t=!1){return(t?1.74*$(0,34,s):1.42*$(0,39,s))-.0024*Math.max(0,s-49)**2}function Po(s,t,e){const{data:n,route:o,root:r}=s,i=Lo(s,t,e),a=n.id==="nyc",d=n.id==="tokyo",l=n.id==="seoul",p=c=>o.park?n.bridges.some(([w,x])=>c>w&&c<x):d?c<0&&c>=-75:a?c>3788:l?c>767&&c<1754||c>7186&&c<7452:!1,h=o.park?2:1,m=o.length;function f(c,w,x){const g=o.sample(c,!0,!0),z=o.loop?0:c-Se(c,0,m),y=z<0?Lt(-z,d):0;return[g.x+g.dn*w+g.dx*z,-g.z-g.dx*w+g.dn*z,g.y+g.bank*w+x+y]}for(let c=o.loop?0:-108;c<m+(o.loop?0:39);c+=320){const w=Math.min(c+320,m+(o.loop?0:39)),x=[],g=[],z=[],y=[],v=Math.ceil((w-c)/h);for(let S=0;S<=v;S++){const _=c+(w-c)*S/v,C=o.widthAt(_),D=p(_)?.282:o.park?.439:d?.433:.198,k=x.length/3,B=(p(_)?.482:.428)+(_<0&&!p(_)?Math.max(0,Lt(-_,d)):0),L=[[-C-D,-B],[-C-D,-.047],[-C,-.012],[0,0],[C,-.012],[C+D,-.047],[C+D,-B]];for(let A=0;A<L.length;A++){const[E,P]=L[A],[T,j,U]=f(_,E,P);if(x.push(T,U,-j),g.push(E*.211,_*.211),z.push(E,_,C),S&&A){const R=k+A,I=R-L.length;y.push(I-1,I,R-1,R-1,I,R)}}S&&p(_)&&y.push(k-7,k-1,k,k,k-1,k+6)}const M=new qe;M.setAttribute("position",new be(x,3)),M.setAttribute("uv",new be(g,2)),M.setAttribute("pavingAxis",new be(z,3)),M.setIndex(y),M.computeVertexNormals();const b=new ke(M,i);b.receiveShadow=!0,b.castShadow=!0,b.layers.enable(4),r.add(b)}const u=re(12985);for(let c=d?-75:0;c<m;c+=3){const w=Math.min(m,c+3),x=o.widthAt(c),g=o.widthAt(w),z=d?5852229:a?5266787:8885402,y=d?5523768:4804177,v=p(c),M=d||l&&c<760?1:-1,b=v?[1,-1]:o.park?[]:a&&c>3027?[]:l&&c<1810?[]:[M];for(const S of b){const _=(x+(v?.163:d?.323:.25))*S,C=(g+(v?.163:d?.323:.25))*S,D=A=>f(c,_,A),k=A=>f(w,C,A);s.beam(D(-.082),k(-.082),.277,.305,10130570,"stone");const B=v?1.298:1.063;s.beam(D(.058),D(B),.061,.066,y),d&&w===0&&s.beam(k(.058),k(B),.061,.066,y),s.beam(D(B),k(B),.079,.072,z);const L=o.park?2:v?4:3;for(let A=1;A<=L;A++){const E=.124+(B-.124)*A/(L+1);s.beam(D(E),k(E),v?.031:.024,o.park?.181:v?.022:.019,z)}a&&c>3910&&c<5650&&(s.beam(D(B),D(2.06),.044,.061,z),s.beam(D(2.06),k(2.06),.032,.041,z)),v&&c%12===0&&s.beam(D(.519),D(.69),.088,.092,S>0?16764042:16479834,"light")}if(v&&c%24===0&&(!a||c<4310||c>5680)){const S=o.park?9:a?Math.max(4,o.y(c)-4.1):o.y(c)+2;let _=!1;if(a&&c<4310){for(let C=0;C<c-72;C+=2)if((o.axis(c,0)-o.axis(C,0))**2+(o.axis(c,1)-o.axis(C,1))**2<(o.widthAt(C)+1.42)**2){_=!0;break}}_||s.beam(f(c,0,-.43),f(c,0,-S),1.32,1.21,7960177,"stone"),s.beam(f(c,-x,-.58),f(c,x,-.58),.98,.49,9671050,"stone")}}if(!o.park)for(let c=10;c<m;c+=34){if(l&&p(c)||d&&n.bridges.some(v=>Math.abs(c-v.station)<v.width*.64+9))continue;const w=a||d?-1:1,x=w*(o.widthAt(c)+(p(c)?.156:d?1.46:.322)),g=(v,M)=>f(c,x-w*v,M),z=p(c)?4.84:4.62,y=d?5457982:4278346;if(s.tube(g(0,-.442),g(0,z),.081,y,7,.041),s.tube(g(0,-.131),g(0,.52),.128,y,6,.104),s.beam(g(0,z-.31),g(.71,z+.04),.079,.073,y),s.beam(g(.61,z),g(1.18,z),.211,.087,y),s.beam(g(.635,z-.057),g(1.13,z-.057),.161,.046,16765843,"light"),!p(c)&&u()<.31){const v=a?1:d?-1:1,M=v*(o.widthAt(c)+1.55);for(let b=0;b<4;b++){const S=.41+(b>1?(b-1)*.177:0),_=M+v*(b>1?.265:b*.201);s.beam(f(c-5,_,S),f(c-3,_,S),.164,.068,8673092,"stone")}for(const b of[c-4.74,c-3.26])s.beam(f(b,M,-.21),f(b,M,.414),.094,.081,y),s.beam(f(b,M+.25*v,-.17),f(b,M+.258*v,.844),.091,.081,y)}}}const Eo=`
varying vec3 wpos;
varying vec4 plane;
uniform mat4 mirrorVP;
void main(){
  wpos=(modelMatrix*vec4(position,1.)).xyz;
  plane=mirrorVP*vec4(wpos,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(wpos,1.);
}
`,To=`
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
`;class jo{constructor(t,e,n,o,r){this.camera=new io,this.target=new Ke(4,4),this.matrix=new Ce,this.dir=new le,this.level=2;const i=new qt({uniforms:{mirrorVP:{value:this.matrix},image:{value:this.target.texture},amplitude:{value:o==="tokyo"?.61:o==="seoul"?.79:1.06},silt:{value:o==="nyc"?new le(1.51,.81,.766):o==="seoul"?new le(.91,1.16,.918):new le(.79,1.11,1.23)},capillary:{value:e.normal},sun:n.sun,now:n.now,dusk:n.dusk,lightTint:n.lightTint,haze:{value:r.fog.color}},vertexShader:Eo,fragmentShader:To}),a=new ke(new ht(17e3,17e3),i);a.rotation.x=-Math.PI*.5,t.add(a)}render({ren:t,cam:e,main:n,world:o,sky:r}){const i=this.camera,a=[.245,.327,.426,.562][this.level];n.texture.type!==this.target.texture.type&&(this.target.dispose(),this.target.texture.type=n.texture.type),this.target.setSize(Math.max(32,Math.floor(n.width*a)),Math.max(32,Math.floor(n.height*a))),i.position.copy(e.position),i.position.y*=-1,e.getWorldDirection(this.dir),this.dir.y*=-1,i.up.set(0,1,0).applyQuaternion(e.quaternion),i.up.y*=-1,i.lookAt(this.dir.add(i.position)),i.aspect=e.aspect,i.fov=Math.min(110,e.fov*1.13),i.near=.26,i.far=13900,i.layers.set(4),i.updateProjectionMatrix(),i.updateMatrixWorld(),this.matrix.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse);const d=t.shadowMap.autoUpdate,l=t.getRenderTarget();try{t.shadowMap.autoUpdate=!1,r.position.copy(i.position),t.setRenderTarget(this.target),t.render(o,i)}finally{t.shadowMap.autoUpdate=d,r.position.copy(e.position),t.setRenderTarget(l)}}dispose(){this.target.dispose()}}function Ro(s,t,e){let n=!1,o=1/0;for(let r=0,i=s.length-1;r<s.length;i=r++){const[a,d]=s[i],[l,p]=s[r],h=l-a,m=p-d;d>e!=p>e&&t<a+h*(e-d)/m&&(n=!n);const f=Math.max(0,Math.min(1,((t-a)*h+(e-d)*m)/(h*h+m*m||1)));o=Math.min(o,(t-a-f*h)**2+(e-d-f*m)**2)}return n?Math.sqrt(o)-.23:-1}function Io(s,t,e,n,o,r){const{id:i,buildings:a}=s.data,[d,l]=a[t],p=i==="nyc",h=i==="tokyo";if(d<(h?19:28)||me(t+1827)>(d>=100?.88:p?.44:h?.39:.27))return;const f=Ro(l,e,n);if(f<2.38)return;const u=me(t+12721),c=me(t+64131),w=Math.cos(r),x=Math.sin(r),g=(M,b,S)=>[e+M*w-b*x,n+M*x+b*w,o+S];function z(M,b,S,_,C,D,k){s.box(g(M,b,S+D*.5),[_,C,D],k,r,"metal")}const y=u>.46?8685955:10986656,v=c>.55?4540744:5988964;if(p&&d<115&&u>.725){const M=Math.min(f*.84,1.58+.78*c),b=.72+1.09*c;for(const S of[-1,1])z(S*M*.61,0,0,.24,M*1.19,b,v);s.tube(g(0,0,b),g(0,0,b+2.32*M),M,c>.44?8741708:6507579,8,M,"dark"),s.tube(g(0,0,b+2.32*M),g(0,0,b+2.87*M),M*1.11,v,8,0)}else{const M=Math.min(f*1.58,7+d*(h?.114:.079)),b=M*(.431+.207*c),S=Math.min(8.84,1.61+d*(.012+.027*u));z(0,0,0,M,b,S,y),z(0,0,S,M*.979,b*.97,Math.max(.44,S*.273),v);const _=S+Math.max(.44,S*.273);if(z(M*.144,0,_,M*(.249+.341*u),b*.746,1.04+c*1.78,y),u>.58&&f>3.2){const C=2.39+Math.min(d*.071,12)*c;s.tube(g(-M*.361,0,_),g(-M*.361,0,_+C),.142,v,4,.063)}}}const Uo={nyc:[[6718866,9545641,9018530,5599872],[11772811,12500408,12759698,12757912],[9790285,8016453,7687746,10188638,6179910],[10850948,8946557,10784899]],seoul:[[7833235,7837346,9873844,6520203],[12893358,14932169,12630178,11708565],[9398359,11110001,11773078],[13946304,13023921,13684936,12500412]],tokyo:[[8030357,10400696,11447466,7700101],[12499367,11709088,13748154],[12162942,11904665,9268063,11635313],[12035225,13549226,13419451,11121081]]};function Fo(s){const{data:t}=s,e=re(83189),n=Uo[t.id];for(let o=0;o<t.buildings.length;o++){if(s.omitted.has(o))continue;const[r,i]=t.buildings[o],a=i.length;if(a<3||r<1)continue;const d=t.buildingClasses?.[o],l=r>51||e()<.54,p=d==="A"?3:r>92||d==="O"?e()<.75?0:1:t.id==="nyc"?l?1:2:e()<.54?3:l?1:2,h=r/Math.max(1,Math.round(r/(p===0?3.79:2.96+e()*.49))),m={style:p,floor:h,bay:p===0?1.4+.81*e():2.24+e()*.93},f=n[p][Math.floor(e()*n[p].length)],u=s.ground(o),c=u+r;m.offsetZ=u,m.parcel=me(o+19303),t.id==="nyc"&&p===1&&r<96&&m.parcel<.547&&(m.style=2),t.id==="tokyo"&&r>25&&m.parcel>.74&&(m.style=0,m.bay=1.64+.407*me(o+51283));let w=0,x=0,g=0,z=0;const y=[];for(let S=0;S<a;S++){const[_,C]=i[S],[D,k]=i[(S+1)%a];w+=_,x+=C,y.push(new et(_,C));const B=Math.hypot(D-_,k-C);if(B<.01)continue;B>g&&(g=B,z=Math.atan2(k-C,D-_));const L=Math.min(-.27,u-4);s.facade([_,C,L],[D,k,L],[D,k,c],[_,C,c],f,m)}w/=a,x/=a;const v=S=>[i[S][0],i[S][1],c],M=me(51241+o)>.52?9210499:7828587;for(const[S,_,C]of co.triangulateShape(y,[]))s.face(v(S),v(_),v(C),null,M);let b=!1;if(g>13&&r>13&&e()<.48){b=!0;const S=Math.min(5.4,r*.058),_=Math.min(10,g*.29);s.box([w,x,c+S*.5],[_,_*.73,S],M,z,"metal"),r>56&&e()<.46&&(s.tube([w,x,c+S],[w,x,c+S+5.4],.108,7694428,4,.047),s.box([w,x,c+S+5.4],[.26,.26,.34],16665650,0,"light"))}b||Io(s,o,w,x,c,z)}}function Vo(s){if(s.mode!=="nyc")return()=>0;const t=new Map,e=(n,o)=>4096*Math.floor(n/48)+Math.floor(o/48);for(let n=0;n<=s.length;n+=6){const o=s.axis(n,0),r=-s.axis(n,1),i=e(o,r);t.has(i)||t.set(i,[]),t.get(i).push(o,r,n)}return(n,o,r)=>{if(r>45)return 0;let i=1/0,a=1300;const d=e(n,o);for(let p=-1;p<=1;p++)for(let h=-1;h<=1;h++){const m=t.get(d+p+h*4096);if(m)for(let f=0;f<m.length;f+=3){const u=(m[f]-n)**2+(m[f+1]-o)**2;u<i&&(i=u,a=m[f+2])}}return(1-$(859,880,a)+$(2468,2482,a))*(1-$(12,a>3760?44:21,r))}}function qo(s,t){const e=new ie({map:s.grass,roughness:.92});return e.onBeforeCompile=n=>{n.uniforms.fines={value:s.dirt},n.uniforms.grit={value:s.pavement},n.uniforms.town={value:t.id==="tokyo"?2:t.id==="seoul"?1:0},n.vertexShader=`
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
    `)},e}function No(s,t,e){const[n,o,r,i]=new Uint32Array(e,0,4);let a=16;const d=(y,v)=>{const M=new y(e,a,v);return a+=y.BYTES_PER_ELEMENT*v,M},l=d(Float32Array,n*5),p=d(Uint32Array,o*3),h=d(Uint32Array,r*2),m=d(Float32Array,i*3);if(e.byteLength!==a)throw Error("Riverbank file is incomplete");const f=new Float32Array(n*3),u=new Float32Array(n*2),c=new Float32Array(n),w=Vo(s.route);for(let y=0;y<n;y++)f[y*3]=l[y*5],f[y*3+1]=l[y*5+2],f[y*3+2]=-l[y*5+1],u[y*2]=l[y*5+3],u[y*2+1]=l[y*5+4],c[y]=w(l[y*5],-l[y*5+1],l[y*5+3]);const x=new qe;x.setAttribute("position",new Te(f,3)),x.setAttribute("apron",new Te(c,1)),x.setAttribute("verge",new Te(u,2)),x.setIndex(new Te(p,1)),x.computeVertexNormals();const g=new ke(x,qo(t,s.data));g.layers.enable(4),g.receiveShadow=!0,s.root.add(g);const z=y=>[l[5*y],l[5*y+1],l[5*y+2]];for(let y=0;y<h.length;y+=2){const v=z(h[y]),M=z(h[y+1]),b=([S,_])=>[S,_,-.84];s.face(v,M,b(M),b(v),7893867),l[h[y]*5+3]<83&&s.data.id!=="seoul"&&s.beam(v,M,.4,.227,11246984,"stone")}return m}function Go(s,t){const[e,n,o,r,i]=new Int16Array(t,0,5),a=new Int16Array(t,10),d=new Float32Array(e*n*3),l=new Float32Array(d.length),p=[];for(let f=0;f<n;f++)for(let u=0;u<e;u++){const c=f*e+u,w=a[c]*.25;d[3*c]=r+u*o,d[3*c+1]=w,d[3*c+2]=f*o-i;const x=.64+.46*me(c);l[3*c]=.079*x,l[3*c+1]=.123*x,l[3*c+2]=.062*x,u&&f&&Math.max(a[c],a[c-1],a[c-e],a[c-e-1])>3&&p.push(c-e-1,c-1,c-e,c-e,c-1,c)}const h=new qe;h.setAttribute("position",new Te(d,3)),h.setAttribute("color",new Te(l,3)),h.setIndex(p),h.computeVertexNormals();const m=new ke(h,new ie({vertexColors:!0,roughness:1}));m.layers.enable(4),s.add(m)}const Pt=new WeakMap,he=s=>Math.floor(s/18),$e=(s,t)=>65536*s+t;function Ot(s,t,e){const n=s.get(t);n?n.push(e):s.set(t,[e])}function Oo(s){const{position:t,verge:e}=s.attributes,n=t.array,o=e.array,r=s.index.array,i=new Map;for(let a=0;a<r.length;a+=3){const d=r[a],l=r[a+1],p=r[a+2];if(Math.min(o[2*d],o[2*l],o[2*p])>142)continue;const h=n[3*d],m=-n[3*d+2],f=n[3*l],u=-n[3*l+2],c=n[3*p],w=-n[3*p+2],x=he(Math.max(h,f,c)),g=he(Math.max(m,u,w));for(let z=he(Math.min(h,f,c));z<=x;z++)for(let y=he(Math.min(m,u,w));y<=g;y++)Ot(i,$e(z,y),a)}return function(d,l,p){const h=i.get($e(he(d),he(l)));if(!h)return null;for(let m=0;m<h.length;m++){const f=h[m],u=r[f],c=r[f+1],w=r[f+2],x=n[3*u],g=-n[3*u+2],z=n[3*c]-x,y=-n[3*c+2]-g,v=n[3*w]-x,M=-n[3*w+2]-g,b=z*M-y*v;if(Math.abs(b)<1e-10)continue;const S=((d-x)*M-(l-g)*v)/b;if(S<-1e-7||S>1.0000001)continue;const _=((l-g)*z-(d-x)*y)/b,C=1-S-_;if(_<-1e-7||C<-1e-7)continue;const D=C*n[3*u+1]+S*n[3*c+1]+_*n[3*w+1];return p?[D,C*o[2*u]+S*o[2*c]+_*o[2*w],C*o[2*u+1]+S*o[2*c+1]+_*o[2*w+1]]:D}return null}}function Wo(s,t){const e=new Map,n=(o,r)=>Ot(e,$e(he(o),he(r)),[o,r]);for(const o of s.children){if(!o.isInstancedMesh||!o.instanceColor||!o.material.map||!o.layers.isEnabled(4))continue;const r=o.instanceMatrix.array;for(let i=0;i<o.count;i++)n(r[16*i+12],-r[16*i+14])}return e}function vt(s,t){const e=Pt.get(s);if(e?.indexed)return e.sampler;const n=s.root.children.find(a=>a.geometry?.attributes?.verge);if(!n)throw Error("Bank geometry must be loaded before shoreline scenery");const o=e?.lookup??Oo(n.geometry),r=Wo(s.root),i={ground:(a,d)=>o(a,d,!1),sample:(a,d)=>o(a,d,!0),clear(a,d,l=1){const p=he(a+l),h=he(d+l),m=l*l;for(let f=he(a-l);f<=p;f++)for(let u=he(d-l);u<=h;u++){const c=r.get($e(f,u));if(c){for(const[w,x]of c)if((w-a)**2+(x-d)**2<=m)return!1}}return!0}};return Pt.set(s,{lookup:o,sampler:i,indexed:r.size>0||t!=null}),i}function Re(s,t){const e=new ye,n=re(s*91+777),o=s%4*.25,r=.75-.25*Math.floor(s/4);for(let i=0;i<t;i++){const a=i*2.39996,d=i>2?.43*n():0,l=d*q(a),p=d*V(a),h=1-d*.68-.17*n(),m=h*(.55+n()*.229),f=m*q(a+.72),u=m*V(a+.72),c=new X(.286,.297,.218),w=new X(1.129,1.036,.982),x=e.add(l-f,-.063,p-u,o+.002,r+.002,c);e.add(l+f,-.063,p+u,o+.248,r+.002,c),e.add(l*1.54-f,h,p*1.54-u,o+.002,r+.248,w),e.add(l*1.54+f,h,p*1.54+u,o+.248,r+.248,w),e.quad(x,x+1,x+2,x+3)}return e.build(!0)}function Yo(s,t){const e=new ie({map:s.canopy,roughness:1,side:ge,vertexColors:!0,alphaTest:.279});return e.userData.underWoods=!0,e.onBeforeCompile=n=>{n.uniforms.breeze=t.now,n.vertexShader=`uniform float breeze;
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
      `)},e}function Et(s,t){const e=new lo(1,t),n=e.attributes.position,o=[];for(let r=0;r<n.count;r++){const i=n.getX(r),a=n.getY(r),d=n.getZ(r),l=1+.18*V(4.8*i+s)*q(3*a+7*d+.53*s),p=Math.min(a*l,.62+.16*i+.106*d)+.134*i-.157*d;n.setXYZ(r,l*i,p,l*d);const h=.53+.51*$(-.17,.62,p)+.082*q(i*11+d*9);o.push(h,h,h)}return e.setAttribute("color",new be(o,3)),e.computeVertexNormals(),e}function Xo(s){const t=new ie({vertexColors:!0,roughness:.951});return t.userData.underWoods=!0,t.onBeforeCompile=e=>{e.uniforms.rockField={value:s.rock};const n=`varying vec3 boulderP,boulderN;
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
    `)},t}class Zo{constructor(t,e){this.kit=t,this.cells=new Map,this.stamp="",t.contacts=[];const n=Yo(e,t.U),o=Xo(e),r=(a,d,l,p,h=!1)=>{const m=new Ne(a,d,l);return m.count=0,m.frustumCulled=!1,m.castShadow=h,m.receiveShadow=!0,m.instanceMatrix.setUsage(Be),m.setColorAt(0,new X(1,1,1)),t.root.add(m),{item:m,span:p,cap:l}},i=new ie({map:e.basalt.diffuse,normalMap:e.basalt.normal,normalScale:new et(.761,.761),vertexColors:!0,roughness:.836});i.userData.underWoods=!0,this.batches=[r(Re(0,3),n,8920,78),r(Re(1,4),n,5400,94),r(Re(4,5),n,5920,212,!0),r(Re(3,4),n,2642,95),r(Et(5,0),o,2368,121,!0),r(Et(14,1),o,1712,294,!0),r(Re(2,3),n,3140,87),...e.basalt.stones.map(a=>r(a.clone(),i,73,294,!0))]}put(t,e,n,o,r,i,a,d,l){const p=Math.floor(e/80)*4096+Math.floor(o/80);let h=this.cells.get(p);h||this.cells.set(p,h=[]),h.push([t,e,n,o,r,i,a,d,...l]),i>.54&&(t===2||t===4||t===5)&&this.kit.contacts.push([e,o,i,Math.max(.495,r),.732])}update(t,e){const{x:n,z:o}=t.position,r=[Math.floor(n/9),Math.floor(o/9),e].join(":");if(this.stamp===r)return;this.stamp=r;const i=new Ce,a=new X,d=Q(),l=[.49,.673,.862,1][e];for(const h of this.batches)h.item.count=0;const p=1+Math.ceil(294*l/80);for(let h=-p;h<=p;h++)for(let m=-p;m<=p;m++){const f=this.cells.get((Math.floor(n/80)+h)*4096+Math.floor(o/80)+m);if(f)for(let u=0;u<f.length;u++){const c=f[u],w=(n-c[1])**2+(o-c[3])**2;let x=c[0];if(x===5&&w<(.72+l*.28)**2*4410&&e>0){const S=7+Math.floor(c[7]*1.359)%3;this.batches[S].item.count<this.batches[S].cap&&(x=S)}const{item:g,span:z,cap:y}=this.batches[x];if(g.count>=y||w>(z*l)**2)continue;const v=$(1,.641,Math.sqrt(w)/(z*l)),M=x>6?1.25:1,b=x===7?1.425:x===9?1.631:x===8?.819:1;i.makeRotationY(c[7]).scale(d.set(M*c[4],b*c[5]*(.048+.952*v),M*c[6])),i.setPosition(c[1],c[2]-(1-v)*.12,c[3]),g.setMatrixAt(g.count,i),a.setRGB(c[8],c[9],c[10]),x>6&&a.multiplyScalar(2.14),g.setColorAt(g.count++,a)}}for(const{item:h}of this.batches)h.instanceMatrix.needsUpdate=!0,h.instanceColor.needsUpdate=!0}}function Ko(s){const t=new Map,e=14;for(let n=0;n<=s.length;n+=2){const o=s.axis(n,0),r=-s.axis(n,1),i=Math.floor(o/e)*4096+Math.floor(r/e);t.has(i)||t.set(i,[]),t.get(i).push(o,r)}return(n,o,r)=>{const i=Math.floor(n/e)*4096+Math.floor(o/e),a=(s.widthAt(0)+r)**2+1.21;for(let d=-1;d<=1;d++)for(let l=-1;l<=1;l++){const p=t.get(i+d*4096+l);if(p){for(let h=0;h<p.length;h+=2)if((n-p[h])**2+(o-p[h+1])**2<a)return!0}}return!1}}function $o(s,t,e,n){const{route:o,data:r}=s,i=r.id==="zion",a=re(33101),d=(f,u)=>e.sample(f,u),l=Ko(o),p=i?[1.52,.888,.596]:[1,.991,1.06],h=i?[1.252,1.065,.847]:[.836,.913,.928],m=(f,u,c,w)=>{if(l(f,u,c+.23)||n?.(f,-u,c+.19))return;const x=c*(.527+a()*.672);t.put(c>.694?5:4,f,d(f,u)-.153*x,u,c,x,c*(.55+a()*.48),a()*te,p.map(g=>g*w))};for(let f=0;f<o.length;f+=2){if(r.bridges.some(([c,w])=>f>c&&f<w))continue;const u=o.sample(f,!0,!0);for(const c of[-1,1]){const w=f+800*c,x=1.22*Ee(.0138*w,802)+.37*Ee(.107*w,666),g=Ee(.021*w,933),z=c*28,y=d(u.x+z*u.dn,u.z+z*u.dx)-u.y,v=x+.5*$(1,7,y);for(let M=0;M<12;M++){const b=M<4,S=i?a()*1.6:.88,_=u.width+(b?.45+2.04*a():1.83+a()**1.37*(M<8?9:56)),C=_*c,D=a()*2,k=u.x+u.dn*C+u.dx*D,B=u.z+u.dx*C-u.dn*D,L=d(k,B),A=.621+.56*a();if(!b&&a()<(i?.68:.44)){const G=_>8&&a()<.38,Z=G?1.6*a()**2+.31:.127+.61*a();if(a()<v*(i?.669:.537)){if(m(k,B,Z*(G?1+.84*$(3,11,y):1),A),G)for(let de=0;de<4;de++)m(k+(a()-.5)*Z*3.7,B+(a()-.5)*Z*3.7,Z*a()*.64,A);continue}}if(b&&a()<.282){m(k,B,a()**2*.174+.043,A);continue}if(g<.31&&a()>.36||!b&&Math.abs(L-u.y)>.99*_)continue;const E=!b&&a()<.51,P=E?2:a()<(i?.54:.162)?1:a()<.082?3:a()<.24?6:0,T=(E?.561+S*.72+.512*a():.129+a()**1.8*.533)*(b?.621:1),j=T*(E?1.466:1.146);if(!b&&l(k,B,j*.69+.08)||n?.(k,-B,j*.56))continue;const U=i&&P!==2?.86+.644*a():.873+.38*a(),R=Ee(.031*f+c*221.6+.087*_,862),I=P===2?i?1.47+1.16*R:.896+.867*R:1,F=i?.766+R*.353:.958+R*.12,N=j*(.68+.54*R),O=a()*te;i&&s.onGravelBar?.(k,B,1.55*Math.max(j,N))||t.put(P,k,L-.094*T,B,j,T,N,O,[h[0]*A*U*I,h[1]*A*F,h[2]*A*(P===2?1.52:.92)])}}}for(const f of r.rivers)if(!f.falls)for(let u=1;u<f.points.length;u++){const c=f.points[u],w=f.points[u-1],x=Math.atan2(w[1]-c[1],c[0]-w[0]);for(let g=0;g<5;g++){const z=(c[3]+a()*4-2.76)*(a()<.5?-1:1),y=c[0]-z*V(x),v=-c[1]+z*q(x);m(y,v,.206+a()**2*1.53,.878+a()*.36)}}}function Ho(s,t,e){const{route:n,data:o}=s,r=re(5760),{sample:i}=vt(s);for(let a=0;a<n.length;a+=2){const d=n.sample(a,!0,!0);if(o.id==="nyc"&&a>3794||o.id==="seoul"&&(a>762&&a<1758||a>7182&&a<7463))continue;const l=o.id==="tokyo";for(let p=0;p<14;p++){const h=p<6,m=r()>.49?1:-1,f=m*(h?3.16+r()*3.2:5.1+r()**1.6*43),u=r()*2,c=d.x+f*d.dn+u*d.dx,w=-d.z-f*d.dx+u*d.dn,x=i(c,w);if(!x||x[1]<(l?7.2:4.08)||x[2]<1.24||e?.(c,w,1.1,!0)||o.id==="nyc"&&(a<867||a>2476)&&x[1]<9.7)continue;const g=Ee(a*.038+m*712,92)*.74+Ee(a*.167+f*.21,308)*.26;if(g<.396||h&&g<.498)continue;const z=!h&&r()<.59||h&&r()<.23,y=z?2:r()<.261?3:r()<.43?1:6,v=(h?.118:.231)+(z?.93:.492)*(.18+.841*r()),M=v*(z?1.92:1.17),b=.736+.497*r();t.put(y,c,x[0]-.067*v,-w,M,v,M,r()*te,[b*.931,b,b*.853])}}}function Qo(s,t,e,n){const o=new Zo(s,t);return e?$o(s,o,e,n):Ho(s,o,n),o}const Jo={zion:{walls:[[365,407,1],[794,852,1],[1218,1251,1],[1654,1704,1],[2026,2050,1],[3521,3587,1],[4123,4157,1],[7441,7475,1],[7671,7745,1],[8029,8073,1],[8518,8553,1],[9152,9182,1]],fences:[[511,568,1],[4340,4385,-1],[4450,4497,-1],[4949,5008,1],[6336,6384,-1],[6892,6947,1],[8764,8837,1]],stones:[[54,77,1],[2440,2478,1],[5472,5518,-1],[9760,9796,1]],boards:[[43,1,"Riverside Walk"],[4426,-1,"The Grotto"]],markers:[1591,1619,2495,2524,2633,2754,3211,3256,3990,4045,7370,7402,7836,7888,8657,8690,9443,9476]},yosemite:{walls:[[365,404,-1],[2282,2316,-1],[2841,2897,-1],[16618,16648,-1],[19305,19356,-1],[19636,19668,-1]],fences:[[561,629,-1],[1736,1814,-1],[2057,2124,-1],[3747,3847,-1],[4088,4150,-1],[5480,5559,-1],[7264,7370,-1],[7799,7874,1],[8386,8468,1],[9341,9397,1],[9632,9741,1],[10636,10699,-1],[11202,11294,-1],[11998,12059,-1],[13730,13821,-1],[14914,14980,-1],[17076,17190,-1],[17331,17435,-1],[17594,17677,-1]],stones:[[1587,1618,1],[4550,4595,-1],[6790,6819,-1],[11436,11479,-1],[12929,12961,1],[15645,15681,-1],[18136,18174,-1],[19876,19901,-1]],boards:[[1487,1,"Bridalveil Fall"],[17315,-1,"El Capitan Meadow"],[19920,-1,"Valley View"]],markers:[107,143,973,1013,2590,2624,3423,3459,6245,6287,8215,8241,9801,9824,9963,9997,12353,12392,12506,12539,14263,14312,16268,16304,18736,18777,20126,20163]}},en=[12154451,11298631,12024149,11036747,12354912,11231298,12814433],tn=[9867401,9604997,8617849,9473672,10394256,8486518,9736846],Ye=[8414022,8546125,9466707,7625539,10190174,8282953,9203800],ne=(s,t)=>{const e=n=>Math.min(255,Math.round((n&255)*t));return e(s>>16)<<16|e(s>>8)<<8|e(s)};function Ie(s){return()=>(s=1664525*s+1013904223>>>0)/4294967296}const Xe=(s,t)=>s[Math.floor(t()*s.length)],Fe=(s,t,e)=>s.map((n,o)=>n+(t[o]-n)*e);function Tt(){const s=new Map,t=(r,i)=>r*65536+i,e=r=>Math.floor(r/10);function n(r,i,a){const d=r[0],l=r[1],p=i[0]-d,h=i[1]-l,m={x:d,n:l,dx:p,dn:h,r:a,inv:1/(p*p+h*h||1)};for(let f=e(Math.min(d,i[0])-a);f<=e(Math.max(d,i[0])+a);f++)for(let u=e(Math.min(l,i[1])-a);u<=e(Math.max(l,i[1])+a);u++){const c=t(f,u),w=s.get(c);w?w.push(m):s.set(c,[m])}}function o(r,i,a=0){for(let d=e(r-a);d<=e(r+a);d++)for(let l=e(i-a);l<=e(i+a);l++){const p=s.get(t(d,l));if(p)for(const h of p){const m=r-h.x,f=i-h.n,u=Math.min(1,Math.max(0,(m*h.dx+f*h.dn)*h.inv));if((m-u*h.dx)**2+(f-u*h.dn)**2<=(h.r+a)**2)return!0}}return!1}return{put:n,hit:o}}function jt(s,t,e,n,o,r=null){for(let i=0;i<t.length;i++){const a=(i+1)%t.length;if(r&&!a){const{lo:d,hi:l,ridge:p}=r,h=Fe(t[i],t[a],d),m=Fe(e[i],e[a],l),f=Fe(h,m,.44);f[0]+=p[0],f[1]+=p[1],s.face(t[i],h,f,e[i],n[i],"dark"),s.face(e[i],f,m,null,ne(n[i],.972),"dark"),s.face(h,t[a],e[a],f,ne(n[i],.921),"dark"),s.face(f,e[a],m,null,ne(n[i],.898),"dark")}else s.face(t[i],t[a],e[a],e[i],n[i],"dark")}for(let i=2;i<t.length;i++)s.face(t[0],t[i],t[i-1],null,o,"dark"),s.face(e[0],e[i-1],e[i],null,o,"dark")}function on(s,t){const{route:e,data:n}=s,o=Jo[n.id],r=Tt(),i=Tt();if(!o)return r.hit;const a=n.id==="zion",d=a?en:tn,l=g=>t.sample(g[0],-g[1]);for(const g of s.root.children){if(!g.isInstancedMesh||!g.instanceColor||g.renderOrder!==2)continue;const z=g.instanceMatrix.array;for(let y=0;y<g.count*16;y+=16){const v=[z[y+12],-z[y+14]];i.put(v,v,Math.max(.37,.023*z[y+5]))}}function p(g,z,y){const v=e.sample(g,!0,!0),M=z*(v.width+y),b=v.x+v.dn*M,S=-v.z-v.dx*M,_=v.y+v.bank*M;function C(D,k,B=0){return[b+v.dn*D*z+v.dx*B,S-v.dx*D*z+v.dn*B,_+k]}return{point:C,x:b,n:S,h:_,floor:t.sample(b,-S)-_,dx:v.dx,dn:v.dn}}function h(g,z){return n.bridges.some(([y,v])=>g>=y-z&&g<=v+z)}function m(g,z,y){const v=Ie(g+349),M=Ie(739+g),b=A=>p(A,y,1.06),S=(a?.534:.414)+.084*v(),_=a?7357233:5262921,C=a?[0,.12,.48,.78,1]:[0,.22,.69,1],D=C.length-1;function k(A,E,P){if(!E)return Math.min(l(P.point(.34,0)),l(P.point(-.34,0)))-P.h-.115;const T=Math.min(1,(A-g)/2.4,(z-A)/2.4),j=.45+.55*T*T*(3-2*T),U=C[E],R=.016*Math.sin(.89*A+E*1.6)+.009*Math.sin(2.13*A-.91*E);return-.101+(S+.101)*j*U+R}const B=Math.ceil((z-g)/1.25);let L;for(let A=0;A<=B;A++){const E=g+(z-g)*A/B,P=b(E);if(h(E,8)||i.hit(P.x,P.n,.526))return}for(let A=0;A<=B;A++){const E=g+(z-g)*A/B,P=b(E),T=k(E,D,P)-.075,j=k(E,0,P)+.023,U=[P.point(-.212,j),P.point(.212,j),P.point(.212,T),P.point(-.212,T)];if(L){for(let R=1;R<4;R++){const I=(R+1)%4;s.face(L[R],L[I],U[I],U[R],_,"dark")}r.put(Fe(L[0],L[1],.5),Fe(U[0],U[1],.5),.41)}L=U}for(let A=0;A<D;A++){const E=A===D-1;let P=g;for(;P<z;){let I=function(Z,de){const ue=b(Z),W=k(Z,A,ue)+.006,oe=k(Z,A+1,ue)-.005,J=Math.min((oe-W)*.29,.029+v()*.057),K=R-.019*v(),H=-R+.036*v(),ee=(ve,ce)=>ue.point(ve,ce,de*(.008+.013*v()));return[ee(H,W+J*.56),ee(H+J*.72,W),ee(K,W),ee(K-.017,oe-.58*J),ee(K-J,oe),ee(H+J,oe),ee(H+.011,oe-J)]};const T=P+(A===1?.45:.66)+(E?.79:.72)*v(),j=z-T<.47?z:T,U=ne(Xe(d,v),(E?1.097:.906+A*.031)*(.943+.125*v())),R=.291+.035*v()-(E?-.025:.015*A),F=[.78,.69,.91,.98,1.051,1.096,1],N=b(P),O=y*(.012+.032*M()),G=E||M()<.267?null:{lo:.27+.43*M(),hi:.23+.54*M(),ridge:[-N.dn*O,N.dx*O]};jt(s,I(P,1),I(j,-1),F.map(Z=>ne(U,Z)),ne(U,.89),G),P=j}}}function f(g,z,y){const v=Ie(g+2131),M=Ie(g+6391),b=Math.round((z-g)/(a?2.78:3.04)),S=1.35+.18*v();let _;for(let C=0;C<=b;C++){let T=function(F,N,O){const G=O>0?1:0;return k.point(F*L+G*E,O+G*(N*P-.018*F),N*L+.013*G)};const D=g+(z-g)*C/b,k=p(D,y,S+.064*Math.sin(.11*D)+.04*v());if(h(D,8)||i.hit(k.x,k.n,.275)){_=void 0;continue}const B=ne(Xe(Ye,v),a?1.081:.895),L=.08+.025*v(),A=.75+.102*v(),E=.055*v()-.027,P=.053*v()-.026,j=[[-1,-.79],[-.62,-1],[1,-.86],[.88,.972],[-.79,1],[-1,.57]],U=j.map(([F,N])=>T(F,N,k.floor-.133)),R=j.map(([F,N])=>T(F,N,A));jt(s,U,R,[.89,.84,.88,.93,1.12,1].map(F=>ne(B,F)),ne(B,1.31));const I=[.124+.037*v(),.549+.036*v()].map(F=>k.point(E*F/A,F));if(_){for(let F=0;F<2;F++){let ue=function(K,H,ee){const ve=.22-.76*M();return[[-1,-.53],[.31,-1],[1,-.27],[.84,.88],[-.86,1],[-.92,ve+.214],[-.82,ve+.042],[-1,ve]].map(([ae,fe])=>[H[0]+y*K.dn*ae*Z,H[1]-y*K.dx*ae*Z,H[2]+de*(fe+ee*ae)])};const N=_.rails[F],O=I[F],G=ne(Xe(Ye,v),a?1.097:1.024),Z=(a?.066:.058)+.011*v(),de=Z*(.89+.31*v()),W=ue(_,N,.28*v()-.14),oe=ue(k,O,.28*v()-.14),J=[.62,.77,.87,1.22,1.054,.805,.976,.921];for(let K=0;K<W.length;K++){const H=(K+1)%W.length;s.face(W[K],W[H],oe[H],oe[K],ne(G,J[K]),"dark")}}r.put(_.rails[0],I[0],.214)}if(C===0||C===b){const N=p(D+1.621*(C===0?1:-1),y,S+.324),O=N.point(0,N.floor-.074),G=k.point(.068,.514);s.beam(O,G,.105,.116,ne(B,.943),"dark"),r.put(O,G,.188)}r.put(I[0],I[0],.25),_={dx:k.dx,dn:k.dn,rails:I}}}function u(g,z,y){const v=Ie(g+1601);for(let M=g;M<z;M+=1.995+1.16*v()){const b=p(M,y,1.52+.59*v());if(h(M,7)||i.hit(b.x,b.n,.7))continue;const S=Xe(d,v),_=.357+.226*v(),C=.292+.143*v(),D=.332+.342*v(),k=a?6:8,B=[],L=[],A=[],E=.226*v()-.113,P=.34+.51*v();for(let T=0;T<k;T++){const j=2*Math.PI*(T+.194*v())/k,U=C*Math.cos(j),R=_*Math.sin(j),I=b.point(U,b.floor,R);I[2]=l(I)-.172,B.push(I),L.push(b.point(U+.076*Math.sin(j*3.7),b.floor+D*(.35+.36*v()),R+.086*Math.sin(j*2.1))),A.push(b.point(U*P+E,b.floor+D+.053*v()+E*R,P*R))}for(let T=0;T<k;T++){const j=(T+1)%k;s.face(B[T],B[j],L[j],L[T],ne(S,.69+.161*v()),"dark");const U=.891+.179*v();s.face(L[T],L[j],A[j],null,ne(S,U),"dark"),s.face(A[j],A[T],L[T],null,ne(S,U+.052),"dark"),T>=2&&s.face(A[0],A[T-1],A[T],null,ne(S,1.113),"dark")}r.put(b.point(0,0,-_*.57),b.point(0,0,_*.57),C+.112)}}function c(g,z){const y=p(g,z,.93);if(h(g,10)||i.hit(y.x,y.n,.28))return;const v=a?8412228:7103057,M=a?11635305:10195073,b=z===1?14999491:15119978,S=Math.atan2(-y.dx,y.dn),_=(.643+y.floor)*.5;s.box(y.point(0,_),[.113,.101,.9-y.floor],v,S,"dark"),s.box(y.point(0,.763),[.115,.103,.041],M,S,"dark");for(const C of[-1,1]){const D=(B,L)=>y.point(B,L,C*.053);s.face(D(-.048,.555),D(.048,.555),D(.048,.736),D(-.048,.736),4471346,"metal");const k=(B,L)=>y.point(B,L,C*.057);s.face(k(-.037,.59),k(.037,.59),k(.037,.705),k(-.037,.705),b,"stone")}r.put(y.point(0,0),y.point(0,0),.159)}function w(g,z,y){const v=p(g,z,2.997);if(h(g,12)||i.hit(v.x,v.n,1.85))return;const M=y.length>15?2.959:y.length>12?2.628:2.216,b=Math.atan2(-v.dx,v.dn)-z*.316,S=Math.cos(b),_=Math.sin(b),C=(A,E,P)=>[v.x+A*S+E*_,v.n+A*_-E*S,v.h+P],D=(A,E,P,T,j,U="dark")=>s.box(C(A,E,P),T,j,b,U),k=a?5781283:4798762,B=a?9985336:7689531,L=1.202+v.floor;for(const A of[-1,1]){const E=A*(M*.5-.26),P=l(C(E,0,0))-v.h-.129;D(E,-.101,(L+.266+P)*.5,[.171,.187,L+.266-P],B),D(E,-.101,L+.268,[.185,.196,.039],9596495);for(const T of[-.172,.172]){const j=A*(M*.5-.06);s.tube(C(j,.088,L+T),C(j,.109,L+T),.023,8417114,6)}D(E,-.101,P+.155,[.205,.207,.17],5326142,"metal")}D(0,.039,L,[M,.109,.572],k),D(0,.021,L+.306,[M+.099,.185,.074],B),D(0,.033,L-.303,[M+.035,.15,.056],ne(B,.824));for(let A=0;A<3;A++)D(0,-.035,L+.177*(A-1),[M-.045,.039,.168],ne(B,.76+.047*A));s.label(y,C(0,.101,L),[_,-S],M-.218,.423,16182218,k),r.put(C(-M*.5,0,0),C(M*.5,0,0),.296)}function x(g,z){const y=p(g,z,3.196);if(h(g,10)||i.hit(y.x,y.n,1.48))return;const v=(b,S,_)=>y.point(b,y.floor+S,_),M=Math.atan2(y.dn,y.dx);for(const b of[-.659,.659]){const S=l(v(0,0,b))-y.h-y.floor-.092;s.box(v(0,(.313+S)*.5,b),[.232,.398,.313-S],d[2],M,"dark"),s.box(v(0,.352,b),[.131,.565,.119],5455407,M,"dark"),s.beam(v(.196,.254,b),v(.296,.947,b),.075,.082,6047027,"dark")}for(let b=0;b<3;b++)s.box(v(b*.175-.175,.436,0),[1.864,.161,.063],Ye[b+1],M,"dark");for(let b=0;b<2;b++)s.box(v(.193+b*.022,.707+b*.165,0),[1.902,.064,.152],Ye[b+3],M,"dark");r.put(v(0,0,-.807),v(0,0,.807),.499)}for(const g of o.walls)m(...g);for(const g of o.fences)f(...g);for(const g of o.stones)u(...g);for(const g of o.boards)w(...g);for(const g of o.markers)c(g,-1),c(g,1);return a?(x(51,1),x(4433,-1)):(x(1496,1),x(17308,-1)),r.hit}function nn(s){const t=new ye,e=re(55372+s),n=s===0?19:s===1?29:14,o=s===2,r=s===1,i=r?new X(.242,.319,.142):new X(.381,.291,.089),a=r?new X(.512,.671,.328):new X(.812,.658,.324);function d(l,p,h,m,f,u,c,w,x,g){let z=-1;const y=q(m),v=V(m);for(let M=0;M<=3;M++){const b=M/3,_=(b*b*.54+.46*b)*u,C=c*(1-b*b*.92)*(.77+.26*V(b*4.1)),D=l+y*_,k=h+v*_,B=p+b*f-g*b*b*b,L=w.clone().lerp(x,b*.854),A=t.add(D-C*v,B,k+C*y,0,0,L);t.add(D+C*v,B+C*.47,k-C*y,0,0,L),M&&t.quad(z,z+1,A,A+1),z=A}}for(let l=0;l<n;l++){const p=l*2.3999,h=r?.04:.327*e(),m=.35+e()*.65,f=i.clone().multiplyScalar(.114+.163*e()),u=a.clone().multiplyScalar(.641+.514*e());if(r){const x=l/n,g=.378+.683*x;d(h*q(p),-.14,h*V(p),p,g,(.34+.752*m)*(1.14-.914*x),.052,f,u,(1-x)*.19);continue}const c=h*q(p),w=h*V(p);if(d(c,-.075,w,p+.682,m*(o?.62:1),.083+.409*e(),.012+.023*e(),f,u,.31*e()),l<5&&o){const x=.513+.4*m;d(c,-.04,w,p,x,.057,.012,f,i,0);const g=c+.057*q(p),z=w+.057*V(p),y=l%2?new X(1.137,.509,.037):new X(1.204,.749,.113);for(let v=0;v<6;v++){const M=v*te/6;d(g,x-.067,z,M,.066,.078,.029,y,y,.014)}}if(!o&&l<4){const x=.648+.389*e();d(c,-.04,w,p,x,.159,.012,i,u,0);const g=u.clone().multiplyScalar(1.42);d(c+.159*q(p),x-.06,w+.159*V(p),p,.232,.083,.026,u,g,.086)}}return t.build(!0)}function an(s){const t=new ie({side:ge,vertexColors:!0,roughness:.962});return t.userData.underWoods=!0,t.onBeforeCompile=e=>{e.uniforms.windTime=s.now,e.vertexShader=`uniform float windTime;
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
      `)},t}function sn(s,t,e){const{route:n,data:o,U:r}=s,i=o.id==="zion",a=an(r),d=new Ce,l=new X,p=new le,h=[1600,325,216].map((u,c)=>{const w=new Ne(nn(c),a,u);return w.instanceMatrix.setUsage(Be),w.count=0,w.frustumCulled=!1,w.receiveShadow=!0,w.setColorAt(0,l),s.root.add(w),w});let m;function f(u,c){const w=Math.floor(c/7);if(m===w*10+u)return;m=w*10+u;const x=[0,27,41,60][u];for(const z of h)z.count=0;const g=w*7+3.5;if(u>0)for(let z=1-x;z<x;z++){const y=Math.round(g+z);if(!n.loop&&(y<0||y>=n.length))continue;const v=n.sample(y,!0);if(o.bridges.some(([S,_])=>v.p>S-2&&v.p<_+2))continue;const M=re(98791+Math.round(v.p)*373),b=1-Math.max(0,(Math.abs(z)/x-.617)/.383);for(const S of[-1,1]){const _=V(.018*v.p+S*6.6)+.511*V(.331*v.p+.44*S)+.62*q(.46*S+.117*v.p);if(!(_<-.91&&M()<.7))for(let C=0;C<7;C++){const D=M()-.5,k=C<4,B=v.width+.461+(k?1.57:10.67)*M()**1.47,L=v.x+v.dx*D+S*v.dn*B,A=v.z-v.dn*D+S*v.dx*B,E=t.sample(L,A),P=M(),T=k?P<.059&&_>.363?2:0:P<(i?.273:.053)?1:P<.41&&_>.184?2:0,j=(T===1?.349+M()*.849:T===2?.21+M()*.341:.116+M()**1.432*(k?.336:.623))*(1+_*.171),U=j*(.964+M()*.487),R=.62+M()*.56,I=M()*te;if(Math.abs(E-v.y)>.536*B||B-U*.641<v.width+.084||e?.(L,-A,U*.58))continue;const F=h[T];if(F.count>=F.instanceMatrix.count)continue;d.makeRotationY(I).scale(p.set(U,j*b,U)).setPosition(L,E-.057*j,A);const N=i?.384+.3*M():.606+M()*.422;T===1?l.setRGB(R*.343,R*.405,R*.521):T===2?l.setRGB(R,R,i?R*.676:R*.951):l.setRGB((1.239-.91*N)*R,(.618+.236*N)*R,(.554+.414*N)*R),F.setMatrixAt(F.count,d),F.setColorAt(F.count++,l)}}}for(const z of h)z.visible=z.count>0,z.instanceMatrix.needsUpdate=z.instanceColor.needsUpdate=!0}return f}const ut=8,Wt=4608,ze=s=>Math.floor(s/ut),Ve=(s,t)=>65536*s+t;function rn(){const s=[],t=[],e=[],n=[],o=re(35467),r=new mt;function i(a,d,l,p,h,m){s.push(a,d,l),t.push(p,.963,h),e.push(...m)}for(let a=0;a<14;a++){const d=a*2.39996+o()*.812,l=Math.cos(d),p=Math.sin(d),h=.073+.167*o(),m=.053+.34*o(),f=l*h,u=p*h,c=.034+.042*o(),w=.386+.651*o(),x=s.length/3,g=[.016,.037,.011],z=[.093,.183,.031],y=a%5?[.233,.347,.089]:[.397,.396,.149];i(f-p*c,-.133,u+l*c,.1*l,.1*p,g),i(f+p*c,-.133,u-l*c,.1*l,.1*p,g),a<5&&(i(f+l*m*.36-p*c*.64,w*.62,u+p*m*.36+l*c*.64,.23*l,.23*p,z),i(f+l*m*.36+p*c*.64,w*.62,u+p*m*.36-l*c*.64,.23*l,.23*p,z),n.push(x,x+1,x+2,x+2,x+1,x+3)),i(f+l*m,w,u+p*m,l*.48,p*.48,y);const v=s.length/3;n.push(v-3,v-2,v-1)}r.setIndex(n),r.setAttribute("position",new be(s,3)),r.setAttribute("normal",new be(t,3)),r.setAttribute("color",new be(e,3));for(const a of["tuft","tint"])r.setAttribute(a,new ft(new Float32Array(Wt*4),4).setUsage(Be));return r.instanceCount=0,r}function cn(s,t){const e=new ie({vertexColors:!0,side:ge,roughness:1});return e.userData.underWoods=!0,e.onBeforeCompile=n=>{n.uniforms.meadowTime=s,n.uniforms.meadowRange=t,n.vertexShader=`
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
      `)},e}function ln(s,t){const{data:e,route:n}=s,o=e.id==="seoul",r=e.id==="tokyo",i=o?3.64:r?7.45:4.4,a=o?39:r?23:29,{clear:d}=vt(s),l=s.root.children.find(b=>b.geometry?.attributes.verge).geometry,{position:p,verge:h,apron:m}=l.attributes,f=l.index.array,u=p.array,c=h.array,w=m.array,x=new Map;function g(b,S,_,C,D){for(let k=ze(b);k<=ze(_);k++)for(let B=ze(S);B<=ze(C);B++)D(Ve(k,B))}for(let b=0;b<f.length;b+=3){const S=f[b],_=f[b+1],C=f[b+2],D=Math.min(c[2*S],c[2*_],c[2*C]),k=Math.max(c[2*S],c[2*_],c[2*C]);if(D>a||k<i||Math.min(w[S],w[_],w[C])>.15)continue;const B=u[S*3],L=-u[S*3+2],A=u[_*3]-B,E=-u[_*3+2]-L,P=u[C*3]-B,T=-u[C*3+2]-L,j=A*T-E*P;if(Math.abs(j)<1e-6)continue;const U={x:B,n:L,a:S,b:_,c:C,u:A,t:E,w:P,h:T,inv:1/j};g(B+Math.min(0,A,P),L+Math.min(0,E,T),B+Math.max(0,A,P),L+Math.max(0,E,T),R=>{let I=x.get(R);I||x.set(R,I={faces:[],cuts:[]}),I.faces.push(U)})}function z(b,S,_){const C=b[0],D=b[1],k=S[0]-C,B=S[1]-D,L={x:C,n:D,u:k,w:B,pad:_*_,inv:1/(k*k+B*B||1)};g(Math.min(C,S[0])-_,Math.min(D,S[1])-_,Math.max(C,S[0])+_,Math.max(D,S[1])+_,A=>x.get(A)?.cuts.push(L))}function y(b,S){for(let _=1;_<b.length;_++)z(b[_-1],b[_],S)}for(const b of s.walks)y(b,1.65);for(const b of e.water)y(b,.81),b.length&&z(b.at(-1),b[0],.81);for(const b of e.floatingWalks||[])y(b.axis,2.56);for(const b of e.trees||[])z(b,b,.57);for(const b of e.bridges)y(b.axis,b.width*.54+1.71);for(let b=0;b<n.length;b+=3)z(n.at(b),n.at(b+3),n.widthAt(b)+.82);for(const[,b]of e.buildings){let S=1/0,_=-1/0,C=1/0,D=-1/0;for(const[B,L]of b)S=Math.min(S,B),_=Math.max(_,B),C=Math.min(C,L),D=Math.max(D,L);const k={x0:S-.71,x1:_+.71,y0:C-.71,y1:D+.71};g(k.x0,k.y0,k.x1,k.y1,B=>x.get(B)?.cuts.push(k))}function v(b,S,_,C){for(const D of b.cuts)if(D.x0!==void 0){if(S>=D.x0&&S<=D.x1&&_>=D.y0&&_<=D.y1)return!0}else{const k=S-D.x,B=_-D.n,L=Math.max(0,Math.min(1,(k*D.u+B*D.w)*D.inv));if((k-L*D.u)**2+(B-L*D.w)**2<D.pad)return!0}return!d(S,_,C)||t?.(S,_,C,!0)}function M(b,S){const _=x.get(Ve(b,S));if(!_)return null;const C=re(Math.imul(Ve(b,S),51893)^756109),D=[],k=13;for(let B=0;B<k*k;B++){const L=(b+(B%k+C())/k)*ut,A=(S+(Math.floor(B/k)+C())/k)*ut,E=.508+.167*Math.sin(L*.32+A*.483+1.72*Math.sin(A*.267))+.166*Math.cos(A*.819-L*.431)+.125*Math.sin(L*1.77+A*.617);if(!(C()>.057+.927*E))for(const P of _.faces){const T=((L-P.x)*P.h-(A-P.n)*P.w)*P.inv;if(T<0||T>1)continue;const j=((A-P.n)*P.u-(L-P.x)*P.t)*P.inv,U=1-T-j;if(j<0||U<0)continue;const{a:R,b:I,c:F}=P,N=c[2*R]*U+c[2*I]*T+c[2*F]*j,O=c[2*R+1]*U+c[2*I+1]*T+c[2*F+1]*j;if(N<i||N>a||O<1.917||N+.51*O>81||w[R]*U+w[I]*T+w[F]*j>.15||v(_,L,A,.527))break;const G=u[3*R+1]*U+u[3*I+1]*T+u[3*F+1]*j,Z=(1-$(2,7,O))*$(5,9,N),de=.075+(.065+.155*C())*E+.199*Z,ue=.284+C()*.171+.126*E,W=.772+C()*.397,oe=.827*C()*(1-.36*E)+.21*Z;D.push(L,G-.009,-A,C()*te,ue,de,W,oe);break}}return new Float32Array(D)}return M}function fn(s,t,e){const n=ln(s,e),o={value:0},r={value:1},i=rn(),a=cn(o,r),d=new ke(i,a);d.frustumCulled=!1,d.receiveShadow=!0,s.root.add(d);const{tuft:l,tint:p}=i.attributes;let h=new Map,m;return(f,u,c,w)=>{o.value=c;const x=4*Math.round(f.position.x/4),g=-4*Math.round(f.position.z/4),z=Ve(x,g)*4+u;if(z===m)return;m=z;const y=r.value=[0,14,21,28][u];if(i.instanceCount=0,!y){h.clear();return}const v=new Map,M=y+3;for(let b=ze(x-M);b<=ze(x+M);b++)for(let S=ze(g-M);S<=ze(g+M);S++){const _=Ve(b,S),C=h.has(_)?h.get(_):n(b,S);if(v.set(_,C),!!C)for(let D=0;D<C.length&&i.instanceCount<Wt;D+=8){if((C[D]-x)**2+(C[D+2]+g)**2>M*M)continue;const k=i.instanceCount++;l.setXYZW(k,C[D],C[D+1],C[D+2],C[D+3]),p.setXYZW(k,C[D+4],C[D+5],C[D+6],C[D+7])}}h=v;for(const b of[l,p])b.clearUpdateRanges(),i.instanceCount&&(b.addUpdateRange(0,4*i.instanceCount),b.needsUpdate=!0)}}const dn=new le(0,1,0),un=[13207394,9066052,14066815,15449241,8737348,12684142,7620146,13604473],pn=[16248547,13946561,2043193,4543572,14262348,6716261,9782058,3427939,9987925,6833756],hn=[2237482,5265516,3686468,4468275,3750975,2238265,6905426],mn=[2630690,5718067,2039582,7627100,3747885,3879213],gn=[14932165,12270369,3095635,5199967,2368553,13159372,16446957];function vn(s,t,e,n){const o=lt(s/t+(e>0?.5:0),1),r=n?.36:.567,i=Se((o-r)/(1-r)),a=V(Math.PI*i);return{ahead:t*(.5*r-o+$(0,1,i)),height:(n?.297:.136)*a*a*(1.31-.704*i),toe:a*(n?-1.01:-.574)*(1-i*1.08),phase:o,contact:r}}function xn(s,t){const{clear:e,sample:n}=vt(s),o=s.data.id==="tokyo",r=s.data.id==="seoul",i=o?s.data.trees:[],a=[];function d(l){const p=l.at(-1)?.s??0;if(p<12.5)return;const h=l[0];let m=h.x,f=h.x,u=h.z,c=h.z;for(const w of l)m=Math.min(w.x,m),f=Math.max(w.x,f),u=Math.min(w.z,u),c=Math.max(w.z,c);a.push({points:l,length:p,minX:m,maxX:f,minZ:u,maxZ:c})}for(const l of s.walks){let p=[];for(let h=0;h<l.length;h++){const[m,f,u]=l[h],c=p.at(-1),w=c?Math.hypot(m-c.x,f+c.z):0,x=n(m,f);if(!x||x[1]<(o?3.77:3.71)||x[2]<.705||!e(m,f,.88)||!r&&t(m,f,.54)||c&&(w>3.74||Math.abs(u-c.y)>.095*w)||o&&i.some(g=>(m-g[0])**2+(f-g[1])**2<.852)){d(p),p=[];continue}c&&w<.001||p.push({x:m,y:u,z:-f,s:(c?.s??0)+w})}d(p)}return a}function Ze(s,t){let e=0,n=s.length-1;for(;n-e>1;){const a=e+n>>1;s[a].s<t?e=a:n=a}const o=s[e],r=s[n],i=Se((t-o.s)/(r.s-o.s));return new le(Y(o.x,r.x,i),Y(o.y,r.y,i),Y(o.z,r.z,i))}function Ue(s,t=10){const e=[],n=[],o=[];for(const[i,[a,d,l,p=0,h=1]]of s.entries())for(let m=0;m<t;m++){const f=te*m/t;e.push(d*q(f)+p,a,l*V(f)),n.push(h,h,h);const u=i*t+m,c=i*t+(m+1)%t;i&&o.push(u-t,u,c,c,c-t,u-t)}const r=new qe;return r.setAttribute("position",new be(e,3)),r.setAttribute("color",new be(n,3)),r.setIndex(o),r.computeVertexNormals(),r}function bn(s,t){const e=re(18824),n=[],o=S=>S[Math.floor(e()*S.length)],r=xn(s,t);for(const S of r){const _=Math.max(1,Math.floor(S.length/(38+e()*34)));if(!(S.length<23&&e()<.36))for(let C=0;C<_;C++){const D=.91+.178*e(),k=e()<(s.data.id==="seoul"?.413:.249),B=(k?1.967:1.262)*D*(.955+.136*e()),L=B*(k?1.409:.875)*(.898+e()*.21);n.push({...S,tall:D,jog:k,stride:B,speed:L,origin:e()*488,coating:o(pn),pants:o(hn),skin:o(un),hair:o(mn),shoe:o(gn),pack:!k&&e()<.42,hat:e()<(k?.43:.16),wide:.916+e()*.233,from:C*S.length/_+1,span:S.length/_-2})}}const i=s.root,a=[],d=new ie({roughness:.842,vertexColors:!0});d.onBeforeCompile=S=>{S.fragmentShader=S.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
 gl_FragColor.a=2.;`)};const l=26,p=new X,h=new le,m=new Ce,f=new Ce,u=new fo,c=new le;function w(S,_=1){const C=new Ne(S,d,l*_);return C.count=0,C.frustumCulled=!1,C.castShadow=C.receiveShadow=!0,C.instanceMatrix.setUsage(Be),C.setColorAt(0,p),a.push(C),i.add(C),(D,k,B,L,A=1,E=1,P=1,T=0)=>{typeof T=="number"?m.makeRotationZ(T):m.makeRotationFromQuaternion(T),m.scale(h.set(A,E,P)).setPosition(k,B,L).premultiply(f),C.setMatrixAt(C.count,m),C.setColorAt(C.count++,p.setHex(D))}}const x=w(Ue([[-.042,.018,.036,0,.38],[-.026,.116,.141,0,.722],[.014,.152,.17,0,.856],[.11,.137,.144,0,.775],[.221,.127,.144,0,.917],[.361,.145,.18,.016],[.442,.113,.214,0,.93],[.49,.094,.182,0,.887],[.548,.069,.073,0,.514],[.556,.012,.014]],14)),g=w(Ue([[0,.02,.042,.044,.42],[.027,.074,.074,.028,.712],[.084,.099,.087,.01,.91],[.109,.104,.093,.008],[.173,.1,.09,-.002,.921],[.211,.071,.068,-.012],[.223,.012,.013,0,.74]],14)),z=w(Ue([[-1,.05,.05,0,.61],[-.75,.661,.661,0,.71],[-.4,.918,.918],[0,1,1],[.41,.913,.915],[.76,.64,.661],[1,.062,.062]],10),22),y=w(Ue([[-.569,.19,.16,0,.673],[-.456,.83,.743,0,.874],[-.261,.928,.931,.033],[.16,1,1],[.422,.938,.871,0,.887],[.563,.32,.32,0,.687]],9),17),v=w(Ue([[-.074,.073,.047,.058,.53],[-.057,.133,.057,.045,.69],[-.012,.123,.051,.037],[.011,.071,.046,.001],[.041,.051,.031,0,.79]],12),2);function M(S,_,C,D,k,B,L,A,E=A){c.set(k-_,B-C,L-D);const P=c.length();u.setFromUnitVectors(dn,c.normalize()),y(S,(_+k)*.5,(C+B)*.5,(D+L)*.5,A,P,E,u)}function b(S,_){const{span:C,tall:D,jog:k,stride:B,skin:L,coating:A,pants:E,wide:P}=S,j=C+(k?2.62:1.41),U=lt(_*S.speed+S.origin,2*j),R=U>=j?-1:1,I=lt(U,j),F=S.from+(R>0?Math.min(C,I):Math.max(0,C-I)),N=$(C,j,I),O=$(0,.621,I)*$(C,C-.661,I),G=Ze(S.points,F),Z=Ze(S.points,F+.572).sub(Ze(S.points,F-.572)),de=Math.atan2(-Z.z,Z.x)+(R>0?0:Math.PI)+N*Math.PI;f.makeRotationY(de).scale(h.setScalar(D)).setPosition(G);const ue=I*te/B,W=.914-O*((k?.04:.021)*q(2*ue-2.11)+(k?.054:.018)),oe=k?.146:.044,J=.49*oe;x(A,0,W,0,P,1,P,-oe),z(L,J,W+.538,0,.067,.098,.064);const K=J+.043;g(L,K,W+.546,0,1,1,1,-.054),z(L,K+.104,W+.637,0,.021,.029,.019,-.17),z(S.hair,K-.032,W+.699,0,.101,.105,.1),z(S.hair,K-.081,W+.645,0,.047,.081,.09),S.hat&&(z(E,K-.01,W+.721,0,.125,.088,.11),z(E,K+.101,W+.714,0,.084,.009,.091,-.052)),S.pack&&(z(3488060,J-.202,W+.294,0,.107,.218,.154,-oe),z(E,J-.269,W+.239,0,.072,.124,.128));for(const H of[-1,1]){const ee=vn(I,B,H,k),ve=ee.ahead*O*R,ce=Ze(S.points,F+ve),ae=O*ee.toe,fe=(ce.y-G.y)/D+.074+O*ee.height,xe=O*ee.ahead/D,pe=(k?.057:.101)*H,De=Math.hypot(xe,W-fe),Ge=Math.sqrt(Math.max(7e-4,.451**2-(De*.5)**2)),Me=.5*xe+(W-fe)/De*Ge,_e=.5*(W+fe)+xe/De*Ge,tt=H*.098*P;M(E,-.017,W,tt,Me,_e,pe,.094*P,.084*P),k&&M(L,.7*Me,Y(W,_e,.7),pe,Me,_e-.03,pe,.086,.073),M(k?L:E,Me,_e,pe,xe,fe,pe,k?.058:.074,k?.053:.067),k&&M(14802649,Y(xe,Me,.32),Y(fe,_e,.32),pe,xe,fe,pe,.052),v(S.shoe,xe,fe,pe,1,1,1,ae),z(15196632,xe+.054,fe-.061,pe,.144,.018,.056,ae);const ot=(k?.612:.47)*O*q(te*(ee.phase-.022)),xt=.419+W,nt=J-.299*V(ot+.15),at=xt-.3*q(ot+.15),Le=.207*P*H,bt=Le*1.239;M(A,J,xt,Le,nt,at,bt,.067*P,.066*P);const st=(k?1.246:.435)-ot*.947,yt=nt+.266*V(st),wt=at-.266*q(st);M(k?L:A,nt,at,bt,yt,wt,Le,.054,.049),z(L,yt,wt,Le,.043,.061,.036,st),S.pack&&M(3158325,J+.074,W+.47,Le*.613,J+.108,W+.244,Le*.61,.022,.027),z(L,K-.021,W+.631,H*.09,.017,.027,.014)}}return{count:n.length,update(S,_,C){for(const A of a)A.count=0;const{x:D,z:k}=S.position,B=[64,94,132,179][_];let L=0;for(const A of n)if(!(D<A.minX-B||D>A.maxX+B||k<A.minZ-B||k>A.maxZ+B)&&(b(A,C),++L===l))break;for(const A of a)A.visible=A.count>0,A.visible&&(A.instanceMatrix.needsUpdate=!0,A.instanceColor.needsUpdate=!0)}}}const yn=`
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
`,wn=`
  float directGap=skyGap();
  reflectedLight.directDiffuse*=.116+.884*directGap;
  reflectedLight.directSpecular*=.154+.846*directGap;
  reflectedLight.indirectDiffuse*=.741+.259*directGap;
  reflectedLight.indirectSpecular*=.691+.309*directGap;
`;class Mn{constructor(t,e){const{root:n,material:o}=t;this.camera=new St(-1920,1920,1260,-1260,5,10800),this.camera.layers.set(5),this.top=new St(-768,768,768,-768,1,769),this.top.layers.set(5),this.top.up.set(0,0,-1),this.roofs=e(new Ke(4,4,{depthTexture:new Ct(4,4,_t)})),o.defines={...o.defines,REFLECT_BLOCKS:1},this.bias=new Ce,this.sun=new le,this.centre=new le(1/0,0,1/0),this.step={value:1/2048},this.target=e(new Ke(4,4,{depthTexture:new Ct(4,4,_t)})),this.override=e(new uo({side:ge,colorWrite:!1,depthWrite:!0}));const r=new Set;n.traverse(i=>{const a=i.material;if(!a||r.has(a)||a!==o&&!i.geometry.attributes.pavingAxis&&!i.geometry.attributes.verge&&!a.userData?.underWoods&&!i.isInstancedMesh||!a.isMeshStandardMaterial)return;r.add(a);const d=a.onBeforeCompile,l=a.customProgramCacheKey();a.customProgramCacheKey=()=>l+"/district",a.onBeforeCompile=(p,h)=>{d.call(a,p,h),p.uniforms.districtVP={value:this.bias},p.uniforms.districtZ={value:this.target.depthTexture},p.uniforms.districtTexel=this.step,a===o&&(p.uniforms.roofline={value:this.roofs.depthTexture},p.uniforms.blockCentre={value:this.centre}),p.vertexShader=`varying vec3 cityAt;
`+p.vertexShader.replace("#include <project_vertex>",`
          #include <project_vertex>
          vec4 districtVertex=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            districtVertex=instanceMatrix*districtVertex;
          #endif
          cityAt=(modelMatrix*districtVertex).xyz;
        `),p.fragmentShader=yn+p.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+wn)}})}draw(t){const{ren:e,scene:n,cam:o,light:r,level:i}=t,a=i>=2?3072:1536,d=r.sun.value,l=Math.round(o.position.x/192)*192,p=Math.round(o.position.z/192)*192;if(this.centre.x===l&&this.centre.z===p&&this.sun.dot(d)>.99974&&this.target.width===a)return;const h=this.centre.x!==l||this.centre.z!==p||this.target.width!==a;this.target.setSize(a,a),this.step.value=1/a,this.sun.copy(d),this.centre.set(l,0,p);const m=this.camera;m.position.copy(this.centre).addScaledVector(d,5e3),m.lookAt(this.centre),m.updateMatrixWorld();const{elements:f}=m.matrixWorldInverse,u=3840/a,c=2520/a;f[12]=Math.round(f[12]/u)*u,f[13]=Math.round(f[13]/c)*c,m.matrixWorld.copy(m.matrixWorldInverse).invert(),m.matrixAutoUpdate=!1,m.matrixWorldAutoUpdate=!1,m.matrix.copy(m.matrixWorld),this.bias.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse);const w=e.getRenderTarget(),x=n.overrideMaterial,g=e.shadowMap.autoUpdate;try{if(e.shadowMap.autoUpdate=!1,n.overrideMaterial=this.override,h){const z=i>=2?1536:768;this.roofs.setSize(z,z),this.top.position.set(l,769,p),this.top.lookAt(this.centre),e.setRenderTarget(this.roofs),e.render(n,this.top)}e.setRenderTarget(this.target),e.render(n,m)}finally{n.overrideMaterial=x,e.shadowMap.autoUpdate=g,e.setRenderTarget(w),m.matrixAutoUpdate=!0,m.matrixWorldAutoUpdate=!0}}}const kn=`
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
`,zn=`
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
`;class Sn{constructor(t,e,n){this.U=t.U,this.centre=new et(1/0,1/0),this.sun=new le,this.scene=new po,this.camera=new ho;const o=this.target=n(new Ke(1152,1152,{depthBuffer:!1})),r=[],i=[];function a(f,u,c,w,x=.67){r.push(f,u,c,w,f,u,c,w),i.push(1,x,.371*x,0,x,0)}for(const f of t.root.children){if(!f.isInstancedMesh||!f.count||!f.instanceColor||!f.material.map)continue;const u=f.material.map===e.fir;if(!u&&f.material.map!==e.canopy)continue;const c=f.instanceMatrix.array;for(let w=0;w<f.count;w++){const x=w*16,g=c[x+5];if(g<1.1)continue;const z=Math.hypot(c[x],c[x+2]);a(c[x+12],c[x+14],g,z*(u?.244:.416),.756)}}for(const[f,u,c,w,x]of t.contacts||[])a(f,u,c,w,x);const d=new qt({uniforms:{centre:{value:this.centre},lamp:{value:this.sun}},transparent:!0,depthTest:!1,depthWrite:!1,blending:mo,premultipliedAlpha:!0,vertexShader:kn,fragmentShader:zn}),l=n(new ht(2,2)),p=n(new mt);p.index=l.index,p.attributes.position=l.attributes.position,p.setAttribute("crown",new ft(new Float32Array(r),4)),p.setAttribute("shade",new ft(new Float32Array(i),3)),p.instanceCount=r.length/4;const h=new ke(p,n(d));h.frustumCulled=!1,this.scene.add(h),this.scene.background=new X(0);const m=new Set;t.root.traverse(f=>{const u=f.material;if(!(f.geometry?.attributes.verge||f.geometry?.attributes.pavingAxis||u?.userData?.underWoods)||m.has(u))return;m.add(u);const c=u.onBeforeCompile,w=u.customProgramCacheKey();u.customProgramCacheKey=()=>w+"/wood-cover",u.onBeforeCompile=(x,g)=>{c.call(u,x,g),x.uniforms.dapple={value:o.texture},x.uniforms.standOrigin={value:this.centre};const z=`varying vec2 stemCoords;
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
          `)}})}draw(t){const{x:e,z:n}=t.cam.position,o=96*Math.round(e/96),r=96*Math.round(n/96);if(this.centre.x===o&&this.centre.y===r&&this.sun.dot(this.U.sun.value)>.9992)return;this.centre.set(o,r),this.sun.copy(this.U.sun.value);const i=t.ren.getRenderTarget();try{t.ren.setRenderTarget(this.target),t.ren.render(this.scene,this.camera)}finally{t.ren.setRenderTarget(i)}}}function Yt(...s){let t=0;for(const e of s){const n=e.attributes.position;for(let o=0;o<n.count;o++)t=Math.max(t,Math.hypot(n.getX(o),n.getZ(o)))}return t+.006}function Cn(s){const t=new Map,e=i=>Math.floor(i/24),n=(i,a)=>i*65536+a,o=s.length,r=s.data;for(let i=0;i<o;i++){const a=r[i*3],d=-r[i*3+1],l=r[i*3+3]-a,p=-r[i*3+4]-d,h={x:a,z:d,u:l,v:p,inv:1/Math.max(1e-8,l*l+p*p),span:s.widthAt(i+.5)},m=e(Math.min(a,a+l)),f=e(Math.max(a,a+l)),u=e(Math.min(d,d+p)),c=e(Math.max(d,d+p));for(let w=m;w<=f;w++)for(let x=u;x<=c;x++){const g=n(w,x);t.has(g)||t.set(g,[]),t.get(g).push(h)}}return(i,a,d)=>{let l=d;const p=d+4.4;for(let h=e(i-p);h<=e(i+p);h++)for(let m=e(a-p);m<=e(a+p);m++){const f=t.get(n(h,m));if(f)for(const u of f){const c=i-u.x,w=a-u.z,x=Math.max(0,Math.min(1,(u.u*c+u.v*w)*u.inv)),g=(c-x*u.u)**2+(w-x*u.v)**2;g<(l+u.span+.35)**2&&(l=Math.min(l,Math.sqrt(g)-u.span-.35))}}return Math.max(0,l)}}function _n(s){const t=s.root.children.find(x=>x.material?.userData?.resolution)?.material;if(!t)return;const[e,n,o]=s.data.sun,r=2048,i=1024,a=5.5,d=-395,l=665,p=new Uint8Array(r*i),h=Math.hypot(e,o),m=e/h,f=o/h;for(const x of s.root.children){if(x.renderOrder!==2)continue;const{seedling:g,habit:z}=x.geometry?.attributes||{};if(!g&&(!x.isInstancedMesh||!x.instanceColor))continue;const y=x.instanceMatrix?.array,v=g?g.count:x.count;for(let M=0;M<v;M++){const b=M*16,S=g?z.getX(M):Math.hypot(y[b],y[b+2]),_=g?g.getW(M):y[b+5],C=g?g.getX(M):y[b+12],D=g?g.getZ(M):y[b+14],k=S*.303/a+.726,B=h/n*_*.448/a,L=k+B,A=r*.5+(C-d)/a-m*B-.5,E=i*.5+(D-l)/a-f*B-.5,P=Math.max(0,Math.ceil(E-L)),T=Math.min(i-1,Math.floor(E+L)),j=Math.max(0,Math.ceil(A-L)),U=Math.min(r-1,Math.floor(A+L));for(let R=P;R<=T;R++)for(let I=j;I<=U;I++){const F=((I-A)*m+(R-E)*f)/L,N=((I-A)*f-(R-E)*m)/k,O=1-F*F-N*N;if(O<=0)continue;const G=R*r+I;p[G]+=(255-p[G])*.878*O*O}}}const u=new He(p,r,i,go);u.generateMipmaps=!0,u.magFilter=Qe,u.minFilter=Je,u.needsUpdate=!0,t.addEventListener("dispose",()=>u.dispose());const c=t.onBeforeCompile,w=t.customProgramCacheKey();t.customProgramCacheKey=()=>w+"/canopy",t.onBeforeCompile=function(x,g){c.call(this,x,g),x.uniforms.forestCover={value:u},x.uniforms.coverGrid={value:new vo(d,l,1/(r*a),1/(i*a))},x.fragmentShader=`uniform sampler2D forestCover;uniform vec4 coverGrid;
`+x.fragmentShader.replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        vec2 coverUV=.5+(mapPoint.xz-coverGrid.xy)*coverGrid.zw;
        float coverAmount=texture2D(forestCover,coverUV).r*smoothstep(133.,217.,range);
        reflectedLight.directDiffuse*=1.-coverAmount*.803;
        reflectedLight.indirectDiffuse*=1.-coverAmount*vec3(.572,.525,.421);
      `)}}function An(s){const t=re(8712+s*2157),e=s===0,n=s===2,o=[.399,.157,.303][s],r=[17,23,19][s],i=l=>[.004*V(l*8+s)*l,l,.005*V(l*6-s)*l],a=[-.086,.071,.16,.31,.47,.63,.77,.87,.94,.981].map(i),d=[];for(let l=-6;l<r;l++){if(l<0&&t()<.31)continue;const p=(l+.61*t())/r,h=l<0?o*(1+l*.126):Y(o,.968,p),m=te*t(),f=l<0?1:2+Math.floor(t()*4.38),u=[.208,.206,.217][s]*Math.pow(1-Se(p),n?.448:e?.376:.486),c=(.689+.375*t())*(e&&l===3?.393:n&&l===7?.347:1);for(let w=0;w<f;w++){const x=m+te*(w+t()*.77)/f,g=l<0||l>0&&l<r*.35&&t()<.18,z=u*c*(g?.084+.274*t():.626+.501*t()),y=z*((e?.056:-.198)+(t()-.547)*.71+.31*Math.max(0,p)),v=x+.59*(t()-.5),M=i(h+t()*.019-.01),b=[M[0]+q(x)*z*.51,M[1]+.283*y-z*.055,M[2]+V(x)*z*.51],S=[b[0]+q(v)*z*.49,M[1]+y,b[2]+V(v)*z*.49];d.push({p:M,q:b,tip:S,r:z,az:v,dead:g,shade:.601+.439*t()})}}for(let l=0;l<5;l++){const p=l/5,h=2.4*l+s,m=i(.903+.058*p),f=i(.936+.042*p),u=.042-.023*p,c=[f[0]+u*.521*q(h),.974+.043*p,f[2]+u*.521*V(h)];d.push({p:m,q:f,tip:c,r:u,az:h,dead:!1,shade:.892})}return{bole:a,arms:d}}function Bn(s){const e=new Uint8Array(4194304),n=re(18099),o=()=>n()+n()+n()-1.5;let r,i;function a(m,f,u,c,w,x){const g=Math.max(2,Math.floor(m-u)),z=Math.min(253,Math.ceil(m+u)),y=Math.max(2,Math.floor(f-u)),v=Math.min(509,Math.ceil(f+u));for(let M=y;M<=v;M++)for(let b=g;b<=z;b++){const S=m-b,_=f-M;if(S*S+_*_>u*u)continue;const C=4*((i+M)*1024+r+b);e[C]=Se(c)*255,e[C+1]=w,e[C+2]=Se(x)*255,e[C+3]=255}}function d(m,f,u,c,w,x,g,z,y){const v=Math.max(1,Math.ceil(Math.hypot(u-m,c-f)));for(let M=0;M<=v;M++){const b=M/v;a(Y(m,u,b),Y(f,c,b),Y(w,x,b),g,z,y)}}function l(m,f){const u=g=>[128+(g[0]*q(f)-g[2]*V(f))*488,36+g[1]*461,g[0]*V(f)+g[2]*q(f)];function c(g,z,y,v,M){const[b,S]=u(g),[_,C]=u(z);d(b,S,_,C,y,v,M,255,.5)}const w=[...m.arms].sort((g,z)=>u(g.tip)[2]-u(z.tip)[2]);let x=!1;for(const{p:g,q:z,tip:y,r:v,dead:M,shade:b}of w){const[S,_,C]=u(y);if(!x&&C>=0){for(let A=1;A<m.bole.length;A++){const E=m.bole[A-1],P=m.bole[A];c(E,P,5.15-4.31*E[1],5.15-4.31*P[1],.507+.16*P[1])}x=!0}if(c(g,z,.79+5*v,.78,.421),c(z,y,.77,.57,.537),M)continue;const[D,k]=u(g),B=Math.pow(v,.762)*43,L=b*(.596+.235*g[1]+.941*C);for(let A=0;A<9;A++){const E=.281+.796*n(),P=Y(D,S,E)+B*o()*.971,T=Y(k,_,E)+B*o()*.973,j=.5+(P-128)*.006,U=L*(.514+.446*n());for(let R=0;R<31;R++){const I=o(),F=P+B*o()*.896,N=T+B*I*.707,O=n(),G=(S-D)*.071+B*o()*.693,Z=B*(-.21+.926*O);d(F,N,F+G,N+Z,1.015,.509,U+.204*I+o()*.18,0,j+.242*o())}}}}function p(m){let f=128,u=5;for(let c=0;c<28;c++){const w=(c+.21)/28,x=13+449*w,g=128+8*V(6*w+m);d(f,u,g,x,4.6-3.6*w,4.4-3.6*w,.52,239,.5),f=g,u=x;const z=c%2?1:-1,y=(.233+.799*n())*(.55+.45*Math.sin(3.79*w+.17))*(1-.52*w),v=g+z*(88+11*n())*y,M=x+81*y;if(d(g,x,v,M,2.79-1.5*w,1.03,.45,219,.56),w<.064)continue;const b=(.492+.188*n())*(.814+.304*w);for(let S=0;S<7;S++){const _=.04+n()*.95,C=Y(g,v,_),D=Y(x,M,_),k=z*(n()-.25)*2.34,B=10+n()*(24-9*w),L=C+B*V(k),A=D+B*q(k),E=b+.218*o(),P=.5+.38*V(k);d(C,D,L,A,1.76,.96,E*.74,74,P);for(let T=0;T<39;T++){const j=k+o()*2.19,U=5+11*n(),R=.196+.79*n(),I=Y(C,L,R)+o()*4,F=Y(D,A,R)+o()*4;d(I,F,I+U*V(j),F+U*q(j),1.13,.596,E+o()*.203+.127*R,0,P)}}}}for(let m=0;m<8;m++)r=m%4*256,i=m<4?0:512,m<6?l(s[m>>1],m%2?.153:1.562):p(m%2);const h=new He(e,1024,1024);return h.generateMipmaps=!0,h.anisotropy=2,h.magFilter=Qe,h.minFilter=Je,h.needsUpdate=!0,h}function Dn(s,t){const e=new ye,n=new ye,o=re(72164+t*1297),r=new X,i=s.bole,a=8;for(let f=0;f<i.length;f++){const[u,c,w]=i[f],x=(.0125-.0113*c)*(f===0?1.83:f===1?1.19:1);for(let g=0;g<a;g++){const z=te*g/a,y=x*(.916+.177*o());r.setRGB(.206,.131,.086).multiplyScalar(.471+.312*o()+.19*c);const v=e.add(u+q(z)*y,c,w+V(z)*y,0,0,r);if(f){const M=g?v-1:v+a-1;e.quad(M-a,M,v-a,v)}}}function d(f,u,c,w,x){const g=q(w),z=V(w);r.setRGB(.135,.088,.062).multiplyScalar(x);for(let y=0;y<3;y++){const v=te*y/3,M=V(v)*c,b=e.add(f.x+M*g,f.y+c*q(v),f.z+M*z,0,0,r);e.add(u.x+M*g*.36,u.y+c*.36*q(v),u.z+M*z*.36,0,0,r);const S=y?b-2:b+4;e.quad(S,S+1,b,b+1)}}function l(f,u,c,w,x,g){const z=q(x)*c*q(w),y=V(x)*c*q(w),v=V(w)*c,M=o()>.5?.501:.751;r.setScalar(g*.509);const b=n.add(f.x-z,f.y-v,f.z-y,M,.502,r);n.add(f.x+z,f.y+v,f.z+y,M+.248,.502,r),r.setScalar(g*1.154),n.add(u.x-z,u.y-v,u.z-y,M,.998,r),n.add(u.x+z,u.y+v,u.z+y,M+.248,.998,r),n.quad(b,b+1,b+2,b+3)}for(const f of s.arms){const{r:u,dead:c,shade:w,az:x}=f,g=Q(...f.p),z=Q(...f.q),y=Q(...f.tip),v=x+Math.PI*.5;if(c){d(g,z,.00273,v,.79),d(z,y,.00147,v,.94),o()<.69&&d(z,z.clone().add(Q(.47*u*q(x+1),.29*u,.47*u*V(x+1))),.00126,x,.82);continue}u>.127&&d(g,z,.0017+.0072*u,v,w*.818);const M=.312*u+.0097,b=(o()-.5)*1.16;l(g,y,M,b,v,w),l(g,y,M*.835,b+1.52,v,w);const S=u>.129?3:2;for(let _=0;_<S;_++){const C=x+(_%2?1:-1)*(.474+.878*o()),D=u*(.381+.312*o()),k=z.clone().lerp(y,o()*.632-.209),B=k.clone().add(Q(D*q(C),D*(-.187+.781*o()),D*V(C)));l(k,B,M*(.512+.374*o()),.4+o()*2,C+1.57,w*(.782+.437*o()))}}const p=n.build(!1),{position:h,normal:m}=p.attributes;for(let f=0;f<h.count;f++){const u=h.getY(f),c=Q(h.getX(f),.015+.053*u,h.getZ(f)),w=m.getY(f)<0?-.042:.042;c.addScaledVector(Q().fromBufferAttribute(m,f),w).normalize(),m.setXYZ(f,c.x,c.y,c.z)}return{wood:e.build(!1),leaf:p}}function ct(s,t,e,n,o=!1){const r=o||!!n,i=n||s,a=new ie({map:i,roughness:1,side:ge,alphaTest:r?.486:.454,vertexColors:!0});return a.customProgramCacheKey=()=>o?"sierra-slope":r?"sierra-edge":"sierra-shoots",a.onBeforeCompile=d=>{d.uniforms.standLimit=e,r&&(d.uniforms.crowns={value:s}),d.uniforms.sunRay=t.sun,d.uniforms.breeze=t.now;const l=`varying float tip,transition;
`,p=o?`attribute vec4 seedling;attribute vec3 habit;
`:"";d.vertexShader=p+l+`uniform float standLimit,breeze;
`+d.vertexShader.replace("#include <begin_vertex>",`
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
      `),d.fragmentShader=l+`uniform sampler2D crowns;uniform vec3 sunRay;
`+d.fragmentShader.replace("#include <map_fragment>",`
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
      `)},a}function Rt(s){const t=new ye,e=new X(1,1,1),n=s%2*.5,o=s<2?0:.5;for(let r=0;r<2;r++)for(let i=0;i<2;i++)t.add((i-.5)*.52459,(r*512-36)/461,0,n+.25*i,o+.5*r,e);return t.quad(0,1,2,3),t.build(!1)}function Ln(s,t){const e=new ie({vertexColors:!0,side:ge,roughness:1});return e.onBeforeCompile=n=>{n.uniforms.plates={value:s.bark},n.uniforms.standLimit=t,n.vertexShader=`uniform float standLimit;varying vec3 rings;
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
      `)},e}function Pn(s){const t=new Map,e=o=>Math.floor(o/48),n=(o,r)=>o*4096+r;for(const o of s)for(const r of o.points){const[i,a,,d]=r,l=d+5;for(let p=e(i-l);p<=e(i+l);p++)for(let h=e(-a-l);h<=e(-a+l);h++){const m=n(p,h);t.has(m)||t.set(m,[]),t.get(m).push(r)}}return(o,r)=>!!t.get(n(e(o),e(r)))?.some(([a,d,,l])=>(a-o)**2+(d+r)**2<(l+4.81)**2)}function En(s,t,e,n,o){const{root:r,U:i}=s,a=[0,1,2].map(An),d=Bn(a),l={value:73},p=ct(d,i,l,n.fir),h=ct(d,i,l,!1),m=Ln(n,l);p.addEventListener("dispose",()=>d.dispose());const f=a.map((k,B)=>{const L=Dn(k,B),A=Rt(B);return{...L,panel:A,stand:[],radius:Yt(A,L.wood,L.leaf)+.025}}),u=new Map,c=Pn(s.data.rivers),w=new Set;let x=[];const g=(k,B)=>Math.floor(k/112)*4096+Math.floor(B/112),z=s.route.data;for(let k=0;k<z.length;k+=27)for(let B=-2;B<=2;B++)for(let L=-2;L<=2;L++){const A=g(z[k]+112*B,-z[k+1]+112*L);w.add(A),Math.max(Math.abs(B),Math.abs(L))<2&&!u.has(A)&&u.set(A,[])}const y=new Set,v=(k,B)=>Math.floor(k*1.23)*32768+Math.floor(B*1.23);for(let k=0;k<o.length;k+=4)y.add(v(.5*o[k],-.5*o[k+1]));function M(k,B){const L=v(k,B);for(let A=-1;A<=1;A++)for(let E=-1;E<=1;E++)if(y.has(L+A*32768+E))return!0;return y.add(L),!1}const b=(k,B,L,A,E,P,T,j,U)=>{const R=f[j],I=Math.min(E,U/R.radius);if(I<.32)return;const F=Math.min(A,I*4.52),N=V(k*1.117+B*1.79)*.021*I,O=g(k,B);if(L-=.024*F,!w.has(O)){x.push(k,L,B,F,I,N,j,T.r,T.g,T.b);return}P.scale(Q(I,F,I)).setPosition(k,L,B),P.elements[4]=N,P.elements[6]=.48*N;const G={x:k,z:B,kind:R,mat:P,color:T};R.stand.push(G),u.get(O)?.push(G)};function S(k,B,L,A,E,P,T,j,U){const R=me(U+7817),I=R<.383?0:R<.74?1:2,F=E*(1.121+.191*me(U+721)),N=A*(.963+.167*me(U+7101)),O=$(.911,.992,me(U+991));T.r*=1+O*.441,T.g*=1-O*.192,T.b*=1-O*.087,c(k,B)||b(k,B,L,N,F,P,T,I,e(k,B,F*f[I].radius));const G=re(U*491+878776),Z=t.sample(k+3,B)-t.sample(k-3,B),de=t.sample(k,B+3)-t.sample(k,B-3),ue=Math.hypot(Z,de)/6,W=$(.12,.53,ue),oe=$(1260,1420,L),J=$(.296,.791,j),K=Math.floor(G()+(.298+J*.777+W*4.69+oe*11.2)*(.447+1.15*G()));for(let H=0;H<K;H++){const ee=G()*te,ve=3.1+G()*(10.1+W*9+oe*21),ce=k+ve*q(ee),ae=B+ve*V(ee);if(e(ce,ae,18)<18||c(ce,ae))continue;const fe=t.sample(ce,ae);if(Math.abs(fe-L)>ve*.884)continue;const xe=t.sample(ce+3,ae)-t.sample(ce-3,ae),pe=t.sample(ce,ae+3)-t.sample(ce,ae-3);if(xe*xe+pe*pe>30||M(ce,ae))continue;const De=(4.37+G()**1.26*(10.4+A*.361))*(1+.17*oe),Ge=.452+G()*.442,Me=G(),_e=new X(.884+Me*.23,.935+Me*.114,1.05-Me*.29).multiplyScalar(Ge),tt=G()<.53?1:G()<.61?2:0;b(ce,ae,fe,De,De*(.624+.531*G()),new Ce().makeRotationY(ee),_e,tt,18)}}function _(k,B,L,A){const E=new Ne(k,B,L);return E.castShadow=E.receiveShadow=A,E.frustumCulled=!1,E.renderOrder=A?0:2,E.name=A?"Sierra branches":"Sierra stand",r.add(E),E}function C(){y.clear();for(const A of f){const E=_(A.panel,p,A.stand.length,!1);A.stand.forEach((P,T)=>{E.setMatrixAt(T,P.mat),E.setColorAt(T,P.color)}),A.stand=null,A.lod=[_(A.leaf,h,164,!0),_(A.wood,m,164,!0)];for(const P of A.lod)P.setColorAt(0,new X),P.count=0,P.instanceMatrix.setUsage(Be),P.instanceColor.setUsage(Be)}const k=new xo(new Float32Array(x),10),B=new mt().copy(Rt(0));B.setAttribute("seedling",new rt(k,4,0)),B.setAttribute("habit",new rt(k,3,4)),B.setAttribute("color",new rt(k,3,7)),B.instanceCount=k.count;const L=new ke(B,ct(d,i,l,null,!0));L.name="Sierra slopes",L.frustumCulled=!1,L.renderOrder=2,r.add(L),_n(s),x=null,w.clear()}function D(k,B,L){const A=[];l.value=L-13;for(let E=-1;E<=1;E++)for(let P=-1;P<=1;P++){const T=u.get(g(k+112*E,B+112*P));if(T)for(const j of T)j.dist=(j.x-k)**2+(j.z-B)**2,j.dist<L*L&&A.push(j)}A.sort((E,P)=>E.dist-P.dist);for(const E of f)E.count=0;for(const E of A){if(E.kind.count>=164)continue;const P=E.kind.count++;for(const T of E.kind.lod)T.setMatrixAt(P,E.mat),T.setColorAt(P,E.color)}for(const E of f)for(const P of E.lod)P.count=E.count,P.instanceMatrix.needsUpdate=P.instanceColor.needsUpdate=!0}return{seed:S,finish:C,update:D}}function It(s,t,e,n,o,r,i,a,d,l=1){const p=t%4*.25,h=.75-Math.floor(t/4)*.25,m=.5*r*q(a),f=-.5*r*V(a),u=new X(l,.928*l,1.08*l),c=u.clone().multiplyScalar(.53),w=s.add(e-m,n,o-f,p+.003,h+.003,c);s.add(e+m,n,o+f,p+.247,h+.003,c),e+=V(d)*V(a)*i,o+=V(d)*q(a)*i,n+=q(d)*i,s.add(e-m,n,o-f,p+.003,h+.247,u),s.add(e+m,n,o+f,p+.247,h+.247,u),s.quad(w,w+1,w+2,w+3)}function Ae(s,t,e,n,o){const r=e.clone().sub(t).normalize(),i=Q(1,0,0).cross(r).normalize(),a=r.clone().cross(i),d=new X(.274,.184,.132),l=5;for(let p=0;p<=l;p++){const h=i.clone().multiplyScalar(q(p*te/l)).addScaledVector(a,V(p*te/l)),m=t.clone().addScaledVector(h,n),f=e.clone().addScaledVector(h,o),u=s.add(m.x,m.y,m.z,p/l,.01,d);s.add(f.x,f.y,f.z,p/l,.82,d),p&&s.quad(u-2,u,u-1,u+1)}}function Tn(s){const t=new ye,e=new ye,n=new ye,o=re(20833+s*243),r=s===2?.483:.87+s*.172;for(let h=0;h<3;h++)It(t,s+12,0,0,0,r,1,h*Math.PI/3,0,.89);const i=Q(.012,.282,-.021),a=Q(.029,.631,.017);Ae(n,Q(0,-.104,0),i,.021,.017),Ae(n,i,a,.017,.009);for(let h=0;h<13;h++){const m=h/13,f=h*2.39996+o()*.63,u=i.clone().lerp(a,m),c=r*(.23+.11*o())*Math.sqrt(1-m*.88),w=Q(q(f)*c,.458+.388*m+.043*o(),V(f)*c),x=u.clone().lerp(w,.666);x.y-=.053*o(),Ae(n,u,x,.0088,.0054),Ae(n,x,w,.0054,.0026);for(let g=0;g<7;g++){const z=f+(o()-.5)*3,y=r*(.053+o()*.129),v=w.clone().add(Q(y*q(z),.026+.077*o(),y*V(z)));g<4&&Ae(n,x,v,.0039,96e-5);for(let M=0;M<3;M++){const b=o()*te,S=.53+.57*o();It(e,8+Math.floor(o()*4),v.x,v.y-.054,v.z,(.09+.12*o())*r,.092+.164*o(),b,1.61*(o()-.42),S)}}}const d=e.build(!1),l=d.attributes.position,p=d.attributes.normal;for(let h=0;h<l.count;h++){const m=Q(l.getX(h),.22+l.getY(h)-.59,l.getZ(h));m.x+=p.getX(h)*.114,m.y+=p.getY(h)*.139,m.z+=p.getZ(h)*.109,m.normalize(),p.setXYZ(h,m.x,m.y,m.z)}return[t.build(!0),d,n.build(!1)]}function jn(){const s=new ye;let t=Q(0,-.091,0);for(let n=1;n<=6;n++){const o=Q(.012*V(n),.15*n,.006*n);if(Ae(s,t,o,.0138-.0017*n,.0123-.0017*n),t=o,!(n<2))for(let r=0;r<5;r++){const i=n*5.91+r*te/5,a=.169-.0184*n;Ae(s,o,o.clone().add(Q(a*q(i),.016,a*V(i))),.0037,9e-4)}}const e=n=>{const o=n.attributes.position;for(let r=0;r<o.count;r++){const i=o.getY(r);o.setXYZ(r,o.getX(r)*.773,.14+.86*i,o.getZ(r)*.773)}return n};return[e(kt()),e(kt(!0,!0)),s.build()]}function Rn(s,t){const e=Ht(s.fir,{value:0}),n=e.onBeforeCompile;return e.customProgramCacheKey=()=>"sierra-pine",e.onBeforeCompile=o=>{n(o),o.uniforms.sunPine=t.sun,o.vertexShader=`varying float apex;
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
      `)},e}function In(s,t){const e=new ie({map:s.canopy,side:ge,vertexColors:!0,roughness:.991,alphaTest:.31});return e.onBeforeCompile=n=>{n.uniforms.breeze=t.now,n.vertexShader=`uniform float breeze;varying vec3 volume;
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
      `)},e}function Un(s,t,e,n){const{data:o,root:r,U:i}=s,a=re(187681),d=new Map,l=o.park?o.id==="zion"?.16:.832:0,p=In(t,i),h=new ie({vertexColors:!0,roughness:1,side:ge});h.onBeforeCompile=y=>{y.uniforms.furrows={value:t.bark},y.vertexShader=`varying vec3 trunkPos;
`+y.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      trunkPos=(instanceMatrix*vec4(position,1.)).xyz;
    `),y.fragmentShader=`varying vec3 trunkPos; uniform sampler2D furrows;
`+y.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 uv=vec2(trunkPos.x*.84+trunkPos.z*.54,trunkPos.y)*vec2(.72,.39);
        float a=texture2D(furrows,uv).r;
        float b=texture2D(furrows,uv*vec2(3.96,.987)+a*.033).g;
        diffuseColor.rgb*=min(1.59,.423+2.59*a+2.86*b);
      `).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
 reflectedLight.directSpecular*=.273;`)};const m=Cn(s.route),f=o.id==="yosemite"?En(s,n,m,t,e):null,u=f?null:Rn(t,i),c=Array.from({length:l&&!f?4:3},(y,v)=>{const[M,b,S]=v===3?jn():Tn(v);return{geo:M,detail:b,wood:S,m:v===3?u:p,stand:[]}});for(const y of c)y.radius=Yt(y.geo,y.detail,y.wood);const w=o.park?4:3,x=(y,v)=>Math.floor(y/100)*1e3+Math.floor(v/100);for(let y=0;y<e.length;y+=w){const v=o.park?e[y]*.5:e[y],M=o.park?-e[y+1]*.5:-e[y+1],b=o.park?n?.sample(v,M)??e[y+2]*.1:e[y+2],S=o.park?e[y+3]*.001:0,_=a()<(o.id==="zion"?l*(1.36-S):l),C=_?3:Math.floor(a()*2.58),D=_?(o.id==="zion"?5.3:13)*(.71+1.84*a()):(o.id==="zion"?2.58+10.91*S*S:o.id==="yosemite"?9.7:7.44)*(.649+.992*a()),k=D*(_?.619+a()*.372:.728+a()*.471),B=new Ce().makeRotationY(a()*te),L=(.56+a()*.49)*(o.park?.74+S*.641:1),A=o.id==="zion"?new X(1.328,1.018,.786):o.id==="nyc"?new X(1.13,.948,.91):new X(.982,.952,1);if(_){const R=me(y+61015);A.setRGB(.784+R*.713,.913+R*.293,1-R*.298)}if(o.id==="nyc"&&a()<.17&&A.setRGB(1.61,.913,.69),A.multiplyScalar(L),_&&f){f.seed(v,M,b,D,k,B,A,S,y);continue}const E=c[C].radius,P=m(v,M,k*E)/E;if(P<.23)continue;const T=Math.min(D,P*(_?4.6:2.74));B.scale(Q(P,T,P)).setPosition(v,b-(o.park?.05*T:.233),M);const j=x(v,M),U={x:v,z:M,index:C,mat:B,color:A};d.has(j)||d.set(j,[]),d.get(j).push(U),c[C].stand.push(U)}function g(y,v,M,b,S){const _=new Ne(y,v,M);return _.castShadow=b,_.receiveShadow=b,_.frustumCulled=!1,S&&_.layers.enable(4),r.add(_),_}for(const y of c){const{geo:v,m:M,stand:b}=y,S=g(v,M,b.length,!1,!o.park);if(S.renderOrder=2,y.m===u){const C=new ye;for(let k=0;k<2;k++){const B=k?.012:0,L=k?0:.012,A=new X(.083,.057,.033),E=new X(.109,.087,.059),P=C.add(-B,-.074,-L,0,0,A);C.add(B,-.074,L,1,0,A),C.add(-B*.716,.519,-L*.716,0,1,E),C.add(B*.716,.519,L*.716,1,1,E),C.quad(P,P+1,P+2,P+3)}const D=g(C.build(!1),h,b.length,!1,!1);for(let k=0;k<b.length;k++)D.setMatrixAt(k,b[k].mat)}for(let C=0;C<b.length;C++)S.setMatrixAt(C,b[C].mat),S.setColorAt(C,b[C].color);const _=y.limit=y.m===u?384:228;y.lod=[g(y.detail,M,_,!0,!1)],y.wood&&y.lod.push(g(y.wood,h,_,!0,!1));for(const C of y.lod)C.setColorAt(0,new X(1,1,1)),C.count=0,C.instanceMatrix.setUsage(Be)}f?.finish();let z="";return(y,v)=>{const{x:M,z:b}=y.position,S=Math.floor(M/9)+":"+Math.floor(b/9)+":"+v;if(z===S)return;z=S;const _=[40,52,76,93][v];f?.update(M,b,_);const C=[];for(let D=-1;D<=1;D++)for(let k=-1;k<=1;k++){const B=d.get(x(M+100*D,b+100*k));if(B)for(const L of B)L.dist=(M-L.x)**2+(b-L.z)**2,L.dist<_*_&&C.push(L)}C.sort((D,k)=>D.dist-k.dist);for(const D of c)D.count=0;for(const D of C){const k=c[D.index];if(k.count>=k.limit)continue;const B=k.count++;for(const L of k.lod)L.setMatrixAt(B,D.mat),L.setColorAt(B,D.color)}for(const D of c)for(const k of D.lod)k.count=D.count,k.instanceMatrix.needsUpdate=!0,k.instanceColor.needsUpdate=!0}}const Fn={nyc:()=>we(()=>import("./nyc-DW_Z2dUb.js"),__vite__mapDeps([0,1,2,3,4]),import.meta.url),seoul:()=>we(()=>import("./seoul-B6T84udZ.js"),[],import.meta.url),tokyo:()=>we(()=>import("./tokyo-CdxqDhTy.js"),[],import.meta.url)},Vn={nyc:()=>we(()=>import("./ferry-C_AQ5sPB.js"),__vite__mapDeps([5,3,1,2,4]),import.meta.url),seoul:()=>we(()=>import("./fountain-C0Qzh9em.js"),__vite__mapDeps([6,1]),import.meta.url),tokyo:()=>we(()=>import("./sakura-C9VZXLmx.js"),__vite__mapDeps([7,1]),import.meta.url)},qn={nyc:()=>we(()=>import("./brooklyn-y0VzZOvw.js"),__vite__mapDeps([8,2,1,3,4]),import.meta.url),seoul:()=>we(()=>import("./hangang-DFx1F_We.js"),__vite__mapDeps([9,2,1,3,4]),import.meta.url),tokyo:()=>we(()=>import("./asakusa-tUXyI4MF.js"),__vite__mapDeps([10,2,1,3,4]),import.meta.url)},pt=s=>eo("atlas/"+s),Nn=async s=>JSON.parse(new TextDecoder().decode(await pt(s+".json")));function Gn(s,t,e,n,o){const r=t.light,i=t.sun,a=t.sky,d=t.cam,{r:l}=e,{data:p}=s,h=p.id==="seoul",m=p.id==="tokyo",f=e.skyMode||0;to(r,i,a,t.scene,d,{...l,liftFade:o?0:e.lift},t.clock,0);const u=f?+(f===1):h?.87:m?oo(e.s,e.route.length):p.park?.037:.625,c=f===2?1:0,w=n<=0||t.optics.cut||s.sunset==null;s.sunset=w?u:zt(s.sunset,u,1.84,n),s.mist=w?c:zt(s.mist,c,2.3,n);const x=s.sunset,g=s.mist;s.U.dusk.value=x,r.evening.value=x,r.gold.value=x,r.marine.value=g,r.alps.value=p.park?.782:.041,r.fieldY.value=d.position.y+(p.park?267:134),r.fieldSize.value=p.park?2.7:1.62,p.park||(r.inland.value=h?.98:m?.61:.73,r.hazeVisibility.value=(h?.68:m?.782:.86)*(1-.57*g),r.fieldY.value=d.position.y+(h?365:m?194:267),r.fieldSize.value=h?2.34:m?1.84:2.1,r.drift.value.set(t.clock*3.82,-t.clock*1.61));const z=r.sun.value;p.park?z.fromArray(p.sun):h?z.set(-.976,.744,.237):m?z.set(.904,.884,-.455):z.set(-.89,.736,-.414),z.y=Y(z.y,.082,Math.pow(x,.725)),z.normalize();const y=i.target.position.set(l.x+l.dx*14,l.y+l.dy*9,l.z-14*l.dn);i.position.copy(y).addScaledVector(z,131),r.lightTint.value.setRGB(1.127+.221*x,1.006-.328*x,.892-.594*x),i.color.copy(r.lightTint.value),i.intensity=(3.892-.837*x-1.08*x**4)*(1-.814*g),a.color.setRGB(.498+.099*g,.73-.22*x+.13*g,1.08-.181*x),a.groundColor.setRGB(.367+.078*x,.302,.258+.068*x),a.intensity=1.072-.21*x+.251*g;const v=t.scene.fog;v.color.setRGB(.58+.038*x,.756-.293*x,.978-.621*x),g&&v.color.lerp(new X(.46,.559,.669),g),v.density=(p.park?131e-6:h?167e-6:m?302e-6:254e-6)+437e-6*g}class Xt{constructor(t,e){this.root=new Vt,this.data=e,this.route=new Jt(e),this.U={sun:t.light.sun,now:t.light.now,lightTint:t.light.lightTint,dusk:{value:0}},this.own=new Set}async build(t){const{data:e,root:n,route:o,U:r}=this,i=h=>(this.own.add(h),h),a=this.kit=new gt(n,e,o,r);let d,l;if(e.park){const m=await(await we(()=>import("./parks-ej1s4vPY.js"),__vite__mapDeps([11,2,1,3,4]),import.meta.url)).landscape(a,t.art,i);d=m.trees,this.terrain=m}else{const[h,m,f,u,c]=await Promise.all([pt(e.id+"-bank.bin"),Fn[e.id](),e.id==="seoul"?pt("seoul-ridges.bin"):null,Vn[e.id](),qn[e.id]()]);l=c.riverside,m.buildCity(a),d=No(a,t.art,h),m.eastRiver&&(d=m.eastRiver(a,d)),Fo(a),a.flush();for(const w of n.children)w.material===a.material&&w.layers.enable(5);f&&Go(n,f),this.river=new jo(n,t.art,r,e.id,t.scene),this.motion=e.id==="tokyo"?u.sakura(n,o,e,t.art,r):e.id==="seoul"?u.fountain(n,o,r):u.ferry(n,o,e,r)}this.wood=Un(a,t.art,d,this.terrain?.heights),Po(a,t.art,i);const p=l?l(a):on(a,this.terrain.heights);l&&(this.people=bn(a,p),this.meadow=fn(a,t.art,p)),e.park&&(this.blades=sn(a,this.terrain.heights,p)),this.detail=Qo(a,t.art,this.terrain?.heights,p),a.flush(),e.park?o.riverMotion=e.rivers:o.railMotion=a.actors.map(({animate:h})=>h),this.terrain?.finish(),this.contact=new Sn(a,t.art,i),e.park||(this.cascades=new Mn(a,i));for(const h of a.textures.values())i(h.map);if(n.visible=!1,t.scene.add(n),this.river)for(const h of[t.optics.sky,t.sun,t.sky])h.layers.enable(4)}update(t,e,n,o){const{cam:r,level:i,clock:a}=t;if(o||t.pov===2){const d=e.guide,l=!o&&e.formation?.line&&t.friend.root.visible&&d.s<e.s?{route:e.route,r:e.route.sample(d.s),lane:d.lane}:e;Ao(r,l,a,o,t.reduced),t.compose(o,e)}Gn(this,t,e,n,o),this.contact.draw(t),this.cascades?.draw(t),this.river&&(this.river.level=i),this.kit.step(a),this.wood(r,i),this.detail.update(r,i),this.blades?.(i,e.r.p),this.people?.update(r,i,a),this.meadow?.(r,i,a,e.r.p),this.motion?.(a,i,e.r.p,r),this.terrain?.update(a,i,e.r.p,r)}dispose(){this.route.railMotion=null,this.route.riverMotion=null,this.root.removeFromParent();const t=new Set;this.root.traverse(e=>{if(e.isInstancedMesh&&t.add(e),e.geometry&&t.add(e.geometry),e.material)for(const n of[].concat(e.material))t.add(n)});for(const e of[...t,...this.own])e.dispose();this.river?.dispose()}}async function On(s,t){if(!Qt(t))throw Error("Unknown course");const e=await Nn(t);if(e.id!==t)throw Error("Incorrect course database");const n=new Xt(s,e);try{return await n.build(s),n}catch(o){throw n.dispose(),o}}const Zn=Object.freeze(Object.defineProperty({__proto__:null,AtlasWorld:Xt,loadCourse:On},Symbol.toStringTag,{value:"Module"}));export{gt as K,vt as s,Zn as w};
