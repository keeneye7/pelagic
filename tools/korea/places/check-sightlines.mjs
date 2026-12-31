// SPDX-License-Identifier: MIT
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {KoreaRoute,seoulFile} from '../../../src/korea/course.js'
import {District,framePlace,guide} from '../../../src/korea/places/index.js'
import {at} from '../../../src/korea/places/station.js'

const directory=fileURLToPath(new URL('../../../public/korea/db/',import.meta.url))
const read=ref=>JSON.parse(readFileSync(directory+ref+'.json'))
export function mapped(key){
  const id=key.startsWith('kr-')?key:'kr-'+key+'-01'
  const doc=read('stages/'+id),pack=read('terrain/'+id),data=read('groups/'+doc.info.group)
  const file=seoulFile(doc.info.group,id)
  const seoul=file?read('seoul/'+file):null
  const route=new KoreaRoute(doc,data,seoul)
  return {route,doc,data,seoul,pack}
}
function visibility(ctx,site,aspect){
  const {route,doc,data,seoul,pack}=ctx
  const {eye,target,fov,s}=framePlace(route,site,{aspect})
  const cam=new T.PerspectiveCamera(fov,aspect,.075,4800)
  cam.position.fromArray(eye);cam.lookAt(...target)
  cam.updateMatrixWorld()
  const r=route.sample(s,true,true)
  const project=arr=>new T.Vector3(...arr).project(cam).toArray().slice(0,2).map(x=>+x.toFixed(3))
  const real=[site.xy[0],site.base+guide[site.type][0],-site.xy[1]]
  return {s,cam,real,site:project(real),rider:project(at(r,.647,1))}
}
function trace(district,cam,real){
  const targets=[district.terrain.land]
  const surrounds=district.trees.wells?.mesh
  if(surrounds?.visible)targets.push(surrounds)
  for(const {mesh} of Object.values(district.city.blocks.buckets))if(mesh.visible)targets.push(mesh)
  for(const {mesh} of Object.values(district.furniture.batch.buckets))if(mesh.visible)targets.push(mesh)
  const root=district.root
  root.updateMatrixWorld()
  const delta=new T.Vector3(...real).sub(cam.position)
  const ray=new T.Raycaster(cam.position,delta.clone().normalize(),.1,delta.length()*.991)
  const hits=ray.intersectObjects(targets,false)
  return hits.length?[hits[0].object.name,+hits[0].distance.toFixed(2)]:null
}

export function sightlines({verbose=false}={}){
  let count=0
  const failures=[]
  for(const group of ['city','river','seoulwest','bugak','namsan']){
    const ctx=mapped(group)
    const {route,doc,data,seoul,pack}=ctx
    const district=new District(new T.Group(),route,doc,data,seoul,pack)
    for(const site of seoul.landmarks)for(const aspect of [.46,1.67]){
      const view=visibility(ctx,site,aspect)
      const {s,cam,real}=view
      district.update(s,site,true,0,cam)
      const obstruction=trace(district,cam,real)
      const valid=[...view.site,...view.rider].every(n=>Math.abs(n)<.88)
      const row=[site.name,aspect,view.rider,view.site,obstruction]
      if(!valid||obstruction)failures.push(row)
      else if(verbose)console.log(...row)
      count++
    }
    district.dispose()
  }
  return {count,failures}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const check=sightlines({verbose:process.argv.includes('--verbose')})
  console.log(JSON.stringify(check))
  assert.equal(check.failures.length,0)
}
