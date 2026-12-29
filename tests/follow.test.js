import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {cameraCount,frontView,followView,followCamera,driveCamera,driveView,rideNear} from '../src/riderCamera.js'
import {profile,dimensions} from '../src/fit.js'
import {en,ko} from '../src/ui.js'
import {marker,readPlace} from '../src/places.js'

test('each camera retains its index and an explicit close-follow bookmark can be restored',()=>{
  assert.equal(frontView,3)
  assert.equal(followView,4)
  assert.equal(driveView,5)
  for(const t of [ko,en]){
    assert.equal(t.views.length,cameraCount)
    assert.equal(new Set(t.views).size,cameraCount)
  }
  const entry={v:1,...marker({mode:'tokyo',s:2342,skyMode:1},followView,38.3)}
  assert.deepEqual(readPlace({getItem:()=>JSON.stringify(entry)}),entry)
})

test('a close-follow camera frames the helmet and rear tyre on both sides of a corner',()=>{
  const root=new Group(),cam=new PerspectiveCamera(45,1,.03,1000)
  const project=(x,y,z)=>new Vector3(x,y,z).applyQuaternion(root.quaternion).add(root.position).project(cam)
  for(const aspect of [21/9,16/9,1,.625,9/19.5])for(const height of [150,168,205]){
    const fit=dimensions(profile({model:'female',height,build:'sculpt'}))
    for(const bank of [-.68,-.27,0,.27,.68])for(const pitch of [-.47,0,.13])for(const speed of [0,23])for(const rise of [0,1]){
      root.rotation.set(pitch,.39,bank,'YXZ')
      root.position.set(58,2.11,-24)
      const r={pitch,yaw:.39,width:2.06,curvature:-.13*bank}
      cam.aspect=aspect
      followCamera(cam,{root,fit,effort:{rise}},{r,lane:.647,speed},false)
      cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
      const helmet=project(-.038*Math.sign(bank),1.58+.06*rise+fit.lift*1.26,-.373)
      assert.ok(Math.abs(helmet.x)<.88&&Math.abs(helmet.y)<.88&&Math.abs(helmet.z)<1)
      for(const a of [-.2,0,.32,.48,.65,.83]){
        const rim=project(0,.355*(1-Math.cos(a)),.538+.355*Math.sin(a))
        assert.ok(Math.abs(rim.x)<.94&&Math.abs(rim.y)<.96&&Math.abs(rim.z)<1)
      }
    }
  }
})

test('a world rebase, pedal rock and an equivalent yaw do not disturb the follow camera',()=>{
  const root=new Group(),cam=new PerspectiveCamera(45,16/9,.04,900)
  const fit=dimensions(profile({model:'male',height:184}))
  const run=(x,y,z,rock,turns,speed=15,reduced=false)=>{
    root.position.set(x,y,z)
    root.rotation.set(.13,.37+turns*Math.PI*2,.36+rock,'YXZ')
    const r={yaw:.37,width:2.6,curvature:.01}
    followCamera(cam,{root,fit,effort:{rock}},{r,lane:.31,speed},reduced)
    return [cam.position.clone().sub(root.position),cam.quaternion.clone(),cam.fov]
  }
  const match=([a,qa,f],[b,qb,g])=>{
    assert.ok(a.distanceTo(b)<1e-9)
    assert.ok(Math.abs(qa.dot(qb))>1-1e-10)
    assert.equal(f,g)
  }
  match(run(0,0,0,0,0),run(-920,41.5,85,.056,1))
  match(run(0,0,0,0,0,0,true),run(0,0,0,0,0,23,true))
})

test('the mini and phone frame both wheels while looking into a switchback',()=>{
  const root=new Group(),camera=new PerspectiveCamera(45,1,.03,900)
  for(const aspect of [9/20,1488/2266,2266/1488])for(const height of [150,205])for(const direction of [-1,1]){
    const fit=dimensions(profile({height,model:'female',build:'sculpt'}))
    root.rotation.set(-.1,.25,.734*direction,'YXZ')
    const r={alpine:true,yaw:.25,width:3.15,curvature:-.122*direction}
    const view={r,lane:direction===1?.58:1.31,speed:7.62}
    const rider={root,fit,gaze:{corner:direction*.397}}
    camera.aspect=aspect
    followCamera(camera,rider,view,false)
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
    for(const z of [-.557,.538])for(let i=0;i<40;i++){
      const a=Math.PI*i/20
      const rim=new Vector3(0,.355*(1-Math.cos(a)),z+.355*Math.sin(a))
        .applyQuaternion(root.quaternion).project(camera)
      assert.ok(Math.abs(rim.x)<.96&&Math.abs(rim.y)<.96)
    }
    followCamera(camera,rider,view,true)
    const still=camera.position.clone()
    followCamera(camera,{root,fit},view,true)
    assert.ok(still.equals(camera.position))
  }
})

test('drive-side framing keeps tires, helmet, hands, ski, board and wing tips inside the frustum',()=>{
  const root=new Group(),camera=new PerspectiveCamera(45,1,rideNear,16500)
  const p=new Vector3()
  function visible(x,y,z){
    p.set(x,y,z).applyQuaternion(root.quaternion).add(root.position).project(camera)
    assert.ok(Math.abs(p.x)<.94&&Math.abs(p.y)<.94&&Math.abs(p.z)<1,'clipped '+p.toArray())
  }
  for(const route of [{width:1.3},{width:4.1},{width:5,powder:true},{surf:1},{air:1}]){
    for(const aspect of [21/9,16/9,1,.625,9/19.5])for(const height of [150,168,205]){
      const fit=dimensions(profile({model:'female',height,build:'sculpt'}))
      camera.aspect=aspect
      for(const lean of [-.68,-.27,0,.27,.68])for(const pitch of [-.677,-.47,0,.13,.445])for(const time of [0,10,23,27.63]){
        const bank=route.air?lean*.52:lean
        root.rotation.set(pitch,.39,bank,'YXZ')
        root.position.set(580,2.11,-24)
        const r={pitch,yaw:.39,bank:.2*bank,curvature:-.13*bank,...route}
        driveCamera(camera,{root,fit},{r,lane:.647},time,false)
        assert.ok(camera.fov>19&&camera.fov<81)
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld(true)
        for(const s of [-1,1]){
          visible(s*.099,1.646+1.36*fit.lift,-.373)
          visible(s*.105,1.574+1.36*fit.lift,-.494)
          visible(s*.431,.973,-.634)
          for(let i=0;i<24;i++){
            const a=i*Math.PI/12
            visible(s*.04,.355-.362*Math.cos(a),(s<0?.538:-.58)+.36*Math.sin(a))
          }
          if(r.powder)visible(s*.092,.249,-1.442)
          if(r.surf){visible(.04,.347,-1.45);visible(s*.14,.18,1.219)}
          if(r.air)visible(s*2.951,1.31,1.25)
        }
      }
    }
  }
})
test('the drive-side lens ignores pedalling sway, obeys reduced motion and follows rebasing',()=>{
  const root=new Group(),cam=new PerspectiveCamera(45,1.55,rideNear,16500)
  const fit=dimensions(profile({model:'male',height:180}))
  const r={pitch:-.12,yaw:1.66,bank:.2,width:1.72},ride={r,lane:.73}
  function shot(rock,shift,time=0,reduced=false){
    root.rotation.set(r.pitch,r.yaw,.32+rock,'YXZ')
    root.position.set(2,4,shift)
    driveCamera(cam,{root,fit,effort:{rock}},ride,time,reduced)
    return [cam.fov,cam.near,...cam.position.clone().sub(root.position).toArray(),...cam.quaternion.toArray()]
  }
  const ref=shot(0,-20)
  const next=shot(.049,52)
  assert.ok(ref.every((n,i)=>Math.abs(n-next[i])<1e-10))
  assert.deepEqual(shot(0,4,0,true),shot(0,4,193,true))
})
