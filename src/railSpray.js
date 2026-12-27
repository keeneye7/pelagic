import * as T from 'three'
import {rng} from './route.js'
import {traceShader} from './traces.js'

// Each particle is tied to a previous contact on a specific rail of a board.
// Position its footprint in the evolving breaker before adding ballistic
// displacement. The wash thus follows the surface as it rolls and curls.
const vertex=traceShader+`
  uniform float pixels,showGuide,firstZ;
  uniform vec2 boardSpeed,lean;
  uniform vec3 board,pacer;
  uniform vec4 entry,splash;
  attribute vec4 randoms;
  varying vec4 state;
  varying vec3 streak;
  float waterY(Cross p,float off){
    float u=clamp((off-p.front-p.shift)/length(vec2(p.width,p.shift)),-.99,.925);
    float phi=clamp(asin(u)+atan(p.shift,p.width),0.,1.478);
    return p.tide+p.radius*(1.-cos(phi));
  }
  // A short sheet peels off both rails as the board decelerates into
  // the face. Droplets inherit a fraction of its forward momentum and
  // follow their own ballistic arcs from the fixed impact point.
  void impact(){
    vec4 r=randoms;
    float side=position.y,mist=position.z;
    float delay=.144*r.z;
    float t=entry.w-delay;
    float flight=.315+.343*r.y+.24*mist;
    float phase=t/flight;
    if(t<=0.||phase>=1.){
      gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;state=vec4(0.);streak=vec3(0.);return;
    }
    float scatter=6.283*r.w;
    float across=side*(.26+.114*r.x);
    vec3 source=entry.xyz+vec3(across,across*tan(splash.z)+.082,(r.x-.5)*1.43-delay*splash.x*.74);
    vec3 v=vec3(side*(1.16+3.47*r.x)*splash.w,
                (1.68+2.52*r.y+.352*mist)*splash.w,
                -splash.x*(.212+.372*r.y)+2.73*sin(scatter));
    v.xy=mat2(cos(splash.z),sin(splash.z),-sin(splash.z),cos(splash.z))*v.xy;
    vec4 p=viewMatrix*vec4(source+t*v-vec3(0.,4.905*t*t,0.),1.);
    float d=max(.16,-p.z);
    vec3 velocity=mat3(viewMatrix)*(v-vec3(0.,9.81*t,0.));
    vec2 direction=velocity.xy+velocity.z*p.xy/d;
    streak=vec3(normalize(direction+vec2(.0001)),1.+min(2.73,.28*length(direction)));
    float radius=mix(.0033+.013*r.z,.071+.246*r.x+.23*phase,mist);
    gl_PointSize=clamp(pixels*radius*mix(streak.z,1.,mist)/d,1.,128.);
    gl_Position=projectionMatrix*p;
    float alpha=smoothstep(0.,.065,phase)*(1.-smoothstep(.18,.99,phase))*smoothstep(.32,1.18,d);
    state=vec4(alpha*.937,mist,r.w,phase);
  }
  void main(){
    if(position.x>1.5){impact();return;}
    float other=position.x,side=position.y,mist=position.z;
    float speed=mix(boardSpeed.x,boardSpeed.y,other);
    vec4 r=randoms;
    float intensity=smoothstep(.43,12.,speed);
    float life=.224+.276*r.y+.163*mist;
    // Round the number of flights per clock interval, preserving the
    // spread of lifetimes without losing sub-frame precision after hours.
    float rate=round(1000./life)*.001;
    float u=fract(waterClock.y*rate+fract(186.3*r.z+97.23*r.w));
    float t=u*life;
    float aft=smoothstep(.052,.77,r.z);
    float offset=mix(-.916,.976,aft);
    float turn=mix(lean.x,lean.y,other);
    float swept=t*speed*(.639+.311*r.z)+offset;
    vec3 center=mix(board,pacer,other);
    float z=center.z+swept;
    vec4 contact=contactAt(board.z-z);
    float lane=mix(contact.r,contact.b,other);
    float weight=mix(contact.g,contact.a*showGuide,other);
    float row=clamp((firstZ-z)/.17,1.,383.);
    int index=int(row)+BREAK_START;
    Cross a=readRow(index);
    Cross b=readRow(index+1);
    float f=fract(row);
    float x=mix(a.x,b.x,f);
    // The outside rail sheds a wider fan when the rider loads a turn.
    float spread=clamp(.84+.86*turn*side,.386,1.287);
    float force=spread*(.42+.68*intensity);
    float across=side*(.33+.071*r.y-.074*(1.-aft));
    float path=lane+across;
    float outward=side*(.62+2.7*r.x+.62*r.w)*force;
    float y=mix(waterY(a,path),waterY(b,path),f);
    // Short droplets fan off the nose. A finer and higher spray follows
    // the tail. The slot directly behind the rider is kept free.
    float vy=(.867+2.416*r.w+.44*mist)*(.486+.53*aft)*force;
    vec3 p=vec3(x+path+t*outward,y+.054+t*(vy-4.905*t),z);
    float mass=smoothstep(-.007,.126,p.y-y+.03);
    float alpha=(1.-smoothstep(.28,1.,u))*intensity*mass*weight*smoothstep(.53,.75,mix(a.surf,b.surf,f));
    vec4 view=viewMatrix*vec4(p,1.);
    float d=max(.16,-view.z);
    vec3 velocity=mat3(viewMatrix)*vec3(outward,vy-9.81*t,speed*(.54+.311*r.z));
    vec2 direction=velocity.xy+velocity.z*view.xy/d;
    float extent=length(direction);
    streak=vec3(normalize(direction+vec2(.0001)),1.+min(2.85,.19*extent));
    float radius=mix(.00227+.00859*r.y*r.y,.048+.194*r.w+.159*u,mist);
    float pointSize=pixels*radius*mix(streak.z,1.,mist)/d;
    gl_PointSize=clamp(pointSize,1.,119.);
    gl_Position=projectionMatrix*view;
    state=vec4(alpha*smoothstep(.2,.89,d)*(1.-smoothstep(37.,72.,d)),mist,r.w,u);
  }
`
const fragment=`
  uniform sampler2D waterMap;
  uniform float gold,marine;
  varying vec4 state;
  varying vec3 streak;
  void main(){
    vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.);
    float d=length(p);
    if(d>=.49)discard;
    float a=state.x;
    if(state.y>.5){
      float noise=texture2D(waterMap,p*.152+state.z+state.w*.181).z;
      d*=.62+noise*.86;
      a*=.106*(1.-smoothstep(.181,.485,length(p)));
    }else{
      d=length(vec2(dot(p,streak.xy),dot(p,streak.yx*vec2(1.,-1.))*streak.z));
      a*=.977;
    }
    a*=1.-smoothstep(.11,.499,d);
    if(a<.005)discard;
    vec3 ice=mix(vec3(.34,.553,.72),vec3(1.32,1.447,1.57),.27+.73*state.z);
    ice*=mix(vec3(1.),vec3(1.11,.608,.387),gold)*(1.-.33*marine);
    gl_FragColor=vec4(ice,a);
  }
`

export function railSpray(source,uniforms,tail=0){
  const rnd=rng(4718),num=6760,base=new Float32Array(num*3),seed=new Float32Array(num*4)
  for(let i=0;i<num;i++){
    base[i*3]=i<2912?0:i<4800?1:2
    base[i*3+1]=i%2?1:-1
    base[i*3+2]=i%(i<4800?7:4)===0?1:0
    for(let k=0;k<4;k++)seed[4*i+k]=rnd()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(base,3))
  geo.setAttribute('randoms',new T.BufferAttribute(seed,4))
  const m=new T.ShaderMaterial({uniforms,defines:{BREAK_START:tail},transparent:true,depthWrite:false,
    vertexShader:source+vertex,fragmentShader:fragment})
  const points=new T.Points(geo,m)
  points.frustumCulled=false;points.renderOrder=7
  return points
}
