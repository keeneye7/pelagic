import * as T from 'three'
import {traceShader} from './traces.js'

// Coordinates refer to the footprint on the moving wave, as in onWater.
// Both the separating lamina and the droplets use the same support height.
export const railContact=traceShader+`
uniform float pixels,showGuide,firstZ;
uniform vec2 boardSpeed,lean,currentLane;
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
varying vec3 positionWS;
varying vec4 wake;
void main(){
  float start=position.x,f=position.y,side=position.z;
  vec3 rider=mix(board,pacer,guide);
  float turn=mix(lean.x,lean.y,guide);
  float speed=mix(boardSpeed.x,boardSpeed.y,guide);
  float stern=smoothstep(-1.08,1.04,start);
  float intensity=smoothstep(.46,13.,speed);
  float force=(.27+.73*intensity)*clamp(.836+.91*turn*side,.32,1.32);
  float clock=waterClock.x;
  float origin=rider.z+waterPhase.x+start;
  float chop=.52+.31*sin(4.71*origin+1.92*side-clock*2.64)
                  +.17*sin(9.37*origin-4.49*clock+side);
  float duration=.051+.076*stern;
  float age=f*duration;
  float path=start+age*speed*(.648+.23*stern);
  float z=rider.z+path;
  vec2 contact=loadAt(rider,z,guide);
  float lane=contact.x,weight=contact.y;
  float row=clamp((firstZ-z)/.17,1.,383.);
  int i=int(row)+BREAK_START;
  Cross a=readRow(i),b=readRow(i+1);
  float h=fract(row);
  float spread=(.122+.29*chop+.19*stern)*force;
  float x=lane+side*(boardWidth(start)+spread*f*(1.24-.26*f));
  float y=mix(waterY(a,x),waterY(b,x),h);
  float lift=(.83+.96*stern+1.11*chop)*force;
  float turbulence=sin(3.76*origin+3.82*f-2.41*clock+1.26*side)
            +.57*sin(11.17*origin+6.39*f-3.73*clock);
  y+=-.016+age*(lift+.63*turbulence-4.905*age);
  x+=.053*turbulence*f;
  float root=.62+.38*stern;
  float edges=smoothstep(-1.15,-.86,start)*(1.-smoothstep(.14,1.09,start));
  float local=weight*intensity*edges*root*smoothstep(.53,.75,mix(a.surf,b.surf,h));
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
  float spray=.37*mass.r+.29*mass.g+.34*bubbles.r;
  float air=.51*mass.a+.31*mass.g+.18*bubbles.a;
  float torn=.67*spray+.33*air-.42*f*f;
  float alpha=smoothstep(.258,.63,torn)*wake.x;
  alpha*=1.-smoothstep(.68,.992,f);
  if(alpha<.002)discard;
  float glint=max(dot(reflect(-V,N),sun),0.);
  float lit=smoothstep(.26,.73,spray+.091*air);
  vec3 ice=mix(vec3(.035,.165,.217),vec3(.851,.999,1.12),.18+.81*lit);
  ice+=lightTint*(.043*max(0.,N.y)+1.13*pow(glint,112.));
  ice*=mix(vec3(1.),vec3(1.11,.608,.387),gold)*(1.-.33*marine);
  gl_FragColor=vec4(ice,.652*alpha);
}`

export function pressureFans(source,uniforms,tail){
  const rows=52,n=12
  const positions=[],guide=[],indices=[]
  for(const other of [0,1])for(const side of [-1,1]){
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
  fans.frustumCulled=false
  fans.renderOrder=6
  return fans
}
