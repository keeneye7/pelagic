// SPDX-License-Identifier: MIT
// Open a normal production launch, without the dev lab or direct route links.
// Check the two entrances independently so hidden legacy controls cannot pass.
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage,softwareTitle,testGPU} from './local-page.mjs'
import {displays} from './displays.mjs'

const report={software:softwareTitle,checks:[],layouts:[]}
await localPage(async({base,run,call,wait,resize,still,requireBackend,evaluate,clean,messages})=>{
  const checked=name=>{clean();report.checks.push(name);console.log(name)}
  const home=()=>wait('document.querySelector("#ride-menu:not([hidden]) [data-do=korea]:enabled")',850)
  const click=async s=>{
    await wait('document.querySelector('+JSON.stringify(s)+')?.disabled===false',850)
    await run(q=>{
      const b=document.querySelector(q)
      if(!b.getClientRects().length||b.closest('[inert]'))throw Error('Unavailable '+q)
      b.click()
    },s)
  }
  const act=k=>click('[data-action="'+k+'"]')
  const menu=k=>click('#ride-menu [data-do="'+k+'"]')
  const images=()=>run(()=>Promise.all([...document.querySelectorAll('#ride-menu img:not([loading=lazy])')].map(async p=>{
    await p.decode()
    return p.naturalWidth
  })))
  const ready=()=>wait('document.querySelector(".kr-wait")?.hidden&&document.querySelector("[data-kr=go]")?.disabled===false',850)
  await resize(1280,720)
  await call('Page.navigate',{url:base+(testGPU?'/?software=1':'/')})
  await home()
  a.equal(await evaluate('typeof window.lab'),'undefined')
  for(const language of ['en','ko']){
    if(language==='ko')await menu('language')
    a.equal(await evaluate('document.documentElement.lang'),language)
    a.ok((await images()).every(x=>x>1))
    for(const [w,h] of displays){
      await resize(w,h)
      const layout=await run(()=>{
        const root=document.querySelector('#ride-menu')
        const get=s=>root.querySelector(s)
        const row={width:innerWidth,height:innerHeight,lang:document.documentElement.lang,
          scroll:root.scrollWidth-root.clientWidth,issues:[]}
        // A narrow phone can scroll down. A clipped action outside the
        // scrollable region or two overlapping actions cannot be reached.
        const items=[]
        for(const id of ['korea','cross','team','device','fm','language','options','go','preview','rider','bike','graphics']){
          const b=get('[data-do="'+id+'"]'),r=b.getBoundingClientRect()
          if(!r.width||!r.height||r.left<-.5||r.right>innerWidth+.5||
            r.top+root.scrollTop<-.5||r.bottom+root.scrollTop>root.scrollHeight+.5)row.issues.push(id)
          for(const [other,c] of items)if(Math.min(c.right,r.right)-Math.max(c.left,r.left)>1&&
            Math.min(c.bottom,r.bottom)-Math.max(c.top,r.top)>1)row.issues.push(id+'/'+other)
          items.push([id,r])
        }
        return row
      })
      await menu('graphics')
      const graphics=await run(()=>{
        const d=document.querySelector('#ride-menu dialog[open]')
        const r=d.getBoundingClientRect()
        const field=d.querySelector('select[name=detail]')
        const buttons=[...d.querySelectorAll('button,input,select')]
        const positions=buttons.map(button=>button.getBoundingClientRect())
        return {overflow:d.scrollWidth-d.clientWidth,vertical:d.scrollHeight-d.clientHeight,detail:field?.options.length??0,
          hidden:positions.some(p=>p.width<=0||p.left<r.left||p.right>r.right||p.top<r.top||p.bottom>r.bottom),
          offscreen:r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5}
      })
      if(graphics.overflow>1||graphics.vertical>1||graphics.hidden||graphics.offscreen||graphics.detail!==(testGPU?3:0))
        layout.issues.push('graphics')
      if([1280,320,568].includes(w))await still('graphics-'+language+'-'+w)
      await click('#ride-menu dialog .rm-cta')
      await wait('!document.querySelector("#ride-menu dialog[open]")')
      report.layouts.push(layout)
      if(layout.scroll>1||layout.issues.length)console.warn(layout)
      if([1280,390,568].includes(w))await still('home-'+language+'-'+w)
    }
  }
  checked('Production home, Korean and English, 11 sizes per language')
  await resize(1280,720)
  for(const [group,count] of [['city',3],['mountain',7],['sky',6],['all',16]]){
    await click('[data-group="'+group+'"]')
    a.equal(await evaluate('document.querySelectorAll("#ride-menu [data-course]").length'),count)
  }
  await click('[data-course="2"]')
  await menu('graphics')
  await wait('document.querySelector("#ride-menu dialog[open]")')
  const setMode=mode=>run(x=>{
    const select=document.querySelector('#ride-menu dialog[open] select[name=detail]')
    select.value=String(x)
    select.dispatchEvent(new Event('change',{bubbles:true}))
    return JSON.parse(localStorage.getItem('pelagic.settings.v1')).detail
  },mode)
  if(testGPU)a.equal(await setMode(1),1)
  await click('#ride-menu dialog .rm-cta')
  await wait('!document.querySelector("#ride-menu dialog[open]")')
  report.early=await run(()=>performance.getEntriesByType('resource')
    .map(x=>new URL(x.name).pathname).filter(path=>/^\/korea\/|\/assets\/main-|\.(bin|wasm)$/.test(path)))
  const components=()=>run(()=>{
    const result={}
    for(const e of performance.getEntriesByType('resource')){
      const {pathname,origin}=new URL(e.name)
      if(origin!==location.origin||!pathname.startsWith('/assets/')||!/\.(js|bin|wasm|css)$/.test(pathname))continue
      const key=pathname.slice('/assets/'.length)
      result[key]={bytes:e.decodedBodySize,status:e.responseStatus}
    }
    return result
  })
  report.menu=await components()
  a.ok(Object.keys(report.menu).some(n=>/^index-.+\.js$/.test(n)))
  a.ok(!Object.keys(report.menu).some(n=>/^(?:three-|device-|main-|session-)|\.(bin|wasm)$/.test(n)))
  a.deepEqual(report.early,[])
  checked('Four course groups and graphics before loading the game or Korea database')
  await menu('korea')
  await ready()
  a.equal(await evaluate('document.documentElement.lang'),'ko')
  a.equal(await evaluate('document.querySelector("#ride-menu").hidden'),true)
  report.korea=await components()
  const files=Object.keys(report.korea)
  const compilers=files.filter(name=>/^(?:glslang\.wasm|naga_bg-.*\.wasm|rides-.*\.bin|device-.*\.js)$/.test(name))
  a.equal(compilers.length,testGPU?4:0,JSON.stringify(compilers))
  for(const key of compilers)a.ok(report.korea[key].bytes>0&&report.korea[key].status===200)
  a.ok(files.some(n=>/^main-.+\.js$/.test(n)))
  await still('home-korea')
  await click('[data-kr=close]')
  await home()
  a.equal(await evaluate('document.querySelector("#ride-menu [data-course][aria-pressed=true]").dataset.course'),'2')
  checked('Open and close Ride Korea while keeping the selected surf course')
  if(testGPU){
    await menu('graphics')
    a.equal(await evaluate('document.querySelector("#ride-menu dialog select[name=detail]").value'),'1')
    a.equal(await setMode(2),2)
    await menu('options')
    await wait('document.querySelector("[data-option=detail]")?.value==="2"')
    await act('close')
    await home()
    await menu('graphics')
    a.equal(await setMode(0),0)
    await click('#ride-menu dialog .rm-cta')
    checked('Pre-load and in-game WebGPU detail share the same setting after returning to the menu')
  }
  await menu('preview')
  await wait('document.querySelector("#preview [data-action=cutPick]")',850)
  a.match(await evaluate('document.querySelector("#preview [data-action=cutPick]").textContent'),/여기서 출발/)
  await act('cut-1')
  // At this size a single SwiftShader frame may exceed the stale-feed
  // cutoff. Inspect departure and pause synchronously, leaving that guard on.
  const launch=await run(()=>{
    document.querySelector('#preview [data-action=cutPick]').click()
    const button=document.querySelector('[data-action=pause]')
    if(!button||!button.getClientRects().length||button.closest('[inert]'))throw Error('Departure failed: '+document.body.innerText.slice(-230))
    const reading=document.querySelector('#watts')?.textContent
    button.click()
    return {reading,preview:!!document.querySelector('#preview')}
  })
  a.equal(launch.preview,false)
  a.ok(parseInt(launch.reading)>0)
  await wait('document.querySelector("[data-action=finish]")')
  await act('finish')
  await act('home')
  await home()
  await menu('korea')
  await ready()
  await click('[data-kr="scene/11"]')
  await ready()
  await wait('document.querySelector(".kr-hub")?.innerText.includes("용두암")')
  checked('Select a surf preview, start here, pause, finish, return home and preview Jeju')
  await requireBackend()
  report.warnings=[...new Set(messages)].slice(0,6)
},{built:true})
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')
a.deepEqual(report.layouts.flatMap(r=>r.issues.length||r.scroll>1?[r]:[]),[])
console.log('Checked',report.layouts.length,'home layouts')
