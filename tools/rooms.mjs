import {instructors,readInstructors} from './classHub.mjs'
import {realpathSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {serve,openBrowser} from './serve.js'
import {allowedOrigin,attachRooms} from './roomHub.mjs'

export async function hostRooms(port=4953,{folder,origin='',maxRooms,coaches=[]}={}){
  origin=allowedOrigin(origin)
  instructors(coaches)
  const server=await serve(port,folder,{origin,rooms:true})
  const hub=attachRooms(server,{origin,maxRooms,coaches})
  const url=(origin||'http://127.0.0.1:'+server.address().port)+'/'
  function stop(){
    hub.close()
    return new Promise(resolve=>server.close(resolve))
  }
  return {url,server,hub,stop}
}
async function main(){
  const port=Number(process.env.PORT||4953)
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT')
  const coaches=readInstructors(process.env.PELAGIC_COACHES,fileURLToPath(new URL('../dist',import.meta.url)))
  const {url,stop}=await hostRooms(port,{origin:process.env.PELAGIC_ORIGIN||'',coaches})
  console.log('Pelagic · Ride together   '+url)
  if(!process.env.PELAGIC_ORIGIN)console.log('Local only. For other devices, put the room server behind a trusted HTTPS proxy and set PELAGIC_ORIGIN.')
  console.log('Stop with Ctrl+C. The last rider leaving deletes the room.')
  if(process.argv.includes('--play'))openBrowser(url)
  process.once('SIGINT',stop);process.once('SIGTERM',stop)
}
if(process.argv[1]&&process.argv[1]!=='-'&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
  main().catch(e=>{console.error(e.code==='EADDRINUSE'?'Port in use. Open the existing game or set PORT to a free local port.':e.message);process.exitCode=1})
}
