#!/usr/bin/env node
// Run against an isolated local development origin. The audit refuses to
// use a port with an existing rider or a connected Bluetooth trainer.
import {run,scene,sample} from './local-lab.mjs'
import {riderKey} from '../src/fit.js'
import assert from 'node:assert/strict'

async function visit(lab,step,key,pass){
  if(!lab||lab.trainer.connected||lab.trainer.device)throw Error('Expected an unpaired demo')
  const {g}=lab
  lab.fixed=true
  const $=q=>document.querySelector(q)
  function check(ok,text){if(!ok)throw Error(step+' '+text)}
  const click=q=>{
    const b=$(q)
    check(b&&!b.disabled&&!b.closest('[hidden]'),q)
    b.click()
  }
  const go=k=>click('[data-action="'+k+'"]')
  const edit=k=>click('.studio [data-ctrl="'+k+'"]')
  const use=k=>click('.studio [data-choice="'+k+'"]')
  const studio=()=>lab.room
  const read=()=>JSON.parse(localStorage.getItem(key))
  const tick=()=>{
    studio().dirty=true;studio().frame(1/60)
    check(!lab.shaderError&&!window.pelagicError&&g.ren.getContext().getError()===0,'WebGL error '+lab.shaderError)
  }
  function terrain(name){
    const el=$('.terrain-select select')
    el.value=name;el.dispatchEvent(new Event('change',{bubbles:true}))
    tick()
  }
  function size(n){
    const range=$('#studio-height')
    range.value=n
    range.dispatchEvent(new Event('input',{bubbles:true}))
    check(g.hero.profile.height===n&&$('output').textContent===n+' cm','height')
  }
  const mem=()=>({...g.ren.info.memory,programs:g.ren.info.programs.length})
  const {surfaces}=await import('/src/riderData.js')
  let maxSeamMM=0
  const collar=()=>{
    const hero=g.hero,face=hero.facial.face,body=hero.suit.mesh
    const seam=surfaces[hero.profile.model+'.seam']
    const point=(mesh,i)=>mesh.getVertexPosition(i,hero.root.position.clone()).applyMatrix4(mesh.matrixWorld)
    check(seam.length===242,'missing collar pairs')
    for(let n=0;n<seam.length;n+=2){
      const a=point(face,seam[n]),b=point(body,seam[n+1])
      maxSeamMM=Math.max(maxSeamMM,1000*a.distanceTo(b))
    }
    check(maxSeamMM<.001,'neck gap '+maxSeamMM+' mm')
  }
  const pose=()=>{
    const h=g.hero
    check(h.head.position.toArray().every(Number.isFinite),'invalid head')
    h.kit.traverseVisible(o=>{
      if(!o.geometry)return
      check(o.geometry.attributes.position.array.every(Number.isFinite),o.name+' positions')
      check(o.scale.toArray().every(Number.isFinite),'invalid scale')
      check(o.position.toArray().every(Number.isFinite),'invalid placement')
      if(o.isSkinnedMesh){
        const expected=studio().standing||studio().portrait
        if(o===h.suit.mesh)check((o.geometry.drawRange.count===o.geometry.index.count)===expected,'hand range')
        else check(o.name==='Wrap'&&expected&&!studio().exercise,'unexpected outer layer')
        check(o.skeleton.boneMatrices.every(Number.isFinite),'invalid bone')
      }
      if(o.morphTargetInfluences)check(o.morphTargetInfluences.every(Number.isFinite),'invalid morph')
    })
  }
  const ui=()=>{
    const bad=[...document.querySelectorAll('.studio button')].filter(b=>b.clientWidth&&b.scrollWidth>b.clientWidth+2)
    check(!bad.length,'clipped text '+bad.map(b=>b.innerText).join('/'))
    const bounds=$('.studio-console').getBoundingClientRect()
    check(bounds.right<=innerWidth+1&&bounds.bottom<=innerHeight+1,'console escaped viewport')
    check(!$('.studio').innerText.includes('undefined'),'missing translations')
  }
  if(step==='initial'){
    check(!read()&&!localStorage.getItem('pelagic.team.v1'),'use a fresh port for this test')
    check(lab.screen==='home','home')
    const prev=JSON.stringify(g.hero.profile),guide=JSON.stringify(g.friend.profile)
    const parent=g.hero.root.parent
    go('rider');tick();ui();use('female');use('two');use('swept');tick();pose()
    check(studio().portrait&&g.hero.hairdo.visible,'portrait')
    check(guide===JSON.stringify(g.friend.profile),'edited the companion')
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}))
    check(!studio()&&g.hero.root.parent===parent,'parent or dialog')
    check(prev===JSON.stringify(g.hero.profile)&&!read(),'escape did not roll back')
    go('rider');use('female');size(167);use('sprint');use('two')
    use('sand');use('braid');use('swept');use('copper')
    click('[data-pane="clothes"]');use('duo');use('iris');use('marine');use('shortCut');tick()
    check(studio().standing&&g.hero.suit.mesh.isSkinnedMesh,'full body')
    edit('ride');terrain('trail')
    check(!studio().standing&&g.hero.suit,'on bike')
    edit('stand');tick()
    click('[data-pane="bike"]')
    check(studio().kind==='trail','lost bike family')
    use('coil');use('mtbPaved');click('[data-family="road"]')
    use('gravel');use('pearl');tick();edit('save')
    const expected=read()
    check(!studio()&&lab.screen==='home'&&JSON.stringify(g.hero.profile)===JSON.stringify(expected),'save')
    return JSON.stringify({expected})
  }
  if(step==='link'){
    const saved=read(),draft=g.hero.profile
    check(studio()?.standing&&draft.model==='female'&&draft.outfit==='duo','open outfit')
    check(draft.hair==='wave'&&draft.helmetHair==='tie'&&saved.helmetHair==='sameHair','helmet preview leaked')
    check(draft.shorts==='matching'&&draft.inseam==='autoLength','mixed draft')
    check(saved.shorts==='marine'&&saved.inseam==='shortCut','draft wrote to storage')
    click('[data-pane="rider"]');use('three');size(166)
    check(studio().standing&&!studio().portrait,'fit hidden by portrait')
    edit('cancel')
    check(JSON.stringify(g.hero.profile)===JSON.stringify(saved),'preview did not roll back')
    const url=new URL(location.href)
    for(const name of ['studio','model','outfit','hair','helmet'])check(!url.searchParams.has(name),'stale link')
    check(url.searchParams.get('route')==='coast'&&url.searchParams.get('lang')==='ko','lost course')
    return JSON.stringify({link:true})
  }
  if(step==='restore'){
    const saved=read()
    check(saved&&saved.model==='female'&&saved.height===167&&saved.outfit==='duo'&&saved.shorts==='marine'&&saved.inseam==='shortCut'&&saved.paint==='pearl'&&saved.bike==='gravel'&&saved.mtb==='coil'&&saved.pavement==='mtbPaved','missing saved values')
    check(JSON.stringify(g.hero.profile)===JSON.stringify(saved),'reload')
    go('go');lab.ride.step(.7,{watts:196});g.render(lab.ride,1/60)
    check(g.hero.mtb.visible&&!g.hero.road.body.visible,'paved bike preference')
    go('pause')
    check(lab.screen==='paused','pause')
    go('rider')
    return JSON.stringify({restored:true,stats:[lab.ride.distance,lab.ride.time,lab.ride.joules]})
  }
  if(step==='variants'){
    check(!!studio(),'not in studio')
    click('[data-pane="rider"]')
    terrain('road')
    for(const gender of ['male','female']){
      use(gender)
      for(const face of ['one','two','three','four','five','six']){
        use(face);tick();pose()
      }
    }
    for(const expression of ['sprint','tempo','rest']){
      click('[data-expression="'+expression+'"]');tick();ui()
      check(studio().portrait&&studio().expression===expression,'facial expression')
      check(g.hero.facial.stage.value===0,'HDR flag leaked after portrait')
    }
    for(const key of ['signature','crop','tail','bob','knot','long','half','twins','sideTail','braid','wave','cascade','swell']){
      use(key);tick();pose()
      edit('portrait');tick();pose();edit('portrait')
    }
    edit('portrait')
    use('wave')
    for(const mode of ['tie','plait','bun','sameHair']){
      use(mode);tick();pose();ui()
      const h=g.hero,tail=h.torso.getObjectByName('tail')
      check(h.profile.hair==='wave'&&h.profile.helmetHair===mode,'base cut overwritten')
      check(!studio().standing&&studio().detail&&h.gear.visible&&!h.hairdo.visible,'helmet preview')
      check(mode==='bun'?!tail:tail?.visible&&tail.children[1].visible===(mode!=='sameHair'),'elastic')
      if(tail){
        const hair=h.moveHair.strands
        check(hair.count===(mode==='plait'?9:129)&&hair.q.every(Number.isFinite),'wrong strand count')
        check(hair.maximumError<1e-6&&hair.v.every(Number.isFinite),'strand length or velocity')
      }
      edit('portrait');tick();pose()
      check(h.hairdo.visible&&!h.gear.visible&&!tail?.visible,'on-foot hair')
    }
    use('plait');use('crop');tick()
    check($('.helmetHair-picker').closest('[hidden]')&&g.hero.profile.helmetHair==='plait','short cut')
    use('wave');use('sameHair');tick()
    use('sculpt');use('espresso');use('lily');use('drop');use('golden');use('clearView');use('autoLens');tick();pose()
    click('[data-pane="clothes"]');ui()
    for(const outfit of ['raceKit','duo','noir','tank','hardtop','contour']){
      use(outfit)
      terrain('stand');tick();pose();collar()
      for(const closure of ['strap','lace','dial']){use(closure);tick();pose()}
      for(const kind of ['road','trail','powder']){
        terrain(kind)
        for(const height of [150,178,205]){
          size(height);tick();pose()
          check(g.hero.suit?.mesh?.isSkinnedMesh&&g.hero.layer===(kind==='powder'?2:kind==='trail'&&outfit==='raceKit'?1:0),'wrong kit')
        }
        for(const angle of ['back','diagonal','side','front']){
          click('[data-angle="'+angle+'"]');tick()
        }
      }
    }
    use('sameKit');tick();pose()
    check(g.hero.layer===0&&g.hero.profile.outfit==='contour'&&studio().kind==='powder','snow kit override')
    use('warmShell');tick();pose()
    check(g.hero.layer===2&&g.hero.profile.outfit==='contour','thermal overwrote rider')
    edit('light');edit('warm');tick()
    if(studio().moving)edit('pedal')
    const scrub=$('[data-time] input')
    check(!scrub.parentElement.hidden,'inaccessible controls')
    const feet=()=>g.hero.limbs.map(l=>l.foot.position.toArray().join()).join('/')
    const at=step=>{
      scrub.value=step;scrub.dispatchEvent(new Event('input',{bubbles:true}))
      tick();pose();collar()
      return g.hero.head.position.y
    }
    const top=at(0),shoe=feet()
    check(top-at(180)>.23&&shoe===feet(),'warmup drift')
    check(Math.abs(at(360)-top)<.019,'warmup loop')
    edit('ride');at(90)
    check(Math.abs(studio().fraction-.25)<.001,'wrong crank')
    const power=$('[data-power] input')
    power.value=424;power.dispatchEvent(new Event('input',{bubbles:true}))
    tick();pose()
    check(studio().state.watts===424,'power preview')
    edit('pedal');edit('light')
    click('[data-pane="bike"]')
    for(const [family,models] of [['road',['aero','gravel','summit','arch']],['mtb',['hardtail','linkage','coil']]]){
      click('[data-family="'+family+'"]')
      for(const name of models){
        use(name);use('reef')
        if(family==='mtb'){
          const {rigs}=await import('/src/suspension.js')
          const rig=rigs[name]
          edit('travel');tick()
          const v=studio().travel
          const fork=$('[data-travel="fork"]'),rear=$('[data-travel="rear"]')
          check(!!rig.rear!==rear.disabled&&v.rear===0&&v.fork===0,'manual travel')
          fork.value='42';fork.dispatchEvent(new Event('input',{bubbles:true}));tick()
          check(v.fork===42&&v.rear===0&&Math.abs(g.hero.trail.pose.frontY-.358-.042*.952)<1e-7,'fork independence')
          edit('limit');tick()
          check(v.fork===Math.round(rig.fork*1000)&&v.rear===Math.round(rig.rear*1000),'travel end stops')
          check(g.hero.limbs.every(l=>l.pedalBody.position.z===rig.crank),'stale crank arm')
          edit('unload');tick();check(!v.rear&&!v.fork,'release shock')
          edit('travel');tick();check(!studio().travel,'suspension override survived')
        }
        for(const view of ['wheelset','chainset','forkView','withRider']){
          click('[data-frame-view="'+view+'"]');tick();ui()
          check(studio().bikeOnly===(view!=='withRider'),'bike isolation')
          check(g.hero.profile[family==='road'?'bike':'mtb']===name,'lost model')
          if(view==='withRider'){pose();collar()}
        }
      }
    }
    ui()
    return JSON.stringify({pass,maxSeamMM,...mem()})
  }
  if(step==='exit'){
    const prev=read()
    edit('cancel')
    check(!studio()&&lab.screen==='paused','automatic resume')
    const {partners,teamKey}=await import('/src/formation.js')
    const active=lab.ride.formation?partners(lab.team,prev).hero:prev
    check(JSON.stringify(g.hero.profile)===JSON.stringify(active),'cancel must restore the active team kit')
    go('rider')
    check(JSON.stringify(g.hero.profile)===JSON.stringify(prev),'cancel must preserve the personal fit')
    edit('reset');use('male');size(205);edit('save')
    check(lab.screen==='paused'&&read().height===205,'save resumed or failed')
    go('resume')
    for(const first of [1,2,3,4,0]){
      g.pov=first;g.render(lab.ride,0)
      check(!lab.shaderError&&g.ren.getContext().getError()===0,'ride camera '+first)
    }
    const stats=[lab.ride.distance,lab.ride.time,lab.ride.joules]
    go('pause');go('finish');go('home')
    localStorage.removeItem(key);localStorage.removeItem(teamKey)
    return JSON.stringify({stats,done:lab.screen==='home',...mem()})
  }
}
let ok=false
try{
  run('task','start','라이더 저장과 복원, 모델 교체, 페달 동작을 확인합니다')
  const call=(step,i)=>sample(visit,step,riderKey,i)
  scene('coast')
  const initial=call('initial')
  scene('coast&studio=kit&model=female&outfit=duo&hair=wave&helmet=tie&lang=ko')
  const link=call('link')
  scene('tokyo')
  const restore=call('restore'),variants=[]
  for(let n=0;n<3;n++)variants.push(call('variants',n))
  const exit=call('exit')
  assert.deepEqual(exit.stats,restore.stats)
  assert.ok(exit.done)
  assert.ok(variants[2].programs<=variants[1].programs&&variants[2].textures<=variants[1].textures&&variants[2].geometries<=variants[1].geometries,JSON.stringify(variants))
  console.log(JSON.stringify({initial,link,restore,variants,exit},null,2))
  ok=true
} finally{
  try{run('task','done',ok?'모델 전환과 운동 기록 보존을 확인했습니다.':'검사 도중 수정할 항목을 찾았습니다.')}catch{}
  try{run('release')}catch{}
}
