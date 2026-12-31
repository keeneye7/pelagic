// SPDX-License-Identifier: MIT
import {PMREMGenerator} from 'three'

// The native surface covers the entire window. The Korean chooser moves
// #ride into a clipped region of the page. Use WebKit there, as in the
// rider studio, without sending frames to the full-screen Metal layer.
// Reuse the original game objects. A filtered sky is local to its renderer.
export function coursePreview(pad,g){
  const o=g.optics,{probe}=o
  const {present,ren}=o
  const {pixelScale}=g
  const {environment}=g.scene
  const {filter,filtered}=probe
  pad.reset()
  pad.editor(g,true)
  const switched=g.ren!==ren
  let closed=false
  const restore=()=>{
    if(closed)return
    closed=true
    g.pixelScale=pixelScale
    o.present=present
    if(switched){
      probe.filtered?.dispose()
      if(probe.filter!==filter)probe.filter?.dispose()
      probe.filter=filter
      probe.filtered=filtered
      probe.last=null
      g.scene.environment=environment
      o.ren=ren
      pad.editor(g,false)
    }
    // Never sample a previous frame from the other renderer.
    o.indirect.valid=false
    o.meter.previousTime=undefined
    g.lastRoute=null
    pad.reset()
    g.resize()
  }
  try{
    o.present=null
    g.pixelScale=1
    if(switched){
      o.ren=g.ren
      probe.last=null
      probe.filtered=null
      probe.filter=filter?new PMREMGenerator(g.ren):null
      g.scene.environment=null
    }
    return restore
  }catch(error){
    restore()
    throw error
  }
}
