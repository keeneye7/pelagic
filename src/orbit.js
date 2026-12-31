import * as T from 'three'
import {pinnaUV,earHeight} from './auricle.js'
import {V} from './models.js'
import {clamp,mix,rng,smooth} from './route.js'

// Sculpt in millimetres on the bind surface. Skin, lid margins and the
// separate eyeballs must share the same continuous deformation. Rest UVs,
// collar weights, face controls and all original vertex IDs stay intact.
const bell=(x,c,r)=>Math.exp(-(((x-c)/r)**2))
export function relief(p,female,camellia,san,natural,mask,from=0,end=p.length){
  for(let i=from;i<end;i+=3){
    const x=p[i]*1000,y=p[i+1]*1000,z=-p[i+2]*1000
    // Unflatten the pinna without moving the attachments to the skull.
    if(mask[i/3]&64){
      const helix=bell(z,-6.1,5.3)*bell(y,-26,14)
      const concha=bell(z,.3,7)*bell(y,-29,10)
      const crus=bell(y+.38*z,-15,4)*bell(z,.1,8)
      const reach=smooth(65,74,Math.abs(x))
      const lobe=bell(z,5,11)*smooth(42,60,-y)
      const tragus=bell(z,11.4,4)*bell(y,-32,5)
      const height=earHeight(x,y,-z,female)
      p[i]+=.001*Math.sign(x)*(1.58*height+2.4*lobe+2.63*tragus+reach*(1.8*helix-.86*concha+1.41*crus))
      p[i+1]+=.001*lobe*(2.87*bell(z,10,6.2)-2.17*bell(z,1,8.5))
      p[i+2]+=.00271*lobe
      // Round the lower silhouette in both profile and front view.
      // Taper from the existing earlobe towards its attached edge.
      const drop=-p[i+1]*1000+(female?2:0)
      const back=p[i+2]*1000-(female?3:0)
      const tip=smooth(47,64,drop)*smooth(65,76,Math.abs(x))
      p[i]-=.00571*Math.sign(x)*tip
      p[i+1]+=.001*smooth(47,64,drop)*(4.4*bell(back,-14,6.6)+4.1*bell(back,1.2,6.1))
    }
    if(y<-116||z<12)continue
    const a=Math.abs(x),s=Math.sign(x),front=smooth(14,74,z)*smooth(-116,-94,y)
    const socket=bell(a,32,23)*bell(y,0,16)*smooth(4,18,a)*smooth(56,87,z)
    const offset=camellia?-1.6:san?.5:female?-2.1:-.8
    const close=(camellia?.179:san?.211:natural?.146:female?.287:.204)
    const eye=socket*(1+.075*s)
    const mouth=bell(a,0,28)*bell(y,female?-63:-68,14)
    const temple=bell(y,-20,24)*bell(a,44,19)
    const jaw=bell(y,-78,23)*bell(a,45,19)
    const ala=bell(y,-39,9)*bell(a,11,6)
    const bridge=bell(a,0,10)*bell(y,-24,23)
    const arch=bell(a,32,21)*bell(y,14,8)
    const chin=bell(a,0,24)*bell(y,-94,15)
    const eyeBag=bell(a,33,15)*bell(y,-11-.09*(a-32),4.9)
    const corner=bell(a,female?21:24,6)*bell(y,female?-63:-67,6)
    const column=bell(y,female?-54:-56,6)*(bell(a,4.7,2.9)-.55*bell(a,0,2.6))
    const lipEnd=bell(y,female?-79:-83,4.8)*bell(a,0,15)
    const crease=bell(a,14+.54*(-y-43),3.8)*bell(y,-54,14)
    const dx=(san?-.101*x*mouth:0)+s*((female?.42:1.03)*ala+
      (san?.96:camellia?1.68:.34)*jaw+(female?.53:.15)*temple)
    const dy=mouth*((female?.045:.087)*(-y+(female?-63:-68))+.42*s)
      +.47*s*arch+(female?-.26:.48)*chin-.22*s*temple
    const dz=.53*temple+(female?.62:1.05)*arch+.37*column+.36*eyeBag
      -.38*lipEnd-.56*corner-(female?.24:.4)*crease+.24*ala
      -.45*bridge-(san?4.18:.92)*chin+(san?1.51:.07)*mouth
    p[i]+=.001*(dx*front-s*(a-32)*(camellia?.057:female?.041:.008)*eye)
    p[i+1]+=.001*(dy*front+eye*((offset-y)*close+.19*s-.024*(a-32)))
    p[i+2]-=.001*(dz*front-.76*eye)
  }
}

// Trace the shared socket boundary. Distances to each arc come from the
// actual fitted rim and differ for every model and every side.
export function apertures(p,mask,indices){
  const edges=[new Set(),new Set()]
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    if((mask[a]&mask[b]&mask[c]&128)||!((mask[a]|mask[b]|mask[c])&128))continue
    for(const k of [a,b,c])if(mask[k]&128)edges[+(p[3*k]>0)].add(k)
  }
  const eyes=edges.map((ids,index)=>{
    const side=index?1:-1
    const loop=[...ids].map(k=>V().fromArray(p,k*3))
    const center=loop.reduce((a,b)=>a.add(b),V()).multiplyScalar(1/loop.length)
    const phase=v=>Math.atan2(v.y-center.y,(v.x-center.x)*side)
    loop.sort((a,b)=>phase(a)-phase(b))
    const xs=loop.map(v=>Math.abs(v.x))
    const lo=Math.min(...xs),hi=Math.max(...xs)
    return {loop,center,lo,hi,side}
  })
  function limits(x,edge=false){
    const {loop,lo,hi}=eyes[+(x>0)]
    if(edge)x=clamp(Math.abs(x),lo+1e-7,hi-1e-7)*Math.sign(x)
    let bottom=1,top=-1
    for(let j=0;j<loop.length;j++){
      const a=loop[j],b=loop[(j+1)%loop.length]
      if((a.x-x)*(b.x-x)>0||Math.abs(a.x-b.x)<1e-9)continue
      const y=mix(a.y,b.y,(x-a.x)/(b.x-a.x))
      bottom=Math.min(bottom,y);top=Math.max(top,y)
    }
    return [bottom,top]
  }
  return {eyes,limits}
}
export function orbitCoordinates(p,{eyes,limits},female){
  const values=new Int16Array(p.length)
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],a=Math.abs(x)
    const {lo,hi}=eyes[+(x>0)]
    const k=2*(a-lo)/(hi-lo)-1
    values[i+2]=Math.round(clamp(k,-2,2)*16383)
    if(a>.05&&p[i+2]>-.034){
      const [u,v]=pinnaUV(x*1000,y*1000,p[i+2]*1000,female)
      values[i]=Math.round((clamp(u)*2-1)*32767)
      values[i+1]=Math.round((clamp(v)*2-1)*32767)
      continue
    }
    if(a<.004||a>.068||Math.abs(y)>.032||p[i+2]>-.048)continue
    const [lower,upper]=limits(x,true)
    values[i]=Math.round(clamp((upper-y)*50,-1,1)*32767)
    values[i+1]=Math.round(clamp((y-lower)*50,-1,1)*32767)
  }
  return new T.BufferAttribute(values,3,true)
}


// All tapered fibres share one indexed draw. Store the *root* of each
// fibre so every tip follows the same lid through a blink.
export function lidMargin({eyes,limits},female,seed){
  const xyz=[],rgb=[],ids=[],roots=[]
  const random=rng(23315+seed*121)
  function fibre(points,radii,tint,anchor=null){
    const color=new T.Color(tint)
    for(let j=0;j<points.length;j++){
      const p=points[j],prev=points[Math.max(0,j-1)],next=points[Math.min(j+1,points.length-1)]
      const dir=V().subVectors(next,prev).normalize()
      const r=V().crossVectors(dir,anchor?V(0,1,0):V(0,0,1)).normalize()
      const u=V().crossVectors(dir,r).normalize()
      const base=xyz.length/3
      for(let k=0;k<4;k++){
        const d=radii[j]*(k<2?1:-1),v=k%2?u:r
        xyz.push(p.x+d*v.x,p.y+d*v.y,p.z+d*v.z)
        rgb.push(color.r,color.g,color.b)
        roots.push(anchor||p)
        if(j){
          const a=base+k,b=base+(k+1)%4
          ids.push(a-4,b-4,b,a-4,b,a)
        }
      }
    }
  }
  for(const {loop,side} of eyes){
    for(let j=0;j<loop.length;j++){
      const a=loop[j].clone(),b=loop[(j+1)%loop.length].clone()
      const x=(a.x+b.x)*.5
      const [lo,hi]=limits(x)
      const upper=a.y+b.y>lo+hi
      const outer=smooth(.023,.045,Math.abs(x)),inner=smooth(.018,.027,Math.abs(x))
      a.z-=.00046;b.z-=.00046
      const width=upper?.000088+inner*(female?.000297+.00021*outer:.00019):.000112
      fibre([a,b],[width,width],upper?(inner>.34?0x351f22:0x773f40):0xb87766)
      if(Math.abs(x)<.021||Math.abs(x)>.0465)continue
      const count=Math.ceil(a.distanceTo(b)*(upper?3250:1650))
      for(let i=0;i<count;i++){
        const root=a.clone().lerp(b,(i+.25+.5*random())/count)
        const length=(.36+.64*inner)*(.59+.54*random())*(upper?female?.00578:.00466:.00276)
        const dx=side*(outer*.52-.11+.48*(random()-.5))*length
        const curl=length*(upper?female?.69:.49:-.58)
        const tip=V(dx,curl,-length*.83).add(root)
        const mid=V(dx*.45,curl*(upper?.134:.32),-length*.53).add(root)
        const thick=upper?(female?.000097:.000094):.000061
        const dye=upper?(random()<.66?0x362329:0x5e3830):(female?0x75463b:0x744c3e)
        fibre([root,mid,tip],[thick,.79*thick,.000012],dye,root)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(ids);geo.computeVertexNormals()
  return {geo,roots}
}
