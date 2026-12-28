#!/usr/bin/env node
// Range requests let a chapter seek without fetching two minutes of video.
// Serve only named public artifacts, even when launched from a source tree.
import {createServer} from 'node:http'
import {resolve,extname} from 'node:path'
import {lstatSync,createReadStream} from 'node:fs'
import {parseArgs} from 'node:util'
const {values}=parseArgs({options:{dir:{type:'string'},port:{type:'string',default:'4941'}}})
const port=Number(values.port),base='http://127.0.0.1:'+port
if(!values.dir||!Number.isInteger(port)||port<1||port>65535)throw Error('Use --dir FOLDER [--port 4941]')
const files=new Set(['Horizon.html','Pelagic.html','seoul.json','seoul-bank.bin','SHA256SUMS.txt',
  ...['1080p60','4K60'].map(res=>'Pelagic-Horizon-'+res+'.mp4'),
  ...['en','ko'].map(lang=>'Pelagic-Horizon.'+lang+'.vtt'),
  ...['source','skills','samples','play'].map(key=>'Pelagic-'+key+'.zip')])
const types={'.json':'application/json','.bin':'application/octet-stream','.zip':'application/zip','.txt':'text/plain; charset=utf-8',
  '.html':'text/html; charset=utf-8','.mp4':'video/mp4','.vtt':'text/vtt; charset=utf-8'}
const host=new URL(base).host
createServer((req,res)=>{
  const end=status=>{res.writeHead(status);res.end()}
  if(req.headers.host!==host)return end(403)
  if(!['GET','HEAD'].includes(req.method))return end(405)
  const url=req.url.split('?')[0]
  const name=url==='/'?'Horizon.html':url.slice(1)
  if(!url.startsWith('/')||!files.has(name))return end(404)
  const path=resolve(values.dir,name)
  let stat
  try{stat=lstatSync(path)}catch{return end(404)}
  if(!stat.isFile()||!stat.size)return end(404)
  const size=stat.size,range=req.headers.range
  let start=0,endAt=size-1
  if(range){
    res.setHeader('Content-Range','bytes */'+size)
    const m=/^bytes=(\d*)-(\d*)$/.exec(range)
    if(!m||!m[1]&&!m[2])return end(416)
    if(m[1]){
      start=+m[1]
      if(m[2])endAt=Math.min(endAt,+m[2])
    }else start=Math.max(0,size-Number(m[2]))
    if(start>endAt||start>=size)return end(416)
    res.setHeader('Content-Range','bytes '+start+'-'+endAt+'/'+size)
  }
  const offline=name==='Pelagic.html'
  res.writeHead(range?206:200,{
    'Accept-Ranges':'bytes','Cache-Control':'no-cache','Referrer-Policy':'no-referrer',
    'Content-Type':types[extname(name)],'Content-Length':endAt-start+1,
    'X-Content-Type-Options':'nosniff','Permissions-Policy':'camera=(), microphone=(), geolocation=(), bluetooth=(self)',
    'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src data: blob:; font-src data: blob:; connect-src data: blob:; worker-src blob:; frame-ancestors 'none'; base-uri 'none'; media-src "+(offline?'data: blob:':"'self' blob:")
  })
  if(req.method==='HEAD')return res.end()
  const body=createReadStream(path,{start,end:endAt})
  body.on('error',()=>res.destroy())
  res.on('close',()=>body.destroy())
  body.pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('Field notes',base+'/'))
