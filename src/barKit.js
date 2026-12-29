import * as T from 'three'
import {lensSky} from './instrument.js'
import {V} from './models.js'
import {sin,cos,PI,TAU,abs,floor,max,min,mix,clamp,smooth} from './route.js'

// Millimetre coordinates keep the hand, lever and bar dimensions together.
// One indexed draw combines the different finishes of each rigid part.
export const SOFT=0,MESH=1,HIDE=2,HOOD=3,CARBON=4,WRAP=5,METAL=6,SEAM=7,PRINT=8
const cache=new Map()
function ink(color){
  if(!cache.has(color))cache.set(color,new T.Color(color))
  return cache.get(color)
}
// Distal pads and the soft hinge at each knuckle survive on the smaller
// mesh as a change of dye. They follow the pressure and release targets.
export function fingerFinish(u,v){
  const first=1-smooth(.015,.095,abs(u-.314))
  const second=1-smooth(.011,.08,abs(u-.628))
  const flex=1-smooth(.01,.086,abs(u-.489))
  const gusset=.51+.49*cos(TAU*v)
  return (.887+gusset*.54)*(1.+1.73*first+.892*second-.402*flex+.142*smooth(.782,.96,u))
}
export function glovePanels(kit,back){
  // Common simplified pattern used only at third-person distances.
  kit.panel(back,7.46,14.1,.325,.69,1.36,0x3e4b57,MESH,4,10)
  kit.panel(back,2.42,5.91,.219,.794,1.72,0x182027,SOFT,3,10)
  kit.panel(back,5.44,5.9,.269,.764,2.36,0x899692,SEAM,1,10)
  for(let i=0;i<4;i++){
    const x=.343+i*.092
    kit.panel(back,12.67+abs(i-1.5)*.45,16.47,x,x+.069,2.24,0x2a3034,HIDE,3,6)
    kit.panel(back,13.84,14.24,x+.009,x+.058,2.93,0x697583,HIDE,1,4)
  }
}

export class Kit {
  p=[];uv=[];rgb=[];ix=[];finish=[];seams=[]
  constructor(low=false){this.low=low}
  patch(n,m,kind,color,point,reverse=false,loop=false){
    if(this.low)m=max(4,Math.ceil(m*.48))
    const base=this.finish.length
    for(let i=0;i<=n;i++){
      const start=this.finish.length
      for(let j=0;j<=m;j++){
        const [p,u,v,tone=1,c=color,material=kind]=point(i/n,j/m,i,j)
        const tint=ink(c)
        this.p.push(p.x*.001,p.y*.001,p.z*.001)
        this.uv.push(u,v)
        this.rgb.push(tint.r*tone,tint.g*tone,tint.b*tone)
        this.finish.push(material)
        if(i&&j){
          const d=base+i*(m+1)+j,b=d-m-1,a=b-1,e=d-1
          if(reverse)this.ix.push(a,e,b,b,e,d)
          else this.ix.push(a,b,e,b,d,e)
        }
      }
      if(loop)this.seams.push(start,start+m)
    }
  }
  // A tapered elliptical sweep follows the centre of a finger or a cable.
  tube(points,radius,color,kind=SOFT,n=14,m=9,flat=1,tone=null){
    if(this.low)n=max(2,Math.ceil(n*.45))
    const path=new T.CatmullRomCurve3(points.map(q=>V(...q)))
    const {normals,binormals}=path.computeFrenetFrames(n,false)
    const length=path.getLength()
    const size=typeof radius==='function'?radius:()=>radius
    const arc=TAU*size(.5)
    const rows=path.getSpacedPoints(n)
    this.patch(n,m,kind,color,(u,v,i)=>{
      const phi=v*TAU,r=size(u)
      const p=rows[i].clone().addScaledVector(normals[i],cos(phi)*r)
        .addScaledVector(binormals[i],sin(phi)*r*flat)
      return [p,u*length,v*arc,tone?tone(u,v):1]
    },false,true)
    // Place finger seams directly on the elliptical fabric, following the
    // path's transported normal even as the fingertip curls around a lever.
    return (i,direction)=>{
      const x=normals[i].dot(direction),y=binormals[i].dot(direction)
      const scale=size(i/n)/max(.001,Math.hypot(x,y/flat))
      return rows[i].clone().addScaledVector(normals[i],x*scale)
        .addScaledVector(binormals[i],y*scale).toArray()
    }
  }
  // Profile [z, centre x, centre y, width radius, height radius, tilt,
  // distal skew]. The final term offsets the little finger toward the wrist.
  loft(rows,color,kind=SOFT,m=24,options={}){
    const point=(u,v)=>{
      const q=clamp(u,0,rows.length-1),i=min(rows.length-2,floor(q)),a=rows[i],b=rows[i+1]
      const read=k=>mix(a[k]||0,b[k]||0,q-i)
      const t=(v-.5)*TAU,phi=read(5)
      const x=read(3)*sin(t),y=read(4)*cos(t)
      return V(read(1)+x*cos(phi)-y*sin(phi),read(2)+x*sin(phi)+y*cos(phi),read(0)+read(6)*sin(t))
    }
    const size=rows[floor(rows.length*.5)][3]*TAU
    this.patch(rows.length-1,m,kind,color,(u,v,i)=>{
      const p=point(i,v),s=(v-.5)*size
      const tint=options.tone?.(i,v)??1
      return [p,s,-p.z,tint,options.color?.(i,v)??color]
    },options.reverse??false,true)
    return point
  }
  // A raised inlay on an existing curved surface.
  panel(point,begin,end,lo,hi,raise,color,kind,n=8,m=6){
    const toFn=f=>typeof f==='function'?f:()=>f
    const left=toFn(lo),right=toFn(hi)
    const at=(u,v)=>{
      const row=mix(begin,end,u)
      const col=mix(left(u),right(u),v)
      const p=point(row,col)
      const a=point(row,col+.001).sub(point(row,col-.001))
      const b=point(row+.001,col).sub(point(row-.001,col))
      return p.addScaledVector(a.cross(b).normalize(),raise)
    }
    this.patch(n,m,kind,color,(u,v)=>{
      const p=at(u,v)
      return [p,p.x,-p.z]
    },end<begin)
    return at
  }
  geometry(occluders=[]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    g.setAttribute('finish',new T.Float32BufferAttribute(this.finish,1))
    g.setIndex(this.ix)
    g.computeVertexNormals()
    const normals=g.attributes.normal,tmp=V()
    for(let i=0;i<this.seams.length;i+=2){
      const a=this.seams[i],b=this.seams[i+1]
      tmp.set(normals.getX(a)+normals.getX(b),normals.getY(a)+normals.getY(b),normals.getZ(a)+normals.getZ(b)).normalize()
      normals.setXYZ(a,tmp.x,tmp.y,tmp.z);normals.setXYZ(b,tmp.x,tmp.y,tmp.z)
    }
    // Approximate near-field contact shadow with a handful of occluding
    // spheres. Bake once, independently of the much coarser scene shadow map.
    const contact=new Float32Array(this.finish.length)
    if(!this.low&&occluders.length)for(let i=0;i<contact.length;i++){
      const x=this.p[3*i]*1000,y=this.p[3*i+1]*1000,z=this.p[3*i+2]*1000
      const nx=normals.getX(i),ny=normals.getY(i),nz=normals.getZ(i)
      let occlusion=0
      for(const ball of occluders){
        const dx=ball[0]-x,dy=ball[1]-y,dz=ball[2]-z,r=ball[3]
        const d2=dx*dx+dy*dy+dz*dz
        if(d2>r*r*8)continue
        const dot=nx*dx+ny*dy+nz*dz+.39*r
        if(dot<=0)continue
        const falloff=max(0,min(1,r*r/(1+d2))-.125)
        occlusion=max(occlusion,falloff*dot/Math.sqrt(1+d2))
      }
      contact[i]=min(.71,occlusion*.87)
    }
    g.setAttribute('contact',new T.BufferAttribute(contact,1))
    return g
  }
}

// Coordinates are physical millimetres, including on the curved surfaces.
// Fade weave, perforations and winding ridges below their sampling limit.
const detail=`
  vec2 q=kitCoord;
  float texels=max(length(dFdx(q)),length(dFdy(q)));
  float fine=1.-smoothstep(.74,1.97,texels);
  float medium=1.-smoothstep(1.36,4.29,texels);
  float ridge=0.,rough=.55,metal=.062,sheen=.13;
  vec2 p=vec2(q.x+.92*q.y,q.x-.92*q.y);
  vec2 lattice=fract(p*.311)-.5;
  float fiber=cos(3.4*p.x)*cos(2.94*p.y);
  if(kitSurface<.5){
    ridge=.013*fiber*fine;
  }else if(kitSurface<1.5){
    float indent=1.-smoothstep(.117,.247,length(lattice));
    ridge=(.063*fiber-.323*indent)*fine;
    rough=.84;metal=.012;sheen=.26;
  }else if(kitSurface<2.5){
    float pebble=sin(q.x*3.16+.55*sin(q.y*4.))*cos(q.y*2.68+.55*cos(q.x*3.58));
    ridge=(.07*pebble+.035*fiber)*fine;
    rough=.62;metal=.036;sheen=.214;
  }else if(kitSurface<3.5){
    ridge=(.18*cos(2.63*q.y+.26*q.x)+.041*fiber)*fine;
    rough=.728;metal=.026;sheen=.125;
  }else if(kitSurface<4.5){
    vec2 checker=floor(.492*p);
    float weave=mod(checker.x+checker.y,2.);
    ridge=(.126*(weave-.5)+.046*mix(cos(p.x*3.1),cos(p.y*3.1),weave))*fine;
    rough=.308;metal=.32;sheen=.305;
  }else if(kitSurface<5.5){
    float band=fract((q.x+q.y*.157)/16.65);
    float overlap=1.-smoothstep(.0,.134,band);
    float shine=smoothstep(.71,.988,band);
    vec2 hole=fract(vec2(q.x*.293,q.y*.284)+vec2(.49*mod(floor(q.y*.284),2.),0.))-.5;
    ridge=(.147*shine-.366*overlap)*medium-.373*(1.-smoothstep(.074,.261,length(hole)))*fine;
    rough=.731;metal=.01;sheen=.176;
  }else if(kitSurface<6.5){
    rough=.24;metal=.62;sheen=.337;
  }else if(kitSurface<7.5){
    ridge=.41*(.5-smoothstep(.35,.451,abs(fract(q.x*.3)-.5)))*medium;
    rough=.73;metal=.02;sheen=.108;
  }else{
    rough=.56;metal=.021;sheen=.109;
  }
  diffuseColor.rgb*=1.+ridge;
`

const finishes=new WeakMap()
function finishFor(light){
  if(finishes.has(light))return finishes.get(light)
  const finish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
  finish.customProgramCacheKey=()=> 'road-hands'
  finish.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,light)
  const vars='varying vec2 kitCoord;varying float kitSurface;varying float kitShade;\n'
  shader.vertexShader=vars+'attribute float finish;attribute float contact;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    kitCoord=uv;kitSurface=finish;kitShade=1.-contact;
  `)
  shader.fragmentShader=vars+lensSky+shader.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n'+detail)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=metal;')
    .replace('#include <normal_fragment_maps>',`
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 U=cross(dy,normal),W=cross(normal,dx);
      float det=dot(dx,U);
      vec3 gradient=sign(det)*(U*dFdx(ridge)+W*dFdy(ridge));
      normal=normalize(normal-.000286*gradient/max(.00000001,abs(det)));
    `)
    .replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.57);
      vec3 viewRay=reflect(-normalize(vViewPosition),normal);
      vec3 ray=normalize(viewRay*mat3(viewMatrix));
      vec3 surfaceSky=reflectSky(ray,3.4+4.2*rough);
      vec3 sky=.182*vec3(.747,.848,1.094)+1.34*min(surfaceSky,vec3(.849,1.01,1.19));
      float skyward=max(0.,dot(normal,mat3(viewMatrix)*vec3(.0,1.,.0)));
      reflectedLight.indirectSpecular+=sky*sheen*(.009+.022*skyward+.169*fresnel);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*.138;
      reflectedLight.indirectDiffuse*=kitShade;
      reflectedLight.indirectSpecular*=kitShade;
      reflectedLight.directDiffuse*=kitShade;
      reflectedLight.directSpecular*=kitShade;
    `)
  }
  finishes.set(light,finish)
  return finish
}

export function install(parent,geo,name,light){
  const part=new T.Mesh(geo,finishFor(light))
  part.name=name
  part.castShadow=part.receiveShadow=true
  parent.add(part)
  return part
}
