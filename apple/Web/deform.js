import {op} from './commands.js'

// Only the guide knots, pedal solver and four cloth grids change each tick.
// Bind the dense rest meshes once for each lifetime of Three's GPU buffers.
function floats(driver,code,ids,arrays) {
  let n=ids.length
  for(const a of arrays)n+=a.length
  let k=driver.reserve(code,n)
  driver.u.set(ids,k)
  k+=ids.length
  for(const a of arrays){driver.f.set(a,k);k+=a.length}
}
export function attachPose(driver,array,resource){
  const target=array.pelagicPose
  if(!target||!resource)return
  const index=target.arrays.indexOf(array)
  if(index<0)return
  if(target.driver!==driver){
    target.sent=false
    target.driver=driver
    target.handles=target.arrays.map(()=>null)
  }
  const ids=target.handles
  ids[index]=resource
  if(ids.some(handle=>!handle||handle.deleted))return
  const valid=()=>!driver.failed&&!driver.editing&&ids.every(handle=>!handle.deleted)
  if(target.strands){
    const {bind,axis,restNormal,centres,mapping,rest,sections,q}=target.strands
    floats(driver,op.bindStrands,[...ids,bind.length,rest.length,sections.length/2],
      [bind,axis,restNormal,centres,mapping,sections,rest])
    target.project=offset=>{
      if(!valid())return false
      const k=driver.reserve(op.moveStrands,4+q.length)
      driver.u[k]=ids[0]
      driver.f[k+1]=offset.x;driver.f[k+2]=offset.y;driver.f[k+3]=offset.z
      driver.f.set(q,k+4)
      target.sent=true
      return true
    }
  }else{
    let revision=-1
    target.project=(rest,normal,patch,panels,d)=>{
      if(!valid())return false
      if(revision!==target.revision){
        const {ids:vertices,maps,modes,uv,samples,mixes}=patch
        floats(driver,op.bindSuit,[...ids,rest.length,vertices.length,panels.length,
          ...panels.flatMap(p=>[p.columns,p.count])],
          [rest,normal,vertices,maps,modes,uv,samples,mixes])
        revision=target.revision
      }
      const dynamic=[d.skin,d.glide,d.radial,d.tension]
      for(const p of panels)dynamic.push(p.lift,p.slip,p.strain)
      floats(driver,op.moveSuit,[ids[0]],[[d.rise,d.breath],...dynamic])
      target.sent=true
      return true
    }
  }
}
