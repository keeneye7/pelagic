// SPDX-License-Identifier: MIT
import {localPage} from '../korea/local-page.mjs'
await localPage(async({call,base,wait,run})=>{
  await call('Page.navigate',{url:base+'/'})
  await wait('document.querySelector("#ride-menu")')
  const result=await run(async()=>{
    const {parity}=await import('/tools/gpu/pose-check.mjs')
    return parity()
  })
  console.log(JSON.stringify(result))
},{gpu:true})
