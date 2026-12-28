// SPDX-License-Identifier: MIT
import * as T from 'three'

// The moving contact field fades at 225 m. Integrate root occlusion and the
// broad daylight shadow of the stand into a low-frequency single channel
// beyond it. The extra canopy layer has no per-frame CPU work.
export function distantShade(kit){
  const floor=kit.root.children.find(m=>m.material?.userData?.resolution)?.material
  if(!floor)return
  const [sx,sy,sz]=kit.data.sun
  // The 10.2 x 5.2 km stand fits with a border around every tree.
  const w=2048,h=1024,dx=5.5,cx=-395,cz=665
  const data=new Uint8Array(w*h)
  const sunLength=Math.hypot(sx,sz),u=sx/sunLength,v=sz/sunLength
  for(const m of kit.root.children){
    if(m.renderOrder!==2)continue
    const {seedling,habit}=m.geometry?.attributes||{}
    if(!seedling&&(!m.isInstancedMesh||!m.instanceColor))continue
    const a=m.instanceMatrix?.array
    const count=seedling?seedling.count:m.count
    for(let j=0;j<count;j++){
      const i=j*16
      const width=seedling?habit.getX(j):Math.hypot(a[i],a[i+2])
      const height=seedling?seedling.getW(j):a[i+5]
      const east=seedling?seedling.getX(j):a[i+12]
      const south=seedling?seedling.getZ(j):a[i+14]
      const r=width*.303/dx+.726
      const s=sunLength/sy*height*.448/dx
      const length=r+s
      const x=w*.5+(east-cx)/dx-u*s-.5,y=h*.5+(south-cz)/dx-v*s-.5
      const low=Math.max(0,Math.ceil(y-length)),high=Math.min(h-1,Math.floor(y+length))
      const first=Math.max(0,Math.ceil(x-length)),last=Math.min(w-1,Math.floor(x+length))
      for(let j=low;j<=high;j++)for(let k=first;k<=last;k++){
        const az=((k-x)*u+(j-y)*v)/length,ac=((k-x)*v-(j-y)*u)/r
        const q=1.-az*az-ac*ac
        if(q<=0)continue
        const n=j*w+k
        data[n]+=(255-data[n])*.878*q*q
      }
    }
  }
  const map=new T.DataTexture(data,w,h,T.RedFormat)
  map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
  floor.addEventListener('dispose',()=>map.dispose())
  const before=floor.onBeforeCompile,key=floor.customProgramCacheKey()
  floor.customProgramCacheKey=()=>key+'/canopy'
  floor.onBeforeCompile=function(shader,ren){
    before.call(this,shader,ren)
    shader.uniforms.forestCover={value:map}
    shader.uniforms.coverGrid={value:new T.Vector4(cx,cz,1/(w*dx),1/(h*dx))}
    shader.fragmentShader='uniform sampler2D forestCover;uniform vec4 coverGrid;\n'+shader.fragmentShader
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        vec2 coverUV=.5+(mapPoint.xz-coverGrid.xy)*coverGrid.zw;
        float coverAmount=texture2D(forestCover,coverUV).r*smoothstep(133.,217.,range);
        reflectedLight.directDiffuse*=1.-coverAmount*.803;
        reflectedLight.indirectDiffuse*=1.-coverAmount*vec3(.572,.525,.421);
      `)
  }
}
