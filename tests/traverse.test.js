// SPDX-License-Identifier: MIT
import test from 'node:test'
import {strict as a} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {Group} from 'three'
import {KoreaRide} from '../src/korea/journey.js'
import {capture,restore} from '../src/korea/bookmark.js'
import {loadIndex,StageStore,stageId} from '../src/korea/course.js'
import {passages,sections,stopAt} from '../src/korea/traverse.js'
import {District} from '../src/korea/places/index.js'
import {RoadIndex} from '../src/korea/places/station.js'
import {booths} from '../src/korea/places/traverse.js'
import {rainMode} from '../src/weather.js'

const read=async id=>JSON.parse(await readFile(new URL('../public/korea/db/'+id+'.json',import.meta.url)))
const index=await loadIndex(read)
const group=index.groups.get('cross')
const store=new StageStore(index,read)
const leg=n=>store.load(stageId('cross',n))

test('The cross-country shelf indexes the unmodified route from Incheon to Busan',()=>{
  a.equal(group.length,590784.71)
  a.equal(group.gameLength,589235.8)
  a.equal(group.stages.length,27)
  a.equal(sections[0][0],1)
  a.ok(sections.every(([n],i)=>!i||n>sections[i-1][0]))
  a.equal(passages.length,14)
  let previous=-1
  for(const [i,p] of passages.entries()){
    const spec=stopAt(index,i)
    const stage=index.stages.get(spec.id)
    a.ok(p.ko&&p.en)
    a.equal(stage.group,'cross')
    a.equal(stage.n,p.n)
    a.ok(spec.start>=0&&spec.start<stage.routeLength)
    a.deepEqual(Object.keys(spec).sort(),['id','point','start'])
    a.ok(stage.start+spec.start>previous)
    previous=stage.start+spec.start
  }
  a.equal(stopAt(index,-1),null)
  a.equal(stopAt(index,passages.length),null)
  a.equal(group.stages.at(-1).routeLength-stopAt(index,12).start,1000)
})

test('Authored kiosks follow each split once, on dry land outside wheel and walker corridors',async()=>{
  const found=[]
  for(const info of group.stages){
    const {doc,route}=await leg(info.n)
    const idx=new RoadIndex(route,route.spans)
    const ctx={doc,route,index:idx,crossings:[],region:'cross'}
    const list=booths(ctx)
    a.deepEqual(list,booths(ctx))
    for(const p of list){
      found.push(p.n)
      a.equal(p.name,p.n?group.stages[p.n-1].title.split(' → ')[1]:'아라서해갑문')
      a.ok(Math.abs(p.lane)-p.radius>4.91)
      a.ok(!idx.on('tunnel',p.s)&&!idx.on('bridge',p.s))
      a.ok(!idx.nearOther(p.x,p.z,p.s,8.33))
      a.ok(idx.nearest(p.x,p.z,8.4).distance>5.68)
    }
  }
  a.deepEqual(found,Array.from({length:28},(_,i)=>i))
  a.deepEqual(booths({region:'river'}),[])
})

test('All 26 stage joins preserve the rainy aerial ride, sensor effort and the user’s saved pose',async()=>{
  const sensor={source:'mock',watts:177,cadence:86}
  for(let n=1;n<27;n++){
    const {route}=await leg(n),{route:next}=await leg(n+1)
    const view=5+n%2
    const ride=new KoreaRide(route,{start:route.length-.54,config:{view,seed:24,density:2,pilot:{id:6,role:'city'}}})
    ride.speed=8.2;ride.skyMode=rainMode
    ride.queue(next)
    ride.step(.15,sensor)
    a.equal(ride.mode,next.mode)
    a.ok(ride.s>0&&ride.time>0&&ride.distance>.54&&ride.joules>0)
    const copy=restore(next,capture(ride,177,{sound:false})).ride
    for(const r of [ride,copy]){
      a.equal(r.skyMode,4);a.equal(r.korea.view,view)
      a.equal(r.korea.pilot.role,'city');a.equal(r.korea.pilot.id,6)
      a.equal(r.korea.density,2);a.equal(r.korea.seed,24)
      a.equal(r.joules,ride.joules);a.equal(r.ticks,ride.ticks)
      a.equal(r.s,ride.s)
    }
    a.equal(copy.speed,0);a.equal(copy.launched,false)
  }
})

test('All fourteen filmed approaches assemble, cull and release with no non-finite geometry',async()=>{
  for(let i=0;i<passages.length;i++){
    const {start}=stopAt(index,i)
    const {route,doc,group,special,terrain}=await leg(passages[i].n)
    const root=new Group()
    const d=new District(root,route,doc,group,special,terrain,route.spans)
    try{
      d.update(start,null,true,2)
      a.ok(d.furniture.batch.count>0)
      root.updateMatrixWorld()
      root.traverse(o=>{
        a.ok(o.matrixWorld.elements.every(Number.isFinite))
        if(o.isInstancedMesh){
          const data=o.instanceMatrix.array
          for(let j=0;j<o.count*16;j++)if(!Number.isFinite(data[j]))a.fail(route.mode+' '+o.name+' '+j)
        }
      })
      d.update(Math.min(start+58,route.length),null,false,3)
    }finally{d.dispose()}
    a.equal(root.children.length,0)
    a.equal(route.walkAt,undefined)
  }
})
