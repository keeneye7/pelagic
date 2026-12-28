import * as T from 'three'
import {kits,shortDyes} from './fit.js'
import {clamp,mix,sin,cos,smooth,TAU} from './route.js'

// Width, front and back support in the bind mesh (mm). A superellipse
// rounds the sides, then bridges both legs under tension. The lightweight
// overskirt shares the body skeleton. The opaque liner stays on the legs.
const sections=[
  [136,137,117,68,159,137,72],[113,151,125,82,159,138,82],
  [89,163,130,96,161,135,99],[60,176,132,114,166,129,118],
  [34,182,129,130,169,123,133],[0,191,123,146,171,120,141],
  [-42,199,115,153,176,123,141],[-76,205,112,147,184,126,136],
  [-101,210,114,139,188,126,127],[-140,214,116,115,198,122,116],
  [-178,215,117,103,206,121,105],[-216,216,118,104,212,121,105]
]
function pattern(y,offset){
  const i=Math.max(1,sections.findIndex(row=>y>=row[0]))
  const a=sections[i-1],b=sections[i],t=clamp((y-a[0])/(b[0]-a[0]))
  const c=sections[Math.max(0,i-2)],d=sections[Math.min(i+1,sections.length-1)]
  return [offset,offset+1,offset+2].map(k=>{
    const x=(b[k]-c[k])*.5,z=(d[k]-a[k])*.5
    return a[k]+t*(x+t*(3*(b[k]-a[k])-2*x-z+t*(2*(a[k]-b[k])+x+z)))
  })
}
const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.781})
material.customProgramCacheKey=()=> 'skort-1'
material.onBeforeCompile=s=>{
  const header='varying vec2 skortUV;\n'
  s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    skortUV=uv;
  `)
  s.fragmentShader=header+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float w=skortUV.x*1200.;
    float rib=cos(w)*(1.-smoothstep(.83,3.14,fwidth(w)));
    float belt=1.-smoothstep(.023,.063,skortUV.y);
    float hem=1.-smoothstep(.001,.011,abs(skortUV.y-.969));
    float stitch=hem*smoothstep(.19,.54,sin(w*1.37))*(1.-smoothstep(1.,2.7,fwidth(w)));
    diffuseColor.rgb*=(1.+rib*.091)*(1.-.16*hem-.27*belt+.19*stitch);
  `).replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    float rim=pow(max(0.,1.-dot(normal,normalize(vViewPosition))),3.);
    reflectedLight.indirectSpecular+=rim*vec3(.039,.041,.053);
  `)
}

export function wrap(mesh,p){
  const n=96,h=37,female=p.model==='female'
  const pos=[],uv=[],rgb=[],tri=[],weights=[],joints=[],flutter=[]
  const colour=new T.Color(p.shorts==='matching'?kits[p.jersey][0]:shortDyes[p.shorts])
  function point(angle,y,f){
    const a=sin(angle),b=cos(angle)
    const [width,forward,back]=pattern(y,female?1:4)
    const drop=smooth(91,-115,y)
    const t=.94-.39*drop
    const signed=q=>Math.sign(q)*Math.pow(Math.abs(q),t)
    const gather=sin(y*.153+1.26*a+2.24*b+sin(4*angle+y*.035))+
      .36*sin(y*.296-1.65*a+.43*b)
    const cross=(.66+.31*cos(5*angle+y*.019))*(1.1-.57*f)*gather
    const x=signed(a)*(width+cross+2*f)
    const z=(back-forward)*.5-signed(b)*((forward+back)*.5+cross+4*f)
    return [x*.001,y*.001,z*.001]
  }
  for(let j=0;j<=h;j++){
    const f=j/h
    for(let i=0;i<n;i++){
      const a=TAU*i/n
      const side=sin(a),back=smooth(.12,-.66,cos(a))
      const rise=99+6*back+4*side*side
      const length=-211+6*side*side+3*back+2*sin(a*3)
      const y=mix(rise,length,f)
      const base=point(a,y,f)
      pos.push(...base);uv.push(a,f)
      const shade=.86+.16*f+.023*sin(19*a+.31*sin(y*.024))
      rgb.push(colour.r*shade,colour.g*shade,colour.b*shade)
      const flex=f*f*f*(.56+.4*cos(9*a+.6))
      flutter.push(side*flex*.007,flex*.005,flex*.013)
      const thigh=.995*smooth(12,-122,y)
      const right=smooth(-.102,.102,base[0])
      const spine=.42*smooth(26,132,y)
      joints.push(0,1,8,13)
      weights.push(1-thigh-spine,spine,thigh*right,thigh*(1.-right))
      if(j!==h){
        const k=i+n*j,next=(i+1)%n+n*j
        tri.push(k,next,k+n,k+n,next,next+n)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(tri)
  for(const [key,arr,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3],['skinWeight',weights,4]])
    geo.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geo.computeVertexNormals()
  geo.morphTargetsRelative=true
  geo.morphAttributes.position=[new T.Float32BufferAttribute(flutter,3)]
  const skirt=new T.SkinnedMesh(geo,material)
  skirt.name='Wrap'
  skirt.bindMode=T.DetachedBindMode
  skirt.bind(mesh.skeleton,new T.Matrix4())
  skirt.frustumCulled=false
  skirt.receiveShadow=skirt.castShadow=true
  mesh.add(skirt)
  // In a tuck the skirt fastens separately around each leg. The side
  // panels continue in raceSuit using the same bind coordinates.
  function move(time,standing){
    skirt.visible=standing
    skirt.morphTargetInfluences[0]=.125*(.66*sin(4.7*time)+.31*sin(8.2*time))
  }

  // Let the bridge over both thighs follow the body rather than
  // shrinking the gap between the legs when only one dial changes.
  move.resize=fit=>{
    const p=geo.attributes.position.array
    for(let i=0;i<p.length;i+=3){
      const x=pos[i],y=pos[i+1],z=pos[i+2]
      const hip=Math.exp(-(((y+.014)/.111)**2))*fit.hips/100
      const waist=smooth(.026,.154,y)*fit.waist/100
      const leg=smooth(-.037,-.188,y)*fit.thighs/100
      const support=t=>t>=0?t*1.12:t*.73
      p[i]=x*(1+.095*support(hip)+.087*support(waist)+.067*support(leg))
      p[i+2]=z*(1+.107*support(hip)+.082*support(waist)+.117*support(leg))
    }
    geo.attributes.position.needsUpdate=true
    geo.computeVertexNormals()
  }
  return move
}
