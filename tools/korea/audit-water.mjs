// SPDX-License-Identifier: MIT
// Change the water clock alone. Measure the difference on the final game
// frame including fog, film and occluders. WebGL 2 software, no timings.
import {localPage} from './local-page.mjs'
import {strict as check} from 'node:assert'
import {writeFile} from 'node:fs/promises'
const quality=process.argv.includes('--compact')?0:2
process.env.PELAGIC_TIER=String(quality)
const report={quality,browser:'SwiftShader WebGL 2',seconds:.875,frames:[]}
const scenes=[
  ['jeju','kr-jeju-01',45,0],['shore','kr-jeju-01',9585,4],
  ['goseong','kr-gangwon-01',3005,0],['east','kr-gyeongbuk-01',1965,4],
  // The pier and the willow screen the river at 7576m. Use the same
  // clear view at +178m as the Seongsu passage review.
  ['seongsu','kr-river-01',7792.6,1],['han','kr-river-01',11025,2],
  ['nakdong','kr-cross-27',27245,0]
]
await localPage(async({resize,open,wait,run,still,clean,messages})=>{
  await resize(1250,769)
  await open('korea=11&lang=ko')
  await wait('lab.korea?.panel?.preview')
  for(const [name,id,s,view] of scenes){
    if(!quality&&!['jeju','han','nakdong'].includes(name))continue
    await run((id,s,view)=>{
      const p=lab.korea.panel
      if(!p.bundle||p.spec.id!==id){
        p.stageById(id)
        p.spec.start=s
        p.plan.view=view
        p.plan.cast=null
        p.refresh()
      }
    },id,s,view)
    await wait('lab.korea?.panel?.preview')
    const frame=await run((s,view,dt)=>{
      const {g,korea}=lab,ride=korea.panel.preview
      ride.changeCast({pilot:{id:-1,role:'road'},view,density:0,film:true,cast:null})
      ride.seek(s)
      ride.focus=null
      ride.time=ride.ticks=ride.speed=ride.distance=0
      g.clock=1
      g.reduced=true
      const {district}=g.korea.stages.get(ride.route)
      const mat=district.terrain.water.material
      if(!mat.tide){
        const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey()
        mat.tide={value:0}
        mat.onBeforeCompile=shader=>{
          compile(shader)
          shader.uniforms.krTime=mat.tide
        }
        mat.customProgramCacheKey=()=>key+'-clock-check'
        mat.needsUpdate=true
      }
      const gl=g.ren.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      const pixels=t=>{
        mat.tide.value=t
        g.render(ride,0,false)
        const out=new Uint8Array(w*h*4)
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,out)
        return out
      }
      pixels(1)
      const a=pixels(1),b=pixels(1+dt),c=pixels(1)
      let changed=0,replay=0,energy=0
      for(let i=0;i<a.length;i+=4){
        const delta=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3
        if(delta>=3)changed++
        energy+=delta
        if(Math.max(Math.abs(a[i]-c[i]),Math.abs(a[i+1]-c[i+1]),Math.abs(a[i+2]-c[i+2]))>1)replay++
      }
      const {x,y,width,height}=g.canvas.getBoundingClientRect()
      return {stage:ride.route.mode,station:ride.s,view,w,h,changed,replay,quality:g.level,
        detail:district.ctx.finishes.uniforms.krCivil.value,
        energy:Math.round(energy),shader:lab.shaderError,rect:{x,y,width,height,scale:1}}
    },s,view,report.seconds)
    clean()
    check.equal(frame.stage,id)
    check.equal(frame.shader,'')
    check.equal(frame.station,s)
    check.equal(frame.quality,quality)
    check.equal(frame.detail,Number(quality>=2))
    check.equal(frame.replay,0,name+' did not return to the original water state')
    check.ok(frame.changed>=12,name+' water did not move')
    const {rect,...stats}=frame
    await still('water-'+name,rect)
    report.frames.push({name,...stats})
    console.log(name,stats.changed,stats.replay,stats.energy)
  }
  report.warnings=[...new Set(messages)].slice(0,8)
})
if(process.argv[2]&&!process.argv[2].startsWith('--'))await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')
