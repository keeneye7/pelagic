// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Group,Matrix4,Quaternion,Vector3} from 'three'
import {helmetStyle} from '../src/fit.js'
import {Actor} from '../src/korea/people/actor.js'
import {personalItems} from '../src/korea/people/attire.js'
import {Batch} from '../src/korea/people/batch.js'
import {castRoles,persona} from '../src/korea/people/identity.js'
import {photoLoop,solve} from '../src/korea/people/motion.js'
import {prepare} from '../tools/korea/people/export.mjs'

const phoneSize=new Vector3(.146,.078,.015)

// Match the original wrist-anchored phone on the detailed rig, including
// the way it is put away, before comparing the instanced transforms.
function checkPhone(a,times){
  const batch=new Batch(new Group(),true)
  batch.anchor.makeRotationY(.81).setPosition(3,1,-9)
  const props=[false,true].map(simple=>{
    const root=new Group()
    const move=personalItems(a,root,new Group(),new Group(),simple)
    return {move,phone:root.getObjectByName('Signal')}
  })
  for(const time of times){
    const p=solve(a,{time,rider:new Vector3(-2,1.2,-3.5)})
    const [left,right]=p.legs.map(l=>l.hand.clone())
    const expected=left.clone().lerp(right,.5),rotation=new Quaternion()
    const offset=new Vector3(0,.062,-.034)
    if(a.walk){
      const blend=1-p.raise
      expected.add(offset).lerp(right,blend)
        .addScaledVector(right.clone().sub(p.legs[1].elbow),blend*.227)
      rotation.setFromEuler(new Euler(-.05+blend*1.35,0,.12*blend))
    }else{
      rotation.setFromEuler(new Euler(p.phone.tilt,p.phone.pan,0,'YXZ'))
      expected.add(offset.applyQuaternion(rotation))
    }
    const matrix=new Matrix4().compose(expected,rotation,phoneSize).premultiply(batch.anchor)
    for(const {move,phone} of props){
      move(p)
      assert.deepEqual(phone.position,expected)
      assert.deepEqual(phone.quaternion.toArray(),rotation.toArray())
    }
    for(const mid of [false,true]){
      batch.begin()
      batch.pose(a,p,mid)
      batch.finish()
      const boxes=batch.draw.get('box')
      assert.equal(boxes?.count,1)
      const instanced=new Matrix4()
      boxes.getMatrixAt(0,instanced)
      matrix.elements.forEach((n,j)=>assert(Math.abs(n-instanced.elements[j])<1e-6))
    }
    assert.deepEqual(p.legs[0].hand,left)
    assert.deepEqual(p.legs[1].hand,right)
  }
  for(const {phone} of props)phone.geometry.dispose()
  batch.dispose()
}

test('Photography walkers carry one phone from the right hand through capture and back at every LOD',()=>{
  for(const [id,height,walkSpeed] of [[4,150,.6],[1,205,3.6]]){
    const a=persona('walk',id,{walkStyle:'photo',accessory:'none',height,walkSpeed})
    const {brake,duration}=photoLoop(a)
    checkPhone(a,[0,...[-.05,0,.25,.5,1,2,3.5,3.9,4].map(t=>brake+t),duration])
  }
})

test('The photographer and videographer retain the original camera pan and tilt across LODs',()=>{
  for(const cheer of ['photo','video'])
    checkPhone(persona('fan',3,{cheer,accessory:'none'}),[0,1.11,2.77])
  const batch=new Batch(new Group())
  const filming=persona('fan',3,{cheer:'video'})
  batch.pose(filming,solve(filming,{bindPhone:true}))
  assert.equal(batch.draw.get('box').count,1)
  for(const a of [persona('walk',4,{walkStyle:'stroll'}),persona('fan',1,{cheer:'wave'})]){
    batch.begin()
    batch.pose(a,solve(a))
    assert.equal(batch.draw.get('box')?.count??0,0)
  }
  batch.dispose()
})

test('A bun stays tied on the compact and instanced cyclist, and removing the helmet restores long hair',async()=>{
  await prepare()
  const actor=new Actor(new Group()),batch=new Batch(new Group())
  const sample=(helmet,helmetHair)=>{
    const a=persona('road',6,{hair:'cascade',helmet,helmetHair})
    actor.adopt(a,true)
    batch.begin()
    batch.pose(a,actor.update({time:.2}))
    const tail=actor.rig.head.getObjectByName('Tail')
    assert.equal(!!tail,!!batch.draw.get('tail')?.count)
    assert.equal(a.gear.hair,'cascade')
    if(!tail)return 0
    tail.geometry.computeBoundingBox()
    return tail.geometry.boundingBox.getSize(new Vector3()).y
  }
  const loose=sample('none','bun')
  assert(loose>.23)
  for(const helmet of ['vent','urban']){
    assert.equal(sample(helmet,'bun'),0)
    assert.equal(sample(helmet,'sameHair'),loose)
    assert(sample(helmet,'plait')>loose)
  }
  actor.dispose()
  batch.dispose()
  for(let id=0;id<24;id++)for(const role of castRoles){
    const {gear,fit}=persona(role,id)
    if(gear.helmet!=='none')assert.equal(gear.hair,helmetStyle(fit))
  }
})
