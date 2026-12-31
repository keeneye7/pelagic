#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// node tools/korea/ihwa/build.mjs <static dir> [single file.html]
// Static and completely offline builds. Neither one performs a deployment.
import {fileURLToPath} from 'node:url'
import {dirname,resolve,extname} from 'node:path'
import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises'
import {build} from 'vite'
import {packPlanes} from '../../planes.mjs'
import {layers} from '../../../src/korea/ihwa/materials.js'

const here=fileURLToPath(new URL('./',import.meta.url))
const root=resolve(here,'../../..'),pub=resolve(root,'public')
const [target,standalone]=process.argv.slice(2)
if(!target)throw Error('Provide an empty review output directory')
const folder=resolve(target)
if([root,here,pub,resolve(root,'dist')].includes(folder))throw Error('Choose a separate review folder')
const read=(name)=>readFile(resolve(pub,name))
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const mime={'.bin':'application/octet-stream','.json':'application/json','.jpg':'image/jpeg',
  '.png':'image/png','.html':'text/html;charset=utf-8','.txt':'text/plain;charset=utf-8'}
const art=[
  'asphalt_01_Diffuse.jpg','asphalt_01_nor_gl.jpg','grass_path_3_Diffuse.jpg',
  'rock_face_03_Diffuse.jpg','grass_ground_Diffuse.jpg','palm_bark_Diffuse.jpg',
  'coast_sand_01_Diffuse.jpg','air.bin','fir.png','canopy.png','groves.png','tropic.bin',
  'sky-midday.jpg','sky-haze.jpg','sky-overcast.jpg','sky-dusk.jpg',
  'wind-slope.jpg','wind-field.jpg','paving.jpg','fern_02.png','shrub_02.png',
  'grove.bin','grove-lod.bin','pali.bin','pali-lod.bin','pali-diff.jpg',
  'pali-nor_gl.jpg','strata.jpg','strata-slope.jpg'
]
const rider=['camellia.jpg','san.jpg','heads.bin','body.bin','cloth.bin','surface.bin','forms.bin','expressions.bin']
const db=['CREDITS.txt','index.json','stages/kr-cross-14.json','terrain/kr-cross-14.json','groups/cross.json']
const inputs=[...art.map(n=>'art/'+n),...db.map(n=>'korea/db/'+n),...rider.map(n=>'rider/'+n)]
const media=new Map()
for(const name of inputs)media.set(name,packPlanes(name,await read(name)))
for(const name of Object.values(layers))media.set('tools/korea/ihwa/texture/'+name,await readFile(resolve(here,'texture',name)))

const sources=[
  ['asphalt_02','Rob Tuytel'],['forest_leaves_03','Rob Tuytel & Dimitrios Savva'],
  ['concrete_moss','Rob Tuytel'],['wet_mossy_concrete_wall','Dario Barresi'],
  ['jolcham_oak_bark_01','Charlotte Baglioni']
]
let credits=(await read('credits.html')).toString().replace(/<a class="back"[^>]*>.*?<\/a>/g,'')
// The Seoul databases and their download section do not ship with this slice.
credits=credits.replace(/<li><b>Seoul · 서울<\/b>[\s\S]*?<\/li>/,'')
let licenses=''
for(const file of (await readdir(resolve(pub,'licenses'))).sort()){
  if(!file.endsWith('.txt'))continue
  const id='lic-'+file.slice(0,-4)
  credits=credits.replaceAll('./licenses/'+file,'#'+id)
  licenses+=`<section id="${id}"><h2>${file}</h2><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${escape((await read('licenses/'+file)).toString())}</pre></section>`
}
const notes=`<section><h2>이화령 · 12초 검토 장면</h2>
  <p>Pelagic 국토종주 14구간. 아래 원작 전체 고지 중 이 화면은 한국 지도, 지형, 하늘, 캐릭터, 식물, 도로 자산만 사용합니다. 지도와 고도 파일은 비교 화면의 정보 메뉴에서 내려받을 수 있습니다.</p>
  <p><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · ODbL 1.0 · Geofabrik, Mapzen, USGS, NOAA</p>
  <p>추가 재질 · <a href="https://polyhaven.com/license">Poly Haven CC0</a></p>
  <ul>${sources.map(([file,author])=>`<li><a href="https://polyhaven.com/a/${file}">${file}</a> · ${escape(author)}</li>`).join('')}</ul>
  <p>oak.png · Pelagic용으로 생성한 활엽수 가지 네 종, OpenAI ImageGen.</p></section>`
credits=credits.replace('<main>','<main>'+notes).replace('<footer>',licenses+'<footer>')
if(!credits.includes('oak.png')||!credits.includes('id="lic-three"'))throw Error('Credits missing')
media.set('credits.html',Buffer.from(credits))
const template=(await readFile(resolve(here,'index.html'),'utf8'))
  .replace('/logo.svg','data:image/svg+xml;base64,'+(await read('logo.svg')).toString('base64'))
const templateTag='<script type="module" src="./player.js"></script>'
if(!template.includes(templateTag))throw Error('Missing player entry')
async function compile(offline){
  const built=await build({
    root,configFile:false,publicDir:false,base:'./',logLevel:'error',
    define:{__PELAGIC_PACKED__:String(offline)},
    build:{write:false,copyPublicDir:false,cssCodeSplit:false,
      rollupOptions:{input:resolve(here,'player.js'),output:{format:'iife',inlineDynamicImports:true}}}
  })
  const chunk=built.output.find(o=>o.type==='chunk')?.code
  const css=built.output.find(o=>o.fileName.endsWith('.css'))?.source
  if(!chunk||!css||built.output.length!==2)throw Error('Missing player bundle')
  const doc=template.replace('</head>',()=>'<style>'+css+'</style></head>')
  if(!offline){
    await writeFile(resolve(folder,'play.js'),chunk)
    await writeFile(resolve(folder,'index.html'),doc.replace(templateTag,'<script src="./play.js"></script>'))
    return
  }
  const tags=Array.from(media,([name,contents])=>{
    const type=mime[extname(name)]
    if(!type)throw Error('Unhandled file '+name)
    return `<script type="application/octet-stream" data-mime="${type}" id="media/${name}">${contents.toString('base64')}</script>`
  })
  const body=tags.join('\n')+'\n<script>'+chunk.replace(/<\/script/gi,'<\\/script')+'</script>'
  await mkdir(dirname(resolve(standalone)),{recursive:true})
  await writeFile(standalone,doc.replace(templateTag,()=>body))
}
for(const [name,data] of media){
  const file=resolve(folder,name)
  await mkdir(dirname(file),{recursive:true})
  await writeFile(file,data)
}
await compile(false)
if(standalone)await compile(true)
console.log('Review ready • '+media.size+' assets • '+Array.from(media.values()).reduce((n,b)=>n+b.length,0)+' bytes')
