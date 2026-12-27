import * as T from 'three'
import {cos,sin,TAU,min,max,clamp,mix,abs,smooth,floor,rng,hash,noise,damp} from './route.js'
import {Descent,point} from './descent.js'
import {V,paint,Model} from './models.js'

// Raw geo data stays local. The same road and relief serve both seasons.
const url=name=>import.meta.env.BASE_URL+name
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
    binary('road.bin'),binary('relief.bin'),tex('albedo.jpg',true),tex('sun.png',true,true),
    tex('snow_02_Diffuse.jpg'),tex('snow_02_nor_gl.jpg',false,true),
    tex('marble_cliff_06_Diffuse.jpg'),tex('concrete_wall_004_Diffuse.jpg'),tex('gray_rocks_Diffuse.jpg')])
  return new Alps(root,new Descent(new Float32Array(path)),mesh,{...art,albedo,solar,ice,frost,crag,cement,gravel})
}

const terrainGLSL=`
  vec2 coord=vMapUv;
  vec3 high=texture2D(map,coord).rgb;
  vec3 n=normalize(localN);
  vec3 weight=pow(abs(n),vec3(5.));
  weight/=max(.001,dot(weight,vec3(1.)));
  vec3 a=pGeo*.074;
  vec3 detail=texture2D(crag,a.zy).rgb*weight.x
             +texture2D(crag,a.xz).rgb*weight.y
             +texture2D(crag,a.xy).rgb*weight.z;
  float strata=texture2D(crag,vec2(a.z+a.x,a.y)*.173).r;
  float f=dot(detail,vec3(.37,.42,.21));
  vec3 stone=mix(vec3(f*.85,f*.91,f),detail,.28)*(.295+.96*strata);
  vec3 grass=texture2D(meadow,pGeo.xz*.227).rgb;
  vec3 sand=texture2D(talus,pGeo.xz*.32).rgb;
  float med=texture2D(meadow,pGeo.zx*.019).g;
  float wild=smoothstep(.09,.185,med+high.g*.25+grass.g*.25);
  vec3 lawn=grass*vec3(1.115,1.66,.72)*(.7+med*3.3);
  lawn=mix(lawn*vec3(1.32,.91,1.05),lawn*vec3(.83,1.,1.),wild);
  float rise=1.-n.y;
  float face=smoothstep(.046,.4,rise+f*.18+.25*(1.-wild)+.09*smoothstep(355.,609.,pGeo.y));
  vec3 land=mix(lawn,stone,face);
  float closeRange=1.-smoothstep(10.,155.,landInfo.y);
  float roadSide=1.-smoothstep(3.3,5.2+med*12.,landInfo.y);
  float nearRoad=roadSide*smoothstep(.72,.95,n.y);
  land=mix(land,sand*.78,nearRoad);
  float luma=dot(high,vec3(.3,.6,.1));
  vec3 base=mix(high,land,clamp(.15+.6*closeRange+.21*face,0.,1.));
  base*=.88+f*.45+med*.67;
  float frostline=1.-smoothstep(.23,.55,rise+(.32-f)*.5+(.36-strata)*.36);
  float winter=max(snow,smoothstep(810.,1250.,pGeo.y-120.*strata));
  float thick=mix(0.,frostline,winter);
  float iceGrain=texture2D(ice,pGeo.xz*.18).r;
  vec3 rockSnow=stone*.47+vec3(luma*.16);
  vec3 powder=vec3(.88,.955,1.075)*(.6+iceGrain*.64);
  powder*=.76+strata*.13+luma*.155+f*.215;
  vec3 result=mix(mix(base,rockSnow,winter),powder,thick);
  diffuseColor.rgb*=result*landInfo.x;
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
uniform sampler2D crag,ice,meadow,talus,solar;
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
    for(const [key,texture] of Object.entries({crag:maps.crag,ice:maps.ice,meadow:maps.grass,talus:maps.gravel,solar:maps.solar})){
      shader.uniforms[key]={value:texture}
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
  vec3 pavement=asphalt*vec3(1.15,1.26,1.41)*(.87+grain.r*2.62);
  float runout=sin(.08*along+lateral)*.042+sin(.021*along+2.)*.10;
  float track=abs(wear-.71+runout);
  pavement*=.87+.16*smoothstep(.09,.43,track);
  float width=max(fwidth(a),.018);
  float line=1.-smoothstep(.051,.051+width,abs(edge-.29));
  float dash=1.-smoothstep(1.93,2.01,abs(mod(along,10.)-5.));
  float lane=1.-smoothstep(.049,.049+width,a);
  float marking=max(line,dash*lane)*min(1.,.18/width);
  float grit=texture2D(talus,st).r;
  vec3 white=vec3(.73,.76,.73)*(.87+grit)*smoothstep(.012,.065,asphalt.r);
  pavement=mix(pavement,white,marking);
  pavement=mix(pavement,vec3(.17,.16,.155)*(.44+2.5*grit),1.-smoothstep(.01,.23,edge+grit*.18));
  float cover=snow*(1.-.91*vCover);
  vec3 flakes=texture2D(ice,st*.68).rgb;
  vec3 packed=vec3(.54,.667,.78)*(.55+flakes.r+grit*.21);
  float grooves=1.-smoothstep(.047,.139+grit*.38,track);
  float iceVeins=texture2D(map,vec2(5.4*st.x+runout,st.y*.42)).r;
  float clearance=grooves*(.416+1.4*iceVeins)+.18*(1.-smoothstep(.16,.96,wear));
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
      const inst=new T.InstancedMesh(this.mats.cube,this.mats[key],items.length)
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

function structures(parent,path,mats){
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
        // Prefer rails on the outside of the bend. On exposed stretches
        // additional steel follows the drop towards the valley.
        const openEdge=sign<0||sub[0].s>11728||sub[0].s<1650||sub[0].s%1440<510
        if(openEdge){
          const folded=[[.235,.43,.41],[.19,.49,1.],[.247,.574,.56],[.247,.599,.52],[.19,.68,1.],[.225,.748,.88],[.301,.75,.7]]
          if(sign<0)folded.reverse()
          strip(parent,sub,folded.map(([d,h,rib])=>r=>[(r.width+d)*sign,h,r.s/3.2,h*.4,rib,(h-.43)/.32]),mats.rail,true)
        }
        for(const r of sub.slice(0,-1)){
          const d=r.width
          if(openEdge&&r.s%4===0)items.add('steel',r,(d+.339)*sign,.195,.099,.975,.105,metal)
          if(r.s%24===0){
            const off=(d+(openEdge?.52:.39))*sign
            items.add('structure',r,off,.325,.112,1.315,.134,white)
            items.add('structure',r,off,.909,.117,.245,.138,0x151b25)
            items.add('structure',r,off,1.086,.115,.113,.136,white)
            items.add('lamp',r,off,.913,.061,.127,.141,sign>0?0xff9469:0xecfffe)
          }
          if(r.s%12===0&&openEdge){
            items.add('steel',r,(d+.227)*sign,.585,.09,.111,.15,0x34363b)
            items.add('lamp',r,(d+.213)*sign,.592,.075,.074,.161,sign>0?0xff7136:0xe6f6ff)
          }
        }
      }
    }
  }
  items.finish()
}
function matsFor(maps,season){
  const steel=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.61,metalness:.14})
  const cube=new T.BoxGeometry()
  return {
    cube,steel,structure:new T.MeshStandardMaterial({roughness:.85}),lamp:new T.MeshBasicMaterial({color:new T.Color(1.48,1.42,1.29)}),
    earth:surface(maps,season,{map:maps.albedo,side:T.DoubleSide},terrainGLSL),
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
    this.blocks=[]
    for(let start=0;start<route.length;start+=240){
      const path=Array.from({length:min(240,route.length-start)+1},(_,i)=>route.sample(start+i,true,true))
      const block=new T.Group();parent.add(block)
      pavement(block,path,mats)
      structures(block,path,mats)
      const mid=path[floor(path.length*.5)]
      this.blocks.push({block,mid,centre:V(mid.x,mid.y,mid.z)})
    }
  }
  update(ride,cam,time,dt,menu){
    const to=+ride.route.snow
    this.season.value=menu||dt===0?to:damp(this.season.value,to,2,dt)
    for(const {block,centre} of this.blocks)block.visible=centre.distanceToSquared(cam.position)<1340*1340
  }
}
