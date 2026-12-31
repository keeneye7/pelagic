// SPDX-License-Identifier: MIT
import {test} from 'node:test'
import {strict as a} from 'node:assert'
import {Color,Group,ShaderLib,Vector2,Vector3} from 'three'
import {prepare} from '../tools/korea/people/export.mjs'
import {stripCheck} from '../tools/korea/people/strap.mjs'
import {lockCheck} from '../tools/korea/people/locks.mjs'
import {Actor} from '../src/korea/people/index.js'
import {expedition} from '../src/korea/journey.js'
import {bendWeight} from '../src/jointForm.js'
import {sling} from '../src/korea/people/sling.js'

test('Both sleeves track the actual arm solves in actor space, independent of render passes',async()=>{
  await prepare()
  const root=new Group()
  const fan=new Actor(root).set('fan',1,{cheer:'wave',clothes:'jacket'})
  const filming=new Actor(root).set('fan',1,{cheer:'video',clothes:'jacket'})
  const mat=fan.rig.suit.mesh.material
  const state=mat.userData.elbows
  const shader={...ShaderLib.standard,uniforms:{}}
  mat.onBeforeCompile(shader)
  a.equal(shader.uniforms.elbowFlex,state)
  a.notEqual(state,filming.rig.suit.mesh.material.userData.elbows)
  a.match(shader.fragmentShader,/elbowFlex\.y/)
  a.match(shader.fragmentShader,/dFdx\(relief\)/)
  const saved=new Vector2()
  let separation=0
  for(let i=0;i<24;i++){
    const p=fan.update({time:i/6,phase:i*Math.PI/12,crowd:true})
    const {x,y}=state.value
    for(const {side,shoulder,elbow,hand} of p.legs){
      a.equal(side===1?y:x,bendWeight(shoulder,elbow,hand))
    }
    separation=Math.max(separation,Math.abs(x-y))
    saved.copy(state.value)
    filming.update({time:i/4,phase:i*Math.PI/12,crowd:true})
    a.ok(saved.equals(state.value))
  }
  a.ok(separation>.61)
  fan.dispose();filming.dispose()
})

test('The sleeve pressure does not allocate stage materials on sport or compact actors',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  for(const [role,clothes,compact] of [['road','sport',false],['city','jacket',true],['walk','tee',true]]){
    actor.set(role,1,{clothes,compact})
    actor.update({time:1,phase:.2})
    a.equal(actor.rig.suit.mesh.material.userData.elbows,undefined)
  }
  actor.dispose()
})

test('A windbreaker keeps long sleeves and the same identity with adjustable short hems and a crossbody',async()=>{
  await prepare()
  const root=new Group(),actor=new Actor(root)
  const clothes={clothes:'windbreaker',accessory:'sling',shorts:'graphite',inseam:'midCut'}
  const plan=expedition({profiles:{1:clothes,12:{clothes:'jacket',accessory:'bag'}}})
  a.deepEqual(expedition(JSON.parse(JSON.stringify(plan))).profiles,plan.profiles)
  a.deepEqual(plan.profiles[1],clothes)
  try{
    for(const id of [1,12]){
      const band=(options,level,material)=>{
        actor.set('city',id,options)
        const shirt=actor.rig.suit.mesh
        const {cutPoint:p,color:c,zones:z,fabric}=shirt.geometry.attributes
        const code={...ShaderLib.standard,uniforms:{}}
        shirt.material.onBeforeCompile(code)
        a.equal(code.uniforms.windShell.value,1)
        const tint=new Color(actor.person.palette[material])
        let samples=0
        for(let i=0;i<p.count;i++){
          if(z.getX(i)>=.38||Math.abs(level-p.getY(i))>=.015)continue
          const shade=.21+.79*fabric.getY(i)
          a.ok(Math.abs(c.getX(i)-tint.r*shade)<1e-6)
          a.ok(Math.abs(c.getY(i)-tint.g*shade)<1e-6)
          a.ok(Math.abs(c.getZ(i)-tint.b*shade)<1e-6)
          samples++
        }
        a.ok(samples>0)
      }
      const who=actor.set('city',id,plan.profiles[12]).person.identity
      band(plan.profiles[12],-.46,'trim')
      band(plan.profiles[1],-.46,'skin')
      a.deepEqual(actor.person.identity,who)
      a.ok(actor.root.getObjectByName('Sling'))
      band({...clothes,inseam:'bibCut'},-.248,'trim')
      band({...clothes,inseam:'shortCut'},-.248,'skin')
    }
  }finally{actor.dispose()}
})

test('Fitted slings stay outside both lifted shoulders, the turn to film, and a standing pedal stroke',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  try{
    for(const [role,id,phase,extra] of [['city',8,1.22,{}],['fan',14,Math.PI/8,{cheer:'both',compact:true}],
      ['fan',14,1.49,{height:150,weight:125,cheer:'photo'}],['walk',1,3.09,{}],['road',8,5*Math.PI/8,{}]]){
      actor.set(role,id,{clothes:'windbreaker',accessory:'sling',...extra})
      const band=actor.root.getObjectByName('Sling'),check=stripCheck(actor)
      const points=band.geometry.attributes.position
      const rest=points.array.slice()
      for(const lean of [-.35,.35]){
        const pose=actor.update({phase,lean,rpm:84,watts:370,rider:new Vector3(4,1.19,-1.54)})
        if(extra.cheer==='photo')a.ok(pose.attention.pan<-.3)
        const result=check()
        a.equal(result.failures,0,role+' '+JSON.stringify(result))
        a.ok(result.count>100&&result.mm>0)
        a.deepEqual(points.array,rest)
        a.equal(points.version,0)
      }
    }
  }finally{actor.dispose()}
})

test('Crossbody fitting after a role change or a crowd promotion is reproducible',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  const options={accessory:'sling',cheer:'both',behavior:'calm',clothes:'jacket'}
  const fit=opts=>{
    actor.set('fan',14,opts)
    return actor.root.getObjectByName('Sling').geometry.attributes.position.array.slice()
  }
  try{
    const first=fit(options)
    actor.update({time:11.3,phase:1.4})
    const active=fit({...options,behavior:'spirited'})
    a.notDeepEqual(first,active)
    actor.set('city',2,{compact:true})
    actor.update({time:41})
    a.deepEqual(active,fit({...options,behavior:'spirited'}))
    a.deepEqual(first,fit(options))
  }finally{actor.dispose()}
})

test('Street clothes carry the selected lower colour and continuous cuff height across pose changes',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  try{
    for(const [role,clothes,style,cut] of [
      ['city','windbreaker','stroll',-.193],['fan','jacket','stroll',-.751],
      ['walk','skirt','photo',-.187],['low','skirt','stroll',-.317],
      ['walk','casual','run',-.251],['walk','jacket','run',-.751]
    ]){
      actor.set(role,8,{clothes,walkStyle:style,shorts:'graphite',inseam:'shortCut'})
      const shirt=actor.rig.suit.mesh
      const shader={...ShaderLib.standard,uniforms:{}}
      shirt.material.onBeforeCompile(shader)
      const {cutHeight,lowerDye}=shader.uniforms
      a.equal(cutHeight.value,cut)
      const tint=new Color(actor.person.palette.trim)
      a.ok(lowerDye.value.equals(tint))
      const {cutPoint:p,position,zones:z,color:c,fabric}=shirt.geometry.attributes
      const base=p.array.slice()
      let mask=0
      for(let i=0;i<position.count;i++){
        if(z.getX(i)>.12)continue
        const y=p.getY(i)-cut
        if(y<-.015&&y>-.04)mask|=1
        if(y>.06&&y<.09){
          a.ok(Math.abs(c.getY(i)-tint.g*(.21+.79*fabric.getY(i)))<1e-6)
          mask|=2
        }
      }
      a.equal(mask,3,role+' '+clothes)
      actor.update({time:4.8,phase:3.14,watts:300,rpm:90})
      a.deepEqual(p.array,base)
      a.equal(cutHeight.value,cut)
      a.ok(lowerDye.value.equals(tint))
    }
  }finally{actor.dispose()}
})

test('Turning the bag exposes the reverse of the strap, with consistent face winding in all three geometries',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  const far=sling(null,null,true).geometry()
  try{
    for(const [compact,budget] of [[false,1850],[true,550],[null,340]]){
      const geo=compact===null?far:
        actor.set('city',8,{compact,clothes:'windbreaker',accessory:'sling'}).root.getObjectByName('Sling').geometry
      const {position:p,normal:n}=geo.attributes
      const v=(attr,i)=>new Vector3().fromBufferAttribute(attr,geo.index.getX(i))
      a.ok(geo.index.count/3<=budget)
      a.equal(geo.groups.length,0)
      for(let i=0;i<geo.index.count;i+=3){
        const first=v(p,i)
        const cross=v(p,i+1).sub(first).cross(v(p,i+2).sub(first))
        const normal=v(n,i).add(v(n,i+1)).add(v(n,i+2))
        a.ok(cross.length()>1e-9)
        a.ok(cross.normalize().dot(normal.normalize())>.5)
      }
      if(compact===null)continue
      const rows=compact?28:48
      for(let j=0;j<rows;j++)for(const k of [0,1]){
        const inner=rows*6+2*j+k,outer=j*6+k*5
        const pos=i=>new Vector3().fromBufferAttribute(p,i)
        const dir=i=>new Vector3().fromBufferAttribute(n,i)
        a.deepEqual(pos(inner),pos(outer))
        a.ok(dir(inner).dot(dir(outer))<-.9999)
      }
    }
  }finally{actor.dispose();far.dispose()}
})

test('The unhelmeted long waves keep one moving shoulder and one light aperture in both passes',async()=>{
  await prepare()
  const root=new Group(),actor=new Actor(root).set('road',-1,{helmet:'none',visor:'clearView',hair:'wave'})
  const mesh=root.getObjectByName('Shoulder waves')
  const {position,lockLight}=mesh.geometry.attributes
  a.ok(lockLight.normalized&&lockLight.count===position.count)
  a.ok(lockLight.array.some(v=>v<230))
  const shaders=[mesh.material,mesh.customDepthMaterial].map(m=>{
    const shader={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <morphtarget_vertex>',fragmentShader:''}
    m.onBeforeCompile(shader)
    a.match(shader.vertexShader,/transformed\+=breeze\(position\)/)
    a.match(shader.vertexShader,/freeLock\(position\)/)
    a.match(shader.vertexShader,/backLock\(position\)/)
    a.doesNotMatch(shader.vertexShader,/elsetransformed/)
    return shader
  })
  a.equal(mesh.material.defines.KR_HAIR,1)
  a.match(shaders[0].vertexShader,/apertureHair=lockLight/)
  const [lit,shadow]=shaders.map(s=>s.uniforms)
  for(const name of ['rearEnd','frontStart','fromChest','swing','proportions'])a.equal(lit[name],shadow[name])
  const sample=time=>{
    actor.update({time})
    const result=[]
    for(let i=0;i<lit.rearEnd.value;i+=941)result.push(...mesh.getVertexPosition(i,new Vector3()).toArray())
    for(let i=lit.frontStart.value;i<position.count;i+=347){
      result.push(...mesh.getVertexPosition(i,new Vector3()).toArray())
    }
    a.ok(result.length&&result.every(Number.isFinite))
    return result
  }
  const earlier=sample(.24)
  a.notDeepEqual(sample(1.78),earlier)
  a.deepEqual(sample(.24),earlier)
  let disposed=0
  for(const m of [mesh.material,mesh.customDepthMaterial])m.addEventListener('dispose',()=>disposed++)
  actor.dispose()
  a.equal(disposed,2)
})

test('The back locks clear the moving torso in a tuck, an upright wave and a reclined seat',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  try{
    for(const [id,role,opts] of [[-1,'road',{posture:'race'}],[10,'road',{}],[22,'fan',{cheer:'both'}],
      [-1,'low',{posture:'relaxed'}],[22,'walk',{walkStyle:'run'}],[10,'city',{posture:'balanced'}]]){
      actor.set(role,id,{...opts,helmet:'none',accessory:'none',visor:'clearView'})
      for(const time of [1.78,3.43]){
        actor.update({time,lean:.31,watts:370,rider:new Vector3(4,1.25,-2)})
        const m=lockCheck(actor,43)
        a.ok(m.samples>600)
        a.equal(m.buried,0,JSON.stringify({id,role,time,m}))
        a.ok(m.mm>0&&m.mm<40)
      }
    }
  }finally{actor.dispose()}
})
