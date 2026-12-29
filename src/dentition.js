import * as T from 'three'
import {smooth} from './route.js'

// Fit an upper arch in the open oral cavity. The jaw and lower lip
// move independently with the breath target. Units below are mm.
const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.84})
export function incisors(position,mask){
  let seam=0,reach=-Infinity
  for(let i=0;i<mask.length;i++){
    if(!(mask[i]&1)||Math.abs(position[i*3])>.005)continue
    const y=position[i*3+1]
    if(y>=seam)continue
    seam=y
    reach=position[i*3+2]
  }
  if(!Number.isFinite(reach))throw Error('Missing vermilion margin')
  const vertices=[],tri=[],colors=[]
  const cols=12
  for(const side of [-1,1]){
    let offset=.012
    for(const [w,tip,slope] of [[8.41,0,.07],[6.57,.73,.32],[6.21,.47,.65],[5.12,.96,.92]]){
      let ring=0
      for(const [elevation,span,depth,light] of [
        [0,.81,.063,.42],[.119,.91,.033,.68],[.347,.961,.008,.96],
        [1.13,.966,.001,1],[2.9,.994,.115,.71],[6.62,.94,.713,.22],
        [8.04,.886,.937,.094]
      ]){
        for(let i=0;i<=cols;i++){
          const u=2*i/cols-1
          const x=offset+w*(.5+.5*span*u)
          const y=elevation+tip+.19*u**4+side*.084+.075*u
          const z=depth+.718*u**4+.21*u*u+.9*slope*u+.0163*x*x+.00037*x**3
          vertices.push(side*x*.001,seam+(.001*y-.00208),reach+.0059+.001*z)
          const f=.219*light*(1-.47*smooth(.732,1,Math.abs(u)))*(1-.73*smooth(3,19,x))
          colors.push(f,f*.835,f*.744)
          if(!ring||!i)continue
          const d=vertices.length/3-1,c=d-1,b=d-cols-1,a=b-1
          if(side>0)tri.push(a,c,d,d,b,a)
          else tri.push(a,b,d,d,c,a)
        }
        ring++
      }
      offset+=w
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(tri)
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const arch=new T.Mesh(geo,enamel)
  arch.name='Upper arch'
  return {arch,margin:new T.Vector2(-reach,seam)}
}
