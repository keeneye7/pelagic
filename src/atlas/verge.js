// The camera can rise into a broad crown even when the trunk is well
// outside the lane. Bound the actual meshes, including far representations,
// once per course. A constant world-space margin avoids per-frame popping.
export function crownReach(...geometries){
  let r=0
  for(const mesh of geometries){
    const p=mesh.attributes.position
    for(let i=0;i<p.count;i++)r=Math.max(r,Math.hypot(p.getX(i),p.getZ(i)))
  }
  return r+.006 // broadleaf wind deformation, in model space
}

export function roadClearance(route){
  const blocks=new Map()
  const bin=v=>Math.floor(v/24),key=(x,z)=>x*65536+z
  const n=route.length,points=route.data
  for(let i=0;i<n;i++){
    const x=points[i*3],z=-points[i*3+1],u=points[i*3+3]-x,v=-points[i*3+4]-z
    const e={x,z,u,v,inv:1/Math.max(.00000001,u*u+v*v),span:route.widthAt(i+.5)}
    // Duplicate the few segments straddling a grid line.
    const a=bin(Math.min(x,x+u)),b=bin(Math.max(x,x+u))
    const c=bin(Math.min(z,z+v)),d=bin(Math.max(z,z+v))
    for(let j=a;j<=b;j++)for(let k=c;k<=d;k++){
      const id=key(j,k)
      if(!blocks.has(id))blocks.set(id,[])
      blocks.get(id).push(e)
    }
  }
  return (x,z,radius)=>{
    let available=radius
    const extent=radius+4.4
    for(let i=bin(x-extent);i<=bin(x+extent);i++)for(let j=bin(z-extent);j<=bin(z+extent);j++){
      const bucket=blocks.get(key(i,j))
      if(!bucket)continue
      for(const e of bucket){
        const dx=x-e.x,dz=z-e.z
        const t=Math.max(0,Math.min(1,(e.u*dx+e.v*dz)*e.inv))
        const d2=(dx-t*e.u)**2+(dz-t*e.v)**2
        if(d2<(available+e.span+.35)**2)available=Math.min(available,Math.sqrt(d2)-e.span-.35)
      }
    }
    return Math.max(0,available)
  }
}
