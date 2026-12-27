import * as T from 'three'
import {Foliage,paint} from './models.js'
import {cos,sin,TAU,PI,rng,min,max,smooth} from './route.js'

const white=paint(0xffffff)
// The last fifth of Pelagic's original fir atlas carries a spruce branch
// and an alpine tussock. Their silhouettes survive very close to the trail.
function card(g,x,z,a,w,h,u,v,span,tint,lean=0){
  const dx=cos(a)*w,dz=sin(a)*w
  const bottom=tint.clone().multiplyScalar(.383)
  const k=g.add(x-dx,-.124,z-dz,u,v,bottom)
  g.add(x+dx,-.124,z+dz,u+.193,v,bottom)
  g.add(x-dx+.04,h+lean,z-dz,u,v+span,tint)
  g.add(x+dx+.04,h-lean,z+dz,u+.193,v+span,tint)
  g.quad(k,k+1,k+2,k+3)
}
export function juniper(){
  const g=new Foliage(),random=rng(219)
  for(let i=0;i<4;i++){
    const a=i*2.39996,r=.284*Math.sqrt(i/4)
    const x=r*cos(a),z=r*sin(a)
    const w=.277+.146*random(),h=.912-r*1.12+.164*random()
    for(let j=0;j<3;j++){
      card(g,x,z,a+j*PI/3,w,h,.002,.003,.992,white,.053*random())
    }
  }
  return g.build(true)
}
export function pasture(seed){
  const g=new Foliage(),random=rng(seed)
  for(let i=0;i<3;i++){
    const a=i*PI/3
    card(g,.116*cos(a),.106*sin(a),a,.814,.638+.246*random(),.804,.006,.481,white,.093*random())
    card(g,.45*sin(a*2),.45*cos(a*2),a+1.4,.476,.466+.129*random(),.804,.006,.481,white)
  }
  if(seed!==0){
    // Petals, short stems and ochre centres are real geometry. UVs
    // outside the clump cell distinguish these from the leaf cards.
    const blossom=paint([0,0xe6dcd3,0xe3a93a,0x9280c3][seed])
    const centre=paint(0xa26c19),stem=paint(0x5d6b27)
    for(let i=0;i<6;i++){
      const angle=i*2.4,k=.39*Math.sqrt(random())
      const x=cos(angle)*k,z=sin(angle)*k,y=.543+random()*.42
      const a=g.add(x-.061,-.04,z-.032,0,0,stem)
      g.add(x-.039,-.04,z-.032,0,0,stem)
      g.add(x-.003,y,z,0,0,stem);g.add(x+.006,y,z,0,0,stem)
      g.quad(a,a+1,a+2,a+3)
      const r=.038+.03*random(),tilt=sin(angle)*.821
      const b=g.add(x,y,z,0,0,centre)
      for(let j=0;j<10;j++){
        const f=TAU*j/10
        const h=r*(j%2?.51:1)
        g.add(x+cos(f)*h,y+h*(.241+tilt*sin(f)),z+sin(f)*h,.0,.0,blossom)
        g.ix.push(b,b+1+j,b+1+(j+1)%10)
      }
    }
  }
  return g.build(true)
}

export function parkNeedles(map,season,light,grass=false){
  const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.972,
    side:T.DoubleSide,alphaTest:grass?.274:.345})
  mat.customProgramCacheKey=()=>grass?'park-pasture':'park-fir'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.snow=season
    shader.uniforms.groveTime=light.now
    shader.vertexShader='varying vec3 habitat;uniform float snow,groveTime;\n'+shader.vertexShader
      .replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec2 a=instanceMatrix[3].xz;
        float variation=fract(a.x*.42135+a.y*.7294);
        habitat=vec3(clamp(position.y,0.,1.),variation,uv.x);
        ${grass?'':`if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(a.x*.7321+a.y*.2183)*4.);`}
      `)
    if(grass)shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float wind=.037*sin(groveTime*2.1+a.y*.661)+.022*sin(groveTime*4.7+a.x*.614);
      transformed.x+=wind*habitat.x*habitat.x;
      transformed.y=transformed.y*(1.-snow*.93)-snow*.36;
    `)
    const turf=`
      float t=step(.79,habitat.z);
      vec3 straw=mix(vec3(.136,.18,.052),vec3(.441,.319,.123),habitat.y);
      straw*=.213+1.076*sampled.r;
      straw*=1.06-.331*snow;
      diffuseColor*=mix(vec4(1.),vec4(straw,sampled.a),t);
    `
    const spruce=`
      float age=habitat.y,h=habitat.x;
      float light=sampled.r;
      float bark=sampled.b;
      vec3 pine=mix(vec3(.031,.088,.058),vec3(.104,.162,.067),age);
      pine*=.11+1.47*light*light;
      vec3 trunk=vec3(.123,.073,.052)*(.462+.73*light);
      vec3 base=mix(pine,trunk,bark);
      // Powder sheds from lower sheltered branches. A neighbouring
      // younger crown retains more snow on its upward-facing tips.
      float frost=sampled.g*(.651+.531*age)*(.683+.437*h);
      float catchment=smoothstep(.116,.624,frost)*(1.-bark*.61);
      vec3 laden=vec3(.794,.873,.962)*(.264+.973*light)*(.717+.32*h);
      vec3 colour=mix(base,laden,snow*catchment);
      colour*=.529+.527*smoothstep(.0,.536,h);
      diffuseColor*=vec4(colour,sampled.a);
    `
    shader.fragmentShader='varying vec3 habitat;uniform float snow;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec4 sampled=texture2D(map,vMapUv);
        ${grass?turf:spruce}
      `)
      .replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=.914;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(.092+.072*habitat.x);
      `)
  }
  return mat
}

// Bake a diffuse footprint under each cluster directly into the ground
// mesh. Work only in the few nearby strips, never iterate the whole tile.
export function bankContact(rows,mesh){
  const {profile,fieldInfo}=mesh.geometry.attributes
  const cols=profile.count/rows.length,positions=profile.array,channels=fieldInfo.array
  const start=rows[0].s,mid=(cols-1)>>1
  return (r,x,radius,amount)=>{
    if(Math.abs(x)>31)return
    const i=(r.s-start)*2,reach=Math.ceil(2*radius),factor=1/(radius*radius)
    let lo=mid,hi=mid
    if(x<=0)lo=0
    if(x>=0)hi=cols-1
    while(lo<hi&&positions[4*lo]<x-radius)lo++
    while(hi>lo&&positions[4*hi]>x+radius)hi--
    for(let j=max(0,i-reach);j<=min(rows.length-1,i+reach);j++){
      const seam=smooth(0,4,min(j,rows.length-1-j))
      const d=(j-i)*.5,depth=d*d*factor
      if(depth>=1)continue
      for(let column=lo;column<=hi;column++){
        const k=4*(j*cols+column)
        const lateral=positions[column*4]-x
        const weight=max(0,1.-depth-lateral*lateral*factor)
        channels[k+1]=max(.111,channels[k+1]*(1.-amount*weight*weight*seam))
      }
    }
  }
}
