import {defineConfig} from 'vite'

export default defineConfig({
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
