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
uniform float neckBuild;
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

// The throat lives across the boundary of two meshes. Evaluate the
// sternomastoid tendons and clavicles in their common collar frame.
// Return normal displacement (metres) and soft local occlusion.
vec2 neckDetail(vec3 p){
  float x=abs(p.x),y=p.y;
  if(y<.424||y>.652||p.z>.014)return vec2(0.);
  float front=1.-smoothstep(-.041,.014,p.z);
  float range=front*smoothstep(.424,.459,y)*(1.-smoothstep(.598,.652,y));
  // The two insertions at the base diverge toward the collarbone and
  // meet on their way up to the mastoid. Use the resting collar frame
  // for both meshes so a head turn never opens a seam at the throat.
  float rise=clamp((y-.473)/.139,0.,1.);
  float line=x-.009-.043*rise-.0029*neckBuild-.004*sin(3.14159*rise);
  float span=.0064+.007*rise+.0023*neckBuild;
  float w=line/span;
  float throat=smoothstep(.466,.504,y)*(1.-smoothstep(.062,.081,x));
  float second=(x-.033-.164*(y-.489))/.0098;
  float fan=exp(-second*second)*throat*(1.-smoothstep(.497,.554,y));
  float cord=exp(-w*w)*throat+.524*fan;
  float hollow=exp(-.68*(w-1.31)*(w-1.31))*throat;
  float arch=.479+.018*smoothstep(.011,.107,x)-.0047*exp(-pow(abs((x-.069)/.029),2.));
  float frame=smoothstep(.001,.022,x)*(1.-smoothstep(.095,.157,x));
  float d=(y-arch)/.0091;
  float bone=exp(-d*d)*frame;
  float basin=exp(-.286*(d-2.)*(d-2.))*frame;
  float notch=exp(-pow(x/.012,2.)-pow(abs((y-.477)/.0081),2.));
  float wedge=x/(.011+.064*max(0.,y-.533));
  float fold=(y-.557+.23*x)/.0138;
  float middle=exp(-wedge*wedge-fold*fold);
  float hollowBelow=exp(-.81*wedge*wedge-.58*(fold+1.44)*(fold+1.44));
  float neck=throat*(1.-smoothstep(.018,.049,x));
  float d1=(y-.531-.007*sin(54.*p.x+1.02)+.0014*sin(137.*p.x+1.98))/.0014;
  float d2=(y-.519+.006*cos(57.*x+.935))/.0011;
  float rings=(exp(-d1*d1)+.58*exp(-d2*d2))*neck*(.5+.17*neckBuild);
  float jaw=(.208+.069*neckBuild)*neck*smoothstep(.494,.581,y);
  float relief=(.00093+.0029*neckBuild)*middle-(.00024+.00112*neckBuild)*hollowBelow;
  float depth=(.00212+.00147*neckBuild)*cord-.00108*hollow+.00174*bone-.00103*basin-.00154*notch;
  float shade=(.182+.063*neckBuild)*hollow-.066*cord+.117*basin-.047*bone+.171*notch+.041*rings+jaw*(.933-.024*neckBuild);
  return range*vec2((depth+relief-.000086*rings)*(1.07+.53*neckBuild),(shade+.081*hollowBelow*neckBuild)*(1.115+.604*neckBuild));
}
`
