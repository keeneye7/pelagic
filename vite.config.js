import {defineConfig} from 'vite'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {planes,packPlanes} from './tools/planes.mjs'

export default defineConfig({
  plugins:[{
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
