// Cross-compile the very same Three shaders for native Metal. Build tool
// only. The app contains no translator and never downloads shader code.
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import {readFile,writeFile,mkdir,access} from 'node:fs/promises'
import {availableParallelism} from 'node:os'
const run=promisify(execFile)
const base=fileURLToPath(new URL('../Generated/',import.meta.url))
const glsl=join(base,'glsl'),out=join(base,'metal')
const keys=JSON.parse(await readFile(join(base,'Programs.json'),'utf8'))
if(!keys.length||!keys.every(k=>/^[0-9a-f]{16}$/.test(k)))throw Error('Invalid shader index')
const manifest={},failed=[]
const source=code=>code.replace(/^#version 300 es/,'#version 310 es').replace(/\baverage\b/g,'pelAverage')
const typeNumber={float:5126,vec2:35664,vec3:35665,vec4:35666,int:5124,uint:5125,bool:35670,
  ivec2:35667,ivec3:35668,ivec4:35669,mat2:35674,mat3:35675,mat4:35676,
  usampler2D:36306,sampler2D:35678,sampler3D:35679,samplerCube:35680,sampler2DArray:36289}
const infoType=type=>{
  if(!typeNumber[type])throw Error('Unsupported type '+type)
  return typeNumber[type]
}
const exists=async path=>{try{await access(path);return true}catch{return false}}
function addFields(p,info,msl,vertex){
  const where=vertex?'v':'f'
  if(vertex)p.a=(info.inputs||[]).map(f=>({name:f.name,type:infoType(f.type),size:1,location:f.location}))
  const entries=p.u
  function field(name,t,offset,dimensions,stride){
    const type=info.types?.[t],items=dimensions?.[0]||1
    if(type){
      for(let i=0;i<items;i++)for(const sub of type.members){
        field(name+(dimensions?'['+i+']':'')+'.'+sub.name,sub.type,offset+sub.offset+i*(stride||0),sub.array,sub.array_stride)
      }
    }else{
      const key=name+(dimensions?'[0]':'')
      let row=entries.find(v=>v.name===key)
      if(!row){
        row={name:key,type:infoType(t),size:items,location:entries.length}
        entries.push(row)
      }
      row[where]=offset
      if(stride)row.stride=stride
    }
  }
  for(const buffer of info.ubos||[]){
    p[where+'size']=buffer.block_size
    for(const item of info.types[buffer.type].members)field(item.name,item.type,item.offset,item.array,item.array_stride)
  }
  const slots=[...msl.matchAll(/\b([a-zA-Z_]\w*)\s+\[\[texture\((\d+)\)\]\]/g)]
  for(const tex of info.textures||[]){
    const slot=slots.find(m=>m[1]===tex.name||m[1]===tex.name+'0'||m[1]==='_'+tex.name)
    if(!slot)throw Error('No texture slot '+tex.name+' '+slots.map(m=>m[1]).join(' '))
    const name=tex.name+(tex.array?'[0]':'')
    let row=entries.find(v=>v.name===name)
    if(!row){
      row={name,type:infoType(tex.type),size:tex.array?.[0]||1,location:entries.length,texture:true}
      entries.push(row)
    }
    row[where]=Number(slot[2])
  }
}
const sim=process.argv.includes('--sim'),skip=process.argv.includes('--translate')
const sdk=sim?'iphonesimulator':'iphoneos'
const sdkroot=(await run('xcrun',['--sdk',sdk,'--show-sdk-path'])).stdout.trim()
const compiler=(await run('xcrun',['--sdk',sdk,'-f','metal'])).stdout.trim()
const target=sim?'air64-apple-ios17.0-simulator':'air64-apple-ios17.0'
const air=join(base,'air-'+sdk),bundle=resolve(base,'../PelagicData')
await mkdir(air,{recursive:true})
await mkdir(out,{recursive:true})
async function convert(key){
  const cwd=join(out,key)
  await mkdir(cwd,{recursive:true})
  const meta=join(cwd,'info.json')
  const compile=async(stage)=>{
    const path=join(air,key+'.'+stage+'.air')
    if(skip||(!process.argv.includes('--rebuild')&&await exists(path)))return
    const src=join(cwd,stage+'.metal')
    await run(compiler,['-std=metal3.0','-target',target,'-isysroot',sdkroot,'-c',src,'-o',path],{cwd})
  }
  if(await exists(meta)&&!process.argv.includes('--rebuild')){
    manifest[key]=JSON.parse(await readFile(meta,'utf8'))
  }else{
    const writeStage=async stage=>{
      const gl=await readFile(join(glsl,key+'.'+stage),'utf8')
      await writeFile(join(cwd,'game.'+stage),source(gl))
    }
    await Promise.all(['vert','frag'].map(writeStage))
    await run('glslang',['-l','-V','-R','--aml','--amb','--sdub','Params','0','0','-Os','game.vert','game.frag'],{cwd})
    const p={u:[],vsize:0,fsize:0}
    for(const stage of ['vert','frag']){
      const vertex=stage==='vert'
      const spv=stage+'.spv'
      const [reflect,msl]=await Promise.all([
        run('spirv-cross',[spv,'--reflect'],{cwd}),
        run('spirv-cross',[spv,'--msl','--msl-version','23000','--msl-ios','--flip-vert-y','--fixup-clipspace',
          '--rename-entry-point','main',(vertex?'vs':'fs')+key,stage],{cwd,maxBuffer:4e6})
      ])
      const info=JSON.parse(reflect.stdout)
      // GLSL links by varying name. SPIRV-Cross can number the same
      // declarations differently after removing unused fragment inputs.
      const code=msl.stdout.replace(/\b(\w+)\s+\[\[user\(locn\d+\)/g,'$1 [[user(ride_$1)')
      await writeFile(join(cwd,stage+'.metal'),code)
      await writeFile(join(cwd,stage+'.json'),reflect.stdout)
      addFields(p,info,msl.stdout,vertex)
    }
    await writeFile(meta,JSON.stringify(p))
    manifest[key]=p
  }
  for(const stage of ['vert','frag'])await compile(stage)
}
const work=keys.slice()
const jobs=Number(process.env.PELAGIC_SHADER_JOBS??10)
if(!Number.isInteger(jobs)||jobs<1||jobs>10)throw Error('Expected PELAGIC_SHADER_JOBS between 1 and 10')
await Promise.all(Array.from({length:Math.min(jobs,Math.max(1,availableParallelism()-2))},async()=>{
  while(work.length){
    const k=work.shift()
    try{await convert(k)}
    catch(e){
      const detail=(e.stdout||e.stderr||e.message).split('\n').filter(x=>x.trim()&&!x.startsWith('game.')).slice(0,5)
      failed.push([k,...detail])
    }
  }
}))
await writeFile(join(base,'compile-errors.json'),JSON.stringify(failed,null,2))
console.log(keys.length+' programs, '+failed.length+' failed')
if(failed.length){console.error(failed.slice(0,3));process.exit(1)}
if(!skip){
  const objects=keys.flatMap(k=>['vert','frag'].map(s=>join(air,k+'.'+s+'.air')))
  const product=join(base,sim?'Pelagic-sim.metallib':'Pelagic.metallib')
  await run('xcrun',['--sdk',sdk,'metallib',...objects,'-o',product],{maxBuffer:2e6})
  await writeFile(join(base,'Shaders.json'),JSON.stringify(Object.fromEntries(keys.map(k=>[k,manifest[k]]))))
}
