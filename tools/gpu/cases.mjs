// SPDX-License-Identifier: MIT
// Still-image parity checks only. The isolated local-page launcher never
// attaches to a user's Chrome profile. No timer queries or hardware rides.
// node tools/gpu/cases.mjs --suite smoke --renderer webgl2 --repeat 2 --out /tmp/pelagic-ref
// node tools/gpu/cases.mjs --suite smoke --renderer webgpu --repeat 1 --out /tmp/pelagic-new
// node tools/gpu/compare.mjs /tmp/pelagic-ref /tmp/pelagic-new
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {localPage} from '../korea/local-page.mjs'
import {scenes} from '../../src/korea/scenes.js'

const bridge=[
  ['entry',7576,1.25,0],['under',7614.6,5.11,1],['exit',7654,9.05,3]
]
const views=[[0,'chase'],[1,'side'],[3,'front']]
// These are fixed samples of the original Seongsu Yuna experiment. In
// particular, the crank and wheel are functions of exact time, not of ticks.
const underpasses=bridge.flatMap(([phase,s,t,short])=>views.map(([view,name])=>({
  id:'seongsu-'+phase+'-'+name,route:'kr-river-01',s,t,view,smoke:view===short
})))
function scene(number,id,view,t){
  const {s,watts,id:route,pilot,cast}=scenes.find(row=>row.number===number)
  return {id,route,s,watts,pilot,cast,density:2,view,t,smoke:true}
}
const classic=(route,s,view,t,smoke=false)=>({id:route,route,s,view,t,smoke})
export const fullCases=[
  ...underpasses,
  scene('01','gwanghwamun',0,1.25),scene('11','jeju',0,1.25),scene('09','ihwaryeong',4,2.81),
  classic('tokyo',2460,0,4.1,true),
  classic('surf',765,2,1.75,true),classic('sky',721,2,2.34,true),
  classic('voyage',99,0,1.1),classic('coast',707,1,1.1),classic('trail',448,0,1.25),
  classic('bernard',673,1,1.42),classic('freeride',448,0,1.1),classic('powder',7178,1,1.1)
].map(c=>({watts:180,rpm:84,speed:10,sky:0,seed:7,density:0,cast:null,pilot:{id:-1,role:'road'},...c}))
export const smokeCases=fullCases.filter(c=>c.smoke)
const remaining=[
  scene('02','heunginjimun',1,1.48),scene('03','yeouido',3,4.12),
  scene('04','jamsil',1,3.24),scene('05','namsan',3,7.41),
  scene('06','bugak',2,1.29),scene('07','ara',4,2.5),
  scene('08','cross-han',0,3.21),scene('10','busan',0,8.1),
  classic('seoul',1370,0,4.7),classic('nyc',2354,1,3.75),
  classic('yosemite',4637,0,1.79),classic('zion',2602,2,5.37),
  classic('winter',512,2,5.11),classic('snowpark',364,1,3.99),
  classic('tour',17340,0,1.51)
].map(c=>({watts:180,rpm:84,speed:10,sky:0,seed:7,density:0,cast:null,pilot:{id:-1,role:'road'},...c,moving:true}))
// The baseline predates the Korea modules. The script can be run from a
// clean git archive of that game, with the test runner left in this tree.
export const originalCases=[...fullCases,...remaining].filter(c=>!c.route.startsWith('kr-'))
const compactRoutes=['seongsu-under-side','gwanghwamun','jeju','ihwaryeong','tokyo','surf','sky','powder','yosemite']
export const compactCases=[
  ...[...fullCases,...remaining].filter(c=>compactRoutes.includes(c.id)),
  {...fullCases[0],id:'crosswalk',s:7628.6,view:4,t:11.076923,speed:6.5,density:2}
]
// Same positions and rider on independent software backends. The
// production session also defers the compressed textures until selection.
export const waysideCases=[
  ['ihwa-bend','kr-cross-14',1405,0],
  ['ihwa-wet','kr-cross-14',1471,4,4],
  ['sangju','kr-cross-16',7426,0],
  ['bukhan-shore','kr-bukhan-02',10803,1],
  ['estuary','kr-cross-27',27330,5],
  ['cliff','kr-jeju-01',15902,2],
  ['seoul-south','kr-river-01',7589,0],
  ['capital','kr-city-01',1981,0],
  ['taebaek','kr-hangye-01',6500,0],
  ['ara-gate','kr-cross-01',396,0]
].map(([id,route,s,view,sky=0])=>({...fullCases[0],id,route,s,view,sky,t:5})).concat(originalCases)
const groups={wayside:waysideCases,smoke:smokeCases,full:fullCases,extended:remaining,worlds:[...fullCases,...remaining],
  original:originalCases,compact:compactCases}
const defaults={width:960,height:540,quality:2,seed:7219321,draws:2}
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')

// Runs only in an ephemeral localPage tab, before the project entry module.
// The rendering clock and rider state are set independently below.
function init(origin,settings){
  if(location.origin!==origin)return
  let n=settings.seed
  Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
  localStorage.setItem('pelagic.settings.v1',JSON.stringify({
    language:'en',quality:settings.quality,reduced:true,sound:false,collect:false,companion:false
  }))
}

// Optional development probe, installed on the first WebGL pass only. Read
// the expanded GLSL and the linked interface, never textures, uniforms'
// runtime values or the user's settings. Do not instrument the control pass.
export function collectGLSL(origin){
  if(location.origin!==origin)return
  const api=WebGL2RenderingContext.prototype
  const {linkProgram,useProgram}=api
  const linked=[],used=new Set(),ids=new WeakMap()
  api.linkProgram=function(program){
    const result=linkProgram.call(this,program)
    if(!this.getProgramParameter(program,this.LINK_STATUS))return result
    const shaders=this.getAttachedShaders(program)
    const source=type=>this.getShaderSource(shaders.find(s=>this.getShaderParameter(s,this.SHADER_TYPE)===type))
    const active=(kind,get)=>Array.from({length:this.getProgramParameter(program,kind)},(_,i)=>{
      const {name,size,type}=get.call(this,program,i)
      return [name,size,type]
    })
    ids.set(program,linked.length)
    linked.push({v:source(this.VERTEX_SHADER),f:source(this.FRAGMENT_SHADER),
      uniforms:active(this.ACTIVE_UNIFORMS,this.getActiveUniform),
      attrs:active(this.ACTIVE_ATTRIBUTES,this.getActiveAttrib)})
    return result
  }
  api.useProgram=function(program){
    if(ids.has(program))used.add(ids.get(program))
    return useProgram.call(this,program)
  }
  window.glslProbe={linked,used}
}

export async function shaderList(page,indices,programs,unique){
  const selected=await page.run(()=>[...glslProbe.used])
  const missing=selected.filter(id=>!indices.has(id))
  // Chunk readback so city material variants need only small pipe messages.
  for(let i=0;i<missing.length;i+=4){
    const chunk=missing.slice(i,i+4)
    const rows=await page.run(ids=>ids.map(id=>glslProbe.linked[id]),chunk)
    for(const [j,p] of rows.entries()){
      assert.ok(p?.v&&p.f,'Missing shader source')
      const hash=digest(p.v+'\0'+p.f)
      if(!unique.has(hash)){
        unique.set(hash,programs.length)
        programs.push(p)
      }
      indices.set(chunk[j],unique.get(hash))
    }
  }
  const result=[...new Set(selected.map(id=>indices.get(id)))].sort((a,b)=>a-b)
  assert.ok(result.length,'No drawing programs observed')
  return result
}
async function start(backend,settings){
  const {g,trainer}=lab
  if(!lab.fixed||trainer.connected||trainer.device)throw Error('Expected the offline lab')
  const gl=g.ren.getContext()
  let adapter
  if(backend==='webgpu'){
    adapter=gl.device?.adapterInfo?.architecture
    if(gl.pelagicGPU!==true||adapter!=='swiftshader')throw Error('Expected software WebGPU. No fallback capture allowed.')
  }else{
    const dbg=gl.getExtension('WEBGL_debug_renderer_info')
    adapter=dbg&&gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)
    if(gl.pelagicGPU||!(gl instanceof WebGL2RenderingContext)||!/SwiftShader/i.test(adapter))
      throw Error('Expected software WebGL 2')
  }
  const [{Ride},{KoreaRide},{StageStore,loadIndex},{KoreaWorld},{starterByName}]=await Promise.all([
    import('/src/ride.js'),settings.original?{}:import('/src/korea/journey.js'),
    settings.original?{}:import('/src/korea/course.js'),
    settings.original?{}:import('/src/korea/world.js'),import('/src/wardrobe.js')
  ])
  const canvas=g.canvas
  for(const node of document.body.children)if(node!==canvas)node.style.setProperty('display','none','important')
  canvas.style.cssText='display:block!important;position:fixed!important;inset:0!important;width:100%!important;height:100%!important;opacity:1!important;transform:none!important;filter:none!important'
  await document.fonts.ready
  g.reduced=true
  g.pixelScale=1
  g.level=settings.quality
  g.companion=false
  g.effects.collect=false
  g.hero.configure(starterByName('Yuna').fit)
  g.resize()
  const {width,height}=canvas
  if(width!==settings.width||height!==settings.height||devicePixelRatio!==1)
    throw Error('Unexpected framebuffer '+width+'x'+height)
  window.parity={Ride,KoreaRide,StageStore,loadIndex,KoreaWorld}
  return {adapter,version:navigator.userAgent.match(/(?:Headless)?Chrome\/[\d.]+/)?.[0],width,height,
    limits:gl.pelagicGPU?{streams:gl.device.limits.maxVertexBuffers,floatFilter:gl.floatFilter}:null}
}

async function draw(spec,settings){
  const {g}=lab
  const p=window.parity
  let ride
  const {route:id,view,t,pilot,cast,seed,density,rpm,speed,watts,sky}=spec
  let s=spec.s
  const korean=id.startsWith('kr-')
  if(korean){
    if(!p.store){
      const {terrainArt}=await import('/src/landscape/pack.js')
      if(!await terrainArt(g.art))throw Error('Wayside map pack unavailable')
      p.store=new p.StageStore(await p.loadIndex())
    }
    const bundle=await p.store.load(id)
    g.korea??=new p.KoreaWorld(g)
    g.korea.keep(bundle.route)
    g.korea.prepare(bundle)
    if(s<0)s+=bundle.route.length
    const config={pilot,view,density,cast,seed,film:true}
    ride=new p.KoreaRide(bundle.route,{start:s,config})
    ride.seek(s)
    ride.focus=null
  }else{
    if(g.korea){g.korea.reset();g.korea.dispose();g.korea=null}
    let route=null
    if(['tokyo','seoul','nyc','yosemite','zion'].includes(id))route=await g.atlasCourse(id)
    if(['bernard','winter'].includes(id)){route=await g.mountains();route.snow=id==='winter'}
    if(id==='powder'){route=await g.snowField();route.storm=true}
    if(['freeride','snowpark'].includes(id)){
      const {Freeride,prepareFreeride}=await import('/src/freeride.js')
      await prepareFreeride()
      route=new Freeride(id==='snowpark')
    }
    if(id==='tour'){
      const {GrandTour}=await import('/src/tour.js')
      ride=new GrandTour({pass:await g.mountains(),powder:await g.snowField()})
      if(!ride.locate(0,0,s))throw Error('Tour station')
    }else ride=new p.Ride({mode:id,start:s,route,seed:0})
  }
  Object.assign(ride,{time:t,ticks:Math.round(t*120),speed,watts,rpm,
    crank:(1.02+(t-1.25)*2*Math.PI*rpm/60)%(Math.PI*2),wheel:t*speed/.352,
    skyMode:sky,companion:false,collect:false})
  if(settings.keepRide)p.ride=ride
  g.reduced=!spec.moving
  g.clock=t
  g.pov=korean?0:view
  const expected=({winter:'bernard',snowpark:'freeride',tour:'voyage'})[id]||id
  if(ride.route.mode!==expected||ride.s!==s||g.level!==settings.quality)
    throw Error('Wrong scene or quality '+id+' '+ride.route.mode+' '+ride.s+' '+s)
  for(let i=0;i<settings.draws;i++)await g.render(ride,0,false)
  const gl=g.ren.getContext()
  if(gl.pelagicGPU)await gl.device.queue.onSubmittedWorkDone()
  else{
    const error=gl.getError()
    if(gl.isContextLost()||error!==gl.NO_ERROR)throw Error('WebGL error '+error)
  }
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())))
  if(lab.shaderError||lab.trainer.connected||lab.trainer.device||!lab.fixed)
    throw Error(lab.shaderError||'Offline guard lost')
  const {cam,hero,canvas,optics}=g
  const r=ride.r
  const subject=korean&&!g.korea.standard?g.korea.actor.root:hero.root
  const state={
    route:ride.route.mode,s:ride.s,lane:ride.lane,view:korean?ride.korea.view:g.pov,
    position:[r.x,r.y,r.z??-s],road:[r.yaw,r.pitch,r.bank,r.curvature],
    time:ride.time,ticks:ride.ticks,clock:g.clock,speed:ride.speed,watts:ride.watts,rpm:ride.rpm,
    crank:ride.crank,wheel:ride.wheel,sky:ride.skyMode,
    sun:g.light.sun.value.toArray(),light:g.sun.intensity,ambient:g.sky.intensity,
    cast:ride.korea?.cast?.ids??[],pilot:ride.korea?.pilot??pilot,
    rider:subject.matrixWorld.toArray(),camera:cam.matrixWorld.toArray(),
    projection:cam.projectionMatrix.toArray(),fov:cam.fov,near:cam.near,far:cam.far,
    level:g.level,reduced:g.reduced,pixels:[canvas.width,canvas.height],
    buffer:[optics.main.width,optics.main.height],samples:optics.main.samples,
    shadow:g.sun.shadow.mapSize.toArray(),film:ride.korea?.film??false
  }
  JSON.stringify(state,(_,v)=>{
    if(v===undefined||typeof v==='number'&&!Number.isFinite(v))throw Error('Invalid state '+_)
    return v
  })
  return state
}

async function loadPage(page,renderer,settings){
  const {base,call,run,wait,clean}=page
  // localPage.open checks the real WebGL2 context. Do not call getContext
  // a second time on a WebGPU canvas, or allow fallback to pass as WebGPU.
  const query='route=voyage&team=solo&lang=en&renderer='+renderer+'&software=1&detail='+settings.detail
  if(renderer==='webgl2')await page.open(query)
  else{
    await call('Page.navigate',{url:base+'/?'+query})
    await wait('window.lab?.fixed && !window.pelagicError',900)
  }
  clean()
  return run(start,renderer,settings)
}

export async function capture({out,suite='smoke',renderer='webgl2',repeat=2,only=[],quality=2,shaders,detail='native',reference=false}){
  assert.ok(['webgl2','webgpu'].includes(renderer),'Use webgl2 or webgpu')
  assert.ok(Object.hasOwn(groups,suite),'Use smoke, full, extended, worlds, original, compact or wayside')
  if(shaders)assert.ok(renderer==='webgl2'&&shaders.endsWith('.json'),'--shaders requires WebGL 2 and a JSON path')
  assert.ok([0,1,2,3].includes(quality),'Quality must be 0, 1, 2 or 3')
  assert.ok([1,2].includes(repeat),'Use one or two independent passes')
  // Older callers pass --only without --suite to sample across the worlds.
  const pool=suite==='wayside'||suite==='compact'?groups[suite]:groups.worlds
  const list=only.length?pool.filter(c=>only.includes(c.id)):groups[suite]
  if(only.length)assert.equal(list.length,only.length,'Unknown or repeated case ID')
  assert.ok(out,'Specify an empty --out directory outside the source tree')
  const dir=resolve(out)
  await mkdir(dir,{recursive:true})
  assert.equal((await readdir(dir)).length,0,'Output directory is not empty')
  assert.ok(['native','enhanced'].includes(detail))
  if(detail==='enhanced')assert.ok(renderer==='webgpu'&&quality>=2&&!reference)
  const scale=reference?2:1
  const settings={...defaults,width:defaults.width*scale,height:defaults.height*scale,quality,detail}
  if(list.every(c=>!c.route.startsWith('kr-')))settings.original=true
  const manifest={
    format:'pelagic-stills-1',status:'partial',renderer,suite:only.length?'selected':suite,
    settings,repeat,scenes:list,script:digest(await readFile(fileURLToPath(import.meta.url))),records:[]
  }
  const save=()=>writeFile(join(dir,'manifest.json'),JSON.stringify(manifest,null,2)+'\n')
  await save()
  await localPage(async page=>{
    await page.resize(settings.width,settings.height)
    await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
      '('+init.toString()+')('+JSON.stringify(page.base)+','+JSON.stringify(settings)+')'})
    const probe=shaders&&await page.call('Page.addScriptToEvaluateOnNewDocument',{source:
      '('+collectGLSL.toString()+')('+JSON.stringify(page.base)+')'})
    for(let pass=1;pass<=repeat;pass++){
      const captureShaders=probe&&pass===1
      const programs=[],indices=new Map(),unique=new Map()
      if(pass>1){
        await page.call('Page.navigate',{url:'about:blank'})
        await page.wait('location.href==="about:blank" && !window.lab')
      }
      const browser=await loadPage(page,renderer,settings)
      if(manifest.browser)assert.deepEqual(browser,manifest.browser)
      manifest.browser=browser
      for(const spec of list){
        if(captureShaders)await page.run(()=>{glslProbe.used.clear()})
        const state=await page.run(draw,spec,settings)
        assert.deepEqual(state.pixels,[settings.width,settings.height])
        assert.deepEqual(state.buffer,state.pixels.map(v=>detail==='enhanced'?Math.round(v*1.25):v))
        assert.deepEqual(state.cast,spec.cast?.ids??[])
        const key=spec.id+'-'+pass
        await page.still(key)
        page.clean()
        const file=key+'.png'
        const sha256=digest(await readFile(join(dir,file)))
        const glsl=captureShaders?await shaderList(page,indices,programs,unique):undefined
        const compute=renderer==='webgpu'?await page.run(()=>{
          const gl=lab.g.ren.getContext()
          if(!gl.pelagicGPU||gl.lost)throw Error('Unexpected renderer recovery')
          return {...gl.stats,pose:{...gl.poses.stats},cache:{...gl.compile.stats}}
        }):undefined
        // Three's renderer statistics include all scene passes after
        // the per-frame reset, independent of the wall clock or adapter.
        const draws=await page.run(()=>{
          const {calls,triangles}=lab.g.ren.info.render
          return {calls,triangles}
        })
        assert.ok(draws.calls>0&&draws.triangles>0)
        manifest.records.push({id:spec.id,pass,file,sha256,state,glsl,compute,draws})
        await save()
        console.log(renderer,pass+'/'+repeat,spec.id,sha256.slice(0,12))
      }
      if(captureShaders){
        await page.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:probe.identifier})
        const json=JSON.stringify({programs})
        await writeFile(shaders,json,{flag:'wx'})
        manifest.glsl={programs:programs.length,sha256:digest(json)}
        console.log('Distinct GLSL programs',programs.length)
      }
    }
    manifest.warnings=[...new Set(page.messages)].slice(0,10)
  },{gpu:renderer==='webgpu',screens:dir})
  manifest.status='complete'
  await save()
  return manifest
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {values:v}=parseArgs({options:{out:{type:'string'},suite:{type:'string'},renderer:{type:'string'},
    reference:{type:'boolean'},detail:{type:'string'},only:{type:'string'},quality:{type:'string'},repeat:{type:'string'},shaders:{type:'string'},list:{type:'boolean'},help:{type:'boolean'}}})
  if(v.help)console.log('node tools/gpu/cases.mjs --out DIR [--suite smoke|full|extended|worlds|original|compact|wayside] [--renderer webgl2|webgpu] [--quality 2] [--detail native|enhanced] [--reference] [--repeat 1|2] [--only id,id] [--list] [--shaders GLSL.json]')
  else if(v.list){
    const suite=v.suite??'worlds'
    assert.ok(Object.hasOwn(groups,suite),'Unknown suite')
    console.table(groups[suite].map(({id,s,t,view,smoke})=>({id,s,t,view,smoke})))
  }
  else await capture({out:v.out,suite:v.suite,renderer:v.renderer,only:v.only?.split(','),
    detail:v.detail,reference:v.reference,quality:Number(v.quality??2),repeat:Number(v.repeat??2),shaders:v.shaders})
}

export {init,loadPage,draw}
