// SPDX-License-Identifier: MIT
import test from 'node:test'
import {strict as a} from 'node:assert'
import {Mesh,PlaneGeometry,ShaderMaterial,Group,Vector3} from 'three'
import {persona} from '../src/korea/people/identity.js'
import {rig} from '../src/korea/people/motion.js'
import {bikeUniforms,trackWheels} from '../src/korea/shutter.js'
import {coat,removeCoat} from '../src/korea/lens.js'
import {riderShutter} from '../src/shutter.js'

function cycle(role,height=179){
  const root=new Group(),layer=new Group()
  root.add(layer)
  root.position.set(1.39,40.4,242.3)
  root.rotation.set(.1,-.41,-.27,'YXZ')
  layer.rotation.z=.058
  root.updateMatrixWorld()
  return {root,layer,person:persona(role,4,{height,posture:'dance'})}
}
function environment(){
  const hero={root:new Group(),grounded:true}
  return {standard:true,g:{hero,level:2,reduced:false},traffic:{near:[],visible:[]}}
}
test('Projected rear and front hubs agree with the posed road, low and step-through bikes',()=>{
  const u=bikeUniforms(),world=environment()
  world.standard=false
  for(const role of ['road','city','low'])for(const height of [150,205]){
    const actor=world.actor=cycle(role,height)
    const {rear,front}=rig(actor.person)
    trackWheels(u,world,{speed:7.65})
    const up=u.krUpright.value[0]
    a.equal(up.w,7.65)
    for(const [anchor,hub] of [[u.krRear.value[0],rear],[u.krFront.value[0],front]]){
      const actual=new Vector3().copy(anchor).addScaledVector(up,anchor.w)
      a.equal(anchor.w,hub.y)
      a.ok(actual.distanceTo(actor.layer.localToWorld(hub.clone()))<1e-11)
    }
    if(role==='low')a.ok(front.y<rear.y)
  }
})
test('The second shutter follows a visible oncoming bike, then clears both tracks when hidden',()=>{
  const u=bikeUniforms(),world=environment()
  const roles=['walk','low','city','road','fan']
  world.traffic.near=roles.map((role,uid)=>({uid,rig:cycle(role),lastAlpha:uid===3?.32:.88}))
  world.traffic.visible=roles.map((_,uid)=>({uid,distance:[2,9,12,3,5][uid],v:-3.71}))
  trackWheels(u,world,{speed:10.64})
  a.deepEqual(u.krUpright.value.map(v=>v.w),[10.64,3.71])
  a.deepEqual(u.krFront.value.map(v=>v.w),[.355,.225])
  world.traffic.near[1].rig.root.visible=false
  trackWheels(u,world,{speed:10.64})
  a.equal(u.krRear.value[1].w,.343)
  world.traffic.visible=[]
  world.g.hero.grounded=false
  trackWheels(u,world,{speed:0})
  for(const name of ['krRear','krFront','krUpright'])a.ok(u[name].value.every(v=>v.w===0))
})
test('Reduced motion and low tiers use the untracked pass, keeping Tokyo materials and uniforms untouched',()=>{
  const world=environment(),ride={speed:8.47}
  const fragmentShader=riderShutter+'\nvec3 base(vec2 uv){color=expose(color,uv);color=mix(color,vec3(.814,.851,.902),liftFade);}'
  const opt={U:{},finish:new Mesh(new PlaneGeometry(),new ShaderMaterial({fragmentShader}))}
  coat(opt,world,ride)
  const pass=opt.koreaFinish.material
  a.equal(pass.defines.TRACK_RIDERS,1)
  a.match(pass.fragmentShader,/krSubject/)
  a.equal(pass.uniforms.krUpright.value[0].w,ride.speed)
  const version=pass.version
  coat(opt,world,ride)
  a.equal(pass.version,version)
  world.g.reduced=true
  coat(opt,world,ride)
  a.equal(pass.defines.TRACK_RIDERS,undefined)
  world.g.reduced=false
  world.g.level=1
  coat(opt,world,ride)
  a.equal(pass.defines.TRACK_RIDERS,undefined)
  world.g.level=3
  coat(opt,world,ride)
  a.equal(pass.defines.TRACK_RIDERS,1)
  a.deepEqual(opt.U,{})
  a.equal(opt.finish.material.fragmentShader,fragmentShader)
  removeCoat(opt)
  opt.finish.geometry.dispose();opt.finish.material.dispose()
})
