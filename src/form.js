import {surfaces} from './riderData.js'

// Re-evaluate from bind space, never from the last drag. Touch only the
// editable region so an active blink, moving collar or cloth phase survives.
// The arrays are shared across riders. The working vertices belong to one kit.
export function bindForm(geometry,keys,prefix='',refresh=()=>geometry.computeVertexNormals()){
  const position=geometry.attributes.position
  const base=position.array.slice()
  const channels=keys.map(key=>{
    const id=prefix+key
    return {key,ids:surfaces[id+'.ids'],xyz:surfaces[id+'.xyz'],step:surfaces[id+'.step']?.[0],value:0}
  })
  function apply(profile){
    if(!channels.some(c=>c.value!==(profile[c.key]??0)))return false
    const p=position.array
    for(const c of channels){
      if(!c.value)continue
      for(const id of c.ids){
        const i=3*id
        p[i]=base[i];p[i+1]=base[i+1];p[i+2]=base[i+2]
      }
    }
    for(const c of channels){
      c.value=profile[c.key]??0
      if(!c.value)continue
      const {ids,xyz,step}=c
      const scale=c.value*step*1e-8
      for(let j=0;j<ids.length;j++){
        const i=ids[j]*3,k=3*j
        p[i]+=(xyz[k]-128)*scale
        p[i+1]+=(xyz[k+1]-128)*scale
        p[i+2]+=(xyz[k+2]-128)*scale
      }
    }
    position.clearUpdateRanges()
    position.needsUpdate=true
    refresh()
    geometry.boundingSphere=geometry.boundingBox=null
    return true
  }
  return {base,apply}
}
