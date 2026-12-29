#!/usr/bin/env node
// SPDX-License-Identifier: MIT
import {build} from 'esbuild'
import {spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {assets,project,sdk} from './sdk.mjs'

const host=sdk()
const options=process.argv.slice(2)
if(!options.includes('--out'))options.push('--out',resolve('releases/Tokyo-host'))
function flag(name){
  const index=options.indexOf(name)
  if(index===-1)return false
  options.splice(index,1)
  return true
}
const check=flag('--check-pose'),controls=flag('--check-controls'),meter=flag('--check-meter')
const proof=options.indexOf('--view')
let camera
if(proof!==-1){
  const [station,view=0,dusk=.17,front=0,swap=0,clock=0]=options[proof+1].split(',').map(Number)
  if(![station,view,dusk,front,swap,clock].every(Number.isFinite))throw Error('Invalid camera values')
  camera={station,view,dusk,front,swap,clock}
  options.splice(proof,2)
}
if((controls||meter)&&!camera)throw Error('Runtime checks require --view to keep rider preferences unchanged.')
if(!existsSync(join(assets,'index.json')))throw Error('Run npm run tokyo:pack first.')
// Resolve the same build-time environment flags as Vite before the host
// links its r188 renderer. No WebGL library is baked into the host script.
const entry='.threert/ride.mjs'
await build({absWorkingDir:project,entryPoints:['src/main.js'],outfile:entry,
  loader:{'.css':'text'},format:'esm',target:'es2022',platform:'browser',bundle:true,packages:'external',
  define:{'import.meta.env':JSON.stringify({MODE:'threert',BASE_URL:'/'}),__PELAGIC_PACKED__:'false',
    __CHECK_POSE__:String(check),__CHECK_CONTROLS__:String(controls),__CHECK_METER__:String(meter),
    __VIEW__:JSON.stringify(camera??null)}})
const result=spawnSync(process.execPath,[join(host,'cli/threert.ts'),'build','desktop',
  '--renderer','hybrid','--project',project,'--entry',entry,'--html','index.html','--assets','assets',
  '--bundler','esbuild','--quality','medium',...options],{stdio:'inherit'})
if(result.error)throw result.error
process.exitCode=result.status??1
