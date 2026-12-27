import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {shadeCrowns} from '../src/woodland.js'
import {TyreContact} from '../src/tyres.js'

test('Shelter is applied down-sun, across separate draws, independently of planting order',()=>{
  const fir=(x,z)=>[x,2,z,12,16,12,1,0,0,0]
  const a=fir(-4,-2),b=fir(2,1),c=fir(20,25)
  const clusters=[{kind:'near',records:[a,c]},{kind:'trees',records:[b]}]
  shadeCrowns(clusters)
  assert.equal(a[10],0)
  assert.ok(b[10]>.6)
  assert.ok(a[11]>0&&b[11]>0)
  assert.equal(c[10]+c[11],0)
  const initial=JSON.stringify([a,b,c])
  shadeCrowns(clusters.reverse())
  assert.equal(JSON.stringify([a,b,c]),initial)
})

test('Contact follows the wheelbase through roll and slope and disappears in flight or when hidden',()=>{
  const root=new Group(),state={root,grounded:true,road:{body:{visible:true}}}
  root.position.set(60,305,12)
  root.rotation.set(-.13,2.8,.58,'YXZ')
  const patch=new TyreContact()
  patch.set(state)
  assert.ok(Math.abs(patch.front.distanceTo(patch.rear)-1.095)<1e-8)
  assert.ok(Math.abs(root.position.distanceTo(patch.front)-.557)<1e-8)
  state.road.body.visible=false;patch.set(state)
  assert.ok(Math.abs(patch.front.distanceTo(patch.rear)-1.166)<1e-8)
  state.grounded=false;patch.set(state)
  assert.ok(patch.rear.y< -20000)
  state.grounded=true;root.visible=false;patch.set(state)
  assert.ok(patch.front.y< -20000)
})
