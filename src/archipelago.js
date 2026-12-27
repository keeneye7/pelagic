import * as T from 'three'
import {smooth,floor,mod} from './route.js'
import {outerChain,channelScale} from './seabed.js'
import {coastRow,coastGround,coastX} from './tropic.js'

// The eroded coast repeats every 8,192 m. Draw the same field through the
// far end of the detailed strips, plus a second chain across the channel.
// The latter is a larger, sheared section of the outer islands. No texture
// or geometry allocation during travel, including a jump through a lap.
const span=8192,strip=1024,cell=32,edge=2016,columns=edge*2/cell+1

function reach(field,origin){
  const vertices=[],uv=[],indices=[]
  function ribbon(first,last,step,outer){
    const row=(last-first)/step+1,base=vertices.length/3
    for(let j=0;j<=strip;j+=step){
      const north=origin+j,chain=outer?outerChain(north):null
      for(let x=first;x<=last;x+=step){
        const sample=outer?chain.s+x*.32:north
        const k=(Math.round(sample*.25)&2047)*1024+((512+x/4)&1023)
        const h=(field[k]/255)**2*768-16
        const y=outer?h*chain.rise-8:h
        const east=outer?chain.x+x*channelScale:x
        vertices.push(east,y,-j)
        uv.push(x,sample)
      }
    }
    const above=i=>vertices[i*3+1]>-2||Math.abs(vertices[i*3])<570
    for(let j=0;j<strip/step;j++)for(let i=0;i<row-1;i++){
      const a=base+row*j+i,b=a+1,c=a+row,d=c+1
      if(above(a)||above(b)||above(c))indices.push(a,b,c)
      if(above(b)||above(c)||above(d))indices.push(b,d,c)
    }
  }
  ribbon(-edge,edge,cell,false)
  ribbon(128,2048,64,true)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  // Negative bluff strength identifies low-detail strips. They use
  // exactly the same lighting and material as the headland.
  const coast=new Float32Array(vertices.length)
  for(let i=0;i<coast.length;i+=3){coast[i]=Math.abs(vertices[i]);coast[i+1]=-1}
  geometry.setAttribute('coast',new T.BufferAttribute(coast,3))
  geometry.setAttribute('color',new T.BufferAttribute(new Uint8Array(vertices.length).fill(250),3,true))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

// The route itself never repeats at the relief period. Refresh only the
// narrow central ribbon when a coarse strip rolls over the horizon, using
// exactly the same heights and path offsets as the detailed surface.
function headland(geo,origin,route,field){
  const {position,uv}=geo.attributes
  for(let j=0;j<=strip;j+=cell){
    const r=coastRow(route.sample(origin+j))
    for(let off=-544;off<=544;off+=cell){
      const k=j/cell*columns+(off+edge)/cell
      const x=coastX(r,off)
      position.setXY(k,x,coastGround(r,off,field))
      uv.setX(k,x)
    }
  }
  position.needsUpdate=uv.needsUpdate=true
  geo.computeVertexNormals()
}

export class Archipelago{
  constructor(scene,field,earth){
    this.fade=earth.userData.archipelago
    this.rear=earth.userData.rearCoast
    this.field=field
    this.group=new T.Group()
    scene.add(this.group)
    this.parts=Array.from({length:span/strip},(_,i)=>{
      const mesh=new T.Mesh(reach(field,i*strip),earth)
      mesh.renderOrder=2
      this.group.add(mesh)
      return mesh
    })
  }
  update(base,s,r,route,cam){
    // Keep the original surf and flight views. Return in the cloud layer
    // before landing so there is no change of detail at touchdown.
    this.fade.value=1-smooth(10176,10727,r.p)*(1-smooth(24112,24598,r.p))
    // In the surfing chapter the camera can overtake the rider. Slide the
    // same eight coarse strips aft while preserving the forward surf view.
    this.rear.value=smooth(10536,10727,r.p)*(1-smooth(16536,16804,r.p))
    // Skip this pass entirely when no corner of the surfing camera can
    // see behind the rider, including narrow screens and first person.
    const q=cam.quaternion,z=1-2*(q.x*q.x+q.y*q.y)
    const cone=Math.tan(cam.fov*Math.PI/360)*Math.hypot(1,cam.aspect)
    const seesAft=z<cone/Math.hypot(1,cone)
    this.group.visible=this.fade.value>0||this.rear.value>0&&seesAft
    if(!this.group.visible)return
    const first=floor((s-1250-3*strip*this.rear.value)/strip)*strip
    for(let i=0;i<this.parts.length;i++){
      const origin=first+i*strip
      const part=this.parts[mod(origin,span)/strip]
      if(part.userData.origin!==origin||this.route!==route){
        headland(part.geometry,origin,route,this.field)
        part.userData.origin=origin
      }
      part.position.z=base-origin
    }
    this.route=route
  }
}
