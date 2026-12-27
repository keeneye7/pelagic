// The CLI sends a short instruction for a batch. Only the local development
// renderer posts JPEG bodies. The response acknowledges each frame after
// the encoder is ready for more. No URLs or paths are accepted as input.
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'

export async function receiveFrames(base,output){
  const source=new URL(base)
  if(source.protocol!=='http:'||source.hostname!=='127.0.0.1')throw Error('Expected the local renderer')
  const path='/'+randomUUID()
  let endpoint,limit=0,frame=0
  const server=createServer(async(req,res)=>{
    const end=status=>{res.writeHead(status);res.end()}
    if(req.headers.origin!==source.origin||req.headers.host!==endpoint?.host||req.url!==path)return end(403)
    res.setHeader('Access-Control-Allow-Origin',source.origin)
    if(req.method==='OPTIONS'){
      res.setHeader('Access-Control-Allow-Methods','POST')
      res.setHeader('Access-Control-Allow-Headers','content-type, x-pelagic-frame')
      res.setHeader('Access-Control-Max-Age','600')
      return end(204)
    }
    const size=Number(req.headers['content-length'])
    if(req.method!=='POST'||req.headers['content-type']!=='image/jpeg'||!Number.isInteger(size)||size<=4||size>8*1024*1024)return end(400)
    try{
      const pieces=[]
      for await(const chunk of req)pieces.push(chunk)
      const bytes=Buffer.concat(pieces)
      if(frame>=limit||String(frame)!==req.headers['x-pelagic-frame']||bytes.length!==size||
        bytes.readUInt16BE(0)!==0xffd8||bytes.readUInt16BE(size-2)!==0xffd9)return end(409)
      frame++
      if(!output.write(bytes))await once(output,'drain')
      end(204)
    }catch{end(500)}
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  endpoint=new URL('http://127.0.0.1:'+server.address().port+path)
  return {
    url:endpoint.href,
    get frame(){return frame},
    async batch(end,invoke){
      if(limit!==frame||!Number.isInteger(end)||end<=frame)throw Error('Invalid frame range')
      limit=end
      try{
        await invoke()
        if(frame!==end)throw Error('Missing frame at '+frame)
      }finally{limit=frame}
    },
    close(){server.close();server.closeAllConnections()}
  }
}
