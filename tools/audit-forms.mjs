#!/usr/bin/env node
// Run only on a dev server. Exercise the live WebGL editor without
// persisting a profile, downloading files or pairing a trainer.
import {scene,sample,run} from './local-lab.mjs'

async function inspect(lab,lang){
  const check=(v,n)=>{if(!v)throw Error(lang+' · '+n)}
  check(lab?.room&&!lab.trainer.connected&&!lab.trainer.device,'unpaired demo required')
  lab.fixed=true
  const {room:r,ride,g}=lab,h=g.hero
  const {formKeys,bodyForm,neutralForm,dimensions}=await import('/src/fit.js')
  const {catalog,captureTake,recipe}=await import('/src/wardrobe.js')
  const {actionView}=await import('/src/characterCard.js')
  const {readSettings}=await import('/src/collection.js')
  const json=JSON.stringify
  const unchanged=()=>json([localStorage.getItem('pelagic.rider.v1'),localStorage.getItem('pelagic.wardrobe.v1'),
    ride.distance,ride.time,ride.joules,ride.crank])
  const prior=unchanged()
  function get(q){
    const el=document.querySelector(q)
    check(el&&!el.disabled&&!el.closest('[hidden]'),q)
    return el
  }
  const frame=(dt=0)=>{
    r.dirty=true;r.frame(dt)
    const gl=g.ren.getContext()
    check(!lab.shaderError&&!gl.isContextLost()&&gl.getError()===gl.NO_ERROR,'WebGL '+lab.shaderError)
  }
  const click=(key,value)=>{
    get('[data-'+key+'="'+value+'"]').click()
    if(lab.room)frame()
  }
  const section=key=>click('section',key)
  const control=key=>click('form',key)
  const slider=(key,v,commit=true)=>{
    const el=get('[data-axis="'+key+'"]')
    el.value=v
    el.dispatchEvent(new Event('input',{bubbles:true}))
    if(commit)el.dispatchEvent(new Event('change',{bubbles:true}))
  }
  function hold(checkRef){
    const btn=get('[data-form="compare"]'),time=r.time,angle=r.angle,crank=r.drive.crank
    btn.dispatchEvent(new KeyboardEvent('keydown',{key:' '}))
    frame(.036)
    check(r.comparing&&r.time===time&&r.angle===angle&&r.drive.crank===crank,'comparison moved')
    checkRef()
    btn.dispatchEvent(new KeyboardEvent('keyup',{key:' '}))
    frame()
    check(!r.comparing,'stuck in compare')
  }
  const base=catalog().find(c=>c.name==='Yuna').fit
  check(json(h.profile)===json(base),'Yuna initial settings')
  frame()
  const mesh=h.suit.mesh,skull=h.facial.face,skeleton=mesh.skeleton
  const outfit=mesh.geometry.attributes.cutPoint.array.slice()
  const hair=h.hairdo.children.at(-1)
  const dark=()=>r.rig==='rim'&&r.azimuth===53
  hold(()=>check(Object.keys(neutralForm).every(k=>h.profile[k]===neutralForm[k]),'base'))
  check(json(h.profile)===json(base),'lost draft')
  slider('hips',30,false);slider('hips',48,false);slider('hips',67)
  control('undo');check(h.profile.hips===base.hips,'drag did not undo as one edit')
  for(const [i,k] of bodyForm.entries())slider(k,i%2?-84:73)
  control('pin');check(document.querySelector('[data-form="compare"]').disabled,'pin')
  slider('waist',-47)
  hold(()=>check(h.profile.waist===73,'new baseline'))
  check(h.profile.waist===-47,'waist')
  frame()
  check(json(h.fit)===json(dimensions(base)),'contact geometry changed')
  section('face')
  click('iris','slateEye')
  slider('smile',86);slider('jaw',-22)
  check(r.portrait&&h.profile.iris==='slateEye','portrait controls')
  check(h.suit.mesh===mesh&&mesh.skeleton===skeleton&&skull===h.facial.face&&h.hairdo.children.at(-1)===hair,'rebuilt a model on input')
  check(mesh.geometry.attributes.cutPoint.array.every((v,i)=>v===outfit[i]),'pattern drift')
  const edited=json(h.profile)
  section('light');click('rig','side');click('rig','rim');slider('azimuth',53)
  hold(()=>check(r.rig==='soft'&&r.azimuth===0,'light baseline'))
  check(dark(),'light restore')
  control('study')
  const state=()=>json([h.profile,captureTake(r),r.moving,r.study,g.canvas.width,g.canvas.height,r.camera.aspect])
  const snapshot=state()
  section('views')
  check(state()===snapshot,'view grid changed the draft')
  const tiles=[...document.querySelectorAll('.form-views canvas')]
  const hashes=tiles.map(el=>{
    const rect=el.getBoundingClientRect()
    check(rect.width>30&&rect.right<=innerWidth+1&&getComputedStyle(el).position==='static','tile layout')
    let total=0
    const {data}=el.getContext('2d').getImageData(0,0,el.width,el.height)
    for(let i=0;i<data.length;i+=4)total+=data[i]
    return total
  })
  check(tiles.length===6&&new Set(hashes).size===6,'six distinct views')
  click('review',3)
  const chin=captureTake(r)
  check(chin.scene==='portrait'&&chin.pitch===-.305&&chin.angle===Math.PI,'lower portrait')
  check((await readSettings(new File([json(recipe('Chin',h.profile,chin))],'pelagic.json'))).pose.pitch===chin.pitch,'lower view lost on export')
  control('study');control('study')
  click('review',0)
  check(r.time===chin.time&&r.pitch===.026&&r.angle===Math.PI,'study changed frame or pitch')
  click('review',3);control('retake');click('review',0)
  check(r.pitch===.026,'lowest angle duplicated the frontal tile')
  click('review',4)
  check(r.angle===-Math.PI/2&&!r.moving&&r.study&&dark(),'view selection')
  check(h.suit.proofMode.value===0&&h.facial.study.value===0,'inspection uniforms leaked')
  section('body')
  const terrain=get('.terrain-select select')
  const road=kind=>{
    terrain.value=kind
    terrain.dispatchEvent(new Event('change',{bubbles:true}))
    frame()
  }
  for(const kind of ['road','trail','powder','road'])road(kind)
  r.effort(290,89);r.scrub(.219)
  frame()
  const crank=r.drive.crank
  section('views');click('review',3)
  check(r.angle===0&&r.pitch>=-.031,'back view on bike')
  click('review',2)
  check(r.drive.crank===crank&&!r.moving,'pedal phase')
  for(const kind of ['road','trail','powder','road']){
    road(kind)
    const garment=h.suit.mesh,identity=h.facial.face
    check(garment.isSkinnedMesh&&garment.morphTargetInfluences.length===4,'joint fields')
    check(garment.morphTargetInfluences.some(v=>v>.1),'no bend')
    section('body')
    slider('arms',kind==='road'?57:83)
    frame()
    check(h.suit.mesh===garment&&h.facial.face===identity,'lost terrain cache')
    check(r.drive.crank===crank,'sliders advanced spin')
  }
  control('back')
  check(!r.study&&dark()&&h.profile.outfit==='contour','inspection exit')
  const saved=recipe('Check',h.profile,captureTake(r))
  const loaded=await readSettings(new File([json(saved)],'pelagic.json'))
  check(json(saved)===json(loaded)&&saved.pose.azimuth===53,'pose recipe')
  const before=state()
  const photo=actionView(r,saved.pose)
  check(photo.width&&state()===before,'export restore')
  // Check the insulated surfaces at a fixed phase. The pattern and
  // skeleton stay put while the surface responds to body controls.
  for(const kind of ['powder','trail']){
    h.configure({...saved.fit,...neutralForm,outfit:'raceKit'})
    road(kind)
    const shirt=h.suit?.mesh
    check(shirt?.isSkinnedMesh&&h.layer===(kind==='powder'?2:1),'expected jacket on '+kind)
    const jacket=shirt.geometry.attributes.position
    const rest=jacket.array.slice(),cut=shirt.geometry.attributes.cutPoint.array.slice()
    h.configure({...h.profile,shoulders:90,hips:60,waist:-85,arms:100,thighs:95,calves:100})
    frame()
    check(h.suit.mesh===shirt&&jacket.array.some((x,i)=>Math.abs(x-rest[i])>.003),'outerwear unchanged')
    h.configure({...h.profile,...neutralForm})
    frame()
    check(h.suit.mesh===shirt&&jacket.array.every((x,i)=>x===rest[i])&&
      shirt.geometry.attributes.cutPoint.array.every((v,i)=>v===cut[i]),'jacket pattern drift')
  }
  h.configure(saved.fit)
  road('road')
  click('pane','library')
  click('card','sample-4')
  click('source','proportions')
  check(bodyForm.every(k=>h.profile[k]===base[k])&&h.profile.smile===86,'body-only borrow')
  click('source','features')
  check(json(h.profile)===json(base)&&json(h.profile)!==edited,'feature borrow')
  click('pane','rider')
  get('[data-form-open]').click()
  section('body');slider('thighs',49)
  control('clear')
  check(bodyForm.every(k=>h.profile[k]===0)&&h.profile.smile===base.smile,'scoped reset')
  control('undo');check(h.profile.thighs===49,'undo reset')
  click('ctrl','cancel')
  check(!lab.room&&unchanged()===prior,'cancel changed workout or saved data')
  return json({lang,dials:formKeys.length,angles:hashes.length,riderCache:true,shells:true,phasePreserved:true,exportRestored:true,cancelled:true})
}

function layout(lab){
  lab.fixed=true
  const report={}
  for(const page of ['body','face','light','views']){
    document.querySelector('[data-section="'+page+'"]').click()
    const pane=document.getElementById('studio-form')
    const clipped=[...pane.querySelectorAll('button,label')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2)
    if(clipped.length||pane.scrollWidth>pane.clientWidth+1||pane.innerText.includes('undefined'))
      throw Error('Editor overflow '+innerWidth+' '+page+' '+clipped.map(el=>el.innerText))
    report[page]=pane.scrollWidth
  }
  for(const tab of ['clothes','bike','rider']){
    document.querySelector('[data-pane="'+tab+'"]').click()
    if(tab==='bike'){
      document.querySelector('[data-family="mtb"]').click()
      document.querySelector('[data-ctrl="travel"]').click()
    }
    const pane=document.getElementById('studio-'+tab)
    const clipped=[...pane.querySelectorAll('button,label'),...document.querySelectorAll('[data-pane],.studio-console footer button')]
      .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2)
    if(clipped.length||pane.scrollWidth>pane.clientWidth+1||pane.innerText.includes('undefined'))
      throw Error('Studio overflow '+innerWidth+' '+tab+' '+clipped.map(el=>el.innerText))
    report[tab]=pane.scrollWidth
  }
  document.querySelector('[data-form-open]').click()
  return JSON.stringify(report)
}

let ok=false
try{
  run('task','start','세부 모델링, 조명, 여섯 각도와 페달 위상을 검사합니다.')
  const results=[]
  for(const lang of ['en','ko']){
    scene('tokyo&studio=shape&lang='+lang)
    run('cdp','Emulation.setFocusEmulationEnabled',JSON.stringify({enabled:true}))
    const screens={}
    for(const [width,height] of [[568,320],[320,655],[390,844],[844,390],[1133,744],[1280,820]]){
      run('cdp','Emulation.setDeviceMetricsOverride',JSON.stringify({width,height,deviceScaleFactor:1,mobile:width<750}))
      screens[width]=sample(layout)
    }
    scene('tokyo&studio=shape&lang='+lang)
    results.push({...sample(inspect,lang),screens})
  }
  console.log(JSON.stringify(results,null,2))
  ok=true
}finally{
  try{run('task','done',ok?'모델링과 비교 기능을 두 언어로 확인했습니다.':'모델링 검사 결과를 살펴봅니다.')}finally{run('release')}
}
