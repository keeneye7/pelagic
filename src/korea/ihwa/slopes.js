// SPDX-License-Identifier: MIT
import * as T from 'three'
import {smooth,mix} from '../../route.js'
import {elevation} from '../places/terrain.js'
import {MeshData,V,point,tint,random,instances,TAU} from './geometry.js'
import {roadStart,roadEnd} from './road.js'
import {coat} from './materials.js'

// The government/OSM course centre stays fixed. Interpolate the existing
// terrain pack in the distance. Only the first metres from the pavement
// are modelled as a road cut (the terrain grid is coarser than this bend).
export function saddle(s){
  return smooth(1415,1432,s)*(1-smooth(1441,1458,s))+.8*smooth(1468,1486,s)*(1-smooth(1497,1515,s))
}
export function bankHeight(s,d){
  const a=Math.abs(d)
  const rough=Math.sin(s*.38+a*.7)*.172+Math.cos(s*.83-a*.93)*.119+
    Math.sin(s*.14-a*1.58)*.27+Math.sin(a*4.31-s*2.54)*.074
  if(d<0){
    const q=Math.max(0,a-3.21)
    return -.035-.36*q-.038*q*q+smooth(1,4,q)*(rough+1.36*Math.sin(s*.099))
  }
  const q=Math.max(0,a-3.81)
  const slope=.94+.31*Math.sin(s*.089)+.212*Math.cos(s*.161)
  return -.038+q*slope*(1.-1.37*saddle(s))+smooth(.25,1.96,q)*(.49+rough*1.64)
}

function farSlopes(root,{route,terrain},art){
  const hills=new MeshData()
  const origin=route.sample(1437),n=432
  const rand=random(212711)
  hills.strip(122,n+1,(_,t)=>{
    const radius=66+384*t+4750*Math.pow(t,2.63)
    for(let k=0;k<=n;k++){
      const theta=k/n*TAU,x=origin.x+Math.sin(theta)*radius,z=origin.z-Math.cos(theta)*radius
      const relief=elevation(terrain,x,z)
      const variation=4.2*Math.sin(x*.072+Math.sin(z*.079))+Math.cos(z*.067-x*.091)*2.03
        +3.1*Math.cos(x*.019-z*.035)+(rand()-.5)*5.3
      const y=mix(origin.y-49,relief+variation+7,smooth(136,384,radius))
      const c=tint(0x465642,.75+rand()*.62+.16*Math.sin(x*.052+z*.037))
      hills.add(V(x,y,z),x*.009,z*.009,c)
    }
  })
  const mat=coat(new T.MeshLambertMaterial({vertexColors:true,map:art.groves}),
    'i-ridges',{},'',`
    vec3 forest=texture2D(map,vMapUv*.34).rgb;
    vec3 crowns=texture2D(map,vMapUv*1.29).rgb;
    vec3 tips=texture2D(map,vMapUv*2.38).rgb;
    float wash=dot(forest,vec3(.29,.47,.24));
    diffuseColor.rgb=vec3(.86,.981,1.17)*(.492+wash*.41+crowns.b*.48+tips.r*.52);
    diffuseColor.rgb+=vec3(.176,.098,.022)*smoothstep(.62,.91,forest.r);
    `)
  hills.mesh(root,mat,'Ihwaryeong • stage 14 elevation',false,false)
}

function verge(root,route,tex,art){
  const soil=new MeshData()
  for(const [a,b] of [[-16,-3.21],[3.88,19]]){
    soil.strip(550,24,(_,f)=>{
      const s=mix(roadStart,roadEnd,f),r=route.sample(s)
      for(let j=0;j<24;j++){
        const d=mix(a,b,j/23),h=bankHeight(s,d)
        const c=tint(0xd4d0b4,.47+.21*smooth(-1,2,h)+.13*Math.sin(s*.42-.6*d))
        soil.add(point(r,d,h),s-roadStart,d+h*.46,c)
      }
    })
  }
  const mat=makeBank(tex,art)
  soil.mesh(root,mat,'Cut face and slope',true)
}

// Exposed seams of folded rock embedded under the net. Each outcrop gets
// one of three faceted, warped profiles with different mineral staining.
function outcrops(root,route,tex,art){
  const rand=random(711793)
  const mat=coat(new T.MeshStandardMaterial({map:art.rock,roughness:.923,flatShading:false,
    vertexColors:true}), 'i-schist',{oxide:{value:tex.lichen}},'uniform sampler2D oxide;',`
    vec3 rock=texture2D(map,vMapUv).rgb;
    vec3 green=texture2D(oxide,vMapUv*1.31).rgb;
    diffuseColor.rgb=mix(rock*vec3(.685,.78,.844),green*.84,smoothstep(.046,.132,green.g)*.72);
    `)
  for(let k=0;k<3;k++){
    const geo=new T.IcosahedronGeometry(1,2),p=geo.attributes.position,c=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const a=1+Math.sin(x*7+y*3+k)*.12+Math.cos(z*11+x*4+k)*.1
      p.setXYZ(i,a*x+.31*y,a*y+.084*z,a*z+.19*y)
      c.push(...tint(0xf2ebdf,.43+.64*smooth(-.86,.57,y)).toArray())
    }
    geo.computeVertexNormals()
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
    const items=[]
    for(let i=0;i<166;i++){
      const s=1322+247*rand(),d=4.52+rand()*7.2
      let size=.18+rand()**2*1.64
      size=Math.min(size,(d-4.095)*.48,1.024)*(1-.83*saddle(s))
      const pos=point(route.sample(s),d,bankHeight(s,d)-size*.29)
      const scale=V(size*.79,size*(.64+rand()*.68),size*1.16)
      items.push([pos,scale,rand()*.4,rand()*TAU,.25+rand()*.53,tint(0xf3f3e2,.61+rand()*.51)])
    }
    instances(root,geo,mat,'Schist and lichen '+k,items)
  }
}

export function slopes(root,bundle,tex,art){
  farSlopes(root,bundle,art)
  verge(root,bundle.route,tex,art)
  outcrops(root,bundle.route,tex,art)
}

export function makeBank(tex,art){
  const mat=new T.MeshLambertMaterial({map:tex.litter,vertexColors:true,side:T.DoubleSide})
  coat(mat,'i-bank',{stoneFace:{value:art.rock},green:{value:tex.lichen}},`
  uniform sampler2D stoneFace,green;`,`
  vec3 litter=texture2D(map,vMapUv*.41).rgb;
  vec3 face=texture2D(stoneFace,vMapUv*.255).rgb;
  vec3 moss=texture2D(green,vMapUv*.34).rgb;
  vec3 stoneMix=texture2D(map,vMapUv*.056).rgb;
  vec3 ground=mix(face*vec3(.65,.78,.85),litter,smoothstep(.03,.13,stoneMix.g));
  diffuseColor.rgb=mix(ground,moss,smoothstep(.032,.135,stoneMix.r-stoneMix.b)*.81);
  `)
  return mat
}
