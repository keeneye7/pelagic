// SPDX-License-Identifier: MIT
// Verify the actual built files via the loopback server on a fresh origin.
// No dev lab, mocks, altered frames, training hardware or external services.
import {readFile,readdir,writeFile,stat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {strict as a} from 'node:assert'
import {localPage,softwareTitle,testGPU} from './local-page.mjs'
const report={node:process.version,software:softwareTitle,files:0,bytes:0,glb:0,maps:0,portraits:0,checks:[]}
// Bind the play test to the exact JS, shaders and assets that will
// accompany the Mac launchers. Never include the local directory name.
const bundle=createHash('sha256')
const list=(await readdir('dist',{recursive:true})).map(p=>p.replaceAll('\\','/')).sort()
report.staticFiles=0
for(const relative of list){
  if(relative.split('/').some(p=>p.startsWith('.')))continue
  const path=join('dist',relative)
  if(!(await stat(path)).isFile())continue
  const h=createHash('sha256').update(await readFile(path)).digest('hex')
  bundle.update(h+'  '+relative+'\n')
  report.staticFiles++
}
report.bundleSHA256=bundle.digest('hex')
const content=new URL('../../public/korea/',import.meta.url)
await localPage(async({open,base,run,evaluate,wait,resize,still,requireBackend,messages,clean})=>{
  for(const path of (await readdir(content,{recursive:true})).sort()){
    if(!/\.(glb|webp|txt|json)$/i.test(path))continue
    const relative=path.replaceAll('\\','/')
    const r=await fetch(base+'/korea/'+relative)
    a.equal(r.status,200,path)
    a.equal(r.headers.get('x-pelagic'),'1')
    const file=Buffer.from(await r.arrayBuffer())
    a.ok(file.equals(await readFile(new URL(relative,content))),relative)
    report.files++
    report.bytes+=file.length
    if(relative.endsWith('.glb')){
      a.equal(r.headers.get('content-type'),'model/gltf-binary')
      a.equal(file.readUInt32LE(0),0x46546c67)
      a.equal(file.readUInt32LE(8),file.length)
      report.glb++
    }
    if(relative.startsWith('portraits/')){
      a.equal(r.headers.get('content-type'),'image/webp')
      a.equal(file.toString('ascii',8,12),'WEBP')
      report.portraits++
    }
    if(relative.startsWith('db/stages/'))report.maps++
  }
  a.equal(report.glb,152)
  a.equal(report.portraits,25)
  a.equal(report.maps,87)
  a.equal((await fetch(base+'/src/korea/world.js')).status,404)
  a.equal((await fetch(base+'/korea/db/CREDITS.txt',{method:'POST'})).status,405)
  const checked=name=>{clean();report.checks.push(name);console.log(name)}
  checked('Catalogue, 87 stages, 152 GLBs and terrain served byte for byte')
  await resize(968,648)
  const click=async selector=>{
    await wait('document.querySelector('+JSON.stringify(selector)+')?.disabled===false',820)
    await run(s=>document.querySelector(s).click(),selector)
  }
  const card=k=>click('[data-kr="'+k+'"]')
  const main=k=>click('[data-action="'+k+'"]')
  const ready=()=>wait('document.querySelector(".kr-wait")?.hidden&&document.querySelector("[data-kr=go]")?.disabled===false',820)
  await open('korea=01')
  await ready()
  a.equal(await evaluate('typeof window.lab'),'undefined')
  a.equal(await evaluate('document.documentElement.lang'),'en')
  await still('built-gate')
  await card('language')
  await ready()
  a.equal(await evaluate('document.documentElement.lang'),'ko')
  await card('tab/people')
  await wait('document.querySelectorAll(".kr-head img").length===25')
  const cards=await run(async()=>{
    const list=[...document.querySelectorAll('.kr-head img')]
    await Promise.all(list.map(image=>image.decode()))
    return list.map(image=>[image.naturalWidth,image.naturalHeight,image.src])
  })
  a.equal(new Set(cards.map(([,,src])=>src)).size,25)
  a.ok(cards.every(([w,h,src])=>w===128&&h===128&&src.includes('/korea/portraits/')))
  checked('25 distinct portraits decoded at 128 x 128')
  await card('person/-1')
  await card('fabric/satin')
  await card('portrait')
  await wait('document.querySelector(\'[data-kr="portrait"]\')?.getAttribute("aria-pressed")==="true"')
  await still('built-portrait')
  await card('compare')
  await wait('document.querySelectorAll(".kr-bike-labels span").length===3')
  await still('built-comparison')
  await card('tab/seoul')
  await card('place/15')
  await ready()
  await card('underpass/seongsu')
  await ready()
  a.equal(await evaluate('document.querySelector("[data-pick=view]").value'),'4')
  await still('built-bridge')
  checked('English, Korean, Yuna, three rigs, Seoul and the Seongsu underpass')
  await card('go')
  await wait('document.querySelector("#kr-metrics")?.textContent.includes("%")',820)
  await wait('parseInt(document.querySelector("#watts").textContent)>0')
  await main('pause')
  await main('setPoint')
  await wait('document.querySelector(".store-hint")?.textContent')
  await main('korea-map')
  await card('marks')
  await card('restore')
  await card('restore')
  await wait('document.querySelector("[data-action=finish]")&&!document.querySelector(".kr-hub")')
  await main('finish')
  await main('home')
  await wait('document.querySelector("[data-action=routes]")')
  checked('Run, save, restore paused, finish, return to Pelagic')
  await open('korea=kr-river-01&bridge=seongsu&person=yuna&bike=city&camera=side&lang=ko')
  await ready()
  a.equal(await evaluate('document.querySelector("[data-pick=view]").value'),'1')
  const summary=await evaluate('document.querySelector(".kr-route-summary").innerText')
  a.match(summary,/성수대교/)
  a.match(summary,/유나 · 공공자전거/)
  a.doesNotMatch(await evaluate('document.querySelector(".kr-route-summary h2").textContent'),/1인칭/)
  checked('Local link previews Yuna on a city bike from the side, with no automatic start')
  for(const mode of ['tokyo','surf']){
    await open('route='+mode+'&renderer='+(testGPU?'webgpu':'webgl')+'&lang=en')
    await wait('document.querySelector("[data-action=routes]")&&!document.querySelector(".kr-hub")')
    await still('built-'+mode)
    checked('Home preview '+mode)
  }
  await requireBackend()
  report.warnings=[...new Set(messages)].slice(0,10)
},{built:true})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report))
