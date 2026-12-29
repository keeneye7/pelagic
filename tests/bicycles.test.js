import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Mesh,Vector3} from 'three'
import {shoeGeometry} from '../src/shoes.js'
import {profile,choices,dimensions,pedal,usesRoadBike} from '../src/fit.js'
import {grip} from '../src/barHands.js'
import {handSet} from '../src/kitHands.js'
import {Route} from '../src/route.js'
import {club,partners,plan} from '../src/formation.js'
import {roadFrame,retireFrame} from '../src/frames.js'
import {wheels,wheel,rimGeometry} from '../src/bikeWheels.js'
import {mountainFrame} from '../src/mountain.js'
import {axleHeight,frontZ,rearZ,suspension,compress,rigs} from '../src/suspension.js'
import {pedalAssembly} from '../src/transmission.js'

function near(a,b,tol=1.e-8){
  assert.ok(Number.isFinite(a)&&Math.abs(a-b)<tol,`${a} expected ${b} within ${tol}`)
}
const axis=new Vector3(0,.952,.305).normalize()
function model(name){
  const rig=rigs[name],root=new Group(),steer=new Group(),v=new Group()
  const p=profile({bike:name,mtb:name})
  if(!rig){
    const bike=roadFrame(root,false,p)
    return {root,...bike,pair:bike.wheels,settle(){root.updateMatrixWorld()}}
  }
  steer.position.set(0,.975,-.41)
  v.position.copy(steer.position).negate()
  steer.add(v);root.add(steer)
  const pair=[wheel(root,name,false),wheel(v,name,true)]
  const bike=mountainFrame(root,v,pair,p,false),kit=new Group()
  const settle=(load=0,yaw=0,crank=0)=>{
    steer.quaternion.setFromAxisAngle(axis,yaw)
    suspension(rig,load*rig.fork,load*rig.rear,bike.pose)
    bike.articulate(kit,crank)
    root.updateMatrixWorld()
  }
  return {root,...bike,kit,pair,settle}
}
test('four distinct road frames, three trail frames and both stored choices accompany the pair',()=>{
  const ids=[...choices.bike,...choices.mtb]
  assert.deepEqual(Object.keys(wheels),ids)
  assert.deepEqual(choices.mtb,Object.keys(rigs))
  const frames=new Set()
  for(const name of ids){
    const {frame,pair,root}=model(name)
    frames.add(frame.children[0].geometry.attributes.position.count)
    root.traverse(o=>{
      if(!o.isMesh)return
      const {geometry:g}=o
      const {position,color,treatment,normal}=g.attributes
      assert.equal(position.count,normal.count)
      assert.equal(position.count,color.count)
      assert.equal(treatment.count,position.count)
      assert.equal(g.index.count%3,0)
      assert.ok(g.index.array.every(i=>i<position.count))
      for(const a of [position,color,normal])assert.ok(a.array.every(Number.isFinite))
      assert.equal(o.material.map,null,'frame labelling must not introduce a decal')
    })
    assert.equal(pair[0].geometry,rimGeometry(name,false))
    assert.equal(pair[1].geometry,rimGeometry(name,true))
    assert.notEqual(pair[0].geometry,pair[1].geometry)
  }
  assert.equal(frames.size,ids.length)
  for(const who of ['san','yuna','self']){
    const pair=partners(plan({kind:'pair',who}),profile({bike:'arch',mtb:'coil',pavement:'mtbPaved',paint:'cobalt'}))
    for(const fit of [pair.hero,pair.partner]){
      assert.deepEqual([fit.bike,fit.mtb,fit.pavement,fit.paint],['arch','coil','mtbPaved','cobalt'])
    }
  }
  for(const k of ['bike','mtb'])assert.deepEqual(new Set(club().map(m=>m.fit[k])),new Set(choices[k]))
})

test('suspension preserves both contacts, eyelets and rigid lengths over independent travel',()=>{
  const pose={}
  for(const name of ['linkage','coil','hardtail']){
    const rig=rigs[name]
    for(let i=-1;i<=33;i++){
      let last=Infinity
      for(let j=-1;j<=33;j++){
        const v=suspension(rig,i*rig.fork/32,j*rig.rear/32,pose)
        assert.equal(v,pose)
        const height=(y,z)=>v.drop+y*Math.cos(v.pitch)-z*Math.sin(v.pitch)
        near(height(v.frontY,v.frontZ),axleHeight)
        near(height(v.rearY,v.rearZ),axleHeight)
        near(v.rearY-axleHeight,Math.min(32,Math.max(0,j))*rig.rear/32)
        near((v.frontZ-frontZ)*.952,(v.frontY-axleHeight)*.305)
        if(!rig.hinge){
          near(v.rearZ,rearZ);near(v.angle,0);near(v.length,0)
          continue
        }
        const [y,z]=rig.hinge,r=(u,w)=>Math.hypot(u-y,w-z)
        near(r(v.rearY,v.rearZ),r(axleHeight,rearZ))
        near(r(v.lugY,v.lugZ),r(...rig.lug))
        near(rig.socket[0]+v.length*Math.cos(v.tilt),v.lugY)
        near(rig.socket[1]+v.length*Math.sin(v.tilt),v.lugZ)
        assert.ok(v.length>.13&&v.length<=last+1e-8)
        last=v.length
      }
    }
  }
})

test('drops and brake dives are bounded and leave rider physics alone',()=>{
  const rig=rigs.coil
  const state=Object.freeze({speed:13,effort:1.7,wheel:12.13,crank:.39,landing:1})
  const off=suspension(rig,0,0)
  for(const r of [{alpine:true},{powder:true},{surf:.97},{air:.74}]){
    assert.deepEqual(compress(rig,state,r,1,false),off)
  }
  assert.deepEqual(compress(rig,state,{},1,true),off)
  assert.deepEqual(compress(rig,{...state,flying:1},{},1,false),off)
  assert.deepEqual(compress(rig,{...state,speed:0},{},1,false),off)
  const free=compress(rig,state,{},0,false),dive=compress(rig,state,{},1,false)
  assert.ok(dive.frontY>free.frontY&&dive.rearY<free.rearY)
  assert.ok(dive.frontY<=axleHeight+.952*rig.fork)
  const {update,kit,root,pose,frame}=model('coil')
  update(state,{},1,false,kit)
  near(kit.position.y,root.position.y)
  near(kit.rotation.x,root.rotation.x)
  near(frame.getObjectByName('Sliding shaft').position.y,pose.length)
  const spring=frame.getObjectByName('Spring')
  assert.ok(spring.scale.y<1)
  update(state,{alpine:true},1,false,kit)
  near(kit.position.y,0);near(kit.rotation.x,0)
  near(spring.scale.y,1)
})

test('closed chain path, even pitch count, continuous turns and no phantom spin while coasting',()=>{
  for(const name of Object.keys(wheels)){
    const {drive,settle}=model(name)
    const {path,chain,cage,chainring,teeth,free,ring}=drive
    const sample=t=>path.at(t,{})
    const gap=(a,b)=>Math.hypot(a.y-b.y,a.z-b.z)
    assert.equal(chain.count%2,0)
    assert.ok(chain.isInstancedMesh)
    for(let i=0;i<=32;i++){
      // Include sudden unload, which must not leave the spring solver
      // at the wrong side of a tangent discontinuity.
      settle(i%2?0:i/32,0,.081*i)
      const length=path.fit()
      near(length,chain.count*12.7,.00002)
      assert.ok(Math.abs(cage.rotation.x)<.51)
      assert.ok(chain.instanceMatrix.array.every(Number.isFinite))
      near(gap(sample(1),sample(length+1)),0)
      for(const s of path.spans){
        assert.ok(s.length>0&&s.arc>0)
        for(const t of [s.start,s.start+s.arc]){
          near(gap(sample(t-.0005),sample(t+.0005)),.001,.000002)
        }
      }
      for(const [j,s] of path.spans.entries()){
        if(j===1||j===2)assert.ok(s.arc<Math.PI*21,'guide pulley wrapped through itself')
      }
      const original=.081*i
      drive.update(original)
      const at=free.rotation.x,version=chain.instanceMatrix.version
      drive.update(original)
      assert.equal(chain.instanceMatrix.version,version)
      drive.update(original+.28)
      near(at-free.rotation.x,.28*chainring/teeth)
      near(ring.rotation.x,-original-.28)
    }
  }
})

test('the shoe and the platform share the same spindle through an entire stroke',()=>{
  const group=new Group()
  for(const road of [false,true])for(const side of [-1,1]){
    const {link,pedalBody}=pedalAssembly(group,side,road)
    for(const shoe of [.83,1,1.17])for(let j=0;j<64;j++){
      const {phase,pitch,x,y,z}=pedal(j*Math.PI/32,side,shoe,j/64)
      link.rotation.x=-phase;pedalBody.rotation.x=phase+pitch
      link.updateMatrixWorld()
      const platform=new Vector3(side*.116,0,0).applyMatrix4(pedalBody.matrixWorld)
      const cleat=new Vector3(0,-.075,-.069).multiplyScalar(shoe)
        .applyAxisAngle(new Vector3(1,0,0),pitch).add(new Vector3(x,y,z))
      near(platform.distanceTo(cleat),0)
    }
  }
})

test('repainting retires instances and frame geometry without invalidating shared rims or chain links',()=>{
  for(const name of Object.keys(wheels)){
    const {frame,front,pair,dispose,drive}=model(name)
    const track=o=>{
      let n=0
      o.addEventListener('dispose',()=>n++)
      return ()=>n
    }
    const gone=track(frame.children[0].geometry),wheel=track(pair[0].geometry)
    const links=track(drive.chain.geometry),instances=track(drive.chain)
    if(dispose){dispose();assert.equal(front.parent,null)}
    else retireFrame(frame)
    assert.equal(frame.parent,null)
    assert.deepEqual([gone(),instances(),wheel(),links()],[1,1,0,0])
  }
})

test('paved roads accept either cockpit without changing world axes or transformation routes',()=>{
  const road=profile(),flat=profile({pavement:'mtbPaved'})
  const coast=new Route('coast').sample(406)
  assert.ok(!coast.alpine&&coast.paved)
  for(const sample of [coast,{alpine:true,paved:true},{alpine:true,paved:true,atlas:true}]){
    assert.ok(usesRoadBike(sample,road))
    assert.ok(!usesRoadBike(sample,flat))
  }
  for(const p of [flat,road]){
    for(const name of ['surf','sky','trail','voyage'])for(const s of [600,12800,19000,25810])
      assert.equal(usesRoadBike(new Route(name).sample(s),p),false)
    assert.ok(usesRoadBike({alpine:true,snow:true},p))
    assert.ok(usesRoadBike({alpine:true},p))
    assert.ok(!usesRoadBike({powder:true},p))
  }
})

test('road drops, hoods and trail gloves fit every lever morph at both levels of detail',()=>{
  const checked=new Set()
  function inspect(g){
    if(checked.has(g))return
    checked.add(g)
    const count=g.attributes.position.count
    assert.ok(g.index.count>0&&g.index.array.every(i=>i<count))
    for(const a of [...Object.values(g.attributes),...Object.values(g.morphAttributes).flat()]){
      assert.equal(a.count,count)
      assert.ok(a.array.every(Number.isFinite))
    }
  }
  for(const low of [true,false]){
    const {glove,blade}=handSet(low)
    inspect(glove);inspect(blade)
    assert.equal(glove.morphAttributes.position.length,low?2:1)
    assert.equal(blade.morphAttributes.position.length,1)
  }
  const light={}
  for(const side of [-1,1]){
    const root=new Group(),hand=grip(root,side,light)
    for(const close of [true,false])for(const drop of [false,true]){
      hand.squeeze(.834,close,drop)
      root.traverseVisible(o=>{if(o.isMesh)inspect(o.geometry)})
      const digits=root.getObjectByName('Fingers')
      assert.ok(digits.visible)
      assert.equal(digits.morphTargetInfluences[0],.834)
      hand.bare()
      assert.equal(digits.visible,false)
      root.traverseVisible(o=>{if(o.isMesh)inspect(o.geometry)})
    }
  }
  assert.ok(checked.size>=18)
})

test('switching gear detail preserves every pin transform and keeps the same phased freehub',()=>{
  for(const name of Object.keys(wheels)){
    const {drive,settle}=model(name),{ring,free,chain}=drive
    const primitives=()=>[ring,free,chain].reduce((n,o)=>n+o.geometry.index.count*(o.count||1)/3,0)
    const max=primitives(),hero=[ring.geometry,free.geometry,chain.geometry]
    const matrix=chain.instanceMatrix.array
    settle(.54,.22,.59)
    drive.update(.59)
    for(let i=0;i<chain.count;i++)near(matrix[i*16],i%2?.651:1,1e-7)
    const before=matrix.slice(),hub=free.rotation.x
    drive.detail(false)
    const compact=[ring.geometry,free.geometry,chain.geometry]
    assert.ok(primitives()<max*.36)
    assert.equal(free.rotation.x,hub)
    assert.deepEqual(matrix,before)
    drive.detail(true)
    for(const [i,m] of [ring,free,chain].entries())assert.equal(m.geometry,hero[i])
    assert.deepEqual(matrix,before)
    drive.detail(false)
    for(const [i,m] of [ring,free,chain].entries())assert.equal(m.geometry,compact[i])
  }
})

test('the full 12-sprocket stack is indexed and its crests lie between roller centres',()=>{
  const pitch=12.7
  for(const name of Object.keys(wheels)){
    const {drive}=model(name)
    const expected=rigs[name]?[50,43,37,32,28,24,21,18,16,14,12,10]:[34,30,27,24,21,19,17,16,15,14,12,11]
    const {position:p}=drive.free.geometry.attributes
    for(const [i,n] of expected.entries()){
      const x=drive.line+(i-6)*3.61+.92
      const r=n*pitch/(2*Math.PI)
      const teeth=new Set()
      for(let j=0;j<p.count;j++){
        if(Math.abs(1000*p.getX(j)-x)>.001)continue
        const y=1000*p.getY(j),z=1000*p.getZ(j)
        if(Math.abs(Math.hypot(y,z)-r-2.59)>.001)continue
        const d=(n-Math.atan2(y,z)*n/(2*Math.PI))%n
        assert.ok(d%1>.31&&d%1<.69)
        teeth.add(Math.floor(d))
      }
      assert.equal(teeth.size,n)
    }
  }
})

test('the suspension bench preserves tyre contact and pedal clearance after swapping cranks',()=>{
  // Only the in-plane pitch is needed for the local, flat showroom floor.
  function lowest(mesh){
    const a=mesh.geometry.attributes.position.array,m=mesh.matrixWorld.elements
    let y=Infinity
    for(let i=0;i<a.length;i+=3)y=Math.min(y,a[i]*m[1]+a[i+1]*m[5]+a[i+2]*m[9]+m[13])
    return y
  }
  const kit=new Group()
  const {link,pedalBody,length}=pedalAssembly(kit,1,false)
  const stock=link.geometry.attributes.position.array.slice()
  const boots=choices.footwear.map(style=>new Mesh(shoeGeometry(1,style,true)))
  kit.add(...boots)
  const fits=['male','female'].flatMap(model=>[150,205].map(height=>dimensions(profile({height,model})).shoe))
  const pin=new Vector3(),contact=new Vector3()
  for(const name of ['coil','linkage','hardtail']){
    const rig=rigs[name],bike=model(name)
    length(rig.crank)
    near(pedalBody.position.z,rig.crank)
    for(const fork of [0,rig.fork*1000])for(const rear of [0,rig.rear*1000]){
      bike.inspect({fork,rear},kit,0)
      const p=bike.pose
      near(p.frontY,.358+.952*fork*.001)
      near(p.rearY,.358+rear*.001)
      bike.root.updateMatrixWorld()
      for(const wheel of bike.pair)near(wheel.getWorldPosition(pin).y,axleHeight)
      for(const scale of fits)for(const rise of [0,1])for(let k=0;k<64;k++){
        const t=k*Math.PI/32
        const {phase,pitch,x,y,z}=pedal(t,1,scale,rise,rig.crank)
        link.rotation.x=-phase
        pedalBody.rotation.x=phase+pitch
        for(const foot of boots){
          foot.position.set(x,y,z)
          foot.rotation.x=pitch
          foot.scale.setScalar(scale)
        }
        kit.updateMatrixWorld()
        pin.set(.116,0,0).applyMatrix4(pedalBody.matrixWorld)
        contact.set(0,-.075,-.069).applyMatrix4(boots[0].matrixWorld)
        near(pin.distanceTo(contact),0)
        assert.ok(lowest(link)>.012,name+' crank strike')
        assert.ok(lowest(pedalBody)>.005,name+' platform strike')
        for(const foot of boots)assert.ok(lowest(foot)>.01,name+' shoe strike at '+k+' for '+scale)
      }
    }
    bike.dispose()
  }
  assert.deepEqual(link.geometry.attributes.position.array,stock)
  for(const o of [link,pedalBody,...boots])o.geometry.dispose()
})
