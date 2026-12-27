import * as T from 'three'
import {sin,cos,smooth,clamp,mix,abs,max,min,floor,mod} from './route.js'
import {profile,RUN} from './trailLine.js'

import {asset} from './assets.js'
import {snowMaps} from './snowV1Light.js'
import {sprayShadow} from './trailSpray.js'
import {farCrests} from './snowV1Skyline.js'
import {parkLight} from './snowV1Shade.js'
let work,ready
export function mountainAssets(){return ready}

async function loadMap(name,atlas=false,raw=false){
  const map=await new T.TextureLoader().loadAsync(asset(name))
  if(!atlas)map.wrapS=map.wrapT=T.RepeatWrapping
  if(!raw)map.colorSpace=T.SRGBColorSpace
  map.flipY=!atlas;map.anisotropy=atlas?2:6
  return map
}
async function loadRidges(){
  const res=await fetch(asset('bernard/freeride.bin'))
  if(!res.ok)throw Error('Missing freeride landscape')
  let data=await res.arrayBuffer()
  const header=new Uint8Array(data,0,2)
  if(header[0]===31&&header[1]===139){
    const plain=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
    data=await new Response(plain).arrayBuffer()
  }
  const [w,h,step,scale]=new Uint16Array(data,0,4)
  const field=new Uint16Array(data,8)
  if(field.length!==w*h||w!==417||h!==667||step!==24||scale!==16)throw Error('Invalid mountain data')
  const g=new T.BufferGeometry(),vertices=new Float32Array(w*h*3),uv=new Float32Array(w*h*2)
  const ids=new Uint32Array(6*(w-1)*(h-1))
  let k=0
  // Face the real Petit Combin / Mont Vélan massif from the valley.
  // Perspective exaggeration and a central hollow let the moving trail
  // descend indefinitely while the distant ridges retain real detail.
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){
    const i=v*w+u,j=3*i
    const north=v*step-7370,east=u*step-4770
    const x=-north*.757-east*.18,z=-east*.757+north*.18
    const r=Math.hypot(x,z),actual=field[i]/scale
    const y=mix(-1140,(actual-2430)*.702,smooth(610,1410,r))
    vertices[j]=x;vertices[j+1]=y;vertices[j+2]=z
    uv[i*2]=u*step/10000;uv[i*2+1]=v*step/16000
    if(u<w-1&&v<h-1){
      ids[k++]=i;ids[k++]=i+w;ids[k++]=i+1
      ids[k++]=i+1;ids[k++]=i+w;ids[k++]=i+w+1
    }
  }
  // The rotating panorama looks across a different shoulder than the
  // pass itself. Project sunlight along this mesh's east/north transform
  // and estimate the opening of each cirque at three physical scales.
  const shelter=new Uint8Array(w*h*3)
  const steps=[1,2,4,7,11,18,29,46,74,116]
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){
    const i=v*w+u,j=i*3,y=vertices[j+1]
    let horizon=-1,bowl=0,lee=0
    for(let k=0;k<steps.length;k++){
      const d=steps[k],x=Math.round(d*.838)
      if(u+x>=w||v+d>=h)break
      const rise=(vertices[(i+w*d+x)*3+1]-y)/(d*24.41)
      if(k<3)lee+=rise
      horizon=max(horizon,rise)
    }
    const room=min(min(u,w-1-u),min(v,h-1-v))
    for(let d=1;d<=16&&d<=room;d*=4){
      const a=d*3,b=a*w
      bowl+=(4*y-vertices[j-a+1]-vertices[j+a+1]-vertices[j-b+1]-vertices[j+b+1])/(d*117)
    }
    shelter[j]=Math.round(255*(1.-smooth(.487,.792,horizon)))
    shelter[j+1]=Math.round(255*clamp(.5+.887*bowl))
    shelter[j+2]=Math.round(255*clamp(.5+.26*lee))
  }
  g.setAttribute('shelter',new T.BufferAttribute(shelter,3,true))
  g.setAttribute('position',new T.BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(ids,1))
  g.computeVertexNormals()
  // Reuse the vertex and normal buffers across the valley. Bounding the
  // individual ridges keeps the mountains behind the rider off the GPU.
  const tiles=[],span=104,depth=111,point=new T.Vector3()
  for(let y=0;y<h-1;y+=depth)for(let x=0;x<w-1;x+=span){
    const geom=new T.BufferGeometry(),box=new T.Box3()
    for(const [name,attribute] of Object.entries(g.attributes))geom.setAttribute(name,attribute)
    const refs=new Uint32Array(span*depth*6)
    for(let j=0;j<=depth;j++){
      const k=((y+j)*(w-1)+x)*6
      if(j<depth)refs.set(ids.subarray(k,k+span*6),j*span*6)
      for(let i=0;i<=span;i++)box.expandByPoint(point.fromArray(vertices,3*((y+j)*w+x+i)))
    }
    geom.setIndex(new T.BufferAttribute(refs,1))
    geom.boundingSphere=box.getBoundingSphere(new T.Sphere())
    tiles.push(geom)
  }
  return tiles
}
export function prepareFreeride(){
  if(!work)work=Promise.all([
    loadRidges(),loadMap('bernard/albedo.jpg',true),loadMap('bernard/solar.jpg',true,true),
    loadMap('art/snow_02_Diffuse.jpg'),loadMap('art/snow_02_nor_gl.jpg',false,true),
    loadMap('art/marble_cliff_06_Diffuse.jpg'),loadMap('art/gray_rocks_Diffuse.jpg'),snowMaps(),loadMap('art/snowV1Piste.jpg',false,true)
  ]).then(([ridges,albedo,solar,ice,frost,crag,gravel,coating,piste])=>{
    piste.flipY=false
    ready={ridges,albedo,solar,ice,frost,crag,gravel,...coating,piste}
    return ready
  }).catch(err=>{work=null;throw err})
  return work
}

function terrainPanorama(art,season,light){
  return new T.ShaderMaterial({
    uniforms:{base:{value:art.albedo},solar:{value:art.solar},crag:{value:art.crag},
      snow:season,sun:light.sun,tint:light.lightTint,now:light.now,windRelief:{value:art.sastrugi}},
    side:T.DoubleSide,vertexShader:`
      attribute vec3 shelter;
      varying vec3 localN,point,fold;
      varying vec2 atlas;
      varying float viewDist;
      void main(){
        fold=shelter;
        localN=mat3(modelMatrix)*normal;
        atlas=uv;point=position;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        viewDist=length(mv.xyz);
        gl_Position=projectionMatrix*mv;
      }`,fragmentShader:`
      varying vec3 localN,point,fold;
      varying vec2 atlas;
      varying float viewDist;
      uniform sampler2D base,solar,crag,windRelief;
      uniform float snow,now;
      uniform vec3 sun,tint;
      void main(){
        vec3 photo=texture2D(base,atlas).rgb;
        vec3 terrain=texture2D(solar,atlas).rgb;
        vec2 n=(terrain.gb*255.-vec2(128.))/126.;
        vec3 N=normalize(vec3(.974*n.y-.232*n.x,.816*sqrt(max(.016,1.-dot(n,n))),-.974*n.x-.232*n.y));
        vec3 face=normalize(localN);
        if(face.y<0.)face=-face;
        N=normalize(mix(N,face,.186));
        vec2 q=point.xz+vec2(point.y*.76,-point.y*.54);
        vec3 fractal=texture2D(crag,.0049*q).rgb;
        vec3 cliff=texture2D(crag,.0193*q.yx+.21*fractal.r).rgb;
        vec3 scree=texture2D(windRelief,vec2(point.x*.00183,point.z*.00145)+fractal.rg*.055).rgb-.5;
        float ore=dot(cliff,vec3(.32,.49,.19));
        float lit=max(0.,dot(N,sun));
        float elevation=point.y+fractal.r*196.+scree.b*94.;
        float ridge=smoothstep(.15,.91,fold.g);
        float frost=clamp(.84*N.y+.18*fold.b-.143*ridge+.184*fractal.g+.356*ore+.31*scree.b,0.,1.);
        // Bedrock is scoured on the exposed faces. Sheltered gullies
        // retain white tongues even where the surrounding ridge is bare.
        float deposits=smoothstep(.431,.731,frost);
        float glacial=smoothstep(173.,548.,elevation+64.*fold.b);
        float summerIce=max(glacial,.38*smoothstep(364.,581.,elevation));
        vec3 stone=mix(vec3(ore*.528,ore*.536,ore*.566),cliff*.684,.53);
        float slope=1.-N.y;
        vec3 grass=photo*vec3(1.27,1.34,1.06);
        vec3 summer=mix(grass,stone,smoothstep(.09,.58,slope+.154*ore)*.86);
        float trees=(1.-smoothstep(.012,.079,photo.g))*(1.-smoothstep(-248.,-33.,point.y));
        vec3 ice=vec3(.826,.903,1.024)*(.83+.175*ridge+.16*scree.g+.23*ore);
        vec3 winter=mix(stone*.57,ice,deposits);
        winter=mix(winter,vec3(.053,.081,.118),trees*.719);
        vec3 raw=mix(summer,winter,max(summerIce,snow));
        vec2 weather=(q+now*vec2(-5.48,1.3))*.00157;
        float cloud=smoothstep(-1.,1.421,sin(weather.x*3.+weather.y)+cos(weather.y*2.-weather.x*1.72)+.49*sin(weather.y*5.9));
        float aperture=.63+.379*fold.g;
        float visibility=(.14+.86*fold.r)*(.802+.198*terrain.r)*(.656+.48*cloud);
        vec3 ambient=mix(vec3(.221,.29,.416),vec3(.128,.218,.396),snow);
        vec3 color=raw*(ambient*aperture+tint*1.384*visibility*lit);
        float haze=clamp(.027+pow(viewDist*.000151,1.46),.01,.921);
        haze*=1.-.341*smoothstep(146.,916.,point.y);
        vec3 blue=mix(vec3(.304,.512,.764),vec3(.197,.392,.746),snow);
        blue*=.82+.18*(1.-smoothstep(-580.,-30.,point.y));
        gl_FragColor=vec4(mix(color,blue,haze),1.);
      }`})
}

export function ranges(art,season,light){
  const group=new T.Group()
  const paint=terrainPanorama(art,season,light)
  for(const geom of art.ridges)group.add(new T.Mesh(geom,paint))
  group.add(farCrests(art,season,light))
  return group
}

// A small circular texture stores the actual tyre contacts, including the
// companion. A quarter metre per texel is enough for the curved grooves.
// The ring length divides the run so rebasing never slides a track sideways.
const cells=192
export class WheelTracks{
  constructor(){
    this.bytes=new Uint8Array(cells*4)
    const map=new T.DataTexture(this.bytes,cells,1,T.RGBAFormat,T.UnsignedByteType)
    map.wrapS=T.RepeatWrapping
    map.minFilter=map.magFilter=T.LinearFilter
    this.texture={value:map}
    this.head={value:new T.Vector2()}
    this.previous=[null,null]
  }
  stamp(rider,id){
    const s=rider.s-.46,lane=rider.lane||0
    this.head.value.setComponent(id,mod(s,RUN))
    const end=floor(s*4)
    const weight=clamp(1.-(rider.flying||0)*5)
    const last=this.previous[id]
    const reset=!last||s<last.s||s-last.s>4
    if(reset){
      for(let j=0;j<cells;j++)this.bytes[j*4+2+id]=0
    }
    const start=reset?end:last.index
    for(let i=start;i<=end;i++){
      const t=start===end?1:(i-start)/(end-start)
      const lateral=reset?lane:mix(last.lane,lane,t)
      const alpha=reset?weight:mix(last.weight,weight,t)
      const j=mod(i,cells)*4+id
      this.bytes[j]=Math.round(clamp(.5+lateral/5.6)*255)
      this.bytes[j+2]=Math.round(255*alpha)
    }
    this.previous[id]={s,lane,index:end,weight}
  }
  update(ride){
    this.stamp(ride,0)
    if(ride.guide&&ride.companion!==false)this.stamp(ride.guide,1)
    else if(this.previous[1]){
      this.previous[1]=null
      for(let j=0;j<cells;j++)this.bytes[j*4+3]=0
    }
    this.texture.value.needsUpdate=true
  }
}

// UV-space path and terrain use a single continuous mesh including the
// curved berm transition. Weather interpolates on the same surface.
const terrainMap=`
  float across=tr.x,s=tr.y;
  float edge=abs(across)-tr.z;
  float scale=max(fwidth(across),.0001);
  float depthScale=max(fwidth(s),.0001);
  float blur=smoothstep(.018,.186,scale);
  float range=length(vViewPosition);
  vec2 st=vec2(across,s);
  // All longitudinal frequencies close on the 7200 m ring.
  float phase=s*(TAU_T/7200.);
  vec2 b=st*vec2(.258,1267./7200.);
  vec3 grit=texture2D(gravel,st*vec2(.341,1661./7200.)).rgb;
  vec3 path=texture2D(dirt,b*vec2(.84,1.)).rgb;
  vec3 lawn=texture2D(map,st*vec2(.252,1237./7200.)).rgb;
  float field=texture2D(map,st*(187./7200.)).g;
  float smear=texture2D(map,st.yx*(439./7200.)).r;
  vec3 crust=texture2D(windRelief,st*.1).rgb-.5;
  vec3 streak=texture2D(windRelief,st.yx*vec2(167./7200.,.046)).rgb-.5;
  float shoulder=1.-smoothstep(-.392,.284,edge+grit.r*.368+smear*.45+.31*streak.z);
  float bank=tr.w;
  float scour=.142*cos(phase*131.+.644)+.323*sin(phase*64.)+.437*bank;
  float groove=clamp((across+scour)/4.8,-.477,.477);
  vec3 dry=texture2D(piste,vec2((2.5+groove)/3.,s/24.)).rgb-.5;
  float burn=abs(across+scour*.63+crust.z*.16);
  float wheel=(.54+.46*cos(s*TAU_T*9.5+across*.71))*(1.-smoothstep(.012,.058,depthScale));
  vec4 imprint=texture2D(contacts,vec2((4.*s+.5)/192.,.5));
  vec2 behind=mod(heads-s+3600.,7200.)-3600.;
  vec2 activeLine=smoothstep(vec2(-.11),vec2(.06),behind)*(1.-smoothstep(vec2(20.),vec2(33.),behind))*imprint.ba;
  vec2 gapFromTire=abs(vec2(across)-(imprint.rg-.5)*5.6);
  vec2 cut=1.-smoothstep(vec2(.024),vec2(.066+scale),gapFromTire);
  vec2 ridge=1.-smoothstep(vec2(.007),vec2(.022+scale),abs(gapFromTire-.071));
  float rut=min(1.,dot(cut,activeLine))*(1.-blur);
  float lip=min(1.,dot(ridge,activeLine))*(1.-blur);
  float rutFace=dot(sign(vec2(across)-(imprint.rg-.5)*5.6)*ridge,activeLine)*(1.-blur);
  float scourW=1.-smoothstep(-1.2,.022,edge+.264*burn);
  float trampling=clamp(-3.2*dry.b,0.,1.)*(1.-blur);
  vec3 gravelBed=mix(path*vec3(1.118,.817,.571),grit*vec3(.938,.811,.698),
    .096+.518*smoothstep(-1.07,.114,edge+.291*streak.b+.51*crust.b));
  gravelBed*=.596+smear*1.48+.235*smoothstep(.29,1.22,burn)+.476*streak.z+.287*crust.z;
  gravelBed=mix(gravelBed,vec3(.112,.066,.043),.161*scourW+.179*trampling);
  gravelBed*=1.-.396*trampling-rut*(.264+.138*wheel)+lip*.13;
  float stoneEdge=abs(groundInfo.z);
  vec2 cliffs=vec2(s+groundInfo.y*.5,groundInfo.y+across*.83);
  vec3 rock=texture2D(crag,cliffs*.125).rgb;
  float r=dot(rock,vec3(.31,.5,.19));
  vec3 stone=mix(vec3(r*.994,r*.966,r*1.02),rock,.28);
  stone*=.261+.71*texture2D(crag,cliffs*.03125).r;
  float crags=smoothstep(.105,.559,stoneEdge+earth*.105+smear*.51-.101+field*.245-.221*streak.z);
  // Dried blades on the windy edges, a deeper olive under the firs.
  float exposed=smoothstep(-.022,.371,field+.543*smear+.27*streak.b+.19*crust.b);
  vec3 meadow=lawn*mix(vec3(.463,.695,.363),vec3(1.437,1.076,.592),exposed);
  meadow*=.515+field*2.246+smear*.881+.394*crust.b;
  vec3 terrain=mix(meadow,stone,crags);
  vec3 summer=mix(terrain,gravelBed,shoulder);
  float wide=groundInfo.x;
  float skiSlope=1.-smoothstep(6.47+wide*4.,11.6+wide*7.,abs(across)+.621*sin(phase*81.)+.8*smear);
  float laneShift=.728*sin(phase*38.)+.59*cos(phase*71.)+.53*bank;
  vec2 oldSnow=vec2((.5+clamp((across+laneShift)/18.,-.481,.481))*2./3.,s/120.);
  vec3 lines=texture2D(piste,oldSnow).rgb-.5;
  float traffic=clamp(.883+.528*streak.z-.186*wide,.36,1.);
  lines*=skiSlope*traffic;
  float ripple=texture2D(ice,st*.185).r;
  float groom=clamp(.656+.445*wide+.882*streak.b+.381*crust.b,.19,1.)*skiSlope;
  float ridges=sin(across*149.+sin(phase*34.))*(1.-smoothstep(.007,.024,scale))*groom;
  float cuts=clamp(-2.467*lines.b+rut*(.704+.136*wheel),0.,1.);
  float relief=clamp(lines.b*1.34+.083*lip-.313*rut,-.397,.125);
  float coverage=1.-smoothstep(.436,.831,stoneEdge+.38*(.32-r)+.194*(.34-grit.r));
  float irregular=.964-.622*groom;
  float level=.617+ripple*.583+field*.075+relief+.029*ridges;
  level+=crust.z*(.121+.134*irregular)+.176*streak.z;
  vec3 powder=vec3(.807,.888,.974)*level;
  powder*=mix(vec3(1.),vec3(.61,.749,.923),cuts*(1.-blur));
  vec3 snowCol=mix(stone*.521,powder,max(coverage,skiSlope));
  vec3 finish=mix(summer,snowCol,snow);
  if(timber>.5){
    float plankRift=1.-smoothstep(.019,.066+depthScale,abs(fract(s*4.)-.5));
    float joint=1.-smoothstep(.008,.027+scale,length(vec2(abs(across)-1.42,(fract(s*4.)-.25)*.25)));
    vec3 board=texture2D(wood,vec2(across*.314,s*(761./7200.))).rgb;
    float boardId=fract(sin(floor(s*4.)*.624)*246.146);
    float boards=1.-smoothstep(.038,.134,depthScale);
    board*=vec3(1.463,1.248,1.153)*(.812+.396*boardId*boards);
    board*=1.-.554*plankRift*boards-.327*trampling+.235*crust.z;
    board=mix(board,vec3(.169,.177,.167),joint*(1.-blur));
    // Only bridge planks remain bare. Park kickers are packed snow
    // with icy shoulders and the scrape marks of previous landings.
    float sidePile=smoothstep(.664,1.63,abs(across)+crust.z+.143*streak.z);
    float whiteout=1.-landing.x*(.694-.658*sidePile);
    vec3 iceDeck=powder*mix(vec3(.946,1.,1.049),vec3(1.),sidePile);
    finish=mix(board,iceDeck,snow*whiteout);
  }
  finish*=1.-.082*abs(bank);
  if(snow>.01&&range<36.)finish*=1.-powderShade(receiver);
  diffuseColor.rgb*=finish*(.706+.356*groundInfo.w);
`

export function fieldMaterial(art,season,tracks,isDeck=false){
  const obj=new T.MeshStandardMaterial({map:art.grass,side:T.DoubleSide,roughness:.928})
  obj.customProgramCacheKey=()=>isDeck?'freeride-deck':'freeride-field'
  obj.onBeforeCompile=shader=>{
    parkLight(shader,art.parkSun)
    for(const [k,v] of Object.entries({gravel:art.gravel,dirt:art.dirt,wood:art.bark,ice:art.ice,frost:art.frost,crag:art.crag,grain:art.normal,windRelief:art.sastrugi,piste:art.piste}))
      shader.uniforms[k]={value:v}
    shader.uniforms.snow=season
    shader.uniforms.sprayCentres=art.sprayCentres
    shader.uniforms.contacts=tracks.texture
    shader.uniforms.heads=tracks.head
    shader.vertexShader='attribute vec4 profile;attribute vec4 fieldInfo; varying vec4 tr,groundInfo; varying vec2 landing,receiver;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      tr=profile;landing=fieldInfo.zw;receiver=position.xz+modelMatrix[3].xz;
      groundInfo=vec4(fieldInfo.x,position.y+modelMatrix[3].y+skyOrigin.z,1.-abs(normal.y),fieldInfo.y);`)
    shader.fragmentShader=sprayShadow+`varying vec4 tr,groundInfo;
      varying vec2 landing,receiver;
      uniform float snow;
      uniform sampler2D dirt,gravel,ice,crag,wood,grain,frost,contacts,piste,windRelief;
      uniform vec2 heads;
      const float TAU_T=6.28318530718;
      const float timber=${isDeck?'1.':'0.'};
      const float earth=${isDeck?'0.':'1.'};
    `+shader.fragmentShader
      .replace('#include <map_fragment>',terrainMap)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(.918-.413*trampling*shoulder,.883-.37*cuts,snow);
      `)
      .replace('#include <normal_fragment_maps>',`
        vec2 snowN=texture2D(frost,st*.185).xy*2.-1.;
        vec2 dirtN=texture2D(grain,st*vec2(.119,583./7200.)).xy*2.-1.;
        vec2 packed=lines.xy*.895+crust.xy*(.256+.401*irregular)+ridges*vec2(.042,0.);
        vec2 stones=crust.xy*(.392-.214*scourW)+dry.xy*.804*shoulder;
        vec2 dent=mix(dirtN*.286+stones,snowN*.43+packed,snow);
        dent.x+=rutFace*.161;
        float dir=landing.y;
        vec2 dx=vec2(cos(dir),sin(dir));
        vec2 slope=dx*dent.x+vec2(dx.y,-dx.x)*dent.y;
        normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,.0,slope.y));
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse*=mix(vec3(.886,.939,.923),vec3(1.154,1.106,1.038),snow);
        reflectedLight.indirectDiffuse*=.589+.417*smoothstep(.12,.78,groundInfo.w);
        float glint=smoothstep(.19,.374,crust.r)*smoothstep(.061,.298,crust.g);
        glint*=1.-smoothstep(.005,.042,depthScale);
        reflectedLight.directDiffuse*=1.+glint*snow*(1.-smoothstep(6.,16.,range))*1.292;
      `)
  }
  return obj
}

export function crossSection(r,off,deck=false){
  const m=r.terrain,d=abs(off),sign=off<0?-1:1
  const side=sign<0?m.exposureL:m.exposureR
  const k=max(0,d-r.width)
  const s=r.s
  const road=d<r.width
  const steep=side>0?1:0
  const rotation=min(d,3.36)
  const tangent=rotation*sign
  const x=r.x+off+(r.dn-1)*tangent
  const z=r.z+r.dx*tangent
  const banking=r.bank*clamp(off,-r.width,r.width)
  const berm=smooth(.65,1.36,d/r.width)*(1.-smooth(.26,2.35,k))*max(.0,sign*r.bank)*1.44
  let h=banking+berm
  const roll=sin(.207*s+off*.924)+.41*cos(s*.613+off*2.91)+.161*sin(s*1.213+off*4.72)
  if(!road&&!deck){
    const hillside=smooth(.11,5.41,k)
    const distance=min(k,145)
    const cliff=side>0?1.12:.915
    const rocky=m.rock*.39+.21
    const striations=.49*sin(.021*s+.014*off)+.347*sin(.059*s+.06*off)
    let drop=side*distance*cliff*(.6+.296*striations+rocky*.25)
    drop+=side*steep*(11.+19.*side)*smooth(3.,37.,k)
    const bluff=6.17+8.61*m.rock+sin(s*.079)*2.58+sin(s*.243+d*.374)*1.36
    drop-=max(.0,-side)*smooth(2.17,12.15,k)*bluff
    drop=mix(drop,38.+.42*k,smooth(11.,94.,k))
    const rough=sin(s*.082+d*.124)+.51*sin(s*.196+off*.227)+.32*cos(s*.297+off*.547)
    h+=hillside*(-drop+rough*min(.119*k,4.32)*(.82+rocky))
    // Outer edge of the cut. On ridges snow banks deflect off the
    // windward shoulder. The graded park has a wider runout instead.
    const edge=smooth(.0,1.23,k)
    const apron=smooth(.03,.6,k)*(1.-smooth(.61,2.8,k))
    const drift=sin(.063*s+off*.294)+.41*sin(.134*s+off*.369)
    h+=edge*(.184*roll+.132+.157*drift)+.27*smooth(.3,2.82,k)
    h+=(.104+.041*roll)*apron*(1.-.68*m.park)
    h+=smooth(1.1,6.2,k)*(.282*drift+.156*cos(s*.387+off*1.37))
    h-=smooth(124.,282.,k)*434.
  }else if(!deck)h+=.012*roll*(.4+.6*smooth(.13,r.width,d))
  if(!deck){
    h-=m.suspension*(36.+min(64,d*.46))
    h-=pulseDeck(m.jump)*.138
  }
  return [x,r.y+h,z]
}
const pulseDeck=d=>smooth(-11.36,-10.51,d)*(1.-smooth(.31,.87,d))

export function fieldBlock(path,start,mats){
  const first=path[0]
  const pack=(rows,lateral,deck=false)=>{
    const cols=lateral.length, count=cols*rows.length
    const p=new Float32Array(3*count),uv=new Float32Array(2*count)
    const prof=new Float32Array(4*count),field=new Float32Array(4*count)
    const ix=new Uint16Array((cols-1)*(rows.length-1)*6)
    let k=0
    for(let i=0;i<rows.length;i++){
      const r=rows[i],m=r.terrain
      const u=mod(start,7200)+(r.s-start)
      for(let j=0;j<cols;j++){
        const q=i*cols+j,offset=lateral[j]
        const [x,y,z]=crossSection(r,offset,deck)
        p[3*q]=x-first.x;p[3*q+1]=y-first.y;p[3*q+2]=z-first.z
        uv[2*q]=offset;uv[2*q+1]=u
        prof[4*q]=offset;prof[4*q+1]=u;prof[4*q+2]=r.width;prof[4*q+3]=r.bank
        field[4*q]=m.park
        field[4*q+1]=.892+.078*cos(r.s*.29+offset*.33)-.156*m.forest
        field[4*q+2]=deck&&m.kind==='bridge'&&m.t>=23&&m.t<=154?1:0
        field[4*q+3]=-r.yaw
        if(j&&i){
          ix[k++]=q-cols-1;ix[k++]=q-cols;ix[k++]=q-1
          ix[k++]=q-cols;ix[k++]=q;ix[k++]=q-1
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(p,3))
    geo.setAttribute('uv',new T.BufferAttribute(uv,2))
    geo.setAttribute('profile',new T.BufferAttribute(prof,4))
    geo.setAttribute('fieldInfo',new T.BufferAttribute(field,4))
    geo.setIndex(new T.BufferAttribute(ix,1));geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,deck?mats.deck:mats.field)
    mesh.receiveShadow=true;mesh.castShadow=deck
    mesh.userData.solar='slope'
    return mesh
  }
  const right=[.36,.72,1.03,1.32,1.55,1.81,2.09,2.42,2.84,3.46,4.23,5.3,6.63,8.54,11,14.5,19,25,33,44,58,76,109,166,210,288,356]
  const cols=right.slice().reverse().map(v=>-v).concat(0,right)
  const meshes=[pack(path,cols)]
  let a=-1
  for(let i=0;i<=path.length;i++){
    const m=path[i]?.terrain
    const bridge=m&&(m.suspension>0||m.kind==='bridge'&&m.t>=23&&m.t<=154)
    const deck=m&&(bridge||m.jump>=-11.5&&m.jump<=1)
    if(deck&&a<0)a=i
    if(!deck&&a>=0){
      if(i-a>=2)meshes.push(pack(path.slice(a,i),[-1.94,-1.5,0,1.5,1.94],true))
      a=-1
    }
  }
  return meshes
}
export function trailSample(route,s){
  const r=route.sample(s)
  r.terrain=profile(s)
  return r
}
