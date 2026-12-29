#!/usr/bin/env node
// A single-file build for offline play, using the same source as the web
// deployment. Nothing is fetched from a network during build or playback.
import {build} from 'vite'
import {packPlanes} from './planes.mjs'
import {starterByName} from '../src/wardrobe.js'
import {fileURLToPath} from 'node:url'
import {extname,dirname,resolve} from 'node:path'
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises'

const root=fileURLToPath(new URL('../',import.meta.url))
const publicDir=resolve(root,'public')
const dest=resolve(process.argv[2]||'releases/Pelagic.html')
const featured=starterByName(process.argv[3])
if(process.argv[3]&&!featured)throw Error('Unknown starter rider')
const mime={'.json':'application/json','.bin':'application/octet-stream','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.html':'text/html;charset=utf-8'}
const read=path=>readFile(resolve(publicDir,path))
const text=async path=>(await read(path)).toString('utf8')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const b64=buffer=>buffer.toString('base64')
const tag=(name,contents)=>{
  const type=mime[extname(name)]
  if(!type||!/^[A-Za-z0-9_.\/-]+$/.test(name))throw Error('Unexpected file '+name)
  return `<script type="application/octet-stream" id="media/${name}" data-mime="${type}">${b64(contents)}</script>`
}
const pack=[]
for(const group of ['art','bernard','verbier','cards','atlas','rider']){
  for(const file of (await readdir(resolve(publicDir,group))).sort()){
    if(file.startsWith('.'))continue
    const name=group+'/'+file
    pack.push(tag(name,packPlanes(name,await read(name))))
  }
}
let credits=await text('credits.html'),licences=''
// Downloadable derivative databases must also work when the credits are
// viewed through a standalone blob URL with no file server.
for(const f of ['atlas/seoul.json','atlas/seoul-bank.bin']){
  const href='./'+f
  if(!credits.includes(href))throw Error('Missing attribution download '+f)
  const type=f.endsWith('.bin')?'application/gzip':'application/json'
  credits=credits.replaceAll(href,'data:'+type+';base64,'+b64(await read(f)))
}
for(const file of (await readdir(resolve(publicDir,'licenses'))).sort()){
  if(!file.endsWith('.txt'))continue
  const id='license-'+file.slice(0,-4)
  const name='licenses/'+file
  credits=credits.replaceAll('./'+name,'#'+id)
  licences+=`<section id="${id}"><h2>${file}</h2><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${escape(await text(name))}</pre></section>`
}
credits=credits.replace('<footer>',licences+'<footer>').replace(/<a class="back"[^>]*>.*?<\/a>/g,'')
pack.push(tag('credits.html',Buffer.from(credits)))
const built=await build({
  root,configFile:false,base:'./',logLevel:'error',define:{__PELAGIC_PACKED__:'true',__PELAGIC_RIDER__:JSON.stringify(featured?.name||'')},
  build:{write:false,copyPublicDir:false,cssCodeSplit:false,assetsInlineLimit:1024*1024,
    rollupOptions:{input:resolve(root,'src/main.js'),output:{format:'iife',inlineDynamicImports:true}}}
})
const script=built.output.find(f=>f.type==='chunk')?.code
const css=built.output.find(f=>f.fileName.endsWith('.css'))?.source
if(!script||!css||built.output.length!==2||/url\((?!["']?data:)/.test(css))
  throw Error('Assets were not all inlined. Inspect the bundle before shipping.')
const icon='data:image/svg+xml;base64,'+b64(await read('logo.svg'))
const template=await readFile(resolve(root,'index.html'),'utf8')
const cover='data:image/jpeg;base64,'+b64(await read('cover.jpg'))
const body=template.replace('href="/logo.svg"',`href="${icon}"`)
  .replace('src="/cover.jpg"','src="'+cover+'"')
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace('<script type="module" src="/src/main.js"></script>',()=>pack.join('\n')+
    '\n<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>')
if(body.includes('src="/src/')||!body.includes('id="media/credits.html"'))throw Error('Portable template did not match')
await mkdir(dirname(dest),{recursive:true})
await writeFile(dest,body)
console.log('Built',dest,(Buffer.byteLength(body)/1048576).toFixed(1)+' MiB',pack.length,'embedded assets')
