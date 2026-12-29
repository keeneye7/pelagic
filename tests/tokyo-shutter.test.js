import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {buildSync} from 'esbuild'
import {Object3D,PerspectiveCamera,Scene,Vector3} from 'three'

// Resolve the optical pass's binary atmosphere LUT as the player does.
// No browser or GPU is needed to test the material and live pose bindings.
const {outputFiles}=buildSync({
  entryPoints:[fileURLToPath(new URL('../src/atmosphere.js',import.meta.url))],
  bundle:true,format:'esm',platform:'node',write:false,loader:{'.bin':'dataurl'}
})
const {Optics,lighting}=await import('data:text/javascript;base64,'+
  Buffer.from(outputFiles[0].contents).toString('base64'))

function camera(){
  const ren={extensions:{has:()=>false}}
  const optics=new Optics(ren,new PerspectiveCamera(),new Scene(),lighting(),new Uint8Array())
  const bike=()=>({root:new Object3D(),grounded:true,road:{body:{visible:true}}})
  optics.hero=bike();optics.friend=bike()
  return optics
}

test('Only Tokyo opts into the tracked finish and reduced motion bypasses it',()=>{
  const o=camera(),ride={route:{mode:'tokyo'},speed:9,guide:{speed:10}}
  const base=o.finalPass(null,true),motion=o.finalPass(ride,true)
  assert.notEqual(motion,base)
  assert.equal(base.material.defines.TRACK_RIDERS,undefined)
  assert.equal(motion.material.defines.TRACK_RIDERS,1)
  assert.equal(motion.material.uniforms,base.material.uniforms)
  assert.equal(motion.material.uniforms.zbuf.value,o.main.depthTexture)
  assert.equal(o.finalPass(ride,false),base)
  for(const mode of ['nyc','seoul','surf','sky','bernard']){
    ride.route.mode=mode
    assert.equal(o.finalPass(ride,true),base)
  }
  ride.route.mode='tokyo'
  assert.equal(o.finalPass(ride,true),motion)
})

test('Each Tokyo rider has a separate speed, bank and pair of wheel contacts',()=>{
  const o=camera(),ride={route:{mode:'tokyo'},speed:10,guide:{speed:4}}
  const {riderSpeed,riderUp,tread}=o.finalPass(ride,true).material.uniforms
  assert.deepEqual(riderSpeed.value.toArray(),[10,4])
  o.hero.root.rotation.z=.16
  o.friend.root.rotation.z=-.42
  ride.speed=0;ride.guide.speed=9
  o.finalPass(ride,true)
  assert.deepEqual(riderSpeed.value.toArray(),[0,9])
  for(const [n,bike] of [o.hero,o.friend].entries()){
    assert.ok(riderUp.value[n].distanceTo(new Vector3(0,1,0).applyQuaternion(bike.root.quaternion))<1e-7)
    o.tyres[n].set(bike)
    assert.ok(tread.value[n*2].distanceTo(tread.value[n*2+1])>1)
  }
  o.friend.root.visible=false;o.tyres[1].set(o.friend)
  assert.deepEqual(tread.value.map(p=>p.y),[0,0,-32000,-32000])
  o.hero.grounded=false;o.tyres[0].set(o.hero)
  assert.ok(tread.value.every(p=>p.y===-32000))
})
