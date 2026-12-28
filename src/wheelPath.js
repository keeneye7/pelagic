import {clamp} from './route.js'

// A station is a point on the centre of the survey. A wheel follows the
// offset surface, which contracts on the inside of a bend. Solve in metres
// for the forward step remaining after the lateral step and the road camber.
// q is the first-order prediction. Keep the short chord on this lap.
export function forwardStep(route,r,q,from,to,metres){
  if(!(metres>0))return 0
  let ds=metres/r.metric
  if(r.alpine&&!route.loop&&q.p<r.p){
    ds=-Math.max(.025,ds)
    q=route.sample(r.p+ds,true,true)
  }
  const dx=q.x-r.x+to*((q.dn??1)-(r.dn??1))
  const dy=q.y-r.y+to*(q.bank-r.bank)
  const dz=r.alpine?q.z-r.z+to*(q.dx-r.dx):-ds
  const lateral=to-from
  const lx=(r.dn??1)*lateral,ly=r.bank*lateral,lz=r.alpine?r.dx*lateral:0
  const a=(dx*dx+dy*dy+dz*dz)/(ds*ds)
  if(!(a>.018))return metres/r.metric
  const b=(dx*lx+dy*ly+dz*lz)/ds
  const c=lx*lx+ly*ly+lz*lz-metres*metres
  const forward=(Math.sqrt(Math.max(0,b*b-a*c))-b)/a
  return clamp(forward,0,2.65*metres)
}
