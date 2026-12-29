// Optional Vite experiment. The game never imports this file. Each material
// retains its own original shader, program key and texture bindings.
import {waterTime} from '../src/surfLight.js'
import {Pacing} from '../apple/Web/pacing.js'
import {starterByName} from '../src/wardrobe.js'

function replaceOne(source,anchor,next){
  if(source.split(anchor).length!==2)throw Error('Review study anchor · '+anchor)
  return source.replace(anchor,()=>next)
}

// Wind deposits fresh crystals across compacted tracks. All coordinates
// follow the road in metres. Reuse two mipped texture channels and never
// displace the contact plane, controls or underlying road geometry.
function crust(code){
  const start='float rutDepth=cover*'
  code=replaceOne(code,start,`
    vec2 crossWind=vec2(lateral+.31*along,.86*along-.18*lateral);
    float crystals=texture2D(ice,crossWind*vec2(.52,.157)+.117*mottling).r;
    vec2 eddies=texture2D(talus,crossWind*vec2(.186,.051)+.23*drift).rg;
    float patchCover=smoothstep(.163,.487,eddies.g+.36*packed+.34*rime);
    float compact=cover*clamp(tracks*(.61+.68*patchCover)+.18*rolling,0.,1.);
    float loose=cover*(1.-compact)*(1.-smoothstep(23.,95.,length(vViewPosition)));
    float scatter=(crystals-.35)*.51+(eddies.r-.21)*.42;
    slush*=1.+loose*(scatter-.092+.246*patchCover);
    slush*=mix(vec3(1.),vec3(.85,.937,1.04),loose*(1.-patchCover));
    `+start)
  code=replaceOne(code,'float melt=smoothstep(',`
    glaze=mix(glaze,vec3(.086,.157,.201)*(.58+.89*packed),.52*compact);
    float melt=smoothstep(`)
  const slope='vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);'
  code=replaceOne(code,slope,`
    rutDepth+=.018*loose*scatter+.007*compact*(packed-.29);
    `+slope)
  const rough='roughnessFactor=mix(.846,.294,bitumen);'
  code=replaceOne(code,rough,rough+`
    roughnessFactor=mix(roughnessFactor,.72+.18*(1.-patchCover),loose);
    roughnessFactor=mix(roughnessFactor,.189+.139*(1.-patchCover),compact);
  `)
  // Local approximation to warm light in translucent grains. Keep it
  // under the existing mountainside and tree occlusion, next to a cool,
  // grazing-angle return where the road is worn smooth.
  const anchor='reflectedLight.indirectDiffuse*=1.-treeShadow*.256;'
  return replaceOne(code,anchor,anchor+`
    float edgeSky=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
    float beam=directSun*(1.-treeShadow);
    float rimDust=smoothstep(.08,.81,ruts+.43*rime+.21*shoulder);
    vec3 frostLight=vec3(.164,.107,.051)*beam*rimDust;
    reflectedLight.indirectDiffuse+=loose*frostLight;
    reflectedLight.indirectSpecular+=compact*edgeSky*vec3(.173,.252,.354)*(.4+.6*beam);
    reflectedLight.indirectDiffuse*=1.-compact*.168;
  `)
}

// Drift sub-surface bubbles separately from a thinner, faster surface
// film. Frequencies are whole turns at the 2000 m and 1000 s wraps.
function aeration(code,reuse=false){
  const anchor='vec3 color=mix(face,whitewater,sat(foam*water));'
  const sources=reuse?`
    vec4 bubble=stream;
    vec4 laceTop=foamTex;`:`
    vec2 chamber=sheet*vec2(.084,.111)+vec2(-.051,.009)*scroll;
    vec2 rupture=coord*vec2(.232,.304)+vec2(.066,-.039)*scroll;
    vec4 bubble=polar(chamber+.21*displacement+.081*(low.ba-.5)+.029*N.xz);
    vec4 laceTop=polar(rupture+.085*(mid.rg-.5)+.016*(small.rg-.5));
  `
  return replaceOne(code,anchor,sources+`
    float fracture=smoothstep(.23,.7,laceTop.g*.65+.35*laceTop.r);
    float plunge=sat(.41*wall+.61*crest+.71*swash+.42*airLoad+.36*wake);
    float proximity=1.-smoothstep(15.,83.,dist);
    float gas=water*plunge*proximity*smoothstep(.22,.75,.56*bubble.g+.44*bubble.a);
    float gleam=sat(sunlight*(1.-.69*shade));
    vec3 transmitted=mix(vec3(.031,.226,.241),vec3(.112,.679,.64),gleam);
    transmitted*=.65+.56*bubble.b;
    transmitted*=mix(vec3(1.),vec3(.94,.45,.39),lowSun)*(1.-.44*marine);
    face=mix(face,transmitted,gas*.4*(1.-fresnel)*(1.-outside));
    face*=1.-.197*proximity*water*(1.-gas)*(.48+.52*wall);
    // Vent on the falling lip, impact zone and foil wake. Preserve an
    // open window through the middle of the wave.
    float vent=sat(.09*wall+.73*wall*rim+.66*crest+.69*boil+.91*wake+.62*crestLoad+.62*swash);
    float burst=proximity*vent*smoothstep(.48,.86,.59*laceTop.r+.41*bubble.g);
    foam=sat(foam*(1.+proximity*.49*(fracture-.49))+.57*burst);
    whitewater*=1.+proximity*.41*(fracture-.4);
    `+anchor)
}

// Re-use the independently animated samples already present in the
// reduced water program. No extra texture reads or geometry are needed.
function fastAeration(code){
  const anchor='vec3 col=mix(face,white,sat(wash*smoothstep(.21,.78,state.w)));'
  return replaceOne(code,anchor,`
    float closeWater=(1.-smoothstep(15.,83.,d))*smoothstep(.21,.78,state.w);
    float gas=closeWater*sat(.32*wall+.73*crest+.53*wake+.42*airLoad)
      *smoothstep(.26,.73,.58*columns.g+.42*thread.a);
    float vent=closeWater*sat(.72*rim*wall+.78*crest+.71*wake+.38*surge);
    float fracture=smoothstep(.26,.74,.61*foam.g+.39*lace.r);
    vec3 transmitted=mix(vec3(.031,.226,.241),vec3(.112,.679,.64),light*(1.-.69*roof));
    face=mix(face,transmitted*(.6+.52*lace.b),gas*.37*(1.-fresnel));
    face*=1.-.15*closeWater*(1.-gas);
    wash=wash*(1.+.32*closeWater*(fracture-.49))+.41*vent*fracture;
    white*=1.+.34*closeWater*(fracture-.42);
    `+anchor)
}

function grade(code){
  const anchor='color=mix(color,vec3(.814,.851,.902),liftFade);'
  return replaceOne(code,anchor,`
    float greyLevel=dot(color,vec3(.2126,.7152,.0722));
    float litPart=smoothstep(.41,.91,greyLevel);
    vec3 splitLight=mix(vec3(-.022,.003,.017),vec3(.05,.017,-.033),litPart);
    float rangeWeight=4.*greyLevel*(1.-greyLevel);
    color=clamp(color+rangeWeight*(splitLight+.088*(greyLevel-.46)),0.,1.);
    `+anchor)
}

const studies={
  winter:{material:g=>g.alps.mats.road,change:crust},
  surf:{material:g=>g.world.ocean.train.full,change:aeration},
  fast:{material:g=>g.world.ocean.train.fast,change:fastAeration}
}

function patch(mat,edit,name){
  const compile=mat.onBeforeCompile,cache=mat.customProgramCacheKey,base=cache.call(mat)
  let active=false,compiled=false
  return {
    set(on){
      if(active===on)return
      active=on
      mat.customProgramCacheKey=on?()=>base+'-study-'+name+(on==='reuse'?'-reuse':''):cache
      mat.onBeforeCompile=on?function(program,renderer){
        compile.call(this,program,renderer)
        program.fragmentShader=edit(program.fragmentShader,on==='reuse')
        compiled=true
      }:compile
      mat.needsUpdate=true
    },
    get compiled(){return compiled}
  }
}

export function prepareStudy(lab,width=1280,height=720,lightweight=false){
  if(!lab||lab.trainer.connected||lab.trainer.device||lab.room||lab.screen!=='home')
    throw Error('Open a fresh, unpaired local home screen')
  const {ride,g}=lab,{ren,optics,cam}=g,route=ride.mode
  const option=studies[route==='surf'&&lightweight?'fast':route]
  if(!option)throw Error('Use winter or surf')
  const original={fixed:lab.fixed,level:g.level,profile:g.hero.profile,settings:g.profile}
  lab.fixed=true
  g.hero.configure(starterByName('san').fit)
  g.level=3
  // Exercise the same shader branch as Endurance on a WebGL context.
  // This does not emulate the GPU or add MetalFX to the browser.
  g.profile=lightweight?new Pacing().profile(route==='surf',true):null
  g.resize()
  cam.aspect=width/height;cam.updateProjectionMatrix()
  const ratio=window.devicePixelRatio||1
  optics.resize(width/ratio,height/ratio,g.level,g.profile)
  const surface=patch(option.material(g),option.change,route)
  const finish=patch(optics.finish.material,grade,'grade')
  let current
  function mode(which='base'){
    const reuse=which==='reuse'&&route==='surf'&&!lightweight
    if(!reuse&&!['base','surface','grade','both'].includes(which))throw Error('Unknown comparison')
    surface.set(reuse?'reuse':which==='surface'||which==='both')
    finish.set(which==='grade'||which==='both')
    current=which
  }
  function frame(dt=0){
    g.render(ride,dt,false)
    if(lab.shaderError||ren.getContext().isContextLost())throw Error(lab.shaderError||'Lost context')
  }
  function place({s=route==='surf'?765:4660,pov=1,t=2.4,speed=16,light=0,watts=153}={}){
    lab.setupTake(ride,g,{route,s,pov,t,light,speed,watts,companion:false})
    for(let i=0;i<3;i++)frame()
    return {s:ride.s,speed:ride.speed,clock:g.clock,pov:g.pov,light:ride.skyMode,
      camera:[...cam.matrixWorld.elements,...cam.projectionMatrix.elements]}
  }
  function check(){
    const gl=ren.getContext()
    if(lab.shaderError||gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Render error in '+current)
    if(g.canvas.width!==width||g.canvas.height!==height)throw Error('Unexpected drawing buffer')
    return {width,height,surface:surface.compiled,grade:finish.compiled,
      calls:ren.info.render.calls,triangles:ren.info.render.triangles}
  }
  function dispose(){
    mode('base')
    g.hero.configure(original.profile);g.level=original.level;g.profile=original.settings;g.resize()
    lab.fixed=original.fixed
  }
  return {route,lightweight,mode,frame,place,check,dispose}
}

// Benchmark matched camera cuts at absolute time. These per-draw GPU timers
// intentionally exclude JS, presentation and refresh-rate limits. A fresh
// pass still rebuilds shadows. Never interpret them as live frame times.
export async function measureStudy(lab,study,clip,{rounds=8,frames=12,order=['base','surface','both','grade']}={}){
  const gl=lab.g.ren.getContext()
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  if(!ext)throw Error('GPU timer unavailable')
  const timings=Object.fromEntries(order.map(key=>[key,[]]))
  const reports={}
  let camera
  function prepare(key){
    study.mode(key)
    const pose=JSON.stringify(study.place(clip))
    if(camera&&camera!==pose)throw Error('Mismatched camera or time')
    camera=pose
    reports[key]=study.check()
  }
  for(const key of order)prepare(key)
  const yieldFrame=()=>new Promise(done=>setTimeout(done,8))
  for(let round=0;round<rounds;round++){
    // Reversed, rotated order limits the bias of heating and queue order.
    const index=Math.floor(round/2)%order.length
    const sequence=order.slice(index).concat(order.slice(0,index))
    if(round%2)sequence.reverse()
    for(const key of sequence){
      prepare(key)
      const timers=[]
      try{
        for(let j=0;j<frames;j++){
          const query=gl.createQuery()
          if(!query)throw Error('Missing timer')
          timers.push(query)
          gl.beginQuery(ext.TIME_ELAPSED_EXT,query)
          try{study.frame()}finally{gl.endQuery(ext.TIME_ELAPSED_EXT)}
        }
        gl.flush()
        const ready=()=>gl.getQueryParameter(timers.at(-1),gl.QUERY_RESULT_AVAILABLE)
        for(let n=0;n<400&&!ready();n++)await yieldFrame()
        if(!ready()||gl.getParameter(ext.GPU_DISJOINT_EXT))throw Error('Timer interrupted')
        const ms=timers.map(q=>gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)
        if(!ms.every(t=>Number.isFinite(t)&&t>0))throw Error('Empty timer')
        timings[key].push(ms)
        study.check()
      }finally{for(const q of timers)gl.deleteQuery(q)}
    }
  }
  const summary={}
  for(const [name,sets] of Object.entries(timings)){
    const sorted=sets.flat().sort((a,b)=>a-b)
    const at=q=>sorted[Math.ceil(q*sorted.length)-1]
    summary[name]={n:sorted.length,p50:at(.5),p90:at(.9),p95:at(.95)}
  }
  return {route:study.route,lightweight:study.lightweight,clip,rounds,frames,reports,summary,timings}
}

// Compare raw, uncompressed render targets before encoding a preview. A
// return to baseline checks whether temporal history biased the comparison.
export function compareStudy(lab,study,clip,order=['base','surface','grade','both']){
  const {g}=lab
  const canvas=document.createElement('canvas')
  const w=canvas.width=g.canvas.width,h=canvas.height=g.canvas.height
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  let camera,base
  const scores={}
  for(const key of [...order,'restore']){
    study.mode(key==='restore'?order[0]:key)
    const pose=JSON.stringify(study.place(clip))
    if(camera&&camera!==pose)throw Error('Mismatched camera or time')
    camera=pose
    study.check()
    ctx.drawImage(g.canvas,0,0)
    const data=ctx.getImageData(0,0,w,h).data
    if(!base){base=data;continue}
    let absolute=0,over=0,clipCount=0
    for(let i=0;i<data.length;i+=4){
      const delta=Math.abs(data[i]-base[i])+Math.abs(data[i+1]-base[i+1])+Math.abs(data[i+2]-base[i+2])
      absolute+=delta
      if(delta>=12)over++
      if(data[i]>=253&&data[i+1]>=253&&data[i+2]>=253)clipCount++
    }
    scores[key]={mae:absolute/(w*h*3),changed:over/(w*h),white:clipCount/(w*h)}
  }
  return {route:study.route,width:w,height:h,clip,scores}
}

// Isolate motion due to the water shader. Freeze camera, rig, sky, world
// origin and station. Only the shared water clock advances. Restore it
// even if an export or assertion fails.
export function waterProbe(lab,study,capture=()=>{},variant='surface'){
  if(study.route!=='surf')throw Error('Use the surf course')
  const {ride,g}=lab,{cam,optics,world,canvas}=g
  const clip={pov:2,s:765,t:1.75,speed:0,watts:0,light:0}
  study.mode(variant)
  const pose=study.place(clip)
  const origin=-Math.floor(ride.s/72)*72
  const before=world.ocean.clock.clone()
  const sample=document.createElement('canvas')
  const w=sample.width=canvas.width,h=sample.height=canvas.height
  const ctx=sample.getContext('2d',{alpha:false,willReadFrequently:true})
  let ref
  const result=[]
  try{
    for(const dt of [0,.5,1,0]){
      waterTime(world.ocean.clock,clip.t+dt)
      optics.render(0,0,!g.reduced,origin)
      study.check()
      const mat=[...cam.matrixWorld.elements,...cam.projectionMatrix.elements]
      if(mat.some((n,i)=>n!==pose.camera[i])||ride.s!==pose.s||ride.speed!==0||ride.watts!==0)
        throw Error('Water test moved')
      ctx.drawImage(canvas,0,0)
      const bytes=ctx.getImageData(0,0,w,h).data
      ref??=bytes
      let total=0,changed=0
      for(let i=0;i<bytes.length;i+=4){
        const delta=Math.abs(bytes[i]-ref[i])+Math.abs(bytes[i+1]-ref[i+1])+Math.abs(bytes[i+2]-ref[i+2])
        if(delta>=12)changed++
        total+=delta
      }
      capture(sample,result.length)
      result.push({dt,mae:total/(3*w*h),changed:changed/(w*h)})
    }
    return {clip,w,h,variant,result}
  }finally{
    world.ocean.clock.copy(before)
    study.mode('base')
    study.frame()
  }
}

// Would a small-displacement water reflection cache apply here? Only
// test the most permissive translation gate, not the whole algorithm.
// This measures the upper bound on eligible pairs of successive views.
export function reflectionSweep(lab){
  if(!lab||lab.ride.mode!=='seoul'||lab.room||lab.screen!=='home'||lab.trainer.connected||lab.trainer.device)
    throw Error('Use the unpaired Seoul home screen')
  const {g,ride}=lab
  const saved={fixed:lab.fixed,level:g.level}
  lab.fixed=true
  g.level=2
  const dpr=window.devicePixelRatio||1
  g.cam.aspect=16/9;g.cam.updateProjectionMatrix()
  g.optics.resize(512/dpr,288/dpr,2)
  const samples=[]
  try{
    for(const speed of [0,3,4,15]){
      let previous,eligible=0
      const distances=[]
      for(let i=0;i<=60;i++){
        lab.setupTake(ride,g,{route:'seoul',s:1370+speed*i/60,pov:0,t:2.4+i/60,light:0,
          speed,watts:speed?153:0,companion:false})
        g.render(ride,0,false)
        if(previous){
          const step=g.cam.position.distanceTo(previous)
          if(step<Math.sqrt(.003))eligible++
          distances.push(step)
        }
        previous=g.cam.position.clone()
      }
      if(lab.shaderError||g.ren.getContext().getError()!==0)throw Error(lab.shaderError||'WebGL')
      samples.push({speed,eligible,min:Math.min(...distances),max:Math.max(...distances)})
    }
    return samples
  }finally{
    lab.fixed=saved.fixed;g.level=saved.level;g.resize()
  }
}
