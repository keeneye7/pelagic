// Local release server. Keep the repository, recordings and home directory
// outside the web root. The embedded portable HTML can be opened separately.
import {createServer} from 'node:http'
import {statSync,readdirSync,readFileSync,createReadStream,realpathSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,extname,sep} from 'node:path'
import {spawn} from 'node:child_process'

// Use a separate browser origin from the public Horizon player's saved state.
const defaultPort=4952
const build=fileURLToPath(new URL('../dist/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css',
  '.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp',
  '.wasm':'application/wasm','.glb':'model/gltf-binary','.bin':'application/octet-stream','.json':'application/json','.png':'image/png','.ico':'image/x-icon','.webmanifest':'application/manifest+json'}
const permissions={
  'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), bluetooth=(self)',
  'Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  'X-Pelagic':'1'
}
export function serve(port=defaultPort,folder=build,{origin='',rooms=false}={}){
  const root=realpathSync(folder)
  if(!existsSync(resolve(root,'index.html')))throw Error('Run npm run build first')
  // The optional ThreeRT geometry pipeline initializes two packaged
  // meshoptimizer WebAssembly modules. Keep JS evaluation prohibited.
  const hasTokyo=existsSync(resolve(root,'sumida/renderer.js'))
  const assets=resolve(root,'assets')
  const hasGPU=existsSync(assets)&&statSync(assets).isDirectory()&&
    readdirSync(assets).some(file=>/^naga_bg-[a-zA-Z0-9_-]+\.wasm$/.test(file))
  const server=createServer((req,res)=>{
    const fail=code=>{res.writeHead(code);res.end()}
    const local=server.address()?.port
    const {host}=req.headers
    if(origin?host!==new URL(origin).host:!['127.0.0.1:'+local,'localhost:'+local].includes(host))return fail(403)
    const headers=rooms?{...permissions,
      'X-Pelagic-Rooms':'1',
      'Content-Security-Policy':permissions['Content-Security-Policy'].replace("connect-src 'self'",
        "connect-src 'self' "+(origin?'wss://':'ws://')+host)
    }:permissions
    if(!['GET','HEAD'].includes(req.method))return fail(405)
    try{
      const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
      const file=realpathSync(resolve(root,'.'+(path==='/'?'/index.html':path)))
      if(!file.startsWith(root+sep))return fail(403)
      const type=types[extname(file)],stat=statSync(file)
      if(!type||!stat.isFile())return fail(404)
      const response={...headers,'Content-Type':type,'Content-Length':stat.size}
      if((hasTokyo||hasGPU)&&extname(file)==='.html')
        response['Content-Security-Policy']+="; script-src 'self' 'wasm-unsafe-eval'"
      let range
      // ThreeRT fetches independent levels of a mesh. A single-range
      // response keeps a 150 MB district out of every small request.
      if(extname(file)==='.bin'){
        response['Accept-Ranges']='bytes'
        if(req.method==='GET'&&req.headers.range){
          const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
          const begin=m&&(m[1]?Number(m[1]):Math.max(0,stat.size-Number(m[2])))
          const end=m&&m[1]&&m[2]?Math.min(stat.size-1,Number(m[2])):stat.size-1
          if(!m||(!m[1]&&!m[2])||!Number.isSafeInteger(begin)||begin>end){
            res.writeHead(416,{...headers,'Content-Range':'bytes */'+stat.size})
            return res.end()
          }
          range={start:begin,end}
          response['Content-Length']=end-begin+1
          response['Content-Range']='bytes '+begin+'-'+end+'/'+stat.size
        }
      }
      res.writeHead(range?206:200,response)
      if(req.method==='HEAD')return res.end()
      const stream=createReadStream(file,range)
      res.once('close',()=>stream.destroy())
      stream.on('error',()=>res.destroy()).pipe(res)
    }catch{fail(404)}
  })
  return new Promise((ok,fail)=>{
    server.once('error',fail)
    server.listen(port,'127.0.0.1',()=>{server.off('error',fail);ok(server)})
  })
}
export function openBrowser(url){
  const candidates=process.platform==='darwin'?[['open','-a','Google Chrome'],['open']]:
    process.platform==='win32'?[['rundll32.exe','url.dll,FileProtocolHandler']]:[['xdg-open']]
  const launch=()=>{
    if(!candidates.length){console.log('Open in Chrome   '+url);return}
    const [file,...args]=candidates.shift()
    const child=spawn(file,[...args,url],{stdio:'ignore',windowsHide:true})
    child.once('error',launch)
    child.once('exit',code=>{if(code)launch()})
  }
  launch()
}

async function localPlayer(port){
  const {attachRooms}=await import('./roomHub.mjs')
  const server=await serve(port,build,{rooms:true})
  attachRooms(server)
  return server
}
export async function play(start=defaultPort,open=true,gallery=false,tokyo=false){
  // When a player double-clicks a second time, reuse this build only.
  // Never open a browser on a random service occupying the requested port.
  const suffix=gallery?'atelier.html':tokyo?'?route=tokyo&team=pair&renderer=threert':''
  const verify=gallery?['index.html','atelier.html','atelier.js']:['index.html']
  for(const path of verify)if(!existsSync(resolve(build,path)))throw Error('Missing player file '+path)
  async function sameBuild(url,path){
    const response=await fetch(url+path,{redirect:'error',signal:AbortSignal.timeout(1000)})
    if(response.headers.get('x-pelagic-rooms')!=='1'||response.headers.get('x-pelagic')!=='1')return false
    const expected=readFileSync(resolve(build,path),'utf8')
    if(+response.headers.get('content-length')!==Buffer.byteLength(expected))return false
    return (await response.text())===expected
  }
  for(let port=start;port<=Math.min(65535,start+16);port++){
    const base='http://127.0.0.1:'+port+'/',url=base+suffix
    let server=null
    try{server=await localPlayer(port)}catch(e){
      if(e.code!=='EADDRINUSE')throw e
      try{
        let same=true
        for(const path of verify)if(!await sameBuild(base,path)){same=false;break}
        if(!same)continue
      }catch{continue}
    }
    console.log('Pelagic   '+url)
    if(server)console.log('Stop the local server with Ctrl+C.')
    if(open)openBrowser(url)
    return {server,url}
  }
  throw Error('No available loopback port. Set PORT to another number.')
}
async function main(){
  const port=Number(process.env.PORT||defaultPort)
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT')
  if(!existsSync(resolve(build,'index.html')))throw Error('Run npm run build first')
  if(process.argv.includes('--play'))await play(port,!process.argv.includes('--no-open'),process.argv.includes('--atelier'),process.argv.includes('--tokyo'))
  else{
    await localPlayer(port)
    console.log('Pelagic   http://127.0.0.1:'+port+'/')
  }
}
if(process.argv[1]&&process.argv[1]!=='-'&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
  main().catch(e=>{console.error(e.message);process.exitCode=1})
}
