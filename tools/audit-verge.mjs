// Scan the real generated foliage geometry without a WebGL context. The
// central lane is the strip used for the chase camera. Report overlap
// candidates for a visual pass, including alpha-tested card corners.
import {createServer} from 'vite'
import {Group,Matrix4,Vector3} from 'three'
import {gunzipSync} from 'node:zlib'
import {readPlants,readRocks} from '../src/herbarium.js'
import {readFileSync} from 'node:fs'
import {Route,LENGTH} from '../src/route.js'

const [mode='voyage',distance=String(LENGTH),offset='0']=process.argv.slice(2)
if(!['coast','voyage','trail'].includes(mode)||!(+distance>0&&+distance<=1e6)||!Number.isFinite(+offset))
  throw Error('Use voyage, coast or trail and a positive distance in metres followed by an optional start')
const loader=await createServer({server:{middlewareMode:true,ws:false,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true}})
try{
  const {Garden}=await loader.ssrLoadModule('/src/scenery.js')
  const {land}=await loader.ssrLoadModule('/src/tropic.js')
  const field=readFileSync(new URL('../public/art/tropic.bin',import.meta.url))
  const plants=readPlants(gunzipSync(readFileSync(new URL('../public/art/grove.bin',import.meta.url))))
  const basalt=readRocks(gunzipSync(readFileSync(new URL('../public/art/pali.bin',import.meta.url))))
  const garden=new Garden({}, {basalt:{...basalt,diffuse:null,normal:null},bark:null,rock:null,canopy:null,flora:{...plants,textures:[null,null]}}, {})
  const registry=new Map(Object.entries(garden.prototypes).map(([key,item])=>[item.g,key]))
  const route=new Route(mode),m=new Matrix4(),v=new Vector3()
  const hits={},total={},places=new Set()
  let count=0
  for(let start=72*Math.floor(+offset/72);start<+offset+(+distance);start+=72){
    const {path,sea,surface}=land(start,route,{},field)
    if(sea)continue
    const group=new Group()
    garden.populate(group,start,72,route,path,sea,surface)
    const pad=48
    const centers=Array.from({length:73+pad*2},(_,i)=>path[i-pad]||route.sample(start+i-pad,false))
    for(const mesh of group.children){
      const kind=registry.get(mesh.geometry)??(mesh.material===garden.leaf?'shrubs':null)
      if(!kind||['boat','balloon','aqua','post','flag'].includes(kind)||mesh.userData.near>0)continue
      const p=mesh.geometry.attributes.position
      for(let j=0;j<(mesh.isInstancedMesh?mesh.count:1);j++){
        if(mesh.isInstancedMesh)mesh.getMatrixAt(j,m)
        total[kind]=(total[kind]||0)+1
        for(let k=0;k<p.count;k++){
          v.fromBufferAttribute(p,k)
          if(mesh.isInstancedMesh)v.applyMatrix4(m)
          const t=pad-v.z,i=Math.floor(t),a=t-i
          const A=centers[i],B=centers[i+1]
          if(!A||!B)continue
          const lateral=Math.abs(v.x-A.x-(B.x-A.x)*a)
          if(lateral>Math.min(1.6,.7*A.width))continue
          const dy=v.y-A.y-(B.y-A.y)*a
          if(dy<.6||dy>3.9)continue
          const station=Math.round(start-v.z),id=kind+'-'+station
          if(places.has(id))continue
          places.add(id)
          const record=hits[kind]??={locations:0,examples:[]}
          record.locations++
          if(record.examples.length<12)record.examples.push([station,+lateral.toFixed(2),+dy.toFixed(2)])
        }
      }
    }
    count++
  }
  console.log(JSON.stringify({mode,span:Number(distance),start:Number(offset),dryTiles:count,total,hits}))
}finally{await loader.close()}
