import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {hash,floor} from './route.js'

// Select equipment in coherent runs. Grade is sampled on the actual
// triangulated relief, so uphill rock faces don't inherit a valley guardrail.
export function shoulder(survey,r,sign){
  const s=floor(r.s/36)*36+18
  const elevation=d=>survey.grade(s+d,sign)
  const drop=-(elevation(0)*.44+(elevation(-12)+elevation(12))*.23+
        (elevation(-23)+elevation(23))*.05)
  if(drop<.43)return 0
  if(s<3220)return drop>2.22||s<480?1:0
  if(s<5270)return drop>5.33?2:drop>1.39?1:0
  return drop>.93?2:0
}

export function markerStone(maps,season){
  const mat=new T.MeshStandardMaterial({map:maps.cement,roughness:.91})
  const g=new RoundedBoxGeometry(1,1,1,2,.081)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const f=.961-.112*p.getY(i)
    p.setX(i,p.getX(i)*f)
    p.setZ(i,p.getZ(i)*f)
  }
  g.computeVertexNormals()
  mat.userData.shape=g
  mat.onBeforeCompile=shader=>{
    shader.uniforms.snow=season
    const vars='varying vec3 rockPoint;uniform float snow;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 p=instanceMatrix[3].xyz;
      rockPoint=position;
      rockPoint.xz+=fract(p.xz*.31);
      transformed.y+=.054*snow*smoothstep(.404,.495,position.y);
    `)
    shader.fragmentShader=vars+shader.fragmentShader.replace('#include <map_fragment>',`
      float damp=smoothstep(-.17,.43,rockPoint.y);
      vec3 fleck=texture2D(map,rockPoint.xy*.61+rockPoint.zy*.65).rgb;
      vec3 salt=texture2D(map,rockPoint.xz*.396+rockPoint.yy*.263).rgb;
      vec3 chalk=vec3(.436,.443,.431)*(.641+.312*damp);
      vec3 cement=vec3(.076,.069,.054)+fleck*.738+salt*.314;
      vec3 patina=mix(cement,chalk,smoothstep(.027,.395,damp)*.551);
      diffuseColor.rgb*=mix(patina,vec3(.735,.81,.971),snow*smoothstep(.31,.52,rockPoint.y+.24*salt.r));
    `)
  }
  return mat
}

export function granitePost(items,r,sign){
  const seed=hash(r.s*37+sign),h=.39+seed*.128
  const edge=(r.width+.284)*sign,w=.43+.09*hash(4*r.s-1)
  items.add('granite',r,edge,(h-.39)*.5,w,h+.39,w*.97,0xf0ebdf,(seed-.5)*.068)
}
