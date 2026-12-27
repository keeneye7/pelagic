import * as T from 'three'
import {cloudShadow} from './atmosphere.js'
import {finish} from './coastV1Kit.js'

const tags=Object.entries(finish).map(([label,i])=>'const int MAT_'+label.toUpperCase()+'='+i+';').join('\n')
const varyings=`
  varying vec2 metre;
  varying vec3 site;
  varying vec3 localSite;
  flat varying int substance;
`
const tools=`
  uniform sampler2D mineral,granite,grit,weathering;
  uniform float nowTime,forwardZ,evening,marine;
  uniform vec3 sun;
  float sat(float x){return clamp(x,0.,1.);}
  float pitting(vec2 p){
    return fract(52.982*p.x*fract(.048713*p.y+.01249*p.x)+.137*p.y);
  }
  // The integrated mortar width avoids hard, aliased black lines at speed.
  float joint(float x,float radius,float aa){
    return (1.-smoothstep(radius-aa,radius+aa,abs(x)))*min(1.,radius/aa);
  }
  float laidStone(vec2 p,vec2 footprint,inout float rise){
    vec2 cell=p*vec2(1.36,3.18);
    vec2 w=max(vec2(.004),footprint*vec2(1.36,3.18));
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 tile=floor(cell);
    float variation=pitting(tile+93.);
    vec2 q=fract(cell)-.5;
    float mortar=max(joint(.5-abs(q.x),.016,w.x),joint(.5-abs(q.y),.036,w.y));
    float relief=1.-smoothstep(.277,.87,max(w.x,w.y));
    rise+=relief*(.004*variation-.009*mortar);
    return 1.+relief*(.451*(variation-.5)-.41*mortar);
  }
`
const common=`
  vec2 p=metre;
  vec2 footprint=max(fwidth(p),vec2(.0002));
  float pixelSpan=length(fwidth(site));
  vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);
  vec2 global=vec2(site.x+(site.z+forwardZ)*.6875,site.y+(site.z+forwardZ)*.0625);
  vec3 film=texture2D(weathering,global*.015625).rgb;
  float stain=texture2D(granite,vec2(global.x,site.y*.181)*.25).g;
  vec3 sand=texture2D(mineral,p*.62+film.r*.028).rgb;
  float gritL=texture2D(grit,p*.876).r;
  float scuff=texture2D(granite,p*.334).g;
  float wash=sat(.237+film.r*.688+film.b*.45);
  float heightRelief=(scuff-.183)*.0037+(sand.g-.169)*.0025;
  float shininess=.89,metal=0.,reflectance=0.;
  vec3 scatter=vec3(0.);
  if(substance==MAT_STONE||substance==MAT_CEMENT||substance==MAT_SLATE){
    float skin=.713+scuff*1.12+.767*sand.g+.273*gritL;
    float bloom=smoothstep(.13,.697,2.17*stain+.47*film.g);
    skin*=.742+.259*bloom+.16*(wash-.74);
    if(substance==MAT_STONE){
      skin*=laidStone(p,footprint,heightRelief);
      skin*=.637+1.711*scuff;
    }
    if(substance==MAT_SLATE){
      float seam=joint(.5-abs(fract(p.x*1.11)-.5),.016,footprint.x);
      skin*=.954+.112*pitting(vec2(floor(1.11*p.x)+364.,1.))-.612*seam;
      heightRelief-=.007*seam;
    }
    vec3 coat=diffuseColor.rgb*skin;
    diffuseColor.rgb=mix(coat,coat*vec3(.626,.662,.493),.64*(1.-bloom)*film.g);
  }else if(substance>=MAT_STEEL&&substance<=MAT_BOLT){
    bool coat=substance==MAT_ENAMEL||substance==MAT_BOLT;
    float scrape=smoothstep(.412,.642,film.r*.37+gritL*.664+stain*.741+sand.g*.884);
    float rough=1.-smoothstep(.111,.267,scuff+.079*film.g);
    float oxide=rough*scrape*(coat?.732:.924);
    float salt=texture2D(granite,vec2(p.x*.631,p.y*.079)).g;
    float paintWash=.397+1.084*scuff+.943*sand.g+.282*film.r+.78*salt;
    vec3 base=diffuseColor.rgb*clamp(paintWash,.413,1.471);
    heightRelief+=.004*salt+.002*scuff;
    float fade=smoothstep(46.,161.,length(vViewPosition));
    if(substance==MAT_WIRE){
      float thread=sin(p.x*392.)*(1.-smoothstep(.002,.011,footprint.x));
      base*=1.+.145*thread;
    }
    if(substance==MAT_BOLT){
      vec2 q=vec2(fract(max(p.x,p.y)*5.4)-.5,(min(p.x,p.y)-.042)*5.4);
      float hole=length(q);
      float detail=1.-smoothstep(.013,.076,max(footprint.x,footprint.y));
      float shank=(1.-smoothstep(.063,.094,hole))*detail;
      base*=1.-.638*(1.-smoothstep(.091,.117,hole))*detail+.783*shank;
      heightRelief+=shank*.012;
    }
    diffuseColor.rgb=mix(base,vec3(.103,.046,.023),oxide);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.103,.097,.089),.157*fade);
    shininess=(coat?.526:.478)+.193*rough-.086*marine;
    metal=coat?.138:.369;
    reflectance=(coat?.214:.487)*(1.-.73*oxide);
  }else if(substance==MAT_WOOD||substance==MAT_PLANK){
    bool deck=substance==MAT_PLANK;
    float board=deck?floor(p.y):0.;
    vec2 timber=deck?vec2(p.x,fract(p.y)*.252+board*.064):p;
    float seep=texture2D(weathering,timber*vec2(.181,.474)).r;
    float check=texture2D(granite,timber*vec2(.427,3.261)+.237*seep).g;
    float split=(1.-smoothstep(.061,.119,check))*.682;
    float ring=smoothstep(.317,.721,seep);
    float sanded=smoothstep(.285,.794,.437*film.g+.332*seep+.42*ring);
    vec2 oblong=vec2(timber.x*.191,timber.y*2.092);
    float knot=texture2D(weathering,oblong*.301).g;
    float grain=texture2D(granite,oblong*.942+vec2(0.,.317*knot)).g;
    float pulp=texture2D(mineral,vec2(.417,7.736)*timber+grain*.2).r;
    float flow=timber.y*598.+grain*22.+knot*68.;
    float fibre=cos(flow)*(1.-smoothstep(.72,2.,abs(dFdy(flow))+abs(dFdx(flow))));
    float patina=smoothstep(.124,.746,.583*film.r+.646*grain+.377*sand.g);
    vec3 timberBase=diffuseColor.rgb*(.283+1.361*grain+.91*pulp+.475*knot+.148*fibre+.573*check+.189*seep);
    timberBase*=1.-split;
    vec3 silver=vec3(.217,.2,.166)*(.61+1.53*scuff+.78*sand.r);
    timberBase=mix(timberBase,silver,sat(patina*.429+sanded*.31)*(deck?.927:.719));
    if(deck){
      float end=abs(fract(p.y)-.5);
      float bevel=smoothstep(.425,.496,end)*(1.-smoothstep(.11,.79,footprint.y));
      float across=abs(p.x);
      float travelled=1.-smoothstep(.08,.721,abs(across-.417));
      timberBase*=.784+.277*travelled-.437*bevel;
      // Countersunk pairs at the outer stringers. They follow each plank
      // and disappear into its mip-filtered grain when subpixel.
      vec2 bolt=vec2((across-1.125),(.25-abs(.5-fract(p.y)))*.251);
      float vis=1.-smoothstep(.015,.042,pixelSpan);
      float socket=vis*(1.-smoothstep(.014,.021,length(bolt)));
      float cap=vis*(1.-smoothstep(.01,.014,length(bolt)));
      timberBase=mix(timberBase,vec3(.017,.015,.015),socket);
      timberBase+=cap*vec3(.121,.126,.113);
      heightRelief-=.005*bevel+.003*socket;
    }
    diffuseColor.rgb=timberBase;
    heightRelief+=.006*grain+.00075*fibre+.003*pulp-.005*split;
    shininess=.734-.168*marine;
    reflectance=.057+.153*marine;
  }else if(substance==MAT_PAVERS){
    float stones=laidStone(p*vec2(1.57,1.24),footprint,heightRelief);
    float contact=exp(-dot(p-vec2(0.,1.041),(p-vec2(0.,1.041))*vec2(1.189,11.311)));
    float runoff=smoothstep(.013,.596,p.y);
    diffuseColor.rgb*=stones*(1.-contact*.621)*(.792+.209*runoff)*(.626+.736*scuff+.381*film.r);
  }else if(substance==MAT_STRIPE){
    float flange=1.-smoothstep(.014,.077,abs(abs(p.y-.5)-.281));
    float bolt=length(vec2(fract(p.x*5.2)-.5,abs(p.y-.5)-.281));
    float recess=(1.-smoothstep(.053,.104,bolt))*(1.-smoothstep(.018,.052,pixelSpan));
    diffuseColor.rgb*=.224+flange*.872+.912*scuff+.356*sand.g-.311*recess;
    shininess=.511;
    metal=.18;
    heightRelief+=.004*flange-.003*recess;
  }else if(substance==MAT_REFLECTOR){
    vec3 eye=normalize(vViewPosition);
    scatter=diffuseColor.rgb*(.044+.196*pow(abs(dot(normalize(vNormal),eye)),5.));
    shininess=.27;
  }
`
const response=`
  // Gradient of a height in metres on the projected surface. Clamp
  // silhouettes and distant subpixel features before they can sparkle.
  vec3 ex=dFdx(-vViewPosition),ey=dFdy(-vViewPosition);
  vec3 tx=cross(ey,normal),ty=cross(normal,ex);
  float det=dot(ex,tx);
  vec3 slope=(tx*dFdx(heightRelief)+ty*dFdy(heightRelief))*sign(det)/max(abs(det),.0000001);
  normal=normalize(normal-slope*(1.-smoothstep(.018,.157,pixelSpan))*.773/max(1.,3.5*length(slope)));
  roughnessFactor=clamp(shininess,.128,1.);
  metalnessFactor=metal;
`
const lightPass=`
  reflectedLight.directDiffuse*=cloudShade(site,nowTime,forwardZ);
  if(reflectance>.001){
    vec3 incoming=normalize(vViewPosition);
    vec3 ray=inverseTransformDirection(reflect(-incoming,normal),viewMatrix);
    float grazing=pow(sat(1.-dot(normal,incoming)),4.);
    vec3 skyShine=mix(vec3(.17,.298,.433),vec3(.535,.349,.249),evening);
    vec3 surface=mix(vec3(.028,.037,.035),skyShine,smoothstep(-.24,.57,ray.y));
    reflectedLight.indirectSpecular+=surface*reflectance*(.153+.849*grazing);
  }
  totalEmissiveRadiance+=scatter;
`

// One material per world for the civil works and one for the facades.
// The extra wall program is only compiled when there are windows to shade.
export function siteMaterial(art,light,town){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})
  mat.customProgramCacheKey=()=>town?'village-weather-1':'bridge-weather-1'
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      mineral:{value:art.sand},granite:{value:art.rock},grit:{value:art.pavement},
      weathering:{value:art.groves},nowTime:light.now,forwardZ:light.zTravel,
      evening:light.evening,marine:light.marine,sun:light.sun
    },town?.uniforms)
    shader.vertexShader=varyings+'attribute float part;\n'+(town?.vertex??'')+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        substance=int(part+.5);
        metre=uv;
        localSite=position;
        site=(modelMatrix*${town?'instanceMatrix*':''}vec4(position,1.)).xyz;
        ${town?.placement??''}
      `)
    shader.fragmentShader=varyings+tags+'\n'+cloudShadow+tools+(town?.functions??'')+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+common+(town?.paint??''))
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+response)
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+lightPass)
      .replace('#include <fog_fragment>',`
        #ifdef USE_FOG
          float vDist=length(vViewPosition)*(.000384+.139*fogDensity);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*vec3(.354,.572,.684),.84*(1.-exp(-vDist*vDist)));
        #endif
      `)
  }
  return mat
}
