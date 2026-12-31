// SPDX-License-Identifier: MIT
// CPU-only replay of the game's exact placement path. Does not run a trainer,
// build the world, make network requests, or require WebGL.
import {readFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {Roadside} from '../../../src/korea/places/roadside.js'
import {region} from '../../../src/korea/people/population.js'
import {createIndex,KoreaRoute,seoulFile} from '../../../src/korea/course.js'
import {selectFive,layout,clearance,footprint,ridingPosition,pavementHeight} from '../../../src/korea/people/layout.js'
import {castRoles} from '../../../src/korea/people/identity.js'
import {scenes,sceneStart} from '../../../src/korea/scenes.js'

const db=new URL('../../../public/korea/db/',import.meta.url)
const read=async key=>JSON.parse(await readFile(new URL(key+'.json',db),'utf8'))
const index=createIndex(await read('index'))
const quick=process.argv.includes('--quick')
const routes=Array.from(index.stages.values()).slice(0,quick?2:index.stages.size)
async function replay(meta){
  const special=seoulFile(meta.group,meta.id)
  const route=new KoreaRoute(await read('stages/'+meta.id),await read('groups/'+meta.group),
    special?await read('seoul/'+special):null)
  const roadside=new Roadside({route,region:meta.group,climb:region(route).pass,spans:route.spans,
    pack:await read('terrain/'+meta.id)})
  route.walkAt=roadside.walkAt
  return {route,roadside}
}
const stats={stages:0,scenes:0,frames:0,placements:0,pairs:0,minimumMetres:Infinity,
  peak:0,continuous:0,bridge:0,tunnel:0,ambientTunnelCitizens:0,roles:Object.fromEntries(castRoles.map(r=>[r,0])),levels:[0,0,0,0]}
const seen=new Set()
function check(route,state,level,clock,pilot,cast,options={}){
  const actors=layout(route,state,0,level,clock,pilot,cast,options)
  const r=state.r
  const occupied=[footprint({...ridingPosition(r,state.lane),r,type:pilot.role})]
  for(const obstacle of options.obstacles??[]){
    occupied.push({...obstacle,w:obstacle.radius,dx:0,dz:0})
  }
  stats.frames++;stats.placements+=actors.length
  stats.levels[level]+=actors.length
  stats.peak=Math.max(stats.peak,actors.length)
  for(const o of actors){
    assert.notEqual(o.actor,pilot.id)
    assert(o.p>=0&&o.p<=route.length)
    assert(Number.isFinite(o.x+o.y+o.z+o.travel+o.angle))
    const foot=o.type==='walk'||o.type==='fan'
    const edge=Math.abs(o.lane)
    assert(foot?edge>=3.48+o.hull.w&&edge<=7.03-o.hull.w:edge<3.48-o.hull.w)
    assert(Math.abs((o.y-o.r.y-o.lane*o.r.bank)-(foot?pavementHeight(o.r,o.lane):0))<1e-6)
    for(const q of occupied){
      const gap=clearance(o.hull,q)
      assert(gap>=.025-1e-7,'Contact on '+route.info.group+' near '+Math.round(o.p)+' m')
      stats.pairs++
      if(gap<stats.minimumMetres)stats.minimumMetres=gap
    }
    if(!o.chosen)for(const [kind,a,b] of route.spans){
      if(o.p<a||o.p>b)continue
      if(kind==='tunnel'){
        stats.tunnel++
        if(o.type!=='road')stats.ambientTunnelCitizens++
      }else if(kind==='bridge')stats.bridge++
      break
    }
    stats.roles[o.type]++
    seen.add(o.type+o.actor)
    occupied.push(o.hull)
  }
  return actors
}
for(const meta of routes){
  const {route,roadside}=await replay(meta)
  // Cover even the small bridge and portal zones. The first half of the
  // samples is a single uninterrupted ride (32 m per observation), with
  // a separate stress case at the midpoint of every pair of observations.
  const frames=quick?8:2*Math.ceil(route.length/32)+1
  for(let i=0;i<frames;i++){
    const key=stats.frames
    const s=route.length*i/(frames-1)
    const r=route.sample(s,true,true)
    const state={s,r,lane:.55+1.341*Math.sin(key*.197)}
    if(i%2===0){
      const stable={id:stats.stages%24,role:['road','low','city'][stats.stages%3]}
      check(route,state,2,s/6.87,stable,null,{seed:7+stats.stages,roadside})
      stats.continuous++
      continue
    }
    const pilot={id:key%24,role:['road','low','city'][Math.floor(key/7)%3]}
    const level=1+key%3
    const clock=s/(4.5+key%9)
    const cast=key%4===1?{ids:selectFive(key,pilot.id),entrance:s,clock}:null
    const guest=key%4===2?{id:(pilot.id+7)%24,role:key%8===2?'walk':'fan',anchor:s+8,clock}:null
    const obstacles=[]
    if(cast&&s<route.length-12){
      const point=ridingPosition(route.sample(s+11.7),-5.81,true)
      obstacles.push({...point,radius:.48})
    }
    check(route,state,level,clock,pilot,cast,{seed:key,guest,obstacles,roadside})
  }
  for(const {number} of scenes.filter(scene=>scene.id===meta.id)){
    const {start:s,config:{pilot,cast,seed,density}}=sceneStart(number,index)
    const actors=check(route,{s,r:route.sample(s),lane:.647},density,0,pilot,cast,{seed,roadside})
    assert.deepEqual(actors.filter(o=>o.front).map(o=>o.actor),cast.ids,'Missing cast in scene '+number)
    stats.scenes++
  }
  stats.stages++
}
if(!quick){
  assert.equal(stats.stages,87)
  assert.equal(stats.scenes,11)
  assert.equal(seen.size,120)
  assert.equal(stats.ambientTunnelCitizens,0)
  assert(stats.placements>=627902)
}
console.log(JSON.stringify({...stats,combinations:seen.size,minimumMetres:+stats.minimumMetres.toFixed(7)}))
