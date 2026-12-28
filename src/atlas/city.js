import {rooftop} from './rooftop.js'
import * as T from 'three'
import {rng,hash,smooth} from '../route.js'

const palettes={
  nyc:[[0x668592,0x91a7a9,0x899ca2,0x557280],[0xb3a38b,0xbebdb8,0xc2b292,0xc2ab98],
    [0x95634d,0x7a5245,0x754e42,0x9b775e,0x5e4c46],[0xa59284,0x88837d,0xa49083]],
  seoul:[[0x778693,0x7796a2,0x96a9b4,0x637d8b],[0xc4bcae,0xe3d8c9,0xc0b8a2,0xb2a895],
    [0x8f6857,0xa98671,0xb3a496],[0xd4cdc0,0xc6bab1,0xd0d0c8,0xbebdbc]],
  tokyo:[[0x7a8895,0x9eb3b8,0xaeacaa,0x757e85],[0xbeb9a7,0xb2aaa0,0xd1c7ba],
    [0xb9977e,0xb5a699,0x8d6b5f,0xb18a71],[0xb7a499,0xcebeaa,0xccc3bb,0xa9b1b9]]
}
export function district(kit){
  const {data:d}=kit
  const random=rng(83189),pal=palettes[d.id]
  for(let i=0;i<d.buildings.length;i++){
    if(kit.omitted.has(i))continue
    const [height,ring]=d.buildings[i]
    const size=ring.length
    if(size<3||height<1)continue
    const category=d.buildingClasses?.[i]
    const stone=height>51||random()<.54
    const style=category==='A'?3:height>92||category==='O'?(random()<.75?0:1):
      d.id==='nyc'?(stone?1:2):random()<.54?3:stone?1:2
    const floor=height/Math.max(1,Math.round(height/(style===0?3.79:2.96+random()*.49)))
    const options={style,floor,bay:style===0?1.4+.81*random():2.24+random()*.93}
    const color=pal[style][Math.floor(random()*pal[style].length)]
    const ground=kit.ground(i),top=ground+height
    options.offsetZ=ground
    options.parcel=hash(i+19303)
    // Distinguish infill brick, pale masonry and newer curtain walls
    // independently of the geometry RNG used by roofs and the next lot.
    if(d.id==='nyc'&&style===1&&height<96&&options.parcel<.547)options.style=2
    if(d.id==='tokyo'&&height>25&&options.parcel>.74){
      options.style=0
      options.bay=1.64+.407*hash(i+51283)
    }
    let x=0,n=0,longest=0,a0=0
    const roof=[]
    for(let j=0;j<size;j++){
      const [ax,ay]=ring[j],[bx,by]=ring[(j+1)%size]
      x+=ax;n+=ay;roof.push(new T.Vector2(ax,ay))
      const len=Math.hypot(bx-ax,by-ay)
      if(len<.01)continue
      if(len>longest){longest=len;a0=Math.atan2(by-ay,bx-ax)}
      const base=Math.min(-.27,ground-4.)
      kit.facade([ax,ay,base],[bx,by,base],[bx,by,top],[ax,ay,top],color,options)
    }
    x/=size;n/=size
    const point=j=>[ring[j][0],ring[j][1],top]
    const slate=hash(51241+i)>.52?0x8c8a83:0x77746b
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(roof,[]))kit.face(point(a),point(b),point(c),null,slate)
    let hasPlant=false
    // Small penthouses break up otherwise machine-straight roof lines.
    if(longest>13&&height>13&&random()<.48){
      hasPlant=true
      const z=Math.min(5.4,height*.058),w=Math.min(10,longest*.29)
      kit.box([x,n,top+z*.5],[w,w*.73,z],slate,a0,'metal')
      if(height>56&&random()<.46){
        kit.tube([x,n,top+z],[x,n,top+z+5.4],.108,0x75685c,4,.047)
        kit.box([x,n,top+z+5.4],[.26,.26,.34],0xfe4c32,0,'light')
      }
    }
    if(!hasPlant)rooftop(kit,i,x,n,top,a0)
  }
}

// Preserve planted areas in the park. The approach, elevated ramps and
// warehouse blocks sit on large, continuous aprons of concrete instead.
function builtLand(route){
  if(route.mode!=='nyc')return ()=>0
  const points=new Map(),cell=(x,z)=>4096*Math.floor(x/48)+Math.floor(z/48)
  for(let i=0;i<=route.length;i+=6){
    const x=route.axis(i,0),z=-route.axis(i,1)
    const key=cell(x,z)
    if(!points.has(key))points.set(key,[])
    points.get(key).push(x,z,i)
  }
  return (x,z,dist)=>{
    if(dist>45)return 0
    let best=Infinity,s=1300
    const c=cell(x,z)
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const pts=points.get(c+a+b*4096)
      if(!pts)continue
      for(let j=0;j<pts.length;j+=3){
        const d=(pts[j]-x)**2+(pts[j+1]-z)**2
        if(d<best){best=d;s=pts[j+2]}
      }
    }
    const factor=1-smooth(859,880,s)+smooth(2468,2482,s)
    return factor*(1-smooth(12,s>3760?44:21,dist))
  }
}

function bankMaterial(art,d){
  const mat=new T.MeshStandardMaterial({map:art.grass,roughness:.92})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.fines={value:art.dirt}
    shader.uniforms.grit={value:art.pavement}
    shader.uniforms.town={value:d.id==='tokyo'?2:d.id==='seoul'?1:0}
    shader.vertexShader=`
      attribute vec2 verge;
      attribute float apron;
      varying float built;
      varying vec2 vStrip;
      varying vec3 bankXYZ;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      bankXYZ=position;
      vStrip=verge;built=apron;
    `)
    shader.fragmentShader=`
      uniform sampler2D fines,grit;
      uniform float town;
      varying float built;
      varying vec3 bankXYZ;
      varying vec2 vStrip;
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 uvMap=bankXYZ.xz*.18;
      vec3 grass=texture2D(map,uvMap).rgb;
      float dust=texture2D(fines,uvMap*.587).r;
      float urban=texture2D(grit,uvMap*.82).g;
      float track=vStrip.x;
      float margin=vStrip.y;
      float shade=texture2D(fines,uvMap*.119).r;
      float grassLimit=(town>.5&&town<1.5)?2.76:3.51;
      // The source texture is dry straw. Retain its luminance at two
      // scales, then grade the turf from clipped tips to moist banks.
      vec2 crossGrain=uvMap*mat2(2.132,-1.519,1.519,2.132);
      float tips=texture2D(map,crossGrain+shade*.23).g;
      float blades=dot(grass,vec3(.32,.57,.11))+.73*(tips-.119);
      float growth=smoothstep(.093,.254,shade*.79+dust*.21);
      float wet=1.-smoothstep(1.5,10.,margin);
      vec3 greens=mix(vec3(.831,1.046,.399),vec3(.367,.966,.313),
        min(1.,.082+.789*growth+.235*wet));
      greens*=max(.042,blades)*(.714+1.49*shade)*(1.-.169*wet);
      float cityBlock=smoothstep(38.,127.,track+.51*margin);
      float vegetation=smoothstep(grassLimit,grassLimit+.42,track+.17*(shade-.19));
      vegetation*=(1.-cityBlock)*smoothstep(.38,1.4,margin);
      if(town>1.5)vegetation*=smoothstep(6.63,7.,track);
      vegetation*=1.-smoothstep(.26,.81,built);
      vec2 stone=(bankXYZ.xz*mat2(.75,.6614,-.6614,.75))*vec2(1.4,2.54);
      float seam=smoothstep(.469,.5,max(abs(fract(stone.x)-.5),abs(fract(stone.y)-.5)));
      seam*=1.-smoothstep(.03,.27,length(fwidth(stone)));
      vec3 ground=vec3(1.019,.971,.89)*(.123+.741*urban+.16*dust)*(1.-.261*seam);
      if(town>1.5)ground*=1.19;
      vec2 slabs=abs(fract(bankXYZ.xz*mat2(.766,.643,-.643,.766)*.308)-.5);
      float joint=smoothstep(.492,.499,max(slabs.x,slabs.y));
      vec3 lot=vec3(.060+.43*urban+.12*dust)*vec3(.97,.94,.901)*(1.-.22*joint);
      ground=mix(ground,lot,built*smoothstep(5.27,5.63,track));
      ground*=1.-.55*cityBlock;
      diffuseColor.rgb=mix(ground,greens,vegetation);
      diffuseColor.rgb*=.84+.139*smoothstep(1.8,4.3,track);
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      reflectedLight.directSpecular*=1.-.947*vegetation;
      reflectedLight.indirectSpecular*=1.-.879*vegetation;
    `)
  }
  return mat
}
export function readBanks(kit,art,buf){
  const [v,t,e,count]=new Uint32Array(buf,0,4)
  let offset=16
  const pull=(Type,n)=>{
    const view=new Type(buf,offset,n)
    offset+=Type.BYTES_PER_ELEMENT*n
    return view
  }
  const p=pull(Float32Array,v*5)
  const indices=pull(Uint32Array,t*3)
  const boundary=pull(Uint32Array,e*2)
  const trees=pull(Float32Array,count*3)
  if(buf.byteLength!==offset)throw Error('Riverbank file is incomplete')
  const pos=new Float32Array(v*3),verge=new Float32Array(v*2)
  const apron=new Float32Array(v),paved=builtLand(kit.route)
  for(let i=0;i<v;i++){
    pos[i*3]=p[i*5];pos[i*3+1]=p[i*5+2];pos[i*3+2]=-p[i*5+1]
    verge[i*2]=p[i*5+3];verge[i*2+1]=p[i*5+4]
    apron[i]=paved(p[i*5],-p[i*5+1],p[i*5+3])
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('apron',new T.BufferAttribute(apron,1))
  geo.setAttribute('verge',new T.BufferAttribute(verge,2))
  geo.setIndex(new T.BufferAttribute(indices,1));geo.computeVertexNormals()
  const land=new T.Mesh(geo,bankMaterial(art,kit.data))
  land.layers.enable(4);land.receiveShadow=true
  kit.root.add(land)
  const point=i=>[p[5*i],p[5*i+1],p[5*i+2]]
  for(let i=0;i<boundary.length;i+=2){
    const a=point(boundary[i]),b=point(boundary[i+1])
    const bottom=([x,y])=>[x,y,-.84]
    kit.face(a,b,bottom(b),bottom(a),0x78736b)
    if(p[boundary[i]*5+3]<83&&kit.data.id!=='seoul'){
      kit.beam(a,b,.4,.227,0xab9d88,'stone')
    }
  }
  return trees
}
export function ridges(root,buffer){
  const [w,h,step,x0,y0]=new Int16Array(buffer,0,5)
  const z=new Int16Array(buffer,10)
  const p=new Float32Array(w*h*3),colors=new Float32Array(p.length),tri=[]
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=j*w+i,alt=z[k]*.25
    p[3*k]=x0+i*step;p[3*k+1]=alt;p[3*k+2]=j*step-y0
    const q=.64+.46*hash(k)
    colors[3*k]=.079*q;colors[3*k+1]=.123*q;colors[3*k+2]=.062*q
    if(i&&j&&Math.max(z[k],z[k-1],z[k-w],z[k-w-1])>3)tri.push(k-w-1,k-1,k-w,k-w,k-1,k)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  geo.setIndex(tri);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
  mesh.layers.enable(4);root.add(mesh)
}
