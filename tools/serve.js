// Release-only local server. Keep personal files and the working tree out of the web root.
import {createServer} from 'node:http'
import {statSync,createReadStream,realpathSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve,extname,sep} from 'node:path'
const root=fileURLToPath(new URL('../dist/',import.meta.url))
if(!existsSync(root+'index.html'))throw Error('Run npm run build first')
const port=Number(process.env.PORT||4865)
const types={'.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css',
  '.woff':'font/woff','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp',
  '.bin':'application/octet-stream','.json':'application/json','.png':'image/png','.ico':'image/x-icon','.webmanifest':'application/manifest+json'}
const server=createServer((req,res)=>{
  const fail=code=>{res.writeHead(code);res.end()}
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return fail(403)
  if(!['GET','HEAD'].includes(req.method))return fail(405)
  try{
    const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
    const file=realpathSync(resolve(root,'.'+(path==='/'?'/index.html':path)))
    if(!file.startsWith(realpathSync(root)+sep))return fail(403)
    const type=types[extname(file)],stat=statSync(file)
    if(!type||!stat.isFile())return fail(404)
    res.writeHead(200,{'Content-Type':type,'Content-Length':stat.size,
      'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
      'Permissions-Policy':'camera=(), microphone=(), geolocation=(), bluetooth=(self)',
      'X-Pelagic':'1'})
    if(req.method==='HEAD')return res.end()
    createReadStream(file).on('error',()=>res.destroy()).pipe(res)
  }catch{fail(404)}
})
server.listen(port,'127.0.0.1',()=>console.log('Pelagic   http://127.0.0.1:'+port+'/'))
