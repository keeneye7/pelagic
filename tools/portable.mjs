#!/usr/bin/env node
// A single-file build for offline play, using the same source as the web
// deployment. Nothing is fetched from a network during build or playback.
import {build} from 'vite'
import {packPlanes} from './planes.mjs'
import {starterByName} from '../src/wardrobe.js'
import {fileURLToPath} from 'node:url'
import {extname,dirname,resolve} from 'node:path'
import {mkdir,readFile,readdir,open,rename,rm} from 'node:fs/promises'

const root=fileURLToPath(new URL('../',import.meta.url))
const publicDir=resolve(root,'public')
const korea=process.argv.includes('--korea')
const [target,rider]=process.argv.slice(2).filter(x=>x!=='--korea')
const dest=resolve(target||(korea?'releases/Pelagic-Korea.html':'releases/Pelagic.html'))
const featured=starterByName(rider)
if(rider&&!featured)throw Error('Unknown starter rider')
const mime={'.glb':'model/gltf-binary','.txt':'text/plain;charset=utf-8','.json':'application/json','.bin':'application/octet-stream','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.html':'text/html;charset=utf-8'}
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
    pack.push(name)
  }
}
if(korea){
  const files=await readdir(resolve(publicDir,'korea'),{recursive:true,withFileTypes:true})
  const names=files.filter(f=>f.isFile()&&!f.name.startsWith('.'))
    .map(f=>resolve(f.parentPath,f.name).slice(publicDir.length+1).replaceAll('\\','/')).sort()
  for(const name of names){
    if(!mime[extname(name)]||!/^korea\/(?:db|models|portraits)\//.test(name))throw Error('Unexpected Korea asset '+name)
    pack.push(name)
  }
  if(!names.includes('korea/db/index.json')||!names.includes('korea/db/CREDITS.txt')||
      names.filter(name=>name.endsWith('.glb')).length!==152)throw Error('Incomplete Korea collection')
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
pack.push('credits.html')
const built=await build({
  root,configFile:false,base:'./',logLevel:'error',define:{__PELAGIC_PACKED__:'true',__PELAGIC_KOREA_FILE__:String(korea),__PELAGIC_RIDER__:JSON.stringify(featured?.name||'')},
  build:{write:false,copyPublicDir:false,cssCodeSplit:false,// Pack the optional shader library even as new variants are added.
    assetsInlineLimit:(path,bytes)=>path.endsWith('/rides.bin')||path.endsWith('.wasm')||bytes.length<1024*1024,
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
const parts=body.split('<script type="module" src="/src/main.js"></script>')
if(parts.length!==2||!pack.includes('credits.html'))throw Error('Portable template did not match')
await mkdir(dirname(dest),{recursive:true})
// Avoid keeping hundreds of megabytes of base64 and the UTF-16 HTML
// together on small machines. Commit only after all bytes are present.
const temp=dest+'.'+process.pid+'.tmp'
const file=await open(temp,'wx')
try{
  let bytes
  try{
    await file.writeFile(parts[0])
    for(const name of pack){
      const data=name==='credits.html'?Buffer.from(credits):packPlanes(name,await read(name))
      await file.writeFile(tag(name,data)+'\n')
    }
    await file.writeFile('<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>'+parts[1])
    bytes=(await file.stat()).size
  }finally{await file.close()}
  await rename(temp,dest)
  console.log('Built',dest,(bytes/1048576).toFixed(1)+' MiB',pack.length,'embedded assets')
}finally{await rm(temp,{force:true})}
