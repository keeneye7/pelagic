import * as T from 'three'
import {rng} from './route.js'
import {pressureFans,railContact} from './polarSeaRails.js'

// Each particle is tied to a previous contact on a specific rail of a board.
// Position its footprint in the evolving breaker before adding ballistic
// displacement. The wash thus follows the surface as it rolls and curls.
const vertex=railContact+`
  uniform vec4 entry,splash;
  attribute vec4 randoms;
  varying vec4 state;
  varying vec3 streak;
  // A short sheet peels off both rails as the board decelerates into
  // the face. Droplets inherit a fraction of its forward momentum and
  // follow their own ballistic arcs from the fixed impact point.
  void impact(){
    vec4 r=randoms;
    float side=position.y,mist=position.z;
    float bow=step(.837,r.w)*(1.-mist);
    float delay=.144*r.z*(1.-.61*bow);
    float t=entry.w-delay;
    float flight=.384+.312*r.y+.213*mist;
    float phase=t/flight;
    if(t<=0.||phase>=1.){
      gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;state=vec4(0.);streak=vec3(0.);return;
    }
    float scatter=6.283*r.w;
    float across=side*(.26+.114*r.x);
    vec3 source=entry.xyz+vec3(across,across*tan(splash.z)+.082,(r.x-.5)*1.43-delay*splash.x*.74);
    // A few droplets leave the plunging nose with forward momentum.
    source.z-=bow*(.91+.24*r.z);
    float load=splash.w*(.67+.38*smoothstep(3.,18.,splash.x));
    vec3 v=vec3(side*(1.29+4.17*r.x)*load,
                (2.34+3.63*r.y-.21*mist+1.84*bow)*load,
                -splash.x*(.302+.371*r.y+bow*(.31+.14*r.y))+1.938*sin(scatter));
    v.xy=mat2(cos(splash.z),sin(splash.z),-sin(splash.z),cos(splash.z))*v.xy;
    vec4 p=viewMatrix*vec4(source+t*v-vec3(0.,4.905*t*t,0.),1.);
    float d=max(.16,-p.z);
    vec3 velocity=mat3(viewMatrix)*(v-vec3(0.,9.81*t,0.));
    vec2 direction=velocity.xy+velocity.z*p.xy/d;
    streak=vec3(normalize(direction+vec2(.0001)),1.+min(2.73,.28*length(direction)));
    float radius=mix((.0034+.0112*r.z)*(1.-.47*bow),.039+.082*r.x+.063*phase,mist);
    gl_PointSize=clamp(pixels*radius*mix(streak.z,1.,mist)/d,1.,128.);
    gl_Position=projectionMatrix*p;
    float alpha=smoothstep(0.,.065,phase)*(1.-smoothstep(.18,.99,phase))*smoothstep(.32,1.18,d);
    state=vec4(alpha*(.93+.134*mist),mist,r.w,phase);
  }
  void main(){
    if(position.x>1.5){impact();return;}
    float other=position.x,side=position.y,mist=position.z;
    float speed=mix(boardSpeed.x,boardSpeed.y,other);
    vec4 r=randoms;
    float intensity=smoothstep(.43,12.,speed);
    float life=.151+.289*r.y+.023*mist;
    // Round the number of flights per clock interval, preserving the
    // spread of lifetimes without losing sub-frame precision after hours.
    float rate=round(1000./life)*.001;
    float u=fract(waterClock.y*rate+fract(186.3*r.z+97.23*r.w));
    float t=u*life;
    float aft=smoothstep(.052,.77,r.z);
    float offset=mix(-1.05,1.046,aft);
    float turn=mix(lean.x,lean.y,other);
    float swept=t*speed*(.639+.311*r.z)+offset;
    vec3 center=mix(board,pacer,other);
    float z=center.z+swept;
    vec2 contact=loadAt(center,z,other);
    float lane=contact.x,weight=contact.y;
    float row=clamp((firstZ-z)/.17,1.,383.);
    int index=int(row)+BREAK_START;
    Cross a=readRow(index);
    Cross b=readRow(index+1);
    float f=fract(row);
    float x=mix(a.x,b.x,f);
    // The outside rail sheds a wider fan when the rider loads a turn.
    float load=mix(pressure.x,pressure.y,other);
    float spread=clamp(.987-.79*turn*side,.477,1.41);
    float force=spread*(.306+.747*intensity)*(.506+.494*load);
    float trim=offset*mix(crab.x,crab.y,other)*(1.-smoothstep(.0,.69,swept));
    float width=mix(railWidth.x,railWidth.y,other);
    float across=side*(width*boardWidth(offset)+.041*(r.y-.5));
    float path=lane+trim+across;
    float outward=side*(1.16+2.47*r.x+1.29*r.w)*force;
    float y=mix(waterY(a,path),waterY(b,path),f);
    // Short droplets fan off the nose. A finer and higher spray follows
    // the tail. The slot directly behind the rider is kept free.
    float jet=smoothstep(.63,.962,r.x)*smoothstep(.46,.98,r.y);
    float vy=(1.07+2.61*r.w-.396*mist+1.426*jet)*(.612+.422*aft)*force;
    float pathY=mix(waterY(a,path+t*outward),waterY(b,path+t*outward),f);
    vec3 p=vec3(x+path+t*outward,mix(y,pathY,.76)+.019+t*(vy-4.905*t),z);
    float mass=smoothstep(-.022,.082,p.y-pathY+.04)*smoothstep(.0,.026,u);
    float alpha=(1.-smoothstep(.28,1.,u))*intensity*mass*weight*smoothstep(.53,.75,mix(a.surf,b.surf,f));
    vec4 view=viewMatrix*vec4(p,1.);
    float d=max(.16,-view.z);
    vec3 velocity=mat3(viewMatrix)*vec3(outward,vy-9.81*t,speed*(.54+.311*r.z));
    vec2 direction=velocity.xy+velocity.z*view.xy/d;
    float extent=length(direction);
    streak=vec3(normalize(direction+vec2(.0001)),1.+min(3.54,.262*extent));
    float radius=mix(.00277+.00663*r.y*r.y,.027+.092*r.y+.071*u,mist);
    float pointSize=pixels*radius*mix(streak.z,1.,mist)/d;
    gl_PointSize=clamp(pointSize,1.,119.);
    gl_Position=projectionMatrix*view;
    alpha*=smoothstep(.28,.93,pointSize);
    state=vec4(alpha*smoothstep(.23,1.03,d)*(1.-smoothstep(32.,59.,d)),mist,.82*r.w+.18*r.x,u);
  }
`
const fragment=`
  uniform sampler2D polarMap;
  uniform float gold,marine;
  varying vec4 state;
  varying vec3 streak;
  void main(){
    vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.);
    float d=length(p);
    if(d>=.49)discard;
    float a=state.x;
    vec2 q=vec2(dot(p,streak.xy),dot(p,streak.yx*vec2(1.,-1.)));
    float light=state.z;
    if(state.y>.5){
      vec4 air=texture2D(polarMap,q*vec2(.233,.127)+state.z+state.w*.176);
      float haze=.43*air.r+.37*air.g+.2*air.a;
      d=length(q*vec2(.92,1.71))+(.51-air.r)*.13;
      a*=.289*smoothstep(.267,.661,haze-.146*d);
      light=.72*haze+.12*light;
    }else{
      d=length(q*vec2(1.,streak.z));
      a*=.917;
    }
    a*=1.-smoothstep(.137,.496,d);
    if(a<.004)discard;
    vec3 ice=mix(vec3(.22,.411,.519),vec3(1.51,1.64,1.71),.13+.84*light);
    ice*=mix(vec3(1.),vec3(1.11,.608,.387),gold)*(1.-.33*marine);
    gl_FragColor=vec4(ice,a);
  }
`

export function railSpray(source,uniforms,tail=0){
  const rnd=rng(4718),rider=5832,two=8200,num=11180,base=new Float32Array(num*3),seed=new Float32Array(num*4)
  for(let i=0;i<num;i++){
    base[i*3]=i<rider?0:i<two?1:2
    base[i*3+1]=i%2?1:-1
    base[i*3+2]=i%(i<two?7:5)===0?1:0
    for(let k=0;k<4;k++)seed[4*i+k]=rnd()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(base,3))
  geo.setAttribute('randoms',new T.BufferAttribute(seed,4))
  const m=new T.ShaderMaterial({uniforms,defines:{BREAK_START:tail},transparent:true,depthWrite:false,
    vertexShader:source+vertex,fragmentShader:fragment})
  const points=new T.Points(geo,m)
  points.userData.fans=pressureFans(source,uniforms,tail)
  points.add(points.userData.fans)
  points.userData.count={rider,two,num}
  points.frustumCulled=false;points.renderOrder=7
  return points
}
