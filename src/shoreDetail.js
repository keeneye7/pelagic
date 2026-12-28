import {DynamicDrawUsage} from 'three'

// Preserve the source grid for all terrain queries, vegetation contact and
// the tide chart. Only the distant view borrows a shorter triangle list.
const surveys=new WeakMap()
export const shoreSurvey=geo=>surveys.get(geo)??geo.index.array
const tolerances=[0,.16,.48,1.12]

function stride(p,first,n,epsilon){
  for(const step of [8,6,4,3,2]){
    if(n%step!==0)continue
    let valid=true
    for(let i=0;i<n&&valid;i+=step){
      const k=3*(first+i),end=k+3*step
      const dx=(p[end]-p[k])/step,dy=(p[end+1]-p[k+1])/step
      for(let j=1;j<step;j++){
        const x=p[k]+j*dx-p[k+3*j],y=p[k+1]+j*dy-p[k+3*j+1]
        if(x*x+y*y>epsilon*epsilon){valid=false;break}
      }
    }
    if(valid)return step
  }
  return 1
}

// Each column retains both ends. Walk the two original station grids in
// increasing order so a sparse wall and a detailed bank share every edge.
function connect(dst,at,a,na,sa,b,nb,sb){
  let i=0,j=0
  while(i<na||j<nb){
    dst[at++]=a+i;dst[at++]=b+j
    if(j===nb||(i<na&&(i+sa)*nb<=(j+sb)*na)){i+=sa;dst[at++]=a+i}
    else {j+=sb;dst[at++]=b+j}
  }
  return at
}

export function shoreDetail(mesh,columns,sea,rows){
  const g=mesh.geometry,full=g.index.array,p=g.attributes.position.array
  const half=columns.length/2,steps=new Uint8Array(columns.length)
  let level=0
  const live=g.index.setUsage(DynamicDrawUsage)
  return (eye,offset,focal)=>{
    const distance=Math.max(eye.z-offset,offset-rows-eye.z)
    let target=0
    if(distance>180&&focal>0){
      for(let i=1;i<tolerances.length;i++){
        if(focal*tolerances[i]>distance*(i<=level ? .66 : .54))break
        target=i
      }
    }
    if(target===level)return
    level=target
    if(live.array===full){
      surveys.set(g,full)
      live.array=new full.constructor(full.length)
    }
    let at=0
    const ix=live.array
    if(!level){ix.set(full);at=full.length}
    else{
      for(let i=0;i<columns.length;i++){
        const [a,na]=columns[i]
        // Keep both sides of the asphalt contact, even in the distance.
        const k=i%half
        steps[i]=(k===half-1||k<(sea?1:4))?1:stride(p,a,na,tolerances[level])
        if(i===0||i===half)continue
        const [b,nb]=columns[i-1]
        at=i<half?connect(ix,at,a,na,steps[i],b,nb,steps[i-1]):
          connect(ix,at,b,nb,steps[i-1],a,na,steps[i])
      }
      if(!sea)at=connect(ix,at,0,rows,1,columns[half][0],rows,1)
    }
    g.setDrawRange(0,at)
    live.clearUpdateRanges()
    live.addUpdateRange(0,at)
    live.needsUpdate=true
  }
}
