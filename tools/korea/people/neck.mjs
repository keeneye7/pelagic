// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Group,Vector3} from 'three'
import {Actor} from '../../../src/korea/people/actor.js'
import {members,yuna} from '../../../src/korea/people/identity.js'
import {surfaces} from '../../../src/riderData.js'
import {prepare} from './export.mjs'

// Conservative vertical bounds in bike space at the front of the mandible.
// Include the highest of the 121 seam vertices on either side. This is a
// regression check for an over-flexed neck, not a general collision solver.
export async function neckAudit(people=[yuna,...members]){
  await prepare()
  const root=new Group(),a=new Actor(root)
  const pos=new Vector3(),neck=new Vector3(),shoulder=new Vector3()
  const report={identities:0,combinations:0,poses:0,seamPoints:0}
  let worst=Infinity,angle=0,gap=0
  for(const {id} of people){
    report.identities++
    for(const height of [150,205])for(const posture of ['relaxed','balanced','race']){
      a.set('low',id,{height,posture,helmet:'none'})
      const {facial:{face},suit}=a.rig
      const {skinRest,position,normal}=face.geometry.attributes
      const seam=surfaces[a.person.fit.model+'.seam']
      const points=[]
      for(let i=0;i<position.count;i++){
        if(position.getZ(i)<-.077&&Math.abs(position.getX(i))<.02&&
          position.getY(i)<-.061&&skinRest.getW(i)<.13)points.push(i)
      }
      assert.ok(points.length>6)
      report.combinations++
      for(let f=0;f<8;f++){
        const phase=f*Math.PI/4
        report.poses++
        a.update({phase,time:f*.211,lean:.32*Math.sin(phase)})
        root.updateMatrixWorld(true)
        let rim=-Infinity,chin=Infinity
        for(let i=0;i<seam.length;i+=2){
          const j=seam[i],k=seam[i+1]
          face.getVertexPosition(j,neck).applyMatrix4(face.matrixWorld)
          suit.mesh.getVertexPosition(k,shoulder).applyMatrix4(suit.mesh.matrixWorld)
          gap=Math.max(gap,neck.distanceTo(shoulder))
          rim=Math.max(rim,neck.y)
          neck.fromBufferAttribute(normal,j).transformDirection(face.matrixWorld)
          shoulder.fromBufferAttribute(suit.mesh.geometry.attributes.normal,k)
            .transformDirection(suit.collar).transformDirection(suit.mesh.matrixWorld)
          angle=Math.max(angle,neck.angleTo(shoulder))
          report.seamPoints++
        }
        for(const i of points){
          face.getVertexPosition(i,pos).applyMatrix4(face.matrixWorld)
          chin=Math.min(chin,pos.y)
        }
        const clearance=chin-rim
        if(clearance<worst){
          worst=clearance
          report.closest={id,height,posture,step:f}
        }
      }
    }
  }
  a.dispose()
  report.minVerticalGapMm=+(worst*1e3).toFixed(3)
  report.maxSeamGapMicrons=+(gap*1e6).toFixed(4)
  report.maxNormalDeviationDeg=+(angle*180/Math.PI).toFixed(6)
  assert.ok(worst>0&&angle<1e-5&&gap<1e-6)
  return report
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  console.log(JSON.stringify(await neckAudit(),null,2))
}
