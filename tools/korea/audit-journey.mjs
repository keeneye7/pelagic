// SPDX-License-Identifier: MIT
// Run sequentially. This intentionally walks the shipped simulation at
// 120 Hz including pedal events, recording, steering and the weather fields.
import {readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {StageStore,loadIndex,courses} from '../../src/korea/course.js'
import {KoreaRide} from '../../src/korea/journey.js'
import {capture,restore} from '../../src/korea/bookmark.js'

const db=new URL('../../public/korea/db/',import.meta.url)
const read=async id=>JSON.parse(await readFile(new URL(id+'.json',db),'utf8'))
const lib=new StageStore(await loadIndex(read),read)
const groupFilter=process.argv[2],output=process.argv[3]
const entries=groupFilter?groupFilter.split(','):courses
const power=[90,120,180],results=[]
const sha=x=>createHash('sha256').update(x).digest('hex')
const hash=async files=>sha(Buffer.concat(await Promise.all(files.map(f=>readFile(new URL('../../'+f,import.meta.url))))))
const core=await hash(['src/ride.js','src/atlas/route.js','src/wheelPath.js','src/descent.js','src/korea/course.js','src/korea/journey.js','src/korea/bookmark.js'])
const round=x=>Math.round(x*1e4)/1e4
const cover=new Map()
let bookmarks=0,longestLog=0
function checkBookmark(ride,watts){
  const settings={theme:'dusk',quality:2,sound:false,guidance:true}
  const {ride:restored,demo,settings:copy}=restore(ride.route,capture(ride,watts,settings))
  assert.equal(demo,watts)
  assert.deepEqual(copy,{...settings,reference:ride.reference,assist:ride.assist})
  assert.deepEqual(restored.korea,ride.korea)
  for(const k of ['time','ticks','s','distance','joules','watts','rpm','wheel','crank','startedAt',
    'maxPower','topSpeed','lane','lean','finished','waiting','mode','skyMode','reference','assist'])
    assert.equal(restored[k],ride[k],k)
  assert.equal(restored.speed,0)
  assert.equal(restored.launched,false)
  assert.equal(ride.samples.length,restored.samples.length)
  assert.deepEqual(ride.samples.at(-1),restored.samples.at(-1))
  assert.deepEqual(ride.samples[0],restored.samples[0])
  longestLog=Math.max(longestLog,ride.samples.length)
  bookmarks++
}
for(const group of entries){
  const course=lib.index.groups.get(group)
  assert(course,'No such course '+group)
  const records=power.map(watts=>({input:{watts,cadence:null},ride:null,elapsed:0,distance:0}))
  for(const [i,meta] of course.stages.entries()){
    const {route,doc}=await lib.load(meta.id)
    cover.set(meta.id,sha(JSON.stringify(doc)))
    let grade=0,bend=0,minStretch=Infinity
    for(let j=0;j<=route.length;j++){
      const r=route.sample(j)
      assert(Number.isFinite(r.x+r.y+r.z+r.pitch+r.limit+r.metric+r.bank+r.curvature+r.dy))
      assert(r.metric>0&&Math.abs(r.dy)<=.13001&&Math.abs(r.curvature)*r.width<1)
      minStretch=Math.min(minStretch,r.metric)
      grade=Math.max(grade,Math.abs(r.dy)*100)
      bend=Math.max(bend,Math.abs(r.curvature))
    }
    const next=route.next?(await lib.load(route.next)).route:null
    for(const state of records){
      const {input}=state
      const ride=state.ride??=new KoreaRide(route,{config:{pilot:{id:23,role:'low'},
        cast:{ids:[2,5,9,11,16],only:false},view:1,seed:363},reference:167})
      assert.equal(ride.route,route)
      if(next)ride.queue(next)
      const {time,distance,ticks,samples,korea,crank,wheel}=ride
      const end=ride.ticks+Math.ceil(route.length*265)
      let top=0
      while(!ride.finished&&ride.route===route&&ride.ticks<end){
        const prev=ride.s
        ride.tick(input,1/120)
        if(!Number.isFinite(ride.s+ride.distance+ride.speed+ride.watts+ride.rpm+ride.lean+ride.joules)||
          ride.waiting||ride.route===route&&ride.s+1e-8<prev||Math.abs(ride.lane)>ride.r.width-.635)
          throw Error('Invalid step on '+meta.id+' at '+prev)
        top=Math.max(top,ride.speed)
      }
      assert(ride.ticks<end&&ride.time>time&&ride.distance>distance)
      assert.equal(ride.time,ride.ticks/120)
      assert(Math.abs(ride.joules-ride.ticks*input.watts/120)<.04)
      assert.equal(ride.samples,samples)
      assert.equal(ride.samples.length,Math.floor(ride.ticks/120))
      assert.equal(ride.korea,korea)
      assert(ride.crank>crank&&ride.wheel>wheel&&ride.reference===167&&ride.korea.pilot.id===23)
      assert.equal(ride.finished,!next)
      assert.equal(ride.mode,next?.mode??route.mode)
      assert(Math.abs(ride.watts-input.watts)<1e-5)
      assert(ride.s>=0&&(next?ride.s<1:ride.s===route.length))
      assert.equal(ride.events.filter(e=>e[0]==='world').length,i+Number(!!next))
      checkBookmark(ride,input.watts)
      results.push({id:meta.id,watts:input.watts,ticks:ride.ticks-ticks,metres:round(ride.distance-distance),
        seconds:round(ride.time-time),workKJ:round((ride.time-time)*input.watts/1000),
        peakKmh:round(top*3.6),maxGradePct:round(grade),maxTurnRadM:round(bend),minMetric:round(minStretch),
        next:route.next,carried:!!next})
    }
    console.log(meta.id,results.length,'rides',records.map(x=>x.ride.ticks).join(' / '))
  }
}
const summary={node:process.version,hz:120,coreSHA256:core,dataSHA256:sha(JSON.stringify([...cover])),
  stages:cover.size,rides:results.length,bookmarks,longestLog,transitions:results.filter(x=>x.carried).length,
  ticks:results.reduce((v,x)=>v+x.ticks,0),results}
if(!groupFilter)assert.equal(results.length,261)
const json=JSON.stringify(summary,null,2)+'\n'
if(output)await writeFile(output,json)
console.log(JSON.stringify({...summary,results:undefined}))
