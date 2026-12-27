import * as T from 'three'
import {traceShader} from './traces.js'

// Coordinates refer to the footprint on the moving wave, as in onWater.
// Both the separating lamina and the droplets use the same support height.
export const railContact=traceShader+`
uniform float pixels,showGuide,firstZ;
uniform vec2 boardSpeed,lean,currentLane,pressure,railWidth,crab;
uniform vec3 board,pacer;
float waterY(Cross p,float off){
  float u=clamp((off-p.front-p.shift)/length(vec2(p.width,p.shift)),-.99,.925);
  float phi=clamp(asin(u)+atan(p.shift,p.width),0.,1.478);
  float y=p.tide+p.radius*(1.-cos(phi));
  return y+.25*wobble(p.z+waterPhase.x,off,y);
}
// History exists behind the rail. The nose must use the current
// contact, never an unwritten cell in front of a turning or airborne board.
vec2 loadAt(vec3 rider,float z,float other){
  float path=max(0.,z-rider.z);
  vec4 contact=contactAt(board.z-rider.z-path);
  float lane=mix(contact.r,contact.b,other);
  float pressure=mix(contact.g,contact.a*showGuide,other);
  float live=mix(currentLane.x,currentLane.y,other);
  return vec2(mix(live,lane,smoothstep(.04,.62,path)),pressure);
}
// The board tapers from its nose to a square stern in foil().
float boardWidth(float distance){
  float u=clamp((distance+1.415)/2.596,0.,1.);
  float q=1.-u;
  return .407*sqrt(1.-q*q*q)*(.974-.25*u*u*u*u*u);
}
`

// A pressurised sheet of water separates from each rail. The rider's
// speed and loading determine the launch, while the evolving history of
// nearby contacts determines where it can actually carry water.
const fanV=railContact+`
attribute float guide;
uniform vec4 entry,splash;
varying vec3 positionWS;
varying vec4 wake;
// The first impact sends a pair of sheets outwards from the landing
// point. They leave the hull behind, tear apart, then fall under gravity.
void landingFan(float start,float f,float side){
  float z=entry.z+waterPhase.x;
  float signal=1.743*z+1.4*side;
  float tremor=sin(signal+6.77*start+1.62*f)+.43*sin(2.71*z+14.19*start-2.21*f);
  float chop=sin(.717*z-2.86*start+1.19*side);
  float launch=.046*(1.-f)+.037*(1.+start);
  float age=max(.0,entry.w-launch);
  float struck=smoothstep(.0,.047,age)*(1.-smoothstep(.142,.447,age));
  float load=splash.w*(.56+.51*smoothstep(4.,17.,splash.x));
  float force=load*(1.+.11*chop+.121*tremor);
  vec3 startAt=vec3(side*boardWidth(start),.016,start-.717*launch*splash.x);
  vec3 speed=vec3(side*(.871+3.78*f)*force,
                  (.683+3.62*f+.624*tremor)*force,
                  -splash.x*(.249+.317*f)+1.73*start+.286*tremor);
  vec3 p=startAt+age*speed;
  float a=splash.z;
  p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;
  p.y-=4.905*age*age;
  positionWS=entry.xyz+p;
  float edges=smoothstep(-1.14,-.71,start)*(1.-smoothstep(.54,1.1,start));
  wake=vec4(struck*edges*load*1.29,start+side*1.39,f*.861,age+.214*f);
  gl_Position=projectionMatrix*viewMatrix*vec4(positionWS,1.);
}
void main(){
  float start=position.x,f=position.y,side=position.z;
  if(guide>1.5){landingFan(start,f,side);return;}
  vec3 rider=mix(board,pacer,guide);
  float turn=mix(lean.x,lean.y,guide);
  float speed=mix(boardSpeed.x,boardSpeed.y,guide);
  float stern=smoothstep(-1.08,1.04,start);
  float intensity=smoothstep(.46,13.,speed);
  float load=mix(pressure.x,pressure.y,guide);
  float force=(.23+.77*intensity)*clamp(.961-.773*turn*side,.46,1.38)*(.56+.44*load);
  float clock=waterClock.x;
  float origin=rider.z+waterPhase.x+start;
  float chop=.49+.294*sin(1.36*origin+1.91*side-clock*1.76)
                  +.19*sin(3.81*origin-2.65*clock+side);
  float duration=.064+.096*stern;
  float age=f*duration;
  float path=start+age*speed*(.648+.23*stern);
  float z=rider.z+path;
  vec2 contact=loadAt(rider,z,guide);
  float lane=contact.x,weight=contact.y;
  float row=clamp((firstZ-z)/.17,1.,383.);
  int i=int(row)+BREAK_START;
  Cross a=readRow(i),b=readRow(i+1);
  float h=fract(row);
  float spread=(.153+.307*chop+.294*stern)*force;
  float trim=mix(crab.x,crab.y,guide)*start*(1.-smoothstep(.0,.69,path));
  float width=mix(railWidth.x,railWidth.y,guide)*boardWidth(start);
  float x=lane+trim+side*(width+spread*f*(1.24-.26*f));
  float y=mix(waterY(a,x),waterY(b,x),h);
  float lift=(1.12+1.43*stern+1.13*chop)*force;
  float turbulence=sin(3.76*origin+3.82*f-2.41*clock+1.26*side)
            +.57*sin(9.17*origin+6.39*f-3.73*clock);
  y+=-.008+age*(lift+.74*turbulence-4.905*age);
  x+=.093*turbulence*f;
  float root=.62+.38*stern;
  float edges=smoothstep(-1.15,-.774,start)*(1.-smoothstep(.32,1.09,start));
  float local=(.62+.47*load)*weight*intensity*edges*root*smoothstep(.53,.75,mix(a.surf,b.surf,h));
  positionWS=vec3(mix(a.x,b.x,h)+x,y,z);
  wake=vec4(local,start+side*1.86,f,age);
  gl_Position=projectionMatrix*viewMatrix*vec4(positionWS,1.);
}`

const fanF=`
uniform sampler2D polarMap;
uniform vec3 sun,lightTint;
uniform vec4 waterClock;
uniform float marine,gold;
varying vec3 positionWS;
varying vec4 wake;
void main(){
  float f=wake.z,t=waterClock.y;
  vec3 N=normalize(cross(dFdx(positionWS),dFdy(positionWS)));
  vec3 V=normalize(cameraPosition-positionWS);
  vec2 uv=vec2(.264*wake.y,.98*wake.w+.17*wake.z)+t*vec2(-.014,-1.126);
  vec4 mass=texture2D(polarMap,uv);
  vec4 bubbles=texture2D(polarMap,1.5*uv+.051*(mass.ga-.5)+t*vec2(.042,.112));
  vec4 drops=texture2D(polarMap,uv.yx*vec2(3.,2.)+.071*(bubbles.ag-.5));
  float spray=.29*mass.r+.21*mass.g+.32*bubbles.r+.18*drops.r;
  float air=.51*mass.a+.31*mass.g+.18*bubbles.a;
  float torn=.71*spray+.29*air-.339*f*f;
  float alpha=smoothstep(.206,.621,torn)*wake.x;
  alpha*=1.-smoothstep(.356,.99,f);
  alpha*=.86+.27*drops.g;
  if(alpha<.002)discard;
  float glint=max(dot(reflect(-V,N),sun),0.);
  float lit=smoothstep(.26,.73,spray+.091*air);
  float band=smoothstep(.317,.759,.6*bubbles.b+.28*mass.b+.12*air);
  vec3 ice=mix(vec3(.021,.161,.214),vec3(1.14,1.24,1.29),.096+.812*lit);
  ice+=lightTint*(.036*max(0.,N.y)+1.83*pow(glint,134.)+.29*band);
  ice*=mix(vec3(1.),vec3(1.11,.608,.387),gold)*(1.-.33*marine);
  gl_FragColor=vec4(ice,min(.957,.766*alpha));
}`

export function pressureFans(source,uniforms,tail){
  const rows=59,n=14
  const positions=[],guide=[],indices=[]
  for(const other of [0,1,2])for(const side of [-1,1]){
    for(let i=0;i<=rows;i++)for(let j=0;j<=n;j++){
      const id=guide.length
      if(i&&j)indices.push(id-n-2,id-n-1,id-1,id-1,id-n-1,id)
      positions.push(-1.15+2.26*i/rows,j/n,side)
      guide.push(other)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('guide',new T.Float32BufferAttribute(guide,1))
  g.setIndex(indices)
  const m=new T.ShaderMaterial({uniforms,defines:{BREAK_START:tail},transparent:true,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,vertexShader:source+fanV,fragmentShader:fanF})
  const fans=new T.Mesh(g,m)
  const stride=rows*n*6*2
  fans.userData.stride=stride
  fans.frustumCulled=false
  fans.renderOrder=6
  return fans
}
