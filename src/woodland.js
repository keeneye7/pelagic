// The cross cards beyond the real-time shadow map need to shade one
// another too. Project nearby crowns in the direction of the directional
// light, then encode a shadow height and canopy density per instance.
// Only used at load time, only on the St Bernard survey.
const {abs,min,max,floor}=Math
const key=(a,b)=>a*4096+b
const trees=({kind})=>kind==='near'||kind==='trees'
export function shadeCrowns(groups){
  const stands=Array.from(groups.values()).filter(trees)
  const bins=new Map()
  for(const {records} of stands)for(const row of records){
    const k=key(floor(row[0]/16),floor(row[2]/16))
    let members=bins.get(k)
    if(!members)bins.set(k,members=[])
    members.push(row)
  }
  for(const {records} of stands)for(const row of records){
    const x=row[0],y=row[1],z=row[2],h=row[4]
    const cx=floor(x/16),cz=floor(z/16)
    let shade=0,cover=0
    for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){
      const members=bins.get(key(i,j))
      if(!members)continue
      for(let n=0;n<members.length;n++){
        const next=members[n]
        if(row===next)continue
        const dx=next[0]-x,dz=next[2]-z
        const dd=dx*dx+dz*dz
        if(dd>416)continue
        const over=next[1]+next[4]-y
        if(over<=0)continue
        cover+=max(0,1-dd/124)*min(1,over/h)
        // The sun direction is (-1, .97, -.5). The neighbour at the
        // top of a slope can put even a nearby treetop into shade.
        const ahead=-(dx+.5*dz)*.894427
        if(ahead<.3)continue
        const side=abs(.5*dx-dz)*.894427
        const reach=.218*next[3]+1.74
        if(side>=reach)continue
        shade=max(shade,(over-ahead*.8676-.73*next[4]*(side/reach)**2)/h)
      }
    }
    row[10]=min(1.24,shade)
    row[11]=cover/(cover+2.21)
  }
}

export function standMaterial(material){
  const compile=material.onBeforeCompile
  material.customProgramCacheKey=()=>'pass-woodland'
  material.onBeforeCompile=shader=>{
    compile(shader)
    const vars='varying vec3 canopy;\n'
    shader.vertexShader=vars+shader.vertexShader.replace('#include <color_vertex>',`
      // The same tree colour is shared by all its branches. Taller trees
      // on the lit edge of a stand get warmer needles.
      vec2 p=instanceMatrix[3].xz;
      float warm=sin(p.x*.056+p.y*.031)*.23+cos(p.y*.036-p.x*.011)*.27+.5;
      float tint=fract(p.x*1.321+p.y*2.113)*.386+.744*warm;
      float larch=smoothstep(.647,.898,tint);
      canopy=vec3(position.y,instanceColor.gb);
      vec3 needles=mix(vec3(.87,.98,1.12),vec3(1.799,1.274,.709),tint);
      needles*=mix(vec3(1.),vec3(1.691,1.221,.814),larch*smoothstep(.04,.879,position.y));
      vColor.rgb=color*mix(needles,vec3(1.),snow)*instanceColor.r;
    `)
    shader.fragmentShader=vars+shader.fragmentShader.replace('reflectedLight.indirectDiffuse+=diffuseColor.rgb*.21;',`
      float up=smoothstep(.096,1.,canopy.x);
      float gap=smoothstep(canopy.y-.13,canopy.y+.253,canopy.x);
      float crowd=canopy.z;
      float sky=(1.-crowd*.52)+crowd*.41*up;
      float sun=gap*(.477+.714*up)*(1.-.29*crowd);
      reflectedLight.directDiffuse*=.11+1.124*sun;
      reflectedLight.indirectDiffuse*=sky*(.643+.656*up);
      reflectedLight.directSpecular*=mix(.065,.373,snow)*sun*treeShade;
      reflectedLight.indirectSpecular*=mix(.356,.721,snow)*sky;
      // Integrated light at the tips. A little chromatic variation goes
      // a long way at the tree line, where several texels share a pixel.
      float tops=smoothstep(.336,.91,sunlight+.16*up);
      vec3 subsurface=mix(vec3(1.38,1.22,.56),vec3(.94,1.,1.06),snow);
      float backlit=smoothstep(-.23,.82,dot(normalize(vViewPosition),mat3(viewMatrix)*normalize(vec3(1.,-.97,.5))));
      float transmission=.48+.417*backlit*(1.-snow);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*sky*(.103+sun*tops*subsurface*transmission);
    `)
  }
  return material
}
