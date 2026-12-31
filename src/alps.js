import {bindSeal} from './landscape/aggregate.js'
import {passDetail} from './passDetail.js'
import * as T from 'three'
import {cos,sin,TAU,min,max,clamp,mix,abs,smooth,floor,rng,hash,noise,damp} from './route.js'
import {shoulder,markerStone,metalGLSL,curbGLSL,edgeSection} from './roadside.js'
import {signsAlong} from './markers.js'
import {Forest} from './forest.js'
import {PassRange,passAir,farDepth} from './passV1Range.js'
import {repairs,pave,roadUnits,pavedNormals} from './passV1Paving.js'
import {gallery,portalDepth,buildGallery,supports,concreteGLSL,concreteLight,paveTrim,shedUnits} from './passV1Gallery.js'
import {bankGLSL,bankVertex,bankNormals,banks,vergePalette,poolSkyline} from './passV1Verge.js'
import {RockContact} from './passRock.js'
import {Descent,point} from './descent.js'
import {V,paint,Model} from './models.js'

// Raw geo data stays local. The same road and relief serve both seasons.
import {asset as url} from './assets.js'
import {binaryAsset} from './binary.js'
const binary=name=>binaryAsset('bernard/'+name)
async function tex(name,geo=false,linear=false){
  const texture=await new T.TextureLoader().loadAsync(url((geo?'bernard/':'art/')+name))
  if(geo)texture.flipY=false
  else texture.wrapS=texture.wrapT=T.RepeatWrapping
  if(!linear)texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=geo?2:6
  return texture
}

export async function loadAlps(root,art){
  const [path,mesh,albedo,solar,ice,frost,crag,cement,gravel,range,ridgeLight,soil,slab,slabN,detail]=await Promise.all([
    binary('road.bin'),binary('relief.bin'),tex('albedo.jpg',true),tex('solar.jpg',true,true),
    tex('snow_02_Diffuse.jpg'),tex('snow_02_nor_gl.jpg',false,true),
    tex('marble_cliff_06_Diffuse.jpg'),tex('concrete_wall_004_Diffuse.jpg'),tex('gray_rocks_Diffuse.jpg'),
    binary('passV1Range.bin'),tex('passV1Light.jpg',true,true),tex('passV1Soil.jpg',true,true),
    tex('passV1Stone.jpg'),tex('passV1StoneNormal.jpg',false,true),binary('pass-detail.bin')])
  return new Alps(root,new Descent(new Float32Array(path)),mesh,{...art,albedo,solar,ice,frost,crag,cement,gravel,range,ridgeLight,soil,slab,slabN,detail})
}

const terrainGLSL=`
  vec2 coord=vMapUv;
  vec3 photo=texture2D(map,coord).rgb;
  vec3 lightmap=texture2D(solar,coord).rgb;
  vec2 slope=(lightmap.gb*255.-128.)/126.;
  vec3 geomN=normalize(localN);
  vec3 bakedN=normalize(vec3(slope.x,sqrt(max(.018,1.-dot(slope,slope))),slope.y));
  vec3 n=normalize(mix(geomN,bakedN,.94*smoothstep(6.,95.,landInfo.y)));
  float horizon=length(vViewPosition);
  float distant=smoothstep(380.,2400.,horizon);
  float closeRange=1.-smoothstep(12.,162.,horizon);
  float rise=1.-n.y;
  float altitude=smoothstep(49.,396.,pGeo.y);
  float cavity=smoothstep(.732,.987,landInfo.x);
  float openness=landInfo.z;
  float shadow=smoothstep(.44,.97,openness);
  float luma=dot(photo,vec3(.28,.54,.18));
  vec2 q=vec2(pGeo.x-.382*pGeo.z,.57*pGeo.x+pGeo.z);
  vec2 dip=vec2(.039*pGeo.y,.86*pGeo.y);
  vec3 bands=texture2D(crag,(q+dip)*.00281).rgb;
  vec3 seam=texture2D(crag,vec2(q.x+.38*q.y,pGeo.y-.21*q.x)*.0143+.23*bands.gb).rgb;
  vec3 weight=pow(abs(n),vec3(4.));
  weight/=max(.001,dot(weight,vec3(1.)));
  vec3 a=pGeo*.087;
  a.y+=.293*a.z+.127*a.x;
  a+=vec3(seam.r,bands.b,seam.g)*.37;
  vec3 mineral=texture2D(crag,a.zy).rgb*weight.x
        +texture2D(crag,a.xz).rgb*weight.y+texture2D(crag,a.xy).rgb*weight.z;
  vec3 sod=texture2D(meadow,pGeo.xz*.237).rgb;
  vec3 gravel=texture2D(talus,(q+dip*.34)*.278).rgb;
  float grain=dot(mineral,vec3(.29,.54,.17));
  float wash=texture2D(meadow,q.yx*.029+bands.rg*.33).g;
  float organic=smoothstep(.011,.119,photo.g-photo.b+.047*wash);
  float crack=clamp(1.37*bands.r+.891*seam.r+.53*grain-.264,0.,1.);
  float textureGrain=smoothstep(.065,.391,grain+.35*gravel.g);
  float grassLum=.48*sod.r+.34*sod.g+.18*sod.b;
  vec3 stone=mix(mineral,vec3(grain*.888,grain*.927,grain*.968),.773);
  stone*=.355+.661*bands.g+.49*seam.r+.42*textureGrain;
  vec3 granite=mix(vec3(luma*.849,luma*.865,luma*.921),photo,.273);
  stone=mix(stone,granite*.861,(1.-closeRange)*.633);
  float exposed=rise+.113*(1.-organic)+.093*altitude+.196*(.52-crack)+.093*(.51-textureGrain);
  float bedrock=smoothstep(.212,.427,exposed);
  float haze=smoothstep(35.,360.,horizon);
  // Sub-four-metre structure from the 2023 SWISSIMAGE survey. The
  // main road survey is authoritative inside its transformed verges.
  vec2 location=pGeo.xz+vec2(960.,2800.);
  vec2 boundary=min(location,vec2(2400.,3200.)-location);
  float surveyBlend=smoothstep(12.,136.,min(boundary.x,boundary.y))
    *smoothstep(5.,14.,landInfo.y);
  vec3 measure=texture2D(passSoil,location/vec2(2400.,3200.)).rgb;
  float residual=(measure.g-.50)*surveyBlend;
  float gritClass=clamp((measure.b-measure.g)*2.704+.29,.0,1.);
  float rockClass=clamp((measure.r-measure.g)*2.78+.5,.0,1.);
  vec3 land=vec3(0.);
  float contactFace=.0;
  float exposure=0.,face=0.,sunlit=0.,cliff=0.,contact=0.;
  if(snow<1.){
    // The orthophoto already contains strong cast shadows. Recover a local
    // reflectance estimate from a 25 m neighbourhood, then apply the DEM
    // horizon and sunlight once. Leave sharp changes in actual cover intact.
    vec3 region=textureLod(map,coord,2.64).rgb;
    float avg=dot(region,vec3(.28,.54,.18));
    float photoDetail=clamp((luma+.068)/(avg+.068),.53,1.64);
    exposure=smoothstep(.012,.257,avg);
    float plant=smoothstep(.063,.411,(photo.g-photo.b)/(.039+luma));
    float treeline=smoothstep(-59.,249.,pGeo.y);
    face=smoothstep(-.53,.72,n.x-.48*n.z);
    sunlit=clamp(dot(n,normalize(vec3(-1.,.97,-.5))),0.,1.);

    // Project the mountain and the road cut onto the same dipping plane
    // so the inclination of the strata continues through each cliff.
    vec2 strike=vec2(pGeo.x-.583*pGeo.z,pGeo.y+.287*pGeo.z-.139*pGeo.x);
    vec3 fault=passSample(passFault,strike*vec2(.00226,.0094)+.089*bands.rg);
    vec3 fracture=passSample(crag,strike*vec2(.0112,.034)+.047*fault.rb+.084*seam.rg);
    vec2 hillside=vec2(pGeo.x+.37*pGeo.z-.19*pGeo.y,pGeo.z-.31*pGeo.x+.52*pGeo.y);
    vec3 tufts=passSample(passGroves,hillside*.00326+bands.rg*.078);
    vec3 brush=passSample(passGroves,vec2(hillside.y,-hillside.x)*.01157+seam.rg*.133);
    vec3 grit=passSample(talus,hillside*.02641+.19*tufts.gb);
    float gritValue=dot(grit,vec3(.28,.54,.18));
    float fold=clamp((fault.g-.14)*3.7+(fracture.g-.228)*1.27+(seam.r-.32)*.83,-.74,.86);
    float clump=clamp((brush.r-.46)*1.15+(tufts.r-.46)*.81,-.59,.54);
    float soil=clamp(.51+(tufts.g-.398)*.67+(wash-.131)*.97+.51*(brush.b-.418),0.,1.);
    float hummock=clamp(.78*clump+1.25*(gritValue-.181)+.39*(grain-.243),-.55,.62);
    float bareSlope=rise+.048*altitude+.072*(1.-plant)+.108*(.51-soil)+.07*(.56-cavity)-.128*fold;
    cliff=smoothstep(.177,.454,bareSlope);
    float scree=smoothstep(.16,.363,bareSlope+.42*(gritValue-.176)+.119*(.48-tufts.r));
    // Smooth crops, rocky gullies, and narrow veins of bedrock are
    // distinguished even on a shallow slope, where normal alone fails.
    float flake=smoothstep(.29,.82,rockClass+.47*gritClass+.13*residual);
    scree=mix(scree,max(scree*.51,flake),.88*surveyBlend);
    cliff=mix(cliff,max(cliff*.55,smoothstep(.42,.92,rockClass+.39*rise)),.64*surveyBlend);
    scree*=.117+.883*smoothstep(-48.,402.,pGeo.y);

    // Late-season grass bleaches first on open shoulders. Moist gullies
    // and the woodland below the tree line keep scattered cool greens.
    float dry=smoothstep(.137,.976,.505*altitude+.177*treeline+.129*cavity+.147*face
                    +.47*(soil-.5)+.324*(tufts.b-.42)-.17*plant);
    vec3 field=mix(vec3(.112,.147,.047),vec3(.29,.218,.073),dry);
    field=mix(field,vec3(.401,.323,.161),.57*dry*smoothstep(.48,.862,tufts.b+.27*gritValue));
    float timber=(1.-treeline)*smoothstep(.32,.82,plant*.49+tufts.g*.73+(1.-exposure)*.39);
    field=mix(field,vec3(.041,.077,.032),timber*.873);
    field*=clamp(.608+grassLum*2.13+wash*.79+.55*(soil-.5)+.72*hummock,.35,1.63);
    float drains=smoothstep(.18,.61,tufts.g+.26*brush.b-.71*rise+.33*(n.z-.25*n.x));
    field*=mix(vec3(.773,.883,.676),vec3(1.013,.984,1.043),drains*.72+.28*soil);
    field*=mix(vec3(.71,.86,.62),vec3(1.062,1.026,1.01),.54*shadow+.46*cavity);
    field*=1.+.143*sunlit*treeline*closeRange;

    // Mip-filtered talus, bedding and fractures read at different ranges.
    float warm=clamp(.454*altitude+.306*face+.31*fold+.26*(tufts.b-.4),.0,1.);
    vec3 quartz=mix(vec3(.218,.222,.232),vec3(.284,.248,.189),warm);
    quartz*=clamp(.781+.878*grain+.649*fold+.206*hummock,.362,1.628);
    vec3 shingle=mix(vec3(.174,.173,.169),vec3(.245,.205,.141),dry);
    shingle*=clamp(.613+.93*gravel.r+1.12*gritValue+.42*clump+.23*fold,.327,1.61);
    land=mix(field,shingle,scree*.82);
    land=mix(land,quartz,cliff);
    float verge=1.-smoothstep(3.48,4.214+wash*3.32,landInfo.y);
    land=mix(land,mix(gravel*.748,field,.367),verge*smoothstep(.64,.917,n.y));
    land*=mix(.628,1.067,cavity)*mix(.721,1.061,shadow);
    float coarse=smoothstep(17.,164.,horizon);
    float reliefTint=.378+.76*exposure;
    // Preserve broad valley shadows separately from the small-scale cuts.
    float valley=smoothstep(.026,.219,avg*(.73+.27*shadow));
    float basin=coarse*(1.-valley)*.226;
    float bank=(1.-coarse)*(1.-sunlit)*(.048+.169*smoothstep(.034,.251,rise));
    vec3 tint=mix(photo,vec3(1.18,1.036,.75)*luma,dry*.757);
    tint=mix(tint,luma*vec3(.944,.972,1.),cliff*.588);
    land=mix(land,tint,.392*haze);
    land*=mix(1.,reliefTint*(.274+.726*photoDetail),.885*coarse);
    land*=mix(1.,.754+.267*sunlit+.118*shadow,coarse)*(1.-basin-bank);
    // Local ridges in the 4 m DEM retain their directional light at range.
    vec2 wideN=(textureLod(solar,coord,3.).gb*255.-128.)/126.;
    vec2 detailN=slope-wideN;
    float facets=clamp(dot(detailN,vec2(-1.21,-.603)),-.34,.34);
    // Sample a 23 m cross-section in the sun direction. Normal divergence
    // distinguishes a protruding spur from the adjacent shaded gully.
    vec2 stepUV=vec2(.00102,-.000319);
    vec2 lee=textureLod(solar,coord+stepUV,1.22).gb;
    vec2 windward=textureLod(solar,coord-stepUV,1.22).gb;
    float ridge=clamp(dot(lee-windward,vec2(2.16,1.08)),-.47,.36);
    float detail=(facets*(.53+.68*cliff)+ridge*(.414+.54*cliff))*coarse;
    land*=1.+clamp(detail,-.58,.76);
    float pockets=smoothstep(.402,.744,.42*tufts.b+.58*brush.g-.39*fold-.16*clump);
    land*=1.-.472*pockets*(.51+.49*cliff);
    float slabs=smoothstep(.243,.633,.23+fold*.538+.51*tufts.r);
    float joint=1.-smoothstep(.259,.552,.96*fracture.g+.82*fault.r+.36*seam.g);
    float stratum=smoothstep(.07,.289,rise+.031*altitude-.18*soil);
    land*=1.+stratum*(.193+.807*coarse)*(.413*slabs-.316*joint);
    // Fine grain on the cut must stay put at grazing incidence.
    float closeWall=(1.-coarse)*smoothstep(.26,.691,rise);
    vec3 brokenFace=vec3(.169,.176,.185)+vec3(.07,.042,.003)*altitude;
    brokenFace*=clamp(.113+2.071*grain+.881*gravel.g+.773*gritValue+.431*fold,.272,1.69);
    land=mix(land,brokenFace,closeWall*.614);
    vec2 groundUV=(pGeo.xz-contactOrigin.xy)*contactOrigin.z;
    float footing=texture2D(contactMap,groundUV).r*(1.-smoothstep(122.,180.,horizon));
    land*=1.-footing*(.58+.32*smoothstep(14.,49.,horizon));
    land*=mix(1.,clamp(1.+residual*(2.54+.62*cliff),.16,1.97),.81);
    contact=.47*gritValue+.29*brush.r+.21*fracture.r+.19*seam.r+.51*residual;
    contactFace=smoothstep(.089,.344,rise)*(1.-smoothstep(8.,24.,landInfo.y));
    if(horizon<156.){
      // Keep the near-vertical road cut in register with adjacent exposed
      // sections of the DEM, where a top-down survey stretches badly.
      vec3 rockPoint=pGeo;
      rockPoint.y+=.287*pGeo.z-.139*pGeo.x;
      vec3 sheet=rockPoint*vec3(.108,.162,.137)+.049*sin(.37*rockPoint.yzx+.08*rockPoint);
      vec3 wall=texture2D(passSlab,sheet.zy).rgb*weight.x
               +texture2D(passSlab,sheet.xz).rgb*weight.y
               +texture2D(passSlab,sheet.xy).rgb*weight.z;
      float white=dot(wall,vec3(.291,.563,.146));
      vec3 bankStone=mix(vec3(1.045,.954,.869)*white,wall,.21);
      bankStone*=clamp(.431+.991*grain+.838*gritValue,.39,1.18);
      contactFace*=1.-smoothstep(81.,151.,horizon);
      land=mix(land,bankStone,contactFace*.792);
    }else contactFace=.0;
  }
  float cloud=.37*sin(.0047*pGeo.x-.0028*pGeo.z)+.484*cos(.0031*pGeo.z+.0062*pGeo.y)
    +.276*sin(.007*pGeo.z+.0057*pGeo.x)+.13*cos(.016*pGeo.x-.0049*pGeo.y);
  float shaft=smoothstep(-.34,.43,cloud+.053*crack);
  float windward=cloudDeck(pGeo)*smoothstep(110.,469.,horizon);
  float sunPatch=mix(1.,.693+.423*shaft,haze)*(1.-windward*.917);
  // Wind-scoured faces stay bare in winter. Vary deposition along gullies
  // instead of fading the entire mountainside to a flat sheet of white.
  float winter=max(snow,smoothstep(795.,1260.,pGeo.y-180.*bands.r));
  float thick=1.-smoothstep(.186,.474,rise+.341*(.32-grain)+.297*(.32-bands.r)+.193*(.29-seam.r));
  float grainIce=texture2D(ice,pGeo.xz*.196).r;
  thick=smoothstep(.01,.99,thick+residual*.87-.63*gritClass*surveyBlend*smoothstep(.089,.354,rise));
  vec3 drift=vec3(.746,.862,1.063)*(.57+.611*grainIce);
  drift*=mix(.661,1.038,cavity)*(.76+.179*crack+.241*grain+.21*luma);
  vec3 bare=mix(stone*.453,vec3(luma*.43),.24);
  vec3 finish=mix(land,mix(bare,drift,thick)*clamp(1.+residual*(1.51-1.18*thick),.39,1.75),winter);
  diffuseColor.rgb*=finish;

`
const commonV=`
varying vec3 pGeo;
varying vec3 localN;
varying vec3 landInfo;
uniform float snow;
attribute vec3 attributesLand;
`
const commonF=`
varying vec3 pGeo;
varying vec3 localN;
varying vec3 landInfo;
uniform float snow;
uniform sampler2D crag,ice,meadow,talus,solar,frostMap;
`
const mountainSampling=`
uniform sampler2D passGroves,passFault,contactMap,passSoil,passSlab;
uniform vec3 contactOrigin;
// The detail layers are already warped by larger features. Estimate the
// visible footprint after that warp so tiny grains neither crawl in motion
// nor need the full anisotropic filtering used on the survey itself.
vec3 passSample(sampler2D imageMap,vec2 uv){
  vec2 size=vec2(textureSize(imageMap,0));
  vec2 u=dFdx(uv)*size,v=dFdy(uv)*size;
  float lod=.5*log2(max(1.,.813*(dot(u,u)+dot(v,v))));
  return textureLod(imageMap,uv,lod).rgb;
}
`
const contactShade=`
  float eyeDistance=length(vViewPosition);
  vec2 localLightUV=(pGeo.xz-contactOrigin.xy)*contactOrigin.z;
  float treeShadow=texture2D(contactMap,localLightUV).g*(1.-smoothstep(198.,279.,eyeDistance));
  float projected=smoothstep(21.,52.,eyeDistance);
  reflectedLight.directDiffuse*=1.-treeShadow*(.14+.858*projected);
  reflectedLight.directSpecular*=1.-treeShadow*projected;
  reflectedLight.indirectDiffuse*=1.-treeShadow*.256;
`
const shade=`
  float directSun=texture2D(solar,(pGeo.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.)).r;
  reflectedLight.directDiffuse*=directSun;
  reflectedLight.directSpecular*=directSun;
  reflectedLight.indirectDiffuse*=.88+.12*directSun;
`
function surface(maps,season,props,code,after='',vertex='',normals=''){
  const obj=new T.MeshStandardMaterial({roughness:.93,...props})
  obj.customProgramCacheKey=()=>code
  obj.userData.gallery=code===pave||code===concreteGLSL
  obj.onBeforeCompile=shader=>{
    for(const [key,texture] of Object.entries({crag:maps.crag,ice:maps.ice,meadow:maps.grass,talus:maps.gravel,solar:maps.solar,frostMap:maps.frost})){
      shader.uniforms[key]={value:texture}
    }
    if(code===bankGLSL||code===pave){
      shader.uniforms.contactMap={value:maps.rockContact.map}
      shader.uniforms.contactOrigin={value:maps.rockContact.origin}
      shader.fragmentShader='uniform sampler2D contactMap;uniform vec3 contactOrigin;\n'+shader.fragmentShader
    }
    if(code===terrainGLSL){
      shader.uniforms.passGroves={value:maps.groves}
      shader.uniforms.passSoil={value:maps.soil}
      shader.uniforms.passSlab={value:maps.slab}
      shader.uniforms.passFault={value:maps.rock}
      shader.uniforms.contactMap={value:maps.rockContact.map}
      shader.uniforms.contactOrigin={value:maps.rockContact.origin}
      shader.uniforms.ridgeLight={value:maps.ridgeLight}
      shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+farDepth)
      shader.fragmentShader='uniform sampler2D ridgeLight;\n'+passAir+mountainSampling+shader.fragmentShader
        .replace('#include <fog_fragment>',`
          float border=min(min(4000.+pGeo.x,6000.-pGeo.x),min(2000.-pGeo.z,14000.+pGeo.z));
          vec3 regional=texture2D(ridgeLight,(pGeo.xz+vec2(25000.,44000.))/vec2(60000.,70000.)).rgb;
          float blend=1.-smoothstep(50.,337.,border);
          vec3 mountains=mix(gl_FragColor.rgb,rangeTone(pGeo,regional,snow),blend);
          gl_FragColor.rgb=aerialPass(mountains,pGeo,snow);
        `)
    }
    shader.uniforms.snow=season
    shader.vertexShader=commonV+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      landInfo=attributesLand;
      localN=normal;
      pGeo=position;
      ${vertex}`)
    shader.fragmentShader=commonF+shader.fragmentShader.replace('#include <map_fragment>',code)
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+shade+after+
        (code===terrainGLSL||code===bankGLSL||code===pave?contactShade:''))
    if(obj.userData.gallery){
      const vars='varying float vCover,vBore;\n'
      shader.vertexShader=vars+'varying vec4 vShed;attribute vec4 shed;attribute vec2 shelter;\n'+shader.vertexShader
        .replace('pGeo=position;','pGeo=position;vCover=shelter.x;vBore=shelter.y;vShed=shed;')
      // Opaque geometry writes coverage into the otherwise unused alpha
      // of the HDR target. Keep MSAA subpixel coverage at pillar edges.
      shader.fragmentShader=vars+shedUnits+shader.fragmentShader
        .replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.a=1.-clamp(vCover,0.,1.);')
    }
    if(normals)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',normals)
  }
  return obj
}

const floats=(a,n)=>new T.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),n)
function add(parent,geo,mat,cast=false,receive=true){
  const mesh=new T.Mesh(geo,mat);parent.add(mesh)
  mesh.castShadow=cast;mesh.receiveShadow=receive
  return mesh
}

// Each tile stores just the samples needed for its distance to the road.
// Keep the actual rendered vertices for placing trees and rock outcrops.
function relief(parent,buffer,mat){
  const view=new DataView(buffer),tiles=[]
  let off=0
  while(off<buffer.byteLength){
    const len=i=>view.getUint32(off+4*i,true)
    const x=len(0),y=len(1),n=len(2),faces=len(3)
    if(n>65535||!n||faces>n*3)throw Error('Bad terrain tile')
    off+=16
    const p=new Float32Array(n*3),norm=new Float32Array(n*3)
    const uv=new Float32Array(n*2),info=new Float32Array(n*3)
    const loc=new Uint16Array(buffer,off,n*3),attrib=new Uint8Array(buffer,off+n*6,n*4)
    off+=n*10
    const tri=new Uint16Array(buffer,off,faces*3)
    off+=faces*6
    for(let i=0;i<n;i++){
      const j=i*3,k=i*4,u=x+loc[j],v=y+loc[j+1]
      p[j]=u*2-3999;p[j+1]=loc[j+2]/16-2000;p[j+2]=1999-2*v
      uv[i*2]=(u+.5)*.0002;uv[i*2+1]=(v+.5)*.000125
      const nx=(attrib[k]-128)/54,nz=(attrib[k+1]-128)/54,il=1/Math.sqrt(1+nx*nx+nz*nz)
      norm[j]=nx*il;norm[j+1]=il;norm[j+2]=nz*il
      info[j]=attrib[k+2]/255;info[j+1]=attrib[k+3]
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',floats(p,3));geo.setAttribute('normal',floats(norm,3))
    geo.setAttribute('uv',floats(uv,2));geo.setAttribute('attributesLand',floats(info,3))
    geo.setIndex(new T.BufferAttribute(tri,1))
    const tile=add(parent,geo,mat)
    tiles.push(tile)
  }
  return tiles
}

function roadMaterial(maps,season){
  const mat=surface(maps,season,{map:maps.pavement,normalMap:maps.normal,normalScale:new T.Vector2(.24,.24),
    roughness:.8,side:T.DoubleSide},pave,paveTrim,'',pavedNormals)
  const compile=mat.onBeforeCompile,repairMap=repairs()
  mat.customProgramCacheKey=()=>maps.seal?'alpine-pavement-stone':'alpine-pavement'
  mat.onBeforeCompile=shader=>{
    compile(shader)
    bindSeal(shader,maps.seal)
    shader.uniforms.repairMap={value:repairMap}
    shader.fragmentShader=roadUnits+shader.fragmentShader
      .replace('gl_FragColor.a=1.-clamp(vCover,0.,1.);',
        'gl_FragColor.a=lensWet>.024&&vCover<.015?-lensWet:1.-clamp(vCover,0.,1.);')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.846,.294,bitumen);')
  }
  return mat
}

// Extrude a section parallel-transported along the real 3D road. Keep each
// strip short enough for frustum culling even in the gallery.
function strip(parent,path,profile,mat,cast=false,cap=false){
  const p=[],uv=[],info=[],ix=[],shelter=[],shed=[]
  const cols=profile.length
  for(let i=0;i<path.length;i++){
    const r=path[i],s=r.s
    const band=mat.userData.gallery?gallery(r):null
    for(let c=0;c<cols;c++){
      const [off,h,u,v,aux=0,alt=s,z=r.width]=profile[c](r)
      p.push(...point(r,off,h));uv.push(u,v)
      info.push(aux,alt,z)
      if(mat.userData.gallery){
        const bore=r.gallery>1?.192+.808*smooth(0.,20.,r.portal):0
        shelter.push(+!!r.gallery,bore)
        shed.push(band?.sill??.63,band?.pitch??6,r.dn,r.dx)
      }
      if(c&&i){
        const a=i*cols+c
        ix.push(a-cols-1,a-cols,a-1,a-1,a-cols,a)
      }
    }
  }
  if(cap){
    const end=(path.length-1)*cols
    for(let i=1;i<cols-1;i++)ix.push(0,i+1,i,end,end+i,end+i+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',floats(p,3));geo.setAttribute('uv',floats(uv,2))
  geo.setAttribute('attributesLand',floats(info,3))
  if(mat.userData.gallery){
    geo.setAttribute('shelter',floats(shelter,2));geo.setAttribute('shed',floats(shed,4))
  }
  geo.setIndex(ix);geo.computeVertexNormals()
  return add(parent,geo,mat,cast)
}

function pavement(parent,path,mats,forest){
  const deck=[-1,-.96,0,.96,1].map(d=>r=>{
    const x=d*r.width
    return [x,-.032*d*d,x/3.2,r.s/3.2,x]
  })
  strip(parent,path,deck,mats.road)
  banks(parent,path,mats,forest,strip)
}

// Batches let the metalwork cast real shadows without a draw per bolt.
class Instances{
  constructor(parent,materials){this.parent=parent;this.mats=materials;this.batches=new Map()}
  add(name,r,side,h,w,t,d,tint,rot=0){
    const o=new T.Object3D()
    o.position.fromArray(point(r,side,h))
    o.rotation.set(r.pitch,r.yaw+rot,0,'YXZ')
    o.scale.set(w,t,d);o.updateMatrix()
    if(!this.batches.has(name))this.batches.set(name,[])
    this.batches.get(name).push([o.matrix,tint])
  }
  finish(){
    for(const [key,items] of this.batches){
      const inst=new T.InstancedMesh(this.mats[key].userData.shape||this.mats.cube,this.mats[key],items.length)
      items.forEach(([matrix,col],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,paint(col))})
      inst.castShadow=key!=='lamp';inst.receiveShadow=true
      inst.computeBoundingSphere();this.parent.add(inst)
    }
  }
}

function structures(parent,path,mats,survey){
  const items=new Instances(parent,mats)
  // Truncate at actual changes of construction type.
  let first=0
  for(let i=1;i<path.length;i++){
    const r=path[i],previous=gallery(path[i-1])
    if(i+1<path.length&&previous===gallery(r))continue
    const sub=path.slice(first,i+1),covered=!!previous
    first=i
    if(covered){
      buildGallery(parent,sub,previous,items,mats,survey,strip)
    }else{
      for(const sign of [-1,1]){
        let begin=0
        for(let i=0;i<sub.length-1;){
          const style=shoulder(survey,sub[i],sign)
          begin=i
          do{i++}while(i<sub.length-1&&shoulder(survey,sub[i],sign)===style)
          const piece=sub.slice(begin,i+1)
          edgeSection(parent,piece,sign,style,items,mats,survey,strip)
        }
      }
    }
  }
  signsAlong(parent,path,items,mats)
  items.finish()
}
function matsFor(maps,season){
  const steel=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.61,metalness:.14})
  const cube=new T.BoxGeometry()
  return {
    cube,steel,granite:markerStone(maps,season),structure:new T.MeshStandardMaterial({roughness:.85}),lamp:new T.MeshBasicMaterial({color:new T.Color(1.48,1.42,1.29)}),
    earth:surface(maps,season,{map:maps.albedo,side:T.DoubleSide},terrainGLSL,`
      vec3 bounced=mix(vec3(.995,.958,.872),vec3(.759,.894,1.062),winter);
      reflectedLight.indirectDiffuse*=bounced*(.533+.574*openness+.089*altitude);
      reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.572,.729,.855),windward);
      float grazing=smoothstep(-.047,.278,dot(n,normalize(vec3(-1.,.97,-.5))));
      reflectedLight.directDiffuse*=sunPatch*(1.023-.164*winter+.13*distant)*(.126+.874*grazing);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.376,.296,.212)*contactFace*(1.-winter);
      vec3 bounce=mix(vec3(1.126,1.033,.894),vec3(.726,.829,1.07),1.-openness);
      float skylight=(.026+.061*altitude+.044*face+.05*exposure)*(1.-.84*sunlit*directSun);
      skylight*=.832+.168*exposure;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounce*skylight*(1.-winter);
    `,'',`
      vec3 grainN=texture2D(frostMap,pGeo.xz*.18).xyz*2.-1.;
      vec3 bumpN=normalize(n+vec3(grainN.x,0.,grainN.y)*(.061+.187*thick*winter));
      normal=normalize(mat3(viewMatrix)*bumpN);
      float depth=(.44*grain+.35*gravel.r+.21*grassLum)*(1.-thick*winter);
      vec3 aX=dFdx(-vViewPosition),aY=dFdy(-vViewPosition);
      vec3 aU=cross(aY,normal),aV=cross(normal,aX);
      float area=dot(aX,aU);
      vec3 gradient=sign(area)*(aU*dFdx(depth)+aV*dFdy(depth));
      vec3 terrainBump=(.036+.126*bedrock)*gradient/max(.000001,abs(area));
      terrainBump*=inversesqrt(1.+13.2*dot(terrainBump,terrainBump));
      normal=normalize(normal-terrainBump*(1.-haze));
      if(snow<1.){
        vec3 slopeDetail=sign(area)*(aU*dFdx(contact)+aV*dFdy(contact))/max(.000001,abs(area));
        float relief=(.246+.516*cliff)*smoothstep(5.,37.,horizon);
        slopeDetail*=inversesqrt(1.+17.*dot(slopeDetail,slopeDetail));
        normal=normalize(normal-slopeDetail*relief*(1.-winter));
      }
    `),
    road:roadMaterial(maps,season),
    bank:surface(maps,season,{map:maps.ice,side:T.DoubleSide},bankGLSL,'',bankVertex,bankNormals),
    verge:vergePalette(maps,season),
    cement:surface(maps,season,{map:maps.cement,side:T.DoubleSide},concreteGLSL,concreteLight),
    support:supports(maps),
    wire:new T.MeshStandardMaterial({color:0x363331,roughness:.674,side:T.DoubleSide}),
    curb:surface(maps,season,{map:maps.cement,side:T.DoubleSide},curbGLSL),
    rail:surface(maps,season,{map:maps.cement,side:T.DoubleSide,roughness:.382,metalness:.28},metalGLSL)
  }
}

export class Alps{
  constructor(parent,route,mesh,maps){
    this.route=route;this.parent=parent
    this.season={value:0};this.art=maps
    const mats=this.mats=matsFor(maps,this.season)
    this.tiles=relief(parent,mesh,mats.earth)
    this.horizon=new PassRange(parent,maps.range,maps.ridgeLight,this.season)
    this.forest=new Forest(this.tiles,parent,maps,this.season,route)
    this.detail=passDetail(this.tiles,maps.detail)
    mats.verge.pool.uniforms.crest.value=poolSkyline(this.tiles,route.sample(748))
    maps.rockContact=new RockContact(this.forest.sets,this.forest.villages)
    this.blocks=[]
    for(let start=0;start<route.length;start+=240){
      const length=min(240,route.length-start)+1
      const mid=route.sample(start+floor(length*.5),true,true)
      const block=new T.Group()
      block.visible=false
      parent.add(block)
      this.blocks.push({block,start,length,centre:V(mid.x,mid.y,mid.z)})
    }
  }
  // The survey and ride physics are resident. Construct each 240 m road
  // section once, retaining the same triangle positions and random seeds.
  pave(row){
    if(row.ready)return
    const {block,start,length}=row
    const path=Array.from({length},(_,i)=>this.route.sample(start+i,true,true))
    for(const item of path)item.portal=portalDepth(item,this.forest.survey)
    pavement(block,path,this.mats,this.forest)
    structures(block,path,this.mats,this.forest.survey)
    row.ready=true
  }
  stage(position,queue,ren){
    const rows=this.blocks.filter(row=>!row.ready&&row.centre.distanceToSquared(position)<1340*1340)
      .sort((a,b)=>a.centre.distanceToSquared(position)-b.centre.distanceToSquared(position))
    const maps=['soil','albedo','ridgeLight','solar','slabN','slab','ice','frost','crag','cement','gravel']
      .map(key=>this.art[key])
    queue.prepare('pass',ren,maps,rows,row=>this.pave(row))
  }
  update(ride,cam,time,dt,menu){
    const to=+ride.route.snow
    this.mats.verge.pool.uniforms.clock.value=time
    this.detail(cam,cam.userData.pixels||1200)
    this.horizon.update(cam)
    this.art.rockContact.update(cam)
    let next,closest=1690*1690
    for(const row of this.blocks){
      const distance=row.centre.distanceToSquared(cam.position)
      row.block.visible=distance<1340*1340
      if(row.ready)continue
      if(row.block.visible)this.pave(row)
      else if(distance<closest){next=row;closest=distance}
    }
    if(next)this.pave(next)
    this.forest.update(cam)
    this.forest.villages.update(cam)
    this.season.value=menu||dt===0?to:damp(this.season.value,to,2,dt)
  }
}
