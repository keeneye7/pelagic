#!/usr/bin/env node
// Open each route through the gallery, then exercise the actual rider
// render path. Nothing is paired or saved by this development-only check.
import {modes} from '../src/places.js'
import {scene,sample,run} from './local-lab.mjs'

async function sampleCourse(lab,i,name){
  if(!lab||lab.screen!=='home'||lab.trainer.connected||lab.trainer.device)throw Error('Use an unpaired local demo.')
  lab.fixed=true
  const {g}=lab
  const click=key=>document.querySelector('[data-action="'+key+'"]').click()
  click('routes');click('route'+i)
  for(let n=0;lab.screen==='loading'&&n<400;n++)await new Promise(done=>setTimeout(done,30))
  if(lab.screen!=='home'||lab.ride.mode!==name)throw Error('Gallery failed to open '+name)
  const gl=g.ren.getContext(),checks=[]
  const {catalog}=await import('/src/wardrobe.js')
  const yuna=catalog().find(c=>c.name==='Yuna').fit
  const san=catalog().find(c=>c.name==='San Kim').fit
  const {ride}=lab
  const start=[ride.distance,ride.joules,ride.time].join()
  const looks=['raceKit','duo','tank','noir'].map(outfit=>({outfit,helmetHair:'sameHair'}))
  for(const outfit of ['hardtop','contour'])for(const helmetHair of ['sameHair','tie','plait','bun'])looks.push({outfit,helmetHair})
  looks.push({outfit:'raceKit',helmetHair:'sameHair',preset:san})
  const cold=!!(ride.r.snow||ride.r.powder)
  if(cold)looks.push({outfit:'noir',helmetHair:'sameHair',snowWear:'sameKit'})
  for(const {outfit,helmetHair,preset,snowWear='warmShell'} of looks){
    const model=outfit==='raceKit'?'male':'female'
    const variant=i%3
    const urban=outfit==='noir'||['hardtop','contour'].includes(outfit)
    g.hero.configure(preset??(urban?{...yuna,outfit,helmetHair,hair:outfit==='noir'?'cascade':'wave',jewel:outfit==='noir'?'drop':'plain',height:[150,168,205][variant]}:{model,height:[150,168,205][variant],outfit,face:outfit==='tank'?'four':'one',hair:outfit==='tank'?'knot':['tail','braid','twins'][variant],
      footwear:['dial','strap','lace'][variant],bike:['gravel','summit','aero'][variant],build:['sprint','climb','race'][variant],jersey:outfit==='tank'?'mist':'iris'}))
    const index=i+checks.length/7
    g.hero.configure({...g.hero.profile,snowWear,pavement:index%2?'mtbPaved':'roadPaved',bike:['aero','arch','summit','gravel'][index%4],mtb:['hardtail','linkage','coil'][index%3]})
    for(const pov of [0,1,2,3,4,5,0]){
      g.pov=pov
      g.render(ride,1/60,false)
      if(lab.shaderError||gl.isContextLost()||gl.getError()!==gl.NO_ERROR||window.pelagicError)
        throw Error(name+' · '+outfit+' · view '+pov+' · '+(lab.shaderError||window.pelagicError||'WebGL'))
      const person=g.hero
      if(ride.r.paved&&person.mtb.visible!==!!(index%2))throw Error('Chassis mismatch')
      if(person.profile.outfit!==outfit||person.profile.model!==model)throw Error('Profile lost')
      if(preset&&(person.profile.face!=='six'||person.profile.hair!=='swell'||person.moveHair||
        !person.facial.face.geometry.getAttribute('uv')))throw Error('San lost face or short cut')
      if(!person.suit?.mesh?.isSkinnedMesh)throw Error('Missing skinned mesh')
      if(person.suit&&!person.suit.mesh.skeleton.boneMatrices.every(Number.isFinite))throw Error('Non-finite bone')
      if(!person.root.matrixWorld.elements.every(Number.isFinite))throw Error('Non-finite root')
      if((pov!==5&&g.cam.near!==.085)||g.cam.near<.085||g.optics.U.clipRange.value.x!==g.cam.near)
        throw Error(name+' foreground clip did not follow camera '+pov)
      if(pov===3||pov===4||pov===5){
        const camera=g.cam
        const p=person.head.getWorldPosition(camera.position.clone()).project(camera)
        if(![p.x,p.y,p.z].every(Number.isFinite)||Math.abs(p.x)>.82||Math.abs(p.y)>.91||p.z>1||p.z< -1)
          throw Error(name+' '+outfit+' camera '+pov+' lost head '+p.toArray())
      }
      if(['hardtop','contour'].includes(outfit)){
        const tail=person.torso.getObjectByName('tail')
        if(person.profile.hair!=='wave'||person.profile.helmetHair!==helmetHair)throw Error('Lost helmet preference')
        if(helmetHair==='bun'?!!tail:!tail?.visible||tail.children[1].visible!==(helmetHair!=='sameHair'))
          throw Error(name+' missing hair '+helmetHair+' · view '+pov)
      }
      const insulated=cold&&snowWear==='warmShell'
      if(name==='snowpark'&&(!person.mtb.visible||!person.wheels[1].visible||person.variant!=='snowTrail'))
        throw Error(name+' lost the MTB or front wheel')
      if(insulated!==(person.layer===2)||snowWear!==person.profile.snowWear)
        throw Error(name+' snow kit mismatch on '+outfit)
      if(outfit==='noir'){
        const wrap=person.suit.mesh.getObjectByName('Wrap')
        if(insulated?!!wrap:wrap?.visible!==false)throw Error(name+' unexpected saddle wrap · '+snowWear)
      }
      checks.push(person.variant)
    }
  }
  if(start!==[ride.distance,ride.joules,ride.time].join())throw Error('Changing outfits advanced a ride')
  return JSON.stringify({name,rendered:checks.length,kit:checks[0],gl:'ok'})
}

let passed=false
try{
  run('task','start','모든 코스에서 여섯 종류의 의상과 여섯 가지 카메라를 확인합니다')
  scene('coast')
  run('cdp','Emulation.setFocusEmulationEnabled',JSON.stringify({enabled:true}))
  let total=0
  for(const [i,name] of modes.entries()){
    const row=sample(sampleCourse,i,name)
    console.log(JSON.stringify(row))
    total+=row.rendered
  }
  console.log(JSON.stringify({courses:modes.length,total}))
  passed=true
}finally{
  try{run('task','done',passed?'모든 코스의 의상과 시점 전환을 확인했습니다.':'코스별 의상 표시를 점검하고 있습니다.')}finally{run('release')}
}
