// SPDX-License-Identifier: MIT
import * as T from 'three'
import {distantShade} from './canopyShade.js'
import {V,Foliage} from '../models.js'
import {rng,hash,TAU,sin,cos,smooth,mix} from '../route.js'
import {crownReach} from './verge.js'
import {crown,pineAtlas} from './pineAtlas.js'

function scaffold(tree,id){
  const wood=new Foliage(),leaves=new Foliage(),random=rng(72164+id*1297)
  const tint=new T.Color()
  const trunk=tree.bole,segments=8
  for(let j=0;j<trunk.length;j++){
    const [x,y,z]=trunk[j]
    const r=(.0125-.0113*y)*(j===0?1.83:j===1?1.19:1)
    for(let k=0;k<segments;k++){
      const a=TAU*k/segments,d=r*(.916+.177*random())
      tint.setRGB(.206,.131,.086).multiplyScalar(.471+.312*random()+.19*y)
      const p=wood.add(x+cos(a)*d,y,z+sin(a)*d,0,0,tint)
      if(j){
        const q=k?p-1:p+segments-1
        wood.quad(q-segments,q,p-segments,p)
      }
    }
  }
  function stub(p,q,r,angle,shade){
    const dx=cos(angle),dz=sin(angle)
    tint.setRGB(.135,.088,.062).multiplyScalar(shade)
    for(let i=0;i<3;i++){
      const a=TAU*i/3,t=sin(a)*r
      const k=wood.add(p.x+t*dx,p.y+r*cos(a),p.z+t*dz,0,0,tint)
      wood.add(q.x+t*dx*.36,q.y+r*.36*cos(a),q.z+t*dz*.36,0,0,tint)
      const n=i?k-2:k+4
      wood.quad(n,n+1,k,k+1)
    }
  }
  // Distinct spray planes fork from each joint. Their longitudinal veins
  // meet the wood and their bent tips catch light from above.
  function shoot(a,b,width,twist,angle,shade){
    const dx=cos(angle)*width*cos(twist),dz=sin(angle)*width*cos(twist)
    const dy=sin(twist)*width
    const u=random()>.5?.501:.751
    tint.setScalar(shade*.509)
    const k=leaves.add(a.x-dx,a.y-dy,a.z-dz,u,.502,tint)
    leaves.add(a.x+dx,a.y+dy,a.z+dz,u+.248,.502,tint)
    tint.setScalar(shade*1.154)
    leaves.add(b.x-dx,b.y-dy,b.z-dz,u,.998,tint)
    leaves.add(b.x+dx,b.y+dy,b.z+dz,u+.248,.998,tint)
    leaves.quad(k,k+1,k+2,k+3)
  }
  for(const arm of tree.arms){
    const {r,dead,shade,az}=arm
    const p=V(...arm.p),q=V(...arm.q),b=V(...arm.tip)
    const across=az+Math.PI*.5
    if(dead){
      stub(p,q,.00273,across,.79)
      stub(q,b,.00147,across,.94)
      if(random()<.69)stub(q,q.clone().add(V(.47*r*cos(az+1),.29*r,.47*r*sin(az+1))),.00126,az,.82)
      continue
    }
    if(r>.127)stub(p,q,.0017+.0072*r,across,shade*.818)
    const w=.312*r+.0097
    const lean=(random()-.5)*1.16
    shoot(p,b,w,lean,across,shade)
    shoot(p,b,w*.835,lean+1.52,across,shade)
    const forks=r>.129?3:2
    for(let j=0;j<forks;j++){
      const angle=az+(j%2?1:-1)*(.474+.878*random())
      const length=r*(.381+.312*random())
      const a=q.clone().lerp(b,random()*.632-.209)
      const c=a.clone().add(V(length*cos(angle),length*(-.187+.781*random()),length*sin(angle)))
      shoot(a,c,w*(.512+.374*random()),.4+random()*2.,angle+1.57,shade*(.782+.437*random()))
    }
  }
  const geometry=leaves.build(false),{position,normal}=geometry.attributes
  for(let i=0;i<position.count;i++){
    const y=position.getY(i)
    const axis=V(position.getX(i),.015+.053*y,position.getZ(i))
    const d=(normal.getY(i)<0?-.042:.042)
    axis.addScaledVector(V().fromBufferAttribute(normal,i),d).normalize()
    normal.setXYZ(i,axis.x,axis.y,axis.z)
  }
  return {wood:wood.build(false),leaf:geometry}
}

function needles(atlas,U,limit,base,remote=false){
  // Footprints recognizes the original fir material slot. The projected
  // color pass replaces it with the local atlas, shared with branch shadows.
  const far=remote||!!base,map=base||atlas
  const m=new T.MeshStandardMaterial({map,roughness:1,side:T.DoubleSide,alphaTest:far?.486:.454,vertexColors:true})
  m.customProgramCacheKey=()=>remote?'sierra-slope':far?'sierra-edge':'sierra-shoots'
  m.onBeforeCompile=s=>{
    s.uniforms.standLimit=limit
    if(far)s.uniforms.crowns={value:atlas}
    s.uniforms.sunRay=U.sun
    s.uniforms.breeze=U.now
    const varying='varying float tip,transition;\n'
    const streams=remote?'attribute vec4 seedling;attribute vec3 habit;\n':''
    s.vertexShader=streams+varying+'uniform float standLimit,breeze;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 axis=${remote?'seedling.xz':'instanceMatrix[3].xz'};
        vec2 delta=cameraPosition.xz-axis;
        float r=length(delta);
        transition=clamp((r/standLimit-.438)/.562,0.,1.);
        tip=position.y;
        ${far?`
        vec2 right=vec2(delta.y,-delta.x)/max(.001,r);
        float view=fract(axis.x*.714+axis.y*.831);
        if(fract(view*2.)>.5)right*=-1.;
        vMapUv.x+=floor(view*2.)*.25;
        ${remote?`
          transformed.xz=axis+right*(position.x*habit.x)+vec2(1.,.48)*habit.y*position.y;
          transformed.y=seedling.y+seedling.w*position.y;
          vMapUv+=vec2(mod(habit.z,2.),floor(habit.z*.5))*.5;
        `:`
          vec2 localX=normalize(instanceMatrix[0].xz);
          vec2 localZ=normalize(instanceMatrix[2].xz);
          transformed.xz=position.x*vec2(dot(right,localX),dot(right,localZ));
        `}
        `:`
        float phase=instanceMatrix[3].x*.127+instanceMatrix[3].z*.091+breeze;
        transformed.x+=.011*length(position.xz)*tip*(sin(phase+tip*12.)+.63*sin(phase*1.67+position.z*14.));
        `}
      `)
    s.fragmentShader=varying+'uniform sampler2D crowns;uniform vec3 sunRay;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        vec4 spray=texture2D(${far?'crowns':'map'},vMapUv,-.21);
        vec3 fill=spray.rgb/max(.001,spray.a);
        float exposed=fill.r;
        float wood=fill.g;
        float t=smoothstep(.16,1.,tip);
        vec3 pigment=vec3(.094,.14,.074)*(.116+exposed*exposed*1.544);
        vec3 stem=vec3(.082,.059,.047)*(.37+.91*exposed);
        diffuseColor*=vec4(mix(pigment,stem,wood),spray.a);
        ${far?`
          float reach=2.*abs(fract(vMapUv.x*4.)-.5);
          float phase=clamp(.146+.679*reach+.289*(.562-exposed)+.101*(fill.b-.5)+.427*smoothstep(.902,.99,tip),.087,.823);
          diffuseColor.a*=smoothstep(phase-.157,phase+.157,transition);
          diffuseColor.a*=1.-wood*(1.-smoothstep(.684,.864,transition));
          diffuseColor.a*=1.+.576*wood+.442*smoothstep(374.,1268.,length(vViewPosition));`:`
          float phase=clamp(.241+.52*fract(vMapUv.y*2.)+.547*(exposed-.586),.138,.871);
          diffuseColor.a*=1.-smoothstep(phase-.126,phase+.126,transition);`}
      `)
      .replace('#include <normal_fragment_maps>',far?`
        vec2 delta=normalize((transpose(mat3(viewMatrix))*vViewPosition).xz);
        float a=(fill.b-.5)*2.31;
        vec2 v=delta*.324+vec2(delta.y,-delta.x)*a;
        normal=mat3(viewMatrix)*normalize(vec3(v.x,.143+.113*t,v.y));
      `:'normal=normalize(vNormal);')
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float back=max(0.,dot(normalize(-vViewPosition),mat3(viewMatrix)*sunRay));
        reflectedLight.directDiffuse*=.548+.593*t;
        reflectedLight.indirectDiffuse*=.584+.577*t;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(vec3(.144,.162,.178)+
          vec3(.439,.413,.192)*(.36+.64*t)*back*exposed*(1.-wood));
        reflectedLight.directSpecular*=.102;
        reflectedLight.indirectSpecular*=.089;
      `)
  }
  return m
}

function upright(id){
  const g=new Foliage(),white=new T.Color(1,1,1)
  const u=id%2*.5,v=id<2?0:.5
  for(let j=0;j<2;j++)for(let i=0;i<2;i++)
    g.add((i-.5)*.52459,(j*512-36)/461,0,u+.25*i,v+.5*j,white)
  g.quad(0,1,2,3)
  return g.build(false)
}

function timber(art,limit){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1})
  m.onBeforeCompile=s=>{
    s.uniforms.plates={value:art.bark}
    s.uniforms.standLimit=limit
    s.vertexShader='uniform float standLimit;varying vec3 rings;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 axis=instanceMatrix[3].xyz;
        float fade=smoothstep(.791*standLimit,standLimit,distance(axis.xz,cameraPosition.xz));
        transformed.xz*=1.-fade;
        rings=position*vec3(length(instanceMatrix[0].xz),instanceMatrix[1].y,length(instanceMatrix[0].xz));
      `)
    s.fragmentShader='uniform sampler2D plates;varying vec3 rings;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=vec2(rings.x+rings.z*.573,rings.y);
        float ridge=texture2D(plates,p*vec2(1.49,.319)).r;
        float scale=texture2D(plates,p*vec2(3.77,.44)+.154*ridge).g;
        float cut=texture2D(plates,p*vec2(11.1,.96)+vec2(scale*.133,ridge)).r;
        diffuseColor.rgb*=clamp(.095+2.1*ridge+3.3*scale+1.45*cut,.113,1.498);
        diffuseColor.rgb*=mix(vec3(.468,.531,.577),vec3(1.),smoothstep(.079,.241,rings.y*.061));
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directSpecular*=.157;
        reflectedLight.directDiffuse*=.762;
      `)
  }
  return m
}

function floodplain(rivers){
  const bins=new Map(),ix=x=>Math.floor(x/48),key=(i,j)=>i*4096+j
  for(const stream of rivers)for(const p of stream.points){
    const [x,n,,r]=p,w=r+5
    for(let i=ix(x-w);i<=ix(x+w);i++)for(let j=ix(-n-w);j<=ix(-n+w);j++){
      const k=key(i,j)
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(p)
    }
  }
  return (x,z)=>{
    const bucket=bins.get(key(ix(x),ix(z)))
    return !!bucket?.some(([a,b,,r])=>(a-x)**2+(b+z)**2<(r+4.81)**2)
  }
}

// Keep the source locations except inside the stream margins. Add younger
// trees around stands on fertile benches, never in the riding corridor.
export function sierraStand(kit,heights,fit,art,source){
  const {root,U}=kit,trees=[0,1,2].map(crown)
  const map=pineAtlas(trees),limit={value:73}
  const far=needles(map,U,limit,art.fir),leaf=needles(map,U,limit,false),bark=timber(art,limit)
  far.addEventListener('dispose',()=>map.dispose())
  const types=trees.map((tree,id)=>{
    const shape=scaffold(tree,id)
    const panel=upright(id)
    return {...shape,panel,stand:[],radius:crownReach(panel,shape.wood,shape.leaf)+.025}
  })
  const cells=new Map(),wet=floodplain(kit.data.rivers),stamps=new Set()
  let distant=[]
  const hashId=(x,z)=>Math.floor(x/112)*4096+Math.floor(z/112)
  // Only keep the CPU transforms for trees that can enter the near ring.
  const path=kit.route.data
  for(let t=0;t<path.length;t+=27){
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const id=hashId(path[t]+112*i,-path[t+1]+112*j)
      stamps.add(id)
      if(Math.max(Math.abs(i),Math.abs(j))<2&&!cells.has(id))cells.set(id,[])
    }
  }
  const roots=new Set(),rootKey=(x,z)=>Math.floor(x*1.23)*32768+Math.floor(z*1.23)
  for(let i=0;i<source.length;i+=4)roots.add(rootKey(.5*source[i],-.5*source[i+1]))
  function crowded(x,z){
    const code=rootKey(x,z)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      if(roots.has(code+i*32768+j))return true
    }
    roots.add(code)
    return false
  }
  const place=(x,z,y,size,sx,mat,color,id,room)=>{
    const kind=types[id],width=Math.min(sx,room/kind.radius)
    if(width<.32)return
    const h=Math.min(size,width*4.52)
    const lean=sin(x*1.117+z*1.79)*.021*width
    const key=hashId(x,z)
    y-=.024*h
    if(!stamps.has(key)){
      distant.push(x,y,z,h,width,lean,id,color.r,color.g,color.b)
      return
    }
    mat.scale(V(width,h,width)).setPosition(x,y,z)
    mat.elements[4]=lean;mat.elements[6]=.48*lean
    const p={x,z,kind,mat,color}
    kind.stand.push(p)
    cells.get(key)?.push(p)
  }
  function seed(x,z,y,size,sx,mat,color,cover,index){
    const k=hash(index+7817),type=k<.383?0:k<.74?1:2
    const width=sx*(1.121+.191*hash(index+721))
    const height=size*(.963+.167*hash(index+7101))
    // Sporadic dry or exposed needles lean towards bronze, rather than
    // changing species or dropping whole tiers of branches with distance.
    const dry=smooth(.911,.992,hash(index+991))
    color.r*=1.+dry*.441
    color.g*=1.-dry*.192
    color.b*=1.-dry*.087
    if(!wet(x,z))place(x,z,y,height,width,mat,color,type,fit(x,z,width*types[type].radius))
    const random=rng(index*491+878776)
    const dx=heights.sample(x+3,z)-heights.sample(x-3,z)
    const dz=heights.sample(x,z+3)-heights.sample(x,z-3)
    const slope=Math.hypot(dx,dz)/6
    const bench=smooth(.12,.53,slope),upland=smooth(1260,1420,y)
    const green=smooth(.296,.791,cover)
    const n=Math.floor(random()+(.298+green*.777+bench*4.69+upland*11.2)*(.447+1.15*random()))
    for(let i=0;i<n;i++){
      const a=random()*TAU,r=3.1+random()*(10.1+bench*9+upland*21)
      const u=x+r*cos(a),v=z+r*sin(a)
      if(fit(u,v,18)<18||wet(u,v))continue
      const q=heights.sample(u,v)
      if(Math.abs(q-y)>r*.884)continue
      const east=heights.sample(u+3,v)-heights.sample(u-3,v)
      const north=heights.sample(u,v+3)-heights.sample(u,v-3)
      if(east*east+north*north>30||crowded(u,v))continue
      const h=(4.37+random()**1.26*(10.4+size*.361))*(1.+.17*upland)
      const shade=.452+random()*.442,tint=random()
      const c=new T.Color(.884+tint*.23,.935+tint*.114,1.05-tint*.29).multiplyScalar(shade)
      const habit=random()<.53?1:random()<.61?2:0
      place(u,v,q,h,h*(.624+.531*random()),new T.Matrix4().makeRotationY(a),c,habit,18)
    }
  }
  function add(geometry,m,n,detail){
    const mesh=new T.InstancedMesh(geometry,m,n)
    mesh.castShadow=mesh.receiveShadow=detail
    mesh.frustumCulled=false
    mesh.renderOrder=detail?0:2
    mesh.name=detail?'Sierra branches':'Sierra stand'
    root.add(mesh)
    return mesh
  }
  function finish(){
    roots.clear()
    for(const k of types){
      const mesh=add(k.panel,far,k.stand.length,false)
      k.stand.forEach((p,j)=>{mesh.setMatrixAt(j,p.mat);mesh.setColorAt(j,p.color)})
      k.stand=null
      k.lod=[add(k.leaf,leaf,164,true),add(k.wood,bark,164,true)]
      for(const m of k.lod){
        m.setColorAt(0,new T.Color())
        m.count=0
        m.instanceMatrix.setUsage(T.DynamicDrawUsage)
        m.instanceColor.setUsage(T.DynamicDrawUsage)
      }
    }
    // Trees outside the 225 m contact field need no instance matrices,
    // shadow stamps or per-frame updates. Keep ten floats per seedling.
    const stream=new T.InstancedInterleavedBuffer(new Float32Array(distant),10)
    const geo=new T.InstancedBufferGeometry().copy(upright(0))
    geo.setAttribute('seedling',new T.InterleavedBufferAttribute(stream,4,0))
    geo.setAttribute('habit',new T.InterleavedBufferAttribute(stream,3,4))
    geo.setAttribute('color',new T.InterleavedBufferAttribute(stream,3,7))
    geo.instanceCount=stream.count
    const hills=new T.Mesh(geo,needles(map,U,limit,null,true))
    hills.name='Sierra slopes'
    hills.frustumCulled=false
    hills.renderOrder=2
    root.add(hills)
    distantShade(kit)
    distant=null
    stamps.clear()
  }
  function update(x,z,radius){
    const nearby=[]
    limit.value=radius-13
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const group=cells.get(hashId(x+112*i,z+112*j))
      if(!group)continue
      for(const p of group){
        p.dist=(p.x-x)**2+(p.z-z)**2
        if(p.dist<radius*radius)nearby.push(p)
      }
    }
    nearby.sort((a,b)=>a.dist-b.dist)
    for(const k of types)k.count=0
    for(const p of nearby){
      if(p.kind.count>=164)continue
      const i=p.kind.count++
      for(const mesh of p.kind.lod){
        mesh.setMatrixAt(i,p.mat)
        mesh.setColorAt(i,p.color)
      }
    }
    for(const k of types)for(const m of k.lod){
      m.count=k.count
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
    }
  }
  return {seed,finish,update}
}
