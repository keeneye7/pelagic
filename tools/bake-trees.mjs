// Reuse the original tree scans and UV seams. Select a mesh by its
// projected deviation at run time. Keep the ferns' original atlas coordinates.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {MeshoptSimplifier as simplifier} from 'meshoptimizer'
import {readPlants} from '../src/herbarium.js'

const dir=new URL('../public/art/',import.meta.url)
const {trees,plants}=readPlants(gunzipSync(readFileSync(new URL('grove.bin',dir))))
const bytes=[Buffer.from('PLD1')]
await simplifier.ready
for(const g of [...trees.map(t=>t.wood),...plants]){
  const leaf=plants.includes(g)
  const pos=g.attributes.position.array
  const src=Uint32Array.from(g.index.array)
  for(const tolerance of leaf?[.002,.005,.012]:[.0015,.004,.011]){
    const [indices,error]=leaf?
      simplifier.simplifyWithAttributes(src,pos,3,g.attributes.uv.array,2,[.48,.48],null,96,tolerance):
      simplifier.simplify(src,pos,3,96,tolerance,['Prune'])
    const head=Buffer.alloc(8)
    head.writeUInt32LE(indices.length)
    head.writeFloatLE(error*simplifier.getScale(pos,3),4)
    bytes.push(head,Buffer.from(Uint16Array.from(indices).buffer))
  }
}
writeFileSync(new URL('grove-lod.bin',dir),gzipSync(Buffer.concat(bytes),{level:9}))
