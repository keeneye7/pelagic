import * as T from 'three'
import {Model,V} from './models.js'
import {surfaces} from './riderData.js'
import {sin,cos,TAU} from './route.js'

// A polished border and separate triangular facets pick up the moving
// light even in the small, unlit parts of the studio environment.
const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.23})
metal.customProgramCacheKey=()=> 'jewellery-1'
metal.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    vec3 r=reflect(-normalize(vViewPosition),normal);
    float windows=smoothstep(.675,.791,cos(11.*r.x-3.*r.y))*smoothstep(-.73,.41,r.y);
    reflectedLight.indirectSpecular+=vColor.rgb*(.093+windows*.921);
  `)
}
export function drops(parent,face,p){
  if(p.jewel==='plain')return
  const mask=surfaces['face.mask'],pos=face.geometry.attributes.position
  const gold=p.jewel==='golden',edge=gold?0xe9ac63:0xc4c5d8,hit=gold?0xffefb4:0xfffeff
  const m=new Model()
  m.ball([0,0,0],[.0031,.0032,.0031],hit)
  m.line([0,0,0],[0,-.009,0],.00082,.00064,edge)
  m.ball([0,-.0067,0],[.00165,.00155,.0014],hit)
  const loop=[]
  for(let i=0;i<25;i++){
    const a=i*TAU/24
    loop.push(V(.0064*sin(a)*(1.-.36*cos(a)),-.019+.0113*cos(a),0))
  }
  for(let j=1;j<loop.length;j++)
    m.line(loop[j-1].toArray(),loop[j].toArray(),.00085,.00085,j%4?edge:hit)
  const stone=new T.OctahedronGeometry(.0058,1).scale(.715,1.43,.522)
  m.put(stone,gold?0xffd898:0xb1c4dc,[0,-.0205,0])
  const gems=[],geo=m.build()
  for(const side of [-1,1]){
    let bottom=1
    for(let i=0;i<mask.length;i++)if((mask[i]&64)&&side*pos.getX(i)>.051)bottom=Math.min(bottom,pos.getY(i))
    const point=V()
    let count=0
    for(let i=0;i<mask.length;i++)if((mask[i]&64)&&side*pos.getX(i)>.051&&pos.getY(i)<bottom+.007){
      point.add(V().fromBufferAttribute(pos,i));count++
    }
    if(!count)continue
    const item=new T.Mesh(geo,metal)
    item.position.copy(point.divideScalar(count)).add(V(side*.004,.0003,-.0056))
    item.name='Drop'
    gems.push(item)
    parent.add(item)
  }
  return (t,lean,wind)=>{
    for(const gem of gems){
      const side=Math.sign(gem.position.x)
      gem.rotation.set(.014+.081*sin(5.3*t+side)+.28*wind,-.38*side+.16*cos(3.1*t),-.53*lean+.063*sin(4.29*t-.9*side))
    }
  }
}
