import {BufferAttribute,BufferGeometry,Vector3} from 'three'
import {smooth} from './route.js'
import {surfaces} from './riderData.js'

// These are Pelagic's own pose correctives. GNM supplies the neutral
// surface and joint landmarks. Two riders may share the displacements
// but never the weights, which depend on each rider's solved pose.
const cache=new WeakMap()
const bell=(v,centre,width)=>Math.exp(-(((v-centre)/width)**2))

// Estimate the loss of radius halfway between two linearly blended bones.
// An extended joint does not need extra volume. Cap the correction before
// a deep squat and use the actual elbow and knee, even when coasting.
export function bendWeight(a,b,c){
  const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z
  const vx=c.x-b.x,vy=c.y-b.y,vz=c.z-b.z
  const span=Math.sqrt((ux*ux+uy*uy+uz*uz)*(vx*vx+vy*vy+vz*vz))
  if(span<1e-9)return 0
  const cosine=(ux*vx+uy*vy+uz*vz)/span
  return smooth(.015,.483,1-Math.sqrt(Math.max(0,.5+.5*cosine)))
}

function correction(model){
  const raw=surfaces[model+'.surface']
  if(cache.has(raw))return cache.get(raw)
  const base=Float32Array.from(raw,v=>v/32000),zones=surfaces['kit.zones']
  const bind=surfaces[model+'.bind']
  const geometry=new BufferGeometry()
  geometry.setIndex(new BufferAttribute(surfaces['kit.tri'],1))
  const points=base.slice()
  geometry.setAttribute('position',new BufferAttribute(points,3))
  geometry.computeVertexNormals()
  const normals=geometry.attributes.normal.array
  const rest=normals.slice()
  const position=[],normal=[]
  for(const right of [false,true])for(const knee of [true,false]){
    const start=(right?0:18)+(knee?9:0)
    const proximal=new Vector3().fromArray(bind,start)
    const pivot=new Vector3().fromArray(bind,start+3)
    const axis=new Vector3().fromArray(bind,start+6).sub(proximal).normalize()
    // In the bind pose the patella points forward and the elbow back.
    const outer=new Vector3(0,0,knee?-1:1)
    outer.addScaledVector(axis,-axis.dot(outer)).normalize()
    const cross=new Vector3().crossVectors(axis,outer).normalize()
    const q=new Vector3(),delta=new Float32Array(points.length)
    points.set(base)
    for(let i=0,j=0;i<points.length;i+=3,j+=4){
      if((base[i]>0)!==right)continue
      const zone=zones[j+(knee?2:0)]
      if(!zone)continue
      q.fromArray(base,i).sub(pivot)
      const t=q.dot(axis),d=q.dot(outer),x=q.dot(cross)
      if(t<-.235||t>.148)continue
      const w=zone/255*smooth(-.235,-.166,t)*smooth(.148,.106,t)
      const outside=smooth(-.012,.029,d),inside=smooth(.002,-.037,d)
      // A rounded cap travels with the joint. On the flexor side a
      // shallow crease separates the shortening muscle from the next one.
      const cap=knee?.0142*bell(t,-.014,.057)*(.68+.32*bell(x,0,.033)):
        .0086*bell(t,.003,.039)*(.64+.36*bell(x,0,.019))
      const flexor=knee?.0046*bell(t,-.118,.065)+.0034*bell(t,.083,.044):
        .0063*bell(t,-.116,.063)+.0031*bell(t,.061,.039)
      const crease=(knee?.0054:.0037)*bell(t,.001,knee?.028:.017)
      const lift=w*(cap*outside+(crease-flexor)*inside)
      const width=w*x*(knee?.096:.151)*bell(t,.003,knee?.061:.043)
      q.copy(outer).multiplyScalar(lift).addScaledVector(cross,width)
      q.toArray(delta,i)
      points[i]+=q.x;points[i+1]+=q.y;points[i+2]+=q.z
    }
    geometry.computeVertexNormals()
    position.push(new BufferAttribute(delta,3))
    normal.push(new BufferAttribute(Float32Array.from(normals,(v,i)=>v-rest[i]),3))
  }
  geometry.dispose()
  const fields={position,normal}
  cache.set(raw,fields)
  return fields
}

export function jointForm(geometry,model){
  const {position,normal}=correction(model)
  geometry.morphTargetsRelative=true
  geometry.morphAttributes.position=position
  geometry.morphAttributes.normal=normal
}
