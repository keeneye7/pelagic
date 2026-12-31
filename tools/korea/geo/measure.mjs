// SPDX-License-Identifier: MIT
// Report the difference between source length, conditioned horizontal path,
// the sampled axis and the physical odometer. The latter comes from an
// independent 120 Hz journey audit and is not used to scale the course.
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {AtlasRoute} from '../../../src/atlas/route.js'

const read = path => JSON.parse(readFileSync(new URL('../../../' + path, import.meta.url),'utf8'))
const db = path => read('public/korea/db/' + path + '.json')
const fmt = n => +n.toFixed(3)

export function measure(){
  return db('index').groups.map(group => {
    let horizontal=0, surface=0, stations=0, previous=null
    const joins=[]
    for(const stage of group.stages){
      const doc=db('stages/'+stage.id)
      const route=new AtlasRoute(doc, [0])
      const first=route.sample(0,true,true)
      const last=route.sample(route.length,true,true)
      if(previous){
        assert.equal(previous.point,doc.info.first)
        assert(Math.abs(previous.height-first.y)<.001)
        const delta=first.yaw-previous.yaw
        joins.push({stage:stage.id,point:doc.info.first,altitude:fmt(first.y),
          headingDelta:fmt(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))*180/Math.PI),
          gradeDelta:fmt(first.grade-previous.grade)})
      }
      previous={point:doc.info.last,height:last.y,yaw:last.yaw,grade:last.grade}
      stations+=route.length
      const p=route.data
      for(let i=3;i<p.length;i+=3){
        const dx=p[i]-p[i-3],dn=p[i+1]-p[i-2],dy=p[i+2]-p[i-1]
        horizontal+=Math.hypot(dx,dn)
        surface+=Math.hypot(dx,dn,dy)
      }
    }
    return {id:group.id,sourceMetres:group.length,conditionedMetres:group.gameLength,
      stationCount:stations,horizontalMetres:fmt(horizontal),surfaceMetres:fmt(surface),joins}
  })
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  process.stdout.write(JSON.stringify(measure(),null,2)+'\n')
}
