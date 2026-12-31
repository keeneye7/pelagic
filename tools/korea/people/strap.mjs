// SPDX-License-Identifier: MIT
// Measure the actual skinned triangles crossing the 44 mm band. The inner
// polygon comes from the folded edges of the mesh, not the solver's support
// function. No timing, no assumption that a failed bound is a visible hole.
import {strict as assert} from 'node:assert'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Group,Vector3} from 'three'
import {Actor} from '../../../src/korea/people/actor.js'
import {members,yuna,castRoles,peopleChoices} from '../../../src/korea/people/identity.js'
import {prepare} from './export.mjs'

// All reported distances are millimetres in the pre-scale torso frame.
const centre=.337
const pack=p=>[.6*p.x+.8*(p.y-centre),p.z,.8*p.x-.6*(p.y-centre)]
function outline(mesh,detail){
  const attr=mesh.geometry.attributes.position
  const point=i=>pack(new Vector3().fromBufferAttribute(attr,i))
  const n=detail?48:28
  const ring=[]
  for(let j=0;j<n;j++){
    const a=point(6*j),b=point(6*j+5)
    assert.ok(Math.abs(a[2]+.022)<1e-6&&Math.abs(b[2]-.022)<1e-6)
    assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6)
    ring.push(a)
  }
  // Test a convex polygon through the inner rolled hem. The flat part
  // between the two hems extends an additional 2 mm outwards.
  const planes=ring.map(([u,v],i)=>{
    const [x,z]=ring[(i+1)%n]
    const l=Math.hypot(x-u,z-v)
    const dx=(v-z)/l,dz=(x-u)/l
    const h=dx*u+dz*v
    assert.ok(l>0&&h>0)
    for(const [a,b] of ring)assert.ok(dx*a+dz*b<=h+1e-6)
    return {dx,dz,h}
  })
  return planes
}
// Sutherland-Hodgman clipping in strap coordinates. Keep the unposed
// garment tags on the interpolated edges to exclude the arms and legs.
function clip(rows,k,edge,sign){
  if(!rows.length)return rows
  let a=rows.at(-1),x=sign*(a[k]-edge)
  const out=[]
  for(const b of rows){
    const y=sign*(b[k]-edge)
    if((x>=0)!==(y>=0)){
      const t=x/(x-y)
      out.push(a.map((v,j)=>v+t*(b[j]-v)))
    }
    if(y>=0)out.push(b)
    a=b;x=y
  }
  return out
}

export function stripCheck(actor){
  const sling=actor.root.getObjectByName('Sling'),shirt=actor.rig.suit.mesh
  const planes=outline(sling,!actor.compact)
  const {index,drawRange,attributes:{position,cutPoint:y,zones:z}}=shirt.geometry
  const faces=[]
  const end=drawRange.start+Math.min(index.count,drawRange.count)
  for(let i=drawRange.start;i<end;i+=3){
    const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2)
    if(Math.min(z.getX(j),z.getX(k),z.getX(l))>.42||
       Math.max(y.getY(j),y.getY(k),y.getY(l))<.103||
       Math.min(y.getY(j),y.getY(k),y.getY(l))>.561)continue
    faces.push(j,k,l)
  }
  const ids=Array.from(new Set(faces)),positions=new Array(position.count)
  const p=new Vector3()
  return ()=>{
    actor.root.updateWorldMatrix(true,true)
    const m=sling.matrixWorld.clone().invert().multiply(shirt.matrixWorld)
    for(const i of ids){
      shirt.getVertexPosition(i,p).applyMatrix4(m)
      const v=pack(p)
      v.push(y.getY(i),z.getX(i))
      positions[i]=v
    }
    let count=0,minimum=Infinity,failures=0,height=0
    for(let i=0;i<faces.length;i+=3){
      const a=positions[faces[i]],b=positions[faces[i+1]],c=positions[faces[i+2]]
      if(Math.min(a[2],b[2],c[2])>.022||Math.max(a[2],b[2],c[2])<-.022)continue
      let rows=clip(clip([a,b,c],2,-.022,1),2,.022,-1)
      rows=clip(clip(clip(rows,3,.103,1),3,.561,-1),4,.42,-1)
      if(!rows.length)continue
      count++
      let inside=true
      for(const r of rows){
        for(let j=0;j<planes.length;j++){
          const {dx,dz,h}=planes[j],gap=h-(dx*r[0]+dz*r[1])
          if(gap<0)inside=false
          if(gap<minimum){minimum=gap;height=r[3]}
        }
      }
      if(!inside)failures++
    }
    assert.ok(count>0&&Number.isFinite(minimum))
    return {count,failures,mm:1000*minimum,along:Math.round(1000*height)}
  }
}

const roles=['city','walk','fan','low','road']
export async function strapAudit(people=[yuna,...members],edge=false,turns=false){
  await prepare()
  const actor=new Actor(new Group())
  const report={node:process.version,edge,turns,identities:people.length,actors:0,poses:0,triangles:0,
    outside:0,failedPoses:0,byRole:{}}
  assert.deepEqual([...roles].sort(),[...castRoles].sort())
  try{
    for(const role of roles){
      const row=report.byRole[role]={poses:0,triangles:0,outside:0,failedPoses:0,minimumMM:Infinity}
      const direction=new Vector3()
      const variants=role==='fan'?peopleChoices.cheer:role==='walk'?['photo','run']:['race','dance','relaxed']
      const property=role==='fan'?'cheer':role==='walk'?'walkStyle':'posture'
      for(const [i,{id}] of people.entries())for(const [j,value] of (turns?variants:[false,true]).entries()){
        const compact=turns?!!((i+j)%2):value
        const options={clothes:'windbreaker',accessory:'sling',compact}
        if(turns){
          options[property]=value
          options.behavior='spirited'
          if(i===1){options.weight=45;options.height=205}
          if(i===2){options.weight=125;options.height=150}
        }else if(edge){
          const short=(id+Number(compact))%2===0
          options.height=short?150:205
          options.weight=short?125:45
          options.posture=id%3===0?'dance':id%2===0?'relaxed':'race'
          options.clothes=['windbreaker','sport','jacket','casual','skirt'][(id+1)%5]
        }
        actor.set(role,id,options)
        const measure=stripCheck(actor)
        report.actors++
        for(let f=0;f<(turns?24:8);f++){
          // Half a sample beyond each octant. Vary lean separately from
          // pedal phase and include a high-power transition on road bikes.
          const phase=turns?(f+.7)*Math.PI/12:(f+.5)*Math.PI/4
          const watts=f<2?180:f<4?370:470
          if(turns)actor.update({phase,crank:phase,rider:direction.set(4*Math.sin(phase),1.19,-1.54),
            time:f*.65,lean:.44*Math.cos(2*phase+.09),speed:9,rpm:77,watts:355+141*Math.cos(phase)})
          else actor.update({phase,crank:phase,watts,time:f*.17,rpm:84,lean:.35*Math.cos(phase),
            speed:actor.person.walk?actor.person.motion.walkSpeed:actor.person.fan?0:8.2})
          const {count,failures,mm,along}=measure()
          if(mm<row.minimumMM){
            row.minimumMM=Number(mm.toFixed(5))
            row.nearest={id,compact,f,along,...(turns?{[property]:value}:{})}
          }
          for(const target of [row,report]){
            target.triangles+=count
            target.outside+=failures
            target.poses++
            if(failures)target.failedPoses++
          }
        }
      }
    }
  }finally{actor.dispose()}
  return report
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const quick=process.argv.includes('--quick')
  const turns=process.argv.includes('--turns'),edge=process.argv.includes('--edge')
  assert.ok(!edge||!turns,'Run --edge and --turns separately')
  const people=turns?[yuna,members[1],members[14]]:quick?[yuna,...members.slice(0,4)]:undefined
  const data=await strapAudit(people,edge,turns)
  console.log(JSON.stringify(data,null,2))
  if(data.outside)process.exitCode=1
}
