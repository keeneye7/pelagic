import * as T from 'three'
import {clamp,mix,smooth} from '../route.js'

// Inverse of the two-dimensional integer predictor in parks/bake.py.
// Heights remain unsigned decimetres all the way into the vertex shader.
export function decodeRelief([w,h],buffer){
  const src=new Uint8Array(buffer),n=w*h
  if(src.length!==2*n||n>16777216)throw Error('Invalid relief dimensions')
  const dest=new Uint16Array(n)
  for(let j=0;j<h;j++){
    let d=0
    for(let i=0;i<w;i++){
      const k=i+w*j,code=src[k]|(src[k+n]<<8)
      d+=(code>>>1)^-(code&1)
      const v=d+(j?dest[k-w]:0)
      if(v<4000||v>43000)throw Error('Invalid altitude')
      dest[k]=v
    }
  }
  return dest
}

export class Heights{
  constructor(data,route,buffer){
    const [w,h,dx]=data.grid
    this.width=w;this.height=h;this.dx=dx
    const z=this.z=decodeRelief(data.grid,buffer)
    // Clamp the highest points of a cut in the final smoothed road frame.
    // No road samples are lifted, and the lower banks stay under bridges.
    for(let i=0;i<=route.length;i+=2){
      const r=route.sample(i,true,true)
      const col=r.x/dx+w/2,row=r.z/dx+h/2
      const atBridge=data.bridges.some(([a,b])=>i>a+4&&i<b-4)
      for(let j=Math.floor(row)-2;j<=Math.ceil(row)+2;j++){
        for(let a=Math.floor(col)-2;a<=Math.ceil(col)+2;a++){
          const x=(a-col)*dx,n=(j-row)*dx
          const t=x*r.dx-n*r.dn
          const side=x*r.dn+n*r.dx
          const u=Math.max(Math.abs(side)-3.48,0)
          const f=1-smooth(1.44,4.27,Math.hypot(u,t))
          if(f<=0)continue
          const k=j*w+a,bed=(r.y+t*r.dy+side*r.bank-(atBridge?.39:.242))*10
          z[k]=Math.min(z[k],Math.round(mix(z[k],bed,f)))
        }
      }
    }
  }
  sample(x,z){
    const w=this.width,h=this.height,raw=this.z
    const u=clamp(x/this.dx+w/2,0,w-1.001),v=clamp(z/this.dx+h/2,0,h-1.001)
    const i=Math.floor(u),j=Math.floor(v),p=j*w+i
    // Follow the SW–NE diagonal in tile() exactly. Bilinear sampling
    // would put the bottom of a shrub above or below a steep road cut.
    const a=u-i,b=v-j
    return .1*(a+b<1?(1-a-b)*raw[p]+a*raw[p+1]+b*raw[p+w]:
      (a+b-1)*raw[p+w+1]+(1-b)*raw[p+1]+(1-a)*raw[p+w])
  }
  texture(){
    const t=new T.DataTexture(this.z,this.width,this.height,T.RedIntegerFormat,T.UnsignedShortType)
    t.minFilter=t.magFilter=T.NearestFilter
    t.flipY=false;t.needsUpdate=true
    return t
  }
}

const size=64
function tile(step){
  const pos=[],tri=[]
  const n=size/step
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const k=pos.length/3
    pos.push(i*step*4,0,j*step*4)
    if(i&&j)tri.push(k-n-2,k-1,k-n-1,k-n-1,k-1,k)
  }
  // The fine edges morph onto the same triangles as their neighbouring
  // patch in stone.js. Vertical skirts leave holes on sheer canyon walls.
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(tri)
  return g
}

export function landscapeTiles(kit,heights,mat){
  const w=heights.width,h=heights.height,z=heights.z
  const records=[]
  const span=size*4
  for(let j=0;j<h;j+=size)for(let i=0;i<w;i+=size){
    let yMin=Infinity,yMax=-Infinity
    for(let row=j;row<=Math.min(h-1,j+size);row++)for(let k=i;k<=Math.min(w-1,i+size);k++){
      const height=z[row*w+k]*.1
      yMin=Math.min(height,yMin);yMax=Math.max(height,yMax)
    }
    const x=(i-w/2)*4,n=(j-h/2)*4
    const box=new T.Box3(new T.Vector3(x,yMin-12,n),new T.Vector3(x+span,yMax+12,n+span))
    records.push({box,mat:new T.Matrix4().makeTranslation(x,0,n)})
  }
  const meshes=[1,2,4,8,16].map(step=>{
    const mesh=new T.InstancedMesh(tile(step),mat,records.length)
    // Shade expensive cliff fragments only after the opaque road, trees
    // and rider have populated depth. Nearest tiles precede distant ones.
    mesh.renderOrder=5+step
    mesh.frustumCulled=false;mesh.receiveShadow=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    kit.root.add(mesh)
    return mesh
  })
  const frustum=new T.Frustum(),vp=new T.Matrix4()
  return function update(cam,level){
    cam.updateMatrixWorld()
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    for(const m of meshes)m.count=0
    const ratio=[.57,.83,1.07,1.39][level]
    mat.userData.resolution.value=ratio
    for(const {box,mat} of records){
      if(!frustum.intersectsBox(box))continue
      const x=cam.position.x,z=cam.position.z
      const r=Math.hypot(Math.max(0,box.min.x-x,x-box.max.x),Math.max(0,box.min.z-z,z-box.max.z))/ratio
      const k=r<625?0:r<1440?1:r<2860?2:r<4990?3:4
      const mesh=meshes[k]
      mesh.setMatrixAt(mesh.count++,mat)
    }
    for(const mesh of meshes)mesh.instanceMatrix.needsUpdate=true
  }
}
