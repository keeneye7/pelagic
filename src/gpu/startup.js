// SPDX-License-Identifier: MIT
// A third-party WASM bootstrap may only resolve on success and never
// reject on a broken fetch. Limit the initial compiler and pose setup.
// This has no per-frame timers and is never installed during a ride.
export async function prepareGraphics(pending,ms=15000){
  let handle
  const timeout=new Promise((_,reject)=>{
    handle=setTimeout(()=>reject(Error('WebGPU program setup timed out')),ms)
  })
  try{return await Promise.race([pending,timeout])}
  finally{clearTimeout(handle)}
}
