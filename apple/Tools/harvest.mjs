// Let Three expand the actual material variants used on each route. The
// collector has no WebGL context, never draws pixels and runs offline.
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {createCanvas} from '@napi-rs/canvas'
import * as T from 'three'
import {shaderKey} from '../Web/shaderKey.js'
const root=fileURLToPath(new URL('../../',import.meta.url))
process.chdir(root)
const out=resolve('apple/Generated'),glsl=join(out,'glsl')
await mkdir(glsl,{recursive:true})
const file=join(out,'engine.mjs')
await build({stdin:{contents:[
  'engine','ride','route','freeride','atlas/route','wardrobe','fit','formation'].map(k=>"export * from './src/"+k+".js'").join('\n'),
  resolveDir:root},bundle:true,platform:'node',format:'esm',loader:{'.bin':'dataurl'},packages:'external',outfile:file})
const read=async name=>readFile(join(root,'public',name.replace(/^(\.\/|\/)/,'')))
globalThis.fetch=async f=>new Response(await read(String(f)))
globalThis.document={createElement:name=>{if(name!=='canvas')throw Error('Unexpected '+name);return createCanvas(1,1)}}
globalThis.window={devicePixelRatio:2}
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture(createCanvas(1,1))
T.FileLoader.prototype.loadAsync=async function(f){
  const bytes=await read(f)
  return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
}
const {Engine,Ride,Formation,partners,plan,Route,Freeride,prepareFreeride,atlasNames,catalog,styling,defaults,places,choices}=await import(file)
const canvas={width:744,height:1133,clientWidth:744,clientHeight:1133,addEventListener(){},removeEventListener(){},style:{}}
const limits={MAX_TEXTURE_SIZE:8192,MAX_SAMPLES:0,MAX_VERTEX_ATTRIBS:16,MAX_TEXTURE_IMAGE_UNITS:16,
  MAX_COMBINED_TEXTURE_IMAGE_UNITS:32,MAX_VERTEX_TEXTURE_IMAGE_UNITS:16,MAX_VERTEX_UNIFORM_VECTORS:256,
  MAX_FRAGMENT_UNIFORM_VECTORS:224,MAX_VARYING_VECTORS:31,VERSION:'WebGL 2.0',
  SCISSOR_BOX:[0,0,744,1133],VIEWPORT:[0,0,744,1133]}
const programs=new Map()
const gl=new Proxy({
  canvas,getParameter:k=>limits[k]??16,getContextAttributes:()=>({alpha:false}),
  getExtension:key=>['EXT_color_buffer_float','EXT_color_buffer_half_float','OES_texture_float_linear',
    'EXT_texture_filter_anisotropic'].includes(key)?{}:null,
  getShaderPrecisionFormat:()=>({precision:23}),createShader:type=>({type}),
  shaderSource:(s,code)=>s.code=code,attachShader:(p,s)=>p[s.type]=s.code,
  linkProgram:p=>{
    const vert=p.VERTEX_SHADER,frag=p.FRAGMENT_SHADER
    const key=shaderKey(vert,frag)
    const prior=programs.get(key)
    if(prior&&(prior.vert!==vert||prior.frag!==frag))throw Error('Duplicate shader key')
    programs.set(key,{vert,frag})
  },
  getShaderInfoLog:()=>'',getProgramInfoLog:()=>'',getProgramParameter:(p,k)=>k==='LINK_STATUS'?true:0
},{get(o,k){
  if(k in o)return o[k]
  if(k==='drawingBufferWidth')return canvas.width
  if(k==='drawingBufferHeight')return canvas.height
  if(k.toUpperCase()===k)return k
  return o[k]=k.startsWith('create')?()=>({}):()=>{}
}})
const g=new Engine()
await g.load(canvas,gl)
g.level=3;g.companion=true;g.resize()
async function save(){
  await Promise.all([...programs].flatMap(([key,p])=>['vert','frag'].map(type=>writeFile(join(glsl,key+'.'+type),p[type]))))
  await writeFile(join(out,'Programs.json'),JSON.stringify([...programs.keys()].sort()))
  console.log(programs.size+' materials')
}
function visit(route,at,mode='voyage',angles=[0,1]){
  const r=new Ride({route,mode,start:at})
  r.crank=1.21;r.guide.s=at+17
  g.pov=0;g.render(r,0,true)
  r.speed=13;r.watts=168;r.rpm=85
  for(const pov of angles){
    g.pov=pov;g.render(r,.017,false)
  }
  g.ren.compile(g.scene,g.cam)
  // Instanced, tinted crew and a second full rider both need real variants
  // for each world's lighting and fog, including the ski and foil mounts.
  const config=plan({kind:'group',size:8})
  const team=partners(config,g.hero.profile)
  g.partner(team.partner)
  r.formation=new Formation(config);r.formation.reset(r)
  g.pov=4;g.render(r,.017,false)
  g.partner(null)
}
try{
  // Include both textured face programs under each route's fog / lights.
  const portraits=catalog().filter(c=>['Yuna','San Kim'].includes(c.name))
  const world=new Route('voyage')
  visit(world,0)
  g.profile={resolve:1};g.resize();visit(world,22)
  g.profile=null;g.resize()
  if(!process.argv.includes('--quick')){
    for(const s of [157,1310,2450,5687,7140,10324,10980,17465,24690,31600])visit(world,s)
    for(const [name,at] of [['coast',406],['surf',765],['sky',17340],['trail',24638]]){
      visit(new Route(name),at,name,[0,1,2,3,4,5])
    }
    g.profile={wave:1,water:1,lod:3,resolve:0,aa:0};g.resize()
    visit(new Route('surf'),765,'surf')
    g.profile=null;g.resize()
    for(const {fit} of catalog()){
      g.hero.configure(fit);visit(world,157,'voyage',[0,3,4])
    }
    // Exercise each moving assembly against the route's actual light
    // and shadow variants before compiling the native program table.
    for(const [i,mtb] of choices.mtb.entries()){
      g.hero.configure({...portraits[i%2].fit,mtb,outfit:'raceKit'})
      visit(new Route('trail'),24638,'trail',[0,1,4,5])
    }
    g.hero.configure(defaults)
    const alps=await g.mountains()
    visit(alps,0,'bernard',[0,1,2,3,4,5])
    for(const [i,bike] of choices.bike.entries()){
      g.hero.configure({...portraits[i%2].fit,bike});visit(alps,0,'bernard',[0,1,2,3,4,5])
    }
    g.hero.configure(defaults)
    for(const row of g.alps.blocks)g.alps.pave(row)
    for(const at of [0,120,518,1406,4300,8950])visit(alps,at,'bernard',[0,1,2,3,4,5])
    alps.snow=true;visit(alps,750,'winter')
    for(const {fit} of portraits){g.hero.configure(fit);visit(alps,0,'winter')}
    g.hero.configure(defaults)
    await prepareFreeride()
    for(const at of [0,81,476,1313,3120]){
      visit(new Freeride(),at,'freeride',[0,1,5])
      visit(new Freeride(true),at,'snowpark')
    }
    const snow=await g.snowField()
    for(const storm of [true,false]){snow.storm=storm;for(const at of [0,7174,7214,snow.length*.75])visit(snow,at,'powder',[0,1,5])}
    for(const {fit} of portraits){
      g.hero.configure(fit)
      visit(snow,7174,'powder',[0,1,5])
      visit(new Freeride(),0,'freeride',[0,1,5])
    }
    g.hero.configure(defaults)
    for(const name of atlasNames){
      const route=await g.atlasCourse(name)
      for(const at of [0,places[name].entry,route.length*.45,...places[name].stops]){
        visit(route,at,name,[0,1,2,3,4,5])
      }
      for(const {fit} of portraits){
        g.hero.configure(fit)
        visit(route,places[name].entry,name,[0,1,2,3,4,5])
      }
      g.hero.configure(defaults)
      console.log(name,programs.size)
    }
  }
}finally{await save()}
