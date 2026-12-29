import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferAttribute,BufferGeometry,Group,Vector3} from 'three'
import {profile,dimensions,formKeys,bodyForm,headForm,neutralForm} from '../src/fit.js'
import {unpack,surfaces} from '../src/riderData.js'
import {bindForm} from '../src/form.js'
import {bendWeight,jointForm} from '../src/jointForm.js'
import {sculpt} from '../src/sculpt.js'
import {timing} from '../src/portraitMotion.js'
import {gnmFace} from '../src/face.js'
import {catalog,take,recipe,openRecipe,applyTake,captureTake,mergeLook} from '../src/wardrobe.js'

for(const key of ['heads','surface','forms','expressions']){
  const b=readFileSync(new URL('../public/rider/'+key+'.bin',import.meta.url))
  Object.assign(surfaces,unpack(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)))
}
const yuna=catalog().find(c=>c.name==='Yuna')
const mix=(keys,bits)=>Object.fromEntries(keys.map((k,i)=>[k,(1<<i)&bits?100:-100]))

test('shape settings are visual only and card import rejects corrupt or non-numeric dials',()=>{
  const p=profile({arms:125,hips:-101,waist:-27.81,cheeks:NaN,nose:'-13',iris:'nothing'})
  assert.deepEqual([p.arms,p.hips,p.waist,p.cheeks,p.nose,p.iris],[100,-100,-28,0,0,'nativeIris'])
  assert.deepEqual(dimensions(p),dimensions(profile()))
  const card=recipe('Test',yuna.fit,yuna.pose)
  assert.deepEqual(openRecipe(card),card)
  const old=Object.fromEntries(Object.entries(card.fit).filter(([k])=>k!=='snowWear'&&k!=='pavement'&&k!=='mtb'&&!Object.hasOwn(neutralForm,k)))
  assert.equal(Object.keys(old).length,18)
  assert.deepEqual(openRecipe({...card,fit:old}).fit,{...old,...neutralForm,snowWear:profile().snowWear,pavement:profile().pavement,mtb:profile().mtb})
  for(const k of formKeys)for(const x of [null,undefined,false,'20',0.3,101,-110,Infinity])
    assert.throws(()=>openRecipe({...card,fit:{...card.fit,[k]:x}}))
  const target=catalog()[2].fit
  for(const [name,keys] of [['proportions',bodyForm],['features',[...headForm,'iris']]]){
    const moved=mergeLook(target,yuna.fit,name)
    for(const k of Object.keys(target))assert.equal(moved[k],(keys.includes(k)?yuna.fit:target)[k])
  }
})

test('optional lighting survives a card, rejects bad angles and clears on a legacy pose',()=>{
  const room={state:{watts:220},light(v){this.daylight=v}}
  const pose=take({scene:'road',rig:'rim',azimuth:-127,daylight:true,watts:296})
  const card=recipe('A',yuna.fit,pose)
  applyTake(room,openRecipe(card).pose)
  assert.deepEqual(captureTake(room),pose)
  for(const patch of [{rig:'purple'},{azimuth:361},{azimuth:null},{azimuth:1.5}])
    assert.throws(()=>openRecipe({...card,pose:{...pose,...patch}}))
  const low=take({scene:'portrait',pitch:-.305})
  assert.deepEqual(openRecipe(recipe('Low',yuna.fit,low)).pose,low)
  assert.equal(take({scene:'road',pitch:low.pitch}).pitch,-.031)
  applyTake(room,take())
  assert.equal(room.rig,'soft')
  assert.equal(room.azimuth,0)
  assert.deepEqual(captureTake(room),take())
})

const a=new Vector3(),b=new Vector3(),c=new Vector3(),before=new Vector3(),after=new Vector3()
function normal(pos,tri,i,out){
  a.fromArray(pos,3*tri[i]);b.fromArray(pos,3*tri[i+1]);c.fromArray(pos,3*tri[i+2])
  return out.crossVectors(b.sub(a),c.sub(a)).normalize()
}
function sweep(g,keys,apply){
  const pos=g.attributes.position.array,base=pos.slice(),t=g.index.array
  let worst=1
  const points=pos.slice()
  for(let n=0;n<2**keys.length;n++){
    apply(mix(keys,n))
    points.set(pos)
    // Both limbs at full bend, including the volume correctives.
    for(const shift of g.morphAttributes.position??[])
      for(let i=0;i<points.length;i++)points[i]+=shift.array[i]
    for(let i=0;i<t.length;i+=3){
      normal(base,t,i,before)
      if(!before.lengthSq())continue
      const cos=before.dot(normal(points,t,i,after))
      worst=Math.min(worst,cos)
    }
  }
  assert.ok(worst>.4,'fold or degenerate face '+worst)
  apply(neutralForm)
  assert.deepEqual(pos,base,'return exactly to the bind shape')
}

test('all six body controls compose without changing collar, wrists, shoes or winding',()=>{
  const zones=surfaces['kit.zones'],indices=surfaces['kit.tri']
  const ride=new Set(indices.slice(0,surfaces['ride.count'][0]))
  for(const model of ['male','female']){
    const source=Float32Array.from(surfaces[model+'.surface'],v=>v/32000)
    const fingers=surfaces[model+'.relax.ids'],curl=surfaces[model+'.relax.xyz']
    assert.ok(fingers.length>3000)
    const hands=source.slice()
    for(const [k,i] of fingers.entries()){
      assert.ok(!ride.has(i))
      for(let j=0;j<3;j++)hands[3*i+j]+=curl[3*k+j]*.00001
    }
    for(let i=0;i<indices.length;i+=3){
      normal(source,indices,i,before)
      if(before.lengthSq())assert.ok(before.dot(normal(hands,indices,i,after))>.4)
    }
    const pinned=new Set(fingers)
    for(let i=1;i<surfaces[model+'.seam'].length;i+=2)pinned.add(surfaces[model+'.seam'][i])
    for(const key of bodyForm){
      const ids=surfaces[model+'.'+key+'.ids']
      assert.ok(ids.length>700)
      for(const i of ids){
        assert.ok(!pinned.has(i))
        assert.ok(source[i*3+1]<.522&&source[i*3+1]>-.77)
      }
    }
    for(const mode of ['standard','sculpt','training']){
      const pos=hands.slice()
      if(mode!=='standard')sculpt(pos,zones,model==='female',mode==='training')
      const g=new BufferGeometry()
      g.setIndex(new BufferAttribute(indices,1))
      g.setAttribute('position',new BufferAttribute(pos,3))
      jointForm(g,model)
      assert.equal(g.morphAttributes.normal.length,4)
      for(const [j,v] of g.morphAttributes.position.entries()){
        let count=0
        for(let k=0;k<pos.length;k+=3)if(v.array[k]||v.array[k+1]||v.array[k+2]){
          assert.equal(pos[k]>0,j>=2)
          assert.ok(!pinned.has(k/3))
          count++
        }
        assert.ok(count>60)
      }
      const {apply}=bindForm(g,bodyForm,model+'.')
      sweep(g,bodyForm,apply)
    }
  }
})

test('four facial controls preserve all twelve fitted identities, optical centres and blink playback',()=>{
  for(const model of ['female','male'])for(const face of ['one','two','three','four','five','six']){
    const p=profile({model,face}),h=gnmFace(new Group(),p)
    const g=h.face.geometry,pos=g.attributes.position.array
    const base=pos.slice()
    const reshape=patch=>h.reshape({...p,...patch})
    sweep(g,headForm,reshape)
    const initial=g.attributes.color.array.slice()
    reshape({...mix(headForm,15),iris:'hazelEye'})
    const bits=surfaces['face.mask']
    for(let i=0;i<bits.length;i++)if(bits[i]&16){
      for(let j=0;j<3;j++)assert.equal(pos[3*i+j],base[3*i+j])
    }
    assert.notDeepEqual(g.attributes.color.array,initial)
    const start=pos.slice(),normals=g.attributes.normal.array.slice()
    const shut=1.147+.374*timing(p)+.076
    h.blink(shut)
    const closed=pos.slice()
    assert.notDeepEqual(closed,start)
    reshape(neutralForm)
    reshape({...mix(headForm,15),iris:'hazelEye'})
    assert.deepEqual(pos,closed,'editing preserves a closed blink')
    assert.deepEqual(g.attributes.normal.array,normals,'blink does not bake shadows')
    for(let t=0;t<6;t+=.033)h.blink(t)
    h.blink(0)
    assert.deepEqual(pos,start,'blink restoration')
    reshape(neutralForm)
    assert.deepEqual(g.attributes.color.array,initial)
    assert.deepEqual(pos,base)
    h.dispose()
  }
})

test('joint corrections are symmetric, bounded and vanish with a straight limb',()=>{
  const a=new Vector3(0,1,0),b=new Vector3(),c=new Vector3(0,-1,0)
  assert.equal(bendWeight(a,b,c),0)
  assert.equal(bendWeight(a,a,c),0)
  let last=0
  for(let i=0;i<=180;i++){
    const angle=i*Math.PI/180
    c.set(Math.sin(angle),-Math.cos(angle),0)
    const v=bendWeight(a,b,c)
    assert.ok(Number.isFinite(v)&&v>=last&&v<=1)
    assert.equal(v,bendWeight(c,b,a))
    last=v
  }
  assert.equal(last,1)
})

test('collar uploads cover every changed float, including a blink or a form edit between draws',()=>{
  for(const model of ['male','female']){
    const p=profile({model,face:'five'}),rig=gnmFace(new Group(),p)
    const {position,normal}=rig.face.geometry.attributes
    const head=new Group(),torso=new Group()
    head.position.y=.65
    const copies=new Map()
    const upload=sparse=>{
      for(const a of [position,normal]){
        if(!copies.has(a))copies.set(a,a.array.slice())
        const gpu=copies.get(a)
        if(sparse){
          assert.ok(a.updateRanges.length>0&&a.updateRanges.length<48)
          assert.ok(a.updateRanges.reduce((n,r)=>n+r.count,0)<a.array.length*.55)
        }
        if(!a.updateRanges.length)gpu.set(a.array)
        for(const {start,count} of a.updateRanges)gpu.set(a.array.subarray(start,start+count),start)
        assert.deepEqual(gpu,a.array)
        a.clearUpdateRanges()
        a.onUploadCallback()
      }
    }
    rig.neckPose(head,torso)
    upload(false)
    head.rotation.x=-.23
    rig.neckPose(head,torso)
    upload(true)
    for(let i=0;i<25;i++){
      head.rotation.y=.015*i
      rig.neckPose(head,torso)
    }
    upload(true)
    rig.neckPose(head,torso)
    rig.blink(1.147+.374*timing(p)+.076)
    assert.equal(position.updateRanges.length,0)
    upload(false)
    rig.neckPose(head,torso)
    rig.reshape({...p,cheeks:65})
    rig.neckPose(head,torso)
    upload(false)
    rig.blink(0)
    rig.neckPose(head,torso,true)
    upload(false)
    rig.dispose()
  }
})
