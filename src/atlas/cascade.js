import * as T from 'three'
import {smooth,rng} from '../route.js'

const waterGLSL=`
#include <common>
#include <fog_pars_fragment>
uniform sampler2D gravel,waterN;
uniform vec3 ray;
uniform float now;
varying vec3 local;
varying vec3 wPos;
void main(){
  vec2 uv=vec2(local.x*.411,local.y-.95*now);
  vec2 a=texture2D(waterN,uv*vec2(1.51,.324)+.51).rg-.5;
  vec2 b=texture2D(waterN,uv.yx*vec2(.17,.41)+vec2(-now*.044,now*.039)).rg-.5;
  float peat=texture2D(gravel,wPos.xz*.079).g;
  float rumble=texture2D(gravel,uv*vec2(.791,.041)+a*.021).g;
  vec3 V=normalize(cameraPosition-wPos);
  #ifdef NORTH_FORK
    // Anchor shallow bars to the river bed. Carry glints and broken
    // ribbons of white water downstream through the bends.
    float speed=smoothstep(.004,.063,local.z);
    vec2 drift=vec2(6.*local.x,local.y);
    float bar=texture2D(gravel,wPos.xz*.0226).g;
    float chop=texture2D(gravel,drift*vec2(.104,.067)-vec2(0.,.098*now)).g;
    float ripple=texture2D(gravel,vec2(.143*drift.x-.061*drift.y,.218*drift.y-.304*now)).r;
    float shoal=smoothstep(.53,1.06,abs(local.x)+.903*(peat-.131)+1.09*(bar-.131));
    float turbulence=smoothstep(.134,.301,peat+.169*speed+.038*shoal);
    // Transform along/across flow derivatives into a horizontal frame.
    vec2 along=dFdx(wPos.xz)*dFdy(local.x)-dFdy(wPos.xz)*dFdx(local.x);
    vec2 river=along*inversesqrt(max(.0000000001,dot(along,along)));
    vec2 crossFlow=vec2(-river.y,river.x);
    vec2 tilt=river*(1.61*(chop-.121)+.73*(ripple-.178)+a.y)+crossFlow*(a.x+.66*b.x+.63*(rumble-.12));
    vec3 normal=normalize(vec3(0.,1.,0.)+vec3(tilt.x,0.,tilt.y)*(.477+.422*turbulence));
    vec3 fall=reflect(-V,normal);
    float fres=pow(clamp(1.-dot(normal,V),0.,1.),4.2);
    float opening=smoothstep(.044,.471,fall.y+.321*(bar-.132)-.151*shoal+.346*(ripple-.16));
    vec3 pool=vec3(.024,.098,.079)*(.594+.85*bar+1.73*chop);
    vec3 stones=vec3(.235,.169,.084)*(.386+2.41*peat);
    vec3 base=mix(pool,stones,shoal*.864);
    vec3 wall=mix(vec3(.043,.062,.029),vec3(.228,.102,.063),smoothstep(.061,.203,bar));
    vec3 reflected=mix(wall,vec3(.413,.598,.751),opening);
    float glitter=pow(clamp(dot(fall,ray),0.,1.),234.);
    vec3 color=mix(base,reflected,.127+.545*fres)+1.92*glitter;
    float aeration=chop+.826*rumble+.458*ripple+.069*speed+.124*turbulence;
    float thread=smoothstep(.081,.19,.63*bar+.52*rumble-.36*chop);
    float white=smoothstep(.467,.641,aeration)*(.316+.476*turbulence)*(1.-.543*shoal)*(.463+.537*thread);
    color=mix(color,vec3(.747,.814,.745),white);
    color*=mix(vec3(.286,.184,.149),vec3(1.),smoothstep(.032,.693,ray.y));
    gl_FragColor=vec4(color,2.);
  #else
  vec3 normal=normalize(vec3(.38*a.x+.38*b.x,1.,.81*a.y+.61*b.y));
  float fres=pow(clamp(1.-dot(normal,V),0.,1.),4.);
  vec3 fall=reflect(-V,normal);
  float stone=step(.78,abs(local.x));
  vec3 deep=vec3(.017,.097,.092)*(.513+.947*peat);
  vec3 base=mix(deep,vec3(.524,.413,.292)*(.23+.97*peat),stone*.38);
  vec3 reflected=mix(vec3(.043,.081,.041),vec3(.44,.681,.901),smoothstep(.061,.33,fall.y+rumble*.16));
  float sparkle=pow(clamp(dot(fall,ray),0.,1.),492.);
  vec3 color=mix(base,reflected,.166+.76*fres)+sparkle*2.68;
  float slope=smoothstep(.027,.31,local.z);
  float white=clamp((.31+1.82*rumble+1.714*a.x+.68*b.x)*slope+.2*stone,.0,1.);
  gl_FragColor=vec4(mix(color,vec3(.748,.847,.889),white),2.);
  #endif
  #include <fog_fragment>
}
`

function mist(kit,centres){
  const random=rng(902)
  const pts=[],seeds=[]
  for(const [x,y,z,len] of centres){
    for(let i=0;i<Math.min(600,Math.max(124,len*2.51));i++){
      pts.push(x,y,z)
      const a=Math.PI*2*random(),r=(.42+random())*Math.min(len*.109,26)
      seeds.push(Math.cos(a)*r,Math.sin(a)*r,random(),random())
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,4))
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{now:kit.U.now},
    vertexShader:`
      attribute vec4 seed;
      varying float alpha;
      uniform float now;
      void main(){
        float k=fract(seed.z+now*(.13+.09*seed.w));
        vec3 q=position+vec3(seed.x*k+3.7*k*k,(1.-k)*(.82+seed.w)*8.+sin(k*3.14)*9.,seed.y*k);
        vec4 v=modelViewMatrix*vec4(q,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((1.+seed.w+k)*3864./max(-v.z,1.),1.,48.);
        alpha=.187*sin(3.141593*k);
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.885,.913,.942,alpha*(1.-smoothstep(.02,.49,r)));
      }`})
  kit.root.add(new T.Points(geo,m))
}

// Rivers use their centreline arc length for the flow phase. The lateral
// coordinate travels with each meander, so water never swims across a bank.
export function streams(kit,art,heights){
  const s=new T.ShaderMaterial({side:T.DoubleSide,fog:true,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),now:kit.U.now,gravel:{value:art.dirt},waterN:{value:art.normal},ray:kit.U.sun},
    vertexShader:`
    #include <common>
    #include <fog_pars_vertex>
    attribute vec3 current;
    varying vec3 local;
    varying vec3 wPos;
    uniform float now;
    void main(){
      local=current;
      vec3 q=position;
      q.y+=.037*sin(now*3.42-current.y*1.387+current.x*2.121);
      wPos=q;
      vec4 mvPosition=modelViewMatrix*vec4(q,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
    fragmentShader:waterGLSL})
  if(kit.data.id==='zion')s.defines.NORTH_FORK=1
  const spray=[]
  for(const {points:p,falls} of kit.data.rivers){
    const pos=[],attr=[],tri=[]
    let distance=0,start=null
    for(let i=0;i<p.length;i++){
      const [x,n,h,w]=p[i],a=p[Math.max(0,i-1)],b=p[Math.min(i+1,p.length-1)]
      const dx=b[0]-a[0],dn=b[1]-a[1],len=Math.hypot(dx,dn)||1
      const slope=Math.max(0,a[2]-b[2])/len
      if(falls){
        if(slope>1.16&&start===null)start=h
        else if(slope<.32&&start!==null){
          if(start-h>26)spray.push([x,h+1.75,-n,start-h])
          start=null
        }
      }
      distance+=Math.hypot(x-a[0],n-a[1],h-a[2])
      const spread=falls?smooth(.38,1.2,slope):0
      const r=w*(1.+spread*.818)
      const columns=7
      for(let j=0;j<columns;j++){
        const t=j/(columns-1)*2.-1.
        const jump=spread*(1.46+.291*Math.sin(distance*.294))
        const east=x+(dx*jump+dn*t*r)/len
        const south=-n+(-dn*jump+dx*t*r)/len
        const y=falls&&h>=1240?Math.max(h,heights.sample(east,south)+.71*spread):h
        const k=pos.length/3
        pos.push(east,y-.383*smooth(.82,1.,Math.abs(t)),south)
        attr.push(t,distance,slope)
        if(j&&i){
          tri.push(k-columns-1,k-columns,k-1,k-1,k-columns,k)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('current',new T.Float32BufferAttribute(attr,3))
    geo.setIndex(tri)
    kit.root.add(new T.Mesh(geo,s))
  }
  if(spray.length)mist(kit,spray)
}
