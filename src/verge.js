// Fit the transformed canopy against both edges of a winding road. X offsets
// in this world are horizontal, while a tilted tree reaches along Z as well.
// Trees above the cut may overhang. On the valley side a seemingly distant
// crown can sit exactly at the camera's height.
export function plantingOffset({path,j,side,route,root,away,angle,tilt,w,h,positions}){
  const r=path[j]
  let bottom=r.width+away
  const co=Math.cos(angle),si=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt)
  const last=path.length-1
  // A crown can have thousands of vertices beyond the same tile seam.
  // Resolve each off-tile station once. Keep the cache local to this tree
  // so a changed seed or a new course can never reuse samples.
  const pad=[]
  const at=i=>path[i]??(pad[i+last]??=route.sample(r.s+i-j,false))
  const height=root(bottom*side)
  let limit=bottom,all=bottom
  // The same XYZ rotation and non-uniform scaling as the instanced geometry.
  for(let k=0;k<positions.length;k+=3){
    const u=positions[k]*w,v=positions[k+1]*h,z=positions[k+2]*w
    const a=u*ct-v*st
    const east=co*a+si*z,up=st*u+ct*v,north=si*a-co*z
    const t=j+north,i=Math.floor(t),alpha=t-i
    const A=i<0||i>last?at(i):path[i],B=i< -1||i>=last?at(i+1):path[i+1]
    const edge=A.x+alpha*(B.x-A.x)-r.x+side*(A.width+alpha*(B.width-A.width))
    const clearance=(edge-east)*side+.36
    if(clearance<=bottom)continue
    all=Math.max(all,clearance)
    if(height+up<A.y+alpha*(B.y-A.y)+5.25)limit=Math.max(limit,clearance)
  }
  // Moving downhill can lower an originally safe branch. In that case
  // reserve the full canopy width once instead of chasing the slope.
  if(limit>bottom&&root(limit*side)<height-.08)limit=all
  return limit*side
}
