#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Local Apple Silicon build. A new, empty directory prevents stale
// content-addressed assets from being included in an application.
import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync,writeFileSync,copyFileSync,cpSync,symlinkSync,
  chmodSync,mkdirSync,mkdtempSync,renameSync,rmSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {project,sdk} from './sdk.mjs'

if(process.platform!=='darwin'||process.arch!=='arm64')throw Error('Use an Apple Silicon Mac.')
const root=resolve(project,'..')
const stamp=JSON.parse(readFileSync(join(root,'package.json'),'utf8')).version
const version=stamp.split('-')[0]
const build=String(Number(stamp.split('.').at(-1))||1)
const output=resolve(process.argv[2]||'releases/Atelier/Pelagic Tokyo.app')
if(!output.endsWith('.app')||existsSync(output))throw Error('Choose a new path ending in .app')
const source=sdk()
mkdirSync(dirname(output),{recursive:true})
const temp=mkdtempSync(join(dirname(output),'.tokyo-'))
const script=name=>fileURLToPath(new URL(name,import.meta.url))
const run=(tool,args)=>execFileSync(tool,args,{stdio:'inherit'})
try{
  run(process.execPath,[script('check.mjs')])
  const host=join(temp,'host')
  run(process.execPath,[script('build.mjs'),'--out',host])
  const app=join(temp,'Pelagic Tokyo.app'),contents=join(app,'Contents')
  const mac=join(contents,'MacOS'),media=join(contents,'Resources')
  for(const path of [mac,media])mkdirSync(path,{recursive:true})
  copyFileSync(join(host,'threert-hybrid'),join(mac,'Pelagic'))
  chmodSync(join(mac,'Pelagic'),0o755)
  for(const name of ['runtime.js','sample.js','hud.js','_assets']){
    const file=join(host,name)
    if(name.endsWith('.js')&&/\/Users\/[^/]+\/|[a-z]:\\Users\\/i.test(readFileSync(file,'utf8')))
      throw Error('Local source path in '+name)
    renameSync(file,join(media,name))
    // ThreeRT resolves its entry beside the executable. Keep non-executable
    // content signed as resources and the tiny links inside the bundle.
    symlinkSync('../Resources/'+name,join(mac,name))
  }
  cpSync(join(root,'public/licenses'),join(media,'licenses'),{recursive:true})
  copyFileSync(join(root,'public/credits.html'),join(media,'credits.html'))
  copyFileSync(join(source,'LICENSE'),join(media,'licenses/threert.txt'))
  copyFileSync(join(source,'THIRD_PARTY_NOTICES.md'),join(media,'licenses/threert-notices.txt'))
  copyFileSync(join(source,'node_modules/three/LICENSE'),join(media,'licenses/three-r188.txt'))
  const icon=join(root,'apple/AppIcon.xcassets/AppIcon.appiconset/Pelagic.png')
  const icons=join(temp,'AppIcon.iconset')
  mkdirSync(icons)
  for(const size of [16,32,128,256,512])for(const retina of [false,true]){
    const px=String(retina?size*2:size)
    const image=join(icons,'icon_'+size+'x'+size+(retina?'@2x':'')+'.png')
    execFileSync('sips',['-z',px,px,icon,'--out',image],{stdio:'ignore'})
  }
  run('iconutil',['-c','icns',icons,'-o',join(media,'AppIcon.icns')])
  const plist={
    CFBundleDevelopmentRegion:'en',CFBundleLocalizations:['en','ko'],
    CFBundleIdentifier:'org.pelagicride.tokyo',CFBundleInfoDictionaryVersion:'6.0',
    CFBundleExecutable:'Pelagic',CFBundleName:'Pelagic Tokyo',CFBundleDisplayName:'Pelagic Tokyo',
    CFBundlePackageType:'APPL',CFBundleShortVersionString:version,CFBundleVersion:build,
    CFBundleSupportedPlatforms:['MacOSX'],CFBundleIconFile:'AppIcon',LSMinimumSystemVersion:'14.0',
    NSHighResolutionCapable:true,LSApplicationCategoryType:'public.app-category.sports-games',
    NSHumanReadableCopyright:'Pelagic contributors · MLIT Project PLATEAU · ThreeRT · three.js'
  }
  const json=join(temp,'Info.json')
  writeFileSync(json,JSON.stringify(plist))
  run('plutil',['-convert','xml1',json,'-o',join(contents,'Info.plist')])
  run('codesign',['--force','--sign','-','--timestamp=none','--options','runtime',
    '--entitlements',join(project,'Pelagic.entitlements'),app])
  run('codesign',['--verify','--strict','--deep',app])
  renameSync(app,output)
  console.log(stamp,'· local macOS app',output)
}finally{
  // Only this invocation's private build directory. Never touch an installed app.
  rmSync(temp,{recursive:true,force:true})
}
