import * as T from 'three'

// The Verbier survey has 128 x 128 cells per near tile. Long sightlines
// can expose almost all of them simultaneously. Keep every perimeter
// vertex and progressively move interior vertices onto a coarser lattice.
// Once triangles have zero area, change only the shared index buffer.
const cache=new Map()
const size=256
const distances=[147,247,409,619]

export function surveyGrid(n){
  let layout=cache.get(n)
  if(layout)return layout
  const stride=n+1
  const zones=[]
  for(const step of [1,2,4]){
    const cells=new Uint16Array(stride*stride)
    const align=i=>Math.max(step,i-i%step)
    for(let u=0;u<=n;u++)for(let v=0;v<=n;v++){
      const k=u*stride+v
      cells[k]=u&&v&&u!==n&&v!==n?align(u)*stride+align(v):k
    }
    const tri=[]
    const put=(a,b,c)=>{if(a!==b&&a!==c&&b!==c)tri.push(a,b,c)}
    for(let u=0;u<n;u++)for(let v=0;v<n;v++){
      const k=u*stride+v
      const a=cells[k],b=cells[k+1],c=cells[k+stride],d=cells[k+stride+1]
      put(a,b,c);put(c,b,d)
    }
    zones.push({cells,index:new T.Uint16BufferAttribute(tri,1)})
  }
  cache.set(n,zones)
  return zones
}
export function surveyShift(tile,zones){
  const {n,y}=tile,grid=new Int16Array(y.length*3)
  for(let u=1;u<n;u++)for(let v=1;v<n;v++){
    const k=u*(n+1)+v
    grid[3*k]=y[zones[1].cells[k]]-y[k]
    grid[3*k+1]=y[zones[2].cells[k]]-y[k]
    grid[3*k+2]=size/n
  }
  return new T.BufferAttribute(grid,3)
}
export function chooseGrid(mesh,cam){
  const {x,z,zones}=mesh.userData.survey
  const a=Math.max(0,Math.abs(cam.position.x-x-128)-128)
  const b=Math.max(0,Math.abs(cam.position.z-z-128)-128)
  const d=a*a+b*b
  const i=d>distances[3]**2?2:d>distances[1]**2?1:0
  if(mesh.geometry.index!==zones[i].index)mesh.geometry.setIndex(zones[i].index)
}
export const surveyVertex=`
  #include <begin_vertex>
  if(meshShift.z>0.){
    vec2 local=mod(position.xz,256.);
    float d=length(position.xz-cameraPosition.xz);
    float first=smoothstep(${distances[0]}.,${distances[1]}.,d);
    float last=smoothstep(${distances[2]}.,${distances[3]}.,d);
    vec2 cell=meshShift.z*vec2(2.,4.);
    vec2 stepA=max(-mod(local,cell.x),cell.x-local);
    vec2 stepB=max(-mod(local,cell.y),cell.y-local);
    transformed.xz+=mix(stepA*first,stepB,last);
    transformed.y+=mix(meshShift.x*first,meshShift.y,last)/24.;
  }
  snowPoint=transformed;
  landNormal=normal;
`
