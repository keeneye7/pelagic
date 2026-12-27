import * as T from 'three'
import {rng,sin,cos,mix,clamp,smooth,noise,abs,floor,mod,min,max,hash,TAU} from './route.js'
import {Ocean} from './ocean.js'
import {Garden} from './scenery.js'

const CHUNK=72
const tile=(m,n=4)=>{m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=n;return m}
export async function loadArt(){
  const loader=new T.TextureLoader()
  const files=['asphalt_01_Diffuse','asphalt_01_nor_gl','grass_path_3_Diffuse','rock_face_03_Diffuse','grass_ground_Diffuse','palm_bark_Diffuse','coast_sand_01_Diffuse']
  const root=import.meta.env.BASE_URL+'art/'
  const maps=await Promise.all([...files.map(async f=>{
    const m=tile(await loader.loadAsync(root+f+'.jpg'),8)
    if(!f.includes('nor_gl'))m.colorSpace=T.SRGBColorSpace
    return m
  }),fetch(root+'air.bin').then(r=>{if(!r.ok)throw Error('air.bin '+r.status);return r.arrayBuffer()})])
  if(maps.at(-1).byteLength!==128**3*4)throw Error('Invalid atmosphere volume')
  return Object.fromEntries(['pavement','normal','dirt','rock','grass','bark','sand','air'].map((key,i)=>[key,maps[i]]))
}
function surfaces(art){
  const road=new T.MeshStandardMaterial({map:art.pavement,normalMap:art.normal,normalScale:new T.Vector2(.30,.30),roughness:.78,side:T.DoubleSide,vertexColors:true})
  road.onBeforeCompile=shader=>{
    shader.uniforms.gravel={value:art.dirt}
    shader.vertexShader='attribute vec3 line;varying vec3 track;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrack=line;')
    shader.fragmentShader='uniform sampler2D gravel;varying vec3 track;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 st=vMapUv;
      vec3 dark=texture2D(map,st).rgb;
      float grain=texture2D(map,st.yx*.16).r;
      float tread=abs(track.x);
      float border=1.-smoothstep(.025,.057,abs(tread-.894)*3.6-.04);
      float center=1.-smoothstep(.026,.063,tread*3.6);
      float dash=1.-smoothstep(1.93,2.,abs(mod(track.y,8.)-4.));
      float paint=max(border,dash*center)*smoothstep(.016,.069,dark.r)*.9;
      float dirt=track.z;
      dark=dark*(.89+grain*1.55)*vec3(.985,1.018,1.085);
      dark*=1.-.17*exp(-99.*pow(tread-.5,2.));
      dark=mix(dark,vec3(.79,.80,.74),paint);
      vec3 gravelCol=texture2D(gravel,st*vec2(.67,.63)).rgb*vec3(1.65,1.25,1.);
      gravelCol*=.79+.29*smoothstep(.3,.7,abs(track.x));
      diffuseColor.rgb*=mix(dark,gravelCol,dirt);
      diffuseColor.rgb*=1.-.28*smoothstep(.85,1.,tread);
    `)
  }
  const earth=new T.MeshStandardMaterial({vertexColors:true,map:art.grass,roughness:.96,side:T.DoubleSide})
  earth.onBeforeCompile=shader=>{
    shader.uniforms.cliffs={value:art.rock};shader.uniforms.sand={value:art.sand}
    shader.vertexShader='attribute vec3 ground;varying vec3 tri;varying vec3 hill;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntri=ground;hill=normal;')
    shader.fragmentShader='uniform sampler2D cliffs,sand;varying vec3 tri,hill;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 st=vMapUv;
      vec3 g=texture2D(map,st).rgb;
      float l=texture2D(map,st.yx*.087).g;
      vec3 cliff=texture2D(cliffs,st*vec2(.38,.42)+vec2(tri.x,0.)*.12).rgb;
      float a=clamp(2.*(1.-abs(hill.y))+tri.y+.87*l-.12,0.,1.);
      g*=vec3(.79,1.67,.75)*(.75+l*2.6);
      cliff=cliff*(.65+1.63*l)*vec3(1.33,1.27,1.16);
      vec3 m=mix(g,cliff,smoothstep(.13,.92,a));
      m=mix(m,texture2D(sand,st*.6).rgb*1.5,tri.z);
      diffuseColor.rgb*=m;
    `)
  }
  return {road,earth}
}
function grid(rows,cols,generate,custom,mat){
  const pos=[],uv=[],ex=[],ix=[],col=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<cols;j++){
    const [x,y,z,u,v,a,b,c,l=1,g=l,r=l]=generate(i,j)
    pos.push(x,y,z);uv.push(u,v);ex.push(a,b,c);col.push(l,g,r)
    if(i<rows&&j+1<cols){
      const n=i*cols+j
      ix.push(n,n+1,n+cols,n+1,n+cols+1,n+cols)
    }
  }
  const geo=new T.BufferGeometry()
  for(const [key,list,k] of [['position',pos,3],['uv',uv,2],[custom,ex,3],['color',col,3]])geo.setAttribute(key,new T.Float32BufferAttribute(list,k))
  geo.setIndex(ix);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true
  return mesh
}
const lat=[-345,-282,-223,-178,-142,-111,-85,-66,-52,-39,-31,-25,-20,-16,-13,-10,-8,-6,-4.5,-3.25,-2.25,-1.55,-.85,-.36,-.1,.1,.36,.85,1.55,2.25,3.25,4.5,6,8,10,13,16,20,25,31,39,52,66,85,111,142,178,223]
function land(start,route,materials){
  const rows=48, path=Array.from({length:rows+1},(_,i)=>route.sample(start+i*CHUNK/rows))
  if(path.every(r=>r.water>=.998))return []
  const ground=grid(rows,lat.length,(i,j)=>{
    const r=path[i], s=r.s, d=lat[j]
    const off=d+Math.sign(d)*(r.width-.48)
    const x=r.x+off
    const y=route.ground(r,off)-.026
    const m=smooth(1,9,abs(d)),p=noise(s*.042+off*.39)
    const color=.8+.31*p-.18*(1-m)
    return [x,y,start-s,off/4.5,s/4.5,y, m*.36*(sin(.17*s+off*.4)+.44),
      (1-smooth(.3,4,y))*smooth(.51,2.9,abs(off)),color,color*(1.03-.09*p),color*(.84+.19*p)]
  },'ground',materials.earth)
  const details=[-1,-.978,-.8,-.43,0,.43,.8,.978,1]
  const road=grid(rows,details.length,(i,j)=>{
    const r=path[i], s=r.s, d=details[j],off=d*r.width
    const cover=1-smooth(.05,.88,r.water)
    const x=r.x+off*cover, y=r.y+off*r.bank-.074*d*d-.027*(abs(d)>.99)-r.water*r.water*2.3
    const shade=1-.087*noise(s*.025+d)
    return [x,y,start-s,off/3.25,s/3.25,d,s,r.trail,shade]
  },'line',materials.road)
  return [ground,road]
}
function range(art){
  const mountains=new T.Group()
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:art.rock,roughness:1,side:T.DoubleSide,fog:false})
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float m=clamp(length(vViewPosition)/1900.,0.,1.);
      outgoingLight=mix(outgoingLight*.48,vec3(.44,.66,.91),.24+m*.58);
      #include <opaque_fragment>`)
  }
  for(let i=0;i<2;i++){
    const a=660+540*i, size=540+i*190
    const geo=new T.PlaneGeometry(2,2,576,54)
    const pos=geo.attributes.position,uv=geo.attributes.uv,cols=[]
    for(let k=0;k<pos.count;k++){
      const f=pos.getX(k)*Math.PI, u=.5-.5*pos.getY(k)
      const v=f+Math.PI+32*i
      const l=noise(v*1.7)+.42*noise(v*5.3)+.18*noise(v*14)+.08*noise(v*36)
      const m=.26+.68*smooth(.62,1.38,l)+.25*sin(f*3+i*3)
      const gap=1-.8*smooth(.2,.97,cos(f-.57+i*.32))
      const r=a+(u-.38)*size+50*sin(f*4+u*4)
      const h=clamp((1-abs(u-.47)*2)**2)
      const surf=sin(v*81+u*4)*2+sin(v*23-u*2)*5
      const elev=(l*165+45+100*i)*m*gap*h+surf*h*1.8-13
      pos.setXYZ(k,sin(f)*r,elev,-cos(f)*r)
      uv.setXY(k,v*33,u*7)
      const c=.69+.5*noise(f*24+u*7)
      cols.push(c*.53,c*.94,c*1.14)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,mat)
    mountains.add(mesh)
  }
  return mountains
}
export class World {
  constructor(scene,light,art){
    this.scene=scene;this.mats=surfaces(art)
    this.ocean=new Ocean(scene,light)
    this.garden=new Garden(scene,art,light)
    this.range=range(art);scene.add(this.range)
    this.chunks=new Map();this.base=0
  }
  add(id,route){
    const start=id*CHUNK,chunk=new T.Group()
    const meshes=land(start,route,this.mats)
    const wave=this.ocean.breaker(start,CHUNK,route)
    if(wave)meshes.push(wave)
    if(meshes.length)chunk.add(...meshes)
    this.garden.populate(chunk,start,CHUNK,route)
    this.chunks.set(id,chunk);this.scene.add(chunk)
  }
  drop(id,chunk) {
    this.scene.remove(chunk)
    chunk.traverse(m=>{
      if(m.isInstancedMesh)m.dispose()
      if(m.geometry&&!m.geometry.userData.shared)m.geometry.dispose()
    })
    this.chunks.delete(id)
  }
  update(s,route,cam,time){
    const here=floor(s/CHUNK)
    const first=here-2,last=here+10
    this.base=here*CHUNK
    for(const [id,chunk] of this.chunks){
      if(this.route!==route||id<first||id>last)this.drop(id,chunk)
    }
    this.route=route
    for(let id=first;id<=last;id++){
      if(!this.chunks.has(id))this.add(id,route)
      this.chunks.get(id).position.z=this.base-id*CHUNK
    }
    this.ocean.update(cam)
    this.range.position.z=cam.position.z
    this.range.rotation.y=.16*sin(s*.00047)
    this.garden.update(time,s,this.base,route,cam)
  }
}
