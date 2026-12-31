// SPDX-License-Identifier: MIT
import * as T from 'three'
import {V,up} from './geometry.js'
import {road} from './road.js'
import {slopes} from './slopes.js'
import {frameBend} from './pass.js'
import {woodland} from './wood.js'

const sunward=V(-.55,1.11,-.81).normalize()
const lightX=V().crossVectors(up,sunward).normalize()
const lightY=V().crossVectors(sunward,lightX).normalize()

export function lockShadow(anchor,shadow){
  const texel=(shadow.camera.right-shadow.camera.left)/shadow.mapSize.x
  for(const axis of [lightX,lightY]){
    const x=anchor.dot(axis)
    anchor.addScaledVector(axis,Math.round(x/texel)*texel-x)
  }
  return anchor
}

export class PassDistrict{
  constructor(g,bundle,tex,stock){
    this.g=g
    this.route=bundle.route
    this.ctx=stock.ctx
    this.obstacles=stock.obstacles
    this.shadeAtStation=()=>0
    this.breeze={value:0}
    const root=this.root=new T.Group()
    root.name='Ihwaryeong / wooded bend'
    root.visible=false
    this.tex=tex
    road(root,bundle.route,tex,g.art)
    slopes(root,bundle,tex,g.art)
    woodland(root,bundle.route,tex,g.art,this.breeze)
  }
  shade(){return 0}
  update(s,focus,high,clock){
    this.breeze.value=clock
    const {sun,sky,scene,light}=this.g
    light.sun.value.copy(sunward)
    light.lightTint.value.setRGB(1.14,1.018,.837)
    sun.color.copy(light.lightTint.value)
    sun.intensity=3.44
    const anchor=this.route.sample(s+10.3)
    sun.target.position.set(anchor.x,anchor.y+1.2,anchor.z)
    lockShadow(sun.target.position,sun.shadow)
    sun.position.copy(sun.target.position).addScaledVector(sunward,132)
    sky.color.setRGB(.818,.827,.947)
    sky.groundColor.setRGB(.54,.474,.369)
    sky.intensity=1.21
    scene.fog.density=.000482
    scene.fog.color.setRGB(.542,.684,.842)
    light.hazeVisibility.value=.53
    light.gold.value=light.evening.value=.137
  }
  dispose(){
    const set=new Set(Object.values(this.tex))
    this.root.traverse(o=>{
      for(const item of [o.geometry,o.material,o.customDepthMaterial])if(item)set.add(item)
      if(o.isInstancedMesh)set.add(o)
    })
    for(const item of set)item.dispose()
    this.root.removeFromParent()
  }
}

export function compareDistricts(g,bundle,tex){
  const world=g.korea,route=bundle.route
  const before=world.stages.get(route)
  if(!before)throw Error('Prepare the original stage first')
  const district=new PassDistrict(g,bundle,tex,before.district)
  const after={root:district.root,district}
  world.root.add(after.root)
  let portrait=null
  function stage(pass){
    const original=pass.district
    const wrapper=Object.create(original)
    wrapper.update=function(...args){
      if(portrait)frameBend(g.cam,portrait)
      original.update(...args)
    }
    return {root:pass.root,district:wrapper}
  }
  const a=stage(before),b=stage(after)
  return {
    before,after,
    select(useAfter,match=null){
      portrait=match
      before.root.visible=!useAfter
      after.root.visible=useAfter
      world.stages.set(route,useAfter?b:a)
    },
    dispose(){
      this.select(false)
      world.stages.set(route,before)
      district.dispose()
    }
  }
}
