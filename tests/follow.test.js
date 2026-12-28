import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {cameraCount,frontView,followView,followCamera} from '../src/riderCamera.js'
import {profile,dimensions} from '../src/fit.js'
import {en,ko} from '../src/ui.js'
import {marker,readPlace} from '../src/places.js'

test('each camera retains its index and an explicit close-follow bookmark can be restored',()=>{
  assert.equal(frontView,3)
  assert.equal(followView,4)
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
