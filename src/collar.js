import * as T from 'three'
import {V} from './models.js'
import {smooth} from './route.js'
import {surfaces} from './riderData.js'

// Store one weighted point in skull space and one in the collar frame.
// Smoothing these seven coefficients once at fitting time keeps the mesh
// continuous for any pose. The ring itself is a hard boundary.
const bindings=new Map()
function bind(model,key,geo){
  if(bindings.has(key))return bindings.get(key)
  const female=model==='female'
  const ids=surfaces[model+'.throat'],centres=surfaces[model+'.collar']
  const seam=surfaces[model+'.seam']
  const mask=surfaces['face.mask'],tri=geo.index.array
  const p=geo.attributes.position.array,count=p.length/3
  const anchor=new Int32Array(count).fill(-1)
  const rim=new Uint8Array(count)
  for(let n=0;n<ids.length;n++)anchor[ids[n]]=3*n
  for(let i=0;i<seam.length;i+=2)rim[seam[i]]=1
  const lookup=new Float32Array(count*4),shade=new Float32Array(count)
  let w=new Float64Array(count*7)
  const zone=[],adjacent=new Map()
  for(let i=0;i<count;i++){
    const x=p[3*i],drop=-p[3*i+1],z=p[3*i+2]
    const jaw=smooth(.045,.089,-z)
    const start=.05+.064*jaw
    const blend=rim[i]?1:mask[i]&64?0:smooth(start,.149,drop)
    const r=7*i
    w[r]=x*(1-blend);w[r+1]=-drop*(1-blend);w[r+2]=z*(1-blend)
    if(!blend)continue
    const t=smooth(.098,.138,drop)
    const rad=Math.max(.001,Math.hypot(x/(female?.045:.052),(z-.013)/.045))
    const weight=rim[i]?1:t
    const fit=(j,fallback)=>anchor[i]<0?fallback:T.MathUtils.lerp(fallback,centres[anchor[i]+j]/32000,weight)
    const px=fit(0,x/rad),py=fit(1,.701-drop),pz=fit(2,(z-.013)/rad-.013)
    w[r+3]=px*blend;w[r+4]=py*blend;w[r+5]=pz*blend;w[r+6]=blend
    const a=rim[i]?1:smooth(.115,.145,drop)
    lookup[4*i]=px;lookup[4*i+1]=py;lookup[4*i+2]=pz;lookup[4*i+3]=a
    shade[i]=rim[i]?1:smooth(.096,.15,drop)
    if(!rim[i]){
      zone.push(i)
      adjacent.set(i,[])
    }
  }
  for(let i=0;i<tri.length;i+=3)for(let j=0;j<3;j++){
    adjacent.get(tri[i+j])?.push(tri[i+(j+1)%3])
  }
  let out=w.slice()
  for(let pass=0;pass<10;pass++){
    for(const i of zone){
      const r=i*7,neighbors=adjacent.get(i)
      const alpha=.69*smooth(.018,.37,w[r+6])
      if(!neighbors.length)continue
      for(let j=0;j<7;j++){
        let sum=0
        for(const n of neighbors)sum+=w[n*7+j]
        out[r+j]=T.MathUtils.lerp(w[r+j],sum/neighbors.length,alpha)
      }
    }
    const a=w;w=out;out=a
  }
  const packed=[]
  for(let i=0;i<count;i++)if(w[7*i+6]>0){
    const j=7*i
    packed.push(3*i,...w.subarray(j,j+7),shade[i])
  }
  // Group nearby collar vertices once. An extra small gap costs less
  // than a separate bufferSubData call on a mobile GPU.
  const spans=[]
  for(let k=0;k<packed.length;k+=9){
    const offset=packed[k],last=spans.at(-1)
    if(last&&offset-last.end<=192)last.end=offset+3
    else spans.push({start:offset,end:offset+3})
  }
  const data={lookup,strip:Float32Array.from(packed),spans}
  bindings.set(key,data)
  return data
}

export function fitCollar(geo,model,key,refresh=()=>geo.computeVertexNormals()){
  const {lookup,strip,spans}=bind(model,key,geo)
  const live=geo.userData.liveVertices
  if(live)for(let k=0;k<strip.length;k+=9)live[strip[k]/3]=1
  const pos=geo.attributes.position,p=pos.array
  const local=new T.Matrix4(),world=new T.Matrix4(),q=new T.Quaternion()
  const radial=V(),v=V()
  geo.setAttribute('skinRest',new T.BufferAttribute(lookup,4))
  function update(attribute){
    attribute.setUsage(T.DynamicDrawUsage)
    let sent=-1
    const prior=attribute.onUploadCallback
    attribute.onUpload(function(){
      sent=this.version
      prior.call(this)
    })
    return ()=>{
      // A blink, a new face shape or a full normal refresh takes priority.
      // While culled, the same dirty strip can stay pending for many frames.
      if(sent===attribute.version){
        for(const {start,end} of spans)attribute.addUpdateRange(start,end-start)
      }
      attribute.needsUpdate=true
    }
  }
  const positions=update(pos),normals=update(geo.attributes.normal)
  let wasStanding
  return (head,torso,upright=false,stitch=null)=>{
    local.compose(head.position,head.quaternion,head.scale).invert()
    local.multiply(stitch||world.compose(torso.position,torso.quaternion,torso.scale))
    const m=local.elements
    for(let k=0;k<strip.length;k+=9){
      const i=strip[k],x=strip[k+4],y=strip[k+5],z=strip[k+6],f=strip[k+7]
      p[i]=strip[k+1]+x*m[0]+y*m[4]+z*m[8]+f*m[12]
      p[i+1]=strip[k+2]+x*m[1]+y*m[5]+z*m[9]+f*m[13]
      p[i+2]=strip[k+3]+x*m[2]+y*m[6]+z*m[10]+f*m[14]
    }
    positions()
    if(wasStanding!==upright){
      geo.attributes.normal.clearUpdateRanges()
      refresh()
      wasStanding=upright
    }
    // Keep the shading in the collar's frame even when the skull rotates.
    q.copy(head.quaternion).invert().multiply(torso.quaternion)
    const normal=geo.attributes.normal
    const base=geo.userData.collarNormals??=normal.array.slice()
    for(let n=0;n<strip.length;n+=9){
      const i=strip[n],j=i/3,l=j*4,t=strip[n+8]
      if(!t)continue
      radial.set(lookup[l],0,lookup[l+2]+.013).normalize()
      radial.y=.315*smooth(.578,.535,lookup[l+1])
      radial.normalize().applyQuaternion(q)
      v.fromArray(base,i).lerp(radial,t).normalize()
      normal.setXYZ(j,v.x,v.y,v.z)
    }
    normals()
  }
}
