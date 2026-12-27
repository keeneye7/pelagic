import {upperSky} from './skylight.js'
import {siteMaterial} from './coastV1Finish.js'

const district=`
  flat varying vec3 house;
  varying vec3 roomRay;
`
const placement=`
  vec3 address=instanceMatrix[3].xyz;
  house=fract((address.x*.413+address.y*.347+address.z*.369)*vec3(.7943,1.781,.3595));
  // Project through each opening in metres, preserving the aspect of a
  // stretched building. This is invariant under the world's origin shifts.
  vec3 eye=cameraPosition-(modelMatrix*instanceMatrix[3]).xyz;
  mat3 f=mat3(instanceMatrix);
  vec3 roomEye=vec3(dot(eye,f[0])/dot(f[0],f[0]),
    dot(eye,f[1])/dot(f[1],f[1]),dot(eye,f[2])/dot(f[2],f[2]));
  vec3 dir=position-roomEye;
  roomRay=vec3(dot(dir,vec3(normal.z,0.,-normal.x)),dir.y,abs(dot(dir,normal)));
  float shore=distance(cameraPosition,(modelMatrix*instanceMatrix[3]).xyz);
  transformed.y-=45.*smoothstep(endView.x,endView.y,shore);
`
const functions=`
  uniform float alps,air,storm;
  uniform sampler2D guideAtlas;
  ${district}
  ${upperSky}
  vec3 room(vec2 p,float unit,float shadeAmount){
    // From a point on the sill intersect the first wall of the room.
    // Curtains and blinds sit in front of the wallpaper and move in
    // parallax as the cyclist passes the actual inset glass.
    vec3 ray=normalize(roomRay+vec3(0.,0.,.0001));
    vec3 start=vec3((p-.5)*vec2(1.05,1.72),0.);
    vec3 ext=vec3(1.17,1.36,2.51+.876*unit);
    vec3 t=(ext-sign(ray)*start)/max(vec3(.00001),abs(ray));
    float nearWall=min(t.x,min(t.y,t.z));
    vec3 hit=start+nearWall*ray;
    vec3 coat=mix(vec3(.078,.084,.093),vec3(.171,.123,.083),unit);
    vec3 interior=coat*(t.z==nearWall?.493:.691);
    vec2 back=vec2(t.x==nearWall?hit.z:hit.x,hit.y);
    float shelf=1.-smoothstep(.014,.081,abs(abs(back.y+.28)-.413));
    interior*=1.-.316*shelf;
    if(hit.y<-.84)interior*=.51;
    float pane=smoothstep(.416,.621,unit)*evening;
    interior+=vec3(.267,.113,.029)*pane*(1.-smoothstep(.147,1.12,length(back-vec2(.2,.29))));
    vec2 textile=start.xy+ray.xy*.12/max(.09,ray.z);
    float gauze=smoothstep(.204+.136*unit,.424,abs(textile.x));
    float fold=.693+.23*cos(72.*textile.x)+.03*sin(134.*textile.x);
    vec3 linen=mix(vec3(.186,.136,.104),vec3(.372,.361,.323),unit);
    interior=mix(interior,linen*fold,gauze*step(.27,fract(unit*71.03))*.733);
    float blind=smoothstep(.97-shadeAmount,.991-shadeAmount,p.y);
    float line=.69+.187*cos(p.y*172.);
    return mix(interior,linen*line,blind*.863);
  }
  vec3 waterfront(vec3 direction,float lod){
    vec3 lookup=direction;
    lookup.y=max(.011,direction.y);
    vec3 sky=cloudCeiling(lookup,lod);
    // The weather and the sun-centred HDR hemisphere are shared with
    // the visible sky and sea. The silhouettes below it are approximated.
    float upright=dot(direction.xz,vec2(.823,.571));
    float ridge=.046+.126*sin(9.24*upright+.17*house.y)
      +.048*cos(25.*upright)+.025*sin(61.6*upright);
    float farSea=smoothstep(-.127,.07,direction.y);
    vec3 lower=mix(vec3(.033,.042,.044),vec3(.049,.121,.145),farSea);
    return mix(lower,sky,smoothstep(ridge-.036,ridge+.021,direction.y));
  }
`
const paint=`
  if(substance>=MAT_WALL){
    float dusty=sat(.123+1.291*scuff+.827*stain+.37*film.r);
    float mineralWash=.41+.527*scuff+1.16*sand.g+.365*dusty;
    float bleached=.86+.23*house.r;
    float contact=.46+.54*smoothstep(-.236,1.19,localSite.y+.342*dusty);
    if(substance==MAT_PORT){
      float variation=fract(house.r+house.b*.347+.13);
      vec3 slip=mix(vec3(.978,.787,.641),vec3(.844,.833,.778),house.g);
      slip=mix(slip,vec3(.571,.335,.212),.68*smoothstep(.684,.923,variation));
      diffuseColor.rgb*=slip*(.624+.466*dusty+.17*house.r);
      float along=localSite.x+localSite.z;
      vec2 fen=vec2(along/2.46,localSite.y/2.87);
      vec2 grid=abs(fract(fen)-.5);
      vec2 aa=min(vec2(.42),fwidth(fen)*.516+.001);
      vec2 vis=1.-smoothstep(vec2(.21,.272)-aa,vec2(.21,.272)+aa,grid);
      float blinds=.54+.42*fract(pitting(floor(fen)+house.r)*2.317);
      float resolution=1.-smoothstep(.112,.48,max(aa.x,aa.y));
      float shadow=mix(.213,vis.x*vis.y*blinds,resolution)*smoothstep(.04,.973,localSite.y);
      diffuseColor.rgb*=1.-shadow*.96;
      diffuseColor.rgb*=contact;
      heightRelief=0.;
    }
    if(substance==MAT_WALL||substance==MAT_FACADE){
      vec2 lime=vec2(localSite.x+localSite.z,localSite.y);
      float leak=texture2D(granite,lime*vec2(.235,.031)+house.xz).r;
      float salt=smoothstep(.227,.412,leak+.052*film.g);
      vec3 hue=mix(vec3(1.073,.963,.892),vec3(.832,.982,1.074),house.b);
      diffuseColor.rgb*=hue*bleached*mineralWash*contact;
      if(substance==MAT_FACADE){
        vec2 jamb=abs(vec2((p.x-.5)*2.416,p.y-1.449));
        vec2 rim=max(vec2(0.),jamb-vec2(.564,.827));
        float cornice=exp(-8.46*length(rim));
        float runs=exp(-23.4*abs(jamb.x-.482))*(1.-smoothstep(.472,.718,p.y));
        float soot=(.153+1.93*stain)*runs;
        float bottom=(1.-smoothstep(.038,.236,p.y))*.034;
        float under=exp(-4.17*(2.87-p.y));
        diffuseColor.rgb*=1.-.363*cornice-.452*soot-.097*under-bottom;
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.674,.664,.597),salt*.42);
      float peels=smoothstep(.862,1.087,stain+salt*.473+.64*sand.g+.397*film.b);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.352,.323,.276),peels*.437);
      heightRelief+=.006*leak-.003*peels;
      shininess=.94;
    }
    if(substance==MAT_TRIM){
      diffuseColor.rgb*=mineralWash*(.763+.242*dusty)*bleached;
      shininess=.749;
    }
    if(substance==MAT_TILE){
      // Half-round roof tiles. UVs run down each pitch, so the courses
      // meet at the ridge and the same scales work on a hipped roof.
      vec2 q=p*vec2(5.89,3.49);
      float lod=1.-smoothstep(.4,.95,max(footprint.x*5.89,footprint.y*3.49));
      float ridge=.5+.5*cos(6.283185*q.x);
      float course=joint(fract(q.y),.072,.0002+footprint.y*1.7);
      float kiln=pitting(floor(q)+house.bg*23.);
      float rolled=1.+(.428*(ridge-.5)-.37*course+.446*(kiln-.5))*lod;
      vec3 tint=mix(vec3(.823,.846,.82),vec3(1.128,1.164,1.236),house.b);
      diffuseColor.rgb*=rolled*tint*mineralWash*(.748+.318*dusty);
      heightRelief+=.022*(ridge-.412*course)*lod;
      shininess=.626;
    }
    if(substance==MAT_PAINT||substance==MAT_SHUTTER){
      vec3 tint=mix(vec3(1.064,.815,.722),vec3(.827,1.076,1.241),house.g);
      diffuseColor.rgb*=tint*bleached*(.658+.506*dusty);
      if(substance==MAT_SHUTTER){
        float open=1.-smoothstep(.024,.119,pixelSpan);
        float slat=fract(localSite.y*14.386);
        float louvre=smoothstep(0.,.21,slat)*(1.-smoothstep(.72,1.,slat));
        diffuseColor.rgb*=1.-open*(.56-.778*louvre);
        heightRelief+=.008*louvre*open;
      }
      shininess=.632;
      reflectance=.131;
    }
    if(substance==MAT_GLASS){
      vec3 incoming=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-incoming,normalize(vNormal)),viewMatrix);
      float grazing=pow(1.-sat(abs(dot(incoming,normalize(vNormal)))),4.);
      vec3 direction=normalize(ray+.006*(film-.46));
      float slot=floor(p.x*.25);
      p.x-=slot*4.;
      float seed=fract(house.r*31.247+.771372*slot);
      float clarity=1.-smoothstep(.032,.149,pixelSpan);
      float blind=pow(fract(seed*5.462),2.)*.756;
      vec3 interior=mix(vec3(.068,.057,.042),room(p,seed,blind),clarity);
      vec3 mirror=waterfront(direction,1.91+2.83*(1.-clarity));
      vec3 pane=vec3(.77,.925,.979)*(.733+.311*seed);
      float fresnel=.174+.722*grazing;
      scatter+=(interior*(1.-fresnel)*(.68+.338*evening)+mirror*fresnel)*pane;
      diffuseColor.rgb*=.071;
      shininess=.139+.052*stain;
      metal=.044;
      heightRelief=0.;
    }
    if(substance==MAT_AWNING||substance==MAT_CANVAS){
      float lane=1.-smoothstep(.218,.268,abs(fract(p.x*1.84)-.5));
      float ink=1.-smoothstep(.073,.391,footprint.x);
      vec3 canvas=mix(diffuseColor.rgb,vec3(.834,.767,.63),mix(.49,lane,ink));
      if(substance==MAT_CANVAS)canvas=diffuseColor.rgb;
      diffuseColor.rgb=canvas*(.762+.246*dusty)*mineralWash;
      scatter=canvas*(.096+.07*house.y);
      heightRelief=0.;
    }
    if(substance==MAT_SIGN){
      diffuseColor.rgb=texture2D(guideAtlas,p).rgb*(.811+.189*dusty);
      heightRelief=0.;
      shininess=.517;
      scatter=diffuseColor.rgb*.074;
    }
    if(substance==MAT_LAMP){
      scatter=diffuseColor.rgb*(.19+1.22*evening);
      shininess=.219;
    }
    if(substance==MAT_LEAF){
      diffuseColor.rgb*=.622+.872*film.r+.352*stain;
      scatter=.187*diffuseColor.rgb;
    }
  }else if(substance==MAT_STONE){
    diffuseColor.rgb*=.516+.485*smoothstep(-2.2,.78,localSite.y);
  }
`

export function villageFinish(art,light,labels,endView=[1215,1500]){
  const uniforms={guideAtlas:{value:labels},endView:{value:endView}}
  for(const k of ['alps','air','storm','windEast','middayMap','veilMap','duskMap','greyMap'])uniforms[k]=light[k]
  return siteMaterial(art,light,{uniforms,vertex:'uniform vec2 endView;\n'+district,placement,functions,paint})
}
