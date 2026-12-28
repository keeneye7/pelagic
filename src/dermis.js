import * as T from 'three'
import {rng} from './route.js'

// One small, deterministic, tileable atlas shared by the head and body.
// The components describe microstructure, flushing, mottling and freckles.
// Mip filtering removes each scale in turn instead of boiling in motion.
let tile
export function skinTile(){
  if(tile)return tile
  const N=512
  const rand=rng(635638)
  const cells=Float32Array.from({length:N*N},()=>rand())
  const texels=new Uint8ClampedArray(4*N*N)
  function noise(x,y,n){
    const u=x*n/N,v=y*n/N,i=Math.floor(u),j=Math.floor(v)
    const a=u-i,b=v-j,r0=i*n,r1=((i+1)%n)*n
    const j1=(j+1)%n
    return (1-a)*((1-b)*cells[r0+j]+b*cells[r0+j1])+a*((1-b)*cells[r1+j]+b*cells[r1+j1])
  }
  for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k+=4){
    texels[k]=cells[k/4]*255
    texels[k+1]=(noise(x,y,11)*.38+noise(x,y,31)*.34+noise(x,y,83)*.28)*255
    texels[k+2]=(noise(x,y,61)*.53+noise(x,y,173)*.47)*255
  }
  for(let n=0;n<688;n++){
    const x=rand()*N,y=rand()*N,r=.71+rand()**4*1.92,v=71+rand()*184
    for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
      const i=Math.round(x)+a,j=Math.round(y)+b
      const t=((i-x)**2+(j-y)**2)/(r*r)
      const k=((j&511)*N+(i&511))*4+3
      if(t<1)texels[k]=Math.max(texels[k],v*(1-t)**1.37)
    }
  }
  tile=new T.DataTexture(new Uint8Array(texels.buffer),N,N)
  tile.wrapS=tile.wrapT=T.RepeatWrapping
  tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter
  tile.generateMipmaps=true;tile.needsUpdate=true
  return tile
}
export const dermis=`
uniform sampler2D poreTile;
vec4 textureAtRest(vec3 p){
  vec2 uv=vec2(p.x+.42*p.z,p.y+.29*p.z);
  vec4 a=texture2D(poreTile,uv*3.57);
  vec4 b=texture2D(poreTile,vec2(p.z-.38*p.x,p.y*.87-p.x*.6)*2.61);
  return vec4(.67*a.r+.33*b.r,.72*a.g+.28*b.g,.61*a.b+.39*b.b,a.a);
}
vec3 tissue(vec3 dye,vec4 grain,float pigment){
  vec3 q=grain.rgb-.5;
  vec3 warm=vec3(.052,-.078,-.092)*q.g;
  vec3 shadow=vec3(.084,.122,.141)*q.b;
  return dye*(1.+warm+shadow+q.r*.16-vec3(.29,.48,.54)*grain.a*pigment);
}
`
