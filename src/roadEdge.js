import * as T from 'three'
import {abs,cos,floor,hash,max,mod,sin,smooth} from './route.js'
import {V,paint} from './models.js'

// All positions use continuous route metres, including the last profile
// of a chunk. A camera teleport cannot reset reflectors or barrier runs.
export function exposedEdge(r,side){
  if(r.water>.012||r.trail>.09||r.softness<.996||r.y<7||r.town>.32)return 0
  const period=319+(side>0?0:86)
  const segment=r.s+(side>0?43:121)
  const cell=floor(segment/period),at=mod(segment,period)
  const extent=period*(.557+.332*hash(273+cell+side*7))
  const cut=side>0?smooth(6,29,r.y)*(.71+.29*r.drop):
    smooth(.24,.82,r.ridge)*smooth(82,181,r.y)
  const start=side>0?9:78
  const run=smooth(start,start+9,at)*(1-smooth(extent-9,extent,at))
  return run*smooth(.02,.36,cut)*(1-smooth(.052,.316,r.town))
}

export function galvanized(art){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.516,metalness:.152,side:T.DoubleSide})
  mat.onBeforeCompile=s=>{
    s.uniforms.saltSpray={value:art.rock}
    s.uniforms.lichen={value:art.groves}
    const vars='varying vec2 beamFace;varying float metalPart;\n'
    s.vertexShader=vars+'attribute float grade;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      beamFace=uv;metalPart=grade;
    `)
    s.fragmentShader=vars+'uniform sampler2D saltSpray,lichen;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=beamFace;
        vec3 plate=texture2D(saltSpray,p*vec2(.178,.57)).rgb;
        vec3 spots=texture2D(lichen,p.yx*vec2(.04,.083)).rgb;
        float layer=smoothstep(.068,.214,plate.r*.41+.71*plate.g);
        float oxide=smoothstep(.47,.691,.538*spots.g+.64*spots.b-.31*layer);
        float wear=clamp(.56+layer*.44+spots.r*.18,.52,1.18);
        vec3 steel=diffuseColor.rgb*wear;
        steel=mix(steel,vec3(.195,.067,.031),oxide*.47);
        diffuseColor.rgb=mix(steel,diffuseColor.rgb,metalPart);
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float edge=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
        reflectedLight.indirectSpecular+=vec3(.623,.759,.992)*(.012+.076*edge)*(1.-metalPart);
        reflectedLight.indirectDiffuse+=metalPart*diffuseColor.rgb*.27;
      `)
  }
  return mat
}

const profile=[
  [.029,.688],[.011,.67],[-.006,.646],[-.022,.606],
  [.038,.556],[.03,.531],[-.025,.486],[-.006,.434],[.032,.413],[.072,.409]
]
const metal=0x8c989d,dark=0x3d4549,bright=0xb8bec3,rust=0x51483d

export function roadside(chunk,path,material){
  const origin=path[0].s
  const points=[],uv=[],colours=[],ix=[],finish=[]
  const face=(a,b,c,d,colour,tone,plastic=0)=>{
    const i=finish.length,m=paint(colour).multiplyScalar(tone)
    for(const p of [a,b,c,d]){
      points.push(p.x,p.y,p.z)
      colours.push(m.r,m.g,m.b)
      uv.push(mod(origin,3072)-p.z,p.y)
      finish.push(plastic)
    }
    ix.push(i,i+1,i+2,i+2,i+1,i+3)
  }
  const box=(centre,across,up,forward,colour,tone=1,plastic=0)=>{
    const ends=[]
    for(const t of [-1,1])for(const s of [-1,1])for(const u of [-1,1]){
      ends.push(centre.clone().addScaledVector(across,s)
        .addScaledVector(up,u).addScaledVector(forward,t))
    }
    for(const [a,b,c,d,f] of [[0,1,2,3,.81],[4,6,5,7,.92],[0,2,4,6,.51],[1,5,3,7,1.09],[0,4,1,5,.72],[2,3,6,7,.77]]){
      face(ends[a],ends[b],ends[c],ends[d],colour,tone*f,plastic)
    }
  }
  for(let i=0;i<path.length-1;i++){
    const r=path[i],next=path[i+1]
    if(r.trail>.116||r.water>.043)continue
    const z=origin-r.s
    const nx=cos(r.yaw),nz=sin(r.yaw)
    const across=w=>V(nx*w,0,-nz*w),along=w=>V(nz*w,0,nx*w)
    // Small raised pavement markers increment the optic flow near the
    // rider. Space them more closely at the entrance to a sharp turn.
    if(r.s%8===0&&r.line<.913){
      const centre=V(r.x,r.y+.007,z)
      box(centre,across(.047),V(0,.012,0),along(.062),0xceb576,.95,1)
      box(centre.clone().add(along(.063)),across(.034),V(0,.01,0),along(.004),0xf2a81c,1.,1)
    }
    for(const side of [-1,1]){
      const k=exposedEdge(r,side),l=exposedEdge(next,side)
      if(max(k,l)<.01)continue
      const verge=(a,t,dx,height)=>{
        const off=side*(a.width+.188+.15*(1.-t)+dx)
        return V(a.x+off,a.y+side*a.bank*a.width+height*t-.112*(1.-t)-.046,origin-a.s)
      }
      const A=(dx,h)=>verge(r,k,dx,h),B=(dx,h)=>verge(next,l,dx,h)
      const tint=.81+.24*hash(floor(r.s/5)+91*side)
      for(let j=1;j<profile.length;j++){
        const a=profile[j-1],b=profile[j]
        face(A(...a),A(...b),B(...a),B(...b),j===1?bright:metal,
          tint*[1,1.18,1.03,.917,.53,.688,1.,.87,.77,.61][j])
      }
      if(r.s%3||k<.35)continue
      const base=A(.155,.323)
      box(base,across(.063),V(0,.632,0),along(.071),dark)
      box(A(.092,.543),across(.075),V(0,.091,0),along(.103),rust)
      box(A(.017,.535),across(.012),V(0,.021,0),along(.024),bright)
      if(r.s%12||k<.94)continue
      const support=A(.032,.764)
      box(support,across(.054),V(0,.087,0),along(.024),dark)
      box(support.clone().add(along(.025)),across(.038),V(0,.06,0),along(.003),
        side>0?0xeed9ad:0xf6ae49,.914,1)
      if(abs(r.curvature)<.028||r.curvature*side>0||r.s%24)continue
      const post=A(.38,1.183)
      box(post,across(.027),V(0,.91,0),along(.03),metal)
      const sign=A(.38,1.804)
      box(sign,across(.254),V(0,.359,0),along(.025),dark)
      const mark=(x,y)=>sign.clone().add(along(.038)).add(across(-side*x)).add(V(0,y,0))
      face(mark(-.24,-.347),mark(.24,-.347),mark(-.24,.347),mark(.24,.347),0xf4b027,.996,1)
      for(const s of [-1,1]){
        const at=(x,y)=>mark(x,y).add(along(.005))
        face(at(-.012,0),at(.19,0),at(-.196,s*.293),at(.006,s*.293),0x13191d,1.,1)
      }
    }
  }
  if(!ix.length)return
  const g=new T.BufferGeometry()
  g.setIndex(ix)
  for(const [name,data,size] of [['position',points,3],['color',colours,3],['uv',uv,2],['grade',finish,1]]){
    g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  }
  g.computeVertexNormals()
  const rail=new T.Mesh(g,material)
  rail.name='Coastal edge protection'
  rail.castShadow=rail.receiveShadow=true
  rail.userData.range=1040
  chunk.add(rail)
}
