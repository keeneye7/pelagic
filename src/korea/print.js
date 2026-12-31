// SPDX-License-Identifier: MIT
import * as T from 'three'
import {PortraitDown} from '../vellus.js'
import {focusEyes,meterFor} from '../portraitLens.js'
import {backdrop,studioPrint} from '../showroom.js'

const quad=new T.OrthographicCamera(-1,1,1,-1,0,1)
export {supportsHDR as supportsSkin} from '../graphics.js'

// 8+ alpha tags are legal only in the gallery's floating point buffer.
// A single target is reused across all three camera cells. Only portraits
// use the high-density face and skin tags. Do not resize between columns
// when width isn't evenly divisible by three.
export class PortraitPrint{
  constructor(camera,renderer,high){
    const gl=renderer.getContext()
    const samples=high?gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES):[]
    this.target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:samples?.includes(4)?4:0,
      depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
    this.print=studioPrint(this.target,camera)
    this.bg=new T.Mesh(new T.PlaneGeometry(2,2),backdrop())
    this.bg.material.uniforms.daylight.value=.35
    this.down=new PortraitDown()
  }
  render(renderer,room,actor,w,h){
    const {scene,cam,lights}=room,rig=actor.rig
    const {facial}=rig,{target,print,bg,down}=this
    const face=room.portrait,hi=room.g.level>1
    const cap=face?(hi?1650000:1100000):(hi?1050000:760000)/(room.compare?3:1)
    const k=Math.min(face?1.9:hi?1.25:1.5,Math.sqrt(cap/(w*h)))
    target.setSize(Math.max(2,Math.round(w*k)),Math.max(2,Math.round(h*k)))
    const original=facial.face.geometry,stage=facial.stage
    const old=stage.value
    const kit=rig.suit?.mesh?.material?.userData?.stage
    const prev=kit?.value
    const textile=rig.suit?.mesh?.material?.userData?.textilePixel
    const scale=textile?.value
    const color=scene.background,clear=renderer.autoClear,scissor=renderer.getScissorTest()
    bg.material.uniforms.daylight.value=face?.68:.21
    bg.material.uniforms.rig.value=face?2:0
    let smallHair
    try{
      if(face&&room.g.level>0&&target.height>=480){
        smallHair=down.place(rig,lights,target.height)
        facial.face.geometry=down.high.geometry
      }
      if(facial.daylight)facial.daylight.z=1
      stage.value=+face
      if(kit)kit.value=+face
      // The half-float target is often larger than the output cell.
      if(textile)textile.value=Math.max(1,target.width/w,target.height/h)
      scene.background=null
      renderer.setScissorTest(false)
      renderer.setRenderTarget(target)
      renderer.autoClear=true
      renderer.render(bg,quad)
      renderer.autoClear=false
      renderer.render(scene,cam)
      print.userData.meter.value=meterFor[rig.profile.skin]??0
      focusEyes(print.userData.lens,face?facial:null,cam,target.height)
      renderer.setRenderTarget(null)
      renderer.setScissorTest(scissor)
      renderer.autoClear=true
      renderer.render(print,quad)
    }finally{
      scene.background=color
      renderer.autoClear=clear
      renderer.setScissorTest(scissor)
      facial.daylight?.set(1,1,0)
      stage.value=old
      if(kit)kit.value=prev
      if(textile)textile.value=scale
      smallHair?.removeFromParent()
      facial.face.geometry=original
    }
  }
  dispose(){
    this.down.dispose()
    this.target.dispose()
    for(const m of [this.print,this.bg]){m.material.dispose();m.geometry.dispose()}
  }
}
