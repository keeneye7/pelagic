// Dedicated local development tab per audit. There are no trainer calls.
import {execFileSync} from 'node:child_process'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
import {parseArgs} from 'node:util'
const audit=process.argv[1].split(/[\\/]/).at(-1).replace(/\.mjs$/,'')
const {values:args}=parseArgs({options:{
  port:{type:'string',default:'5173'},help:{type:'boolean'}
}})
if(args.help){
  console.log('node tools/'+audit+'.mjs --port 5173 > '+audit+'.json')
  process.exit()
}
const port=Number(args.port)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Expected a loopback port')
const base='http://127.0.0.1:'+port
const response=await fetch(base+'/',{redirect:'error'})
if(!response.ok||!(await response.text()).includes('/src/main.js'))throw Error('Start Pelagic with npm run dev')
const cli=process.env.NABITAB_BIN||resolve(homedir(),'.nabitab','nabitab')
const space='pelagic-'+audit+'-'+process.pid
export const run=(...params)=>execFileSync(cli,['--space',space,...params],{
  encoding:'utf8',timeout:45000,maxBuffer:2<<20
}).trim()
export function scene(route){
  run('go',base+'/?route='+route+'&labAudit='+process.pid)
  run('wait','js=!!window.lab||!!window.pelagicError','--timeout','16000')
  const start=run('eval','location.origin===' + JSON.stringify(base)+'&&window.lab?"ok":window.pelagicError')
  if(start!=='ok')throw Error('Could not prepare scene. '+start.slice(0,180))
}
export function sample(fn,...params){
  const expression='('+fn.toString()+')(window.lab,...'+JSON.stringify(params)+')'
  return JSON.parse(run('eval',expression))
}
