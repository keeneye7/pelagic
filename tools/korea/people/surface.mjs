// SPDX-License-Identifier: MIT
// Sample actual skinned vertices in the reference outfits. The flag and
// both hands count. Camera-space shadows, hidden hair and lens passes do not.
// This is a regression sample, not a proof over every continuous motion.
import {Group,Vector3,Matrix4} from 'three'
import {strict as assert} from 'node:assert'
import {prepare} from './export.mjs'
import {Actor,footprint} from '../../../src/korea/people/index.js'

await prepare()
const tracking=process.argv.includes('--attention')
const samples=tracking?[150,205].flatMap((height,index)=>
  ['video','photo','both','flag'].map(cheer=>['fan',index?1:6,{height,cheer,behavior:'spirited',accessory:'watch'}])
):[
  // Also check the crossbody on both short and tall riders after changing
  // roles. These are equipped actor meshes, not only the source garment.
  ...[150,205].flatMap((height,i)=>['road','city','low','walk','fan'].map(role=>[role,i?1:6,
    {height,clothes:'windbreaker',accessory:'sling',shorts:'graphite',inseam:'midCut'}])),
  ['road',-1,{posture:'dance'}],['city',0,{clothes:'jacket'}],['low',1,{}],
  ['walk',2,{walkStyle:'run'}],['fan',3,{cheer:'flag'}],['fan',3,{cheer:'both'}],
  ['low',1,{height:205}],['walk',1,{height:205,walkSpeed:3.52,walkStyle:'run'}],
  ['fan',1,{height:205,cheer:'photo'}],['fan',1,{height:205,cheer:'flag',behavior:'spirited'}]
]
const root=new Group(),actor=new Actor(root),v=new Vector3(),matrix=new Matrix4(),cases=[]
let vertices=0
for(const [role,id,options] of samples){
  actor.set(role,id,options)
  const hull=footprint({type:role,person:actor.person})
  actor.update()
  const meshes=[]
  actor.model.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry
    const ids=g.index?.array?.subarray(0,g.drawRange.count)??Array.from({length:g.attributes.position.count},(_,i)=>i)
    meshes.push({mesh,ids:new Set(ids)})
  })
  let margin=Infinity,closest
  for(let j=0;j<8;j++){
    const rider=tracking?new Vector3([-9,-6,-2,-.5,.5,2,6,9][j],j%2?.94:1.58,-5.2):null
    actor.update({phase:j*Math.PI/4,time:j/8,crowd:tracking,rider,seed:.854})
    root.updateMatrixWorld(true)
    for(const {mesh,ids} of meshes){
      const copies=mesh.isInstancedMesh?mesh.count:1
      for(let k=0;k<copies;k++){
        if(mesh.isInstancedMesh){mesh.getMatrixAt(k,matrix);matrix.premultiply(mesh.matrixWorld)}
        else matrix.copy(mesh.matrixWorld)
        for(const i of ids){
          mesh.getVertexPosition(i,v).applyMatrix4(matrix)
          // Spectators are turned by 90 degrees toward the passing rider.
          const lateral=role==='fan'?v.z:v.x,along=role==='fan'?v.x:v.z
          const gap=hull.w-Math.hypot(lateral,Math.max(0,Math.abs(along)-Math.abs(hull.dz)))
          if(gap<margin){margin=gap;closest=mesh.name}
          vertices++
        }
      }
    }
  }
  cases.push({role,id,options,closest,margin:+margin.toFixed(6)})
}
actor.dispose()
const minimumMetres=Math.min(...cases.map(o=>o.margin))
console.log(JSON.stringify({vertices,minimumMetres,cases}))
assert(minimumMetres>=0,'Regression: sampled body, bike or accessory exceeds the footprint')
