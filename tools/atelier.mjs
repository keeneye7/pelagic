// Local gallery. Use original in-game views in both packages without
// adding the gallery to the public assets, first ride or iOS data bundle.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'

const root=fileURLToPath(new URL('../',import.meta.url))
const read=(name,encoding='utf8')=>readFile(join(root,name),encoding)
const data=async(file,type)=>'data:image/'+type+';base64,'+await read(file,'base64')
export async function atelier(directory,served=false){
  const {version}=JSON.parse(await read('package.json'))
  const html=await read('tools/atelier/page.html')
  const css=await read('tools/atelier/page.css')
  const js=await read('tools/atelier/ui.js')
  const vars={version,icon:await data('public/logo.svg','svg+xml'),app:served?'./index.html':'./Pelagic.html'}
  for(const name of ['faces','portraits','expressions','frames','side'])
    vars[name]=await data('docs/qa/atelier/'+name+'.jpg','jpeg')
  const template=html.replace('/* atelier */',()=>css)
    .replace('<script>/* atelier */</script>',()=>served?'<script src="./atelier.js"></script>':'<script>'+js+'</script>')
  const page=template.replace(/%%([a-z]+)%%/g,(key,name)=>{
    if(!Object.hasOwn(vars,name))throw Error('Unknown page field '+key)
    return vars[name]
  })
  await mkdir(directory,{recursive:true})
  if(served)await writeFile(join(directory,'atelier.js'),js)
  await writeFile(join(directory,served?'atelier.html':'index.html'),page)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const target=resolve(process.argv[2]||'releases/Atelier')
  await atelier(target)
  console.log('Open '+join(target,'index.html')+' next to Pelagic.html.')
}
