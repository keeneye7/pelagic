#!/usr/bin/env node
// Export only Pelagic's fictional starters. This tool never reads a
// user's library, devices or activity data. It uses the local game renderer.
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {run,sample,scene} from './local-lab.mjs'
import {catalog} from '../src/wardrobe.js'
import {readSettings} from '../src/collection.js'
import assert from 'node:assert/strict'

async function photograph(lab,index){
  const {catalog,openRecipe}=await import('/src/wardrobe.js')
  const {makeThumb,partStrip,makeSheet,assetViews,riderViews,actionView,frameViews}=await import('/src/characterCard.js')
  const {collect,png}=await import('/src/collection.js')
  if(!lab?.room||lab.trainer.device||lab.trainer.connected)throw Error('Expected a local development studio')
  lab.fixed=true
  const {room,g}=lab,record=openRecipe(catalog()[index])
  g.hero.configure(record.fit)
  room.dirty=true;room.frame()
  const {pose}=record
  const image=makeSheet(room,'studio')
  const files={
    chip:makeThumb(room,240,276).toDataURL('image/webp',.94).split(',')[1],
    strip:partStrip(room,pose,156).toDataURL('image/webp',.94).split(',')[1],
    studio:png(image),lineup:png(makeSheet(room,'lineup')),
    archive:collect(record,'studio',image,riderViews(room,pose),assetViews(room,pose),actionView(room,pose),frameViews(room))
  }
  if(record.name==='Yuna'){
    const {compareHair}=await import('/tools/rider/lookbook.mjs')
    files.comparison=png(await compareHair(lab))
  }
  if(lab.shaderError||g.ren.getContext().getError())throw Error('WebGL render failed')
  window.riderExports={}
  for(const [key,bytes] of Object.entries(files)){
    let data=''
    if(typeof bytes==='string')data=bytes
    else if(bytes.toBase64)data=bytes.toBase64()
    else for(let i=0;i<bytes.length;i+=32766)data+=btoa(String.fromCharCode(...bytes.subarray(i,i+32766)))
    window.riderExports[key]=data
  }
  return JSON.stringify(Object.fromEntries(Object.entries(window.riderExports).map(([k,data])=>[k,data.length])))
}
async function previews(lab){
  const {clubCards}=await import('/tools/rider/club.mjs')
  const names=[]
  window.riderExports={}
  await clubCards(lab,async(filename,blob)=>{
    const bytes=new Uint8Array(await blob.arrayBuffer())
    const key='preview'+names.length
    window.riderExports[key]=btoa(String.fromCharCode(...bytes))
    names.push([key,filename])
  })
  return JSON.stringify(names)
}
const output=resolve(process.env.PELAGIC_CARDS_DIR||'releases/riders')
await mkdir(output,{recursive:true})
let ok=false
try{
  run('task','start','기본 라이더의 캐릭터 시트와 보관함 파일을 렌더링합니다.')
  scene('coast&studio=library&model=female&outfit=tank')
  run('cdp','Emulation.setFocusEmulationEnabled',JSON.stringify({enabled:true}))
  for(const [index,rider] of catalog().entries()){
    const lengths=sample(photograph,index)
    const names={chip:'portrait-'+index+'.webp',strip:'closet-'+index+'.webp',
      studio:rider.name+'-studio.png',lineup:rider.name+'-lineup.png',archive:'Pelagic-'+rider.name+'.zip'}
    if(rider.name==='Yuna')names.comparison='Yuna-Hair.png'
    for(const [key,filename] of Object.entries(names)){
      const count=lengths[key]
      let data=''
      while(data.length<count){
        const chunk=run('eval','window.riderExports.'+key+'.slice('+data.length+','+(data.length+786432)+')')
        if(!chunk||!/^[0-9a-zA-Z+/=]+$/.test(chunk))throw Error('Missing data for '+filename)
        data+=chunk
      }
      assert.equal(data.length,count)
      const bytes=Buffer.from(data,'base64')
      if(key==='archive'){
        const fromDisk=await readSettings(new File([bytes],filename))
        assert.deepEqual(fromDisk.fit,rider.fit)
        assert.deepEqual(fromDisk.pose,rider.pose)
        assert.equal(fromDisk.name,rider.name)
      }
      await writeFile(resolve(output,filename),bytes)
      console.log(filename,bytes.length)
    }
    run('eval','delete window.riderExports')
  }
  for(const [key,filename] of sample(previews)){
    const data=run('eval','window.riderExports.'+key)
    assert.match(filename,/^(?:club-[0-9]+|frame-[a-z]+)\.webp$/)
    const bytes=Buffer.from(data,'base64')
    assert.equal(bytes.toString('ascii',8,12),'WEBP')
    await writeFile(resolve(output,filename),bytes)
    console.log(filename,bytes.length)
  }
  run('eval','delete window.riderExports')
  ok=true
}finally{
  try{run('task','done',ok?'기본 라이더의 시트와 설정을 확인했습니다.':'시트 내보내기를 점검하고 있습니다.')}catch{}
  try{run('release')}catch{}
}
