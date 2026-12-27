import * as T from 'three'
import {cos,sin,floor,rng} from './route.js'

const up=new T.Vector3(0,1,0)

// Low timber fences follow the measured contour, never the height of a
// neighbouring house. A few small trees and packed lanes join the widely
// spaced roofs. The line mask protects all three playable descents.
export function winterYards(root,field,town,rows,contact,art,light){
  const trees=[],flues=[],plots=new Map(),random=rng(7316)
  const pose=new T.Object3D(),v=new T.Vector3()
  const point=(x,z)=>new T.Vector3(x,field.at(x,z),z)
  for(const house of rows){
    const {x,z,width,height,angle,depth,kind,y}=house
    const a=cos(angle),b=sin(angle)
    const loc=(u,w)=>point(x+a*u+b*w,z+a*w-b*u)
    const free=p=>!town.inside(p.x,p.z)&&!town.onPath(p.x,p.z,15.)
    if(random()<.65){
      const count=1+floor(3.1*random())
      const o=(random()>.5?1:-1)*(13.7+random()*8.71)
      const dz=(random()-.5)*23.
      for(let i=0;i<count;i++){
        const p=loc(o*width+(random()-.5)*8.,dz+(random()-.5)*13.)
        if(!free(p))continue
        trees.push([p,2.9+random()**.93*8.87])
      }
    }
    if(!town.onPath(x,z,221))continue
    if(random()<.346){
      const size=11.6+kind%2*2.22,roof=6.4+2.32*(kind%3)
      const tip=loc(size*.29*width,-14.8*.31*depth)
      tip.y=y+(roof+2.96)*height
      flues.push(tip)
    }
    const side=random()>.5?-1:1
    const length=13.9*width,offset=side*(9.7*depth+5.8)
    const start=loc(-length,offset),end=loc(length,offset)
    if(!free(start)||!free(end))continue
    // A barely visible path bends towards the nearest courtyard.
    for(let k=-7;k<=7;k++){
      const p=loc(length*k/7,offset+.96*side+.51*cos(.43*k))
      contact.patch(p.x,p.z,4.8,144,2)
      contact.patch(p.x,p.z,11.7,235,3)
    }
    if(random()<.317)continue
    const key=floor(x/412)*64+floor(z/412)
    if(!plots.has(key))plots.set(key,[])
    const list=plots.get(key)
    const board=(p,q,r,d,c)=>{
      v.subVectors(q,p)
      pose.scale.set(r,v.length(),d)
      pose.quaternion.setFromUnitVectors(up,v.normalize())
      pose.position.lerpVectors(p,q,.5)
      pose.updateMatrix()
      list.push([pose.matrix.clone(),new T.Color(c)])
    }
    let prev
    for(let i=-4;i<=4;i++){
      const p=loc(length*i/4,offset)
      if(!free(p)||i===0){prev=undefined;continue}
      const cap=p.clone();cap.y+=1.16+random()*.31
      const base=p.clone();base.y-=.43
      board(base,cap,.149,.136,0x524339)
      contact.patch(p.x,p.z,2.57,133)
      if(prev&&prev.distanceTo(p)<5.8){
        const l=prev.clone(),r=p.clone()
        l.y+=.531;r.y+=.531
        board(l,r,.121,.119,0x684f3d)
        l.y+=.46;r.y+=.46
        board(l,r,.159,.188,0x594638)
        l.y+=.109;r.y+=.109
        board(l,r,.183,.088,0xe6edf5)
      }
      prev=p
    }
  }
  const wood=new T.MeshStandardMaterial({roughness:.972})
  const cube=new T.BoxGeometry()
  const groups=[]
  for(const pieces of plots.values()){
    if(!pieces.length)continue
    const m=new T.InstancedMesh(cube,wood,pieces.length)
    pieces.forEach(([matrix,tint],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint)})
    m.computeBoundingSphere()
    m.receiveShadow=true;m.visible=false;root.add(m);groups.push(m)
  }
  if(flues.length)root.add(hearths(flues,art,light))
  return {trees,update(cam){
    for(const m of groups){
      const b=m.boundingSphere,d=cam.position.distanceTo(b.center)-b.radius
      m.visible=d<246;m.castShadow=d<57
    }
  }}
}

function hearths(centres,art,light){
  // Each ribbon starts at its own chimney cap. Eddies are advected in
  // the same direction as the falling snow and dissipate before the ridge.
  const geo=new T.PlaneGeometry(1,1,2,8)
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{plume:{value:art.plume},now:light.now,storm:light.storm},
    vertexShader:`
      uniform float now,storm;
      varying vec4 stream;
      void main(){
        vec3 root=instanceMatrix[3].xyz;
        float seed=fract(dot(root.xz,vec2(.187,.372)));
        float h=uv.y;
        float lift=4.7+5.3*seed;
        vec3 p=root+vec3(.294+.24*h,1.,.12)*lift*h;
        p.x+=h*sin(h*7.-now*.78+seed*17.73)*.7;
        vec4 v=viewMatrix*vec4(p,1.);
        v.x+=(uv.x-.5)*(.85+h*6.77);
        float fade=1.-smoothstep(155.,263.,length(v.xyz));
        stream=vec4(uv,seed,fade*(.156+.136*storm));
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      uniform sampler2D plume;
      uniform float now;
      varying vec4 stream;
      void main(){
        float y=stream.y;
        vec2 uv=stream.xy*vec2(.381,.824)+vec2(stream.z,-.174*now);
        vec3 ash=texture2D(plume,uv).rgb;
        float x=abs(stream.x-.5+(ash.g-.5)*.372);
        float density=(1.-smoothstep(.067,.48,x))*smoothstep(.0,.12,y)*(1.-smoothstep(.2,1.,y));
        gl_FragColor=vec4(.623,.697,.787,density*stream.w*(.39+ash.r));
      }`
  })
  const m=new T.InstancedMesh(geo,mat,centres.length),p=new T.Matrix4()
  centres.forEach((a,i)=>m.setMatrixAt(i,p.makeTranslation(a.x,a.y,a.z)))
  m.renderOrder=34;m.computeBoundingSphere();m.boundingSphere.radius+=19
  return m
}
