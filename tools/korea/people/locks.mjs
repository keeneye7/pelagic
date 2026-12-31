// SPDX-License-Identifier: MIT
// Cast a ray from the back (+z in torso space) onto actual animated
// garment triangles. This measures the projected clearance of the long
// section, not collision-free movement of every accessory or wisp.
import {strict as assert} from 'node:assert'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Group,Vector3} from 'three'
import {Actor} from '../../../src/korea/people/actor.js'
import {castRoles} from '../../../src/korea/people/identity.js'
import {prepare} from './export.mjs'

function shell(mesh,inv){
  const {index,drawRange,attributes:{position,cutPoint,zones}}=mesh.geometry
  const m=inv.clone().multiply(mesh.matrixWorld)
  const vertices=new Array(position.count),bins=new Map()
  function point(i){
    return vertices[i]??=mesh.getVertexPosition(i,new Vector3()).applyMatrix4(m)
  }
  const tile=v=>Math.floor(v*75)
  const end=drawRange.start+Math.min(index.count,drawRange.count)
  for(let i=drawRange.start;i<end;i+=3){
    const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2)
    if(Math.min(zones.getX(j),zones.getX(k),zones.getX(l))>.42||
       Math.max(cutPoint.getY(j),cutPoint.getY(k),cutPoint.getY(l))<.105)continue
    const a=point(j),b=point(k),c=point(l)
    if(Math.max(a.z,b.z,c.z)<.01)continue
    const u=b.x-a.x,v=b.y-a.y,w=c.x-a.x,q=c.y-a.y,det=u*q-v*w
    if(Math.abs(det)<1e-13)continue
    const tri={a,b,c,u,v,w,q,det}
    const x1=tile(Math.max(a.x,b.x,c.x)),y1=tile(Math.max(a.y,b.y,c.y))
    for(let x=tile(Math.min(a.x,b.x,c.x));x<=x1;x++){
      for(let y=tile(Math.min(a.y,b.y,c.y));y<=y1;y++){
        const key=x+y*256
        if(!bins.has(key))bins.set(key,[])
        bins.get(key).push(tri)
      }
    }
  }
  return p=>{
    let back=-Infinity
    const rows=bins.get(tile(p.x)+tile(p.y)*256)
    if(rows)for(const {a,b,c,u,v,w,q,det} of rows){
      const dx=p.x-a.x,dy=p.y-a.y
      const x=(dx*q-dy*w)/det,y=(u*dy-v*dx)/det
      if(x<0||y<0||x+y>1)continue
      back=Math.max(back,a.z+(b.z-a.z)*x+(c.z-a.z)*y)
    }
    return back
  }
}

export function lockCheck(actor,step=1){
  actor.root.updateWorldMatrix(true,true)
  const {torso,suit}=actor.rig
  const inv=torso.matrixWorld.clone().invert(),at=shell(suit.mesh,inv)
  const hair=actor.root.getObjectByName('Shoulder waves')
  const shader={vertexShader:'',fragmentShader:'',uniforms:{}}
  hair.customDepthMaterial.onBeforeCompile(shader)
  const end=shader.uniforms.rearEnd.value
  const m=inv.clone().multiply(hair.matrixWorld),p=new Vector3()
  let samples=0,buried=0,minimum=Infinity,nearest
  for(let i=0;i<end;i+=step){
    hair.getVertexPosition(i,p).applyMatrix4(m)
    if(p.y>.55||p.y<.111)continue
    const z=at(p)
    if(!(z>.015))continue
    samples++
    const gap=p.z-z
    if(gap<0)buried++
    if(gap<minimum){
      minimum=gap
      nearest=p.toArray().map(v=>Math.round(v*1000))
    }
  }
  assert.ok(samples&&Number.isFinite(minimum))
  return {samples,buried,mm:minimum*1000,nearest}
}

export async function lockAudit(step=1){
  await prepare()
  const actor=new Actor(new Group())
  const report={step,poses:0,identities:3,samples:0,buried:0,minMM:Infinity,rows:[]}
  try{
    for(const id of [-1,10,22])for(const role of castRoles){
      const variants=role==='fan'?[{cheer:'both'},{cheer:'video'},{cheer:'wave'}]:
        role==='walk'?[{walkStyle:'commute'},{walkStyle:'run'},{walkStyle:'photo'}]:
          [{posture:'balanced'},{posture:'race'},{posture:role==='road'?'dance':'relaxed'}]
      for(const style of variants){
        actor.set(role,id,{helmet:'none',visor:'clearView',accessory:'none',...style})
        assert.equal(actor.person.gear.hair,'wave')
        const row={id,role,style,samples:0,buried:0,minMM:Infinity}
        for(let i=0;i<6;i++){
          const angle=i*Math.PI/3
          const rider=new Vector3(Math.cos(angle)*4,1.25,-2)
          actor.update(i?{time:1.78+i*.55,phase:angle,rpm:84,watts:370,lean:.32*Math.sin(angle),rider}:{time:1.78})
          const {samples,buried,mm,nearest}=lockCheck(actor,step)
          if(mm<row.minMM)Object.assign(row,{minMM:mm,frame:i,nearest})
          row.samples+=samples;row.buried+=buried
          report.poses++
        }
        report.samples+=row.samples
        report.buried+=row.buried
        report.minMM=Math.min(row.minMM,report.minMM)
        report.rows.push(row)
      }
    }
    return report
  }finally{actor.dispose()}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const coarse=process.argv.includes('--coarse')
  const report=await lockAudit(coarse?19:1)
  console.log(JSON.stringify(report,null,2))
  if(report.buried>0)process.exitCode=1
}
