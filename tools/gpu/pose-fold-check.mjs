// SPDX-License-Identifier: MIT
// Only imported by the opt-in SwiftShader parity harness.
import {dressActor,looks,makeActor,stepActor} from './pose-wardrobe.mjs'

const labels=['position','normal','living']
function difference(a,b){
  if(a.length!==b.length)return Infinity
  let maximum=0
  for(let i=0;i<a.length;i++)maximum=Math.max(maximum,Math.abs(a[i]-b[i]))
  return maximum
}
export async function verifyGarments(device,poses,probe,check){
  const maximum={position:0,normal:0,living:0}
  const before={...poses.stats}
  const active=makeActor(),reference=makeActor(),roles=new Set(),wardrobe=new Set()
  let frames=0,values=0,maximumPixelError=0,hands=0,restorations=0,prior,slingChecks=0
  function restored(){
    if(!prior)return
    for(const [j,attr] of prior.a.channels.entries()){
      check(poses.vertex(attr)===null,'garment still registered')
      check(!difference(attr.array,prior.b.channels[j].array),'cell release '+labels[j])
    }
    restorations++
  }
  try{
    for(const look of looks){
      const a=dressActor(active,look,poses),b=dressActor(reference,look)
      restored()
      prior={a,b}
      roles.add(active.person.role)
      wardrobe.add(active.person.gear.clothes)
      const {indices}=a.layer
      const size=a.channels.reduce((n,x)=>n+x.array.byteLength,0)
      for(let i=0;i<10;i++){
        stepActor(active,i);stepActor(reference,i)
        if(look[2].accessory==='sling'){
          const l=active.root.getObjectByName('Sling'),r=reference.root.getObjectByName('Sling')
          check(l&&r&&l.visible&&r.visible,'missing crossbody')
          l.updateWorldMatrix(true,false);r.updateWorldMatrix(true,false)
          check(!difference(l.matrixWorld.elements,r.matrixWorld.elements),'strap pose')
          check(!difference(l.geometry.attributes.position.array,r.geometry.attributes.position.array),'strap fit')
          slingChecks++
        }
        if(i===8){
          a.fabric.restore()
          b.fabric.restore()
        }
        const encoder=device.createCommandEncoder()
        const commands=poses.encode(encoder)
        const expectedCount=i===1&&active.person.foot?0:a.dynamic?2:1
        check(commands===expectedCount,[look[0],i,'folds',commands,poses.lastError].join(' '))
        const views=a.channels.map(attr=>poses.vertex(attr))
        check(views.every(v=>v?.buffer&&v.buffer===views[0].buffer),'body/normal buffers')
        const stage=device.createBuffer({size:size+4,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})
        const id=indices[Math.floor(indices.length*(.05+.1*i))]
        const expected=probe.draw(encoder,views.slice(0,2),stage,size,b,id)
        let pos=0
        for(const v of views){
          encoder.copyBufferToBuffer(v.buffer,v.offset,stage,pos,v.size)
          pos+=v.size
        }
        device.queue.submit([encoder.finish()])
        await stage.mapAsync(GPUMapMode.READ)
        try{
          const bytes=stage.getMappedRange()
          pos=0
          for(const [j,v] of views.entries()){
            const gpu=new Float32Array(bytes,pos,v.size/4),key=labels[j]
            const error=difference(gpu,b.channels[j].array)
            check(error<2e-6,[look[0],i,key,error].join(' '))
            maximum[key]=Math.max(maximum[key],error)
            pos+=v.size
            values+=gpu.length
          }
          const pixel=new Uint8Array(bytes,size,4)
          check(pixel[3]===255,'folded vertex draw')
          expected.forEach((v,j)=>maximumPixelError=Math.max(maximumPixelError,Math.abs(pixel[j]-v)))
          check(maximumPixelError<=1,'folded normal pixel')
        }finally{stage.unmap();stage.destroy()}
        // These CPU consumers depend on the body at the neck and wrist.
        const first=active.rig.facial.face.geometry.attributes.normal
        const second=reference.rig.facial.face.geometry.attributes.normal
        check(!difference(first.array,second.array),'neck alignment')
        for(const key of ['Grip_R','Grip_L']){
          const left=active.rig.kit.getObjectByName(key)
          if(!left)continue
          const right=reference.rig.kit.getObjectByName(key)
          for(const channel of ['position','normal']){
            const a=left.geometry.attributes[channel],b=right.geometry.attributes[channel]
            check(!difference(a.array,b.array),'wrist '+channel)
          }
          hands++
        }
        frames++
      }
    }
  }finally{active.dispose();reference.dispose()}
  restored()
  check(hands>0&&roles.size===5&&wardrobe.size===5&&slingChecks===50,'missing actor coverage')
  check(!poses.surfaces.size,'garment retained')
  const stats=Object.fromEntries(Object.entries(before).map(([name,n])=>[name,poses.stats[name]-n]))
  return {roles:[...roles],wardrobe:[...wardrobe],frames,values,hands,restorations,slingChecks,
    maximum,maximumPixelError,stats}
}
