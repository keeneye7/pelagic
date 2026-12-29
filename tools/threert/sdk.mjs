// ThreeRT pins its own WebGPU renderer. Keep that toolchain out of the web client.
import {existsSync,readFileSync,realpathSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join,resolve} from 'node:path'

export const project=fileURLToPath(new URL('../../threert/',import.meta.url))
export const assets=join(project,'assets')
export const revision='ef37e1b73975e2f86ffa4ed3725b2a88318b4283'
export const cache=resolve(project,'../.threert-sdk',revision)
export function sdk(){
  const path=process.env.THREERT_ROOT?resolve(process.env.THREERT_ROOT):cache
  if(!path||!existsSync(join(path,'cli/threert.ts')))
    throw Error('Run npm run tokyo:setup, or set THREERT_ROOT to a ThreeRT checkout at '+revision+'. See threert/README.md.')
  const three=join(path,'node_modules/three/package.json')
  if(!existsSync(three)||!JSON.parse(readFileSync(three)).version.startsWith('0.188.'))
    throw Error('Use ThreeRT with three.js r188. Run npm ci in THREERT_ROOT.')
  return realpathSync(path)
}
export const virtual=name=>import(pathToFileURL(join(sdk(),'packages/three/src/virtual',name+'.ts')).href)
