import * as T from 'three'
import {cos,sin,TAU,min,max,clamp,mix,abs,smooth,floor,rng,hash,noise,damp} from './route.js'
import {shoulder,markerStone,granitePost} from './roadside.js'
import {signsAlong} from './markers.js'
import {Forest} from './forest.js'
import {RockContact} from './passRock.js'
import {Descent,point} from './descent.js'
import {V,paint,Model} from './models.js'

// Raw geo data stays local. The same road and relief serve both seasons.
import {asset as url} from './assets.js'
async function binary(name){
  const r=await fetch(url('bernard/'+name))
  if(!r.ok)throw Error(name+' missing')
  const buffer=await r.arrayBuffer()
  const head=new Uint8Array(buffer,0,2)
  if(head[0]!==31||head[1]!==139)return buffer
  const plain=new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(plain).arrayBuffer()
}
async function tex(name,geo=false,linear=false){
  const texture=await new T.TextureLoader().loadAsync(url((geo?'bernard/':'art/')+name))
  if(geo)texture.flipY=false
  else texture.wrapS=texture.wrapT=T.RepeatWrapping
  if(!linear)texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=geo?2:6
  return texture
}

export async function loadAlps(root,art){
  const [path,mesh,albedo,solar,ice,frost,crag,cement,gravel]=await Promise.all([
    binary('road.bin'),binary('relief.bin'),tex('albedo.jpg',true),tex('solar.jpg',true,true),
    tex('snow_02_Diffuse.jpg'),tex('snow_02_nor_gl.jpg',false,true),
    tex('marble_cliff_06_Diffuse.jpg'),tex('concrete_wall_004_Diffuse.jpg'),tex('gray_rocks_Diffuse.jpg')])
  return new Alps(root,new Descent(new Float32Array(path)),mesh,{...art,albedo,solar,ice,frost,crag,cement,gravel})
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
  vec3 land=vec3(0.);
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
    float verge=1.-smoothstep(3.69,4.74+wash*7.1,landInfo.y);
    land=mix(land,gravel*.78,verge*smoothstep(.64,.917,n.y));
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
    contact=.47*gritValue+.29*brush.r+.21*fracture.r+.19*seam.r;
  }
  float cloud=.37*sin(.0047*pGeo.x-.0028*pGeo.z)+.484*cos(.0031*pGeo.z+.0062*pGeo.y)
    +.276*sin(.007*pGeo.z+.0057*pGeo.x)+.13*cos(.016*pGeo.x-.0049*pGeo.y);
  float shaft=smoothstep(-.34,.43,cloud+.053*crack);
  float sunPatch=mix(1.,.563+.593*shaft,haze);
  // Wind-scoured faces stay bare in winter. Vary deposition along gullies
  // instead of fading the entire mountainside to a flat sheet of white.
  float winter=max(snow,smoothstep(795.,1260.,pGeo.y-180.*bands.r));
  float thick=1.-smoothstep(.186,.474,rise+.341*(.32-grain)+.297*(.32-bands.r)+.193*(.29-seam.r));
  float grainIce=texture2D(ice,pGeo.xz*.196).r;
  vec3 drift=vec3(.746,.862,1.063)*(.57+.611*grainIce);
  drift*=mix(.661,1.038,cavity)*(.76+.179*crack+.241*grain+.21*luma);
  vec3 bare=mix(stone*.453,vec3(luma*.43),.24);
  vec3 finish=mix(land,mix(bare,drift,thick),winter);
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
uniform sampler2D passGroves,passFault,contactMap;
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
const shade=`
  float directSun=texture2D(solar,(pGeo.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.)).r;
  reflectedLight.directDiffuse*=directSun;
  reflectedLight.directSpecular*=directSun;
  reflectedLight.indirectDiffuse*=.88+.12*directSun;
`
function surface(maps,season,props,code,after='',vertex='',normals=''){
  const obj=new T.MeshStandardMaterial({roughness:.93,...props})
  obj.customProgramCacheKey=()=>code
  obj.onBeforeCompile=shader=>{
    for(const [key,texture] of Object.entries({crag:maps.crag,ice:maps.ice,meadow:maps.grass,talus:maps.gravel,solar:maps.solar,frostMap:maps.frost})){
      shader.uniforms[key]={value:texture}
    }
    if(code===terrainGLSL){
      shader.uniforms.passGroves={value:maps.groves}
      shader.uniforms.passFault={value:maps.rock}
      shader.uniforms.contactMap={value:maps.rockContact.map}
      shader.uniforms.contactOrigin={value:maps.rockContact.origin}
      shader.fragmentShader=mountainSampling+shader.fragmentShader
    }
    shader.uniforms.snow=season
    shader.vertexShader=commonV+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      landInfo=attributesLand;
      localN=normal;
      pGeo=position;
      ${vertex}`)
    shader.fragmentShader=commonF+shader.fragmentShader.replace('#include <map_fragment>',code)
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+shade+after)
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

const pave=`
  vec2 st=vMapUv;
  vec3 asphalt=texture2D(map,st).rgb;
  vec3 grain=texture2D(map,st.yx*.108).rgb;
  float along=landInfo.y;
  float lateral=landInfo.x;
  float a=abs(lateral),edge=landInfo.z-a,wear=abs(a-landInfo.z*.50);
  vec3 gray=vec3(dot(asphalt,vec3(.257,.636,.107)));
  vec3 pavement=mix(gray,asphalt,.32)*mix(vec3(1.81,1.794,1.79),vec3(1.37,1.486,1.578),vCover)*(1.04+grain.r*1.87);
  float drift=texture2D(talus,st*.047).g;
  float runout=sin(.08*along+lateral)*.073+sin(.021*along+2.)*.117;
  runout+=snow*(sin(.129*along+a*.31)*.068+sin(.042*along+2.3*lateral)*.118+.263*(drift-.23));
  float track=abs(wear-.71+runout);
  pavement*=.87+.16*smoothstep(.09,.43,track);
  float width=max(fwidth(a),.018);
  float line=1.-smoothstep(.051,.051+width,abs(edge-.29));
  float dash=1.-smoothstep(1.93,2.01,abs(mod(along,10.)-5.));
  float lane=1.-smoothstep(.049,.049+width,a);
  float dashPhase=smoothstep(5330.,5550.,along);
  dash=mix(dash,1.,max(dashPhase,smoothstep(.56,.96,sin(.00468*along-1.9))));
  float marking=max(line,dash*lane)*min(1.,.177/width);
  float mottle=texture2D(talus,st*.176+.026*grain.rb).b;
  float apron=1.-smoothstep(.16,.93,edge+mottle*.33);
  float seed=sin(floor((along+11.)/29.)*17.481);
  float striping=1.-smoothstep(.012,.083,abs(mod(along+.083*sin(lateral*4.9)+asphalt.r*.225,29.)-14.5));
  float seam=1.-smoothstep(.015,.062,abs(lateral+seed*1.33+.021*asphalt.r+.16*sin(along*.057)));
  pavement*=1.-.179*striping-.124*apron-.223*seam*smoothstep(.16,.46,mottle);
  pavement*=.878+.462*mottle+.161*drift;
  marking*=.92+.21*drift;
  float grit=texture2D(talus,st).r;
  vec3 white=vec3(.73,.76,.73)*(.87+grit)*smoothstep(.012,.065,asphalt.r);
  pavement=mix(pavement,white,marking);
  pavement=mix(pavement,vec3(.17,.16,.155)*(.44+2.5*grit),1.-smoothstep(.01,.23,edge+grit*.18));
  float cover=snow*(1.-.91*vCover);
  vec3 flakes=texture2D(ice,st*.68).rgb;
  vec3 packed=vec3(.54,.667,.78)*(.55+flakes.r+grit*.21);
  float grooves=1.-smoothstep(.032,.134+grit*.375,track);
  float patches=smoothstep(.06,.643,drift+grit*.43+.187*sin(.168*along+.82*lateral));
  grooves*=.42+.7*patches;
  float iceVeins=texture2D(map,vec2(5.4*st.x+runout,st.y*.42)).r;
  float clearance=grooves*(.327+1.23*iceVeins)+.116*(1.-smoothstep(.16,.96,wear));
  float ridges=(1.-smoothstep(.25,.9,edge))*.14;
  packed+=ridges+.035*cos(91.*lateral)*smoothstep(.24,.59,track)*max(0.,1.-width*14.);
  diffuseColor.rgb*=mix(pavement,mix(packed,pavement,clamp(clearance,0.,1.)),cover);
`

const paveTrim=`
  float tCone=1.-smoothstep(33.,87.,length(vViewPosition));
  float entrance=clamp(vCover,0.,1.);
  float openLight=smoothstep(-4.7,2.8,-landInfo.x)*.88;
  float window=1.-smoothstep(2.32,2.68,abs(mod(landInfo.y+(landInfo.x+4.8)*.5,6.)-3.));
  float lightPatch=.32+openLight*window;
  reflectedLight.directDiffuse*=mix(1.,(1.-vBore)*lightPatch,entrance);
  reflectedLight.directSpecular*=mix(1.,.3,entrance);
  reflectedLight.indirectDiffuse*=mix(vec3(1.),mix(vec3(.34,.38,.45),vec3(.11,.1,.085),vBore),entrance);
  float lamp=pow(.5+.5*cos(landInfo.y*.5235987756),2.);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*entrance*vec3(.34,.273,.156)*(.08+.5*lamp)*tCone;
`
const bankGLSL=`
  float l=texture2D(map,vMapUv*.86).r;
  vec3 shingle=texture2D(talus,vMapUv*1.24).rgb;
  vec3 side=mix(shingle*.73,vec3(.86,.9,1.)*(.53+l*.78),snow);
  diffuseColor.rgb*=side*(.72+.27*landInfo.y);
`
function roadMaterial(maps,season){
  const mat=surface(maps,season,{map:maps.pavement,normalMap:maps.normal,normalScale:new T.Vector2(.24,.24),
    roughness:.8,side:T.DoubleSide},pave,paveTrim)
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
    compile(shader)
    const vars='varying float vCover,vBore;\n'
    shader.vertexShader=vars+'attribute vec2 shelter;\n'+shader.vertexShader.replace('pGeo=position;','pGeo=position;vCover=shelter.x;vBore=shelter.y;')
    shader.fragmentShader=vars+shader.fragmentShader
  }
  return mat
}

// Extrude a section parallel-transported along the real 3D road. Keep each
// strip short enough for frustum culling even in the gallery.
function strip(parent,path,profile,mat,cast=false){
  const p=[],uv=[],info=[],ix=[],shelter=[]
  const cols=profile.length
  for(let i=0;i<path.length;i++){
    const r=path[i],s=r.s
    for(let c=0;c<cols;c++){
      const [off,h,u,v,aux=0,alt=s,z=r.width]=profile[c](r)
      p.push(...point(r,off,h));uv.push(u,v)
      info.push(aux,alt,z)
      shelter.push(+!!r.gallery,+(r.gallery>1))
      if(c&&i){
        const a=i*cols+c
        ix.push(a-cols-1,a-cols,a-1,a-1,a-cols,a)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',floats(p,3));geo.setAttribute('uv',floats(uv,2))
  geo.setAttribute('attributesLand',floats(info,3));geo.setAttribute('shelter',floats(shelter,2))
  geo.setIndex(ix);geo.computeVertexNormals()
  return add(parent,geo,mat,cast)
}

function pavement(parent,path,mats){
  const deck=[-1,-.96,0,.96,1].map(d=>r=>{
    const x=d*r.width
    return [x,-.032*d*d,x/3.2,r.s/3.2,x]
  })
  strip(parent,path,deck,mats.road)
  for(const side of [-1,1]){
    const sequence=[[-.06,-.047,.01],[.12,-.048,.136],[.39,-.068,.29],[.74,-.18,.42],[1.24,-.35,.31],[1.81,-.85,.067],[2.4,-1.52,0]]
    if(side<0)sequence.reverse()
    const profile=sequence.map(([w,h,lift])=>r=>{
      const a=(lift+.027*sin(.42*r.s))*smooth(0,.35,lift)*(!r.gallery?1:0)
      return [(r.width+w)*side,h,w*.49,r.s*.49,a*(1.17+noise(.09*r.s+side)),smooth(-1.5,0,h)]
    })
    strip(parent,path,profile,mats.bank)
  }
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

const concreteGLSL=`
  vec3 cement=texture2D(map,vMapUv).rgb;
  float rain=texture2D(meadow,vMapUv*vec2(.97,.14)).r;
  float lightStrip=1.-smoothstep(.125,.16,abs(landInfo.x-1.17));
  float line=1.-smoothstep(.014,.037,abs(landInfo.x-1.465));
  float wall=1.-smoothstep(3.45,4.48,landInfo.x);
  float low=1.-smoothstep(.13,1.74,landInfo.x);
  float spot=.25+.75*pow(.5+.5*cos(.5235987756*landInfo.y),2.);
  float dark=mix(.75,.12,landInfo.z);
  vec3 shade=mix(vec3(.3,.35,.45),vec3(.54,.35,.23),landInfo.z);
  vec3 mats=cement*vec3(1.33,1.4,1.51)*(.63+rain*2.5);
  mats=mix(mats,vec3(.36,.42,.47),wall*lightStrip)+wall*line*vec3(.39,.22,.06);
  mats*=1.-.38*low;
  diffuseColor.rgb*=mats;
  totalEmissiveRadiance+=mats*shade*(.21+spot*(.22+landInfo.z*.39));
`
const metalGLSL=`
  float f=texture2D(map,vMapUv*.56).r;
  float rib=landInfo.x;
  float age=texture2D(map,vMapUv*vec2(.37,.11)).r;
  float shade=.7+rib*.38;
  vec3 steel=vec3(.46,.5,.544)*shade*(.78+f*.52+age*.41);
  diffuseColor.rgb*=mix(steel,vec3(.87,.94,1.),snow*smoothstep(.71,.95,landInfo.y));
`

function structures(parent,path,mats,survey){
  const items=new Instances(parent,mats)
  const metal=0x808a94,white=0xe1e4df
  // Truncate at actual changes of construction type.
  let first=0
  for(let i=1;i<path.length;i++){
    const r=path[i],previous=path[i-1].gallery
    if(i+1<path.length&&previous===r.gallery)continue
    const sub=path.slice(first,i+1),covered=previous>0
    first=i
    const wall=(section)=>strip(parent,sub,section.map(([d,y,u])=>r=>[
      (r.width+Math.abs(d))*Math.sign(d),y,u*.24,r.s*.24,y,r.s,+(previous===2)
    ]),mats.cement,true)
    if(covered){
      wall([[.52,-1,-1],[.52,.2,.2],[.63,1,1],[.63,4.38,4.38],[.08,4.96,5],
        [-.55,4.96,14.6],[-.55,5.58,15.2],[1.52,5.58,25.5],[1.52,-1,32]])
      if(previous===2)wall([[-.59,5.01,5],[-.59,.31,.31],[-.45,-1,-1]])
      else wall([[-.26,-1,-1],[-.26,.52,.52],[-.87,.52,1.16],[-.87,-1,2.68]])
      const part=(off,y,w,h,mat)=>strip(parent,sub,[[off-w,y],[off-w,y+h],[off+w,y+h],[off+w,y]].map(([x,z])=>r=>[x,z,r.s,x]),mat)
      part(2.44,4.79,.094,.187,mats.steel)
      part(-2.44,4.79,.094,.187,mats.steel)
      part(0,4.79,.16,.19,mats.steel)
      for(const r of sub.slice(0,-1)){
        if(r.s%6===0){
          if(previous===1)items.add('structure',r,-r.width-.46,2.6,.72,5.06,.58,0x9b9c95)
          items.add('structure',r,0,4.88,r.width*2+.6,.29,.37,0x818387)
          items.add('lamp',r,r.width+.41,1.26,.14,.15,.11,0xff9b37)
          items.add('lamp',r,-r.width-.23,.64,.16,.08,.09,0xf4fdf9)
        }
        if(r.s%12===0)for(const d of [-1,1]){
          items.add('structure',r,2.4*d,4.68,.4,.17,2.11,0x403f39)
          items.add('lamp',r,2.4*d,4.585,.318,.038,1.87,0xffdfaa)
        }
      }
    }else{
      for(const sign of [-1,1]){
        let begin=0
        for(let i=0;i<sub.length-1;){
          const style=shoulder(survey,sub[i],sign)
          begin=i
          do{i++}while(i<sub.length-1&&shoulder(survey,sub[i],sign)===style)
          const piece=sub.slice(begin,i+1)
          if(style===2){
            const folded=[[.235,.43,.41],[.19,.49,1.],[.247,.574,.56],[.247,.599,.52],[.19,.68,1.],[.225,.748,.88],[.301,.75,.7]]
            if(sign<0)folded.reverse()
            strip(parent,piece,folded.map(([d,h,rib])=>r=>[(r.width+d)*sign,h,r.s/3.2,h*.4,rib,(h-.43)/.32]),mats.rail,true)
          }
          for(const row of piece.slice(0,-1)){
            const d=row.width
            if(style===1&&row.s%6===3)granitePost(items,row,sign)
            if(style===2&&row.s%4===0)items.add('steel',row,(d+.339)*sign,.195,.099,.975,.105,metal)
            if(row.s%(row.s<3220?72:36)===0&&survey.grade(row.s,sign)<2.75){
              const off=(d+(style===2?.52:.39))*sign
              items.add('structure',row,off,.325,.112,1.315,.134,white)
              items.add('structure',row,off,.909,.117,.245,.138,0x151b25)
              items.add('structure',row,off,1.086,.115,.113,.136,white)
              items.add('lamp',row,off,.913,.061,.127,.141,sign>0?0xff9469:0xecfffe)
            }
            if(row.s%12===0&&style===2){
              items.add('steel',row,(d+.227)*sign,.585,.09,.111,.15,0x34363b)
              items.add('lamp',row,(d+.213)*sign,.592,.075,.074,.161,sign>0?0xff7136:0xe6f6ff)
            }
          }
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
      reflectedLight.indirectDiffuse*=bounced*(.681+.46*openness+.092*altitude);
      reflectedLight.directDiffuse*=sunPatch*(1.021-.074*winter+.09*distant);
      vec3 bounce=mix(vec3(1.126,1.033,.894),vec3(.726,.829,1.07),1.-openness);
      float skylight=(.026+.061*altitude+.044*face+.05*exposure)*(1.-.84*sunlit*directSun);
      skylight*=.832+.168*exposure;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounce*skylight*(1.-winter);
    `,'',`
      vec3 grainN=texture2D(frostMap,pGeo.xz*.18).xyz*2.-1.;
      vec3 bumpN=normalize(n+vec3(grainN.x,0.,grainN.y)*(.137+.182*thick*winter));
      normal=normalize(mat3(viewMatrix)*bumpN);
      float depth=(.44*grain+.35*gravel.r+.21*grassLum)*(1.-thick*winter);
      vec3 aX=dFdx(-vViewPosition),aY=dFdy(-vViewPosition);
      vec3 aU=cross(aY,normal),aV=cross(normal,aX);
      float area=dot(aX,aU);
      vec3 gradient=sign(area)*(aU*dFdx(depth)+aV*dFdy(depth));
      normal=normalize(normal-(.056+.232*bedrock)*(1.-haze)*gradient/max(.000001,abs(area)));
      if(snow<1.){
        vec3 slopeDetail=sign(area)*(aU*dFdx(contact)+aV*dFdy(contact))/max(.000001,abs(area));
        float relief=(.246+.516*cliff)*smoothstep(5.,37.,horizon);
        slopeDetail*=inversesqrt(1.+17.*dot(slopeDetail,slopeDetail));
        normal=normalize(normal-slopeDetail*relief*(1.-winter));
      }
    `),
    road:roadMaterial(maps,season),
    bank:surface(maps,season,{map:maps.ice,side:T.DoubleSide},bankGLSL,'','transformed.y+=snow*landInfo.x;'),
    cement:surface(maps,season,{map:maps.cement,side:T.DoubleSide},concreteGLSL,
      'reflectedLight.directDiffuse*=dark;reflectedLight.indirectDiffuse*=dark*.6;'),
    rail:surface(maps,season,{map:maps.cement,side:T.DoubleSide,roughness:.39,metalness:.23},metalGLSL)
  }
}

export class Alps{
  constructor(parent,route,mesh,maps){
    this.route=route;this.parent=parent
    this.season={value:0};this.art=maps
    const mats=this.mats=matsFor(maps,this.season)
    this.tiles=relief(parent,mesh,mats.earth)
    this.forest=new Forest(this.tiles,parent,maps,this.season,route)
    maps.rockContact=new RockContact(this.forest.sets)
    this.blocks=[]
    for(let start=0;start<route.length;start+=240){
      const path=Array.from({length:min(240,route.length-start)+1},(_,i)=>route.sample(start+i,true,true))
      const block=new T.Group();parent.add(block)
      pavement(block,path,mats)
      structures(block,path,mats,this.forest.survey)
      const mid=path[floor(path.length*.5)]
      this.blocks.push({block,mid,centre:V(mid.x,mid.y,mid.z)})
    }
  }
  update(ride,cam,time,dt,menu){
    const to=+ride.route.snow
    this.art.rockContact.update(cam)
    this.forest.update(cam)
    this.forest.villages.update(cam)
    this.season.value=menu||dt===0?to:damp(this.season.value,to,2,dt)
    for(const {block,centre} of this.blocks)block.visible=centre.distanceToSquared(cam.position)<1340*1340
  }
}
