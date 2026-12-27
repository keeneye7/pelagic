import * as T from 'three'
import {skyGLSL} from './atmosphere.js'
import {smooth, mix, cos,sin,clamp} from './route.js'

const ripples=`
uniform float now;
uniform float zTravel;
vec3 swell(vec2 p){
  vec3 o=vec3(0.);
  for(int i=0;i<5;i++){
    float f=float(i);
    float a=f*1.73-.6;
    vec2 d=vec2(cos(a),sin(a));
    float k=.29*pow(1.79,f), w=sqrt(9.8*k);
    float phase=k*dot(p,d)+w*now;
    float amp=.175*pow(.57,f);
    o+=amp*vec3(cos(phase)*d.x*.56,sin(phase),cos(phase)*d.y*.56);
  }
  return o;
}
`
const seaFrag=skyGLSL+`
varying vec3 at;
varying vec3 mapped;
uniform vec3 horizon;
uniform float tube;
varying vec3 detail;
varying vec3 oceanNormal;
uniform sampler2D waterMap;
vec4 seaNoise(vec2 p){return texture2D(waterMap,p);}
vec2 chop(vec2 p){
  return seaNoise(p*.0155+now*vec2(.009,.018)).xy+
         seaNoise(p.yx*.042-now*vec2(.015,.021)).xy*.54+
         seaNoise(p*.127+now*vec2(.03,-.052)).xy*.23-vec2(.885);
}
void main(){
  float dist=length(cameraPosition-at);
  vec2 st=mapped.xz;
  vec3 V=normalize(cameraPosition-at);
  vec2 q=chop(st);
  vec3 N=normalize(oceanNormal);
  float spray=0., edge=0.;
  float foam=0.;
#ifdef BREAKER
  float fade=detail.z;
  vec2 rock=vec2(detail.x*.5,detail.y+now*3.8);
  st=rock+q*.84;
  float veins=seaNoise(st*vec2(.18,.029)+vec2(-now*.146,0.)).z;
  float foamNoise=fbm(st*vec2(.65,.12));
  float lip=detail.x;
  float crest=smoothstep(.70,1.,lip+.047*foamNoise);
  float white=smoothstep(.30,.87,crest+veins*.76+foamNoise*.26-.22);
  float streak=smoothstep(.63,.84,noise(st*vec2(6.9,.52)+now*1.4));
  foam=clamp(white*(.38+.7*crest)+.27*streak*(.3+crest),0.,1.);
  spray=crest*white;
  N=normalize(N+vec3(q.x,q.y,veins-.5)*.16+vec3(0.,0.,.12*streak));
  edge=1.-smoothstep(.87,.99,lip);
  if(lip>.934+.091*foamNoise||fade<.035)discard;
#else
  N=normalize(N+vec3(q.x,0.,q.y)*mix(.57,.17,smoothstep(28.,500.,dist)));
  float rumple=seaNoise(st*.032+vec2(.02,.015)*now).z;
  foam=.39*smoothstep(.66,.89,rumple)*smoothstep(.068,.2,at.y+.041*q.x);
#endif
  float grazing=pow(1.-max(.0,dot(V,N)),4.3);
  vec3 refl=reflect(-V,N); refl.y=abs(refl.y);
  vec3 R=skyBase(refl);
  float toward=max(dot(-V,sun),0.);
  float cap=pow(max(dot(refl,sun),0.),270.);
  float glimmer=pow(max(dot(refl,sun),0.),1340.);
  vec3 deep=mix(vec3(.003,.116,.196),vec3(.004,.078,.158),evening);
  vec3 shallow=vec3(.023,.586,.51);
  float aqua=smoothstep(.33,.76,noise(st*.0077)+.15*noise(st*.036));
  float relief=.7+.34*dot(N,sun);
  vec3 base=mix(deep,shallow,aqua*(1.-smoothstep(40.,690.,dist)))*relief;
  base*=1.-evening*.33;
  vec3 sea=mix(base,R*.81,.064+.76*grazing);
#ifdef BREAKER
  float transmitted=smoothstep(.05,.85,detail.x);
  sea=mix(sea,mix(vec3(.0,.187,.248),vec3(.017,.72,.7),transmitted+q.y*.15),.61);
  sea+=vec3(.24,.48,.52)*transmitted*(.25+.57*toward)*(.38+.69*noise(st*vec2(2.,.6)));
#endif
  sea+=lightTint*(2.1*cap+6.4*glimmer);
  sea=mix(sea,vec3(.91,1.12,1.26)+lightTint*max(.0,dot(N,sun))*.51,foam);
  sea=mix(sea,horizon,1.-exp(-dist*.00111));
  gl_FragColor=vec4(sea,1.);
}`

// Tileable slope spectrum, shared by ripples, wave streaks and white water.
function waterTexture(){
  const n=512, buf=new Uint8Array(n*n*4)
  const f=new Float32Array(n*n)
  for(let k=0;k<24;k++){
    const t=2.39996*k,a=Math.round(sin(t)*Math.pow(1.158,k)*4),
      b=Math.round(cos(t)*Math.pow(1.158,k)*4),p=6.283185/n
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)
      f[y*n+x]+=sin((x*a+y*b)*p+sin(k*7.1)*4)*Math.pow(.92,k)
  }
  for(let i=0;i<n*n;i++){
    buf[4*i]=255*clamp(.5+(f[i]-f[(i&~511)+((i+1)&511)])*.29)
    buf[4*i+1]=255*clamp(.5+(f[i]-f[(i+n)%(n*n)])*.29)
    buf[4*i+2]=255*clamp(.5+f[i]*.124);buf[4*i+3]=255
  }
  const m=new T.DataTexture(buf,n,n,T.RGBAFormat)
  m.wrapS=m.wrapT=T.RepeatWrapping;m.generateMipmaps=true
  m.minFilter=T.LinearMipMapLinearFilter;m.magFilter=T.LinearFilter;m.needsUpdate=true
  return m
}
export class Ocean {
  constructor(scene,light) {
    const U={...light,waterMap:{value:waterTexture()},horizon:{value:scene.fog.color},tube:{value:0}}
    const mat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
      vertexShader:ripples+`varying vec3 at,mapped,detail,oceanNormal;
        void main(){
          vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
          vec2 uvw=pos.xz+vec2(0.,zTravel);
          vec3 m=swell(uvw);
          mapped=vec3(uvw.x,0.,uvw.y);
          float stepSize=.18;
          vec3 tx=vec3(stepSize,0,0)+swell(uvw+vec2(stepSize,0.))-m;
          vec3 tz=vec3(0,0,stepSize)+swell(uvw+vec2(0.,stepSize))-m;
          oceanNormal=normalize(cross(tz,tx));detail=vec3(0.);
          at=pos+m;
          gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
        }`,fragmentShader:seaFrag})
    const geo=new T.PlaneGeometry(2,2,232,268)
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getY(i), u=Math.abs(z)
      p.setXYZ(i,x*(24+2260*x*x*x*x),-.23,-z*(30+(z>0?2550:420)*u*u*u*u))
    }
    this.water=new T.Mesh(geo,mat);this.water.frustumCulled=false
    scene.add(this.water)
    this.surfMaterial=new T.ShaderMaterial({uniforms:U,defines:{BREAKER:1},side:T.DoubleSide,
      vertexShader:ripples+`attribute vec3 strand; varying vec3 at,mapped,detail,oceanNormal;
      void main(){
        vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
        mapped=pos+vec3(0.,0.,zTravel);
        detail=strand;
        float t=mapped.z;
        float a=sin(t*1.72+now*3.2+pos.y*1.27)*.13+sin(t*4.11-pos.x*3.1+now*3.6)*.064;
        float lift=sin(t*.29+now*1.8)*.31+sin(t*.62+now*2.38)*.18+a;
        float amp=pow(strand.x,2.);
        pos.y+=lift*(.26+amp);
        pos.x+=amp*lift*1.5;
        oceanNormal=normal;
        at=pos;
        gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
      }`,fragmentShader:seaFrag})
  }
  update(cam){this.water.position.set(Math.round(cam.position.x/6)*6,0,Math.round(cam.position.z/6)*6)}
  breaker(start,length,route){
    if(![0,.5,1].some(v=>route.sample(start+v*length,false).surf>0))return
    const cols=42,rows=80,points=[],attrs=[],ix=[]
    for(let i=0;i<=rows;i++){
      const d=length*i/rows,s=start+d,r=route.sample(s,false)
      const curl=r.surf*(.59+.41*smooth(-.41,.55,sin(s*.049)+.33*cos(s*.094)))
      for(let j=0;j<=cols;j++){
        const t=j/cols,a=t*3.76
        const radius=4.8+sin(s*.11)*.42+sin(s*.035)*.56
        const x=r.x-2.2+sin(a)*radius*1.41+(.95-curl)*t*12+3.85*smooth(0,.4,t)
        const y=(1-cos(a))*radius*curl-.54
        points.push(x,y,-d)
        attrs.push(t,-s,r.surf)
        const v=i*(cols+1)+j
        if(i<rows&&j<cols)ix.push(v,v+1,v+cols+1,v+1,v+cols+2,v+cols+1)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setAttribute('strand',new T.Float32BufferAttribute(attrs,3))
    geo.setIndex(ix);geo.computeVertexNormals()
    return new T.Mesh(geo,this.surfMaterial)
  }
}
