import * as T from 'three'

// Curved point-normal edges for close-ups. The source rig retains its
// exact vertex order, landmarks, eyelid rings and neck boundary. Adjacent
// triangles always share the same edge sample, even at a refinement border.
export function portraitSurface(source){
  const {position,normal,cosmetics}=source.attributes
  const count=position.count
  const samples=[],offset=[],ids=new Map(),triangles=[]
  const enabled=new Uint8Array(count)
  for(let i=0;i<count;i++){
    const x=Math.abs(position.getX(i)),y=position.getY(i),z=position.getZ(i)
    // No changes on lid margins, teeth, neck seam, inner lips or scalp.
    if(z>.018||y<-.112||y>.069||cosmetics.getX(i)!==0)continue
    if(z<-.064&&x<.06&&y>-.024&&y<.029)continue
    if(x<.032&&y<-.046&&y>-.082)continue
    enabled[i]=1
  }
  const v=new T.Vector3(),n=v.clone(),m=v.clone(),delta=v.clone()
  function mid(a,b){
    if(!enabled[a]||!enabled[b])return 0
    const key=Math.min(a,b)*count+Math.max(a,b)
    const known=ids.get(key)
    if(known!==undefined)return known
    v.fromBufferAttribute(position,b).sub(delta.fromBufferAttribute(position,a))
    n.fromBufferAttribute(normal,a)
    m.fromBufferAttribute(normal,b)
    // Evaluate the cubic edge at t=1/2. Bound displacement on narrow
    // triangles, and leave hard creases and flat edges untouched.
    const d2=v.lengthSq()
    if(d2<.000003||m.dot(n)<.64)return 0
    delta.copy(m).multiplyScalar(v.dot(m)).addScaledVector(n,-v.dot(n)).multiplyScalar(.125)
    if(delta.lengthSq()<.000022**2)return 0
    delta.clampLength(0,Math.min(.00022,.046*Math.sqrt(d2)))
    const id=count+samples.length/2
    ids.set(key,id)
    samples.push(a,b)
    offset.push(delta.x,delta.y,delta.z)
    return id
  }
  function split(a,b,c,x,y,z){
    if(!x&&!y&&!z){triangles.push(a,b,c);return}
    if(!x||z&&!y){split(b,c,a,y,z,x);return}
    if(!y){triangles.push(a,x,c,x,b,c);return}
    if(!z){triangles.push(x,b,y,a,x,c,x,y,c);return}
    triangles.push(a,x,z,x,b,y,z,y,c,x,y,z)
  }
  const tri=source.index.array
  for(let i=0;i<tri.length;i+=3){
    const a=tri[i],b=tri[i+1],c=tri[i+2]
    split(a,b,c,mid(a,b),mid(b,c),mid(c,a))
  }
  // Store movable landmarks first. GPU expression targets stay in the
  // same order as the remapped bind pose. The only contiguous block
  // uploaded per blink or collar movement is the animated prefix.
  const geometry=new T.BufferGeometry()
  const mask=source.userData.liveVertices,edges=Uint16Array.from(samples)
  const size=count+edges.length/2
  const active=[],fixed=[],lookup=new Uint32Array(size)
  for(let i=0;i<count;i++)(!mask||mask[i]?active:fixed).push(i)
  const anchors=active.length
  for(let i=0;i<edges.length;i+=2){
    const moving=!mask||mask[edges[i]]||mask[edges[i+1]]
    const group=moving?active:fixed
    group.push(count+i/2)
  }
  const order=Uint32Array.from(active.concat(fixed)),moving=active.length
  for(let i=0;i<size;i++)lookup[order[i]]=i
  for(let i=0;i<triangles.length;i++)triangles[i]=lookup[triangles[i]]
  geometry.setIndex(triangles)
  const lift=Float32Array.from(offset)
  const live=[]
  function extend(attr,shift=false,dynamic=false){
    const {itemSize:stride,array,normalized}=attr
    const field=new array.constructor(size*stride)
    const out=new T.BufferAttribute(field,stride,normalized).setUsage(attr.usage)
    out.name=attr.name
    let version=attr.version
    for(let i=0,k=0;i<size;i++){
      const vertex=order[i]
      if(vertex<count){
        for(let j=0;j<stride;j++)field[k++]=array[vertex*stride+j]
        continue
      }
      const e=vertex-count,a=edges[e*2]*stride,b=edges[e*2+1]*stride
      for(let j=0;j<stride;j++){
        const mean=.5*(array[a+j]+array[b+j])
        field[k++]=shift?mean+lift[e*3+j]:normalized?Math.round(mean):mean
      }
    }
    if(dynamic)live.push(()=>{
      if(version===attr.version)return
      version=attr.version
      let k=0
      for(let i=0;i<anchors;i++){
        const a=order[i]*3
        field[k++]=array[a]
        field[k++]=array[a+1]
        field[k++]=array[a+2]
      }
      for(let i=anchors;i<moving;i++){
        const e=order[i]-count,a=edges[e*2]*3,b=edges[e*2+1]*3
        for(let d=0;d<3;d++)
          field[k++]=.5*(array[a+d]+array[b+d])+(shift?lift[3*e+d]:0)
      }
      out.clearUpdateRanges()
      out.addUpdateRange(0,k)
      out.needsUpdate=true
    })
    return out
  }
  for(const [key,attr] of Object.entries(source.attributes))
    geometry.setAttribute(key,extend(attr,key==='position',key==='position'||key==='normal'||key==='color'))
  geometry.morphTargetsRelative=source.morphTargetsRelative
  for(const [key,targets] of Object.entries(source.morphAttributes))
    geometry.morphAttributes[key]=targets.map(a=>extend(a))
  return {geometry,lookup,sync(){for(const f of live)f()}}
}
