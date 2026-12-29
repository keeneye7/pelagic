#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// A pinned toolchain, kept out of both the r180 node_modules and dist.
// No games, recordings, checkpoints or example media are required.
import {execFileSync} from 'node:child_process'
import {mkdirSync,existsSync,mkdtempSync,renameSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {cache,sdk,revision} from './sdk.mjs'

if(Number(process.versions.node.split('.')[0])<24)
  throw Error('Use Node 24 or newer for the ThreeRT SDK.')
if(!process.env.THREERT_ROOT&&!existsSync(cache)){
  mkdirSync(dirname(cache),{recursive:true})
  const cwd=mkdtempSync(join(dirname(cache),'setup-'))
  const git=(args,options={})=>execFileSync('git',args,{cwd,stdio:'inherit',...options})
  git(['init','--quiet'])
  git(['remote','add','origin','https://github.com/meshy-dev/ThreeRT.git'])
  git(['fetch','--filter=blob:none','--depth=1','--no-tags','origin',revision])
  const head=git(['rev-parse','FETCH_HEAD'],{stdio:'pipe',encoding:'utf8'}).trim()
  if(head!==revision)throw Error('Unexpected ThreeRT revision')
  const paths=[
    '/*.*','/LICENSE','/cli/','/contracts/','/gpu/','/hosts/','/packages/','/presets/','/runtime/',
    '/scripts/','/tools/','/webgpu/','/renderer/*.toml','/renderer/*.lock','/renderer/*.rs',
    '/renderer/**/*.ts','/renderer/src/','/renderer/crates/','/renderer/third_party/',
    '/templates/*/threert.json','/templates/game/src/','/templates/raytraced/src/','/brand/*.png',
    '/android/**/*.ts','/android/**/*.json','/ios/**/*.ts','/iphone/**/*.ts',
    '/macos/**/*.ts','/raster/**/*.ts','/path/**/*.ts','/windows/**/*.ts',
    ...['mp3','wav','mp4','m4a','aiff','flac','ogg','webm','mov','midi','mid'].map(k=>'!**/*.'+k)]
  git(['sparse-checkout','set','--no-cone','--stdin'],{input:paths.join('\n')+'\n',stdio:['pipe','inherit','inherit']})
  git(['checkout','--quiet','--detach',revision])
  if(!process.env.npm_execpath)throw Error('Use npm run tokyo:setup to install the SDK.')
  execFileSync(process.execPath,[process.env.npm_execpath,'ci','--no-fund','--no-audit','--ignore-scripts'],
    {cwd,stdio:'inherit'})
  for(const file of ['LICENSE','THIRD_PARTY_NOTICES.md','cli/threert.ts','node_modules/three/LICENSE'])
    if(!existsSync(join(cwd,file)))throw Error('Incomplete SDK. Missing '+file)
  // Relocate only the directory created by this invocation.
  renameSync(cwd,cache)
}
console.log('ThreeRT ready at',sdk())
