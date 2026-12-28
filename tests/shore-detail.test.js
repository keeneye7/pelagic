import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createServer} from 'vite'
import {Route} from '../src/route.js'

function boundary(ix,n){
  const edges=new Set()
  const add=(a,b)=>{
    assert.notEqual(a,b)
    assert.ok(a<n&&b<n)
    if(!edges.delete(b*65536+a)){
      assert.ok(!edges.has(a*65536+b))
      edges.add(a*65536+b)
    }
  }
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2]
    add(a,b);add(b,c);add(c,a)
  }
  return edges
}

test('Distant coast joins both tile edges and leaves the original survey and tide chart unchanged',async()=>{
  const loader=await createServer({server:{middlewareMode:true,ws:false,hmr:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true}})
  try{
    const {land}=await loader.ssrLoadModule('/src/tropic.js')
    const {Seabed}=await loader.ssrLoadModule('/src/seabed.js')
    const {shoreSurvey}=await loader.ssrLoadModule('/src/shoreDetail.js')
    const field=readFileSync(new URL('../public/art/tropic.bin',import.meta.url))
    const route=new Route('voyage'),bed=new Seabed()
    let coast=false,ocean=false,reduced=0
    for(const s of [0,72,720,1584,10872,11232,13680,17280,25200]){
      const {meshes:[mesh],sea,path,surface}=land(s,route,{},field)
      if(sea)ocean=true
      else coast=true
      const g=mesh.geometry,vertices=g.attributes.position.count
      const original=g.index.array.slice(),survey=bed.raster(g),query=surface(path[32],9)
      const outside=boundary(original,vertices)
      assert.ok(outside.size>100)
      for(const distance of [196,415,1500]){
        mesh.userData.lod({z:0},-distance,360)
        const ix=g.index.array.slice(0,g.drawRange.count)
        if(ix.length<original.length)reduced++
        assert.deepEqual(boundary(ix,vertices),outside)
        assert.deepEqual(shoreSurvey(g),original)
        assert.equal(surface(path[32],9),query)
      }
      assert.deepEqual(bed.raster(g),survey)
      mesh.userData.lod({z:0},-90,360)
      assert.equal(g.drawRange.count,original.length)
      assert.deepEqual(g.index.array,original)
    }
    assert.ok(coast&&ocean&&reduced>=12)
  }finally{await loader.close()}
})
