#!/usr/bin/env node
// SPDX-License-Identifier: MIT
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {join,resolve,sep} from 'node:path'
import {cpSync,mkdirSync,existsSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {assets,project,sdk} from './sdk.mjs'
import {staticPack} from './static-pack.mjs'
import {atelier} from '../atelier.mjs'

const root=sdk(),fromSDK=createRequire(join(root,'package.json'))
const pages=process.argv.includes('--pages')
const out=resolve(process.argv.slice(2).find(s=>s!=='--pages')||'dist/sumida')
if(!existsSync(join(assets,'index.json')))throw Error('Run npm run tokyo:pack first')
mkdirSync(out,{recursive:true})
// A Pages build starts from an empty dist folder produced by Vite.
if(pages&&existsSync(join(out,'assets')))throw Error('Run npm run build before staging Pages')
const pack=pages?staticPack(assets,join(out,'assets')):undefined
const result=await build({absWorkingDir:project,entryPoints:['src/web.js'],
  outfile:join(out,'renderer.js'),format:'esm',target:'es2022',bundle:true,
  platform:'browser',minify:!process.env.SUMIDA_DEBUG,legalComments:'eof',metafile:true,
  define:{'import.meta.env':JSON.stringify({MODE:'webgpu',BASE_URL:'/'}),__PELAGIC_PACKED__:'false',
    __SUMIDA_MEDIA__:'sumidaMedia',__SUMIDA_PACK__:pages?JSON.stringify(pack):'undefined',__CHECK_POSE__:'false'},
  banner:{js:"const sumidaMedia=new URL('./assets/',import.meta.url).href;"},
  plugins:[{name:'three-from-sdk',setup(api){
    api.onResolve({filter:/^(three|@threert\/three)(\/|$)/},args=>
      ({path:fromSDK.resolve(args.path==='three'?'three/webgpu':args.path)}))
  }}]})
const modules=Object.keys(result.metafile.inputs)
if(modules.some(p=>p.includes('node_modules/three/')&&!resolve(project,p).startsWith(root+sep)))
  throw Error('Mixed three.js versions')
if(!pages)cpSync(assets,join(out,'assets'),{recursive:true})
copyFileSync(join(root,'LICENSE'),join(out,'LICENSE-ThreeRT.txt'))
copyFileSync(join(root,'node_modules/three/LICENSE'),join(out,'LICENSE-three.txt'))
copyFileSync(join(root,'THIRD_PARTY_NOTICES.md'),join(out,'NOTICES-ThreeRT.txt'))
const page=join(out,'../index.html')
if(existsSync(page)){
  const html=readFileSync(page,'utf8')
  const host=pages?'<meta name="pelagic-host" content="static">\n':''
  if(html.includes('id="ride"')&&!html.includes('name="pelagic-geometry"')){
    const key=pages?createHash('sha256').update(readFileSync(join(out,'renderer.js'))).digest('hex').slice(0,16):''
    const tag='<meta name="pelagic-geometry" content="sumida"'+(key?' data-build="'+key+'"':'')+'>'
    writeFileSync(page,html.replace('</head>',host+tag+'\n</head>'))
  }
}
if(pages){
  const credits=join(out,'../credits.html')
  const notice='<p><a href="./sumida/LICENSE-ThreeRT.txt">ThreeRT · MIT</a> · <a href="./sumida/NOTICES-ThreeRT.txt">Third-party notices / 추가 라이선스</a></p>'
  if(existsSync(credits))
    writeFileSync(credits,readFileSync(credits,'utf8').replace('</main>',notice+'\n</main>'))
  await atelier(resolve(out,'..'),true)
}
console.log('Pelagic Tokyo · ThreeRT virtual geometry + WebGPU',out)
