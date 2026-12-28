// Offline build, run from the repository root with npm run ipad:prepare.
// Keep the game, the linked functions and their reflection table in sync.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../../',import.meta.url))
const flags=new Set(process.argv.slice(2))
const sim=flags.has('--sim'),device=flags.has('--device')
if(sim&&device)throw Error('Choose one SDK or omit both flags for a universal workspace.')
const run=(name,args)=>{
  const result=spawnSync(name,args,{cwd:root,stdio:'inherit'})
  if(result.error)throw result.error
  if(result.status!==0)throw Error(name+' failed with status '+result.status)
}
const step=(name,...args)=>run(process.execPath,['--max-old-space-size=8100','apple/Tools/'+name+'.mjs',...args])
const opts=flags.has('--rebuild')?['--rebuild']:[]
if(!flags.has('--web')){
  run('xcrun',['-f','metal'])
  run('xcrun',['-f','metallib'])
  run('/usr/bin/which',['glslang','spirv-cross'])
  step('harvest')
  if(!sim)step('compile',...opts)
  if(!device)step('compile','--sim',...opts)
  step('prepare',sim?'--sim':device?'--metal':'--both')
}else step('prepare')
