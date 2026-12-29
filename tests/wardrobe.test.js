import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {zipSync,strToU8,unzipSync} from 'three/addons/libs/fflate.module.js'
import {catalog,recipe,mergeLook,openRecipe,captureTake,applyTake,take,readShelf,storeCard,forgetCard,shelfKey} from '../src/wardrobe.js'
import {collect,parts,readSettings} from '../src/collection.js'
import {profile,layersFor,haircut,canTie,helmetStyle,choices} from '../src/fit.js'
import {shoeGeometry} from '../src/shoes.js'

test('the English and Korean starters identify the same independent equipment and postures',()=>{
  const en=catalog(false),ko=catalog(true)
  assert.equal(en.length,6)
  assert.equal(new Set(en.map(item=>item.pose.scene)).size,4)
  for(const [i,card] of en.entries()){
    const bytes=readFileSync(new URL('../public/'+card.thumb,import.meta.url))
    const strip=readFileSync(new URL('../public/'+card.strip,import.meta.url))
    assert.equal(strip.toString('ascii',8,12),'WEBP')
    assert.equal(bytes.toString('ascii',8,12),'WEBP')
    assert.deepEqual(card.fit,ko[i].fit)
    assert.deepEqual(card.pose,ko[i].pose)
    assert.notEqual(card.name,ko[i].name)
    assert.equal(card.id,ko[i].id)
    assert.equal(card.sample,true)
  }
})

test('taking one part keeps the receiving body and every unrelated choice, even across models',()=>{
  const sets={hair:['hair','fringe','tint','helmetHair'],outfit:['jersey','outfit','shorts','inseam','jewel','snowWear'],shoe:['footwear'],bike:['bike','mtb','pavement','paint'],pose:[]}
  for(const a of catalog())for(const b of catalog()){
    assert.deepEqual(mergeLook(a.fit,b.fit,'full'),b.fit)
    assert.deepEqual(mergeLook(a.fit,b.fit,'__proto__'),a.fit)
    for(const [part,keys] of Object.entries(sets)){
      const p=mergeLook(a.fit,b.fit,part)
      for(const k of Object.keys(a.fit))
        if(keys.includes(k))assert.equal(p[k],k==='hair'?haircut(b.fit):b.fit[k])
        else assert.equal(p[k],a.fit[k])
    }
  }
})

test('helmet overrides only affect long cuts on the bike',()=>{
  for(const model of choices.model)for(const hair of choices.hair){
    const p=profile({model,hair})
    const original=haircut(p)
    const movable=!['crop','bob','swell'].includes(original)
    assert.equal(canTie(p),movable)
    const pony=['wave','cascade'].includes(original)?'cascade':'tail'
    for(const [mode,style] of Object.entries({sameHair:original,tie:pony,plait:'braid',bun:'knot'})){
      const next={...p,helmetHair:mode}
      assert.equal(helmetStyle(next),movable?style:original)
      assert.equal(haircut(next),original)
      assert.equal(mergeLook(profile(),next,'hair').helmetHair,mode)
      assert.equal(mergeLook(profile(),next,'outfit').helmetHair,'sameHair')
      assert.deepEqual(profile(next),next)
    }
  }
})

test('pose snapshots keep the studio crank and light independent of trainer data',()=>{
  const room={moving:true,detail:true,zoom:.78,bikeOnly:true,
    state:{watts:175},light(v){this.daylight=v}}
  for(const scene of ['warm','portrait','stand','road','trail','powder']){
    const x=take({scene,time:1.123,angle:2.7,pitch:.029,daylight:true,watts:373})
    applyTake(room,x)
    assert.deepEqual(captureTake(room),x)
    assert.equal(room.moving,false)
    assert.equal(room.detail,false)
    assert.equal(room.zoom,0)
    assert.equal(room.bikeOnly,false)
    assert.deepEqual(room.state,{watts:373})
  }
  assert.equal(take({watts:1e10}).watts,500)
  assert.equal(take({scene:'<img>'}).scene,'stand')
  assert.ok(Number.isFinite(take({time:NaN}).time))
})

test('a rider recipe carries only recognized settings and rejects malformed data',()=>{
  const source=catalog()[0]
  const draft=recipe(' Mi\u202ena\u0000 ',{...source.fit,device:'private'},source.pose)
  assert.equal(draft.name,'Mina')
  assert.equal(draft.fit.device,undefined)
  const checked=openRecipe({...draft,secret:'ignored',pose:{...draft.pose,ftp:300}})
  assert.deepEqual(checked,draft)
  assert.equal(Array.from(recipe('🚴'.repeat(70),profile()).name).length,32)
  for(const bad of [null,'x',{...draft,version:2},{...draft,format:'x'},{...draft,pose:null},
    {...draft,fit:{...draft.fit,height:500}},{...draft,pose:{...draft.pose,watts:800}}])
    assert.throws(()=>openRecipe(bad))
  for(const key of Object.keys(choices))assert.throws(()=>openRecipe({...draft,fit:{...draft.fit,[key]:false}}))
})

test('local cards survive quota fallback and invalid storage remains untouched',t=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  t.after(()=>{
    if(original)Object.defineProperty(globalThis,'localStorage',original)
    else delete globalThis.localStorage
  })
  let value=null,full=false
  const storage={
    getItem:k=>{assert.equal(k,shelfKey);return value},
    setItem(k,data){
      assert.equal(k,shelfKey)
      if(full&&data.includes('data:image/'))throw Object.assign(Error('quota'),{name:'QuotaExceededError'})
      value=data
    }
  }
  Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true})
  assert.deepEqual(readShelf(),[])
  const [a,b]=catalog()
  const [first]=storeCard(a,'https://example.invalid/tracking.png')
  assert.equal(first.thumb,'')
  full=true
  const [second,prev]=storeCard(b,'data:image/webp;base64,AAAA')
  assert.equal(prev.id,first.id)
  assert.equal(second.thumb,'')
  assert.equal(readShelf().length,2)
  assert.deepEqual(forgetCard(second.id),[first])
  value='unrecognized'
  assert.equal(readShelf(),null)
  assert.throws(()=>storeCard(a))
  assert.throws(()=>forgetCard(first.id))
  assert.equal(value,'unrecognized')
})

test('road shoes have a finite surface, distinct closures and a common cleat',()=>{
  for(const side of [-1,1]){
    const variants=[]
    for(const style of choices.footwear){
      const g=shoeGeometry(side,style)
      const p=g.attributes.position
      for(const field of ['normal','position','color','uv']){
        assert.equal(g.attributes[field].count,p.count)
        assert.ok(g.attributes[field].array.every(Number.isFinite))
      }
      let low=Infinity
      for(let i=0;i<p.count;i++)low=Math.min(low,p.getY(i))
      assert.ok(Math.abs(low+.081)<1e-6)
      variants.push(p.count)
      g.dispose()
    }
    assert.equal(new Set(variants).size,3)
  }
})

test('the ZIP refers to a single character, four indexed parts and local images',async()=>{
  const png=readFileSync(new URL('../public/rider/portrait-0.webp',import.meta.url))
  const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
  const frame={toDataURL:()=>'data:image/png;base64,'+bytes.toString('base64'),width:1,height:1}
  const scenes={front:frame,side:frame,back:frame,render:frame}
  const images={outfit:frame,hair:frame,shoe:frame,pose:frame}
  const sheet={...frame,width:2304,height:1536}
  const samples=catalog(true),yuna=samples.find(c=>c.fit.hair==='wave')
  const custom=recipe('Sprint',{...yuna.fit,helmetHair:'tie'},{scene:'road'})
  const hair=parts(custom.fit,custom.pose).hair
  assert.equal(hair.name,'Long waves')
  assert.match(hair.fields.styling,/sport ponytail under the helmet/)
  for(const card of [...samples,custom]){
    const data=collect(card,'studio',sheet,scenes,images,frame,{road:frame,mtb:frame})
    const files=unzipSync(data)
    for(const file of ['bikes/road.png','bikes/mtb.png'])assert.deepEqual(Buffer.from(files[file]),bytes)
    const get=key=>JSON.parse(new TextDecoder().decode(files[key]))
    assert.ok(Object.keys(files).every(k=>!k.includes('..')&&!k.startsWith('/')&&!k.includes(card.name)))
    const book=get('library.json'),all=get('library/index.json')
    assert.equal(book.schemaVersion,3)
    assert.equal(book.characters.length,1)
    assert.equal(book.renders.length,1)
    const [character]=book.characters,[render]=book.renders
    assert.equal(render.characterId,character.id)
    assert.equal(render.referenceImageId,character.card.imageId)
    assert.equal(character.referenceImageIds.length,3)
    assert.equal(character.referenceImageIds[0],character.referenceImageId)
    assert.equal(Object.keys(character.profile).length,8)
    assert.ok(Object.values(character.profile).every(x=>typeof x==='string'))
    assert.equal(new Set(render.assetIds).size,4)
    for(const key of [...character.referenceImageIds,character.card.imageId,render.imageId])assert.ok(files['images/'+key+'.png'])
    for(const type of Object.keys(images)){
      assert.equal(all.types[type].count,1)
      const index=get('library/'+all.types[type].index)
      assert.equal(index.items.length,1)
      const [part]=index.items
      assert.equal(part.type,type)
      assert.ok(render.assetIds.includes(part.id))
      assert.ok(files['library/'+part.image])
      assert.equal(part.source.images.length,type==='pose'?1:3)
      for(const path of part.source.images)assert.ok(files['library/'+path])
      assert.deepEqual(part.fields,parts(card.fit,card.pose)[type].fields)
    }
    for(const [name,buffer] of [['pelagic.json',files['pelagic.json']],['look.ZIP',data]])
      assert.deepEqual(await readSettings(new File([buffer],name)),openRecipe(card))
  }
  for(const bytes of [png,zipSync({'../pelagic.json':strToU8('no')}),zipSync({'pelagic.json':strToU8('bad file')})])
    await assert.rejects(readSettings(new File([bytes],'bad.zip')))
  await assert.rejects(readSettings(new File(['x'.repeat(33000)],'bad.json')))
})

test('snow layers preserve the fitted cyclist, paint, summer outfit and separate opt-out',()=>{
  for(const outfit of choices.outfit){
    const summer=Object.freeze(profile({model:'female',outfit,jewel:'drop',jersey:'tide',height:168,mtb:'coil',nose:41}))
    const warm=layersFor(summer,'road')
    assert.equal(warm.layer,0)
    assert.equal(warm.fit,summer)
    for(const cold of ['powder','thermal','snowTrail']){
      const {fit,layer}=layersFor(summer,cold)
      assert.equal(layer,2)
      assert.deepEqual(fit,{...summer,outfit:'raceKit',jewel:'plain'})
      const own=Object.freeze({...summer,snowWear:'sameKit'})
      assert.equal(layersFor(own,cold).layer,0)
      assert.equal(layersFor(own,cold).fit,own)
      assert.equal(openRecipe(recipe('Keep',own)).fit.snowWear,'sameKit')
    }
    assert.equal(layersFor(summer,'trail').layer,outfit==='raceKit'?1:0)
    assert.equal(summer.outfit,outfit)
  }
})
