import * as T from 'three'
import {swellGrid} from './seaGrid.js'
import {railSpray} from './railSpray.js'
import {polarFace,currentFace} from './polarSeaFace.js'
import {launchGLSL,fallingWater,sprayVertex,sprayFragment} from './polarSeaMist.js'
import {GroundContact} from './traces.js'
import {WakeHistory} from './wake.js'
import {clamp,max,min,sin,cos,mix,smooth,mod,floor} from './route.js'

import {swellAt} from './surfFlow.js'
import {longSea,pitchAngle} from './surfLight.js'
export {swellAt}

export function contact(profile,lane){
  const {front,width,shift,radius,tide}=profile
  const a=Math.asin(clamp((lane-front-shift)/Math.hypot(width,shift),-.99,.925))+Math.atan2(shift,width)
  const phi=clamp(a,0,1.478)
  const y=tide+(1-cos(phi))*radius
  const bank=Math.atan2(radius*sin(phi),width*cos(phi)+shift*sin(phi))
  return {y,bank}
}
export function onWater(r,time,lane,state){
  if(!r.surf)return r
  const w=r.air?smooth(.1,.83,r.surf):smooth(.065,.68,r.surf),profile=swellAt(r.s,time,r.surf)
  const {y,bank}=contact(profile,lane)
  // Resolve a chord under the loaded portion of the board. Its projection
  // onto the station axis shortens when the channel turns across the wave.
  const slope=state?.steer?clamp(state.steer/max(7.5,state.speed),-.24,.24):0
  const yaw=(r.yaw||0)-.87*w*slope
  const reach=.776*cos(yaw),offset=-.776*sin(yaw)-reach*(r.dx||0)
  const front=contact(swellAt(r.s+reach,time,r.surf),lane+offset).y
  const rear=contact(swellAt(r.s-reach,time,r.surf),lane-offset).y
  const dy=(front-rear)/1.552
  const b=clamp(bank,-.22,.746)
  // A ripple shifts both the height and the sideways position of the water.
  // Remove its lateral component along the sloping face at the contact.
  // JS retains the full station in double precision. The water vertex
  // shader folds only after an integer number of cycles of every ripple.
  const z=-r.s
  const ripple=.055*sin(z*1.25+time*2.75+y*.93)+.009*sin(4.4*z+time*4.45-lane*2.35)
  const chop=(.12*sin(.64*lane+z*.27+time*2.16)+.066*cos(.91*z-.39*lane+time*1.9))*smooth(1,13,Math.abs(lane))
  const wet=y+.37*clamp(.5*(front+rear)-y,-.089,.089)+(.31-.2*Math.tan(b))*ripple+chop-.049
  let centre=mix(r.y,wet-lane*b,w)
  if(!r.air&&r.surf<.82){
    // At a coast entry the road narrows and sinks below the sea. Follow
    // whichever surface is supporting the bicycle to prevent floating fins.
    const road=r.y-1.86*r.surf*r.surf
    const width=r.width*(1-smooth(.045,.88,r.surf))
    const water=wet-lane*b,blend=max(0,1-Math.abs(road-water)/.126)
    const deck=mix(water,max(road,water)+.0315*blend*blend,smooth(-.16,.54,width-Math.abs(lane)))
    centre=mix(deck,centre,smooth(.68,.82,r.surf))
  }
  return {...r,y:centre,dy:mix(r.dy??0,dy,w),yaw,
    pitch:mix(r.pitch??0,Math.atan(dy)*.977,w),bank:mix(r.bank??0,b,w),spray:profile.crash,barrel:profile.curl}
}

// Normal acceleration of the water underneath a travelling foil.
// This finite difference only controls the jets shed by the rails, and
// uses the same moving surface as the contact solver even after a seek.
function railPressure(rider,time,surf){
  if(surf<.43)return 1
  const dt=.073,s=rider.s,lane=rider.lane,ds=dt*rider.speed,dx=dt*(rider.steer||0)
  const past=contact(swellAt(s-ds,time-dt,surf),lane-dx).y
  const now=contact(swellAt(s,time,surf),lane).y
  const next=contact(swellAt(s+ds,time+dt,surf),lane+dx).y
  const acceleration=(past+next-2*now)/(dt*dt)
  return 1+.48*Math.tanh(acceleration*.081)
}

// A strip samples these rows by index, so there is no geometry allocation
// while a breaker passes. The exterior folds over the translucent face.
const guide=longSea+pitchAngle+`
uniform sampler2D trainTex;
uniform vec3 waterPhase;
uniform vec4 waterClock;
struct Cross{
  float x;float z;float front;float radius;
  float width;float shift;float span;float tide;
  float surf;float crash;float curl;float prior;
  vec3 packet;
};
Cross readRow(int i){
  vec4 a=texelFetch(trainTex,ivec2(0,i),0);
  vec4 b=texelFetch(trainTex,ivec2(1,i),0);
  vec4 c=texelFetch(trainTex,ivec2(2,i),0);
  // A long oblique set runs into a shorter one. The first lifts
  // the face, the second tears the rim into plunging and spilling
  // sections. They pass a stationary observer at different rates.
  float z=a.y+waterPhase.x,t=waterClock.x;
  float longSet=sin(.134*z+1.126*t+.68*sin(.079*z-.531*t));
  float crossSet=sin(.293*z+1.716*t+.92*sin(.094*z+.691*t));
  float shortSet=.67*sin(.793*z-1.967*t)+.33*sin(1.323*z+2.217*t);
  float full=smoothstep(.52,.99,c.x);
  // Once the jet separates it travels under gravity instead of
  // continuing around the ellipse and closing it into a full pipe.
  float nose=.139*longSet+.121*crossSet+.071*shortSet;
  float steep=smoothstep(1.54,2.49,b.z);
  float span=plungingAngle(b.z)+full*((1.-steep)*(.136+.37*nose)+steep*nose);
  float prior=plungingAngle(c.w);
  return Cross(a.x,a.y,a.z,a.w,b.x,b.y,span,b.w,c.x,c.y,c.z,prior,
               vec3(longSet,crossSet,shortSet)*full);
}
vec2 arc(Cross r,float phi){
  vec2 p=vec2(r.front+r.width*sin(phi)+r.shift*(1.-cos(phi)),r.tide+r.radius*(1.-cos(phi)));
  if(phi>1.48){
    // Leave the entire support chord intact. Pressure rises behind a
    // breaking section, pushing the shoulder up while its edge drops.
    float upper=smoothstep(1.48,2.51,phi);
    float rake=smoothstep(2.37,3.71,phi);
    float jaw=smoothstep(3.09,4.51,phi);
    float lift=.68*r.packet.x+.49*r.packet.y+.27*r.packet.z;
    float swell=.19+.51*r.packet.y-.28*r.packet.x+.24*r.packet.z;
    float down=jaw*(.337+.41*r.crash+.36*r.packet.x);
    p.y+=upper*(.273+lift*(.61+.17*rake))-down;
    p.x-=upper*(1.-rake)*swell;
    p.x+=jaw*(.48+.96*r.crash+.431*r.packet.y);
  }
  return p;
}
float wobble(float z,float x,float y){
  float now=waterClock.x;
  return .084*sin(z*1.25+now*2.75+y*.93)+.041*sin(4.4*z+now*4.45-x*2.35)
    +.021*cos(7.09*z-y*4.+now*7.6);
}
// Thickness of the outside skin as it rounds the crest. Both geometry
// and refraction use the same changing thickness, measured in metres.
float waterSkin(Cross r,float v){
  float z=r.z+waterPhase.x,t=waterClock.x;
  float mass=.764+.396*r.curl+.179*r.packet.x-.123*r.packet.z;
  mass+=.186*sin(.927*z+t*2.06)+.13*sin(2.04*z-3.7*t+sin(z*.6));
  return mass*r.surf*(.41+.72*v)*smoothstep(0.,.157,v);
}
${launchGLSL}
vec3 shape(Cross r,float u){
  float t=r.z+waterPhase.x,now=waterClock.x;
  float phi=clamp(u,0.,1.)*r.span;
  vec2 p=arc(r,phi);
  float lip=0.;
  if(u<0.){
    p.x+=u;
    if(u<-.29&&max(r.span,r.prior)>2.94&&u> -24.){
      // The trough buckles at impact. Its reflected wave propagates
      // back towards the board independently of the falling sheet.
      Throw c=bulkRelease(r);
      float across=r.x+p.x-landX(c);
      float plume=smoothstep(.29,2.9,-u)*(1.-smoothstep(16.,24.,-u))*c.splash;
      float wave=.59*sin(t*.497-now*1.96)+.37*r.packet.z;
      float d=across+.37*wave;
      float weight=1./(1.+.44*d*d);
      float impact=.77+.298*wave+.197*sin(2.71*d+1.163*t-5.11*now);
      float rebound=sin(3.82*d+4.45*now+.61*sin(.81*t));
      p.y+=plume*(impact*weight+.217*rebound/(1.+.329*abs(d)));
      p.x+=plume*weight*(.217+.33*wave);
    }
  }else if(u>1.){
    float v=clamp((u-1.)*2.,0.,1.);
    float feather=1.-smoothstep(1.97,3.19,r.span);
    float ridge=min(2.61,r.span-.013)-.367*feather;
    float a=mix(r.span,ridge,v);
    phi=a;
    vec2 base=arc(r,a);
    vec2 norm=normalize(vec2(sin(a)*max(.1,r.radius),-cos(a)*r.width-r.shift*sin(a)));
    vec2 rim=norm*waterSkin(r,v);
    // Round the back of unbroken crests instead of terminating them at
    // a continuous, straight ridge above the individual foam plumes.
    p=base+rim;
    p.y-=feather*.247*v;
    if(u>1.5){
      float x=(u-1.5)*2.;
      p.x+=x;
      p.y=mix(p.y,r.tide,1.-exp(-.048*x-.0058*x*x));
    }
  }
  lip=smoothstep(.57,.999,u)*(1.-smoothstep(1.02,1.42,u));
  lip*=smoothstep(1.12,1.72,phi);
  // A short wind chop roughens the face. At its tip the strain of the
  // pitching water stretches the chop into a less repetitive torn lip.
  float ripplePhase=sin(t*.421+.55*p.y-now*.97)+.65*sin(.76*p.x+.659*t+now*.65);
  float swept=smoothstep(2.95,5.47,abs(p.x)+.32*max(.0,p.y-r.tide));
  float irregular=wobble(t+(.19*lip+.21*swept)*ripplePhase,p.x,p.y);
  float chop=(.12*sin(.64*p.x+t*.27+now*2.16)+.066*cos(.91*t-.39*p.x+now*1.9))
    *smoothstep(1.,13.,abs(p.x));
  float tip=smoothstep(.83,1.,u)*(1.-smoothstep(1.03,1.21,u))*smoothstep(1.21,1.84,phi);
  p.y+=irregular*(.31+.53*lip+.86*tip)+chop+.169*lip*sin(.692*t+now*3.33+sin(t*.417));
  p.x+=irregular*(.2+lip*.81+tip*.71)+lip*(.25*sin(t*.48+now*2.1)+.072*sin(t*2.52+now*3.07));
  // Side swells roll across the trough independently of the main tube.
  // Submerge the end of the strip before reaching the open-ocean grid.
  if(abs(p.x)>7.){
    float deep=.216*sin(.262*p.x+.117*t+1.71*now)+.157*cos(.174*p.x-.211*t+1.56*now);
    p.y+=smoothstep(7.,24.,abs(p.x))*deep;
    float water=smoothstep(9.,22.,abs(p.x))*smoothstep(.42,.92,r.surf);
    if(water>0.){
      // Fade the short train before it falls below the local mesh pitch.
      float pitch=.56+max(.0,abs(p.x)-8.)*.099;
      float ridge=crossSwell(vec2(p.x+r.x,t),now,pitch).x;
      p.y+=water*ridge;
    }
  }
  p.y-=smoothstep(64.,222.,abs(p.x))*2.53;
  p.y-=1.08*(1.-smoothstep(.083,.487,r.surf));
  // The roof pitches as the pressure changes along a set. Keep these
  // irregular, travelling hollows clear of the supporting board surface.
  float roll=smoothstep(1.416,2.68,phi)*(1.-smoothstep(1.5,7.4,u));
  if(roll>0.){
    float bulge=sin(.316*t+1.082*now+.71*sin(.643*t-.521*now)+.37*p.y);
    float rake=.48*sin(.978*t-.873*now-.43*p.x)+.31*sin(1.76*t+.92*now+.74*p.x);
    float squeeze=smoothstep(2.32,3.68,phi);
    p.y+=roll*(.421*bulge+.227*rake-.286*squeeze);
    p.x+=roll*(.242*bulge-.361*rake-.191*bulge*squeeze);
  }
  if(lip>0.){
    float roil=(.181*sin(.637*t-2.29*now)+.163*sin(1.261*t+1.73*now)
      +.081*sin(3.764*t-1.949*now))*(1.-r.curl)*lip;
    p.y+=roil;
    p.x-=.67*roil;
  }
  return vec3(p.x+r.x,p.y,r.z);
}`
const vert=guide+`
varying vec3 waterAt;
varying vec3 normalOf;
varying vec4 state;
varying vec4 wave;
varying vec4 film;
varying vec3 tangentOf;
varying vec3 arcBasis;
varying vec4 section;
// A wind sea intersects the swell at an angle. Incoming breakers
// build only on the open side, and decay into the offshore spectrum.
// Keep the original material coordinate as the crest leans forward.
// Differentiate the displacement along its carrier for both tangents.
varying vec2 incoming;
void incomingSea(Cross r,inout vec3 p,inout vec3 dx,inout vec3 dz){
  incoming=vec2(0.);
  if(position.x>=0.)return;
  float across=r.x-p.x;
  float amount=smoothstep(11.7,21.,across)*(1.-smoothstep(67.,117.,across))*
               smoothstep(.51,.89,r.surf);
  if(amount<=0.)return;
  vec2 at=vec2(p.x,p.z+waterPhase.x);
  float t=waterClock.x;
  float run=dot(at,vec2(.048,-.067))+.379*t;
  float angle=dot(at,vec2(.048,.059))+.26*t;
  float brush=dot(at,vec2(.157,.094))-.824*t;
  vec2 k=vec2(.135,-.108);
  float theta=dot(at,k)+1.294*t+.89*sin(angle)+.32*sin(brush);
  float power=.49+.247*cos(run-.237)+.159*sin(dot(at,vec2(.028,.203))-.639*t)+.131*cos(2.*run);
  float energy=smoothstep(.213,.816,power);
  float A=(.464+1.573*energy)*amount;
  float y=cos(theta),x=sin(theta);
  float ridge=.5+.5*y;
  float fourth=ridge*ridge*ridge*ridge;
  float shape=fourth*ridge;
  vec2 direction=normalize(k);
  float tilt=1.+.902*energy;
  vec2 shift=-direction*x*tilt;
  p+=A*vec3(shift.x,.273*y+shape-.161,shift.y);
  vec3 slope=A*vec3(-direction.x*y*tilt,-x*(.273+2.5*fourth),-direction.y*y*tilt);
  k+=.89*vec2(.048,.059)*cos(angle)+.32*vec2(.157,.094)*cos(brush);
  dx+=slope*dot(k,dx.xz);
  dz+=slope*dot(k,dz.xz);
  incoming=amount*vec2(shape*(.36+energy),energy*(.5+.5*cos(theta-.917)));
}
// Approximate arc length of the elliptical rolling section, in metres.
// The crest is a material edge. Map the back separately, returning
// towards the shoulder before continuing along the flat outer water.
float alongArc(Cross r,float a){
  return .5*(r.width+r.radius)*a+.25*(r.width-r.radius)*sin(2.*a)
       +.25*r.shift*(1.-cos(2.*a));
}
void main(){
  int i=int(position.y);
  Cross r=readRow(i);
  float u=position.x;
  vec3 p=shape(r,u);
  vec3 x=shape(r,u+.002)-shape(r,u-.002);
  vec3 z=shape(readRow(i+1),u)-shape(readRow(i-1),u);
  float along=p.z+waterPhase.y;
  incomingSea(r,p,x,z);
  normalOf=normalize(cross(x,z));
  tangentOf=normalize(x);
  arcBasis=vec3(r.front,r.width,r.shift);
  float top=alongArc(r,r.span);
  float edge=min(2.61,r.span-.013)-.367*(1.-smoothstep(1.97,3.19,r.span));
  float sheet=u<0.?u:alongArc(r,min(u,1.)*r.span);
  if(u>1.)sheet=top+(u-1.)*2.+
    (top-alongArc(r,edge))*min(1.,(u-1.)*2.);
  film=vec4(sheet,top,r.tide,r.radius*(1.-cos(min(r.span,3.141593))));
  // Underneath the rolled skin the open body joins the deep ocean.
  float phi=clamp(u,0.,1.)*r.span;
  float v=clamp((r.span-phi)/max(.01,r.span-edge),0.,1.);
  float below=max(.0,edge-phi);
  float bulk=1.79*below*below*(.81+.042*r.radius);
  section=vec4(sin(phi),-cos(phi),.056+waterSkin(r,v)+bulk,r.packet.y);
  waterAt=p;
  Throw releaseAt=bulkRelease(r);
  state=vec4(u,r.span,releaseAt.splash,r.surf);
  wave=vec4(landX(releaseAt),r.radius,r.x,along);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`

// The nearest 65 m get twice the longitudinal samples. Further rows
// step down at powers of two on the same world grid. Retain the far
// horizon while avoiding a high-resolution sheet beyond the visible lip.
// An aft-looking lens needs a full run-out beyond the existing 32 m wake.
// Add coarser rows behind the near field without moving any of the samples
// that the board and its particles use.
const TAIL=128,ROWS=896+TAIL
const NEAR=384,MID=576
const shift=47
const rowDistance=i=>i< -64?-43.52+(i+64)*1.36:i<0?i*.68:i<NEAR?i*.17:i<MID?65.28+(i-NEAR)*.34:130.56+(i-MID)*.68
export class Breaker{
  constructor(scene,uniforms,skyGLSL){
    const data=this.profile=new Float32Array(ROWS*12)
    const waveTex=new T.DataTexture(data,3,ROWS,T.RGBAFormat,T.FloatType)
    waveTex.needsUpdate=true
    this.contacts=new GroundContact()
    this.wakes=new WakeHistory()
    this.U={...uniforms,...this.contacts.uniforms,trainTex:{value:waveTex},pixels:{value:1024},
      foamHistory:{value:this.wakes.texture},foamSpan:{value:this.wakes.span},
      mistRate:{value:1},currentLane:{value:new T.Vector2()},hullLoad:{value:new T.Vector2()},
      board:{value:new T.Vector3()},pacer:{value:new T.Vector3()},showGuide:{value:0},
      entry:{value:new T.Vector4()},splash:{value:new T.Vector4(0,0,0,0)},
      firstZ:{value:0},boardSpeed:{value:new T.Vector2()},lean:{value:new T.Vector2()},
      pressure:{value:new T.Vector2()},railWidth:{value:new T.Vector2()},crab:{value:new T.Vector2()}}
    const coords=[]
    // Reserve sub-metre triangles where the falling jet lands. Less
    // than 100 m away the crest is already mixed with the open ocean.
    for(let i=52;i>0;i--)coords.push(-.17*i-118*(i/52)**3-129*(i/52)**9)
    for(let i=0;i<=79;i++)coords.push(i/79)
    for(let i=1;i<=26;i++)coords.push(1+i/52)
    for(let i=1;i<=38;i++)coords.push(1.5+.18*i+124*(i/38)**3)
    const cols=coords.length
    this.stride=6*(cols-1)
    const g=new T.BufferGeometry(),v=new Float32Array((ROWS-2)*cols*3)
    const indices=new Uint32Array((ROWS-3)*(cols-1)*6)
    let id=0,tail=0
    for(let j=1;j<ROWS-1;j++){
      for(let k=0;k<cols;k++){
        v[id*3]=coords[k]
        v[id*3+1]=j
        if(k&&j>1){
          indices[tail++]=id-cols-1;indices[tail++]=id-cols;indices[tail++]=id-1
          indices[tail++]=id-1;indices[tail++]=id-cols;indices[tail++]=id
        }
        id++
      }
    }
    g.setIndex(new T.BufferAttribute(indices,1))
    g.setAttribute('position',new T.BufferAttribute(v,3))
    this.surfaceLevels=[{geometry:g,forward:TAIL*this.stride}]
    this.face=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vert,fragmentShader:skyGLSL+polarFace,
      uniforms:this.U,defines:{BREAK_START:TAIL},side:T.DoubleSide}))
    this.full=this.face.material
    this.fast=new T.ShaderMaterial({vertexShader:vert,fragmentShader:skyGLSL+currentFace,
      uniforms:this.U,defines:{BREAK_START:TAIL},side:T.DoubleSide})
    this.face.frustumCulled=false
    const sprayGeo=new T.BufferGeometry()
    const seedsPerRow=160,number=311*seedsPerRow
    const locations=new Float32Array(3*number),seeds=new Float32Array(4*number)
    for(let i=0;i<number;i++){
      const row=floor(i/seedsPerRow)+4
      locations[i*3+1]=TAIL+(row<NEAR/2?2*row:row+NEAR/2)
      for(let k=0;k<4;k++)seeds[4*i+k]=mod(sin((i%seedsPerRow)*3.248513+k*37.47)*7283.821,1)
    }
    sprayGeo.setAttribute('position',new T.BufferAttribute(locations,3))
    sprayGeo.setAttribute('seed',new T.BufferAttribute(seeds,4))
    this.spray=new T.Points(sprayGeo,new T.ShaderMaterial({uniforms:this.U,vertexShader:guide+sprayVertex,
      fragmentShader:sprayFragment,transparent:true,depthWrite:false}))
    this.spray.frustumCulled=false;this.spray.renderOrder=4
    this.spray.userData.economy=204*seedsPerRow
    this.rails=railSpray(guide,this.U,TAIL)
    this.fall=fallingWater(guide,this.U,TAIL)
    scene.add(this.face,this.fall,this.spray,this.rails)
    this.face.visible=this.spray.visible=this.rails.visible=this.fall.visible=false
  }
  update(cam,s,route,base,time,ride){
    const at=ride.r,front=route.sample(s+326,false)
    const active=at.surf>0||front.surf>0||route.sample(s-27,false).surf>0
    this.face.visible=this.spray.visible=this.fall.visible=active
    if(this.lastRoute!==route||this.lastTrailStart!==ride.trailStart||!active){
      if(this.lastRoute){
        this.wakes.reset()
        this.contacts.last.fill(null)
      }
      this.lastRoute=active?route:null
      this.lastTrailStart=active?ride.trailStart:null
    }
    if(!active){this.rails.visible=false;return}
    const lightSpray=cam.userData.sprayTier??cam.userData.low
    this.U.mistRate.value=Math.max(1,Number(lightSpray))
    this.spray.geometry.setDrawRange(0,lightSpray?this.spray.userData.economy:Infinity)
    this.fall.geometry.setDrawRange(0,lightSpray?this.fall.userData.economy:Infinity)
    const first=(floor(s/.68)-shift)*.68
    const a=this.profile
    const aft=cam.userData.surfDolly>0
    for(let j=aft?0:TAIL;j<ROWS;j++){
      const d=first+rowDistance(j-TAIL),r=route.sample(d,false)
      const fade=smooth(56,149,s-d),envelope=r.surf*(1-fade)
      const w=swellAt(d,time,envelope)
      // An already spent lip subsides into a broken shoulder. Without this
      // the aft lens can see empty, near-circular arches receding over the
      // ocean. Leave the near contact and the pace rider's line untouched.
      const forward=smooth(33.,77.,d-s)
      const spent=max(smooth(8.,23.,s-d),forward)
      // A broken sheet reaches the trough almost a second after it
      // leaves the rim. Evaluate the earlier profile at the same fixed
      // station, including on seeks, offline renders and frame drops.
      let prior=spent<1&&envelope>.47?swellAt(d,time-.79,envelope).span:w.span
      if(spent>0){
        // Continue energy downrange as oblique shoulders with a moving
        // foamy ridge. The spent, trailing side still cannot form a ring.
        const packet=.5+.5*cos(.142*d+1.327*time+.78*sin(.083*d-.541*time))
        const peak=1.205+.134*sin(.497*d+time*1.56)+.104*sin(.337*d-time*1.21)+
          forward*(.193+.439*w.curl+.437*packet)
        w.front+=forward*(1.28*packet+.89*sin(.079*d-.62*time))
        w.tide+=forward*envelope*(.693*packet-.219)
        w.radius*=1.+forward*(.092+.151*packet)
        w.span=mix(w.span,peak,spent)
        prior=mix(prior,peak,spent)
        w.radius*=1.-(.382+.21*w.crash)*spent
        w.curl*=1.-.91*spent
        w.crash=mix(w.crash,.29+.228*sin(.44*d+1.83*time)+.33*forward*packet,spent)
      }
      const i=j*12
      a[i]=r.x;a[i+1]=base-d;a[i+2]=w.front;a[i+3]=w.radius
      a[i+4]=w.width;a[i+5]=w.shift;a[i+6]=w.span;a[i+7]=w.tide-fade*1.61
      a[i+8]=envelope;a[i+9]=w.crash;a[i+10]=w.curl;a[i+11]=prior
    }
    this.U.trainTex.value.needsUpdate=true
    this.U.pixels.value=clamp((cam.userData.pixels||1180)*.93,430,2260)
    // A handover or a new room partner may share the previous position.
    const peer=ride.guide.rider??ride.formation?.line??ride.formation
    if(this.lastPeer!==peer){
      this.contacts.last[1]=null
      this.wakes.clear(1)
      this.lastPeer=peer
    }
    // A take can jump sideways without advancing the station. Keep the
    // two pressurised sheets from stretching across the previous rider line.
    for(let i=0;i<2;i++){
      const prev=this.contacts.last[i],rider=i?ride.guide:ride
      if(prev&&Math.abs(rider.lane-prev.offset)>.3+.14*Math.abs(4*rider.s-prev.at))this.contacts.last[i]=null
    }
    this.contacts.update(ride)
    const rider=onWater(at,time,ride.lane,ride),g=ride.guide,lead=onWater(route.sample(g.s),time,g.lane,g)
    this.U.board.value.set(at.x+ride.lane,rider.y+rider.bank*ride.lane+(ride.flying||0),base-s)
    this.U.pacer.value.set(lead.x+g.lane,lead.y+lead.bank*g.lane,base-g.s)
    const hit=ride.splash
    if(hit){
      const age=ride.time-hit.time
      const at=onWater(route.sample(hit.s),time-age,hit.lane)
      this.U.entry.value.set(at.x+hit.lane,at.y+hit.lane*at.bank,base-hit.s,age)
      this.U.splash.value.set(hit.speed,hit.lane,at.bank,hit.load)
    }else this.U.splash.value.w=0
    const count=this.rails.userData.count
    const single=ride.companion===false||cam.userData.hideMate||lead.surf<.1
    this.rails.visible=at.surf>.43&&(ride.speed>.5||(!single&&g.speed>.5))
    this.wakes.update(ride,time,!single)
    const fans=this.rails.userData.fans
    fans.geometry.setDrawRange(0,fans.userData.stride*(hit?3:single?1:2))
    const droplets=single?count.rider:count.two
    this.rails.geometry.setDrawRange(0,hit?count.num:cam.userData.low&&single?3050:droplets)
    this.U.firstZ.value=base-first
    this.U.currentLane.value.set(ride.lane,g.lane)
    this.U.hullLoad.value.set(1-smooth(.015,.22,ride.flying||0),1-smooth(.015,.22,g.flying||0))
    this.U.boardSpeed.value.set(ride.speed,g.speed)
    const roll=.043*at.surf*sin(time*2.5)
    this.U.lean.value.set(ride.lean+roll-.043*ride.steer,g.lean+roll)
    this.U.pressure.value.set(railPressure(ride,time,at.surf),single?1:railPressure(g,time,lead.surf))
    this.U.railWidth.value.set(cos(rider.bank+ride.lean+roll),cos(lead.bank+g.lean+roll))
    this.U.crab.value.set(sin(rider.yaw)-sin(at.yaw),0)
    this.U.showGuide.value=single?0:lead.surf
    this.face.material=cam.userData.fastSea?this.fast:this.full
    const tier=cam.userData.seaTier??(cam.userData.low?1:0)
    if(!this.surfaceLevels[tier]){
      const geometry=new T.BufferGeometry()
      const source=this.surfaceLevels[0].geometry
      const level=swellGrid(1+this.stride/6,ROWS,TAIL,i=>rowDistance(i)-shift*.68,tier)
      geometry.setAttribute('position',source.attributes.position)
      geometry.setIndex(new T.BufferAttribute(level.indices,1))
      this.surfaceLevels[tier]={geometry,forward:level.forward}
    }
    const {geometry,forward}=this.surfaceLevels[tier]
    this.face.geometry=geometry
    const from=aft?0:forward
    geometry.setDrawRange(from,geometry.index.count-from)
  }
}
