import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {choices,profile,helmetStyle,canTie} from '../src/fit.js'
import {unpack,surfaces} from '../src/riderData.js'
import {catalog,starterByName,openRecipe,mergeLook} from '../src/wardrobe.js'
import {parts} from '../src/collection.js'
import {gnmFace} from '../src/face.js'
import {timing} from '../src/portraitMotion.js'
import {groom,rideFringe} from '../src/groom.js'

const san=starterByName('san')

test('San is a sixth local starter and preview lookup is language independent',()=>{
  assert.deepEqual(catalog().map(c=>c.name),['Mina','Iris','Jin','Nora','Yuna','San Kim'])
  assert.equal(catalog(true)[5].name,'김산')
  for(const name of ['San Kim','SAN',' 김산 ','san kim'])assert.deepEqual(starterByName(name),san)
  for(const name of [null,undefined,'','kim','san&demo=yuna','toString'])assert.equal(starterByName(name),undefined)
  const a=starterByName('san')
  a.fit.height=199
  assert.equal(starterByName('san').fit.height,183)
  assert.equal(starterByName('yuna').id,'sample-4')
  assert.deepEqual(openRecipe(JSON.parse(JSON.stringify(san))).fit,san.fit)
  assert.equal(parts(san.fit,san.pose).hair.nameEn,'Layered wave')
  const style=mergeLook(starterByName('yuna').fit,san.fit,'hair')
  assert.equal(style.face,'five')
  assert.equal(style.hair,'swell')
  assert.equal(style.model,'female')
  assert.equal(style.height,168)
})

test('face 06 preserves editable GNM topology, separate eyes and the original seeds',()=>{
  for(const key of ['heads','surface','forms']){
    const b=readFileSync(new URL('../public/rider/'+key+'.bin',import.meta.url))
    Object.assign(surfaces,unpack(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)))
  }
  const ids=choices.model.flatMap(model=>choices.face.map(face=>timing({model,face})))
  assert.deepEqual(ids,[4,5,6,7,9,11,0,1,2,3,8,10])
  const make=(model,face)=>gnmFace(new Group(),profile({model,face}))
  const current=make('male','six'),female=make('female','six'),four=make('male','four'),five=make('female','five')
  const geometry=current.face.geometry
  assert.equal(geometry.attributes.uv.count,geometry.attributes.position.count)
  assert.ok(geometry.attributes.uv.array.every(Number.isFinite))
  assert.equal(female.face.geometry.attributes.uv,undefined)
  assert.equal(new Set([current,four,five].map(r=>r.face.material.customProgramCacheKey())).size,3)
  assert.notDeepEqual(geometry.attributes.position.array,four.face.geometry.attributes.position.array)
  assert.deepEqual(geometry.index.array,four.face.geometry.index.array)
  const uv=geometry.attributes.uv.array.slice()
  current.reshape({...san.fit,jaw:100,nose:-100,cheeks:66,smile:-100})
  current.blink(1.147+.374*timing(san.fit)+.076)
  assert.deepEqual(geometry.attributes.uv.array,uv)
  for(const r of [current,female,four,five])r.dispose()
})

test('short waves follow the fringe control and keep long-hair overrides dormant',()=>{
  const fingerprints=new Set()
  for(const fringe of choices.fringe){
    const p={...san.fit,fringe,helmetHair:'plait'}
    assert.equal(canTie(p),false)
    assert.equal(helmetStyle(p),'swell')
    assert.equal(helmetStyle({...p,hair:'wave'}),'braid')
    const standing=new Group(),helmet=new Group()
    assert.equal(groom(standing,p),null)
    rideFringe(helmet,p,helmetStyle(p))
    for(const group of [standing,helmet]){
      let n=0
      group.traverse(node=>{
        if(!node.geometry)return
        for(const {array} of Object.values(node.geometry.attributes))assert.ok(array.every(Number.isFinite))
        n+=node.geometry.attributes.position.count
      })
      assert.ok(n>0)
    }
    const pos=standing.children.at(-1).geometry.attributes.position.array
    fingerprints.add(pos.reduce((sum,value,i)=>sum+value*(1+i%17),0).toFixed(4))
    for(const group of [standing,helmet])group.traverse(node=>node.geometry?.dispose())
  }
  assert.equal(fingerprints.size,3)
})
