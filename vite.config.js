import {defineConfig} from 'vite'
import {readFile,writeFile} from 'node:fs/promises'
import {createReadStream,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {planes,packPlanes} from './tools/planes.mjs'

export default defineConfig({
  optimizeDeps:{exclude:['naga-wasm','@webgpu/glslang']},
  plugins:[{
    // Keep the single-file variant for portable and development use.
    // The package's normal Web module fetches glslang.wasm relative to
    // import.meta.url. Both files in the server build go in assets/.
    name:'pelagic-external-glslang',enforce:'pre',
    apply:(_,env)=>env.command==='build'&&env.mode!=='ipad',
    async resolveId(name){
      if(name!=='@webgpu/glslang/dist/web-devel-onefile/glslang.js')return
      const from=resolve('node_modules/@webgpu/glslang/dist')
      const bytes=await readFile(resolve(from,'web-devel/glslang.wasm'))
      const source=await readFile(resolve(from,'web-devel-onefile/glslang.js'),'utf8')
      if(!source.includes(bytes.toString('base64')))throw Error('Mismatched shader compiler builds')
      this.emitFile({type:'asset',fileName:'assets/glslang.wasm',source:bytes})
      return resolve(from,'web-devel/glslang.js')
    }
  },{
    // Web launches can show the course chooser before importing WebGL.
    // The portable single-file player and native iPad retain their entry.
    name:'pelagic-start-menu',apply:(_,env)=>env.mode!=='ipad',
    transformIndexHtml:{order:'pre',handler(html){
      return html.replace('<section id="boot"','<template id="game-start"><section id="boot"')
        .replace('</section>\n  </main>','</section></template>\n  </main>')
        .replace('src="/src/main.js"','data-game="/src/main.js" src="/src/startMenu.js"')
    }}
  },{
    // Only the self-contained lab is shared with the local preview. It is
    // never copied into the game, the mobile package or the Pages bundle.
    name:'pelagic-local-yuna',apply:'serve',
    configureServer(vite){
      const lab=new URL('../OpenStudio/index.html',import.meta.url)
      vite.middlewares.use((req,res,next)=>{
        if(req.url!=='/__pelagic-local/yuna.html')return next()
        if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)||
          !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host??'')||
          !['GET','HEAD'].includes(req.method)||!existsSync(lab)){
          res.writeHead(404).end()
          return
        }
        res.setHeader('Content-Type','text/html; charset=utf-8')
        res.setHeader('Cross-Origin-Resource-Policy','same-origin')
        res.setHeader('Cache-Control','no-store')
        if(req.method==='HEAD')return res.end()
        createReadStream(lab).on('error',next).pipe(res)
      })
    }
  },{
    name:'pelagic-rooms',apply:'serve',
    async configureServer(vite){
      if(!vite.httpServer)return
      const {attachRooms}=await import('./tools/roomHub.mjs')
      attachRooms(vite.httpServer,{delegate:true})
    }
  },{
    name:'pelagic-fields',apply:'build',
    async writeBundle({dir}){
      // Read only the originals. Vite has copied public/ to the output.
      if(!dir||resolve(dir)===resolve('public'))throw Error('Choose a separate build directory')
      for(const [name] of planes){
        const data=await readFile(resolve('public',name))
        await writeFile(resolve(dir,name),packPlanes(name,data))
      }
    }
  }],
  build:{
    rollupOptions:{
      output:{
        // Keep the graphics library cacheable across shader or course edits.
        manualChunks(id){
          if(id.endsWith('/three/build/three.core.js'))return 'three-core'
          if(id.includes('/node_modules/three/'))return 'three-webgl'
        }
      }
    }
  }
})
