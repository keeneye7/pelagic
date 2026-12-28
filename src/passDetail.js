import {BufferGeometry,BufferAttribute} from 'three'

// Distances are measured to the nearest point of the full terrain bounds.
// The horizon and the road have their own geometry and never use these
// indices. Keep every edge vertex shared by two different survey tiles.
export function passDetail(tiles,bytes){
  const view=new DataView(bytes),entries=[]
  if(view.getUint32(0)!==0x50414431)throw Error('Invalid pass detail header')
  let at=4
  for(const tile of tiles){
    const count=view.getUint32(at,true),error=view.getFloat32(at+4,true)
    at+=8
    if(!count)continue
    const full=tile.geometry
    if(count%3||count>=full.index.count||!(error>=0&&error<=2))throw Error('Bad pass detail size')
    const ids=new Uint16Array(bytes,at,count)
    if(ids.some(i=>i>=full.attributes.position.count))throw Error('Bad pass detail vertex')
    at+=count*2
    const far=new BufferGeometry()
    far.attributes={...full.attributes}
    far.setIndex(new BufferAttribute(ids,1))
    full.computeBoundingBox()
    if(!full.boundingSphere)full.computeBoundingSphere()
    far.boundingSphere=full.boundingSphere
    entries.push({tile,full,far,error})
  }
  if(at!==bytes.byteLength)throw Error('Pass detail tile count')
  return (cam,height)=>{
    const focus=.5*height*cam.projectionMatrix.elements[5]
    for(const {tile,full,far,error} of entries){
      const d=full.boundingBox.distanceToPoint(cam.position)
      if(d<180||focus*error>d*1.02)tile.geometry=full
      else if(focus*error<d*.78)tile.geometry=far
    }
  }
}
