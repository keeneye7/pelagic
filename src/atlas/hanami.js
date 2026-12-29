// SPDX-License-Identifier: MIT
// Spring at Sumida Park. Both maps below are baked once from a deterministic
// seed and the street-tree inventory. No transparent plane over the road.
import * as T from 'three'
import {rng} from '../route.js'

const {min,max,abs,cos,sin,floor} = Math
const direction = .45, c = cos(direction), s = sin(direction)

// Rotate to the general course of the river. A two-metre texel is enough
// for canopy footprints, not for individual petals or the paving joints.
export function driftMap(kit,terraces) {
  // Keep an empty border for the far bank outside this 512 × 4480 m atlas.
  const w = 256, h = 2048, pixels = new Uint8Array(w*h*4)
  const random = rng(71295)
  function paint(x,y,rx,ry,lane,strength) {
    const u = (x+368)*.5, v = (y+1984)*h/4480
    const a = rx*.5, b = ry*h/4480
    for (let j=max(0,floor(v-b)); j<min(h,v+b); j++) {
      const dy = (j+.5-v)/b
      for (let i=max(1,floor(u-a)); i<min(w-1,u+a); i++) {
        const dx = (i+.5-u)/a, d = 1.-dx*dx-dy*dy
        if (d <= 0) continue
        const k = (j*w+i)*4+lane, f = min(1,strength*d*d*(3-2*d))
        pixels[k] += (255-pixels[k])*f
      }
    }
  }
  for (const [e,n,height,cherry] of kit.data.trees) {
    const x = c*e-s*n, y = s*e+c*n, r = min(11,height)*.74
    paint(x,y,r*1.4+1,r*1.2+1,1,.83)
    paint(x,y,r*.46+1.5,r*.46+1.5,2,.87)
    if (!cherry) continue
    // Prevailing crosswind carries blossom out onto the lower terrace.
    paint(x+3+7*random(),y+5*(random()-.42),12+.78*r,5+.79*r,0,.83)
    paint(x+.8,y,r+4,r+2,0,.97)
    for (let i=0; i<5; i++)
      paint(x+4+random()*14,y+15*(random()-.5),2+random()*6,2.6+4*random(),3,.45+.54*random())
  }
  // Damped joints below the landward retaining wall and the stair risers.
  for (const [a,b,seats] of terraces) {
    const edge = seats || a===2129 ? -5.142 : -4.87
    for (let m=a; m<b; m+=2) {
      const [e,n] = kit.at(m,edge)
      paint(c*e-s*n,s*e+c*n,3.09,3.76,1,.59)
    }
  }
  const map = new T.DataTexture(pixels,w,h)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

// Three independent density bands let the treads shed all but scattered
// petals, while exposed gutters catch overlapping rafts. Coverage is
// filtered by ordinary mipmaps to avoid distant subpixel glitter.
export function petalMap() {
  const n=768, random=rng(891472), a=new Uint8Array(n*n*4)
  for (let i=0;i<9810;i++) {
    const band = i<440?0:i<2910?1:2
    const x=random()*n,y=random()*n,theta=random()*6.2831853
    const u=cos(theta),v=sin(theta)
    const span=1.73+2.58*random(),flat=span*(.47+.39*random())
    const bright=166+87*random()
    for(let j=floor(y)-5;j<=y+5;j++)for(let k=floor(x)-5;k<=x+5;k++){
      const p=((k-x)*u+(j-y)*v)/span,q=((j-y)*u-(k-x)*v)/flat
      if(p*p+q*q>1||p>.59+1.95*abs(q))continue
      const o=((j+n)%n*n+(k+n)%n)*4+band
      a[o]=min(255,bright*(.99+.19*p-.17*q))
    }
  }
  // A fourth channel holds a periodic field of uneven moisture and grit.
  for (const [k,gain] of [[5,107],[13,83],[37,45],[119,20]]) {
    const seed=Float32Array.from({length:k*k},()=>random()*gain)
    for(let j=0;j<n;j++){
      const y=j*k/n,l=floor(y),v=y-l,b=l*k,d=(l+1)%k*k
      for(let i=0;i<n;i++){
        const x=i*k/n,r=floor(x),u=x-r,e=(r+1)%k
        a[(j*n+i)*4+3]+=(1-v)*((1-u)*seed[b+r]+u*seed[b+e])+v*((1-u)*seed[d+r]+u*seed[d+e])
      }
    }
  }
  const map=new T.DataTexture(a,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

const stain = /* glsl */ `
  vec2 flow = vec2(dot(springEN,vec2(${c},-${s})),dot(springEN,vec2(${s},${c})));
  vec4 trees = texture2D(springCover,(flow+vec2(368.,1984.))/vec2(512.,4480.));
  vec4 petal = texture2D(springBeds,flow*.2577);
  float pool = texture2D(springBeds,flow*vec2(.0833,.0568)).a;
  float speck = petal.a;
  float swirl = smoothstep(.335,.627,.38*pool+.62*speck);
  float patchy = smoothstep(.337,.591,pool);
  float curbDist = abs(fromCentre - 2.216);
  float edgePile = 1.-smoothstep(.05,.25+.81*swirl,curbDist);
  float wallPile = 1.-smoothstep(.046,.698,abs(fromCentre-4.86));
  float swept = smoothstep(1.008,1.984,fromCentre);
  float treeShade = trees.g*(.64+.36*swirl);
  float moss = trees.b*smoothstep(.27,.67,speck);
  float seep = trees.g*wallPile*(.46+.54*swirl);
  float moisture = smoothstep(.435,.666,.58*speck+.42*pool+.088*edgePile+.081*trees.b);
  moisture *= (.021+.469*trees.r+.218*edgePile+.212*seep);
  vec3 tile = diffuseColor.rgb;
  tile *= max(.17,1.-.436*moisture-.295*treeShade-.095*edgePile-.217*seep);
  tile = mix(tile,vec3(.092,.076,.038)*(.37+speck),moss*.79);
  float blower = (.034+.083*trees.a+.087*swept+.527*edgePile+.357*wallPile+.37*trees.b);
  float mass = trees.r*(blower*(.11+1.407*swirl)*(.29+.946*patchy)+.087*trees.a+.13*swirl);
  vec3 pile = smoothstep(vec3(.088,.267,.525),vec3(.204,.519,.92),vec3(mass));
  float coverageH = min(1.,dot(pile,petal.rgb));
  vec3 dye = mix(vec3(.989,.833,.841),vec3(.68,.28,.38),.19+.59*petal.b);
  dye *= (.82+.35*speck)*(1.-.23*moisture-.117*trees.g);
  diffuseColor.rgb = mix(tile,dye,coverageH);
`

// Inject at the common physical material stage after each existing paving
// finish. Contact shadows, wet reflections and the district sun still apply.
export function springPaving(kit,terraces) {
  const mats = new Map()
  for (const m of kit.root.children) {
    const a=m.geometry?.attributes
    if (a?.verge||a?.pavingAxis) mats.set(m.material,!!a.pavingAxis)
  }
  if(!mats.size)return
  const cover = driftMap(kit,terraces), petals = petalMap()
  for(const [mat,road] of mats){
    const prior=mat.onBeforeCompile,key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'/sumida'
    mat.onBeforeCompile=(s,renderer)=>{
      prior.call(mat,s,renderer)
      s.uniforms.springCover={value:cover}
      s.uniforms.springBeds={value:petals}
      const g='varying vec2 springEN;\n'
      s.vertexShader=g+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        springEN=vec2(position.x,-position.z);
      `)
      s.fragmentShader=g+'uniform sampler2D springCover,springBeds;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`
          #include <color_fragment>
          float fromCentre=${road?'abs(axisInfo.x)':'vStrip.x'};
          ${stain}
          ${road?'wet=max(wet,.82*moisture);':''}
        `)
      if(!road)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.39,min(1.,moisture+.34*coverageH));
      `)
    }
  }
  // Shared by the road slabs and the bank. Both leave with the district.
  const [first] = mats.keys()
  first.addEventListener('dispose',()=>{
    cover.dispose()
    petals.dispose()
  })
}
