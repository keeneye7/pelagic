import {Matrix4,Vector3,Quaternion} from 'three'
import {op} from './commands.js'

// Send camera and rigid rider transforms, not a motion bitmap. Keep world
// offsets in double precision until we have a camera-relative transform.
export class FrameMotion{
  constructor(){
    this.lastVP=new Matrix4()
    this.offset=new Vector3()
    this.at=new Vector3()
    this.look=new Quaternion()
    this.position=new Vector3()
    this.rebase=new Vector3()
    this.scratch=new Matrix4()
    this.riders=[new Matrix4(),new Matrix4()]
    this.reset()
  }
  reset(){this.ready=false}
  write(ren,o,origin,driver){
    const depth=ren.properties.get(o.main.depthTexture).__webglTexture
    if(!depth){this.reset();return false}
    const cam=o.cam,time=o.light.now.value,dt=time-this.time
    const shift=this.rebase
    if(typeof origin==='number')shift.set(0,0,origin)
    else shift.copy(origin)
    this.position.addVectors(cam.position,shift)
    const valid=this.ready&&!o.cut&&o.view===this.view&&dt>0&&dt<.08&&
      Math.abs(this.look.dot(cam.quaternion))>.985&&this.at.distanceToSquared(this.position)<36
    const k=driver.reserve(op.motionFrame,93)
    const {u,f}=driver
    u[k]=depth
    f[k+1]=valid?dt:1/30;f[k+2]=cam.near;f[k+3]=cam.far;f[k+4]=cam.fov
    f[k+5]=o.U.lens.value.x;f[k+6]=o.U.lens.value.y
    f[k+7]=o.U.optics.value;f[k+8]=valid?1:0
    f[k+9]=this.optics??0;f[k+12]=0
    const m=this.scratch
    m.makeTranslation(shift.x-this.offset.x,shift.y-this.offset.y,shift.z-this.offset.z)
      .multiply(cam.matrixWorld).premultiply(this.lastVP).toArray(f,k+13)
    for(let i=0;i<2;i++){
      const rider=(i?o.friend:o.hero)?.root,prev=this.riders[i]
      f[k+10+i]=valid&&rider?.visible&&prev.shown?1:0
      if(rider?.visible){
        m.copy(rider.matrixWorld).invert().multiply(cam.matrixWorld).toArray(f,k+29+i*32)
        m.multiplyMatrices(this.lastVP,prev).toArray(f,k+45+i*32)
        prev.copy(rider.matrixWorld)
      }else f.fill(0,k+29+i*32,k+61+i*32)
      prev.shown=!!rider?.visible
    }
    this.lastVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    this.at.copy(this.position);this.look.copy(cam.quaternion);this.offset.copy(shift)
    this.optics=o.U.optics.value
    this.time=time;this.view=o.view;this.ready=true
    return true
  }
}
