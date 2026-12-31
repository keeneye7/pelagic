// SPDX-License-Identifier: MIT
// Inspection only. Hold the observer fixed while the actual pilot moves.
// No extra view, changes of scale or lighting are installed in the game.
import {strict as assert} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage,softwareTitle} from './local-page.mjs'
process.env.PELAGIC_TIER='2'
const result={browser:softwareTitle,camera:'fixed inspection view',observations:[]}
await localPage(async({open,resize,run,wait,clean,still,messages})=>{
  await resize(1152,750)
  await open('korea=01&lang=ko')
  await wait('lab.korea?.panel?.preview')
  async function observe(label,offset,cheer,role='road',reduced=false,azimuth=0){
    const row=await run((offset,cheer,role,reduced,azimuth)=>{
      const {g,korea}=lab,ride=korea.panel.preview
      const fixed=2067,id=1
      g.reduced=reduced
      ride.seek(fixed+offset)
      ride.time=3.35
      ride.changeCast({pilot:{role,id:-1},view:0,guest:{role:'fan',id},
        profiles:{[id]:{cheer,behavior:'social',accessory:'watch'}},density:1,film:true})
      const plan=ride.korea
      plan.guest.anchor=fixed;plan.guest.clock=0
      ride.focus=null
      const {cam,optics}=g
      const w=g.korea,people=w.traffic
      const original=people.update
      const frame=ride.route.sample(fixed)
      try{
        // Use the standard street renderer and LOD selection. Install a
        // fixed camera just before frustum culling to inspect both turns.
        people.update=function(...args){
          const vec=cam.position.clone()
          const point=vec.set(frame.x+frame.dn*5.81,frame.y+1.51,frame.z+frame.dx*5.81)
          const target=people.root.localToWorld(point)
          cam.position.copy(target)
          const x=3.2*Math.cos(azimuth),z=3.2*Math.sin(azimuth)
          cam.position.x+=-x*frame.dn+z*frame.dx
          cam.position.z+=-x*frame.dx-z*frame.dn
          cam.position.y+=.17
          cam.fov=23;cam.zoom=1;cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
          return original.apply(this,args)
        }
        optics.cut=true
        g.render(ride,0,false)
        const guest=people.visible.find(o=>o.uid===-70000)
        const slot=people.near.find(q=>q.rig.root.visible&&q.uid===guest?.uid)
        if(!slot)throw Error('Guest not in focus '+JSON.stringify(people.actors.map(q=>[q.uid,q.p,q.lane,q.hidden,q.lod])))
        const actor=slot.rig,pose=actor.pose
        const {x,y,width,height}=g.canvas.getBoundingClientRect()
        const phone=actor.model.getObjectByName('Signal')
        return {offset,cheer,role,reduced,azimuth,station:guest.p,lane:guest.lane,
          q:pose.look.toArray(),gaze:actor.rig.facial.gaze.toArray(),pan:phone?.rotation.y,
          attention:pose.attention,portrait:actor.portrait,rect:{x,y,width,height,scale:1},
          shader:lab.shaderError,connected:lab.trainer.connected}
      }finally{people.update=original}
    },offset,cheer,role,reduced,azimuth)
    clean()
    assert.equal(row.shader,'')
    assert.equal(row.connected,false)
    assert.equal(row.gaze[2],1)
    if(!reduced)assert.ok(row.attention.strength>.7)
    if(reduced)assert.equal(row.attention,undefined)
    if(label)await still(label,row.rect)
    delete row.rect
    result.observations.push(row)
    console.log(label,row.station,row.attention?.pan,row.pan,row.gaze)
    return row
  }
  const left=await observe('fan-approach',-7,'video')
  const middle=await observe('fan-level',0,'video')
  const right=await observe('fan-away',7,'video')
  assert.equal(left.station,right.station)
  assert.equal(left.lane,right.lane)
  assert.ok(left.pan*right.pan<0&&Math.abs(middle.pan)<.13)
  const side=await observe(null,-7,'video','road',false,.48)
  assert.deepEqual(side.q,left.q)
  assert.deepEqual(side.gaze,left.gaze)
  const low=await observe('fan-low',0,'photo','low')
  assert.ok(low.attention.tilt<middle.attention.tilt)
  await observe('fan-wave',-4,'wave')
  await observe('fan-clap',4,'clap')
  await observe('fan-flag',5,'flag')
  await observe(null,6,'both','city')
  await observe(null,-4,'video','road',true)
  result.warnings=[...new Set(messages)].slice(0,8)
})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n')
