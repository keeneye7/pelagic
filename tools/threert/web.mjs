#!/usr/bin/env node
// SPDX-License-Identifier: MIT
import {build} from 'esbuild'
import {join,resolve,sep} from 'node:path'
import {cpSync,mkdirSync,existsSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {assets,project,sdk} from './sdk.mjs'

const root=sdk(),fromSDK=createRequire(join(root,'package.json'))
const out=resolve(process.argv[2]||'dist/sumida')
if(!existsSync(join(assets,'index.json')))throw Error('Run npm run tokyo:pack first')
mkdirSync(out,{recursive:true})
const result=await build({absWorkingDir:project,entryPoints:['src/web.js'],
  outfile:join(out,'renderer.js'),format:'esm',target:'es2022',bundle:true,
  platform:'browser',minify:!process.env.SUMIDA_DEBUG,legalComments:'eof',metafile:true,
  define:{'import.meta.env':JSON.stringify({MODE:'webgpu',BASE_URL:'/'}),__PELAGIC_PACKED__:'false',
    __SUMIDA_MEDIA__:'sumidaMedia',__CHECK_POSE__:'false'},
  banner:{js:"const sumidaMedia=new URL('./assets/',import.meta.url).href;"},
  plugins:[{name:'three-from-sdk',setup(api){
    api.onResolve({filter:/^(three|@threert\/three)(\/|$)/},args=>
      ({path:fromSDK.resolve(args.path==='three'?'three/webgpu':args.path)}))
  }}]})
const modules=Object.keys(result.metafile.inputs)
if(modules.some(p=>p.includes('node_modules/three/')&&!resolve(project,p).startsWith(root+sep)))
  throw Error('Mixed three.js versions')
cpSync(assets,join(out,'assets'),{recursive:true})
copyFileSync(join(root,'LICENSE'),join(out,'LICENSE-ThreeRT.txt'))
copyFileSync(join(root,'node_modules/three/LICENSE'),join(out,'LICENSE-three.txt'))
copyFileSync(join(root,'THIRD_PARTY_NOTICES.md'),join(out,'NOTICES-ThreeRT.txt'))
const page=join(out,'../index.html')
if(existsSync(page)){
  const html=readFileSync(page,'utf8')
  if(html.includes('id="ride"')&&!html.includes('name="pelagic-geometry"'))
    writeFileSync(page,html.replace('</head>','<meta name="pelagic-geometry" content="sumida">\n</head>'))
}
console.log('Pelagic Tokyo · ThreeRT virtual geometry + WebGPU',out)
