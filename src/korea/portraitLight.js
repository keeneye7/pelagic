// SPDX-License-Identifier: MIT
// The catalogue has its own lights. Narrow the shadow frustum for the head
// instead of allocating a larger depth texture. Restore the full-height
// setup for fitting gloves or comparing three bikes on the same cyclorama.
export function catalogueLight(lights,face,centre){
  const [key,edge,fill,hemisphere]=lights
  const {shadow}=key
  if(face){
    key.target.position.copy(centre)
    key.position.set(3.72,2.68,-3.45).add(centre)
    key.intensity=3.46
    key.color.setHex(0xffeee2)
    edge.position.set(-3,2.8,2.3)
    edge.color.setHex(0xc6e7ff)
    edge.intensity=2.76
    fill.position.set(-2.8,.98,-2.46)
    fill.intensity=.91
    fill.color.setHex(0xffefdf)
    hemisphere.color.setHex(0xe4f3ff)
    hemisphere.groundColor.setHex(0xe4c6be)
    hemisphere.intensity=1.14
    Object.assign(shadow.camera,{left:-.49,right:.49,bottom:-.48,top:.5,near:3,far:8})
    shadow.normalBias=.00063
    shadow.bias=-.000079
    shadow.radius=2.5
  }else{
    key.target.position.set(0,.55,0)
    key.position.set(3.4,5.7,-2.13)
    key.intensity=2.91
    key.color.setHex(0xfff6eb)
    edge.position.set(-3,3.1,2.8)
    edge.color.setHex(0xbffaff)
    edge.intensity=3.52
    fill.position.set(-1.18,.61,-3)
    fill.intensity=1.27
    fill.color.setHex(0xfff7ef)
    hemisphere.color.setHex(0xf0f9ff)
    hemisphere.groundColor.setHex(0xdcd2cd)
    hemisphere.intensity=1.68
    Object.assign(shadow.camera,{left:-1.54,right:1.54,bottom:-1.49,top:2.01,near:1,far:11})
    shadow.normalBias=.0019
    shadow.bias=-.00018
    shadow.radius=1
  }
  shadow.camera.updateProjectionMatrix()
}
