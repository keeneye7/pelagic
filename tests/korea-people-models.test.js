import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {BufferAttribute,BufferGeometry,Group,PerspectiveCamera,ShaderLib,Vector3} from 'three'
import {ribbonNormals} from '../src/groom.js'
import {prepare} from '../tools/korea/people/export.mjs'
import {Actor,Traffic,loadModel,persona,rig} from '../src/korea/people/index.js'
import {filename} from '../src/korea/people/model.js'
import {contact} from '../src/korea/people/stride.js'
import {surfaces} from '../src/riderData.js'
import {entranceCover} from '../src/korea/people/population.js'
import {screenSample} from '../src/korea/people/batch.js'
import {wristRims,gripFrame} from '../src/korea/people/streetHands.js'

const directory=new URL('../public/korea/models/people/',import.meta.url)
const source=path=>readFile(new URL(path,directory))
const near=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps,a+' vs '+b)
const v=(...p)=>new Vector3(...p)

test('The 120 portable animations are self-contained, validated and complete',async()=>{
  const rows=JSON.parse(await source('catalog.json'))
  const paths=new Set()
  for(const row of rows){
    const {file,id,role}=row
    const person=persona(role,id)
    assert.equal(file,filename(role,id))
    paths.add(file)
    const bytes=await source(file)
    assert.equal(bytes.length,row.bytes)
    assert.equal(createHash('sha256').update(bytes).digest('hex'),row.sha256)
    const gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
    assert.equal(gltf.asset.version,'2.0')
    assert.deepEqual(gltf.scenes[0].extras.name,person.name)
    assert.equal(gltf.scenes[0].extras.role,role)
    assert.equal(gltf.scenes[0].extras.id,id)
    assert.deepEqual(gltf.scenes[0].extras.identity,person.identity)
    assert.deepEqual(gltf.scenes[0].extras.motion,person.motion)
    assert.deepEqual(gltf.scenes[0].extras.gear,person.gear)
    assert.equal(gltf.nodes.some(n=>n.name==='Wrap'&&n.skin===0),person.gear.clothes==='skirt')
    assert(!gltf.buffers[0].uri)
    assert.equal(gltf.skins[0].joints.length,15)
    assert.equal(gltf.animations.length,1)
    const animation=gltf.animations[0]
    const channels=new Set(animation.channels.map(c=>gltf.nodes[c.target.node].name))
    for(const name of ['Pelvis','ArmR','ArmL','ShinL','ShinR','Jersey','Portrait'])assert(channels.has(name))
    for(const name of ['Crank','Pedal_R','Front','Rear'])assert.equal(channels.has(name),!person.foot)
    if(person.walk)assert.match(gltf.asset.copyright,/mocap\.cs\.cmu\.edu/)
    if(person.walk&&person.motion.walkStyle==='photo'){
      assert(row.frames>160&&channels.has('Signal'))
    }
    assert.equal(row.numWarnings+row.numErrors,0)
    assert(row.maxTransformError<.00005&&row.frames>=49)
  }
  assert.equal(paths.size,120)
})

test('Shared exchange meshes animate through independent SkeletonUtils clones',async()=>{
  const root=new Group()
  for(const role of ['road','city','low','walk','fan']){
    const bytes=await source(filename(role,4))
    const model=await loadModel(role,4,{bytes})
    const first=model.instantiate(root),other=model.instantiate(root,model.animation.duration*.27)
    const a=first.root.getObjectByName('Jersey'),b=other.root.getObjectByName('Jersey')
    assert(a.isSkinnedMesh&&b.isSkinnedMesh)
    assert.equal(a.geometry,b.geometry)
    assert.equal(a.material,b.material)
    assert.notEqual(a.skeleton,b.skeleton)
    const fore=other.root.getObjectByName('ForearmL')
    const untouched=fore.matrixWorld.clone()
    assert(!first.root.getObjectByName('ForearmL').matrixWorld.equals(untouched))
    first.sample(model.animation.duration*.45)
    assert(untouched.equals(fore.matrixWorld))
    first.dispose()
    assert.equal(root.children.length,1)
    model.dispose();model.dispose()
    assert.equal(root.children.length,0)
    assert.throws(()=>model.instantiate(),/disposed/)
  }
  const valid=await source(filename('city',7))
  await assert.rejects(()=>loadModel('city',7,{bytes:valid.subarray(0,99)}),/Invalid/)
  await assert.rejects(()=>loadModel('low',7,{bytes:valid}),/Mismatched/)
  await assert.rejects(()=>loadModel('city',8,{bytes:valid}),/Mismatched/)
  assert.throws(()=>filename('..',0),RangeError)
})

test('The fallback upgrades to the live Yuna body without moving either pedal or the camera',async()=>{
  const scene=new Group(),actor=new Actor(scene)
  const options={posture:'dance',studioFabric:'satin',studioSupport:72,studioRound:false,accessory:'watch'}
  const input={time:2.23,travel:25.82,crank:1.933}
  actor.set('road',-1,options).setFirst(true)
  const before=actor.update(input)
  assert.equal(actor.loaded,false)
  const estimated=actor.eyes()
  await prepare()
  const after=actor.update(input)
  assert(actor.loaded&&actor.rig.suit.mesh.isSkinnedMesh)
  assert.equal(actor.rig.profile.studioFabric,'satin')
  assert.equal(actor.rig.profile.studioSupport,72)
  assert.equal(actor.rig.suit.mesh.skeleton.bones.length,15)
  assert.equal(actor.rig.facial.face.material.colorWrite,false)
  assert.equal(actor.rig.suit.mesh.material.colorWrite,true)
  assert.equal(actor.model.getObjectByName('Grip_R').getObjectByName('Hood, tape and glove').material.colorWrite,true)
  assert(actor.eyes().distanceTo(estimated)<.02)
  assert(actor.eyes().distanceTo(after.head)<.17)
  for(const [i,l] of after.legs.entries())near(l.pin.distanceTo(before.legs[i].pin),0)
  actor.setFirst(false)
  assert.equal(actor.rig.facial.face.material.colorWrite,true)
  assert(actor.model.getObjectByName('Watch'))
  actor.dispose()
  assert.equal(scene.children.length,0)
})

test('Actual crank, hands, wheels, cleats and platform stay together on all three detailed bikes',async()=>{
  await prepare()
  const root=new Group(),actor=new Actor(root)
  for(const [i,role] of ['road','city','low'].entries()){
    actor.set(role,i,{height:191,helmet:'none',visor:'shade',accessory:'bag'})
    const g=rig(actor.person)
    for(const crank of [0,1.28,Math.PI,5.92]){
      const travel=9.51
      const p=actor.update({crank,travel,time:3.56})
      const {cycle,rig:body}=actor
      assert(body.suit.mesh.isSkinnedMesh)
      assert.equal(cycle.frame.parent.name,'Cycle_'+role)
      assert(body.torso.getObjectByName('Carry'))
      near(cycle.front.rotation.x,-travel/g.front.y)
      near(cycle.rear.rotation.x,-travel/g.rear.y)
      near(cycle.crank.rotation.x,-crank)
      for(const [j,leg] of p.legs.entries()){
        const spindle=v(leg.side*g.axle,0,-leg.side*g.arm)
          .applyQuaternion(cycle.crank.quaternion).add(cycle.crank.position)
        near(spindle.distanceTo(leg.pin),0)
        const pedal=cycle.pedals[j],shoe=body.shoes[j]
        const cleat=v(0,-.075,-.069).multiply(shoe.scale).applyQuaternion(shoe.quaternion).add(shoe.position)
        near(cleat.distanceTo(pedal.position),0)
        near(pedal.quaternion.angleTo(shoe.quaternion),0)
        const grip=actor.model.getObjectByName(j?'Grip_R':'Grip_L')
        near(grip.position.distanceTo(leg.hand),0)
        if(role==='city'){
          const deck=pedal.geometry.attributes.position
          let top=-Infinity
          for(let k=0;k<deck.count;k++)top=Math.max(top,deck.getY(k))
          near(top,(.075-.065177)*g.f.shoe,.0011)
        }
      }
    }
  }
  actor.dispose()
  assert.equal(root.children.length,0)
})

test('Wrist boundaries stay joined across body widths, brake poses and both street bar orientations',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  const rings=wristRims()
  assert.deepEqual(rings.map(r=>r.length),[38,38])
  for(const role of ['city','low'])for(const [id,model,height] of [[-1,'female',150],[1,'male',205]]){
    actor.set(role,id,{model,height,clothes:'casual',accessory:'watch',posture:role==='low'?'race':'relaxed'})
    const body=actor.rig.suit.mesh
    for(const t of [0,1.28,3.14,5.92]){
      const p=actor.update({time:t,crank:t,speed:8.5,watts:220,braking:t>3})
      for(const [i,limb] of p.legs.entries()){
        const grip=actor.model.getObjectByName(i?'Grip_R':'Grip_L')
        const {position,normal}=grip.geometry.attributes
        const cuff=rings[i].map(idx=>body.getVertexPosition(idx,v()))
        for(let j=0;j<cuff.length;j++){
          const point=v().fromBufferAttribute(position,j).add(limb.hand)
          assert(cuff.some(q=>q.distanceTo(point)<1e-6))
        }
        const {at}=gripFrame(actor.person,limb.side)
        const lateral=at(1,0,0).sub(at(0,0,0)).normalize()
        assert(role==='low'?Math.abs(lateral.y)>.9:Math.abs(lateral.x)>.9)
        const palm=at(0,1,0).sub(at(0,0,0)).normalize()
        assert(v().fromBufferAttribute(normal,7*cuff.length).dot(palm)>.68)
        assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
      }
    }
  }
  actor.dispose()
})

test('Portable and detailed pedestrian soles share contact and the recording prop follows both hands',async()=>{
  await prepare()
  const root=new Group(),actor=new Actor(root)
  for(const compact of [false,true]){
    actor.set('walk',4,{compact,walkStyle:'photo',accessory:'cap'})
    for(const j of [0,1,2,3,4,6,7,8]){
      const p=actor.update({time:j})
      assert.equal(actor.cycle??null,null)
      const signal=actor.model.getObjectByName('Signal')
      assert(signal&&signal.position.toArray().every(Number.isFinite))
      if(p.raise===1)assert(Math.abs(signal.position.x)<.018)
      for(const [i,l] of p.legs.entries()){
        const shoe=actor.rig.shoes[i],pos=shoe.geometry.attributes.position
        let floor=Infinity
        for(let k=0;k<pos.count;k++){
          const point=v().fromBufferAttribute(pos,k).multiply(shoe.scale)
            .applyQuaternion(shoe.quaternion).add(shoe.position)
          floor=Math.min(floor,point.y)
        }
        near(floor,l.lift,.000003)
        near(l.ankle.y-l.lift,contact(l.pitch,shoe.scale.y).height)
      }
    }
  }
  actor.dispose()
})

test('The side camera fades a passing bike and restores it without moving the rider',()=>{
  const route={length:900,sample:s=>({x:0,y:0,z:-s,dx:0,dn:1,pitch:0,yaw:0,bank:0,grade:0,curvature:0})}
  const root=new Group(),traffic=new Traffic(root)
  const camera=new PerspectiveCamera(58,1.8,.045,120)
  const state={s:100,lane:.61,time:0},pilot={id:-1,role:'road'}
  const cast={ids:[0,1,2,3,4],only:true,clock:0,entrance:90.5}
  const run=()=>traffic.update(route,state,0,2,0,pilot,cast,{camera,quality:0})
  camera.position.set(-3.2,1.1,-99.96)
  camera.lookAt(.61,.86,-100)
  const obscuring=run().find(o=>o.type==='road')
  assert.equal(obscuring.hidden,'boom')
  camera.position.set(.62,2.03,-96)
  camera.lookAt(.61,1,-101)
  const restored=run().find(o=>o.type==='road')
  assert.equal(restored.hidden,undefined)
  near(restored.p,obscuring.p)
  near(restored.lane,obscuring.lane)
  const wheel=traffic.batch.draw.get('wheel')
  assert(wheel.geometry.attributes.coverage.isInstancedBufferAttribute)
  const s={vertexShader:ShaderLib.lambert.vertexShader,fragmentShader:ShaderLib.lambert.fragmentShader}
  wheel.material.onBeforeCompile(s)
  assert(s.vertexShader.includes('streetAlpha=coverage;'))
  assert(!s.vertexShader.includes('\\n')&&!s.fragmentShader.includes('\\n'))
  assert(s.fragmentShader.includes('discard;'))
  traffic.dispose()
})
test('Eight crank phases close at 7→0 and residual folds never accumulate or move a cleat',async()=>{
  await prepare()
  const actor=new Actor(new Group()).set('road',-1,{studioFabric:'marl'})
  const {suit,fabric,dynamics}=actor.rig
  assert(fabric.vertices>300&&fabric.vertices<suit.mesh.geometry.attributes.position.count*.15)
  const {position,normal}=suit.mesh.geometry.attributes
  const p=position.array,n=normal.array
  const first=actor.update({crank:0,time:0,rpm:80,watts:180})
  const cleat=actor.cycle.pedals[1].position.clone()
  fabric.restore()
  const neutral=p.slice()
  for(const rise of [0,1]){
    for(let i=0;i<8;i++){
      fabric.apply({phase:i*Math.PI/4,rise,speed:7})
      assert(p.every(Number.isFinite)&&n.every(Number.isFinite))
      const saved=p.slice()
      fabric.apply({phase:i*Math.PI/4,rise,speed:7})
      assert.deepEqual(p,saved)
    }
    fabric.apply({phase:-.003,rise,speed:7})
    const prior=p.slice()
    fabric.apply({phase:2*Math.PI-.003,rise,speed:7})
    for(let i=0;i<p.length;i++)assert(Math.abs(p[i]-prior[i])<1e-7)
  }
  fabric.restore()
  assert.deepEqual(p,neutral)
  assert(fabric.maximum>.0001&&fabric.maximum<.009)
  near(cleat.distanceTo(first.legs[1].pin),0)
  for(let i=1;i<=15;i++)actor.update({time:i/60,crank:i*2*Math.PI/45,rpm:80,watts:281})
  assert(dynamics.serial===16&&dynamics.heat>0)
  assert(p.every(Number.isFinite))
  actor.set('city',-1,{studioFabric:'satin',studioDynamic:false})
  assert.equal(actor.rig.fabric,null)
  assert.equal(actor.rig.dynamics,null)
  actor.dispose()
})

test('Studio bikes retain the original road transmission, mint helmet and flexible safety pennant',async()=>{
  await prepare()
  const root=new Group(),actor=new Actor(root)
  actor.set('road',5,{bike:'arch'})
  actor.update({time:0,crank:0})
  assert.equal(actor.cycle.frame.name,'Road · arch')
  assert(actor.cycle.drive.chain.isInstancedMesh)
  const links=actor.cycle.drive.chain.instanceMatrix.array.slice()
  actor.update({time:.12,crank:.357,braking:true})
  assert.notDeepEqual(actor.cycle.drive.chain.instanceMatrix.array,links)
  assert(actor.cycle.bike.getObjectByName('Brake lever').rotation.x<0)
  const shared=actor.cycle.front.geometry
  let released=false
  shared.addEventListener('dispose',()=>released=true)
  actor.set('city',-1)
  assert.equal(released,false)
  assert(actor.rig.head.getObjectByName('Urban helmet'))
  assert(actor.cycle.front.getObjectByName('City sidewalls and reflectors'))
  actor.set('low',1)
  const flag=actor.cycle.bike.getObjectByName('Safety pennant')
  assert(flag)
  actor.update({time:1,travel:4.21,speed:4})
  const {position,uv}=flag.geometry.attributes
  const before=position.array.slice()
  actor.update({time:1.07,travel:4.71,speed:7})
  assert.notDeepEqual(position.array,before)
  for(let i=0;i<position.count;i++)if(!uv.getX(i))near(position.getX(i),0)
  actor.dispose()
})

test('Walking pleats share the body skeleton and change to a split riding liner',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  actor.set('walk',0,{clothes:'skirt'})
  actor.update({time:0})
  const skirt=actor.rig.suit.mesh.getObjectByName('Wrap')
  assert(skirt.isSkinnedMesh&&skirt.visible)
  assert.equal(skirt.skeleton,actor.rig.suit.mesh.skeleton)
  const phase=skirt.morphTargetInfluences[0]
  actor.update({time:.197})
  assert.notEqual(skirt.morphTargetInfluences[0],phase)
  actor.set('city',0,{clothes:'skirt'})
  assert(!actor.rig.suit.mesh.getObjectByName('Wrap')?.visible)
  actor.dispose()
  const file=await loadModel('walk',0,{bytes:await source(filename('walk',0))})
  const pose=file.instantiate()
  const layer=pose.root.getObjectByName('Wrap')
  assert(layer.isSkinnedMesh)
  const initial=layer.morphTargetInfluences[0]
  pose.sample(file.animation.duration*.38)
  assert.notEqual(layer.morphTargetInfluences[0],initial)
  file.dispose()
})

test('Unselected pedestrians can enter the near budget and compact quality releases the pool',async()=>{
  await prepare()
  const route={length:4000,sample:s=>({x:0,y:0,z:-s,dx:0,dn:1,pitch:0,yaw:0,bank:0,grade:8,curvature:0})}
  const root=new Group(),traffic=new Traffic(root)
  const render=(s,quality=2)=>traffic.update(route,{s,lane:.63,time:s/10},0,3,s/10,null,null,{quality})
  render(800)
  const near=traffic.visible.filter(o=>o.lod===2)
  assert(near.length<=3&&near.some(o=>!o.chosen&&(o.type==='fan'||o.type==='walk')))
  for(const slot of traffic.near){
    assert(slot.rig.rig.suit.mesh.isSkinnedMesh)
    assert(slot.rig.rig.suit.mesh.material.alphaHash)
    assert.equal(slot.rig.rig.fabric,null)
    assert.equal(slot.rig.rig.dynamics,null)
  }
  for(const s of [800.1,803,804,809.8,817]){
    render(s)
    assert(traffic.visible.filter(o=>o.lod===2).length<=4)
    assert(traffic.near.length<=6)
    for(const mesh of traffic.batch.draw.values()){
      assert(mesh.instanceMatrix.array.every(Number.isFinite))
      assert(mesh.geometry.attributes.coverage.array.every(n=>n>=0&&n<=1))
    }
  }
  render(820,1)
  assert(traffic.visible.filter(o=>o.lod===2).length<=1)
  assert(traffic.near.length<=2)
  render(820,0)
  assert.equal(traffic.near.length,0)
  assert(traffic.visible.every(o=>o.lod<2))
  traffic.dispose()
})

test('Ground shadows follow each pavement, cast away from the sun and are shared during model fades',async()=>{
  await prepare()
  const route={length:1000,sample:s=>({x:0,y:1,z:-s,dx:0,dn:1,pitch:0,yaw:0,
    bank:0,grade:0,curvature:0,walkHeight:{left:.032,right:.145}})}
  const set={ids:[0,1,2,3,4],entrance:100,clock:0,only:true}
  const traffic=new Traffic(new Group())
  for(const quality of [0,2,2,1]){
    const sun=v(.63,.8,.12).normalize()
    const points=traffic.update(route,{s:100,lane:.68},0,2,quality*.04,null,set,{quality,sun})
    const contact=traffic.batch.draw.get('shadow')
    assert(contact.material.fragmentShader.includes('shadow*density*streetAlpha'))
    assert(contact.material.vertexShader.includes('streetAlpha=coverage'))
    assert.equal(contact.count,20)
    assert(traffic.near.every(slot=>!slot.rig.batch.draw.get('shadow')?.count))
    const m=contact.instanceMatrix.array
    for(const [i,o] of points.entries()){
      const center=i*4*16+12
      near(m[center],o.x)
      near(m[center+1],o.y+.015)
      assert(m[center+16]<o.x)
      assert(m[center+18]<o.z)
      near(m[center+33],o.y+.018)
      near(m[center+49],o.y+.018)
    }
  }
  traffic.dispose()
})

test('Near portraits keep a fitted helmet, moving hair and age cues without cloth simulation',async()=>{
  await prepare()
  const actor=new Actor(new Group())
  const a=persona('city',8)
  actor.adopt(a,true,true)
  actor.update({time:1.42,travel:1.05,crowd:true})
  const m=actor.rig.facial.face.material
  const shader={...ShaderLib.standard,uniforms:{}}
  m.onBeforeCompile(shader)
  assert.equal(actor.rig.fabric,null)
  assert.equal(actor.rig.dynamics,null)
  assert.equal(m.userData.helmet.value,1)
  assert.equal(shader.uniforms.portraitYears.value.x,1)
  assert.ok(actor.root.getObjectByName('Urban helmet'))
  const cut=actor.rig.head
  actor.adopt(a,true,true)
  assert.equal(actor.rig.head,cut)
  const profile=persona('walk',8,{age:30,helmet:'none'})
  actor.adopt(profile,true,true)
  actor.update({time:2.48,travel:2,crowd:true})
  const bare=actor.rig.facial.face.material
  assert.equal(bare.userData.helmet.value,0)
  assert.notEqual(m.customProgramCacheKey(),bare.customProgramCacheKey())
  actor.dispose()
})

test('All 121 live neckline points and normals stay welded during a head turn for all roles',async()=>{
  await prepare()
  const root=new Group(),actor=new Actor(root),neck=v(),collar=v()
  for(const [role,id] of [['road',-1],['city',1],['low',9],['walk',8],['fan',15]]){
    actor.set(role,id)
    const {suit,facial:{face}}=actor.rig
    const seam=surfaces[actor.person.fit.model+'.seam']
    assert.equal(seam.length,242)
    for(let j=0;j<4;j++){
      actor.update({phase:j*1.43,time:.16+j*.37})
      root.updateMatrixWorld(true)
      for(let i=0;i<seam.length;i+=2){
        face.getVertexPosition(seam[i],neck).applyMatrix4(face.matrixWorld)
        suit.mesh.getVertexPosition(seam[i+1],collar).applyMatrix4(suit.mesh.matrixWorld)
        assert.ok(collar.distanceTo(neck)<1e-6,role+' / '+i)
        neck.fromBufferAttribute(face.geometry.attributes.normal,seam[i]).transformDirection(face.matrixWorld)
        collar.fromBufferAttribute(suit.mesh.geometry.attributes.normal,seam[i+1])
          .transformDirection(suit.collar).transformDirection(suit.mesh.matrixWorld)
        assert.ok(neck.distanceTo(collar)<1e-6,role+' normal / '+i)
      }
    }
    if(['city','walk','fan'].includes(role)){
      const m=suit.mesh.material,src={...ShaderLib.standard,uniforms:{}}
      m.onBeforeCompile(src)
      assert.equal(src.uniforms.skinStage.value,0)
      assert.equal(src.uniforms.skinStage,m.userData.stage)
      assert(src.fragmentShader.includes('vec2 anatomy=neckDetail(pattern)'))
      assert(src.fragmentShader.includes('gl_FragColor.a=8.'))
    }
  }
  actor.dispose()
})

test('A rare citizen is solid on a uniform path. Only a brief entry or an LOD change uses coverage',async()=>{
  const person={p:42,v:1,density:.027,type:'walk',rank:.6,lane:4.25}
  const constant={local:()=>.027}
  assert.equal(entranceCover(constant,person),1)
  const crossing={local:(_,p)=>p>42.09?.005:.027}
  near(entranceCover(crossing,person),.5,.03)
  assert.equal(entranceCover(crossing,{...person,v:0}),1)
  await prepare()
  const root=new Group(),actor=new Actor(root)
  actor.set('city',1)
  actor.fade(.61)
  const src={...ShaderLib.standard,uniforms:{}}
  const m=actor.rig.suit.mesh.material
  m.onBeforeCompile(src)
  assert(src.fragmentShader.includes(screenSample+'<1.-opacity'))
  assert(!src.fragmentShader.includes('#include <alphahash_fragment>'))
  assert(src.fragmentShader.includes('neckDetail(pattern)'))
  assert.equal(m.opacity,.61)
  actor.dispose()
})

test('A reclined rider can look along the road without the jaw dipping into the neck opening',async()=>{
  const {neckAudit}=await import('../tools/korea/people/neck.mjs')
  const report=await neckAudit([{id:-1},{id:17}])
  assert.equal(report.poses,96)
  assert.equal(report.seamPoints,96*121)
  assert.ok(report.minVerticalGapMm>4)
  assert.ok(report.maxSeamGapMicrons<1)
  assert.ok(report.maxNormalDeviationDeg<.001)
})

test('On Yuna, the side fringe passes in front of the slicked-back layer at the temple',async()=>{
  const [{Raycaster},{studioLook,starterByName}]=await Promise.all([import('three'),import('../src/wardrobe.js')])
  await prepare()
  const actor=new Actor(new Group())
  const look=studioLook(starterByName('Yuna').fit,'satin')
  actor.set('road',-1,{...look,helmet:'none',visor:'clearView'})
  const layers=actor.rig.head.getObjectByName('Hair')
  const locks=layers.children.filter(m=>m.geometry?.attributes.tangentHair)
  assert.equal(locks.length,2)
  for(const node of locks){
    const {position,lockLight}=node.geometry.attributes
    assert.equal(lockLight.count,position.count)
    assert.equal(lockLight.normalized,true)
    assert.equal(lockLight.array.BYTES_PER_ELEMENT,1)
    assert(lockLight.array.some(i=>i<126))
    assert(lockLight.array.some(i=>i>230))
  }
  // Rays in head space from the oblique gallery view. Hair coordinates
  // increase along each guide. The pulled-back layer was hit at t < .25.
  const direction=v(-1,0,.419).normalize()
  for(const [x,y,z] of [[82,39.1,-37.5],[82.2,35.9,-39.7],[82.1,38.9,-34.8],[80.5,46.4,-40.8],
    [80.5,47.2,-39.8],[84.4,38.3,-20],[84.9,27,-28.7]]){
    const eye=v(x,y,z).multiplyScalar(.001).addScaledVector(direction,-.05)
    const [hit]=new Raycaster(eye,direction,0,.1).intersectObjects(locks,false)
    assert(hit&&hit.uv.y>.50&&hit.uv.y<.82)
  }
  actor.set('city',-1,{helmet:'urban'})
  assert.equal(actor.rig.head.getObjectByName('Hair')?.visible??false,false)
  actor.dispose()
})

test('Korea display-space weave filters the live suit without changing the shared rider defaults',async()=>{
  const {raceMaterial}=await import('../src/raceSuit.js')
  await prepare()
  const actor=new Actor(new Group())
  actor.set('low',9)
  const m=actor.rig.suit.mesh.material
  assert.equal(m.defines.KR_TEXTILE,1)
  assert.equal(m.userData.textilePixel.value,1)
  actor.update({time:1.2,phase:2.37})
  assert.equal(m.userData.textilePixel.value,1)
  const {mat}=raceMaterial(actor.person.fit)
  assert(!mat.defines?.KR_TEXTILE)
  assert.equal(mat.userData.textilePixel,undefined)
  mat.dispose()
  actor.dispose()
})

test('a hidden iPad portrait can yield between hair sections and keeps the same skin, dress, rig and pose',async()=>{
  await prepare()
  const root=new Group()
  const fingerprint=actor=>{
    actor.update({crowd:true,time:2.94,travel:3.05,speed:1.42,seed:14})
    actor.model.updateMatrixWorld(true)
    const hash=createHash('sha256')
    actor.model.traverse(o=>{
      hash.update(JSON.stringify([o.visible,o.matrixWorld.elements,o.morphTargetInfluences]))
      const g=o.geometry
      if(!g)return
      for(const attr of [g.index,...Object.values(g.attributes),...Object.values(g.morphAttributes).flat()]){
        if(!attr)continue
        const a=attr.array
        hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength))
      }
    })
    return hash.digest('hex')
  }
  for(const id of [19,21]){
    const p=persona('walk',id)
    const direct=new Actor(root).adopt(p,true,true)
    const delayed=new Actor(root)
    const steps=delayed.build(p,true,true)
    let n=0,result
    do{
      result=steps.next()
      assert(++n<500)
    }while(!result.done)
    assert(n>35,'unhelmeted portraits must yield inside the groom')
    assert.equal(result.value,delayed)
    assert.equal(fingerprint(delayed),fingerprint(direct))
    direct.dispose()
    delayed.dispose()
  }
  assert.equal(root.children.length,0)
})

test('preparing neighbours never removes a wanted slot or exposes an incomplete body',async()=>{
  await prepare()
  const root=new Group(),traffic=new Traffic(root)
  const route={length:4000,sample:s=>({x:0,y:0,z:-s,dx:0,dn:1,pitch:0,yaw:0,bank:0,grade:8,curvature:0})}
  const person=id=>({type:'walk',actor:id,distance:12+id/4,coverage:1,person:persona('walk',id)})
  const subjects=[person(1),person(2),person(19)]
  const first=subjects[0],last=subjects[2]
  first.portrait=true
  const wanted=new Map([['walk1',first]])
  traffic.visible=subjects
  traffic.prepareNear(route,wanted,2,null,true)
  const old=traffic.loading.rig
  assert(!old.root.visible)
  assert.equal(traffic.near.length,0)
  const another={...route}
  traffic.prepareNear(another,wanted,2,null,true)
  assert.equal(old.root.parent,null)
  const load=(portraits=true)=>{
    for(let i=0;i<300;i++){
      traffic.prepareNear(another,wanted,2,null,portraits)
      assert(traffic.near.length<=2)
      if(traffic.loading)assert(!traffic.loading.rig.root.visible)
      if(!traffic.loading&&traffic.near.length===2)return
    }
    assert.fail('staged assembly did not drain')
  }
  load()
  const portrait=traffic.near.find(s=>s.key==='walk1').rig
  assert(portrait.portrait)
  first.portrait=false
  traffic.visible=[first,last]
  load()
  assert.deepEqual(traffic.near.map(s=>s.key).sort(),['walk1','walk19'])
  assert.equal(traffic.near.find(s=>s.key==='walk1').rig,portrait)
  load(false)
  assert(!traffic.near.find(s=>s.key==='walk1').rig.portrait)
  assert.equal(portrait.root.parent,null)
  // A custom fit update while assembling must never attach the old body.
  const prior=traffic.near.find(s=>s.key==='walk1')
  first.person=persona('walk',1,{age:30})
  traffic.prepareNear(another,wanted,2,null,false)
  const previousJob=traffic.loading.rig
  first.person=persona('walk',1,{age:50})
  traffic.prepareNear(another,wanted,2,null,false)
  assert.equal(previousJob.root.parent,null)
  load(false)
  assert.equal(prior.profile,first.person)
  traffic.dispose()
  assert.equal(root.children.length,0)
})

test('a moving iPad camera keeps visible silhouettes through a slow warm-up and discards work at low detail',async t=>{
  await prepare()
  // The most constrained schedule gets just one step per frame. Do not
  // depend on the speed of the test host or competing test processes.
  let tick=0
  t.mock.method(performance,'now',()=>tick+=3)
  const root=new Group(),traffic=new Traffic(root)
  const route={length:4000,sample:s=>({x:0,y:0,z:-s,dx:0,dn:1,pitch:0,yaw:0,bank:0,grade:8,curvature:0})}
  const render=(s,quality=2)=>traffic.update(route,{s,lane:.63,time:s/10},0,3,s/10,null,null,
    {quality,staged:true,portraits:true})
  render(800)
  assert(traffic.loading)
  assert(traffic.visible.length&&traffic.visible.every(o=>o.lod<2))
  let seen=0
  for(let i=1;i<=70;i++){
    render(800+i/60)
    assert(traffic.near.length<=6)
    if(traffic.visible.some(o=>o.lod===2))seen++
    if(traffic.loading)assert(!traffic.loading.rig.root.visible)
  }
  assert(seen>0)
  render(803,1)
  assert(traffic.near.length<=2)
  render(804,0)
  assert.equal(traffic.near.length,0)
  assert(!traffic.loading)
  assert(traffic.visible.every(o=>o.lod<2))
  traffic.dispose()
  assert.equal(root.children.length,0)
})

test('large hair strips yield at block boundaries without changing a single Three.js normal',()=>{
  // Cross 16-bit index and chunk boundaries. Include zero area triangles
  // at both ends and share seam vertices across many different faces.
  const size=66037
  const p=new Float32Array(3*size),ix=new Uint32Array(3*size)
  for(let i=0;i<size;i++){
    const k=3*i
    p[k]=Math.sin(i*.713)
    p[k+1]=Math.sin(i*.073)*.17
    p[k+2]=i*.000013
    ix[k]=i
    ix[k+1]=(i+1)%size
    ix[k+2]=(i+3)%size
  }
  ix[1]=ix[0]
  ix[ix.length-1]=ix[ix.length-2]
  const g=new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(p,3))
  g.setIndex(new BufferAttribute(ix,1))
  const reference=g.clone()
  reference.computeVertexNormals()
  let blocks=0
  for(const _ of ribbonNormals(g)){
    assert.equal(g.getAttribute('normal'),undefined)
    blocks++
  }
  assert.ok(blocks>=8)
  assert.deepEqual(g.getAttribute('normal').array,reference.getAttribute('normal').array)
  g.dispose()
  reference.dispose()
})
