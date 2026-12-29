import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {defaults,neutralForm,dimensions,hem,profile,choices} from '../src/fit.js'
import {catalog,openRecipe,mergeLook} from '../src/wardrobe.js'
import {unpack,surfaces} from '../src/riderData.js'
import {gnmFace} from '../src/face.js'
import {chinFit} from '../src/portrait.js'
import {groom,rideHair} from '../src/groom.js'
import {riderCamera} from '../src/riderCamera.js'
import {sculpt} from '../src/sculpt.js'

const yuna=catalog().find(p=>p.name==='Yuna')
const fit=dimensions(yuna.fit)
const finite=a=>assert.ok(a.every(Number.isFinite))
const changed=(left,right)=>left.some((v,i)=>Math.abs(v-right[i])>1e-6)
const samples=(attribute)=>attribute.array.slice()

test('the Contour card survives a hair change and a v1 migration only fills omitted options',()=>{
  const current=openRecipe(yuna)
  assert.equal(current.fit.outfit,'contour')
  const saved=openRecipe({...current,fit:{...current.fit,outfit:'hardtop'}})
  assert.equal(saved.fit.outfit,'hardtop')
  assert.equal(hem(saved.fit),-.197)
  assert.equal(hem(current.fit),-.217)
  assert.equal(current.fit.jewel,'plain')
  assert.equal(current.fit.hair,'wave')
  assert.equal(current.fit.build,'sculpt')
  const original=Object.fromEntries(Object.entries(current.fit).filter(([k])=>k!=='snowWear'&&k!=='pavement'&&k!=='mtb'&&!Object.hasOwn(neutralForm,k)))
  assert.equal(Object.keys(original).length,18)
  assert.deepEqual(openRecipe({...current,fit:original}).fit,{...original,...neutralForm,snowWear:defaults.snowWear,pavement:defaults.pavement,mtb:defaults.mtb})
  const {helmetHair,...prior}=original
  assert.equal(Object.keys(prior).length,17)
  assert.deepEqual(openRecipe({...current,fit:prior}).fit,{...prior,...neutralForm,snowWear:defaults.snowWear,pavement:defaults.pavement,mtb:defaults.mtb,helmetHair:defaults.helmetHair})
  const {jewel,visor,...old}=prior
  assert.equal(Object.keys(old).length,15)
  assert.deepEqual(openRecipe({...current,fit:old}).fit,{...old,...neutralForm,snowWear:defaults.snowWear,pavement:defaults.pavement,mtb:defaults.mtb,jewel:defaults.jewel,visor:defaults.visor,helmetHair:defaults.helmetHair})
  for(const patch of [{snowWear:'fake'},{snowWear:null},{pavement:'tarmac'},{mtb:'no-such-bike'},{mtb:null},{helmetHair:'go'},{helmetHair:null},{jewel:'glass'},{visor:null},{jewel:''},{fringe:undefined},{outfit:'bad'}])
    assert.throws(()=>openRecipe({...current,fit:{...old,...patch}}))
  const model={...current.fit,jewel:'drop',visor:'clearView',hair:'cascade'}
  const hair=mergeLook(current.fit,model,'hair')
  assert.deepEqual(hair,{...current.fit,hair:'cascade'})
  const kit=mergeLook(model,yuna.fit,'outfit')
  assert.deepEqual(kit,{...model,jewel:'plain'})
  assert.deepEqual(openRecipe({...current,fit:model}).fit,model)
})

function loadSurfaces(){
  for(const key of ['heads','surface','cloth','forms']){
    const b=readFileSync(new URL('../public/rider/'+key+'.bin',import.meta.url))
    Object.assign(surfaces,unpack(Uint8Array.from(b).buffer))
  }
}

test('the webbing follows the jaw of all ten sculpts without a loose loop',()=>{
  loadSurfaces()
  const lengths=new Set()
  for(const model of choices.model)for(const face of choices.face){
    const mesh=gnmFace(new Group(),profile({model,face})).face
    const p=mesh.geometry.attributes.position
    const strap=chinFit(p)
    assert.equal(strap[0][0],0)
    lengths.add(Math.round(strap[0][1]*1000))
    for(const [i,[x,y,z]] of strap.entries()){
      let near=Infinity
      for(let k=0;k<p.count;k++){
        const dx=x-Math.abs(p.getX(k)),dy=y-p.getY(k),dz=z-p.getZ(k)
        near=Math.min(near,dx*dx+dy*dy+dz*dz)
      }
      assert.ok(Math.sqrt(near)<.006,model+' '+face+' at '+i)
      if(i){
        assert.ok(x>strap[i-1][0])
        assert.ok(y>strap[i-1][1])
      }
    }
  }
  assert.ok(lengths.size>=5)
})

test('Camellia uses a moving 3D face with identical geometry under both hairstyles',()=>{
  loadSurfaces()
  const base=gnmFace(new Group(),yuna.fit)
  const points=base.face.geometry.attributes.position
  const open=samples(points)
  finite(open)
  assert.ok(points.count>12000)
  base.blink(1.147+.374*8+.078)
  assert.ok(changed(points.array,open))
  base.blink(0)
  assert.deepEqual(points.array,open)
  const sport=gnmFace(new Group(),{...yuna.fit,hair:'cascade'})
  assert.deepEqual(sport.face.geometry.attributes.position.array,open)
  const older=gnmFace(new Group(),{...yuna.fit,face:'four'})
  assert.ok(changed(older.face.geometry.attributes.position.array,open))
})

test('the sport silhouette keeps neck, wrists and ankle attachments fixed',()=>{
  const values=[.01,.534,.068,.152,.428,.012,.12,.19,-.072,.14,-.021,.022,
    .12,-.189,-.076,.127,-.55,.078,.125,-.82,.05,.526,.083,.017]
  const zones=new Uint8Array(values.length/3*4)
  zones[zones.length-4]=255
  for(const female of [false,true])for(const support of [false,true]){
    const src=new Float32Array(values),p=src.slice()
    sculpt(p,zones,female,support)
    finite(p)
    assert.deepEqual(p.slice(0,3),src.slice(0,3))
    assert.deepEqual(p.slice(-6),src.slice(-6))
    assert.ok(p[6]<src[6]&&p[9]>src[9])
    assert.ok(changed(p.slice(12,18),src.slice(12,18)))
    assert.ok(p.every((v,i)=>Math.abs(v-src[i])<.018))
  }
})

test('the loose front lock tracks the shoulder and returns exactly after a squat',()=>{
  const head=new Group(),torso=new Group()
  const move=groom(head,yuna.fit)
  const mesh=head.getObjectByName('Shoulder waves')
  const {position:pos,tangentHair}=mesh.geometry.attributes
  const rest=samples(pos)
  assert.deepEqual(mesh.geometry.morphAttributes,{})
  assert.ok(mesh.customDepthMaterial?.isMeshDepthMaterial)
  const point=new Vector3()
  head.scale.setScalar(fit.head)
  function pose(t,bend){
    torso.rotation.x=-.45*bend
    head.position.set(0,.713*fit.chest,0).applyQuaternion(torso.quaternion)
    head.rotation.x=-.164*bend
    move(t,bend,head,torso,fit)
    for(const field of [pos,tangentHair]){
      assert.equal(field.version,0)
      assert.equal(field.updateRanges.length,0)
    }
    const posed=new Float32Array(pos.array.length)
    for(let i=0;i<pos.count;i++)mesh.getVertexPosition(i,point).toArray(posed,3*i)
    finite(posed)
    assert.deepEqual(pos.array,rest)
    return posed
  }
  const first=pose(.32,0)
  const squat=pose(2.125,1)
  assert.ok(changed(first,squat))
  assert.deepEqual(first,pose(.32,0))
  const passes=[mesh.material,mesh.customDepthMaterial]
  const shaders=passes.map(m=>{
    const s={uniforms:{},vertexShader:'#include <begin_vertex>\n#include <morphtarget_vertex>',fragmentShader:''}
    m.onBeforeCompile(s)
    assert.match(s.vertexShader,/collarLock\(position\)/)
    assert.match(s.vertexShader,/breeze\(position\)/)
    return s
  })
  for(const key of ['swing','proportions','fromChest','frontStart']){
    assert.equal(shaders[0].uniforms[key],shaders[1].uniforms[key])
  }
  let disposed=0
  for(const m of passes)m.addEventListener('dispose',()=>disposed++)
  mesh.geometry.dispose()
  assert.equal(disposed,2)
})

test('a gust moves waves, sport ties, braids and ponytails with a fixed nape and a stable tie',()=>{
  for(const hair of ['wave','cascade','tail','braid']){
    const torso=new Group(),head=new Group()
    head.position.set(0,.657,0)
    const update=rideHair(torso,head,hair,0x322327,0xeaeaea,false,false)
    const [mesh,ribbon]=torso.getObjectByName('tail').children
    const {strands}=update
    const sample=(i)=>mesh.getVertexPosition(i,new Vector3()).toArray()
    update(.3,0,0,fit)
    const root=sample(0),end=sample(mesh.geometry.attributes.position.count-1)
    for(const a of Object.values(mesh.geometry.attributes))finite(a.array)
    update(.87,1,.11,fit)
    finite(strands.q);finite(strands.v)
    assert.ok(strands.maximumError<1e-6)
    finite(ribbon.position.toArray())
    assert.ok(Math.abs(ribbon.quaternion.length()-1)<1e-6)
    assert.equal(ribbon.visible,hair!=='wave')
    assert.deepEqual(root,sample(0))
    assert.ok(changed(end,sample(mesh.geometry.attributes.position.count-1)))
    update(.3,0,0,fit)
    assert.deepEqual(end,sample(mesh.geometry.attributes.position.count-1))
  }
})

test('front view follows the head after map rebasing, camera roll and height changes',()=>{
  const root=new Group(),head=new Group()
  const camera=new PerspectiveCamera(40,1,.04,600)
  for(const height of [150,168,205])for(const aspect of [9/19.5,1,16/9,21/9]){
    const scaled=dimensions(profile({...yuna.fit,height}))
    camera.aspect=aspect
    head.position.set(.025,1.365*scaled.chest,-.311*scaled.girth)
    for(let i=0;i<=36;i++){
      const t=i*.72
      root.position.set(14+i,8-i,.6*i)
      root.rotation.set(.21*Math.sin(t),1.14*i,.36*Math.cos(t),'YXZ')
      const before=root.matrix.clone()
      riderCamera(camera,{root,head,fit:scaled},t,false)
      assert.ok(root.matrix.equals(before))
      camera.updateMatrixWorld()
      camera.updateProjectionMatrix()
      const point=head.position.clone().applyQuaternion(root.quaternion).add(root.position).project(camera)
      finite(point.toArray())
      assert.ok(Math.abs(point.x)<.55&&Math.abs(point.y)<.85&&Math.abs(point.z)<1)
    }
    riderCamera(camera,{root,head,fit:scaled},.1,true)
    const still=camera.position.clone()
    riderCamera(camera,{root,head,fit:scaled},7.2,true)
    assert.ok(still.equals(camera.position))
  }
})
