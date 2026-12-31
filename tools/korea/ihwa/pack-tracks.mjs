// SPDX-License-Identifier: MIT
// Optional packer only. Run from the repository root with sharp 0.34.5.
// The game, Vite, portable edition and tests only need the checked-in files.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {plates,platePath} from '../../../src/landscape/textures.js'
const sharp=createRequire(import.meta.url)('sharp')
sharp.concurrency(1)
let total=0,texels=0
for(const [key,[src,width,quality]] of Object.entries(plates)){
  const out=resolve('public',platePath(key))
  const info=await sharp(resolve('tools/korea/ihwa/texture',src))
    .resize({width,withoutEnlargement:true})
    .webp({quality,effort:6,alphaQuality:98,smartSubsample:true})
    .toFile(out)
  console.log(key,info.width,info.height,info.size)
  total+=info.size
  texels+=info.width*info.height
}
console.log('Total bytes',total,'decoded RGBA texels before mipmaps',texels)
