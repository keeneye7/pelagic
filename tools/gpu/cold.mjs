// SPDX-License-Identifier: MIT
// Same offline production build, except for one unavailable optional
// binary cache. Confirm the local WebAssembly compiler can run a ride.
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage,softwareTitle,testGPU} from '../korea/local-page.mjs'

a.ok(testGPU,'Use PELAGIC_TEST_BACKEND=webgpu for this software-only check')
const result=await localPage(async({call,open,wait,run,still,resize,evaluate,requireBackend,messages,clean})=>{
  await resize(896,576)
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`
    const pelagicColdFetch=window.fetch.bind(window)
    window.missingShaderFiles=[]
    window.fetch=function(input,...args){
      const url=new URL(input instanceof Request?input.url:input,location.href)
      if(url.origin===location.origin&&/^\\/assets\\/rides-[A-Za-z0-9_-]+\\.bin$/.test(url.pathname)){
        window.missingShaderFiles.push(url.pathname)
        return Promise.resolve(new Response(null,{status:404}))
      }
      return pelagicColdFetch(input,...args)
    }
  `})
  await open('korea=seongsu&lang=ko')
  await wait('document.querySelector(".kr-wait")?.hidden&&document.querySelector("[data-kr=go]")?.disabled===false',950)
  await requireBackend()
  a.equal(await evaluate('typeof window.lab'),'undefined')
  const report=await run(()=>({
    software:document.querySelector('#ride').dataset.renderer,
    skipped:window.missingShaderFiles,
    loaded:performance.getEntriesByType('resource').filter(p=>p.name.endsWith('.wasm'))
      .map(p=>[new URL(p.name).pathname,p.responseStatus,p.decodedBodySize])
  }))
  a.equal(report.skipped.length,1)
  a.equal(report.loaded.length,2)
  a.ok(report.loaded.every(([,status,bytes])=>status===200&&bytes>0))
  await run(()=>document.querySelector('[data-kr=go]').click())
  await wait('document.querySelector("#kr-metrics")?.textContent.includes("%")',840)
  await wait('parseInt(document.querySelector("#watts")?.textContent)>0',840)
  await run(()=>document.querySelector('[data-action=pause]').click())
  await wait('document.querySelector("[data-action=setPoint]")?.getClientRects().length>0',800)
  await requireBackend()
  await still('cold-seongsu')
  clean()
  return {...report,software:softwareTitle,renderer:report.software,ride:'seongsu',passed:true,
    warnings:[...new Set(messages)].slice(0,8)}
},{built:true})
console.log(JSON.stringify(result))
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n')
