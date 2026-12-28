import * as T from 'three'
import {masonry,rooms} from './masonry.js'

const facade=`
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
`
const finish=`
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
`

export function cityMaterial(U){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.65})
  mat.shadowSide=T.DoubleSide
  let finishMap,windowMap
  mat.addEventListener('dispose',()=>{finishMap?.dispose();windowMap?.dispose()})
  mat.onBeforeCompile=shader=>{
    if(mat.defines?.REFLECT_BLOCKS){
      finishMap??=masonry();windowMap??=rooms()
      shader.uniforms.roomPower={value:windowMap}
      shader.uniforms.builtSurface={value:finishMap}
    }
    shader.uniforms.dusk=U.dusk
    shader.uniforms.bearingSun=U.sun
    shader.vertexShader=`attribute vec4 panel;varying vec4 pane;varying vec3 pointEN;varying vec3 wallN;\n`+shader.vertexShader
      .replace('#include <color_vertex>',`
        #include <color_vertex>
        vColor.rgb=pow(vColor.rgb,vec3(2.19));
        pane=panel;
        pointEN=(modelMatrix*vec4(position,1.)).xyz;
        wallN=mat3(modelMatrix)*normal;
      `)
    shader.fragmentShader=facade+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+finish)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(finishRough,.218,glazing);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=kind>.5&&kind<1.5?.401:glazing*.286;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+mat3(viewMatrix)*surfaceSlope);')
      .replace('#include <opaque_fragment>','if(kind>4.5)outgoingLight*=1.-glazing*.62;outgoingLight+=flare;\n#include <opaque_fragment>\nif(pane.w<0.)gl_FragColor.a=2.;')
  }
  return mat
}
