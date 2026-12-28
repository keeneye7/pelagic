import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Matrix4,Object3D,Vector3,Vector4} from 'three'
import {FrameMotion} from '../apple/Web/motion.js'
import {op} from '../apple/Web/commands.js'

function fixture(){
  const cam=new PerspectiveCamera(64,1.55,.12,1200)
  const rider=new Object3D(),guide=new Object3D()
  const o={cam,light:{now:{value:0}},main:{depthTexture:{}},
    U:{optics:{value:1},lens:{value:{x:.96,y:.62}}},
    hero:{root:rider},friend:{root:guide},view:'follow'}
  const texture={__webglTexture:51}
  const ren={properties:{get:()=>texture}}
  const f=new Float32Array(96)
  const stream={u:new Uint32Array(f.buffer),f,reserve(cmd,n){
    assert.equal(cmd,op.motionFrame)
    assert.equal(n,93)
    f.fill(NaN)
    return 1
  }}
  const history=new FrameMotion()
  function frame(origin=0){
    cam.updateMatrixWorld();rider.updateMatrixWorld();guide.updateMatrixWorld()
    o.light.now.value+=1/30
    if(!history.write(ren,o,origin,stream))return null
    assert.equal(stream.u[1],51)
    assert.ok(f.subarray(2,94).every(Number.isFinite))
    return f.subarray(1)
  }
  return {o,cam,rider,guide,history,texture,frame}
}

function near(a,b){
  for(let i=0;i<4;i++)assert.ok(Math.abs(a.getComponent(i)-b.getComponent(i))<2e-5)
}

test('Display motion reprojects a road point and independently moving riders through a world rebase',()=>{
  const {cam,rider,guide,frame}=fixture()
  cam.position.set(4,2,6)
  rider.position.set(4,0,2)
  guide.position.set(4,0,-8)
  const start=frame(48000)
  assert.equal(start[8],0)
  const old=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse)
  const previous=[rider.matrixWorld.clone(),guide.matrixWorld.clone()]
  const shift=new Vector3(300,-20,-420)
  cam.position.sub(shift);cam.position.z-=.32;cam.rotation.y=.028
  rider.position.sub(shift);rider.position.z-=.42
  guide.position.sub(shift);guide.position.x-=.28
  const next=frame(shift.clone().add(new Vector3(0,0,48000)))
  assert.equal(next[8],1)
  assert.equal(next[10],1)
  assert.equal(next[11],1)
  const m=i=>new Matrix4().fromArray(next,i)
  const world=new Vector4(5,-2,-3,1)
  const view=world.clone().sub(new Vector4(shift.x,shift.y,shift.z,0)).applyMatrix4(cam.matrixWorldInverse)
  near(view.applyMatrix4(m(13)),world.applyMatrix4(old))
  for(const [i,bike] of [rider,guide].entries()){
    const p=new Vector4(.12,.83,.23,1)
    const seen=p.clone().applyMatrix4(bike.matrixWorld).applyMatrix4(cam.matrixWorldInverse)
    near(seen.applyMatrix4(m(29+32*i)).applyMatrix4(m(45+32*i)),p.applyMatrix4(previous[i]).applyMatrix4(old))
  }
})

test('No history through cuts, hidden riders, camera jumps, large time gaps or missing depth',()=>{
  const {o,cam,rider,guide,frame,history,texture}=fixture()
  frame()
  assert.equal(frame()[8],1)
  o.view='eyes'
  assert.equal(frame()[8],0)
  rider.visible=false;guide.visible=false
  assert.deepEqual(Array.from(frame().slice(10,12)),[0,0])
  rider.visible=true;guide.visible=true
  assert.deepEqual(Array.from(frame().slice(10,12)),[0,0])
  assert.deepEqual(Array.from(frame().slice(10,12)),[1,1])
  cam.position.x+=50
  assert.equal(frame()[8],0)
  cam.rotation.y=1
  assert.equal(frame()[8],0)
  o.light.now.value+=.2
  assert.equal(frame()[8],0)
  o.cut=true
  assert.equal(frame()[8],0)
  o.cut=false
  history.reset()
  assert.equal(frame()[8],0)
  delete texture.__webglTexture
  assert.equal(frame(),null)
  texture.__webglTexture=51
  assert.equal(frame()[8],0)
})
