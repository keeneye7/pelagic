// Reuse source vertices (normals, UVs and baked light included) at every
// level. Each tier contains only triangle indices and a geometric error.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {MeshoptSimplifier as simplifier} from 'meshoptimizer'
import {readRocks} from '../src/herbarium.js'
const dir=new URL('../public/art/',import.meta.url)
const {stones}=readRocks(gunzipSync(readFileSync(new URL('pali.bin',dir))))
const bytes=[Buffer.from('PLD1')]
await simplifier.ready
for(const g of stones){
  const pos=g.attributes.position.array
  const src=Uint32Array.from(g.index.array)
  for(const tolerance of [.006,.014,.032]){
    const [indices,error]=simplifier.simplify(src,pos,3,90,tolerance)
    const head=Buffer.alloc(8)
    head.writeUInt32LE(indices.length)
    head.writeFloatLE(error*simplifier.getScale(pos,3),4)
    bytes.push(head,Buffer.from(Uint16Array.from(indices).buffer))
  }
}
writeFileSync(new URL('pali-lod.bin',dir),gzipSync(Buffer.concat(bytes),{level:9}))
