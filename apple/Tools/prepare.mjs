import './commands.mjs'
import {build} from 'vite'
import {copyFile,readdir,readFile,writeFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {SnowField} from '../../src/snowField.js'
import {skyExposure} from '../../src/snowV1Light.js'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {planes} from '../../tools/planes.mjs'
import {plates,platePath} from '../../src/landscape/textures.js'

const root=fileURLToPath(new URL('../../',import.meta.url))
process.chdir(root)
const outDir=resolve(root,'apple/PelagicData')
await build({root,base:'./',mode:'ipad',build:{outDir,emptyOutDir:true}})
// The web loader can recover if a texture fails over the network. An
// offline release must include all seven maps and the exact packaged bytes.
for(const key of Object.keys(plates)){
  const name=platePath(key)
  const [src,pack]=await Promise.all([root+'/public',outDir].map(dir=>readFile(resolve(dir,name))))
  if(pack.toString('ascii',8,12)!=='WEBP'||!src.equals(pack))throw Error('Invalid iOS landscape map '+name)
}
// Local assets need no HTTP compression. Reuse the exact bytes that the web
// build produces after decodeField(), avoiding decompression on first load.
for(const name of planes.keys())await copyFile(resolve(root,'public',name),resolve(outDir,name))
for(const dir of ['art','atlas','verbier','bernard']){
  const folder=resolve(outDir,dir)
  for(const name of await readdir(folder)){
    if(!/\.(bin|json)$/.test(name))continue
    const bytes=await readFile(resolve(folder,name))
    if(bytes[0]===31&&bytes[1]===139)await writeFile(resolve(folder,name),gunzipSync(bytes))
  }
}
const valley=await readFile(resolve(outDir,'verbier/valley.bin'))
const field=new SnowField(valley.buffer.slice(valley.byteOffset,valley.byteOffset+valley.length))
await writeFile(resolve(outDir,'verbier/exposure.bin'),skyExposure(field).image.data)
const both=process.argv.includes('--both')
if(both||process.argv.includes('--metal')||process.argv.includes('--sim')){
  const dir=resolve(root,'apple/Generated')
  const library=process.argv.includes('--sim')?'Pelagic-sim.metallib':'Pelagic.metallib'
  await copyFile(resolve(dir,library),resolve(outDir,'Pelagic.metallib'))
  if(both)await copyFile(resolve(dir,'Pelagic-sim.metallib'),resolve(outDir,'Pelagic-sim.metallib'))
  await copyFile(resolve(dir,'Shaders.json'),resolve(outDir,'Shaders.json'))
}
