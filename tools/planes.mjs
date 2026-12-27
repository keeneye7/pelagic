// Losslessly delta-code coherent channels before DEFLATE. The adjacent
// samples of each component stay together. No quantisation or resizing.
import {gzipSync} from 'node:zlib'
export const planes=new Map([
  ['art/air.bin',4],['art/tropic.bin',1],['art/swell.bin',4],['art/polarSea.bin',4]
])
export function packPlanes(name,input){
  const stride=planes.get(name)
  if(!stride)return input
  const count=input.length/stride
  if(!Number.isInteger(count)||count===0)throw Error('Invalid field '+name)
  const diff=Buffer.allocUnsafe(input.length)
  for(let k=0;k<stride;k++){
    let prev=0,w=k*count
    for(let i=k;i<input.length;i+=stride){
      const next=input[i]
      diff[w++]=next-prev
      prev=next
    }
  }
  const header=Buffer.alloc(8)
  header.write('PL1')
  header[3]=stride
  header.writeUInt32LE(input.length,4)
  return Buffer.concat([header,gzipSync(diff,{level:6})])
}
