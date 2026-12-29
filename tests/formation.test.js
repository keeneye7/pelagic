import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {teamKits,teamKey,plan,readPlan,savePlan,partners,peloton,club,replaceMember,Formation,roles,starters} from '../src/formation.js'
import {hudTeam,teamSheet,groupSummary} from '../src/groupMenu.js'
import {PackMesh} from '../src/packMesh.js'
import {Ride} from '../src/ride.js'
import {starterByName} from '../src/wardrobe.js'
import {profile} from '../src/fit.js'

test('A new pair complements San or Yuna without overwriting a saved rider or their bike',()=>{
  const own=profile({model:'female',face:'two',height:197,hair:'crop',paint:'orchid',jersey:'ember'})
  assert.equal(plan().who,'san')
  assert.equal(plan({},own).kind,'pacer')
  assert.equal(plan({},starterByName('yuna').fit).kind,'pair')
  assert.equal(plan({kind:'group'},own,false).kind,'solo')
  for(const kit of teamKits)for(const who of ['san','yuna','self']){
    const team=plan({kit,who})
    const {hero,partner,other}=partners(team,Object.freeze(own))
    assert.equal(hero.jersey,kit)
    assert.equal(partner.jersey,kit)
    assert.equal(partner.face,who==='san'?'five':'six')
    assert.equal(hero.face,who==='self'?'two':who==='san'?'six':'five')
    assert.equal(other,who==='san'?'yuna':'san')
    if(who==='self')assert.equal(hero.height,197)
    assert.notEqual(hero.model,partner.model)
    assert.equal(own.jersey,'ember')
  }
  for(const id of starters)assert.ok(starterByName(id))
})

test('Only bounded local options persist. Corrupt, private or unavailable storage falls back to a valid choice',()=>{
  const data=new Map(),store={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)}
  assert.equal(savePlan({kind:'group',who:'yuna',kit:'coral',size:8,secret:'never',room:'secret'},store),true)
  assert.deepEqual(readPlan(null,true,store),plan({kind:'group',who:'yuna',kit:'coral',size:8}))
  assert.doesNotMatch(data.get(teamKey),/secret|room/)
  store.setItem(teamKey,'{"kind":"online","who":"unknown","size":999,"kit":"x","seed":0.1}')
  assert.deepEqual(readPlan(null,true,store),plan())
  store.setItem(teamKey,'{')
  assert.deepEqual(readPlan(null,true,store),plan())
  assert.equal(savePlan({},{}),false)
})

test('The seeded squad has reproducible names, four strategies, contrasting paint and a mixed field',()=>{
  assert.deepEqual(peloton(913,8),peloton(913,8))
  assert.notDeepEqual(peloton(913),peloton(914))
  for(let seed=1;seed<50;seed++){
    const crew=peloton(seed,6)
    assert.equal(new Set(crew.map(r=>r.fit.model)).size,2)
    assert.deepEqual(new Set(crew.map(r=>r.role)),new Set(roles))
    for(const get of [x=>x.name[0],x=>x.name[1],x=>x.ink,x=>x.fit.skin,x=>x.phase])
      assert.equal(new Set(crew.map(get)).size,6)
    assert.equal(new Set(peloton(seed,50).map(r=>r.name[0])).size,24)
  }
})

function group(size=8,mode='coast',start=200){
  const ride=new Ride({mode,start})
  ride.formation=new Formation({kind:'group',size,pace:'social'})
  ride.formation.reset(ride)
  return ride
}
test('Virtual drafting, steering and surges preserve local work, cadence and passage through the course',()=>{
  const r=group(),f=r.formation,solo=new Ride({mode:'coast',start:200})
  solo.companion=false
  let joules=0,side=0,lead=0,still=0
  for(let n=0;n<120*43;n++){
    const watts=n<120?0:n<1800?161:248
    const input={watts,source:'power',cadence:watts?86:0,steer:n%800<30?1:0}
    r.tick(input,1/120);solo.tick(input,1/120)
    joules+=watts/120
    if(!watts&&r.speed===0)still++
    if(r.guide.s-r.s<1.45)side++
    if(r.guide.s-r.s>3)lead++
    assert.ok(Math.hypot((r.guide.s-r.s)/2.24,(r.guide.lane-r.lane)/.92)>=1)
    for(const key of ['watts','rpm','joules','crank','ticks','wattSum','rpmSum'])assert.equal(r[key],solo[key])
    for(const [index,m] of f.members.entries()){
      const prior=index?f.members[index-1]:r.guide
      assert.ok(m.s-prior.s>=2.5)
    }
  }
  assert.ok(side>0&&lead>0&&still===120)
  assert.ok(Math.abs(r.joules-joules)<1e-7)
  assert.ok(f.together>30&&f.drafting>0)
  assert.match(groupSummary(r,true),/동반 주행/)
  assert.doesNotMatch(r.csv(),/Yuna|San Kim|Ara|Haru/)
  const counts=f.together
  r.seek(22031)
  assert.equal(f.front,r.guide)
  assert.equal(f.together,counts)
  assert.ok(f.members[0].s>=22038)
  delete r.formation
  const state=()=>[r.s,r.lane,r.boost,r.flying,r.time,r.joules,r.crank,r.distance,r.launched,r.fromHere]
  const before=state()
  r.resetGuide()
  assert.deepEqual(state(),before)
  assert.equal(hudTeam(r,false),'')
})
test('Two and six virtual riders share the same WebGL batches on road, sea and sky',()=>{
  const scene=new THREE.Scene(),pack=new PackMesh(scene)
  for(const mode of ['coast','surf','sky','trail'])for(const size of [4,8]){
    const ride=group(size,mode,742)
    ride.tick({watts:180,steer:0},1/120)
    pack.update({clock:3},ride,ride.formation.members)
    assert.equal(pack.visible.length,size-2)
    assert.equal(pack.parts.body.count,size-2)
    assert.equal(pack.parts.leg.count,2*(size-2))
    for(const mesh of pack.root.children){
      assert.ok(mesh.count<=mesh.instanceMatrix.count)
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      assert.ok(mesh.instanceColor.array.every(Number.isFinite))
    }
    assert.ok(pack.root.children.length<20)
    assert.equal(scene.children.length,1)
  }
})
test('The team sheet exposes both rider choices, matching kit, pace, group and solo in both languages',()=>{
  for(const ko of [true,false]){
    const team=plan({kind:'group'})
    const sheet=teamSheet(team,profile(),ko)
    for(const id of ['kind-pair','kind-group','kind-solo','who-san','who-yuna','who-self',
      'kit-eclipse','kit-coral','kit-tide','size-8','pace-surge','shuffle','start','apply'])
      assert.ok(sheet.includes('data-action="team-'+id+'"'),id)
    assert.ok(sheet.includes(ko?'김산 & 유나':'San Kim & Yuna'))
    assert.match(hudTeam(group(),ko),/team-radar/)
  }
})

test('Each club rider keeps one face, cadence and role across seeds and human choices',()=>{
  const list=club()
  assert.equal(list.length,24)
  for(const role of roles){
    const field=list.filter(m=>m.role===role)
    assert.equal(field.length,6)
    assert.equal(field.filter(m=>m.fit.model==='female').length,3)
  }
  for(const {id,rider,name,fit,role,tempo} of list){
    const seed=id*197
    const team=replaceMember(plan({kind:'group',size:8,seed}),0,id)
    const f=new Formation(team)
    assert.deepEqual(f.members[0].fit,fit)
    assert.equal(f.members[0].role,role)
    assert.equal(f.members[0].tempo,tempo)
    assert.equal(f.members[0].rider,rider)
    assert.equal(f.members[0].name[1],name[1])
    assert.equal(new Set(team.picks).size,6)
    const other=f.members[5].id
    const swapped=replaceMember(team,5,id)
    assert.equal(swapped.picks[0],other)
    assert.equal(swapped.picks[5],id)
    assert.deepEqual(plan(swapped),swapped)
    for(const ko of [false,true]){
      const html=teamSheet({...swapped,editSlot:5},profile(),ko)
      assert.ok(html.includes('club-'+id+'.webp'))
      assert.equal(html.match(/data-action="team-pick-/g).length,24)
      assert.ok(html.includes(name[+ko]))
    }
  }
})
test('Malformed club selections are never stored. A shorter lineup has no duplicates after expanding again',()=>{
  for(const picks of [[0,0],[-1],['invalid'],[24],1,[0,1,2,3,4,5,6],{},[{key:'value'}]])assert.deepEqual(plan({picks}).picks,[])
  let team=plan({kind:'group',size:8,picks:[10,11,2,1,0,20]})
  team=replaceMember({...team,size:4},0,20)
  assert.deepEqual(team.picks,[20,11])
  const members=new Formation({...team,size:8}).members
  assert.equal(new Set(members.map(m=>m.id)).size,6)
  assert.equal(members[0].id,20)
  assert.equal(members[1].id,11)
  assert.deepEqual(replaceMember(team,99,1),team)
})
