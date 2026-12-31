// SPDX-License-Identifier: MIT
// Review builds use a dedicated local origin. No device, room, external site
// or workout is opened automatically. Keep the origin stable for IndexedDB.
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {serve,openBrowser} from '../serve.js'

const here=new URL('../../dist/',import.meta.url)
const root=fileURLToPath(here)
export async function koreaPlayer({port=4968,dir=root,ko=false,home=false,seongsu=false,open=false}={}){
  if(!Number.isInteger(port)||port<0||port>65535)throw Error('Invalid review port')
  const entry=await readFile(resolve(dir,'index.html'))
  const stages=await readFile(resolve(dir,'korea/db/index.json'))
  const same=async (url,data)=>{
    const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(850)})
    if(r.status!==200||r.headers.get('x-pelagic')!=='1'||Number(r.headers.get('content-length'))!==data.length)return false
    return data.equals(Buffer.from(await r.arrayBuffer()))
  }
  for(let i=port;i<=Math.min(65535,port+12);i++){
    let server=null
    try{server=await serve(i,dir)}catch(e){
      if(e.code!=='EADDRINUSE')throw e
      const base='http://127.0.0.1:'+i+'/'
      try{
        if(!await same(base,entry)||!await same(base+'korea/db/index.json',stages))continue
      }catch{continue}
    }
    const actual=server?.address().port??i
    const link=new URL('http://127.0.0.1:'+actual+'/')
    if(!home)link.searchParams.set('korea',seongsu?'seongsu':'01')
    if(ko)link.searchParams.set('lang','ko')
    const url=link.href
    if(open)openBrowser(url)
    return {server,url}
  }
  throw Error('No free local port. Choose PORT to keep the same bookmark origin.')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const ko=process.argv.includes('--ko')
  const {url,server}=await koreaPlayer({ko,home:process.argv.includes('--home'),
    seongsu:process.argv.includes('--seongsu'),port:Number(process.env.PORT||4968),open:!process.argv.includes('--no-open')})
  console.log('Pelagic Korea   '+url)
  if(server)console.log(ko?'로컬 게임을 종료하려면 Ctrl+C를 누르세요.':'Stop the local game with Ctrl+C.')
}
