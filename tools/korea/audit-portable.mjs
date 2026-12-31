// SPDX-License-Identifier: MIT
// Run the built, single-file Korea game in a fresh, offline browser profile.
// The only navigated document is the requested portable file.
import {localPage,softwareTitle,testGPU} from './local-page.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {createInterface} from 'node:readline'
import {createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {readFile,stat,writeFile} from 'node:fs/promises'
import {strict as a} from 'node:assert'

const path=resolve(process.argv[2]||'releases/Pelagic-Korea.html')
const report={browser:softwareTitle,bytes:(await stat(path)).size,resources:0,korea:0,checks:[]}
const catalog=new Set()
const source=createReadStream(path),hash=createHash('sha256')
source.on('data',bytes=>hash.update(bytes))
for await(const line of createInterface({input:source,crlfDelay:Infinity})){
  if(!line.includes('id="media/'))continue
  const asset=line.match(/<script type="application\/octet-stream" id="media\/([\w./-]+)" data-mime="([^"]+)">([A-Za-z0-9+/=]+)<\/script>/)
  if(!asset)continue
  const [,file,mime,bytes]=asset
  report.resources++
  if(!file.startsWith('korea/'))continue
  a.match(file,/^korea\/(db|portraits|models)\/[\w/-]+\.(?:json|txt|webp|glb)$/)
  a.ok(!catalog.has(file))
  catalog.add(file)
  const regular=await readFile(new URL('../../public/'+file,import.meta.url))
  a.ok(regular.equals(Buffer.from(bytes,'base64')),file)
  if(file.endsWith('.glb'))a.equal(mime,'model/gltf-binary')
}
report.sha256=hash.digest('hex')
report.korea=catalog.size
a.equal(catalog.size,382)
const checked=text=>{report.checks.push(text);console.log(text)}
checked('All Korea assets match the original files')
await localPage(async({call,wait,run,clean,resize,still,requireBackend,evaluate,messages})=>{
  await resize(1024,686)
  await call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0})
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`
    if(location.protocol==='file:')localStorage.setItem('pelagic.settings.v1',
      JSON.stringify({language:'en',sound:false,quality:1,reduced:true,collect:false}))
  `})
  const click=async sel=>{
    await wait('document.querySelector('+JSON.stringify(sel)+')?.disabled===false',800)
    await run(sel=>document.querySelector(sel).click(),sel)
  }
  const act=k=>click('[data-action="'+k+'"]')
  const card=k=>click('[data-kr="'+k+'"]')
  const ready=()=>wait('document.querySelector(".kr-wait")?.hidden&&document.querySelector("[data-kr=go]")?.disabled===false',820)
  await call('Page.navigate',{url:pathToFileURL(path).href+(testGPU?'?software=1':'')})
  await wait('document.querySelector(".kr-hub")||window.pelagicError',750)
  a.equal(await evaluate('String(window.pelagicError||"").slice(0,230)'),'')
  await ready()
  a.equal(await evaluate('navigator.onLine'),false)
  a.equal(await evaluate('typeof window.lab'),'undefined')
  a.equal(await evaluate('document.documentElement.lang'),'en')
  await still('file-intro')
  checked('Direct file open, English Korea chooser, offline')
  await card('language')
  await ready()
  a.equal(await evaluate('document.documentElement.lang'),'ko')
  await card('tab/people')
  await wait('document.querySelectorAll(".kr-head img").length===25')
  const count=await run(async()=>{
    const images=Array.from(document.querySelectorAll('.kr-head img'))
    await Promise.all(images.map(img=>img.decode()))
    return images.filter(img=>img.src.startsWith('blob:')&&img.naturalWidth===128).length
  })
  a.equal(count,25)
  await card('person/-1')
  await card('compare')
  await wait('document.querySelectorAll(".kr-bike-labels span").length===3')
  await still('file-bike')
  checked('Korean, 25 faces, Yuna and three bikes')
  await card('tab/seoul')
  await card('place/15')
  await ready()
  const bridge=await run(async()=>{
    const file=document.querySelector('.kr-place a')
    const r=await fetch(file.href)
    return {format:new Uint8Array(await r.arrayBuffer()).slice(0,4).join(),
      local:file.href.startsWith('blob:'),type:r.headers.get('Content-Type'),name:file.download}
  })
  a.equal(bridge.format,'103,108,84,70')
  a.ok(bridge.local)
  a.equal(bridge.type,'model/gltf-binary')
  a.match(bridge.name,/\.glb$/)
  await card('underpass/seongsu')
  await ready()
  checked('Seongsu model opens from the embedded database')
  // Use a small viewport for software riding. The larger chooser and
  // catalogue shots use the original 1024 by 686 viewport.
  await resize(640,400)
  report.rideViewport=[640,400]
  await card('go')
  await wait('document.querySelector("#kr-metrics")?.textContent.includes("%")',820)
  await wait('parseInt(document.querySelector("#watts").textContent)>0')
  // Watts are displayed before the very first physics tick. A zero-tick
  // ride restores immediately, without a second confirmation.
  const moving='parseFloat(document.querySelector("#speed").textContent)>0'
  const paused='!!document.querySelector("[data-action=resume]")'
  await wait(moving+'||'+paused)
  // Software frames may trip the normal pause for a frame gap >1s.
  // Exercise only the visible UI, without changing the simulation clock.
  report.resumes=0
  while(await evaluate(paused)&&!await evaluate(moving)&&report.resumes<3){
    await evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
    await act('resume')
    report.resumes++
    await wait(moving+'||'+paused)
    console.log('Offline resume',report.resumes,await evaluate(moving),await evaluate(paused))
  }
  if(!await evaluate(paused))await act('pause')
  await wait(paused)
  report.speedKmh=await evaluate('parseFloat(document.querySelector("#speed").textContent)')
  a.ok(report.speedKmh>0,'No moving frame before save')
  await act('setPoint')
  await wait('document.querySelector(".store-hint")?.textContent')
  await act('korea-map')
  await card('marks')
  await card('restore')
  await card('restore')
  await wait('document.querySelector("[data-action=finish]")&&!document.querySelector(".kr-hub")')
  await act('finish')
  await act('home')
  await resize(1024,686)
  await wait('document.querySelector("[data-action=korea]")')
  await act('korea')
  await ready()
  await card('scene/11')
  await ready()
  await still('file-jeju')
  checked('Ride, save, restore paused, finish, reopen from home and preview Jeju')
  report.http=await evaluate('performance.getEntriesByType("resource").filter(e=>/^https?:/i.test(e.name)).length')
  a.equal(report.http,0)
  clean()
  await requireBackend()
  report.warnings=[...new Set(messages)].slice(0,6)
})
if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report))
