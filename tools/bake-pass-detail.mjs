// Build a seam-preserving alternate index stream for the 2 m pass survey.
// All positions, shade, texture coordinates, the physical road and contact
// samples continue to use the original Swiss survey. See public/licenses.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {MeshoptSimplifier as simplify} from 'meshoptimizer'
const dir=new URL('../public/bernard/',import.meta.url)
const raw=gunzipSync(readFileSync(new URL('relief.bin',dir)))
const chunks=[Buffer.from('PAD1')]
let before=0,after=0
// Simplification can fold a very thin ridge onto an internal edge twice.
// Keep the more detailed solution when the outside boundary changes or
// an interior edge no longer pairs with exactly one reversed edge.
function border(indices){
  const open=new Set(),seen=new Set()
  for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){
    const a=indices[i+j],b=indices[i+(j+1)%3],key=65536*a+b
    if(seen.has(key))return null
    seen.add(key)
    if(!open.delete(65536*b+a))open.add(key)
  }
  return open
}
await simplify.ready
for(let offset=0;offset<raw.byteLength;){
  const count=raw.readUInt32LE(offset+8),faces=raw.readUInt32LE(offset+12)
  const p=new Float32Array(count*3)
  const cursor=offset+16+count*10
  before+=faces
  for(let i=0;i<count;i++){
    const pos=offset+16+6*i
    p[3*i]=raw.readUInt16LE(pos)*2
    p[3*i+1]=raw.readUInt16LE(pos+4)/16
    p[3*i+2]=-raw.readUInt16LE(pos+2)*2
  }
  const index=new Uint32Array(faces*3)
  for(let i=0;i<index.length;i++)index[i]=raw.readUInt16LE(cursor+i*2)
  offset=cursor+faces*6
  const head=Buffer.alloc(8)
  chunks.push(head)
  if(faces<2200){after+=faces;continue}
  const original=border(index)
  let ids,error
  if(original)for(const bound of [1.9,1.45,1.1,.9,.65,.5]){
    const [lower,actual]=simplify.simplify(index,p,3,300,bound,['LockBorder','ErrorAbsolute'])
    if(lower.length>index.length*.8)break
    const edge=border(lower)
    if(edge&&edge.size===original.size&&[...edge].every(id=>original.has(id))){
      ids=lower;error=actual;break
    }
  }
  if(!ids){after+=faces;continue}
  head.writeUInt32LE(ids.length)
  head.writeFloatLE(error,4)
  chunks.push(Buffer.from(Uint16Array.from(ids).buffer))
  after+=ids.length/3
}
console.log({before,after})
writeFileSync(new URL('pass-detail.bin',dir),gzipSync(Buffer.concat(chunks),{level:9}))
