// Local release server. Keep the repository, recordings and home directory
// outside the web root. The embedded portable HTML can be opened separately.
import {createServer} from 'node:http'
import {statSync,readFileSync,createReadStream,realpathSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,extname,sep} from 'node:path'
import {spawn} from 'node:child_process'

// Use a separate browser origin from the public Horizon player's saved state.
const defaultPort=4952
const build=fileURLToPath(new URL('../dist/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css',
  '.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp',
  '.bin':'application/octet-stream','.json':'application/json','.png':'image/png','.ico':'image/x-icon','.webmanifest':'application/manifest+json'}
const permissions={
  'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), bluetooth=(self)',
  'Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  'X-Pelagic':'1'
}
export function serve(port=defaultPort,folder=build){
  const root=realpathSync(folder)
  if(!existsSync(resolve(root,'index.html')))throw Error('Run npm run build first')
  const server=createServer((req,res)=>{
    const fail=code=>{res.writeHead(code);res.end()}
    const local=server.address()?.port
    if(!['127.0.0.1:'+local,'localhost:'+local].includes(req.headers.host))return fail(403)
    if(!['GET','HEAD'].includes(req.method))return fail(405)
    try{
      const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
      const file=realpathSync(resolve(root,'.'+(path==='/'?'/index.html':path)))
      if(!file.startsWith(root+sep))return fail(403)
      const type=types[extname(file)],stat=statSync(file)
      if(!type||!stat.isFile())return fail(404)
      res.writeHead(200,{...permissions,'Content-Type':type,'Content-Length':stat.size})
      if(req.method==='HEAD')return res.end()
      createReadStream(file).on('error',()=>res.destroy()).pipe(res)
    }catch{fail(404)}
  })
  return new Promise((ok,fail)=>{
    server.once('error',fail)
    server.listen(port,'127.0.0.1',()=>{server.off('error',fail);ok(server)})
  })
}
function openBrowser(url){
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

export async function play(start=defaultPort,open=true){
  // When a player double-clicks a second time, reuse this build only.
  // Never open a browser on a random service occupying the requested port.
  const index=readFileSync(resolve(build,'index.html'),'utf8')
  for(let port=start;port<=Math.min(65535,start+16);port++){
    const url='http://127.0.0.1:'+port+'/'
    let server=null
    try{server=await serve(port)}catch(e){
      if(e.code!=='EADDRINUSE')throw e
      try{
        const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(1000)})
        if(response.headers.get('x-pelagic')!=='1'||+response.headers.get('content-length')!==Buffer.byteLength(index))continue
        if(await response.text()!==index)continue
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
  if(process.argv.includes('--play'))await play(port,!process.argv.includes('--no-open'))
  else{
    await serve(port)
    console.log('Pelagic   http://127.0.0.1:'+port+'/')
  }
}
if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
  main().catch(e=>{console.error(e.message);process.exitCode=1})
}
