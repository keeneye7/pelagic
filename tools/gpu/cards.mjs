// SPDX-License-Identifier: MIT
// Real studio captures must work in one JS turn, before another view or
// a canvas resize can replace the earlier picture. No file is downloaded.
import {strict as a} from 'node:assert'
import {writeFile} from 'node:fs/promises'
import {localPage,softwareTitle,testGPU} from '../korea/local-page.mjs'
import {collectGLSL,shaderList} from './cases.mjs'
const [out,dump]=process.argv.slice(2)
if(dump)a.ok(!testGPU)
const result=await localPage(async page=>{
  const {base,resize,call,wait,run,open,still,requireBackend,clean,messages}=page
  await resize(1072,669)
  if(dump)await call('Page.addScriptToEvaluateOnNewDocument',{source:
    '('+collectGLSL.toString()+')('+JSON.stringify(base)+')'})
  await open('studio=portrait&rider=Yuna&lang=ko')
  await wait('lab.room&&lab.g.ren')
  const result=await run(async()=>{
    const {capture,makeThumb}=await import('/src/characterCard.js')
    const {room,g}=lab,gl=g.ren.getContext()
    const size=()=>[g.canvas.width,g.canvas.height,room.target.width,room.target.height,room.angle,room.goal,room.portrait]
    const before=size()
    const views=capture(room,picture=>[
      picture('head',Math.PI,172,218),picture('head',Math.PI*.53,172,218),
      picture('head',0,172,218),picture('head',Math.PI,172,218),
      picture('bike',Math.PI*.5,224,201),picture('mtb',Math.PI*.5,224,201)
    ])
    views.push(makeThumb(room))
    const after=size()
    const rows=views.map(canvas=>{
      const {width:w,height:h}=canvas
      const data=canvas.getContext('2d').getImageData(0,0,w,h).data
      let n=0,s=0,t=0,hash=2166136261
      for(let i=0;i<data.length;i++)if((i%4)!==3){
        const v=data[i]
        s+=v;t+=v*v;n++
        hash=Math.imul(hash^v,16777619)
      }
      return {w,h,hash:hash>>>0,deviation:+Math.sqrt(t/n-(s/n)**2).toFixed(4)}
    })
    if(gl.device)await gl.device.queue.onSubmittedWorkDone()
    return {before,after,rows,cache:gl.compile?.stats}
  })
  clean()
  await requireBackend()
  a.deepEqual(result.before,result.after)
  for(const row of result.rows)a.ok(row.deviation>8,JSON.stringify(result))
  a.equal(result.rows[0].hash,result.rows[3].hash,'Same camera changed during capture')
  a.equal(new Set(result.rows.map(r=>r.hash)).size,6)
  await still('studio-restored')
  if(dump){
    const m=[],keys=new Map()
    await shaderList(page,new Map(),m,keys)
    await writeFile(dump,JSON.stringify({programs:m}),{flag:'wx'})
  }
  return {software:softwareTitle,...result,warnings:[...new Set(messages)]}
})
console.log(JSON.stringify(result))
if(out)await writeFile(out,JSON.stringify(result,null,2)+'\n')
