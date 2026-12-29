// Compare the actual frame triangles against a rotating envelope around
// each tyre and a tube around the chain. These are virtual art clearances.
import {Group,Matrix4,Triangle,Vector3} from 'three'
import assert from 'node:assert/strict'
import {roadFrame} from '../src/frames.js'
import {wheels,wheel} from '../src/bikeWheels.js'
import {mountainFrame} from '../src/mountain.js'
import {TrailBars} from '../src/kitBars.js'
import {rigs,suspension} from '../src/suspension.js'
import {tyre} from '../src/finish.js'

const axis=new Vector3(),triangle=new Triangle(),sample=new Vector3()
const {a,b,c}=triangle
const turn=new Matrix4(),transform=new Matrix4()
const norm=p=>Math.hypot(p.y,p.z)
function envelope(geometry){
  const {position,treatment}=geometry.attributes
  let width=0,outer=0,inner=Infinity
  for(let i=0;i<position.count;i++){
    if(treatment.getX(i)!==tyre)continue
    const v=sample.fromBufferAttribute(position,i)
    width=Math.max(width,Math.abs(v.x))
    outer=Math.max(outer,norm(v))
    inner=Math.min(inner,norm(v))
  }
  // Include a half-millimetre allowance for chord sag on the inner rim.
  assert.ok(width>.013&&inner<outer)
  return {width,outer,inner:inner-.0005}
}

function triangles(o,matrix,visit){
  const {index,attributes:{position}}=o.geometry
  transform.multiplyMatrices(matrix,o.matrixWorld)
  for(let i=0;i<index.count;i+=3){
    a.fromBufferAttribute(position,index.array[i]).applyMatrix4(transform)
    b.fromBufferAttribute(position,index.array[i+1]).applyMatrix4(transform)
    c.fromBufferAttribute(position,index.array[i+2]).applyMatrix4(transform)
    visit()
  }
}

// Interval enclosure in axial and radial coordinates. Recursively bound
// long and slanted triangles to 0.5 mm, including edges and interiors.
function gap(x,y,z,tyre,best){
  const side=Math.max(Math.min(x.x,y.x,z.x),-Math.max(x.x,y.x,z.x))-tyre.width
  if(side>=best)return best
  const ry=Math.max(0,Math.min(x.y,y.y,z.y),-Math.max(x.y,y.y,z.y))
  const rz=Math.max(0,Math.min(x.z,y.z,z.z),-Math.max(x.z,y.z,z.z))
  const radius=Math.max(Math.hypot(ry,rz)-tyre.outer,tyre.inner-Math.max(norm(x),norm(y),norm(z)))
  if(radius>=best)return best
  const bound=Math.min(0,Math.max(radius,side))+Math.hypot(Math.max(0,radius),Math.max(0,side))
  if(bound>=best)return best
  const u=x.distanceToSquared(y),v=y.distanceToSquared(z),w=z.distanceToSquared(x)
  const max=Math.max(u,v,w)
  if(max<.0005**2)return bound
  if(max===v)[x,y,z]=[y,z,x]
  else if(max===w)[x,y,z]=[z,x,y]
  const m=new Vector3().lerpVectors(x,y,.5)
  const left=gap(x,m,z,tyre,best)
  return gap(m,y,z,tyre,left)
}
function ring(w,objects,tyre,record){
  turn.copy(w.matrixWorld).invert()
  let min=record
  const check=()=>{min=gap(a,b,c,tyre,min)}
  for(const o of objects)triangles(o,turn,check)
  return min
}

function chain(root,drive,objects,record){
  const {path,line}=drive
  // A 0.5 mm sample pitch leaves a maximum 0.25 mm to the next
  // roller centre line sample. The plate and pins extend to 4.65 mm.
  const points=[],p={},length=path.fit()
  for(let t=0;t<length;t+=.5){
    path.at(t,p)
    points.push(new Vector3(line*.001,p.y*.001,p.z*.001))
  }
  const x=line*.001,r=.00465+.00025
  let best=record+r
  const check=()=>{
    if(Math.min(a.x,b.x,c.x)>x+best||Math.max(a.x,b.x,c.x)<x-best)return
    const y0=Math.min(a.y,b.y,c.y)-best,y1=Math.max(a.y,b.y,c.y)+best
    const z0=Math.min(a.z,b.z,c.z)-best,z1=Math.max(a.z,b.z,c.z)+best
    for(const point of points){
      if(point.y<y0||point.y>y1||point.z<z0||point.z>z1)continue
      const q=triangle.closestPointToPoint(point,axis)
      best=Math.min(best,point.distanceTo(q))
    }
  }
  turn.copy(root.matrixWorld).invert()
  for(const o of objects)triangles(o,turn,check)
  return best-r
}
function inspect(name,rig){
  const root=new Group(),p={bike:name,mtb:name,paint:'pearl'}
  const bars=rig&&new TrailBars(root,true)
  const pair=rig&&[wheel(root,name,false),wheel(bars.front,name,true)]
  const bike=rig?mountainFrame(root,bars.front,pair,p,false):roadFrame(root,false,p)
  const [rear,front]=pair||bike.wheels
  const rearBox=envelope(rear.geometry),frontBox=envelope(front.geometry)
  const fixed=[bike.frame.children[0]]
  if(rig)fixed.push(bike.lever.children[0])
  const fork=rig?bike.front.children.filter(o=>o.isMesh):[]
  const kit=new Group()
  let frontGap=.024,rearGap=.024,roller=.023,poses=0
  const n=rig?16:0
  for(let i=0;i<=n;i++){
    if(rig){
      suspension(rig,rig.fork*i/n,rig.rear*i/n,bike.pose)
      bike.articulate(kit,i/4)
    }
    root.updateMatrixWorld()
    rearGap=ring(rear,fixed,rearBox,rearGap)
    roller=chain(root,bike.drive,fixed,roller)
    if(rig)frontGap=ring(front,fork,frontBox,frontGap)
    for(let j=-n/2;j<=n/2;j++){
      if(rig){
        bars.update({speed:12,steer:0},{surf:0,curvature:j*.02},0,false)
        root.updateMatrixWorld()
      }
      frontGap=ring(front,fixed,frontBox,frontGap)
      poses++
    }
  }
  const mm=n=>(1000*n).toFixed(2)
  console.log(name.padEnd(11),[rearGap,frontGap,roller].map(n=>mm(n).padStart(7)).join(' '),String(poses).padStart(6))
  assert.ok(Math.min(rearGap,frontGap)>.004&&roller>.002,`${name} clearance`)
}
console.log('Frame          Rear   Front   Chain  Poses')
for(const name of Object.keys(wheels))inspect(name,rigs[name])
