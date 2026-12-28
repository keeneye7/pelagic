import * as T from 'three'
import {clamp,mix,smooth,TAU,sin,cos} from './route.js'
import {surfaces} from './riderData.js'

// Project the CPU NeDO solve onto the denser jersey at fitting time. The
// simulation cage has a periodic seam, pinned waist and neckline. We cache
// only the sampled displacements for the vertices that can actually move.
const cols=32,rows=21,frames=32
export function drape(geometry,model,road){
  const input=surfaces[model+(road?'.jersey':'.shell')]
  const {position:p,uv,normal:n}=geometry.attributes
  const rest=p.array.slice(),step=Math.round(1/uv.getX(1))+1
  const seam=new T.Vector3(),cross=new T.Vector3()
  const motion=new Float32Array(frames*p.count),directions=new Float32Array(p.count*2)
  const first=road?.119:.088,last=road?.482:.506
  for(let i=0;i<p.count;i++){
    const y=p.getY(i)
    if(y<first||y>last)continue
    const u=uv.getX(i),x=u*cols,j=Math.floor(x),a=j%cols,b=(a+1)%cols
    const z=clamp((y-first)/(last-first),0,1)*(rows-1),k=Math.min(rows-2,Math.floor(z))
    const front=1-smooth(.901,.999,-cos(TAU*u))
    const pocket=road?smooth(.18,.307,y):1
    const freedom=(.08+.92*front)*mix(.29,1,pocket)
    directions[2*i]=sin(TAU*u)*freedom
    directions[2*i+1]=cos(TAU*u)*freedom
    for(let f=0;f<frames;f++){
      const base=(f*rows+k)*cols
      const lo=mix(input[base+a],input[base+b],x-j)
      const hi=mix(input[base+cols+a],input[base+cols+b],x-j)
      motion[f*p.count+i]=mix(lo,hi,z-k)*.000001
    }
  }
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage)
  function animate(crank,time,speed,lean){
    const breeze=smooth(0,16,speed),load=.24+.76*breeze
    const cycle=crank/TAU+.037*lean+.024*breeze*sin(time*3.42)
    const phase=frames*(cycle-Math.floor(cycle)),a=Math.floor(phase),b=(a+1)%frames,f=phase-a
    const ripple=(time*.63+.17*lean)%1
    const other=frames*(ripple<0?ripple+1:ripple),u=Math.floor(other)%frames
    const v=(u+1)%frames
    for(let i=0;i<p.count;i++){
      const strain=mix(motion[a*p.count+i],motion[b*p.count+i],f)
      const flutter=mix(motion[u*p.count+i],motion[v*p.count+i],other-Math.floor(other))
      const d=load*mix(strain,flutter,(road?.29:.51)*breeze)
      p.array[3*i]=rest[3*i]+d*directions[2*i]
      p.array[3*i+2]=rest[3*i+2]+d*directions[2*i+1]
    }
    p.needsUpdate=true
    geometry.computeVertexNormals()
    for(let i=0;i<p.count;i+=step){
      const j=i+step-1
      seam.fromBufferAttribute(n,i).add(cross.fromBufferAttribute(n,j)).normalize()
      n.setXYZ(i,seam.x,seam.y,seam.z);n.setXYZ(j,seam.x,seam.y,seam.z)
    }
  }
  // Keep insulated jackets roomier than the fitted mesh. Grade the
  // pattern across the spine only, keeping the zipper and neck fixed.
  const width=Float32Array.from({length:p.count},(_,i)=>p.getX(i))
  let graded=null
  animate.resize=profile=>{
    if(graded&&['shoulders','waist','hips'].every(k=>graded[k]===profile[k]))return
    graded=profile
    for(let i=0;i<p.count;i++){
      const y=rest[3*i+1],hip=1-smooth(.064,.178,y)
      const back=smooth(.252,.427,y),neck=1-smooth(.452,.536,y)
      const scale=mix(mix(.00064*profile.waist,.00053*profile.shoulders,back),.00058*profile.hips,hip)
      rest[3*i]=width[i]*(1+scale*neck)
    }
    geometry.boundingBox=geometry.boundingSphere=null
  }
  return animate
}
