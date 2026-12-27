import * as T from 'three'
import {sin,cos,smooth,clamp,mix,abs,max,min,floor,mod,noise} from './route.js'
import {profile,RUN} from './trailLine.js'

import {asset} from './assets.js'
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
    const y=mix(-1140,(actual-2490)*.57,smooth(610,1410,r))
    vertices[j]=x;vertices[j+1]=y;vertices[j+2]=z
    uv[i*2]=u*step/10000;uv[i*2+1]=v*step/16000
    if(u<w-1&&v<h-1){
      ids[k++]=i;ids[k++]=i+w;ids[k++]=i+1
      ids[k++]=i+1;ids[k++]=i+w;ids[k++]=i+w+1
    }
  }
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
    loadMap('art/marble_cliff_06_Diffuse.jpg'),loadMap('art/gray_rocks_Diffuse.jpg')
  ]).then(([ridges,albedo,solar,ice,frost,crag,gravel])=>{
    ready={ridges,albedo,solar,ice,frost,crag,gravel}
    return ready
  }).catch(err=>{work=null;throw err})
  return work
}

function terrainPanorama(art,season,light){
  return new T.ShaderMaterial({
    uniforms:{base:{value:art.albedo},solar:{value:art.solar},crag:{value:art.crag},
      snow:season,sun:light.sun,tint:light.lightTint},
    side:T.DoubleSide,vertexShader:`
      varying vec3 localN,point;
      varying vec2 atlas;
      varying float viewDist;
      void main(){
        localN=mat3(modelMatrix)*normal;
        atlas=uv;point=position;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        viewDist=length(mv.xyz);
        gl_Position=projectionMatrix*mv;
      }`,fragmentShader:`
      varying vec3 localN,point;
      varying vec2 atlas;
      varying float viewDist;
      uniform sampler2D base,solar,crag;
      uniform float snow;
      uniform vec3 sun,tint;
      void main(){
        vec3 photo=texture2D(base,atlas).rgb;
        vec3 terrain=texture2D(solar,atlas).rgb;
        vec2 n=(terrain.gb*255.-vec2(128.))/126.;
        vec3 N=normalize(vec3(.974*n.y-.232*n.x,.76*sqrt(max(.016,1.-dot(n,n))),-.974*n.x-.232*n.y));
        vec3 face=normalize(localN);
        if(face.y<0.)face=-face;
        N=normalize(mix(N,face,.18));
        vec2 q=point.xz+vec2(point.y*.76,-point.y*.54);
        vec3 fractal=texture2D(crag,.0109*q).rgb;
        vec3 cliff=texture2D(crag,.0381*q.yx+.24*fractal.r).rgb;
        float ore=dot(cliff,vec3(.32,.49,.19));
        float gradient=max(.0,1.-N.y);
        float lit=max(0.,dot(N,sun));
        float deposits=smoothstep(.057,.428,N.y-.28+fractal.r*.34+ore*.24);
        float glacial=smoothstep(318.,795.,point.y+fractal.r*331.-102.);
        vec3 stone=mix(vec3(ore*.31,ore*.339,ore*.37),cliff*.41,.29);
        vec3 summer=mix(photo*vec3(1.13,1.29,1.01),stone,smoothstep(.03,.62,gradient)*.77);
        vec3 winter=mix(stone*.33,vec3(.84,.927,1.045),deposits);
        vec3 raw=mix(summer,winter,max(glacial,snow));
        float dark=texture2D(base,atlas).g;
        vec3 ambient=mix(vec3(.191,.276,.401),vec3(.109,.204,.405),snow);
        vec3 illumination=ambient+tint*1.16*(.76+.24*terrain.r)*lit;
        vec3 color=raw*illumination*(.76+ore*.24+fractal.r*.3+dark*.29);
        float haze=clamp(.058+pow(viewDist*.000191,1.42),.01,.91);
        vec3 blue=mix(vec3(.363,.587,.819),vec3(.264,.481,.802),snow);
        gl_FragColor=vec4(mix(color,blue,haze),1.);
      }`})
}

export function ranges(art,season,light){
  const group=new T.Group()
  const paint=terrainPanorama(art,season,light)
  for(const geom of art.ridges)group.add(new T.Mesh(geom,paint))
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
  float across=tr.x, s=tr.y;
  float edge=abs(across)-tr.z;
  float scale=max(fwidth(across),.001);
  float blur=smoothstep(.021,.28,scale);
  vec2 st=vec2(across,s);
  vec2 b=st*vec2(.258,.176);
  float stoneEdge=abs(groundInfo.z);
  vec3 grit=texture2D(gravel,b*1.31).rgb;
  vec3 path=texture2D(dirt,b*vec2(.84,1.)).rgb;
  vec3 lawn=texture2D(map,b*.976).rgb;
  float field=texture2D(map,st*.026).g;
  float smear=texture2D(map,st.yx*.061).r;
  float shoulder=1.-smoothstep(-.375,.268,edge+grit.r*.41+smear*.36);
  float bank=tr.w;
  float bikeLane=sin(.18*s)*.21+.116*cos(s*.315+.48);
  float burn=abs(across-bikeLane+bank*.32);
  float drift=abs(across-.69*cos(s*.09)+sin(.184*s)*.368);
  float tyre=(1.-smoothstep(.05,.118+scale,burn))+.69*(1.-smoothstep(.049,.085+scale,drift));
  float wheel=(.54+.46*cos(s*TAU_T*9.5+across*.71))*(1.-blur);
  vec4 imprint=texture2D(contacts,vec2((4.*s+.5)/192.,.5));
  vec2 behind=mod(heads-s+3600.,7200.)-3600.;
  vec2 activeLine=smoothstep(vec2(-.11),vec2(.06),behind)*(1.-smoothstep(vec2(20.),vec2(33.),behind))*imprint.ba;
  vec2 gapFromTire=abs(vec2(across)-(imprint.rg-.5)*5.6);
  vec2 cut=1.-smoothstep(vec2(.025),vec2(.073+scale),gapFromTire);
  vec2 ridge=1.-smoothstep(vec2(.01),vec2(.026+scale),abs(gapFromTire-.076));
  float rut=min(1.,dot(cut,activeLine))*(1.-blur);
  float lip=min(1.,dot(ridge,activeLine))*(1.-blur);
  float tread=tyre*wheel;
  vec3 gravelBed=mix(path*vec3(1.64,1.3,.915),grit*vec3(.95,.84,.72),.16+.341*smoothstep(-1.,.214,edge));
  gravelBed*=.76+smear*1.4+.38*smoothstep(.19,1.83,burn)-.092*tread;
  gravelBed=mix(gravelBed,vec3(.149,.098,.064),clamp(.19*tyre,0.,.42));
  gravelBed*=1.-rut*(.154+.157*wheel)+lip*.068;
  float range=length(vViewPosition);
  vec2 cliffs=vec2(tr.y+groundInfo.y*.48,groundInfo.y+tr.x*.83);
  vec3 rock=texture2D(crag,cliffs*.123).rgb;
  float r=dot(rock,vec3(.31,.5,.19));
  vec3 stone=mix(vec3(r*.994,r*.966,r*1.02),rock,.28);
  stone*=.305+.46*texture2D(crag,cliffs*.037).r;
  float altitude=smoothstep(260.,790.,range);
  float crags=smoothstep(.14,.566,stoneEdge+earth*.102+smear*.332-.084+field*.18);
  vec3 meadow=lawn*mix(vec3(1.48,1.61,.823),vec3(.816,1.69,.747),clamp(1.-field*4.145,.0,1.));
  meadow*=.68+field*3.27+smear*.9;
  vec3 terrain=mix(meadow,stone,crags);
  vec3 summer=mix(terrain,gravelBed,shoulder);
  float wide=groundInfo.x;
  float skiSlope=1.-smoothstep(7.32+wide*4.,12.+wide*7.,abs(across)+.621*sin(s*.071)+.8*smear);
  float line=0.,banked=0.;
  for(int i=0;i<8;i++){
    float a=float(i);
    float x=(a-3.5)*1.18+1.18*sin(s*(.063+a*.003)+a*3.46)+.65*cos(s*(.114-a*.0054)+a);
    float gap=abs(abs(across-x)-.119-.029*cos(s*.19+a*1.37));
    float groove=1.-smoothstep(.014,.039+scale*.82,gap);
    float accent=1.-smoothstep(.016,.033+scale,abs(gap-.066));
    line+=groove*.45;
    banked+=accent*.46;
  }
  float ripple=texture2D(ice,st*.185).r;
  float ridges=(.5+.5*sin(across*164.+sin(.03*s)))*(1.-smoothstep(.007,.024,scale));
  float cuts=min(line+.27*tread+rut*(.6+.21*wheel),1.);
  banked+=lip*1.55;
  float stripes=clamp(.118*banked-.61*cuts,-.54,.155)*(1.-blur);
  float tracks=(stripes+.028*ridges)*skiSlope;
  float coverage=1.-smoothstep(.471,.871,stoneEdge+.3*(.32-r)+.156*(.34-grit.r));
  vec3 powder=vec3(.749,.86,1.035)*(.59+ripple*.615+field*.114+tracks);
  powder*=mix(vec3(1.),vec3(.684,.764,.918),smoothstep(.11,.9,cuts)*(1.-blur));
  vec3 snowCol=mix(stone*.548,powder,max(coverage,skiSlope));
  vec3 finish=mix(summer,snowCol,snow);
  float plank=timber;
  float plankRift=1.-smoothstep(.019,.049+fwidth(s),abs(fract(s*4.)-.5));
  float nail=1.-smoothstep(.026,.043+scale,length(vec2(abs(across)-1.38,(fract(s*4.)-.5)*.25)));
  vec3 board=texture2D(wood,vec2(across*.34,s*.107)).rgb*vec3(1.65,1.328,1.066);
  board*=.85+.38*fract(sin(floor(s*4.))*456637.);
  board*=1.-.52*plankRift*(1.-blur);
  board=mix(board,vec3(.058,.065,.061),nail*(1.-blur));
  board=mix(board,powder,snow*(.27+.65*smoothstep(.95,1.63,abs(across))));
  finish=mix(finish,board,plank);
  finish*=1.-.083*abs(bank);
  diffuseColor.rgb*=finish*(.87+.183*groundInfo.w);
`

export function fieldMaterial(art,season,tracks,isDeck=false){
  const obj=new T.MeshStandardMaterial({map:art.grass,side:T.DoubleSide,roughness:.928})
  obj.customProgramCacheKey=()=>isDeck?'freeride-deck':'freeride-field'
  obj.onBeforeCompile=shader=>{
    for(const [k,v] of Object.entries({gravel:art.gravel,dirt:art.dirt,wood:art.bark,ice:art.ice,frost:art.frost,crag:art.crag,grain:art.normal}))
      shader.uniforms[k]={value:v}
    shader.uniforms.snow=season
    shader.uniforms.contacts=tracks.texture
    shader.uniforms.heads=tracks.head
    shader.vertexShader='attribute vec4 profile;attribute vec3 fieldInfo; varying vec4 tr,groundInfo;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      tr=profile;groundInfo=vec4(fieldInfo.x,position.y,1.-abs(normal.y),fieldInfo.y);`)
    shader.fragmentShader=`varying vec4 tr,groundInfo;
      uniform float snow;
      uniform sampler2D dirt,gravel,ice,crag,wood,grain,frost,contacts;
      uniform vec2 heads;
      const float TAU_T=6.28318530718;
      const float timber=${isDeck?'1.':'0.'};
      const float earth=${isDeck?'0.':'1.'};
    `+shader.fragmentShader
      .replace('#include <map_fragment>',terrainMap)
      .replace('#include <normal_fragment_maps>',`
        vec3 snowN=texture2D(frost,st*.185).xyz*2.-1.;
        vec3 dirtN=texture2D(grain,b*.46).xyz*2.-1.;
        vec3 detailNormal=mix(dirtN,snowN,snow);
        vec3 perturb=vec3(detailNormal.x,.0,detailNormal.y)*mix(.204,.438,snow);
        perturb.x+=snow*stripes*.65;
        normal=normalize(normal+mat3(viewMatrix)*perturb);
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.71,.815,1.094),snow);
        float sparkle=pow(max(0.,sin(s*237.+113.*across)*cos(across*219.-s*36.)),32.);
        reflectedLight.directDiffuse*=1.+sparkle*snow*(1.-smoothstep(5.,28.,range))*1.86;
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
    h+=smooth(.0,1.53,k)*(.199*roll+.147)+.27*smooth(.3,2.82,k)
    h-=smooth(124.,282.,k)*434.
  }else if(!deck)h+=.018*roll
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
    const prof=new Float32Array(4*count),field=new Float32Array(3*count)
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
        field[3*q]=m.park;field[3*q+1]=.92+.07*cos(r.s*.29+offset*.33);field[3*q+2]=0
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
    geo.setAttribute('fieldInfo',new T.BufferAttribute(field,3))
    geo.setIndex(new T.BufferAttribute(ix,1));geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,deck?mats.deck:mats.field)
    mesh.receiveShadow=true;mesh.castShadow=deck
    return mesh
  }
  const right=[.67,1.21,1.54,1.92,2.34,2.98,3.54,4.2,5.3,6.63,8.54,11,14.5,19,25,33,44,58,76,109,166,210,288,356]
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
