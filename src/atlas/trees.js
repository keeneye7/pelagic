import * as T from 'three'
import {Foliage,V} from '../models.js'
import {crownReach,roadClearance} from './verge.js'
import {sierraStand} from './conifers.js'
import {fir,needles} from '../forest.js'
import {cos,sin,TAU,rng,hash} from '../route.js'

function spray(g,id,x,y,z,w,h,a,b,bright=1){
  const u=id%4*.25,v=.75-Math.floor(id/4)*.25
  const dx=.5*w*cos(a),dz=-.5*w*sin(a)
  const top=new T.Color(bright,.928*bright,1.08*bright)
  const low=top.clone().multiplyScalar(.53)
  const k=g.add(x-dx,y,z-dz,u+.003,v+.003,low)
  g.add(x+dx,y,z+dz,u+.247,v+.003,low)
  x+=sin(b)*sin(a)*h;z+=sin(b)*cos(a)*h;y+=cos(b)*h
  g.add(x-dx,y,z-dz,u+.003,v+.247,top)
  g.add(x+dx,y,z+dz,u+.247,v+.247,top)
  g.quad(k,k+1,k+2,k+3)
}
function branches(g,start,end,ra,rb){
  const z=end.clone().sub(start).normalize()
  const x=V(1,0,0).cross(z).normalize(),y=z.clone().cross(x)
  const c=new T.Color(.274,.184,.132)
  const seg=5
  for(let i=0;i<=seg;i++){
    const v=x.clone().multiplyScalar(cos(i*TAU/seg)).addScaledVector(y,sin(i*TAU/seg))
    const a=start.clone().addScaledVector(v,ra)
    const b=end.clone().addScaledVector(v,rb)
    const k=g.add(a.x,a.y,a.z,i/seg,.01,c)
    g.add(b.x,b.y,b.z,i/seg,.82,c)
    if(i)g.quad(k-2,k,k-1,k+1)
  }
}
// The long-range crown is supplementary to the limbs. Its size, phase
// and orientation don't depend on distance or which pass is drawing it.
function broadleaf(kind){
  const far=new Foliage(),leaf=new Foliage(),stem=new Foliage()
  const random=rng(20833+kind*243)
  const span=kind===2?.483:.87+kind*.172
  for(let i=0;i<3;i++)spray(far,kind+12,0,0,0,span,1,i*Math.PI/3,0,.89)
  const elbow=V(.012,.282,-.021),trunk=V(.029,.631,.017)
  branches(stem,V(0,-.104,0),elbow,.021,.017);branches(stem,elbow,trunk,.017,.009)
  for(let j=0;j<13;j++){
    const t=j/13,az=j*2.39996+random()*.63
    const origin=elbow.clone().lerp(trunk,t)
    const r=span*(.23+.11*random())*Math.sqrt(1-t*.88)
    const end=V(cos(az)*r,.458+.388*t+.043*random(),sin(az)*r)
    const bend=origin.clone().lerp(end,.666)
    bend.y-=.053*random()
    branches(stem,origin,bend,.0088,.0054);branches(stem,bend,end,.0054,.0026)
    for(let i=0;i<7;i++){
      const dir=az+(random()-.5)*3.
      const reach=span*(.053+random()*.129)
      const pt=end.clone().add(V(reach*cos(dir),.026+.077*random(),reach*sin(dir)))
      if(i<4)branches(stem,bend,pt,.0039,.00096)
      for(let k=0;k<3;k++){
        const a=random()*TAU,shade=.53+.57*random()
        spray(leaf,8+Math.floor(random()*4),pt.x,pt.y-.054,pt.z,
          (.09+.12*random())*span,.092+.164*random(),a,1.61*(random()-.42),shade)
      }
    }
  }
  const out=leaf.build(false),pos=out.attributes.position
  const n=out.attributes.normal
  for(let j=0;j<pos.count;j++){
    const dir=V(pos.getX(j),.22+pos.getY(j)-.59,pos.getZ(j))
    dir.x+=n.getX(j)*.114;dir.y+=n.getY(j)*.139;dir.z+=n.getZ(j)*.109
    dir.normalize();n.setXYZ(j,dir.x,dir.y,dir.z)
  }
  return [far.build(true),out,stem.build(false)]
}
function pineGrove(){
  const trunk=new Foliage()
  let from=V(0,-.091,0)
  for(let i=1;i<=6;i++){
    const point=V(.012*sin(i),.15*i,.006*i)
    branches(trunk,from,point,.0138-.0017*i,.0123-.0017*i)
    from=point
    if(i<2)continue
    for(let j=0;j<5;j++){
      const az=i*5.91+j*TAU/5,d=.169-.0184*i
      branches(trunk,point,point.clone().add(V(d*cos(az),.016,d*sin(az))),.0037,.0009)
    }
  }
  const upper=g=>{
    const a=g.attributes.position
    for(let i=0;i<a.count;i++){
      const y=a.getY(i)
      a.setXYZ(i,a.getX(i)*.773,.14+.86*y,a.getZ(i)*.773)
    }
    return g
  }
  return [upper(fir()),upper(fir(true,true)),trunk.build()]
}
function pineNeedles(art,U){
  const mat=needles(art.fir,{value:0})
  const before=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>'sierra-pine'
  mat.onBeforeCompile=s=>{
    before(s)
    s.uniforms.sunPine=U.sun
    s.vertexShader='varying float apex;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        apex=position.y;
        float shelter=.5+.5*sin(instanceMatrix[3].x*11.1+instanceMatrix[3].z);
        transformed.y=mix(.016+.993*position.y,.26+.74*position.y,shelter);
      `)
    s.fragmentShader='varying float apex; uniform vec3 sunPine;\n'+s.fragmentShader
      .replace('vec3 pine=vec3(.067,.158,.091)*(.129+1.22*sunlight*sunlight);',`
        vec3 pine=vec3(.079,.147,.075)*(.129+1.66*sunlight*sunlight);
      `)
      .replace('reflectedLight.indirectDiffuse+=diffuseColor.rgb*.21;',`
        float top=smoothstep(.17,.94,apex);
        float back=clamp(dot(normalize(-vViewPosition),mat3(viewMatrix)*sunPine),0.,1.);
        reflectedLight.directDiffuse*=.684+top*.536;
        reflectedLight.indirectDiffuse*=.539+.656*top;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.196,.193,.175)+
          vec3(.467,.441,.205)*(.35+.65*top)*back*sunlight);
        reflectedLight.indirectSpecular*=.113;
        reflectedLight.directSpecular*=.142;
      `)
  }
  return mat
}
function broadMaterial(art,U){
  const mat=new T.MeshStandardMaterial({map:art.canopy,side:T.DoubleSide,vertexColors:true,roughness:.991,alphaTest:.31})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.breeze=U.now
    shader.vertexShader=`uniform float breeze;varying vec3 volume;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      volume=instanceMatrix[3].xyz;
      transformed.x+=.0028*position.y*(sin(breeze*1.21+volume.x*.14+14.*position.z)+
        .52*sin(breeze*2.15+volume.z*.74+33.*position.y));
    `)
    shader.fragmentShader='varying vec3 volume;\n'+shader.fragmentShader
      .replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float g=dot(diffuseColor.rgb,vec3(.24,.67,.09));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(g),.242)*vec3(.91,.921,1.138);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.634,.812,.85),1.-smoothstep(.23,.266,vMapUv.y));
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directSpecular*=.047;
        reflectedLight.indirectSpecular*=.041;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.119;
      `)
  }
  return mat
}
// Instance the skyline once. Fill a much smaller set of close branches
// from a spatial hash when the rider crosses a 9 m boundary.
export function woods(kit,art,trees,heights){
  const {data:d,root,U}=kit
  const random=rng(187681),cells=new Map()
  const pines=d.park?d.id==='zion'?.16:.832:0
  const foliage=broadMaterial(art,U)
  const bark=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})
  bark.onBeforeCompile=s=>{
    s.uniforms.furrows={value:art.bark}
    s.vertexShader='varying vec3 trunkPos;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      trunkPos=(instanceMatrix*vec4(position,1.)).xyz;
    `)
    s.fragmentShader='varying vec3 trunkPos; uniform sampler2D furrows;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uv=vec2(trunkPos.x*.84+trunkPos.z*.54,trunkPos.y)*vec2(.72,.39);
        float a=texture2D(furrows,uv).r;
        float b=texture2D(furrows,uv*vec2(3.96,.987)+a*.033).g;
        diffuseColor.rgb*=min(1.59,.423+2.59*a+2.86*b);
      `)
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.directSpecular*=.273;')
  }
  const fit=roadClearance(kit.route)
  const sierra=d.id==='yosemite'?sierraStand(kit,heights,fit,art,trees):null
  const firMat=sierra?null:pineNeedles(art,U)
  const kinds=Array.from({length:pines&&!sierra?4:3},(_,i)=>{
    const [geo,detail,wood]=i===3?pineGrove():broadleaf(i)
    return {geo,detail,wood,m:i===3?firMat:foliage,stand:[]}
  })
  for(const k of kinds)k.radius=crownReach(k.geo,k.detail,k.wood)
  const scale=d.park?4:3,hashId=(x,z)=>Math.floor(x/100)*1000+Math.floor(z/100)
  for(let i=0;i<trees.length;i+=scale){
    const x=d.park?trees[i]*.5:trees[i],z=d.park?-trees[i+1]*.5:-trees[i+1]
    const y=d.park?heights?.sample(x,z)??trees[i+2]*.1:trees[i+2]
    const density=d.park?trees[i+3]*.001:0
    const pine=random()<(d.id==='zion'?pines*(1.36-density):pines)
    const index=pine?3:Math.floor(random()*2.58)
    const size=pine?(d.id==='zion'?5.3:13.)*(.71+1.84*random()):
      (d.id==='zion'?2.58+10.91*density*density:d.id==='yosemite'?9.7:7.44)*(.649+.992*random())
    const sx=size*(pine?.619+random()*.372:.728+random()*.471)
    const mat=new T.Matrix4().makeRotationY(random()*TAU)
    const light=(.56+random()*.49)*(d.park?.74+density*.641:1)
    const color=d.id==='zion'?new T.Color(1.328,1.018,.786):
      d.id==='nyc'?new T.Color(1.13,.948,.91):new T.Color(.982,.952,1.)
    if(pine){
      const sun=hash(i+61015)
      color.setRGB(.784+sun*.713,.913+sun*.293,1.-sun*.298)
    }
    if(d.id==='nyc'&&random()<.17)color.setRGB(1.61,.913,.69)
    color.multiplyScalar(light)
    if(pine&&sierra){
      sierra.seed(x,z,y,size,sx,mat,color,density,i)
      continue
    }
    const radius=kinds[index].radius
    const width=fit(x,z,sx*radius)/radius
    if(width<.23)continue
    const h=Math.min(size,width*(pine?4.6:2.74))
    mat.scale(V(width,h,width)).setPosition(x,y-(d.park?.05*h:.233),z)
    const cell=hashId(x,z),entry={x,z,index,mat,color}
    if(!cells.has(cell))cells.set(cell,[])
    cells.get(cell).push(entry)
    kinds[index].stand.push(entry)
  }
  function add(geometry,material,n,shadow,reflect){
    const mesh=new T.InstancedMesh(geometry,material,n)
    mesh.castShadow=shadow;mesh.receiveShadow=shadow
    mesh.frustumCulled=false
    if(reflect)mesh.layers.enable(4)
    root.add(mesh)
    return mesh
  }
  for(const kind of kinds){
    const {geo,m,stand}=kind
    const all=add(geo,m,stand.length,false,!d.park)
    all.renderOrder=2
    if(kind.m===firMat){
      // Keep the height-adjusted pine canopy grounded after the branch
      // meshes leave the near ring. Four triangles per distant tree.
      const g=new Foliage()
      for(let i=0;i<2;i++){
        const x=i?.012:0,z=i?0:.012
        const low=new T.Color(.083,.057,.033),high=new T.Color(.109,.087,.059)
        const j=g.add(-x,-.074,-z,0,0,low)
        g.add(x,-.074,z,1,0,low)
        g.add(-x*.716,.519,-z*.716,0,1,high)
        g.add(x*.716,.519,z*.716,1,1,high)
        g.quad(j,j+1,j+2,j+3)
      }
      const stems=add(g.build(false),bark,stand.length,false,false)
      for(let j=0;j<stand.length;j++)stems.setMatrixAt(j,stand[j].mat)
    }
    for(let j=0;j<stand.length;j++){
      all.setMatrixAt(j,stand[j].mat);all.setColorAt(j,stand[j].color)
    }
    const limit=kind.limit=kind.m===firMat?384:228
    kind.lod=[add(kind.detail,m,limit,true,false)]
    if(kind.wood)kind.lod.push(add(kind.wood,bark,limit,true,false))
    for(const mesh of kind.lod){
      mesh.setColorAt(0,new T.Color(1,1,1));mesh.count=0
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    }
  }
  sierra?.finish()
  let key=''
  return (cam,level)=>{
    const {x,z}=cam.position
    const next=Math.floor(x/9)+':'+Math.floor(z/9)+':'+level
    if(key===next)return
    key=next
    const radius=[40,52,76,93][level]
    sierra?.update(x,z,radius)
    const nearby=[]
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const group=cells.get(hashId(x+100*i,z+100*j))
      if(!group)continue
      for(const p of group){
        p.dist=(x-p.x)**2+(z-p.z)**2
        if(p.dist<radius*radius)nearby.push(p)
      }
    }
    nearby.sort((a,b)=>a.dist-b.dist)
    for(const kind of kinds)kind.count=0
    for(const p of nearby){
      const kind=kinds[p.index]
      if(kind.count>=kind.limit)continue
      const idx=kind.count++
      for(const mesh of kind.lod){
        mesh.setMatrixAt(idx,p.mat);mesh.setColorAt(idx,p.color)
      }
    }
    for(const kind of kinds)for(const mesh of kind.lod){
      mesh.count=kind.count;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
    }
  }
}
