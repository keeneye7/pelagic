import {fixed,resources,op} from '../Web/commands.js'
import {writeFile,mkdir} from 'node:fs/promises'
const destination=new URL('../Generated/',import.meta.url)
const entries=Object.entries(op)
if(entries.length>=256)throw Error('Opcode overflow')
const lengths=entries.map(([name])=>fixed[name]?.length??(resources.some(r=>name==='create'+r||name==='delete'+r)?1:0))
await mkdir(destination,{recursive:true})
await writeFile(new URL('Codes.h',destination),'#pragma once\nenum Code { '+entries.map(([name,k])=>'op_'+name+' = '+k).join(', ')+' };\n'+
  'constexpr unsigned char sizes[]={0,'+lengths.join(',')+'};\n')
