import {bindSeal} from './landscape/aggregate.js'
import {shoreDetail} from './shoreDetail.js'
import * as T from 'three'
import {abs,cos,sin,smooth,mix,clamp,floor,max,min,mod,noise} from './route.js'
import {cloudShadow} from './atmosphere.js'
import {strata} from './strata.js'
import {spans} from './viaduct.js'

// Tiled volcanic relief under a continuous, graded ribbon. The ribbon
// narrows to a headland, dives into a bay or bridges a ravine at intervals.
const windowAt=(s,period,centre,a,b)=>1-smooth(a,b,abs(mod(s-centre+period/2,period)-period/2))
export function coastRow(r,crossings=[]){
  const s=r.s
  const high=smooth(65,235,r.y),low=1-smooth(6,61,r.y)
  const shore=smooth(.2,2.4,r.y)*(1-r.water)
  // The ridge approaches beneath the glider before it touches down.
  const landing=r.air>0?smooth(24174,24557,r.p):0
  const presence=max(1-smooth(.012,.986,r.water),landing)
  const town=windowAt(s,1471,1289,83,172)*(1-smooth(46,123,r.y))*(1-r.trail)*shore
  const bluff=windowAt(s,1183,592,73,197)*(1-r.trail)
  const ridge=max(r.trail,windowAt(s,1447,169,122,270)*(.24+.76*high))
  const span=crossings.find(b=>abs(s-b.centre)<b.half)
  const under=span?1-smooth(.387*span.half,span.half,abs(s-span.centre)):0
  const bridge=span?.narrow?0:under,boardwalk=span?.narrow?under:0
  const inlet=windowAt(s,851,141,111,342)
  const salt=smooth(38,2,r.y)*(1-r.trail)
  const jungles=smooth(.12,.76,noise(s*.005+93))*(1-r.trail)
  const drop=.625+.26*noise(s*.019+398)+.13*cos(s*.034)
  const slope=mix(mix(.255,1.23,bluff),-.92,ridge)
  const sidewalk=.036*sin(s*.33)+.021*cos(.17*s)
  const softness=1-max(boardwalk,bridge)
  const line=1-clamp(.418*high+.86*r.trail+.15*jungles)
  return {...r,high,low,shore,town,bluff,ridge,span,bridge,boardwalk,salt,jungles,
    drop,slope,sidewalk,softness,line,inlet,presence}
}

function relief(field,x,s){
  const a=x*.25+512,b=s*.25
  const i=floor(a),j=floor(b),u=a-i,v=b-j
  const ix=i&1023,k=(i+1)&1023,r=(j&2047)*1024,t=((j+1)&2047)*1024
  const h=mix(mix(field[ix+r],field[k+r],u),mix(field[ix+t],field[k+t],u),v)/255
  return h*h*768-16
}

export const coastX=(r,off)=>r.x*(1-smooth(38,378,abs(off)))+off

// Elevation is evaluated at every prop's foot as well as every terrain
// vertex. It must be continuous across tile seams and biome changes.
export function coastGround(r,off,field=null){
  const d=abs(off),side=off<0?-1:1
  const spacing=max(0,d-r.width),s=r.s
  const x=coastX(r,off)
  // Keep the low coastal relief under the cloud base until the glide path
  // descends toward the next ridge. Station-based fading preserves seams.
  const deck=smooth(16750,18180,r.p)*(1-smooth(23520,24450,r.p))
  const far=field?mix(relief(field,x,s),-28,deck):0
  if(d>=550)return far
  const h=spacing,cliff=side<0
  const land=r.presence
  const seabed=land>=1?-10:mix(-10,far,smooth(76,224,d))
  if(land<=0)return seabed
  const shoulder=r.y+side*r.bank*min(r.width,d)-.118
  const rough=sin(.233*s+.411*off)*.187+.078*cos(.62*s-.93*off)+.047*sin(s*1.12+off*1.83)
  const start=smooth(.01,2.28,h)
  const ledge=(cliff?r.slope:-r.drop)*(1.-.72*r.town)+.068*sin(.22*s+.12*off)
  const edge=shoulder+smooth(0,.7,h)*(.092+r.sidewalk)+start*(ledge*h+rough)
  const gully=smooth(0.1,6,h)*(.8+noise(s*.066))
  const wall=smooth(0,19,h)*r.bluff
  let y=edge+.52*gully*sin(.094*s+.27*off)+(.53*cos(.21*s+off*.29)+1.66*sin(.091*s-.056*off))*wall
  if(h>8){
    const broad=mix(1.,.33,r.town)
    const ridge=noise(.0159*s-.007*off)+.51*noise(.044*s+.039*off)
    const spur=noise(.008*off+noise(s*.009)*4.7)
    const hillock=noise(.0071*s+off*.0058+noise(off*.012)*.59)
    const fold=(ridge-.627)*.23+(spur-.5)*.38+(hillock-.39)*.446
    const slope=cliff?mix(.67+.29*wall,-.97,r.ridge):-.882-.164*r.inlet
    const channel=abs(2*noise(s*.024+off*.018+noise(off*.007+s*.003)*.82)-1)
    const gorges=(.44-channel)*.194*min(168,h)
    const undulating=fold*min(194,h)+min(h,30)*.105*cos(.059*s-.049*off)+gorges
    const plateau=r.y+h*slope*broad+undulating
    y=mix(y,plateau,smooth(8,37,h))
    if(cliff){
      // The eroded inland slopes continue under the cut. Keep the shoulder
      // and the supports untouched while breaking up the long valley walls.
      const influence=smooth(17,107,h)*r.high*(1-r.town)
      if(influence>0&&field){
        const ridge=relief(field,-864+.39*x+.31*h,1.44*s+.91*x+1919)
        const canyon=33*noise(.011*s-.004*x+37)+17*noise(.021*x+.014*s)
        y+=influence*((ridge-219)*.122-canyon-13*(1-r.ridge))
      }
      y=mix(y,far,smooth(74,319,d))
    }
    else{
      const end=max(88,min(508,76+1.21*r.y))
      const mainland=mix(y,max(-13,r.y*.062+undulating*.5-22),smooth(end*.54,end,d))
      y=mix(mainland,far,smooth(end*.59,end+29,d))
    }
    if(y<8&&d<360){
      const beach=max(-6,y*.34+.23*rough)
      y=mix(y,beach,smooth(8,-1,y))
    }
  }
  const depth=r.bridge*max(21,r.y*.36)+r.boardwalk*21
  // Weathering follows the fall line. Leave the verge and the island
  // silhouette untouched. Stations and offsets stay continuous at tile
  // boundaries even as the front wheel crosses the origin of a new chunk.
  if(h>4.55&&h<226&&y>1.8&&land>.08){
    const steep=clamp(.39+.51*r.high+.44*r.bluff+.189*r.ridge)
    const n=s+.21*h,axis=1.73*noise(.084*n-.054*off+78)
    const fissures=abs(noise(.139*n+.18*off+axis+34)-.45)
    const wide=abs(noise(.057*n-.062*off+.75*axis+249)-.47)
    const rill=noise(.091*n+.047*off+195)
    const height=smooth(4.55,41,h)*(1-smooth(99,226,h))*(1-r.town)
    const rock=2.08*(fissures-.253)+4.67*(wide-.24)+4.56*(rill-.56)
    y+=rock*height*steep*smooth(1.8,11,y)
  }
  y-=depth*(1-smooth(4,86,d))
  y-=.316*r.town*(1-smooth(.95,1.786,h))
  return mix(seabed,y,land)
}

// tools/geo/windward.py computes sub-quantisation slopes and ridge
// visibility from full precision heights before building the game assets.

export const haze=`
  #ifdef USE_FOG
    float coastFog=length(vViewPosition)*(.000384+.139*fogDensity);
    float hazeAmount=.84*(1.-exp(-coastFog*coastFog));
    vec3 islandAir=fogColor*vec3(.354,.572,.684);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,islandAir,hazeAmount);
  #endif
`

const vista=`
  #ifdef USE_FOG
    float metres=length(vViewPosition);
    float coastFog=metres*mix(.000384+.139*fogDensity,.000238+.107*fogDensity,archipelago);
    float hazeAmount=(.84+.03*archipelago)*(1.-exp(-coastFog*coastFog));
    vec3 chain=mix(vec3(.222,.401,.587),vec3(.49,.686,.839),smoothstep(1400.,5800.,metres));
    vec3 islandAir=fogColor*mix(vec3(.354,.572,.684),chain,archipelago);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,islandAir,hazeAmount);
  #endif
`

const horizon=`
  float range=distance(cameraPosition,worldPos);
  float aft=worldPos.z-cameraPosition.z;
  float reach=max(range,aft*1590./aftRange);
  float wide=max(archipelago,rearCoast*smoothstep(4.,84.,aft));
  float limit=mix(smoothstep(1380.,1720.,range),smoothstep(1260.,1590.,reach),wide);
  if(coast.y<0.){
    layer.y=0.;
    // The underlying relief reaches full height before the detailed
    // strip descends. Keep distant land stable through chunk changes.
    float rim=max(range,max(aft*4.75/(1.+2.5*rearCoast),-aft*(1.+1.04*rearCoast)));
    limit=1.-wide*smoothstep(920.,1250.,reach)*(1.-smoothstep(4780.,5700.,rim));
  }
  float isle=smoothstep(340.,590.,worldPos.x)*(1.-smoothstep(1160.,1590.,worldPos.x));
  float height=position.y-.18*archipelago*isle*max(0.,position.y-18.);
  float elevation=mix(height,min(-25.,position.y),limit);
  float nearReef=smoothstep(92.,219.,coast.x)*(1.-smoothstep(.29,1.6,-elevation));
  transformed.y=mix(elevation,max(elevation,.37),nearReef);
  at.y=elevation;
`

const common=`
uniform sampler2D cliffs,shoreSand,soil,cover,topography,coverField,paving,strataColor,strataSlope;
uniform float sunTime,travel,archipelago;
varying vec3 worldPos;
varying vec3 at;
varying vec3 layer;
varying vec3 normalWorld;
${cloudShadow}
`
const lighting=`
  float visibleSky=cloudShade(worldPos,sunTime,travel);
  reflectedLight.directDiffuse*=visibleSky;
  reflectedLight.directSpecular*=visibleSky*.158;
`
function shading(mat,art,light,type,fragment){
  const seal=type==='coast road'&&art.seal
  mat.customProgramCacheKey=()=>type+(seal?'-stone':'')
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      cliffs:{value:art.rock},shoreSand:{value:art.sand},soil:{value:art.dirt},
      sunTime:light.now,travel:light.zTravel,cover:{value:art.groves},
      topography:{value:art.topography},coverField:{value:art.coverField},paving:{value:art.paving}
    })
    if(fragment===gradeRock){
      shader.uniforms.strataColor={value:art.basalt.face}
      shader.uniforms.strataSlope={value:art.basalt.relief}
      shader.uniforms.archipelago=mat.userData.archipelago
      shader.uniforms.rearCoast=mat.userData.rearCoast
      shader.uniforms.aftRange=mat.userData.aftRange
    }
    shader.vertexShader='uniform float archipelago,rearCoast,aftRange;varying vec3 worldPos,at,layer,normalWorld;attribute vec3 coast;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        worldPos=(modelMatrix*vec4(position,1.)).xyz;
        at=vec3(uv.x,position.y,uv.y);layer=coast;normalWorld=normal;
        ${fragment===gradeRock?horizon:''}
      `)
    bindSeal(shader,seal)
    shader.fragmentShader=common+shader.fragmentShader
      .replace('#include <map_fragment>',fragment)
      .replace('#include <fog_fragment>',fragment===gradeRock?vista:haze)
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+lighting)
    if(fragment===gradeRock){
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',
        'normal=normalize(mat3(viewMatrix)*n);')
        .replace('reflectedLight.directDiffuse*=visibleSky;','reflectedLight.directDiffuse*=visibleSky*mix(1.,.061+.939*survey.r,blend);')
    }
  }
  return mat
}

const gradeRock=`
  vec3 n=normalize(normalWorld);
  vec3 p=at;
  float h=p.y;
  float d=layer.x;
  float cliff=layer.y;
  float grassiness=layer.z;
  vec2 mapUV=(p.xz*.25+vec2(512.5,.5))/vec2(1024.,2048.);
  vec4 relief=texture2D(topography,mapUV);
  vec3 survey=texture2D(coverField,mapUV).rgb;
  relief.a=survey.r;
  vec2 bn=relief.xy*2.-1.;
  float blend=smoothstep(104.,323.+178.*smoothstep(0.,1.,p.x),d);
  vec3 fine=vec3(bn.x,sqrt(max(.021,1.-dot(bn,bn))),bn.y);
  n=normalize(mix(n,fine,.93*blend));
  float shade=mix(1.,(.611+.78*relief.b)*(.417+.583*relief.a),blend);
  float exposed=smoothstep(2.,31.,d)*(1.-blend);
  vec2 uvSlope=vec2(-783.+h*.91-p.x*.54,p.z*1.74+h*.416+p.x*.77);
  vec4 folds=texture2D(topography,(uvSlope*.25+vec2(512.5,.5))/vec2(1024.,2048.));
  vec3 spur=vec3(folds.r-.52,folds.b-.48,folds.g-.5);
  n=normalize(n+.83*exposed*spur);
  float cut=archipelago*exposed*smoothstep(.124,.66,1.-abs(n.y));
  vec2 face=vec2(-954.+p.x*2.7+p.z*.138-h*.75,p.z*.47+h*3.17-p.x*.98);
  vec4 scar=texture2D(topography,(face*.25+vec2(512.5,.5))/vec2(1024.,2048.));
  n=normalize(n+cut*vec3(1.31*(scar.x-.5),.87*(scar.b-.46),1.12*(scar.y-.5)));
  shade*=mix(1.,(.564+.95*folds.b)*(.662+.338*folds.a),exposed);
  vec2 hill=p.xz+vec2(-.173,.368)*h;
  vec3 canopy=texture2D(cover,hill/143.).rgb;
  vec3 leaf=texture2D(cover,vec2(hill.y*.86+hill.x*.38,hill.x*.86-hill.y*.38)/51.).rgb;
  canopy.r=mix(canopy.r,leaf.r*.736+canopy.r*.19,.736*exposed);
  vec3 field=texture2D(cover,hill.yx/627.).rgb;
  float broad=texture2D(map,p.xz*.00283).g;
  float billow=texture2D(map,p.zx*.0119).r;
  vec3 grass=texture2D(map,p.xz*.343).rgb;
  float variation=texture2D(soil,p.xz*.0381).g;
  float fertile=smoothstep(.073,.193,broad*.77+billow*.34+variation*.31);
  vec3 lime=vec3(.269,.402,.041);
  vec3 laurel=vec3(.043,.184,.057);
  vec3 meadow=mix(lime,laurel,.92*fertile);
  vec3 garden=meadow*(.32+grass.g*3.97+variation*1.37);
  float stand=smoothstep(.20,.71,.68*field.g+.21*canopy.g+.21*billow);
  float humid=smoothstep(.14,.69,.58*field.b+.34*canopy.b+.33*broad);
  vec3 fern=mix(vec3(.176,.264,.061),vec3(.054,.184,.058),humid);
  vec3 cedar=mix(vec3(.047,.152,.035),vec3(.013,.092,.044),humid);
  vec3 forest=mix(fern,cedar,stand);
  forest*=max(.146,.213+1.84*canopy.r+.751*field.r-.29*stand);

  // Sunny saddles and exposed slopes dry first. Wet groves fill drainage
  // lines. Use different crown contrast there than in wind-flattened grass.
  float foldsMask=mix(folds.b,relief.b,blend);
  float drainage=.56*field.g+.25*canopy.g+.19*leaf.b+.17*(.5-foldsMask);
  float woodland=smoothstep(.291,.476,drainage);
  vec3 prairie=mix(vec3(.331,.401,.116),vec3(.143,.237,.068),humid);
  vec3 thicket=mix(vec3(.047,.117,.044),vec3(.023,.074,.039),humid);
  float tuft=.066+canopy.r*.49+grass.g*1.82+variation*1.42+field.r*.31+leaf.r*.26;
  float crown=max(.158,.137+1.44*canopy.r+.572*leaf.r);
  vec3 grasses=mix(vec3(.236,.309,.073),vec3(.084,.148,.043),.46*fertile+.53*humid);
  garden=mix(garden,grasses*(.24+grass.g*4.16+variation*1.91),archipelago);
  forest=mix(forest,mix(prairie*tuft,thicket*crown,woodland),archipelago);
  garden=mix(garden,forest,smoothstep(4.,36.,d));
  vec3 tint=mix(vec3(.9,1.04,.95),vec3(1.32,1.07,.84),grassiness);
  garden*=tint;
  vec3 weights=pow(abs(n),vec3(4.));
  weights/=max(.001,dot(weights,vec3(1.)));
  vec3 xyz=p*.115;
  vec3 rock=texture2D(cliffs,xyz.zy).rgb*weights.x
           +texture2D(cliffs,xyz.xz).rgb*weights.y
           +texture2D(cliffs,xyz.xy).rgb*weights.z;
  float vein=texture2D(cliffs,vec2(xyz.x+xyz.z,xyz.y)*.104).g;
  float l=dot(rock,vec3(.325,.49,.185));
  vec3 stone=mix(rock,vec3(l*.69,l*.79,l*.924),.49)*(.59+vein*1.47+broad*.66);
  float slope=1.-abs(n.y);
  float crag=(.356*canopy.b+.77*field.g-.58)*.343;
  float bare=smoothstep(.28,.537,slope+cliff*.18+.136*vein+.283*l+crag-.11*fertile);
  bare*=mix(1.,smoothstep(.18,.57,slope),archipelago);
  float moss=smoothstep(.153,.235,billow+grass.g*.65)*.41*bare;
  stone=mix(stone,laurel*(.67+2.6*grass.g),moss);
  stone*=mix(vec3(1.),vec3(1.18,1.13,1.079)*(.739+1.47*vein+.46*leaf.b),archipelago);
  float ledges=smoothstep(.16,.78,scar.b+.184*folds.b+.23*leaf.b-.15);
  vec3 basalt=mix(vec3(.173,.165,.14),vec3(.367,.342,.273),ledges);
  stone=mix(stone,basalt*(.417+crag+.597*leaf.r+2.13*vein),cut*.63);
  shade*=mix(1.,(.765+.66*scar.b)*(.781+.254*scar.a),cut);
  ${strata}
  // Windward pali. A multi-season optical estimate of vegetation is
  // registered to the same reprojected patch as the measured hill normals.
  // Preserve the eroded ridges on either side of the procedural saddle.
  float measured=blend*(1.-smoothstep(-492.,-143.,p.x))*smoothstep(2.1,29.,p.y);
  float crowns=clamp(survey.g*1.09+.414*(canopy.g-.5)+.17*(leaf.r-.44),0.,1.);
  float wood=smoothstep(.18,.76,crowns+.31*(1.-slope));
  float wind=clamp(.6*canopy.b+.61*field.g+.46*relief.b-.18,0.,1.);
  float outcrop=smoothstep(.15,.68,slope-.39*crowns+.127*scar.b-.076);
  float fernBed=clamp(.207+survey.b*.74+.407*leaf.g+.42*(grass.g-variation),.18,1.3);
  vec3 lowFoliage=mix(vec3(.126,.137,.043),vec3(.061,.11,.038),wind);
  vec3 highFoliage=mix(vec3(.058,.106,.047),vec3(.011,.048,.026),humid);
  vec3 rainforest=mix(lowFoliage,highFoliage,wood);
  rainforest*=mix(.91,1.22,canopy.g)*mix(.659+1.85*canopy.r,.79*tuft,.247);
  rainforest*=mix(.47,1.44,fernBed)*(.88+.17*leaf.b);
  vec3 rockwall=mix(vec3(.09,.081,.063),vec3(.264,.128,.073),.55*wind+.36*field.g);
  rockwall*=clamp(.76*canopy.r+.44*leaf.b+.56*survey.b+2.25*vein+.43*l,.254,2.);
  vec3 pali=mix(rockwall,rainforest,smoothstep(.23,.787,wood-.621*outcrop+.113*leaf.g));
  pali*=.58+.81*survey.b;
  float distantGreen=smoothstep(36.,163.,d);
  vec3 grade=mix(vec3(.967,.942,.952),vec3(.812,.747,.817),distantGreen);
  // Narrow strips of exposed ochre earth run through the short grass.
  vec3 straw=texture2D(soil,vec2(hill.x*.427,hill.y*.29)).rgb;
  float grassBreak=smoothstep(.01,.064,variation-.24*grass.g-.037*field.b-.044*canopy.r);
  float margin=smoothstep(.2,1.84,d)*(1.-smoothstep(4.8,31.,d));
  vec3 ochre=mix(straw*vec3(1.087,1.021,.686),vec3(.097,.127,.044)*(1.+.92*leaf.g),.29);
  float earthPatch=smoothstep(.448,.876,leaf.g*.63+grass.g+variation*1.35+.217*grassBreak+.28*slope);
  garden=mix(garden,ochre,.372*margin*earthPatch);
  garden*=mix(1.,clamp(.267+1.24*leaf.r+1.92*straw.g+.613*grass.g,.379,1.38),margin);
  garden*=grade;
  garden=mix(garden,vec3(dot(garden,vec3(.213,.715,.072))),.096+.049*distantGreen);
  vec3 ground=mix(mix(garden,stone,bare),pali,measured);
  float distant=smoothstep(4.,59.,d);
  float sharp=smoothstep(.053,.218,billow+grass.g*.34);
  ground*=mix(1.,shade*(.622+sharp*.589+vein*.22),distant);
  ground*=1.+measured*(relief.b-.5)*.337;
  float sandband=1.-smoothstep(.9,5.9,h-8.*variation+1.7*field.g);
  vec3 strand=texture2D(shoreSand,p.xz*.29).rgb;
  strand*=vec3(1.98,2.04,1.93)*(.85+variation*2.8);
  float wet=1.-smoothstep(.0,1.26,h);
  strand=mix(strand,strand*vec3(.64,.71,.76),wet);
  float nearLane=1.-smoothstep(.0,.33+variation*1.81,d);
  vec3 gravel=texture2D(soil,p.xz*.48).rgb*vec3(1.51,1.3,1.17);
  ground=mix(ground,gravel,.85*nearLane);
  vec3 shell=mix(strand,strand*vec3(1.54,1.48,1.32)+vec3(.216,.215,.119),distant);
  ground=mix(ground,shell,sandband*(1.-.86*bare)*smoothstep(.26,2.,d));
  // A pale wash of surf over sand, then a shallow reef before deep water.
  float reef=smoothstep(92.,186.,d);
  float beach=h+canopy.g*.78-.427+sin(sunTime*.95+field.b*3.)*.217;
  float tideline=1.-smoothstep(.05,1.41,abs(beach+.19));
  vec3 shoal=mix(vec3(.022,.759,.573),vec3(.007,.134,.337),smoothstep(.32,10.,-beach));
  shoal*=.68+canopy.r*.21+field.b*.51;
  ground=mix(ground,shoal,(1.-smoothstep(-1.12,.12,beach))*reef);
  ground=mix(ground,vec3(1.24,1.58,1.35),tideline*reef*.72);
  diffuseColor.rgb*=ground;
`

const highway=`
  // Road space in metres. Frequency ratios are integers over the
  // 8,192 m station wrap. Two survey strides avoid a repeating repair.
  vec2 st=vec2(at.x,at.z)*.296875;
  float lateral=abs(layer.x);
  float along=layer.y;
  float dirt=layer.z;
  float paintVisibility=vColor.g;
  vec3 asphalt=texture2D(map,st).rgb;
  vec3 aggregate=texture2D(map,vec2(-st.y,st.x)*2.).rgb;
  vec3 gravel=texture2D(soil,st*.83).rgb;
  float striation=texture2D(map,st.yx*.147).r;
  vec2 rect=vec2(.5+.472*layer.x,along*(117./8192.));
  float phase=along*(6.2831853/8192.);
  vec2 skew=vec2(.014*sin(phase*391.)+.018*sin(phase*109.),.257*sin(phase*17.));
  vec3 breakage=texture2D(paving,rect+skew).rgb;
  vec3 scars=texture2D(paving,vec2(1.-rect.x,along*(193./8192.)+.71)-skew.yx*.367).rgb;
  vec3 drift=texture2D(cover,vec2(.041*at.x,along*(137./8192.))).rgb;
  float grain=breakage.b+.32*(scars.b-.51);
  float lava=dot(asphalt,vec3(.2126,.7152,.0722));
  float fineL=dot(aggregate,vec3(.2126,.7152,.0722));
  float k=clamp(.61+1.8*lava+2.22*fineL+.38*(grain-.54)+.12*drift.b,.32,1.68);
  vec3 road=mix(vec3(.105,.112,.128),vec3(.178,.165,.152),drift.g*.71+striation*.62);
  float resurfaced=breakage.g*smoothstep(.16,.58,drift.b)+.28*scars.g;
  float fracture=clamp(breakage.r*(.518+.738*drift.g)+scars.r*.337,0.,1.);
  float rubber=smoothstep(.196,.336,cos(12.56637*(lateral-.295)+.11*cos(phase*161.)));
  float wear=1.-smoothstep(.016,.145,abs(abs(lateral-.517)-.244));
  road*=k*(.94+.096*drift.r-.13*wear-.024*rubber);
  road=mix(road,vec3(.057,.062,.074)*k,resurfaced*.807);
  road*=1.-.65*fracture;
  float w=max(.001,fwidth(lateral));
  float stripe=(1.-smoothstep(.013,.013+w,abs(lateral-.892)))*min(1.,.031/w);
  float lines=(1.-smoothstep(.012,.012+w,abs(lateral-.035)))*min(1.,.033/w);
  float dash=1.-smoothstep(1.44,1.64,abs(mod(along,8.)-4.));
  float centre=(1.-smoothstep(.014,.014+w,lateral))*min(1.,.031/w);
  float dense=smoothstep(.47,.89,1.-paintVisibility);
  float town=smoothstep(.79,.984,paintVisibility);
  float markings=mix(lines,centre*dash,town);
  float chips=smoothstep(.083,.425,grain-.39*fracture);
  float pigment=clamp((.634+.337*grain-.314*resurfaced)*chips,0.,1.);
  #ifdef WAYSIDE_SEAL
    vec4 coastStone=wayPaving(vec2(at.x,along),1.-smoothstep(.034,.279,fwidth(along)));
    float gritWay=clamp((coastStone.g-.081)*4.247,-.253,.41);
    road*=1.+gritWay*(.73-.42*resurfaced);
    pigment*=mix(1.,coastStone.w,.59);
  #endif
  vec3 salt=vec3(.68,.655,.586)*k;
  vec3 yellow=vec3(.709,.421,.068)*k;
  vec3 accent=mix(yellow,salt,town);
  float fade=(1.-dense)*(.58+.389*paintVisibility);
  road=mix(road,accent,markings*pigment*fade);
  road=mix(road,salt,stripe*pigment*min(1.,fade+.083));
  // The edge is eroded by centimetres, with intermittent encroachment
  // of pale stone. Taper the paint before a transition to the dirt trail.
  float gravelL=dot(gravel,vec3(.33));
  float abrasion=grain*.061+.057*drift.r+.102*gravelL+.059*fracture;
  float boundary=smoothstep(.96,1.017,lateral+abrasion-.029);
  vec3 grit=gravel*vec3(1.47,1.37,1.25);
  road=mix(road,grit,boundary);
  vec3 trail=mix(grit*vec3(1.54,1.11,.863),asphalt*vec3(1.61,1.23,.976),.24);
  trail*=.923+.235*(1.-smoothstep(.021,.36,abs(lateral-.411)));
  vec3 grass=texture2D(shoreSand,st*.73).rgb;
  vec2 verge=texture2D(cover,st*.038).gb;
  float gritEdge=texture2D(soil,st.yx*1.661).r;
  float dropOff=smoothstep(.915,1.,lateral+(verge.g-.47)*.174+(gritEdge-gravelL)*.41);
  vec3 loam=mix(gravel*vec3(1.18,1.266,.819),grass*vec3(1.04,1.173,.67),.68*verge.r);
  trail=mix(trail,loam,dropOff*.87);
  float run=along*3.25;
  float edge=max(.022,fwidth(run));
  float board=floor(run);
  float score=abs(fract(run)-.5);
  float gap=smoothstep(.469-edge*.45,.469+edge*.55,score)*(1.-smoothstep(.23,.81,edge));
  float figure=texture2D(cliffs,vec2(at.x*.27,along*1.47+board*.51)).r;
  vec3 cedar=vec3(.358,.201,.096)*(.75+figure*.736+gravel.r*.82+.061*sin(board*71.));
  cedar*=1.-.47*gap;
  float boards=smoothstep(.077,.312,vColor.b);
  #ifdef WAYSIDE_SEAL
    // Keep the plank joints clean and mix a paler, exposed stone fraction
    // into the packed earth between them.
    trail*=1.+gritWay*(.84+.15*dropOff);
  #endif
  trail=mix(trail,cedar,boards);
  diffuseColor.rgb=mix(road,trail,dirt)*vColor.r/max(vec3(.001),vColor.rgb);
`

export function materials(art,light){
  const road=shading(new T.MeshStandardMaterial({map:art.pavement,normalMap:art.normal,
    normalScale:new T.Vector2(.385,.385),side:T.DoubleSide,roughness:.85,vertexColors:true}),
    {...art,sand:art.grass,rock:art.bark},light,'coast road',highway)
  const earth=shading(new T.MeshStandardMaterial({map:art.grass,side:T.DoubleSide,
    roughness:.938,vertexColors:true}),art,light,'coast hill',gradeRock)
  earth.userData.archipelago={value:0}
  earth.userData.rearCoast={value:0}
  earth.userData.aftRange={value:127.2}
  return {road,earth}
}

// A column has twice as many rows as its neighbour, or an integral
// reciprocal. Zip their indices to avoid cracks at detail boundaries.
function stitch(ix,[a,na],[b,nb]){
  let i=0,j=0
  while(i<na||j<nb){
    if((i+1)*nb<=(j+1)*na){
      ix.push(a+i,b+j,a+i+1)
      i++
    }else{
      ix.push(a+i,b+j,b+j+1)
      j++
    }
  }
}
function finish(p,uv,c,attr,ix,material){
  const geo=new T.BufferGeometry()
  for(const [k,data,n] of [['position',p,3],['uv',uv,2],['color',c,3],['coast',attr,3]]){
    geo.setAttribute(k,new T.Float32BufferAttribute(data,n))
  }
  geo.setIndex(ix)
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,material)
  mesh.receiveShadow=true
  return mesh
}
const profile=[-.31,-.078,.01,.14,.32,.56,.86,1.27,1.85,2.6,3.5,4.55,5.87,7.32,9.15,11.37,12.73,14.1,15.72,17.4,19.1,21.28,23.33,25.73,28.51,31.6,34.9,38.3,42,46.1,50.5,55.2,60.6,65.5,71.3,77.4,83.1,90.4,105,121,138,156,174,192,211,231,252,274,297,321,346,372,399,427,456,486,517]
for(let q=544;q<1300;q+=16)profile.push(q)
for(let q=1304;q<=2047;q+=31)profile.push(q)
export function land(start,route,mats,field,rows=72){
  const crossings=spans(route,start,rows)
  const path=Array.from({length:rows+1},(_,i)=>coastRow(route.sample(start+i),crossings))
  const sea=path.every(r=>r.presence<.0001)
  const p=[],uv=[],c=[],attr=[],ix=[],columns=[],strips=[]
  const trim=mod(start,8192)
  for(const side of [-1,1]){
    const from=columns.length
    for(const h of profile){
      if(sea&&h<59)continue
      const step=h<3.75?1:h<26?2:h<59?3:h<107?4:h<443?8:h<1277?9:12
      const col=[p.length/3,rows/step]
      columns.push(col)
      for(let i=0;i<=rows;i+=step){
        const r=path[i],edge=h===profile[0]?1-smooth(.016,.117,r.water):1
        const off=(h+r.width)*side*edge
        const y=coastGround(r,off,field)
        const x=coastX(r,off)
        p.push(x,y,-i)
        uv.push(x,trim+i)
        attr.push(h,r.bluff*smooth(.31,4,h)*(1.-smooth(35,120,h)),r.salt)
        const shade=.93+.145*noise(r.s*.059+h*.153)-.21*(1-smooth(.21,1.96,h))
        c.push(shade,shade,shade)
      }
      if(columns.length>from+1){
        strips[columns.length-2]=ix.length
        const last=columns.at(-2)
        if(side>0)stitch(ix,last,col)
        else stitch(ix,col,last)
      }
    }
  }
  // Keep the ravine floor intact when the road rides on bridge piers.
  if(!sea)stitch(ix,columns[0],columns[profile.length])
  const meshes=[finish(p,uv,c,attr,ix,mats.earth)]
  if(!sea){
    const pos=[],tex=[],col=[],info=[],indices=[]
    let last
    for(const d of [-1.013,-.987,-.926,-.65,-.21,0,.21,.65,.926,.987,1.013]){
      const k=[pos.length/3,rows]
      path.forEach((r,i)=>{
        const w=(1-smooth(.045,.88,r.water))*r.width
        const verge=r.trail*r.softness*(.101*sin(r.s*.419+2*d)+.035*cos(r.s*1.71-.87*d))
        const x=d*w+verge*d**4*(1-r.water),y=r.y+r.bank*x-.053*d*d-.105*(abs(d)>1)-r.water*r.water*1.86
        pos.push(x+r.x,y,-i)
        tex.push(x,trim+i)
        const shade=1-.058*noise(r.s*.083+1.2*d)
        col.push(shade,.05+.95*r.line,.024+.976*r.boardwalk)
        info.push(d,trim+i,r.trail)
      })
      if(last)stitch(indices,last,k)
      last=k
    }
    const road=finish(pos,tex,col,info,indices,mats.road)
    meshes.push(road)
  }
  // Intersect each prop centre with the triangles actually drawn. The
  // graded ribbon can bend between two columns at different row spacings.
  // Bilinear profile heights there would float above the diagonal of a cut.
  const geometry=meshes[0].geometry
  const ground=geometry.attributes.position.array,index=geometry.index.array
  function surface(r,off,north=0,x=coastX(r,off),slope=null){
    if(slope){slope[0]=0;slope[1]=0}
    if(sea)return coastGround(r,off,field)
    const side=off<0?-1:1,t=clamp((r.s-start+north)/rows)
    let i=side<0?0:profile.length,j=i+profile.length-1
    while(j-i>1){
      const m=(i+j)>>1,[first,n]=columns[m]
      const q=t*n,a=min(floor(q),n-1),k=3*(first+a)
      if(side*(mix(ground[k],ground[k+3],q-a)-x)>0)j=m
      else i=m
    }
    const left=columns[i][1],right=columns[j][1],first=strips[i]
    const mid=floor(left*t)+floor(right*t)
    // A stitched pair differs in resolution by at most 2:1.
    const stop=first+3*min(left+right,mid+3)
    const z=-rows*t
    for(let q=first+3*max(0,mid-3);q<stop;q+=3){
      const a=3*index[q],b=3*index[q+1],c=3*index[q+2]
      const dx=ground[b]-ground[a],dz=ground[b+2]-ground[a+2]
      const ex=ground[c]-ground[a],ez=ground[c+2]-ground[a+2]
      const det=dx*ez-dz*ex
      if(abs(det)<1e-7)continue
      const X=x-ground[a],Z=z-ground[a+2],u=(X*ez-Z*ex)/det,v=(Z*dx-X*dz)/det
      if(u<-.0001||v<-.0001||u+v>1.0001)continue
      const dy=ground[b+1]-ground[a+1],ey=ground[c+1]-ground[a+1]
      if(slope){slope[0]=(dy*ez-dz*ey)/det;slope[1]=(dy*ex-dx*ey)/det}
      return ground[a+1]+u*dy+v*ey
    }
    return coastGround(r,off,field)
  }
  // Contact shade survives outside the dynamic 46 m shadow frustum.
  // The colour buffer is still private to this chunk, before first upload.
  const tone=meshes[0].geometry.attributes.color.array
  surface.shade=(r,off,radius,amount)=>{
    if(sea)return
    const h=abs(off)-r.width,y=r.s-start
    const first=off>0?profile.length:0
    for(let k=0;k<profile.length;k++){
      const dx=profile[k]-h
      if(dx>radius)break
      if(dx< -radius)continue
      const [begin,n]=columns[first+k]
      const lo=max(1,floor((y-radius)*n/rows)),hi=min(n-1,Math.ceil((y+radius)*n/rows))
      for(let j=lo;j<=hi;j++){
        const dz=j*rows/n-y
        const occlusion=max(0,1-(dx*dx+dz*dz)/(radius*radius))
        const index=(begin+j)*3
        tone[index]=tone[index+1]=tone[index+2]=min(tone[index],1-amount*occlusion)
      }
    }
  }
  meshes[0].userData.lod=shoreDetail(meshes[0],columns,sea,rows)
  return {meshes,path,sea,surface}
}
