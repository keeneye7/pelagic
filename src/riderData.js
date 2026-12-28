import {FileLoader,TextureLoader,SRGBColorSpace} from 'three'
import {asset} from './assets.js'

const types={'<i2':Int16Array,'<u2':Uint16Array,'<u4':Uint32Array,'|u1':Uint8Array,'<f4':Float32Array}
export function unpack(buffer){
  const decoded=new TextDecoder()
  if(decoded.decode(new Uint8Array(buffer,0,4))!=='RID1')throw Error('Unknown rider asset')
  const length=new DataView(buffer).getUint32(4,true)
  const directory=JSON.parse(decoded.decode(new Uint8Array(buffer,8,length)))
  const arrays={}
  for(const [key,[type,shape,start]] of Object.entries(directory)){
    const count=shape.reduce((a,b)=>a*b,1)
    arrays[key]=new types[type](buffer,8+length+start,count)
  }
  return arrays
}
export const surfaces={}
export async function loadRiders(){
  const pigment=new TextureLoader().loadAsync(asset('rider/camellia.jpg'))
  const loader=new FileLoader().setResponseType('arraybuffer')
  const assets=await Promise.all(['heads','body','cloth','surface','forms'].map(key=>loader.loadAsync(asset('rider/'+key+'.bin'))))
  surfaces.camellia=await pigment
  surfaces.camellia.colorSpace=SRGBColorSpace
  for(const buffer of assets)Object.assign(surfaces,unpack(buffer))
}
