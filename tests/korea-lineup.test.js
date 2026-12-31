// SPDX-License-Identifier: MIT
import test from 'node:test'
import {strict as a} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {usesRoadBike} from '../src/fit.js'
import {Staging} from '../src/staging.js'
import {persona,raceProfile} from '../src/korea/people/identity.js'
import {layout,placeCast} from '../src/korea/people/layout.js'
import {expedition,lineup,KoreaRide} from '../src/korea/journey.js'
import {capture,restore} from '../src/korea/bookmark.js'
import {loadIndex,stageId,StageStore} from '../src/korea/course.js'
import {registerHooks} from 'node:module'
import {sceneStart} from '../src/korea/scenes.js'
// The string-based controls import the studio's stylesheet. Leave CSS
// evaluation to the browser audits, and use real modules for the logic.
const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.css'))return {format:'module',shortCircuit:true,source:''}
  return next(url,context)
}})
const {characterList}=await import('../src/korea/castEditor.js')
const {Hub}=await import('../src/korea/hub.js')
hooks.deregister()
const read=async id=>JSON.parse(await readFile(new URL('../public/korea/db/'+id+'.json',import.meta.url),'utf8'))
const index=await loadIndex(read),store=new StageStore(index,read)

test('Yuna uses the same visor and frame in the studio and a Korean start without rewriting the touring profile',()=>{
  const saved={pavement:'mtbPaved',bike:'arch',outfit:'contour',visor:'autoLens'}
  const a0=persona('road',-1,saved)
  a.equal(a0.gear.helmet,'kitHelmet')
  const road=raceProfile(a0,saved)
  a.equal(road.bike,'arch')
  a.equal(usesRoadBike({paved:true},road),true)
  a.equal(road.outfit,'contour')
  a.equal(a0.fit.pavement,'mtbPaved')
  for(const key of ['vent','none','urban']){
    const settings={...saved,helmet:key}
    a.equal(raceProfile(persona('road',-1,settings),settings),null)
  }
  a.equal(persona('road',-1,{...saved,outfit:'raceKit'}).gear.helmet,'vent')
  for(const role of ['city','low','walk','fan'])a.equal(raceProfile(persona(role,-1)),null)
  for(let id=0;id<24;id++){
    const rider=persona('road',id)
    if(rider.motion.posture==='race')a.equal(raceProfile(rider),null)
  }
})
test('The character panel excludes the prospective pilot and displays the same five that will depart',()=>{
  const plan=sceneStart('01',index).config
  const untouched=structuredClone(plan)
  const preview=lineup(plan,21,'road')
  a.deepEqual(plan,untouched)
  a.deepEqual(preview.cast.ids,[23,22,11,1,4])
  const html=characterList({ko:true,plan,actorId:21,role:'road',fold:4})
  for(const id of preview.cast.ids)a.ok(html.includes('value="'+id+'" selected'))
  a.doesNotMatch(html,/option value="21"/)
  const guest=characterList({ko:true,plan,actorId:21,role:'walk',fold:4})
  a.doesNotMatch(guest,/data-kr="shuffle"|data-pick="swap/)
  const slot={plan,actorId:21,role:'road'}
  Hub.prototype.applySelection.call(slot)
  a.deepEqual(slot.plan,preview)
  const placed=lineup(preview,21,'fan')
  a.equal(placed.cast,null)
  a.deepEqual(placed.guest,{id:21,role:'fan'})
  a.equal(placed.pilot.id,-1)
})
test('Role controls hide inactive frame, walking and cheer options and keep groups visible at scene entry',()=>{
  const hub={index,plan:expedition({density:0}),selectPilot:Hub.prototype.selectPilot}
  Hub.prototype.scene.call(hub,'01')
  a.ok(hub.plan.density>0)
  a.equal(hub.plan.cast.ids.length,5)
  const render=(role,fold)=>characterList({ko:false,actorId:4,role,fold,plan:hub.plan})
  a.match(render('road',2),/edit\/bike/)
  a.match(render('road',3),/value="dance"/)
  for(const key of ['city','low','walk','fan']){
    a.doesNotMatch(render(key,2),/edit\/bike/)
    a.doesNotMatch(render(key,3),/value="dance"/)
  }
  a.match(render('fan',3),/edit\/cheer/)
  a.match(render('walk',3),/edit\/walkStyle/)
})
test('Hand-picked groups and guests stay inside the route at the finish and restore deterministically',()=>{
  const route={length:122,sample:s=>({x:0,y:2,z:-s,dx:0,dn:1,bank:0,pitch:0,grade:0,curvature:0})}
  for(const remaining of [20,12,8,5,1,.01]){
    const s=route.length-remaining,state={s,lane:.65}
    const cast=placeCast({ids:[0,1,2,3,4],only:true},s,0)
    const group=layout(route,state,s,1,0,null,cast)
    a.equal(group.length,5)
    a.ok(group.every(o=>o.p>.3&&o.p<route.length-.3))
    a.deepEqual(layout(route,state,s,1,0,null,structuredClone(cast)),group)
    for(const role of ['walk','fan']){
      const list=layout(route,state,s,1,0,null,null,{guest:{role,id:8,anchor:s+8,clock:0}})
      a.ok(list.some(r=>r.actor===8&&r.type===role&&r.chosen))
    }
  }
})
test('A bookmark keeps the WebGPU detail preference but never chooses an adapter or an active trainer',async()=>{
  const {route}=await store.load(stageId('city'))
  const ride=new KoreaRide(route)
  for(const detail of [0,1,2,3,1.5,undefined,'enhanced']){
    const packet=capture(ride,156,{detail,renderer:'webgpu',hardware:true})
    const {settings}=restore(route,JSON.parse(JSON.stringify(packet)))
    a.equal(settings.detail,[0,1,2].includes(detail)?detail:undefined)
    a.equal(settings.renderer,undefined)
    a.equal(settings.hardware,undefined)
  }
})
test('Queued maps follow a renderer hand-off without reloading completed terrain or writing to the lost context',()=>{
  const jobs=[]
  const ren=id=>({properties:{get:()=>({})},initTexture:t=>jobs.push([id,t.name])})
  const source=ren(0),target=ren(1)
  const stage=new Staging()
  stage.prepare('pass',source,['a','b'].map(name=>({isTexture:true,name,version:2})),[9],i=>jobs.push(['row',i]))
  stage.step(.2)
  stage.handoff(source,target)
  stage.step(.2)
  stage.step(.2)
  a.deepEqual(jobs,[[0,'a'],[1,'b'],['row',9]])
  stage.clear()
  a.equal(stage.renderer,null)
})
