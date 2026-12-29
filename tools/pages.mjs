// SPDX-License-Identifier: MIT
// The public game uses the regular WebGL player from start to finish.
// Keep the static room hint and offline gallery independent of the Tokyo SDK.
import {existsSync} from 'node:fs'
import {readFile,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {atelier} from './atelier.mjs'

export async function pages(dir){
  const index=join(dir,'index.html')
  const source=await readFile(index,'utf8')
  if(!source.includes('id="ride"')||!source.includes('</head>'))throw Error('Build the player first')
  if(existsSync(join(dir,'sumida'))||source.includes('pelagic-geometry'))
    throw Error('The WebGL site requires a clean build without the experimental renderer')
  const marker='<meta name="pelagic-host" content="static">'
  await atelier(dir,true)
  if(!source.includes(marker))await writeFile(index,source.replace('</head>',marker+'\n</head>'))
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await pages(resolve('dist'))
