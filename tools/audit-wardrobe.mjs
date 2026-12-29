#!/usr/bin/env node
// Exercise the actual local UI, downloads and file picker in a fresh demo
// origin. Capture our own temporary blobs instead of writing to Downloads.
import assert from 'node:assert/strict'
import {scene,sample,run} from './local-lab.mjs'
import {riderKey} from '../src/fit.js'
import {shelfKey} from '../src/wardrobe.js'

async function visit(lab,step,key,appKey){
  const check=(ok,message)=>{if(!ok)throw Error(step+' '+message)}
  check(lab?.room&&!lab.trainer.connected&&!lab.trainer.device,'use a fresh local demo')
  lab.fixed=true
  const {room,g,ride}=lab
  const {captureTake,readShelf}=await import('/src/wardrobe.js')
  const $=q=>document.querySelector(q)
  const status=()=>$('.shelf-status').textContent
  const snapshot=()=>JSON.stringify({fit:g.hero.profile,pose:captureTake(room),size:[g.canvas.width,g.canvas.height],moving:room.moving,
    stats:[ride.time,ride.distance,ride.joules]})
  const tick=()=>{
    room.dirty=true;room.frame()
    const gl=g.ren.getContext()
    check(!lab.shaderError&&!gl.isContextLost()&&gl.getError()===gl.NO_ERROR,'WebGL')
  }
  const click=(what,item)=>{
    const b=$('[data-'+what+'="'+item+'"]')
    check(b&&!b.disabled&&!b.closest('[hidden]'),what+' '+item)
    b.click()
    if(!room.suspended&&lab.room)tick()
  }
  const lib=k=>click('lib',k),source=k=>click('source',k),next=()=>new Promise(resolve=>setTimeout(resolve,38))
  const until=async f=>{
    for(let i=0;i<170&&!f();i++)await next()
    check(f(),'timeout '+status()+' '+$('.proof-foot small')?.textContent)
  }
  const json=JSON.stringify
  const name='QA <b>나비</b>'
  if(step==='store'){
    check(localStorage.getItem(key)===null&&localStorage.getItem(appKey)===null,'use a fresh test port')
    await Promise.all(Array.from(document.querySelectorAll('.rider-cards img'),img=>img.decode()))
    check(document.querySelectorAll('.rider-cards img').length===6,'starter count')
    tick()
    const identity=g.hero.profile
    click('card','sample-1')
    check(json(identity)===json(g.hero.profile),'browsing changed the rider')
    for(const part of ['outfit','hair','shoe','pose'])source(part)
    check(g.hero.profile.outfit==='duo'&&g.hero.profile.footwear==='lace'&&g.hero.profile.hair==='tail','kit/hair/shoes')
    check(!room.moving&&room.exercise&&room.time===1.125,'warm-up position')
    click('card','sample-2');source('bike')
    check(g.hero.profile.bike==='summit'&&g.hero.profile.paint==='titanium','bike')
    for(const field of ['skin','face','model','build','height'])check(g.hero.profile[field]===identity[field],'identity '+field)
    $('#shelf-name').value=name
    const previous=snapshot()
    lib('keep')
    const [saved]=readShelf()
    check(saved?.name===name&&saved.thumb.startsWith('data:image/'),'local card')
    check(!$('.rider-cards b')&&$('.shelf-source b').textContent===name,'name rendered as markup')
    check(previous===snapshot(),'a thumbnail changed the pose')
    click('ctrl','cancel')
    check(!lab.room&&!localStorage.getItem(appKey)&&readShelf().length===1,'cancel vs local cards')
    return json({id:saved.id,pose:saved.pose,height:saved.fit.height})
  }
  const [saved]=readShelf()
  check(saved?.name===name,'reload did not restore the test card')
  lib('next')
  source('full')
  check(json(g.hero.profile)===json(saved.fit)&&json(captureTake(room))===json(saved.pose),'recipe restore')
  const fileInput=$('#studio-library input[type="file"]')
  const upload=async file=>{
    const data=new DataTransfer()
    data.items.add(file)
    fileInput.files=data.files
    fileInput.dispatchEvent(new Event('change',{bubbles:true}))
    await next()
  }
  const pending=new Map()
  const listen=e=>{
    const anchor=e.target.closest('a[download]')
    if(!anchor)return
    e.preventDefault()
    check(anchor.href.startsWith('blob:'),'external download')
    pending.set(anchor.download,fetch(anchor.href).then(r=>r.blob()))
  }
  document.addEventListener('click',listen,true)
  try{
    const take=snapshot()
    await upload(new File(['{bad'],'bad.json'))
    check($('.shelf-status').classList.contains('warning')&&snapshot()===take,'invalid input')
    lib('json')
    check(pending.has('pelagic.json'),'settings export')
    const settings=await pending.get('pelagic.json')
    const data=JSON.parse(await settings.text())
    check(json(saved.fit)===json(data.fit)&&json(saved.pose)===json(data.pose),'export mismatch')
    const counts=()=>[g.ren.info.memory.geometries,g.ren.info.memory.textures,g.ren.info.programs.length]
    const samples=[]
    for(let i=0;i<3;i++){
      lib('sheet')
      check($('dialog').open&&room.suspended,'modal')
      for(const [panel,w,h] of [['studio',2304,1536],['lineup',3072,1728],['view',1440,1200],['pieces',768,1024],['bikes',1280,800]]){
        click('sheet',panel)
        const canvases=document.querySelectorAll('.proof-stage canvas')
        check(canvases.length===(panel==='bikes'?2:panel==='pieces'?4:1),'panel count')
        for(const canvas of canvases){
          check(canvas.width===w&&canvas.height===h,'size '+panel)
          const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data
          let dark=0,bright=0
          for(let n=0;n<pixels.length;n+=172){dark+=pixels[n]<170;bright+=pixels[n]>180}
          check(dark>100&&bright>100,'empty '+panel)
        }
        check(take===snapshot(),'view changed pose or ride')
        if(!i){
          if(panel==='bikes'){click('piece','road');click('piece','mtb')}
          else if(panel==='pieces')click('piece','shoe')
          else lib('png')
        }
      }
      if(!i){
        lib('zip')
        await until(()=>pending.has('Pelagic-character-lab.zip'))
      }
      lib('close')
      await until(()=>!room.suspended)
      tick()
      check(!document.querySelector('.proof-stage canvas')&&snapshot()===take,'dialog cleanup')
      samples.push(counts())
    }
    check(samples[2].every((v,k)=>v<=samples[1][k]),'WebGL resource growth '+json(samples))
    const archive=await pending.get('Pelagic-character-lab.zip')
    check(archive.size>100000&&archive.type==='application/zip','archive')
    for(const filename of ['Pelagic-studio.png','Pelagic-lineup.png','Pelagic-view.png','Pelagic-shoe.png','Pelagic-road.png','Pelagic-mtb.png']){
      const blob=await pending.get(filename)
      check(blob.size>5000&&blob.type==='image/png',filename)
    }
    for(const [filename,blob] of [['pelagic.json',settings],['Pelagic.zip',archive]]){
      click('ctrl','reset')
      check(json(g.hero.profile)!==json(saved.fit),'reset')
      await upload(new File([blob],filename))
      await until(()=>json(g.hero.profile)===json(saved.fit))
      tick()
      check(snapshot()===take,'file round trip')
    }
    lib('delete')
    check(readShelf().length===1,'delete without confirmation')
    lib('delete')
    check(readShelf().length===0,'delete failed')
    lib('keep')
    const [last]=readShelf()
    check(last.name===name,'name not restored')
    click('ctrl','save')
    check(!lab.room&&json(JSON.parse(localStorage.getItem(appKey)))===json(last.fit),'Save did not apply')
    localStorage.removeItem(key);localStorage.removeItem(appKey)
    return json({downloadCount:pending.size,archive:archive.size,pose:capturedPose(last),samples,stats:[ride.time,ride.joules]})
  }finally{document.removeEventListener('click',listen,true)}
  function capturedPose(record){return [record.pose.scene,record.pose.time]}
}

let passed=false
try{
  run('task','start','카드 보관과 파일 저장, 재적용, 장면 복원을 확인합니다')
  const open=route=>{
    scene(route+'&studio=library&model=female&outfit=tank')
    run('cdp','Emulation.setFocusEmulationEnabled',JSON.stringify({enabled:true}))
  }
  open('coast&lang=ko')
  const initial=sample(visit,'store',shelfKey,riderKey)
  open('tokyo&lang=en')
  const done=sample(visit,'restore',shelfKey,riderKey)
  assert.equal(done.downloadCount,8)
  assert.deepEqual(done.pose,[initial.pose.scene,initial.pose.time])
  assert.deepEqual(done.stats,[0,0])
  console.log(JSON.stringify({height:initial.height,...done},null,2))
  passed=true
}finally{
  try{run('task','done',passed?'카드 저장과 복원, PNG와 ZIP 파일을 확인했습니다.':'보관함에서 수정할 항목을 찾았습니다.')}catch{}
  try{run('release')}catch{}
}
