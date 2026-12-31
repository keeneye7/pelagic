// SPDX-License-Identifier: MIT
import {strict as a} from 'node:assert'
import test from 'node:test'
import * as T from 'three'
import {armSurface,CockpitArms} from '../src/korea/arms.js'
import {tones} from '../src/fit.js'

function sample(){
  const g=new T.CylinderGeometry(.034,.045,1,48,16,true).translate(0,.5,0)
  const p=g.attributes.position,c=new Float32Array(p.count*3).fill(.41)
  for(let i=0;i<p.count;i++){
    if(g.attributes.uv.getX(i)===.25)c[3*i]=.05
  }
  g.setAttribute('color',new T.BufferAttribute(c,3))
  return g
}
test('The bare forearm has no jersey seam. Source colour, wrist ring and bone length are unchanged',()=>{
  const src=sample(),{position:base,color:paint}=src.attributes
  const srcCopy=base.array.slice()
  const next=armSurface(src,tones.honey)
  const {position:p,color:c,normal:n}=next.attributes
  a.equal(base.count,p.count)
  for(let i=0;i<p.count;i++){
    a.equal(p.getY(i),base.getY(i))
    if(base.getY(i)>.89)for(const ch of ['getX','getY','getZ']){
      a.equal(p[ch](i),base[ch](i))
      a.equal(c[ch](i),paint[ch](i))
    }
    if(i%49===0){
      for(const ch of ['getX','getY','getZ'])a.equal(n[ch](i),n[ch](i+48))
    }
  }
  const seam=49*8+12
  a.ok(Math.abs(c.getX(seam)-c.getX(seam+1))<.002)
  a.ok(Math.abs(paint.getX(seam)-paint.getX(seam+1))>.3)
  a.deepEqual(base.array,srcCopy)
  next.dispose();src.dispose()
})
test('A failed cockpit render restores both shared arms, excludes sleeves and releases only owned data',()=>{
  const src=sample(),mat=new T.MeshStandardMaterial()
  mat.customProgramCacheKey=()=> 'road-skin'
  const hero={limbs:[-1,1].map(side=>({side,forearm:new T.Mesh(src,mat)})),profile:{skin:'rose'},layer:0}
  const arms=new CockpitArms()
  let count=0
  src.addEventListener('dispose',()=>count++)
  mat.addEventListener('dispose',()=>count++)
  a.throws(()=>{
    try{
      arms.bind(hero)
      a.equal(arms.bound.length,2)
      a.ok(hero.limbs.every(o=>o.forearm.geometry===arms.geometry))
      throw Error('isolated failure')
    }finally{arms.restore()}
  },/isolated failure/)
  a.ok(hero.limbs.every(o=>o.forearm.geometry===src&&o.forearm.material===mat))
  const g=arms.geometry
  arms.bind(hero)
  a.equal(arms.geometry,g)
  arms.restore()
  hero.layer=1
  arms.bind(hero)
  a.equal(arms.bound.length,0)
  g.addEventListener('dispose',()=>count++)
  arms.material.addEventListener('dispose',()=>count++)
  arms.dispose()
  a.equal(count,2)
  src.dispose();mat.dispose()
})
