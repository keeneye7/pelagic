import{m as gn,t as Lr,a as a1,R as zc,W as n1}from"./three-webgl-rdnFkvXf.js";import{V as Ce,c6 as Ks,c7 as bt,i as Dt,aB as vn,al as ze,c8 as Se,ak as Qe,D as ce,an as Me,am as ve,c9 as ks,g as Re,a as Bo,ca as Ss,q as Ir,a1 as qe,a3 as st,L as wo,H as Mc,b as Qs,cb as gs,C as $e,n as Cc,U as Dc,m as Tc,a6 as ci,b_ as tr,ag as r1,cc as na,B as i1,bJ as Ac,av as Oo,aE as Rc,aG as Fc,ah as or,ai as c1,cd as da,M as zs,ce as Pc,ab as l1,cf as le,cg as ot,ch as f1,ci as Uc,S as nt,bC as Wo,cj as go,ck as ro,cl as Tt,cm as h1,cn as Ec,co as sr,cp as Zt,F as d1,bM as Vc,bK as ar,bs as p1,cq as Jt,bE as u1,cr as ra,cs as jr,ct as m1,cu as g1,cv as Nc,cw as Bc,cx as v1,P as x1,cy as w1,cz as b1,bR as y1}from"./three-core-BQ6as-Z5.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))o(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const r of n.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&o(r)}).observe(document,{childList:!0,subtree:!0});function t(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(a){if(a.ep)return;a.ep=!0;const n=t(a);fetch(a.href,n)}})();const zn=new Map;function jt(s){if(typeof __PELAGIC_PACKED__>"u"||!__PELAGIC_PACKED__)return"./"+s;if(zn.has(s))return zn.get(s);const e=document.getElementById("media/"+s);if(!e)throw Error("Missing embedded asset "+s);const t=e.textContent;let o;if(Uint8Array.fromBase64)o=Uint8Array.fromBase64(t);else{const n=atob(t);o=new Uint8Array(n.length);for(let r=0;r<n.length;r++)o[r]=n.charCodeAt(r)}const a=URL.createObjectURL(new Blob([o],{type:e.dataset.mime}));return zn.set(s,a),e.remove(),a}const{sin:S,cos:P,PI:H,abs:J,min:Z,max:G,exp:ns,floor:W}=Math,K=H*2,B=(s,e,t)=>s+(e-s)*t,U=(s,e=0,t=1)=>G(e,Z(t,s)),D=(s,e,t)=>{const o=U((t-s)/(e-s));return o*o*(3-2*o)},re=(s,e)=>s-e*W(s/e),Be=(s,e,t,o)=>B(s,e,1-ns(-o*t));function he(s){return s=Math.imul(s^s>>>16,73244475),s=Math.imul(s^s>>>16,73244475),((s^s>>>16)>>>0)/4294967296}const be=s=>()=>he(++s);function te(s,e=22){const t=W(s);return B(he(t+e),he(t+1+e),D(0,1,s-t))}const uo=42e3,Va=[{index:0,start:0,view:0,ko:"햇살 해안",en:"Sunlit coast",kind:"ROAD"},{index:1,start:10800,view:10980,ko:"청록빛 파도",en:"Glass breaker",kind:"SURF"},{index:2,start:16800,view:17340,ko:"구름 항로",en:"Sea of clouds",kind:"FLIGHT"},{index:3,start:24600,view:24715,ko:"하늘 정원",en:"Hanging gardens",kind:"TRAIL"},{index:4,start:32300,view:32388,ko:"화산섬 능선",en:"Volcanic ridge",kind:"ROAD"}],Zo=[[-320,400],[-36,382],[295,259],[820,128],[1390,54],[1980,116],[2710,25],[3420,79],[4100,39],[5180,202],[5630,177],[6110,242],[6860,87],[7300,52],[7810,139],[9050,24],[9430,42],[10070,26],[10480,8],[10746,1.27],[10840,.182],[31810,305],[32310,324],[33090,154],[33760,67],[34680,183],[35140,83],[35600,62],[36570,293],[37380,98],[38210,148],[39300,250],[39840,146],[40550,309],[41130,238],[41680,400],[41964,382],[42295,259]];function li(s){let e=0,t=Zo.length-1;for(;t-e>1;){const o=t+e>>1;Zo[o][0]>s?t=o:e=o}return B(Zo[e][1],Zo[t][1],D(Zo[e][0],Zo[t][0],s))}class Ms{constructor(e="voyage",t=0){this.mode=e,this.seed=t,this.offset=t*2417.37,this.length=uo}phase(e){return this.mode==="voyage"?re(e,uo):{coast:0,surf:11800,sky:18e3,trail:26600}[this.mode]}x(e){const t=this.phase(e),o=e+this.offset,a=54*S(o*.0078-1)+22.5*S(.0198*o+1.71)+9.57*S(.043*o-.19)+3.9*S(.069*o+1.01)+31*(te(.0061*o)-.5)+13*(te(.013*o+9)-.5);if(t<10015||t>25450)return a;const n=17*S(o*.0047)+5.7*S(o*.0121-1.08)+2.5*S(.026*o),r=34*S(o*.0094+.4)+12*S(o*.0173)+8*S(.022*o+2.32),c=B(n,r,D(16400,17570,t));return B(a,c,D(10015,10790,t)*(1-D(24170,25450,t)))}y(e){const t=e+this.offset,o=this.phase(e),a=310+59*S(t*.00715)+28*S(t*.01188)+11*P(t*.0275)+27*(te(t*.0038)-.5),n=263+56*S(.0063*t)+37*S(t*.0121+.42)+16*P(t*.028)+3.4*S(.061*t)+1.28*S(.126*t)+5.3*(te(t*.028)-.5);if(this.mode==="sky")return a;if(this.mode==="trail")return n;if(this.mode==="surf")return .18;if(this.mode==="coast"||o<10840||o>=31700){let c=o;if(this.mode==="coast"&&(c=re(e,uo),c>10600&&c<32300)){const h=133+62*S(.0024*t-.4)+39*S(t*.0043)+11*P(.012*t),p=D(10600,11400,c)*(1-D(31300,32300,c));if(p===1)return h;const d=li(c),u=(4.4*S(t*.0215+.52)+1.32*P(.049*t)+.37*S(.081*t)+10.8*S(t*.0088)+38*(te(t*.0027)-.5))*D(2.5,64,d);return B(G(2.18,d+u),h,p)}const f=li(c),l=(4.4*S(t*.0215+.52)+1.32*P(.049*t)+.37*S(.081*t)+10.8*S(t*.0088)+38*(te(t*.0027)-.5))*D(2.5,64,f),i=G(.18,f+l);return o>=31700&&this.mode==="voyage"?B(n,i,D(31700,32300,o)):i}if(o<16734)return .18;const r=D(16734,17257,o);return B(B(.18,a,r),n,D(24300,24600,o))}sample(e,t=!0){const o=this.phase(e),a=D(10755,10827,o)*(1-D(16737,16837,o)),n=D(16729,16830,o)*(1-D(24529,24615,o)),r=D(24470,24590,o)*(1-D(32100,32388,o)),c=D(10350,10840,o)*(1-D(31700,32400,o)),f=B(3.07+.186*S(e*.0065),1.606+.23*S(e*.014),r),l=o>=32300?4:+(o>=10800)+ +(o>=16800)+ +(o>=24600),i=this.x(e),h=this.y(e),p={s:e,p:o,x:i,y:h,ch:l,surf:a,air:n,trail:r,seaReach:c,width:f,fastCoast:l===0||l===4,water:U(a+n)};if(t){const d=(this.x(e+1)-this.x(e-1))*.5,u=(this.y(e+1)-this.y(e-1))*.5,m=(this.x(e-3)+this.x(e+3)-2*i)/(9*(1+d*d)**1.5);Object.assign(p,{dx:d,dy:u,curvature:m,yaw:-Math.atan(d),pitch:Math.atan(u/Math.hypot(d,1)),bank:U(-m*4.9,-.159,.159),metric:Math.hypot(d,u,1)})}return p}ground(e,t){const o=J(t),a=t<0?-1:1,n=G(o-e.width,0),r=e.s+this.offset,c=B(t<0?.57:-.71,-.78,e.trail),f=S(r*.092+t*.23)+S(r*.217-t*.75)*.32+P(r*.318+t*1.54)*.19,l=D(0,6,n),i=c*n*(.76+.32*S(.031*r+.06*o)+.12*f)+.39*f,h=D(0,1,e.water),p=B(-1.6+S(r*.1)*.24,4.6,D(40,8,n)),d=B(e.y-.19+i*l+Z(1,n)*.06*f+e.bank*U(t,-e.width,e.width),p-6,h),u=a>0?B(1,0,D(27,166,n)):1;return B(-4,d,u)}gate(e){const t=e*66+52,o=this.sample(t),a=(he(e+14+this.seed*107)*2-1)*B(1.8,.78,o.trail);return{...o,lane:a,i:e}}}const Na=[.239,1.014,-.503],Ba=[.265,.913,-.52];function k1(s,e){const[t,o,a]=s?Na:Ba;return new Ce(e*t,o,a)}const fi=(s,e)=>Math.atan2(S(e-s),P(e-s));class S1{constructor(){this.last=-2}position(e,t,o,a,n){const{s:r,r:c,route:f,speed:l,crank:i,lean:h}=o,p=D(.3,21,l),d=a-this.last,u=d>0&&d<.19&&Math.abs(r-this.station)<.13+d*(l*1.81+4)&&c.snow===this.snow&&n===this.reduce;this.last=a,this.station=r,this.snow=c.snow,this.reduce=n;const m=(X,se,ie)=>u?Be(X,se,ie,d):se,g=Math.min(1,o.rpm/64)*Math.min(1,o.watts/Math.max(65,o.reference)),v=(n?0:1)*D(.5,7,l),x=u?U((this.speed-l)/d,-3.8,5.8):0;this.speed=l;const w=Math.max(o.braking?.52:0,x/5.8);this.brace=m(this.brace,Math.max(0,w),9);const b=f.sample(c.p+1.79+l*.18,!0,!0),y=f.sample(c.p+5.6+l*.5,!0,!0),k=fi(c.yaw,b.yaw),z=fi(c.yaw,y.yaw),M=U(.419*k+.108*z,-.247,.247),C=U((y.pitch-c.pitch)*.34,-.052,.052);this.yaw=m(this.yaw,M,20),this.pitch=m(this.pitch,C,14);const R=h+c.bank;this.bank=m(this.bank,R,12.5);const A=S(r*1.867+.65*S(r*.31))*.00148+S(r*.804)*.00209+P(r*3.51)*79e-5,F=v*(.024*S(i)*g+.0065*S(r*.277)+.0054*P(r*.118)),T=v*(A+.0056*g*S(i*2+.27)+.003*P(r*.136)),V=v*this.brace,L=o.watts/Math.max(65,o.reference);this.push=m(this.push,D(1.08,2.67,L)*D(26,71,o.rpm),4.12);const N=v*this.push,Q=D(.263,.683,Math.abs(this.bank))*(c.snow?.44:1),Y=(c.snow?1.323:1.283)-.023*p*v+.017*Q+.037*N,I=(c.snow?-.186:-.148)+.008*V-.022*v*p-.038*Q-.103*N,_=(.044+.124*Q)*this.bank+F-.026*v*S(r*.102)+.043*N*S(i-.57);e.position.set(_,Y+T+.009*V,I).applyQuaternion(t.quaternion).add(t.position);const $=v*A,ee=(n?.031:.153)*this.bank-.118*F+.54*$+.026*N*S(i-.14),O=(c.snow?-.135:-.106)+.013*p*v-.014*V+.008*Q-.066*N;e.rotation.set(c.pitch+O+v*this.pitch+.49*T-.24*$,c.yaw+this.yaw*(n?.46:1-.28*Q)-o.steer*.028-.102*F,ee,"YXZ"),e.fov=B(75.7,80.33,p*v)+(e.aspect<1.16?6.8:0)}}class z1{constructor(){this.ready=new Map,this.clear()}clear(){this.ready.clear(),this.pending=null,this.build=null,this.key=null,this.wait=0}plan(e,t,o,a){this.clear(),this.key=e,this.pending=Array.from({length:o-t+1},(n,r)=>t+r),this.build=a}step(e){if(!this.pending?.length||(this.wait-=e,this.wait>0))return;const t=this.pending.shift(),o=this.build(t);o&&this.ready.set(t,o),this.wait=.033,this.pending.length||(this.build=null)}take(e,t){if(this.key!==e)return;const o=this.ready.get(t);return this.ready.delete(t),o}}async function M1(s){const e=new Uint8Array(s),t=e[0]===80&&e[1]===76&&e[2]===49;if(!t&&(e[0]!==31||e[1]!==139))return s;if(t&&(e.length<10||![1,4].includes(e[3])))throw Error("Invalid packed field");const o=new Blob([e.subarray(t?8:0)]),a=await new Response(o.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();if(!t)return a;const n=e[3],r=new DataView(s).getUint32(4,!0);if(a.byteLength!==r||r%n||!r)throw Error("Invalid field length");const c=new Uint8Array(a),f=new Uint8Array(r);for(let l=0;l<n;l++){let i=0,h=l*(r/n);for(let p=l;p<r;p+=n)i=i+c[h++]&255,f[p]=i}return f.buffer}async function Lo(s){const e=jt(s);Ks.itemStart(e);try{const t=await fetch(e);if(!t.ok)throw Error(s+" "+t.status);return await M1(await t.arrayBuffer())}finally{Ks.itemEnd(e)}}const _a=`
  uniform sampler2D footprints;
  uniform float traceOrigin;
  vec4 contactAt(float metresAhead){
    float id=clamp(metresAhead*4.+traceOrigin,.0,254.9999);
    int i=int(id);
    return mix(texelFetch(footprints,ivec2(i,0),0),texelFetch(footprints,ivec2(i+1,0),0),fract(id));
  }
`;class Lc{constructor(){this.memory=new Float32Array(256*4),this.data=new Float32Array(256*4),this.map=new bt(this.data,256,1,Dt,vn),this.origin={value:128},this.uniforms={footprints:{value:this.map},traceOrigin:this.origin},this.last=[null,null]}record(e,t,o){const a=t.s*4,n=t.lane,r=o?1-D(.015,.22,t.flying||0):0,c=e*2,f=this.last[e],l=(i,h,p)=>{const d=(i&255)*4+c;this.memory[d]=h,this.memory[d+1]=p};if(!f||f.visible!==o||a<f.at||a-f.at>62)for(let i=0;i<256;i++)l(i,n,r);else for(let i=W(f.at)+1;i<=W(a);i++){const h=U((i-f.at)/(a-f.at));l(i,B(f.offset,n,h),B(f.load,r,h))}l(W(a)+1,n,r),this.last[e]={at:a,offset:n,load:r,visible:o}}update(e){this.record(0,e,!0),this.record(1,e.guide,e.companion!==!1);const t=e.s*4,o=W(t)-128&255,a=o*4;this.origin.value=128+t-W(t),this.data.set(this.memory.subarray(a),0),this.data.set(this.memory.subarray(0,a),this.memory.length-a),this.map.needsUpdate=!0}}const Ic=_a+`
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
`,C1=Ic+`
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
}`,D1=`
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
}`;function T1(s,e,t){const n=[],r=[],c=[];for(const p of[0,1,2])for(const d of[-1,1])for(let u=0;u<=59;u++)for(let m=0;m<=14;m++){const g=r.length;u&&m&&c.push(g-14-2,g-14-1,g-1,g-1,g-14-1,g),n.push(-1.15+2.26*u/59,m/14,d),r.push(p)}const f=new ze;f.setAttribute("position",new Se(n,3)),f.setAttribute("guide",new Se(r,1)),f.setIndex(c);const l=new Qe({uniforms:e,defines:{BREAK_START:t},transparent:!0,depthWrite:!1,side:ce,forceSinglePass:!0,vertexShader:s+C1,fragmentShader:D1}),i=new Me(f,l),h=826*6*2;return i.userData.stride=h,i.frustumCulled=!1,i.renderOrder=6,i}const A1=Ic+`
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
`,R1=`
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
`;function F1(s,e,t=0){const o=be(4718),a=5832,n=8200,r=11180,c=new Float32Array(r*3),f=new Float32Array(r*4);for(let p=0;p<r;p++){c[p*3]=p<a?0:p<n?1:2,c[p*3+1]=p%2?1:-1,c[p*3+2]=p%(p<n?7:5)===0?1:0;for(let d=0;d<4;d++)f[4*p+d]=o()}const l=new ze;l.setAttribute("position",new ve(c,3)),l.setAttribute("randoms",new ve(f,4));const i=new Qe({uniforms:e,defines:{BREAK_START:t},transparent:!0,depthWrite:!1,vertexShader:s+A1,fragmentShader:R1}),h=new ks(l,i);return h.userData.fans=T1(s,e,t),h.add(h.userData.fans),h.userData.count={rider:a,two:n,num:r},h.frustumCulled=!1,h.renderOrder=7,h}const To=(s,e)=>re(s+e*.5,e)-e*.5;function P1(s,e){s.set(To(-e,K*1e3),To(-e,2e3),To(-e,32768))}function U1(s,e){s.set(To(e,K*1e3),To(e,1e3),To(-e*2.43,2e3),To(e*.376,2e3))}const jc=`
vec3 packetWave(vec2 p,float t,float grid,vec2 k,float omega,vec2 envelope,
                float beat,float offset,float amplitude){
  float wave=length(k)*grid;
  float cut=1.-smoothstep(.58,1.63,wave);
  float sharp=.246*(1.-smoothstep(.24,.86,wave));
  float a=dot(p,k)+omega*t+offset;
  float b=dot(p,envelope)+beat*t;
  float shape=sin(a)-sharp*cos(2.*a);
  float height=.761+.242*cos(b);
  vec2 slope=k*(cos(a)+sharp*2.*sin(2.*a))*height-.242*envelope*sin(b)*shape;
  return vec3(height*shape,slope)*(amplitude*cut);
}
vec3 crossSwell(vec2 point,float clock,float grid){
  vec3 wave=packetWave(point,clock,grid,vec2(.078,.034),.913,
                       vec2(.028,.019),.176,1.87,.83);
  wave+=packetWave(point,clock,grid,vec2(.142,-.063),1.234,
                   vec2(.069,-.041),.316,.93,.779);
  wave+=packetWave(point,clock,grid,vec2(.161,.163),1.499,
                   vec2(.039,.083),.271,3.28,.411);
  return wave;
}`,Qc=`
float plungingAngle(float angle){
  float x=max(0.,angle-2.49);
  float fall=1.612*(1.-exp(-x*(.62035+1.725*x)));
  return angle-x+fall+.331*smoothstep(3.65,5.88,angle);
}`,Gc=`
uniform vec3 waterPhase;
uniform vec4 waterClock;
uniform sampler2D polarMap;
uniform float seaDetail;
// Foam filaments, entrained air, refracted sun, large vortices.
// Generated by tools/polarSea.cpp. Use complete turns across waterPhase
// and waterClock so an endless ride never tears the advancing film.
vec4 polar(vec2 uv){return texture2D(polarMap,uv);}
// The seafloor uses non-periodic noise. In the last 512 m of each end,
// sample both sides of the join with matching weights and tangents.
vec2 seaFloor(vec2 p){
  return vec2(p.x,mod(p.y+waterPhase.z-waterPhase.y+16384.,32768.)-16384.);
}
float overlap(vec2 p){return .5*smoothstep(15872.,16384.,abs(p.y));}
vec2 opposite(vec2 p){return vec2(p.x,p.y-sign(p.y)*32768.);}
float shallows(vec2 p){return noise(p*.0028)+.15*noise(p*.013);}
vec4 seaNoise(vec2 p){return texture2D(waterMap,p);}
vec2 chop(vec2 p){
  return seaNoise(p*.0155+waterClock.y*vec2(.009,.018)).xy+
         seaNoise(p.yx*.042-waterClock.y*vec2(.015,.021)).xy*.54+
         seaNoise(p*.127+waterClock.y*vec2(.03,-.052)).xy*.23-vec2(.885);
}
vec3 surfWater(vec2 st,vec3 V,float dist,vec3 facing,float heightY){
  vec2 q=chop(st);
  vec3 N=normalize(facing);
  float distant=smoothstep(73.,641.,dist);
  vec2 tidal=vec2(.0045*st.x+.002*st.y,.006*st.y-.0015*st.x);
  vec4 longWave=seaNoise(tidal+waterClock.y*vec2(.002,-.009));
  vec4 shore=polar(tidal.yx*2.+waterClock.y*vec2(.009,.006));
  vec4 line=seaNoise(st*.034+vec2(.02,.015)*waterClock.y);
  float breeze=smoothstep(.14,.73,.48*longWave.b+.27*shore.g+.25*longWave.r);
  vec2 wind=(longWave.rg-.5)*(.21+.17*breeze);
  N=normalize(N+vec3(wind.x,0.,wind.y)+vec3(q.x,0.,q.y)*mix(.443,.139,distant));
  float view=sat(dot(V,N));
  float grazing=pow(1.-view,4.72);
  vec3 reflected=reflect(-V,N);
  float exposed=smoothstep(-.17,.136,reflected.y);
  vec3 R=skyBase(vec3(reflected.x,abs(reflected.y),reflected.z));
  R=mix(vec3(.037,.094,.137),min(vec3(1.7),R),.39+.61*exposed);
  float glint=sat(dot(reflected,sun));
  float cap=pow(glint,216.);
  float glimmer=pow(glint,1730.);
  vec2 bedUV=seaFloor(st);
  float depth=shallows(bedUV);
  float fade=overlap(bedUV);
  if(fade>0.)depth=mix(depth,shallows(opposite(bedUV)),fade);
  float aqua=smoothstep(.27,.88,depth+.13*(shore.a-.5))*(1.-smoothstep(165.,843.,dist));
  float light=.78+.27*dot(N,sun);
  vec3 deep=mix(vec3(.002,.033,.083),vec3(.006,.079,.136),breeze);
  vec3 shoal=mix(vec3(.01,.268,.309),vec3(.036,.414,.394),longWave.b);
  vec3 base=mix(deep,shoal,aqua*aqua);
  base*=light*(.712+.56*line.b);
  if(seaDetail>.5&&dist<131.){
    vec2 floorUV=st+refract(-V,N,.75).xz*4.8;
    vec4 sand=polar(floorUV*.059+vec2(.009,-.016)*waterClock.y);
    float coral=smoothstep(.21,.76,.71*shore.g+.29*sand.a);
    float visible=aqua*smoothstep(.17,.73,V.y)*(1.-smoothstep(29.,131.,dist));
    base+=mix(vec3(.035,.185,.146),vec3(.002,.035,.038),coral)*sand.b*visible;
  }
  base*=1.-evening*.26;
  base*=mix(vec3(1.),vec3(.731,.469,.67),gold*(1.-.49*air));
  base*=mix(vec3(1.),vec3(.74,.71,.81),marine*(1.-.54*air));
  vec3 sea=mix(base,R*vec3(.49,.64,.76),.024+(.49+.153*distant)*grazing);
  sea+=lightTint*(1.67*cap+7.68*glimmer)*(.61+.62*longWave.r)*(1.-.63*distant)*(1.-.93*marine);
  // A packet rises above neighbouring facets before wind strips its top.
  float steep=.45*longWave.g+.36*line.b+.19*shore.a;
  float capMask=smoothstep(.641-.036*marine,.844,steep+.064*breeze);
  float aerated=smoothstep(.28,.755,.43*shore.r+.39*line.a+.18*longWave.a);
  float foam=capMask*(.12+.68*aerated)*(.32+.46*breeze+.32*marine);
  foam+=.39*smoothstep(.66,.89,line.b)*smoothstep(.064,.2,heightY+.041*q.x);
  vec3 white=vec3(.81,1.02,1.11)*(.41+.67*light);
  white*=mix(vec3(1.),vec3(1.1,.621,.337),gold)*(1.-.39*marine);
  sea=mix(sea,white,sat(foam));
  sea=mix(sea,horizon*vec3(.46,.68,.89),1.-exp(-dist*.000217));
  return sea;
}
`,E1=`
struct Throw{
  vec3 start;
  vec2 speed;
  float duration;
  float splash;
  float wind;
  vec2 lag;
  float impactX;
};
Throw release(Cross r,vec3 start){
  float z=r.z+waterPhase.x,t=waterClock.x;
  float wind=.5+.213*sin(.635*z+1.27*t)+.136*sin(1.41*z-.61*t)+.129*sin(.257*z-.327*t);
  vec2 tangent=normalize(vec2(r.width*cos(r.span)+r.shift*sin(r.span),
                                  max(.01,r.radius)*sin(r.span)));
  float lip=smoothstep(2.13,3.68,r.span);
  vec2 speed=vec2(-.69-7.51*lip*max(.03,-tangent.x),-.33-5.95*max(.0,-tangent.y));
  float spent=smoothstep(3.15,4.42,r.span);
  speed.y-=spent*(.64+.54*r.packet.z);
  float deep=smoothstep(2.81,3.67,r.span);
  float height=max(.04,start.y-r.tide);
  float rain=mix(.113+.782*wind*wind,height+.31,deep);
  float duration=(sqrt(speed.y*speed.y+19.62*rain)+speed.y)/9.81;
  // A pitching lip overtakes the trough. Bound its run-out by the
  // height of the set to keep the plunging edge over open water.
  float runout=13.87+.67*r.packet.x+.517*r.packet.y+.318*r.packet.z;
  float along=(r.x-runout-start.x)*(.536+1./max(.49,duration));
  float releaseSpeed=.5*(along+speed.x-length(vec2(.71,along-speed.x)));
  speed.x=mix(speed.x,max(-16.8,releaseSpeed),smoothstep(2.88,3.42,r.span));
  float entering=smoothstep(3.11,3.79,r.span);
  float landed=smoothstep(3.02,3.79,r.prior);
  float splash=mix(entering,landed,.641);
  vec2 lag=arc(r,r.prior)-arc(r,r.span);
  lag=lag/(1.+abs(lag)*vec2(.24,.36));
  float reached=start.x+speed.x*duration/(1.+.536*duration);
  float impact=mix(r.x-runout,reached,smoothstep(3.26,3.71,r.span));
  return Throw(start,speed,duration,splash,wind,lag,impact);
}
// Smooth footprint on the trough. The small-scale folds of an
// airborne sheet do not survive the shock at the foot of the fall.
Throw bulkRelease(Cross r){
  return release(r,vec3(arc(r,r.span)+vec2(r.x,0.),r.z));
}
float landX(Throw c){
  return c.impactX+.36*(c.wind-.5);
}
vec3 curtain(Throw c,float f){
  float time=c.duration*f;
  vec2 delta=c.speed*time-vec2(0.,4.905*time*time);
  // The pitching edge slows laterally as it breaks up in the wind.
  delta.x/=1.+.536*time;
  // Water partway through its fall left a different crest position.
  // The impact line already contains the final displacement.
  delta+=c.lag*(min(1.,time/.79)*(1.-f)*1.12);
  #ifdef SHEET_DEPTH
  return c.start+vec3(delta,0.);
  #else
  float z=c.start.z+waterPhase.x;
  float flutter=.12*sin(1.89*z+2.71*waterClock.x-3.4*time)+.052*sin(5.43*z-5.06*waterClock.x+6.08*f);
  float gust=sin(2.162*z+waterClock.x*3.81-3.62*time+.61*flutter);
  float turbulence=sin(z*5.441-3.24*waterClock.x+2.3*gust+7.1*f);
  delta.x+=(flutter+.204*gust+.118*turbulence)*f+.43*(c.wind-.5)*f*f;
  delta.y+=.64*f*(1.-f)*turbulence;
  return c.start+vec3(delta,.139*f*sin(.827*z+1.282*waterClock.x+1.11*gust));
  #endif
}
`,hi=`
uniform vec3 board;
varying vec4 emitter;
varying vec4 run;
varying vec3 at;
void main(){
  Cross r=readRow(int(position.y));
  float f=position.x,layer=position.z;
  float s=r.z+waterPhase.y,t=r.z+waterPhase.x;
  float now=waterClock.x;
  Throw c=release(r,shape(r,1.));
  float raw=smoothstep(.49,.92,r.surf);
  float alpha=raw;
  float flight=f;
  vec3 p;
  float breeze=.49+.23*sin(t*1.74+now*2.61)+.137*sin(t*.88-now*1.39)+.11*sin(t*3.89-now*2.04);
  if(layer<.5){
    #ifdef SHEET_DEPTH
    // Trace the bulk of the sheet for the camera. Its transient folds
    // should not cast deep contact shadows on overlapping mist particles.
    vec3 root=vec3(arc(r,r.span)+vec2(r.x,0.),r.z);
    c=release(r,mix(c.start,root,smoothstep(0.,.36,f)));
    #endif
    p=curtain(c,f);
    flight=c.duration*f;
    float earlier=mix(r.span,r.prior,min(1.,flight/.79));
    float pressure=smoothstep(2.37,3.21,earlier);
    alpha*=smoothstep(1.51,2.61,r.span)*(1.-smoothstep(.31+.26*pressure,.54+.58*pressure,f));
  }else if(layer>2.5){
    // A low-pressure side of the jet peels into slender, independently
    // accelerating fingers. The air between them catches the sun.
    float gust=sin(2.67*t+.47*now+1.19*sin(.81*t-1.924*now));
    float reach=.29+.48*breeze+.16*c.wind+.091*gust;
    float theta=f*reach;
    p=curtain(c,theta);
    float force=smoothstep(0.,.3,f)*(.38+.78*breeze+.26*c.wind);
    float kick=.53+.24*gust+.28*sin(3.37*t+2.14*now+2.71*f);
    p.xy+=force*vec2(.23+.63*theta,-kick*(.157+1.37*theta));
    p.z+=force*.273*sin(2.39*t+3.17*now-2.21*f);
    flight=theta*c.duration;
    alpha*=smoothstep(1.87,2.63,r.span)*smoothstep(.0,.227,f)*
           (1.-smoothstep(.36,.99,f))*(.59+.64*breeze);
  }else{
    // Two curved fans on opposite sides of the impact line. Mist right
    // above the surface is dense and shadowed. High plumes break apart.
    float wing=layer<1.5?-1.:1.;
    p=vec3(landX(bulkRelease(r)),0.,r.z);
    float strike=smoothstep(.12,.87,c.splash);
    float surge=sin(.74*t+now*2.13+1.59*sin(.41*t-now*.817)+1.73*wing);
    float direction=wing*(.37+f*(.99+.46*c.wind))+.131*breeze;
    p.x+=direction+f*.314*surge;
    float height=1.38+1.86*c.wind+1.93*breeze+1.16*r.crash;
    height+=.921*surge+.26*sin(2.91*t-3.751*now+2.*f);
    p.y=r.tide-.36+height*f*(1.38-.411*f)*(.67+.36*strike);
    p.z+=f*(.23+.14*wing+.28*c.wind+.28*surge);
    alpha*=c.splash;
  }
  float d=length(cameraPosition-p);
  alpha*=1.-smoothstep(43.,83.,d);
  alpha*=1.-smoothstep(13.,27.,r.z-board.z);
  alpha*=smoothstep(.53,2.16,d);
  at=p;
  run=vec4(s,f,flight,layer);
  emitter=vec4(alpha,c.wind,smoothstep(2.69,3.34,r.span),c.splash);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,Oc=`
vec4 jetFilm(float s,float f,float age,float plunge,vec3 V){
  float t=waterClock.y;
  vec2 bodyUV=vec2(.019*s+.003*t,.113*(age-t)+.023*f);
  vec4 tide=texture2D(polarMap,bodyUV);
  vec2 slip=.035*(tide.ag-.5);
  vec2 spool=vec2(s*.068+.006*t,.074*f+.219*age-.236*t)+slip;
  vec4 broad=texture2D(polarMap,spool);
  vec2 streak=vec2(s*.193-.012*t,.141*f+.519*age-.594*t)+.043*(broad.ga-.5);
  vec4 thin=texture2D(polarMap,streak+slip);
  vec4 rope=texture2D(waterMap,streak*vec2(2.,1.5)+.019*(thin.ag-.5)+.027*(broad.ga-.5));
  vec4 micro=texture2D(polarMap,streak*vec2(3.,4.)+.112*(thin.ga-.5)+t*vec2(.009,-.05));
  float clear=smoothstep(.254,.757,.48*tide.a+.21*broad.g+.31*broad.a);
  float air=smoothstep(.23,.79,.37*broad.g+.22*broad.a+.23*thin.a+.18*micro.g);
  float sheet=.59*thin.a+.24*broad.g+.17*rope.b;
  float sweep=smoothstep(.172,.812,.43*sheet+.31*broad.a+.26*tide.g);
  float stringer=smoothstep(.327,.755,.49*thin.r+.31*rope.b+.2*micro.r);
  float body=.38*tide.g+.41*broad.a+.21*thin.g;
  float ends=smoothstep(.13,.843,.54*sheet+.46*body);
  float turbulence=.487*plunge*f*f;
  float edge=.17*thin.g+.29*air+.38*sweep+.18*rope.r;
  float torn=1.-smoothstep(.12+.31*ends,.33+.66*ends,f);
  float thick=smoothstep(.07,.77,.66*body+.34*sheet+.19*stringer-.13*f);
  float holes=smoothstep(.073,.33,body+.13*thin.r-.067*f);
  float opacity=mix(torn,.841+.16*thick,plunge)*(.91+.093*thick+.06*air);
  opacity=mix(1.,opacity*holes,smoothstep(.016,.46,f));
  opacity*=1.-smoothstep(.682,.977,f);
  #ifdef SHEET_DEPTH
  return vec4(0.,0.,0.,opacity);
  #else
  float rim=pow(max(.0,dot(-V,sun)),4.);
  float flare=smoothstep(.28,.822,.62*micro.b+.22*rope.b+.16*tide.g);
  vec3 deep=mix(vec3(.003,.073,.093),vec3(.039,.293,.324),clear);
  vec3 tint=mix(lightTint,vec3(1.),.28);
  vec3 glass=deep*(.67+.71*edge+.67*flare+.43*rim);
  glass+=tint*vec3(.116,.202,.251)*rim*(.39+.61*thin.g);
  float scattered=.13+.367*air+.284*edge+.197*micro.g;
  vec3 foam=mix(vec3(.071,.182,.219),vec3(1.17,1.26,1.31),smoothstep(.18,.781,scattered));
  float ribbon=smoothstep(.316,.984,.147*micro.r+.28*thin.g+.157*sweep+
                     .22*air+.41*stringer+turbulence-.124*clear);
  vec3 scatter=mix(glass,foam,ribbon);
  scatter*=.614+.317*tide.a+.31*air;
  float back=.176+.413*air+.91*rim;
  scatter+=tint*back*(.391*flare+.201*stringer)*(.43+.67*air);
  return vec4(scatter,opacity);
  #endif
}
vec3 sprayLight(vec3 colour,vec3 V,float a){
  float rim=pow(max(dot(-V,sun),0.),6.);
  colour+=lightTint*(.53*rim+.024)*(.46+.54*a);
  vec3 lowSun=colour*vec3(.861,.407,.351)+vec3(.36,.207,.133)*colour.g;
  return mix(colour,lowSun,gold)*(1.-.33*marine);
}`,di=`
uniform float gold,marine,seaDetail;
uniform vec3 sun,lightTint;
uniform vec4 waterClock;
uniform sampler2D polarMap;
uniform sampler2D waterMap;
varying vec4 emitter;
varying vec4 run;
varying vec3 at;
${Oc}
// The turbulent fan is thickest at the break and thins as the air
// rises. Integrate a short path through it along the camera and sample
// another point towards the sun for the cast shadow at each depth.
vec4 mistVolume(vec3 V,vec2 warp,float tuft,float soft){
  float z=run.x,f=run.y,t=waterClock.y;
  vec3 p=vec3(at.xy,z);
  float thickness=1.54*(1.-.57*f)*(.71+.68*tuft);
  float spread=thickness/(.71+.33*abs(V.x));
  float lengthStep=spread*.25;
  float transmittance=1.;
  vec3 scattered=vec3(0.);
  vec2 drift=warp*.064+vec2(-.083,-.179)*t;
  float incident=pow(max(dot(-V,sun),.0),4.);
  float air=soft*smoothstep(.019,.19,f);
  vec3 ray=V*lengthStep;
  for(int i=0;i<4;i++){
    vec3 sampleAt=p+(1.51-float(i))*ray;
    vec2 uv=vec2(.093*sampleAt.z+.048*sampleAt.x,.084*sampleAt.y-.029*sampleAt.z)+drift;
    vec4 cloud=texture2D(polarMap,uv);
    vec2 rayUV=vec2(.093*sun.z+.048*sun.x,.084*sun.y-.029*sun.z);
    float shadow=texture2D(polarMap,uv+.37*rayUV).a;
    vec2 strand=vec2(.221*sampleAt.x-.113*sampleAt.z,.286*sampleAt.y+.157*sampleAt.z);
    vec4 swirl=texture2D(polarMap,strand+vec2(.093,-.467)*t+.056*(cloud.ag-.5));
    float water=.42*cloud.a+.18*cloud.g+.22*swirl.g+.18*swirl.a;
    float density=smoothstep(.318,.771,water+.184*tuft-.181*f);
    float extinction=air*density*lengthStep*4.68;
    float beam=exp(-1.59*shadow*(.67+air-.42*f));
    float edge=smoothstep(.334,.712,.51*swirl.r+.28*cloud.r+.21*swirl.g);
    float radiance=.057+.183*f+.377*edge+1.21*beam*beam+.43*incident;
    vec3 scatter=vec3(.69,.831,.925)*radiance+vec3(.022,.066,.076)*(1.-beam);
    float attenuation=exp(-extinction);
    scattered+=transmittance*(1.-attenuation)*scatter;
    transmittance*=attenuation;
  }
  return vec4(scattered/max(.001,1.-transmittance),1.-transmittance);
}
void main(){
  if(emitter.x<.002)discard;
  float s=run.x,f=run.y,layer=run.w;
  float t=waterClock.y;
  float elevation=emitter.y;
  vec3 V=normalize(cameraPosition-at);
  float a=emitter.x;
  vec3 colour;
  if(layer<.5){
    vec4 film=jetFilm(s,f,run.z,emitter.w,V);
    a*=film.a;
    #ifdef SHEET_DEPTH
    if(a*emitter.z<.153)discard;
    gl_FragColor=vec4(0.);
    return;
    #endif
    colour=film.rgb;
  }else if(layer>2.5){
    float age=run.z;
    vec2 uv=vec2(.123*s+.026*t,.27*age+.137*f-.396*t);
    vec4 strand=texture2D(polarMap,uv);
    vec4 rope=texture2D(polarMap,uv*vec2(2.5,2.)+.047*(strand.ga-.5));
    vec4 drops=texture2D(polarMap,uv.yx*vec2(4.,6.)+.07*(rope.ga-.5));
    float fibre=.21*strand.r+.24*strand.g+.21*rope.g+.19*rope.r+.15*drops.r;
    float decay=smoothstep(.347,.714,fibre-.217*f);
    a*=decay;
    float scatter=.32*rope.g+.23*strand.g+.21*drops.r+.24*strand.a;
    colour=mix(vec3(.047,.25,.266),vec3(1.47,1.59,1.61),smoothstep(.26,.784,scatter));
  }else{
    // Co-moving vortices shear the low mist, tearing filaments off its
    // upper surface. Each shell occupies a different strip in world space.
    vec2 material=vec2(.089*s+.273*layer,.283*f-.046*s+.31*layer)+t*vec2(-.054,-.171);
    vec4 cloud=texture2D(polarMap,material);
    vec4 lace=texture2D(polarMap,2.*material+.11*(cloud.ga-.5)+vec2(.023,-.079)*t);
    float air=.56*cloud.a+.29*cloud.g+.15*lace.g;
    float grain=.33*lace.g+.42*cloud.g+.25*lace.r;
    float tuft=smoothstep(.19,.8,.73*air+.27*grain+.096*(elevation-.5));
    float soft=1.-smoothstep(.029+.157*tuft,.486+.51*tuft,f);
    float shade=.45*grain+.43*air+.12*f;
    float opacity=soft*(1.18+2.46*tuft+.99*grain)*(1.-.76*f)*smoothstep(.037,.218,f);
    colour=mix(vec3(.114,.282,.314),vec3(1.36,1.44,1.59),smoothstep(.208,.676,shade));
    float density=1.-exp(-opacity);
    if(seaDetail>.5){
      vec4 mist=mistVolume(V,cloud.ag-.5,tuft,soft);
      density=mix(density,mist.a,.83);
      colour=mix(colour,mist.xyz,.761);
    }
    a*=density*(.74+.26*tuft);
  }
  if(a<.003)discard;
  colour=sprayLight(colour,V,a);
  gl_FragColor=vec4(colour,min(.985,a));
}`;function V1(s,e,t){const o=[],a=[];let n=0,r=0;for(const[p,d]of[[0,16],[2,8],[1,8],[3,12]]){for(let u=1;u<=560;u++)for(let m=0;m<=d;m++){const g=o.length/3;u>1&&m&&a.push(g-d-2,g-d-1,g-1,g-1,g-d-1,g),o.push(m/d,t+u,p)}p===0&&(r=a.length),p===2&&(n=a.length)}const c=new ze;c.setAttribute("position",new Se(o,3)),c.setIndex(a);const f=new Qe({uniforms:e,vertexShader:s+hi,fragmentShader:di,transparent:!0,depthWrite:!1,side:ce,forceSinglePass:!0}),l=new Me(c,f);l.frustumCulled=!1,l.renderOrder=3,l.userData.economy=n;const i=new ze;i.setAttribute("position",c.attributes.position),i.setIndex(c.index),i.setDrawRange(0,r);const h=new Me(i,new Qe({defines:{SHEET_DEPTH:1},uniforms:e,vertexShader:s+hi,fragmentShader:di,side:ce,transparent:!0,forceSinglePass:!0,depthWrite:!0,colorWrite:!1}));return h.frustumCulled=!1,h.renderOrder=12,l.add(h),l}const N1=`
attribute vec4 seed;
uniform float pixels,seaDetail;
uniform vec3 board,sun;
varying vec4 data;
varying vec4 motion;
varying vec2 offset;
void main(){
  Cross r=readRow(int(position.y));
  float z=r.z+waterPhase.x,t=waterClock.x;
  float world=r.z+waterPhase.y;
  float wind=1.-step(.248,seed.z);
  float lip=step(.248,seed.z)*(1.-step(.673,seed.z));
  float surf=step(.673,seed.z);
  float cloud=step(.764-.124*wind,seed.y);
  float raw=smoothstep(.48,.92,r.surf);
  Throw c=release(r,shape(r,1.));
  float alpha=raw*(wind+lip+surf*c.splash);
  if(alpha<.002||seed.w>.64+.37*seaDetail){
    gl_PointSize=1.;gl_Position=vec4(2.,2.,2.,1.);return;
  }
  // Re-use the small seed group at each world row with a different phase.
  // Rates span whole cycles of the 1,000 s clock, even after a long ride.
  float jitter=sin(.917*z+84.64*seed.z+1.18*sin(1.117*z+47.19*seed.x));
  float angle=6.283185*fract(seed.y+world*.151+.31*jitter);
  float along=cos(angle),f=sin(angle);
  float rate=.732+round(seed.w*1324.)*.001;
  float u=fract(seed.x+waterClock.y*rate+world*.237+.48*jitter);
  float age=u/rate;
  float gust=.5+.29*sin(z*.359+t*1.16)+.16*sin(z*.91-t*.581);
  float launch=clamp(.29+.42*c.wind+.46*gust,.08,1.13);
  float burst=smoothstep(.24,.83,.49+.216*sin(.347*z-1.743*t)+
                         .197*sin(1.77*z+2.16*t)+.13*sin(3.51*z-3.17*t));
  float size=(.0037+.0147*seed.w*seed.w)*(.721+.962*burst);
  float diffuse=0.;
  vec3 p,v;
  if(wind>.5){
    // Loose spindrift shears off the top even when the leading edge
    // has already folded. The particles separate and catch the wind.
    // When the barrel closes, the visible crest is on the *outer*
    // surface. Emitting at the inner ceiling would form a straight
    // column of droplets down the middle of the tube.
    float overhang=clamp((r.span-3.108)/max(.001,r.span-2.61),0.,1.);
    p=shape(r,1.+.5*overhang);
    float top=p.y;
    float pressure=smoothstep(1.14,1.87,r.span);
    v=vec3(1.32+2.73*launch+1.78*f,2.39+3.23*launch+1.72*along,3.58+1.61*along);
    v.y+=.33*sin(z*.36-t*1.117);
    p+=age*v;
    p.y-=4.905*age*age;
    v.y-=9.81*age;
    alpha*=pressure*(.38+.97*launch)*(1.+.36*burst);
    alpha*=mix(1.,smoothstep(-.16,.18,p.y-top),overhang);
    diffuse=.93;
    if(cloud>.5)size=.261+.843*seed.w+.72*u;
  }else if(lip>.5&&seed.z<.377){
    // Released from the inner arc while the lip pitches, not from a
    // fixed screen position. A short flight keeps these close to the rim.
    float near=smoothstep(2.16,3.72,r.span);
    float at=1.-(.112+.112*near)*(.49+.48*f+.091*jitter);
    float phi=r.span*at;
    p=shape(r,at);
    vec2 edge=normalize(vec2(r.width*cos(phi)+r.shift*sin(phi),
                            max(.01,r.radius)*sin(phi)));
    float fall=age*.667;
    vec2 slip=edge*(2.31+4.57*seed.w+1.34*c.wind)-.391*vec2(along,f);
    vec2 inward=vec2(-edge.y,edge.x);
    v=vec3(slip+inward*(.387+1.82*launch+1.73*burst),1.21+2.49*along);
    p+=fall*v;
    p.y-=4.905*fall*fall;
    v.y-=9.81*fall;
    alpha*=.26+.94*burst;
    diffuse=.49;
    if(cloud>.5)size=.176+.43*seed.w+.37*u;
  }else if(lip>.5){
    // Separate thick and thin portions across the free surface.
    float reach=min(1.,u*(.911+.34*seed.w));
    p=curtain(c,reach);
    float drag=1.+.536*reach*c.duration;
    v=vec3(c.speed.x/(drag*drag),c.speed.y-reach*c.duration*9.81,0.);
    vec3 spread=vec3(f*1.35-.56*launch,.41+1.28*along,1.39*sin(2.*angle));
    p+=spread*(.096+u*(.37+seed.w*.52));
    p.y+=.426*u*(1.-u);
    v+=spread;
    alpha*=.52+.37*launch+.771*burst;
    diffuse=.3+reach*.21;
    if(cloud>.5)size=.186+.57*seed.w+.237*u;
  }else{
    p=vec3(landX(bulkRelease(r)),r.tide+.04,r.z);
    p.x+=.56*jitter;
    float jet=smoothstep(.62,1.,seed.x)*(1.-cloud)*(.51+1.24*burst);
    float energy=(1.92+2.78*launch+2.24*seed.w+2.32*jet)*(.68+.28*r.crash+.47*burst);
    v=vec3(3.17*f+.94*along,energy-.85*f,1.66+.42*launch+2.37*along);
    p+=age*v;
    p.y-=4.905*age*age;
    v.y-=9.81*age;
    alpha*=.92+.51*launch;
    diffuse=1.;
    if(cloud>.5)size=.227+.727*seed.w+.58*u;
  }
  p.x+=.069*f;p.z+=.117*along;
  vec4 q=viewMatrix*vec4(p,1.);
  float dist=max(.16,-q.z);
  alpha*=smoothstep(.004,.094,u)*(1.-smoothstep(.36,.99,u));
  float cutoff=mix(.405,.924,seaDetail);
  alpha*=smoothstep(.28,1.24,dist)*(1.-smoothstep(44.*cutoff,77.*cutoff,dist));
  alpha*=1.-smoothstep(13.,26.,r.z-board.z);
  alpha*=smoothstep(-.14,.127,p.y-r.tide);
  vec3 delta=mat3(viewMatrix)*v;
  vec2 dir=delta.xy+q.xy*(delta.z/dist);
  float speed=length(dir);
  float diameter=pixels*size/dist;
  float stretch=1.+min(3.67,speed*.354)*smoothstep(.52,2.3,diameter)*(1.-cloud);
  float px=diameter*stretch;
  gl_PointSize=clamp(px,1.38,mix(22.,198.,cloud));
  gl_Position=projectionMatrix*q;
  alpha*=mix(smoothstep(.179,.983,diameter),.48+.52*diffuse,cloud);
  float rim=pow(max(.0,dot(normalize(p-cameraPosition),sun)),3.46);
  float lit=clamp(.184+.36*launch+.33*along+.147*u+.31*seed.w,0.,1.);
  data=vec4(alpha,cloud,lit+.497*rim+.217*burst,u);
  motion=vec4(normalize(dir+vec2(.0001)),stretch,diffuse);
  offset=vec2(seed.x+world*.187+u*.076,seed.z+u*.114);
}`,B1=`
uniform sampler2D polarMap;
uniform float gold,marine;
varying vec4 data;
varying vec4 motion;
varying vec2 offset;
void main(){
  vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.);
  float a=data.x;
  float l=data.z;
  float d=length(p);
  if(d>.495||a<.003)discard;
  vec2 q=vec2(dot(p,motion.xy),dot(p,motion.yx*vec2(1.,-1.)));
  if(data.y>.5){
    vec4 m=texture2D(polarMap,offset+q*vec2(.196,.113));
    float air=.45*m.g+.33*m.a+.22*m.r;
    float density=smoothstep(.316,.819,air+.41*(.26-d));
    a*=smoothstep(.0,.247,.493-d)*density*(.367+.134*motion.w);
    l=.48*l+.416*air+.42*p.y;
  }else{
    float r=length(q*vec2(1.,motion.z));
    a*=.941*(1.-smoothstep(.19,.493,r));
  }
  if(a<.003)discard;
  vec3 scatter=mix(vec3(.082,.176,.221),vec3(1.44,1.57,1.65),l*l);
  scatter*=mix(vec3(1.),vec3(1.17,.62,.37),gold)*(1.-.35*marine);
  gl_FragColor=vec4(scatter,min(1.,a));
}`,L1=_a+Qc+`
varying vec3 waterAt,normalOf,tangentOf;
varying vec3 arcBasis;
varying vec4 section;
varying vec2 incoming;
varying vec4 state,wave,film;
uniform sampler2D waterMap;
uniform vec3 horizon;
uniform float zTravel,velocity;
uniform vec4 entry,splash;
uniform vec3 board,pacer;
uniform float showGuide;
uniform vec2 currentLane,hullLoad,pressure,railWidth,crab;
${Gc}
${Oc}

vec2 reef(vec2 bed,vec2 low,vec2 ripple){
  float shelf=smoothstep(.13,.81,noise(bed*.016+.083*low)+.23*noise(bed*.039)-.14);
  float sand=fbm(bed*.256+.31*ripple);
  return vec2(shelf,smoothstep(.35,.608,sand-.08*noise(bed*.76)));
}

// The first ray test fits the ellipse under the eye. A reflected ray
// inclined to its axis actually sees a different section of the wave.
// Refine its hit with that row of the simulation, including its own
// centre, rising tide, opening angle and foam. Interpolate in metres to
// avoid glints jumping between rows as a wave overtakes the observer.
uniform sampler2D trainTex;
uniform float firstZ;
vec4 reflectedRow(int column,int row,float blend){
  return mix(texelFetch(trainTex,ivec2(column,row),0),
             texelFetch(trainTex,ivec2(column,row+1),0),blend);
}
vec4 tubeBounce(vec3 R,float x,float y,float cloud){
  float r=max(wave.y,.125),w=max(arcBasis.y,.125);
  vec2 point=vec2((x-arcBasis.x-arcBasis.z*y/r)/w,y/r-1.);
  vec2 ray=vec2((R.x-arcBasis.z*R.y/r)/w,R.y/r);
  float reach=-2.*dot(point,ray)/max(.00017,dot(ray,ray));
  float travel=clamp(reach,0.,31.);
  vec2 hit=point+travel*ray;
  float angle=state.y;
  float visibility=1.;
  float distanceAlong=wave.w+travel*R.z;
  float span=clamp(.153+.046*travel,.16,1.);
  float grain=cloud;
  if(seaDetail>.5&&travel>.068&&abs(x)<23.){
    vec3 target=waterAt+travel*R;
    float address=clamp((firstZ-target.z)/.17,1.,382.99);
    int i=int(address)+BREAK_START;
    vec4 a=reflectedRow(0,i,fract(address));
    vec4 b=reflectedRow(1,i,fract(address));
    float h=max(.16,a.w),width=max(.16,b.x);
    float offset=(target.y-b.w)/h;
    vec2 arrival=vec2((target.x-a.x-a.z-b.y*offset)/width,offset-1.);
    float gap=length(arrival)-1.;
    vec2 stepAlong=vec2((R.x-b.y*R.y/h)/width,R.y/h);
    float correction=clamp(-gap/max(.064,dot(arrival,stepAlong)),-3.1,4.6);
    float influence=smoothstep(.7,3.4,travel)*(1.-smoothstep(17.,23.,abs(x)));
    hit=mix(hit,arrival+.71*correction*stepAlong,influence);
    angle=mix(angle,plungingAngle(b.z),influence);
    visibility=1.-influence*(1.-smoothstep(-.64,-.13,gap));
    distanceAlong+=R.z*correction*influence;
    vec2 textureUV=vec2(.088*distanceAlong,.297*hit.y+.035*target.x)
                 +vec2(-.017,-.106)*waterClock.y;
    vec4 foam=textureLod(polarMap,textureUV,3.11+.078*travel);
    grain=.26*cloud+.51*foam.g+.23*foam.a;
  }
  hit*=inversesqrt(max(.017,dot(hit,hit)));
  float h=sat(.5+.5*hit.y);
  float hinge=hit.y+cos(angle);
  float lid=smoothstep(-.16,.16,angle-3.141593);
  float region=mix(min(hit.x,-hinge),max(hit.x,hinge),lid);
  float extent=smoothstep(.111,1.31+2.4*span,reach)*(1.-smoothstep(13.,34.,reach));
  float coverage=extent*visibility*smoothstep(-.12-.43*span,.16+.47*span,region);
  float back=smoothstep(-.27,.69,dot(hit,sun.xy));
  float light=h*h*(.69+.67*back)*(.35+1.14*grain);
  vec3 shade=mix(vec3(.003,.029,.062),vec3(.038,.341,.287),light);
  float crest=1.-smoothstep(.0,.19+.412*span,abs(hinge));
  crest*=smoothstep(-.243,.51,(1.-2.*lid)*hit.x);
  vec3 spray=mix(vec3(.171,.31,.34),vec3(1.21,1.39,1.43),grain*grain);
  shade=mix(shade,spray,crest*(.221+.71*grain));
  shade*=mix(vec3(1.),vec3(.93,.58,.517),gold)*(1.-.22*marine);
  return vec4(shade,.884*coverage);
}
// Intersect an oblique ray with the second side of the sheet. Removing
// the shear maps the local cross section to a unit circle. A parcel
// carries its own outer radius, so the optical path changes as it folds.
vec2 flatten(vec2 ray,vec2 inv){
  float y=ray.y*inv.y;
  return vec2((ray.x-arcBasis.z*y)*inv.x,y);
}
vec2 outward(vec2 point,vec2 inv){
  float x=point.x*inv.x;
  return vec2(x,(point.y-arcBasis.z*x)*inv.y);
}
float through(vec2 point,vec2 dir,float radius){
  float a=max(.00024,dot(dir,dir));
  float b=dot(point,dir);
  return min(19.,(sqrt(b*b+a*radius)-b)/a);
}
vec3 transmission(vec3 V,vec3 N,vec3 normal,float air,float thread,float grain,float light){
  vec2 inv=1./max(vec2(.1),vec2(arcBasis.y,wave.y));
  vec2 p=normalize(section.xy);
  vec2 gradient=outward(p,inv);
  float t=waterClock.y;
  vec2 st=vec2(film.x,wave.w)+waterClock.zw;
  vec4 mass=polar(st*vec2(.009,.019)+vec2(.016,-.004)*t);
  float density=smoothstep(.214,.791,.56*mass.a+.29*mass.g+.15*thread);
  float shell=section.z*length(gradient)*(.82+.536*density);
  float radius=shell*(2.+shell);
  vec3 ray=refract(-V,N,.7502);
  vec2 ndc=flatten(ray.xy,inv);
  float path=through(p,ndc,radius);
  // Outside wavelength packets are not painted onto the inner surface.
  // Follow the refracted view, then sample the second interface there.
  vec3 hit=vec3(waterAt.x-wave.z,waterAt.y-film.z,wave.w)+ray*path;
  vec2 sheet=vec2(hit.x+.68*hit.y,hit.z-.32*hit.y);
  vec4 crest=seaNoise(sheet*vec2(.031,.055)+vec2(.037,.021)*t);
  vec4 volume=polar(sheet*vec2(.047,.098)+vec2(.093,.019)*t+.031*(crest.rg-.5));
  vec4 bubbles=polar(sheet.yx*vec2(.112,.054)+vec2(-.016,.089)*t+.046*(volume.ga-.5));
  vec2 outer=normalize(outward(p+ndc*path,inv));
  float agitation=.21*section.w+.43*(crest.g-.5)+.28*(volume.g-.5)-.36*normal.z;
  vec3 up=normalize(vec3(outer.x+.16*(crest.b-.5),outer.y+.11*(volume.a-.5),agitation));
  // Total internal reflection at the outer surface changes the view
  // from sky to suspended air below. Avoid a binary transition as the
  // normal varies within the footprint of one pixel.
  float cosine=sat(dot(ray,up));
  float eta=1.333;
  float k=1.-eta*eta*(1.-cosine*cosine);
  vec3 outRay=normalize(eta*ray+(sqrt(max(.0,k))-eta*cosine)*up);
  float width=.171+.146*p.x*p.x;
  float window=smoothstep(-width,width,k)*smoothstep(-.162,.318,outRay.y);
  float focused=smoothstep(.146,.751,.49*volume.b+.39*bubbles.b+.12*crest.b);
  float pockets=smoothstep(.303,.716,.39*volume.g+.26*volume.a+.23*bubbles.g+.12*grain);
  float foam=smoothstep(.362,.853,.53*volume.r+.31*bubbles.r+.16*crest.a);
  vec3 loss=vec3(1.317,.376,.394)+vec3(.121,.208,.196)*pockets;
  loss.x*=1.-.26*gold;
  vec3 clear=exp(-loss*path*(.73+.31*pockets+.42*foam));
  vec3 outside=cloudCeiling(vec3(outRay.x,max(.002,outRay.y),outRay.z),4.87);
  float mu=sat(dot(outRay,sun));
  float spot=.46*pow(mu,18.)+2.91*pow(mu,162.)+7.13*pow(mu,1094.);
  vec3 tint=mix(lightTint,vec3(1.),.235+.151*gold);
  vec3 backlight=min(vec3(1.71),outside)*vec3(.854,.92,.812);
  backlight+=tint*spot*light*(.383+1.14*focused)*(1.-.92*marine);
  float open=window*(1.-.47*pockets-.24*foam);
  // The sun has its own entry path to the film. Diffuse light from
  // suspended bubbles is visible even along a trapped camera ray.
  vec3 towards=normalize(.75*sun+.32*up);
  float travel=through(p,flatten(towards.xy,inv),radius);
  float exposure=smoothstep(-.24,.49,dot(up,sun));
  float glint=sat(dot(-V,sun));
  // Track the sun towards a different exit on the broken skin.
  // Ribbons of microbubbles shade clear water deeper in the wave.
  vec2 sunSlope=vec2(-p.y*towards.x+p.x*towards.y,towards.z);
  vec2 sunAt=st+sunSlope*travel;
  vec4 concentration=polar(sunAt*vec2(.015,.037)+vec2(-.026,.004)*t+.037*(mass.ga-.5));
  vec4 caustic=polar(sunAt*vec2(.089,.139)+vec2(-.182,.013)*t+.053*(concentration.ag-.5));
  float lace=.67*concentration.a+.33*concentration.g;
  float airyness=smoothstep(.183,.743,.39*air+.21*thread+.236*lace+.164*mass.g);
  float concentrated=smoothstep(.132,.82,.64*caustic.b+.23*concentration.b+.13*focused);
  float obscured=smoothstep(.233,.724,.173*volume.g+.227*mass.a+.451*lace+.149*foam);
  float beam=1.-.764*obscured;
  float boost=1.19*pow(glint,3.)+.183;
  vec3 lobe=vec3(.201,.471,.452)*exp(-loss*(.551+.21*density)*travel);
  float direct=light*(.236+.764*exposure)*(.283+.64*focused+.32*boost+
                                           .694*concentrated)*beam;
  vec3 diffuse=lobe*(vec3(.132,.157,.166)+tint*direct*(.39+.86*airyness)*(1.-.77*marine));
  float spume=smoothstep(.418,.871,.43*caustic.r+.32*bubbles.r+.25*air);
  vec3 sparkle=exp(-loss*path*.433)*vec3(.386,.511,.47)*spume*(.21+.88*foam)*airyness;
  vec3 water=mix(vec3(.0008,.012,.033),vec3(.006,.07,.129),air);
  water+=sparkle+vec3(.029,.107,.134)*pockets*foam*exp(-.349*path);
  return water+diffuse+clear*backlight*open;
}
void main(){
  vec3 V=normalize(cameraPosition-waterAt);
  float dist=length(cameraPosition-waterAt);
  float s=wave.w,u=state.x,phi=min(1.,u)*state.y;
  float across=waterAt.x-wave.z;
  float back=waterAt.z-board.z;
  float height=sat((waterAt.y-film.z)/max(.23,film.w));
  float sidewall=smoothstep(.21,1.07,phi)*(1.-smoothstep(1.,1.34,u));
  float wall=smoothstep(-.12,.62,phi)*(1.-smoothstep(1.,1.54,u));
  float lip=abs(film.y-film.x);
  float rim=1.-smoothstep(0.,3.6,lip);
  float curl=smoothstep(2.14,4.43,state.y);
  float hollow=curl*(1.-smoothstep(1.,1.23,u));
  float outside=smoothstep(1.,1.22,u);
  float water=smoothstep(.21,.78,state.w);
  float t=waterAt.z+waterPhase.x,scroll=waterClock.y;
  float drift=(.41*sin(t*.23+.79*waterClock.x)+.15*sin(t*1.19))*(.23+.77*wall);
  vec2 sheet=vec2(film.x+drift,s);
  vec2 coord=sheet+waterClock.zw;

  // Shear three spectra in the moving surface frame. Narrow ridges
  // travel faster than the body of the wave and show through its skin.
  vec4 low=seaNoise(coord*vec2(.019,.029)+scroll*vec2(.014,.006));
  vec4 mid=seaNoise(coord.yx*vec2(.061,.043)+vec2(-.019,.01)*scroll);
  vec4 high=seaNoise(coord*vec2(.21,.276)+vec2(.04,-.068)*scroll);
  vec2 ripple=(low.xy-.5)*.65+(mid.yx-.5)*.46+(high.rg-.5)*.29;
  vec2 displacement=(low.ba-.5)*.024+(mid.br-.5)*.009;
  vec4 column=polar(vec2(.008*sheet.x+.001*sheet.y,.024*sheet.y)
                  +scroll*vec2(-.015,.003)+displacement*.53);
  vec2 warp=(column.ga-.5)*.016+displacement*.43;
  vec4 lace=polar(coord*vec2(.022,.093)+warp+vec2(-.016,.007)*scroll);
  vec4 foamTex=polar(coord*vec2(.078,.121)+.76*displacement+(lace.ga-.5)*.033
                    +vec2(.016,-.008)*scroll);
  vec4 stream=polar(vec2(.021*coord.x,.109*coord.y+.0015*coord.x)
                    +.69*warp+.43*displacement+vec2(-.041,.007)*scroll);
  // On a stretched face, centimetre wavelets refract the long columns.
  // A diagonal shear preserves variation around the bend without pinning
  // streaks to the crest or the camera.
  vec4 comb=seaNoise(vec2(.041*coord.x+.0075*coord.y,.224*coord.y+.0185*coord.x)
        +.52*warp+.51*displacement+scroll*vec2(-.021,.041));
  float airLoad=.34*column.g+.21*lace.g+.25*foamTex.g+.2*low.b;
  float spray=.28*lace.r+.44*foamTex.r+.16*high.a+.12*mid.a;
  float thread=.37*stream.a+.25*lace.a+.21*column.g+.17*mid.b;
  float grain=.53*high.b+.23*high.a+.24*mid.b;
  float wavelets=smoothstep(.22,.791,.62*comb.b+.22*stream.g+.16*high.g);
  ripple+=vec2(comb.r-.5,comb.g-.5)*vec2(.104,.221)*(.38+.62*sidewall);

  vec4 rails=contactAt(-back);
  vec2 gap=vec2(back,waterAt.z-pacer.z);
  vec2 side=vec2(across)-mix(currentLane,rails.rb,smoothstep(vec2(.09),vec2(1.21),gap));
  side-=crab*clamp(gap,-1.42,1.22)*(1.-smoothstep(vec2(.0),vec2(.69),gap));
  vec2 behind=max(vec2(0.),gap);
  vec4 wash=polar(vec2(across*.179,s*.054)+vec2(-.015,.013)*scroll+warp);
  vec2 ridge=.341*railWidth+.181*behind+(wash.a-.48)*(.26+.119*behind);
  ridge+=.072*sin(2.02*behind+13.5*wash.g);
  vec2 edge=abs(abs(side)-ridge);
  vec2 breaker=1.-smoothstep(vec2(.011),.18+.132*behind,edge);
  vec2 eddy=1.-smoothstep(vec2(.018),.301+.145*behind,abs(side+(.51-wash.g)*.46));
  vec2 trail=smoothstep(vec2(-.41),vec2(.61),gap)*(1.-smoothstep(vec2(1.17),vec2(17.7),gap));
  vec2 wet=mix(hullLoad,rails.ga,smoothstep(vec2(.0),vec2(.29),gap));
  vec2 weight=wet*trail*velocity*vec2(1.,showGuide)*smoothstep(.42,.76,state.w);
  // The V-shaped pressure wave under the foam displaces reflected
  // highlights even where the water between successive bubbles is clear.
  vec2 slopeMark=(abs(side)-ridge)/(.146+.122*behind);
  vec2 facetsAtWake=weight*slopeMark*exp(-.787*slopeMark*slopeMark);
  ripple+=vec2(-.321*dot(facetsAtWake,sign(side)),.116*(facetsAtWake.x+facetsAtWake.y));

  // View-dependent reflection, small directional glints and self shade.
  vec3 normal=normalize(normalOf);
  vec3 along=normalize(tangentOf);
  if(dot(normal,V)<0.)normal=-normal;
  vec3 sideways=normalize(cross(along,normal));
  // A capillary train crosses the longer ripples. Sample it diagonally,
  // so the trough does not inherit one set of straight parallel glints.
  vec2 ripples=vec2(.167*coord.x+.141*coord.y,.129*coord.y-.148*coord.x);
  vec4 small=seaNoise(ripples+.047*(mid.gr-.5)+vec2(.126,.029)*scroll);
  vec2 roughness=(small.rg-.5)*(.173+.149*thread);
  vec3 N=normalize(normal+along*(ripple.x*(.437-.248*sidewall+.26*rim)+roughness.x)
              +sideways*(ripple.y*(.47-.22*wall)+.074*(thread-.5)+roughness.y));
  // Micro-facets turned away at grazing incidence are masked by the
  // next ripple. Keep a soft visibility term instead of inverting them.
  float visible=sat(dot(normal,V));
  float slopeWidth=.062+.037*airLoad+.033*rim;
  float smith=2.*visible/max(.0001,visible+sqrt(visible*visible+
               slopeWidth*slopeWidth*(1.-visible*visible)));
  N=normalize(N+max(.0,.046-dot(N,V))*.86*V);
  float fresnel=.0204+.962*pow(1.-sat(dot(V,N)),5.)*(.32+.68*smith);
  vec3 reflected=reflect(-V,N);
  vec3 above=min(vec3(1.68),skyBase(vec3(reflected.x,abs(reflected.y),reflected.z)));
  float sunlight=cloudShade(waterAt,now,zTravel);
  float lean=max(0.,dot(-N,sun));
  float roof=hollow*(1.-smoothstep(1.17,2.78,phi));
  float shade=roof*(.731+.19*sidewall);
  float penumbra=1.-smoothstep(.13,.71,height);
  float cover=wall*(.49+.41*curl)*penumbra;
  float fringe=smoothstep(.62,1.,height);
  float shallow=1.-smoothstep(.1,.49,height+.09*wall);
  float volumeAir=smoothstep(.23,.75,.41*airLoad+.32*column.a+.27*thread);
  float bright=sat(.642*height+.226*rim+.091*thread+.169*column.a);
  // Green and blue survive a longer path through a moving lip. The
  // interior of a tube sees less sky but receives the light travelling
  // through the upper sheet from the other side.
  float path=max(.09,1.19-bright+.33*(.5-airLoad)+.172*(.5-thread)+.051*(.5-stream.r));
  vec3 filterLight=exp(-vec3(8.71,4.49,3.86)*path);
  vec3 base=mix(vec3(.002,.031,.074),vec3(.009,.072,.123),volumeAir);
  vec3 scatter=vec3(.153,.532,.439)*filterLight*(.61+.72*lean+.52*volumeAir);
  vec3 body=mix(vec3(.003,.026,.054),vec3(.007,.052,.083),volumeAir)+scatter;
  body*=.833+.442*thread+.25*(airLoad-.5)+.115*(stream.g-.5);
  vec3 face=mix(base,body,wall);
  face+=vec3(.016,.091,.067)*fringe*(.3+.7*lean)*sidewall;
  float lift=smoothstep(.29,.843,height)*sidewall;
  face+=vec3(.017,.079,.072)*lift*(.46+.72*thread+.31*lean);
  face*=mix(.79,1.04,sunlight)*(1.-.27*shade)*(1.-.24*cover);
  face+=hollow*vec3(.019,.056,.061)*(.23+thread)*smoothstep(.33,.9,height);
  // Subsurface filaments arriving from the transparent top of the wall.
  float veil=smoothstep(.34,.74,.42*column.g+.32*stream.a+.26*mid.g);
  float glissade=.5*stream.r+.24*stream.g+.26*low.g;
  face*=.72+.19*veil+.23*grain+.12*low.x;
  face+=vec3(.035,.11,.09)*veil*glissade*bright*wall;
  float focus=wavelets*wavelets;
  face*=1.-.34*sidewall*(.61-wavelets);
  face+=vec3(.036,.189,.157)*focus*(.48+.68*lean)*lift;
  face+=vec3(.057,.087,.114)*smoothstep(.61,.83,.52*low.b+.31*mid.x+.17*high.b);

  float skin=smoothstep(.62,1.74,phi)*(1.-smoothstep(.993,1.16,u));
  if(seaDetail>.5&&skin>.001){
    vec3 filtered=transmission(V,N,normal,volumeAir,thread,grain,sunlight);
    face=mix(face,filtered,.845*skin);
  }

  // Refract the view towards the sea floor. A preintegrated sun focus
  // pattern follows the reef below the surface, not the face texture.
  if(shallow>0.&&seaDetail>.5){
    vec3 ray=refract(-V,N,1./1.333);
    vec2 target=vec2(waterAt.x,s)+ray.xz*min(9.,3.39/max(.1,-ray.y));
    vec2 bed=seaFloor(target);
    vec2 rock=reef(bed,low.xy,ripple);
    float fade=overlap(bed);
    if(fade>0.)rock=mix(rock,reef(opposite(bed),low.xy,ripple),fade);
    float depth=mix(13.8,2.74,rock.x);
    float rays=polar(target*.067+.031*displacement+vec2(.016,-.011)*scroll).b;
    vec3 floorLight=mix(vec3(.391,.503,.334),vec3(.031,.085,.055),rock.y);
    vec3 sand=floorLight*exp(-vec3(.615,.169,.124)*depth);
    float clarity=shallow*rock.x*smoothstep(.055,.73,V.y)*(1.-.91*shade);
    face+=sand*clarity*(.22+1.36*rays)*sunlight*(1.-.87*cover);
  }
  vec4 bounce=tubeBounce(reflected,across,waterAt.y-film.z,thread);
  float window=smoothstep(-.21,.19,reflected.y);
  float block=bounce.w*smoothstep(-.48,.37,phi)*(1.-outside);
  vec3 seaReturn=mix(vec3(.037,.113,.162),above*vec3(.59,.67,.72),window);
  vec3 returnLight=mix(seaReturn,bounce.xyz,block);
  // A frosted reflection under the roll sees much less daylight than
  // the flat sea. The lower face is shaded by the water rising above it.
  float skyView=1.-.18*wall-.36*shade-.13*cover;
  returnLight*=mix(vec3(.159,.231,.314),vec3(1.),max(.02,skyView));
  // In the trough the reflected ray often meets the turbulent impact
  // line first. Trace its height and fade the reflection with distance.
  float fromFall=waterAt.x-wave.x;
  float flight=abs(fromFall)/max(.077,abs(reflected.x));
  float hitY=waterAt.y-film.z+reflected.y*flight;
  float sprayTop=1.13+1.89*airLoad+1.83*(column.a-.5);
  float crossing=state.z*(1.-smoothstep(1.46,8.43,flight));
  crossing*=smoothstep(-.33,.18,-reflected.x*fromFall);
  crossing*=(1.-smoothstep(.57,sprayTop,hitY))*smoothstep(-.21,.17,hitY);
  returnLight=mix(returnLight,vec3(.43,.577,.62)*(.48+.73*grain),crossing);
  float aperture=sat((1.-.21*wall)*(1.-.87*block)*(1.-.76*shade));
  face=mix(face,returnLight,fresnel*(.837+.142*wall));
  face+=.043*pow(sat(dot(N,V)),.8)*smoothstep(.41,.74,stream.r)*vec3(.113,.23,.27);
  // Tiny deviations in the reflection cone bring out the short wind sea.
  float facets=smoothstep(.13,.73,.42*high.r+.38*mid.g+.21*low.b);
  face*=.622+.501*facets+.114*foamTex.g;
  face+=vec3(.038,.063,.099)*smoothstep(.616,.84,.67*mid.g+.33*high.r)*(.31+.69*window);
  float glint=sat(dot(sun,reflected));
  float speckle=.46+.54*smoothstep(.32,.72,.57*comb.r+.43*high.g);
  float sharp=smoothstep(.24,.77,.53*small.r+.27*comb.b+.2*high.g);
  float spark=.245*pow(glint,88.)+(4.47+7.89*sharp)*pow(glint,1965.)*speckle;
  face+=lightTint*spark*aperture*sunlight*(.19+.91*grain)*(1.-.86*marine);

  // The narrowing edge drains into uneven channels. Keep much of the
  // dark lower face clear, with only scattered remnants of earlier breaks.
  float capNoise=.38*column.a+.32*lace.a+.30*foamTex.g;
  float crest=1.-smoothstep(.04,.51+1.15*capNoise+.52*state.z,lip);
  float ribbons=(1.-smoothstep(.0,1.48+2.97*lace.a,lip))
    *smoothstep(.4,.81,.41*column.g+.42*lace.g+.17*stream.r);
  float pores=smoothstep(.213,.743,.61*foamTex.r+.39*lace.r);
  float bubbles=smoothstep(.41,.94,.37*airLoad+.47*spray+.28*thread);
  float foam=crest*(.09+.48*pores+.52*airLoad);
  foam+=ribbons*(.091+.42*pores+.723*bubbles);
  foam+=rim*(.14*stream.r+.12*wavelets)*smoothstep(.47,.86,thread);
  foam+=.23*outside*(.25+.75*bubbles)*fringe;
  float residue=smoothstep(.641,.84,.55*column.g+.34*low.b+.11*mid.b);
  foam+=residue*(.08+.32*pores)*shallow;
  float leftover=smoothstep(.656,.811,.31*column.a+.42*foamTex.g+.27*low.b);
  float streak=smoothstep(.4,.96,.49*stream.r+.29*spray+.22*high.a);
  foam+=leftover*(.011+.061*pores+.067*streak);
  foam+=.118*smoothstep(.67,.87,.56*lace.r+.28*lace.g+.16*column.a)*bubbles;
  float openWater=smoothstep(9.,26.,abs(across));
  float peak=waterAt.y-film.z+.54*(lace.g-.5)+.36*(mid.g-.5);
  float cap=smoothstep(.86,1.81,peak)*openWater;
  float slope=smoothstep(-.3,.37,-N.x+.37*(grain-.5));
  float blowing=smoothstep(.164,.73,.48*stream.a+.52*foamTex.r);
  float patchy=smoothstep(.33,.766,airLoad+.127*grain);
  foam+=cap*(.14+.51*pores+.43*blowing)*(.21+.49*slope+.43*patchy);
  float over=smoothstep(-.48,1.43,peak);
  face*=1.+openWater*(.264*(over-.53)-.37*(slope-.5));
  face+=openWater*vec3(.026,.162,.116)*over*over*(.26+.74*thread);
  // The train crossing the trough has its own pitching face. Bubbles
  // disperse in the lee, behind the advancing line of broken water.
  float approach=incoming.x+.41*(lace.g-.5)+.43*(foamTex.a-.5);
  float crestLoad=smoothstep(.601,1.19,approach);
  float remnants=smoothstep(.61,.923,incoming.y)*smoothstep(.412,.778,.51*airLoad+.49*pores);
  float tint=smoothstep(.11,1.12,incoming.x);
  vec3 wallLight=mix(vec3(.005,.121,.137),vec3(.112,.467,.383),blowing);
  face=mix(face,wallLight,tint*(.34+.53*grain));
  foam+=crestLoad*(.214+.59*pores+.37*bubbles)+.43*remnants;
  float footprint=abs(fromFall+.32*drift)+.62*(column.a-.5)+.53*(foamTex.g-.5);
  float breakerLoad=smoothstep(.04,.91,state.z)*(1.-smoothstep(.16,.39,height));
  float impact=(1.-smoothstep(.87,3.87,footprint))*breakerLoad;
  float foamPulse=1.-smoothstep(.0,.751,abs(footprint-1.53-1.46*lace.g));
  float boil=(1.-smoothstep(.0,6.37,footprint))*breakerLoad;
  float head=smoothstep(.36,.71,.47*lace.r+.31*foamTex.g+.22*foamTex.r);
  foam+=impact*(.48+.64*pores+.26*spray)+.31*boil*head*(.41+foamPulse);
  face+=vec3(.025,.181,.162)*boil*(.213+1.09*airLoad+.53*head);

  // Trace the two rails at the station that actually cut this part of
  // the wake. Airborne sections carry no load and leave a clean gap.
  float outflow=dot(weight,breaker),turbulence=dot(weight,eddy);
  float froth=smoothstep(.16,.74,.28*airLoad+.28*wash.g+.44*wash.r);
  float wake=(.71*outflow+.72*turbulence)*froth;
  vec2 depthToBoard=abs(waterAt.y-vec2(board.y,pacer.y));
  vec2 immersed=(1.-smoothstep(vec2(.047),vec2(.399),depthToBoard))*vec2(1.,showGuide);
  vec2 ellipse=side*side*5.83+gap*gap*.792;
  vec2 hull=exp(-.863*ellipse)*immersed;
  // Contact water follows the pointed bow and the square tail.
  vec2 station=clamp((gap+1.415)/2.596,0.,1.);
  vec2 q=1.-station;
  vec2 width=.407*sqrt(1.-q*q*q)*(.974-.25*station*station*station*station*station)*railWidth;
  vec2 root=abs(side)-width-.031+(.47-wash.g)*.136+(.5-high.z)*.104;
  vec2 laceRim=1.-smoothstep(vec2(.011),vec2(.061)+.092*spray,abs(root));
  vec2 lengthwise=smoothstep(vec2(-1.374),vec2(-.991),gap)*(1.-smoothstep(vec2(.87),vec2(1.27),gap));
  vec2 loaded=immersed*hullLoad*lengthwise*(.58+.42*pressure);
  float swash=dot(laceRim,loaded)*(.102+.63*wash.r+.39*high.b);
  float shadow=dot(hull,vec2(1.,showGuide));
  // Light lost beneath the rider falls towards the real solar azimuth.
  vec2 shadowRay=sun.xz/max(sun.y,.32);
  float gapY=clamp(board.y-waterAt.y,-.18,2.03);
  vec2 anchor=vec2(waterAt.x-board.x,back)+ripple*.23;
  vec2 fromRider=anchor+(gapY+.96)*shadowRay;
  vec2 fromFoil=anchor+(gapY+.079)*shadowRay;
  float projected=exp(-dot(fromRider*vec2(6.12,1.94),fromRider));
  float silhouette=1.-smoothstep(.38,1.34+.34*abs(gapY),
                        dot(fromFoil*vec2(6.43,.67),fromFoil));
  float riderShadow=sat(.47*projected+.38*silhouette)*sunlight*(1.-marine)*(1.-shade);
  face*=1.-riderShadow*(1.-smoothstep(1.32,2.84,depthToBoard.x));
  face+=vec3(.025,.159,.173)*(outflow*.35+wake)*(.42+.62*wash.g);
  foam+=swash*(.66+.53*velocity)+wake*(.37+.64*wash.g+.43*wash.r);
  if(splash.w>0.&&abs(waterAt.z-entry.z)<8.){
    float age=entry.w;
    vec2 delta=vec2(across-splash.y,waterAt.z-entry.z);
    delta+=vec2(.22*age,.144*age*splash.x);
    float front=length(delta*vec2(1.,.443))+.273*(.48-foamTex.g)+.13*(.44-grain);
    float pulse=1.-smoothstep(.026,.37+.273*age,abs(front-.25-2.69*age));
    float boil=1.-smoothstep(.23,.92,front/(1.+age*3.21));
    foam+=(pulse*(.132+.361*wash.r)+boil*(.149+.627*froth+.41*spray))*
      splash.w*(1.-smoothstep(.29,1.21,age))*(1.-smoothstep(.62,2.37,abs(waterAt.y-entry.y)));
  }
  float airiness=sat(.54*airLoad+.32*grain+.14*spray);
  vec3 whitewater=mix(vec3(.157,.31,.371),vec3(1.36,1.47,1.55),smoothstep(.25,.81,airiness));
  whitewater*=mix(.53,1.1,sunlight)*(1.-.56*shade);
  whitewater+=vec3(.19,.285,.35)*crest*sunlight;
  float lowSun=gold*(1.-.52*air);
  if(lowSun+marine>.001){
    float lit=smoothstep(-.42,.76,dot(normal,sun))*(1.-.78*shade);
    float rimLight=.18+.82*lit;
    vec3 amber=vec3(1.11,.493,.247);
    vec3 warm=face*vec3(.734,.45,.695)+amber*(.005+.083*bright*bright)*rimLight;
    warm+=face.g*vec3(.128,.057,.086);
    warm+=above*(.059+.19*fresnel)*(.53+.47*lit);
    face=mix(face,warm,lowSun);
    vec3 steel=face*vec3(.718,.736,.826)+vec3(.021,.047,.083)*(.15+.63*fresnel);
    face=mix(face,steel,marine*.72);
    whitewater*=mix(vec3(1.),mix(vec3(.54,.41,.54),vec3(1.43,.74,.41),rimLight),lowSun);
    whitewater*=1.-.27*marine;
  }
  vec3 color=mix(face,whitewater,sat(foam*water));
  color*=1.-min(.87,1.04*shadow)*(1.-.56*swash);
  float release=(1.-smoothstep(.0,.531+2.86*lace.a,lip))*smoothstep(1.54,2.62,state.y);
  if(release>.001){
    vec3 jet=jetFilm(s,-.128*lip,-.117*lip,state.z,V).rgb;
    color=mix(color,sprayLight(jet,V,1.),release);
  }
  color=mix(color,horizon,1.-exp(-dist*.00165*(1.+.76*smoothstep(23.,142.,dist))));
  float joinSea=max(1.-smoothstep(.34,.835,state.w),smoothstep(52.,116.,abs(across)));
  joinSea=max(joinSea,smoothstep(43.,112.,back));
  joinSea*=1.-.61*crestLoad;
  if(joinSea>0.){
    vec3 distant=surfWater(vec2(waterAt.x,s),V,dist,vec3(0.,1.,0.),-.23);
    float aboveRoll=smoothstep(.184,.71,height)*wall*smoothstep(.41,.72,state.w);
    color=mix(color,distant,joinSea*(1.-aboveRoll)*(1.-sat(swash+wake)));
  }
  gl_FragColor=vec4(color,1.);
}`;function Lt(s,e,t=1){const o=s*.0091+e*.137-.68,a=s*.0172+e*.071-.593,n=.68*P(o)+.35*S(a+.79)+.18*P(s*.035-e*.17-1.64),r=D(-.74,.49,n),c=re(e*.116+s*.00766+.103*S(o)+.048*S(a)+.083*S(e*.435+s*.019)+.039*P(s*.045-e*.71)+.072,1),f=D(.5,.97,t),l=f*(.108+.892*r),i=D(.026,.519,c)*(1-D(.798,.992,c)),h=i*l,p=l*D(.508,.809,c)*(1-D(.898,.998,c)),d=l*D(.695,.825,c)*(1-D(.894,.998,c)),u=f*(1-r)*(.56+.44*i),m=B(-2.67-2.62*h-.57*S(.67*e+.052*s)-.13*d,-5.57+.29*S(s*.032-.68*e),u),g=8.31-.59*h+.32*P(s*.117+1.64*e)-1.29*u,v=1.98+.45*S(.048*s+.73*e),x=3.51-g-v,w=.5*(m+x+Math.hypot(m-x,.23)),b=1.54+2.47*h+1.88*p,y=.18*S(.253*s-2.34*e)+.063*P(.551*s+2.93*e)+.19*S(.128*s+e*1.09),k=(2.27+2.13*h+.52*S(.034*s+e*.86)+.37*S(s*.111+1.33*e)+.82*u)*(1-d*.17),z=t*(.172+y)-(1-t)*.79,M=3.32*D(.026,.337,l)*D(.32,.91,t),C=t===0?0:.5*(k*t+M+Math.hypot(k*t-M,.21*t));return{front:w,width:g,shift:v,radius:C,span:b,phase:c,tide:z,curl:h,fall:p,crash:d}}function I1(s,e,t){const o=D(.28,1.58,t),a=e*.854+s*.0253+.91*S(s*.013+e*.218),n=.5+.5*S(a);return B(-1.26+.71*o,.81+2.24*o,n)+.39*S(.73*e+s*.054)}function Po(s,e){const{front:t,width:o,shift:a,radius:n,tide:r}=s,c=Math.asin(U((e-t-a)/Math.hypot(o,a),-.99,.925))+Math.atan2(a,o),f=U(c,0,1.478),l=r+(1-P(f))*n,i=Math.atan2(n*S(f),o*P(f)+a*S(f));return{y:l,bank:i}}function Uo(s,e,t,o){if(!s.surf)return s;const a=s.air?D(.1,.83,s.surf):D(.065,.68,s.surf),n=Lt(s.s,e,s.surf),{y:r,bank:c}=Po(n,t),f=o?.steer?U(o.steer/G(7.5,o.speed),-.24,.24):0,l=(s.yaw||0)-.87*a*f,i=.776*P(l),h=-.776*S(l)-i*(s.dx||0),p=Po(Lt(s.s+i,e,s.surf),t+h).y,d=Po(Lt(s.s-i,e,s.surf),t-h).y,u=(p-d)/1.552,m=U(c,-.22,.746),g=-s.s,v=.055*S(g*1.25+e*2.75+r*.93)+.009*S(4.4*g+e*4.45-t*2.35),x=(.12*S(.64*t+g*.27+e*2.16)+.066*P(.91*g-.39*t+e*1.9))*D(1,13,Math.abs(t)),w=r+.37*U(.5*(p+d)-r,-.089,.089)+(.31-.2*Math.tan(m))*v+x-.049;let b=B(s.y,w-t*m,a);if(!s.air&&s.surf<.82){const y=s.y-1.86*s.surf*s.surf,k=s.width*(1-D(.045,.88,s.surf)),z=w-t*m,M=G(0,1-Math.abs(y-z)/.126),C=B(z,G(y,z)+.0315*M*M,D(-.16,.54,k-Math.abs(t)));b=B(C,b,D(.68,.82,s.surf))}return{...s,y:b,dy:B(s.dy??0,u,a),yaw:l,pitch:B(s.pitch??0,Math.atan(u)*.977,a),bank:B(s.bank??0,m,a),spray:n.crash,barrel:n.curl}}function pi(s,e,t){if(t<.43)return 1;const o=.073,a=s.s,n=s.lane,r=o*s.speed,c=o*(s.steer||0),f=Po(Lt(a-r,e-o,t),n-c).y,l=Po(Lt(a,e,t),n).y,i=Po(Lt(a+r,e+o,t),n+c).y,h=(f+i-2*l)/(o*o);return 1+.48*Math.tanh(h*.081)}const La=jc+Qc+`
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
${E1}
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
}`,j1=La+`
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
}`,Xt=128,Co=896+Xt,$a=384,ui=576,Q1=47,G1=s=>s<-64?-43.52+(s+64)*1.36:s<0?s*.68:s<$a?s*.17:s<ui?65.28+(s-$a)*.34:130.56+(s-ui)*.68;class O1{constructor(e,t,o){const a=this.profile=new Float32Array(Co*12),n=new bt(a,3,Co,Dt,vn);n.needsUpdate=!0,this.contacts=new Lc,this.U={...t,...this.contacts.uniforms,trainTex:{value:n},pixels:{value:1024},velocity:{value:0},currentLane:{value:new Re},hullLoad:{value:new Re},board:{value:new Ce},pacer:{value:new Ce},showGuide:{value:0},entry:{value:new Bo},splash:{value:new Bo(0,0,0,0)},firstZ:{value:0},boardSpeed:{value:new Re},lean:{value:new Re},pressure:{value:new Re},railWidth:{value:new Re},crab:{value:new Re}};const r=[];for(let x=52;x>0;x--)r.push(-.17*x-118*(x/52)**3-129*(x/52)**9);for(let x=0;x<=79;x++)r.push(x/79);for(let x=1;x<=26;x++)r.push(1+x/52);for(let x=1;x<=38;x++)r.push(1.5+.18*x+124*(x/38)**3);const c=r.length;this.stride=6*(c-1);const f=new ze,l=new Float32Array((Co-2)*c*3),i=new Uint32Array((Co-3)*(c-1)*6);let h=0,p=0;for(let x=1;x<Co-1;x++)for(let w=0;w<c;w++)l[h*3]=r[w],l[h*3+1]=x,w&&x>1&&(i[p++]=h-c-1,i[p++]=h-c,i[p++]=h-1,i[p++]=h-1,i[p++]=h-c,i[p++]=h),h++;f.setIndex(new ve(i,1)),f.setAttribute("position",new ve(l,3)),this.face=new Me(f,new Qe({vertexShader:j1,fragmentShader:o+L1,uniforms:this.U,defines:{BREAK_START:Xt},side:ce})),this.face.frustumCulled=!1;const d=new ze,u=160,m=311*u,g=new Float32Array(3*m),v=new Float32Array(4*m);for(let x=0;x<m;x++){const w=W(x/u)+4;g[x*3+1]=Xt+(w<$a/2?2*w:w+$a/2);for(let b=0;b<4;b++)v[4*x+b]=re(S(x%u*3.248513+b*37.47)*7283.821,1)}d.setAttribute("position",new ve(g,3)),d.setAttribute("seed",new ve(v,4)),this.spray=new ks(d,new Qe({uniforms:this.U,vertexShader:La+N1,fragmentShader:B1,transparent:!0,depthWrite:!1})),this.spray.frustumCulled=!1,this.spray.renderOrder=4,this.spray.userData.economy=204*u,this.rails=F1(La,this.U,Xt),this.fall=V1(La,this.U,Xt),e.add(this.face,this.fall,this.spray,this.rails),this.face.visible=this.spray.visible=this.rails.visible=this.fall.visible=!1}update(e,t,o,a,n,r){const c=r.r,f=o.sample(t+326,!1),l=c.surf>0||f.surf>0||o.sample(t-27,!1).surf>0;if(this.face.visible=this.spray.visible=this.fall.visible=l,this.rails.visible=l&&c.surf>.43&&r.speed>.5,!l)return;this.spray.geometry.setDrawRange(0,e.userData.low?this.spray.userData.economy:1/0),this.fall.geometry.setDrawRange(0,e.userData.low?this.fall.userData.economy:1/0);const i=(W(t/.68)-Q1)*.68,h=this.profile,p=e.userData.surfDolly>0;for(let M=p?0:Xt;M<Co;M++){const C=i+G1(M-Xt),R=o.sample(C,!1),A=D(56,149,t-C),F=R.surf*(1-A),T=Lt(C,n,F),V=G(D(8,23,t-C),D(29,68,C-t));let L=V<1&&F>.47?Lt(C,n-.79,F).span:T.span;if(V>0){const Q=1.247+.143*S(.497*C+n*1.56)+.127*S(.337*C-n*1.21);T.span=B(T.span,Q,V),L=B(L,Q,V),T.radius*=1-(.382+.21*T.crash)*V,T.curl*=1-.91*V,T.crash=B(T.crash,.29+.228*S(.44*C+1.83*n),V)}const N=M*12;h[N]=R.x,h[N+1]=a-C,h[N+2]=T.front,h[N+3]=T.radius,h[N+4]=T.width,h[N+5]=T.shift,h[N+6]=T.span,h[N+7]=T.tide-A*1.61,h[N+8]=F,h[N+9]=T.crash,h[N+10]=T.curl,h[N+11]=L}this.U.trainTex.value.needsUpdate=!0,this.U.pixels.value=U((e.userData.pixels||1180)*.93,430,2260),this.U.velocity.value=D(.1,9,r.speed);for(let M=0;M<2;M++){const C=this.contacts.last[M],R=M?r.guide:r;C&&Math.abs(R.lane-C.offset)>.3+.14*Math.abs(4*R.s-C.at)&&(this.contacts.last[M]=null)}this.contacts.update(r);const d=Uo(c,n,r.lane,r),u=r.guide,m=Uo(o.sample(u.s),n,u.lane,u);this.U.board.value.set(c.x+r.lane,d.y+d.bank*r.lane+(r.flying||0),a-t),this.U.pacer.value.set(m.x+u.lane,m.y+m.bank*u.lane,a-u.s);const g=r.splash;if(g){const M=r.time-g.time,C=Uo(o.sample(g.s),n-M,g.lane);this.U.entry.value.set(C.x+g.lane,C.y+g.lane*C.bank,a-g.s,M),this.U.splash.value.set(g.speed,g.lane,C.bank,g.load)}else this.U.splash.value.w=0;const v=this.rails.userData.count,x=r.companion===!1||m.surf<.1,w=this.rails.userData.fans;w.geometry.setDrawRange(0,w.userData.stride*(g?3:x?1:2));const b=x?v.rider:v.two;this.rails.geometry.setDrawRange(0,g?v.num:e.userData.low&&x?3050:b),this.U.firstZ.value=a-i,this.U.currentLane.value.set(r.lane,u.lane),this.U.hullLoad.value.set(1-D(.015,.22,r.flying||0),1-D(.015,.22,u.flying||0)),this.U.boardSpeed.value.set(r.speed,u.speed);const y=.043*c.surf*S(n*2.5);this.U.lean.value.set(r.lean+y-.043*r.steer,u.lean+y),this.U.pressure.value.set(pi(r,n,c.surf),x?1:pi(u,n,m.surf)),this.U.railWidth.value.set(P(d.bank+r.lean+y),P(m.bank+u.lean+y)),this.U.crab.value.set(S(d.yaw)-S(c.yaw),0),this.U.showGuide.value=r.companion===!1?0:m.surf;const k=this.stride,z=p?0:Xt*k;this.face.geometry.setDrawRange(z,Math.min(this.face.geometry.index.count,W1(e)*k)-z)}}function W1(s){return s.userData.low?736+Xt:Co-3}async function Y1(){const s=new Ss,e=await Promise.all(["midday","haze","dusk","overcast"].map(async r=>{const c=await s.loadAsync(jt("art/sky-"+r+".jpg"));return c.colorSpace=Ir,c.wrapS=qe,c.magFilter=st,c.minFilter=wo,c})),[t,o,a,n]=e.map(r=>({value:r}));return{middayMap:t,veilMap:o,duskMap:a,greyMap:n}}const Wc=`
uniform sampler2D middayMap,veilMap,duskMap,greyMap;
uniform vec2 windEast;
vec3 radiance(sampler2D field,vec2 coord,float lod){
  vec3 encoded=textureLod(field,coord,lod).rgb;
  return (exp2(9.*encoded)-1.)*.03125;
}
vec3 cloudCeiling(vec3 ray,float lod){
  // Pin the brightest feature at the sun position even when the terrain
  // needs a lower light angle. Near the horizon the wind shift approaches 0.
  vec3 d=normalize(ray);
  float h=sat(d.y);
  float incidence=sat(dot(d,sun));
  vec2 w=d.xz+windEast*h*(1.-smoothstep(.86,.997,incidence));
  float lengthXZ=max(.00008,length(w));
  float k=length(sun.xz)/max(.025,sun.y);
  float u=.5+.159154943*atan(w.y*sun.x-w.x*sun.z,.000001+dot(w,sun.xz));
  float up=.636619772*atan(h,lengthXZ);
  float v=.636619772*atan(h*clamp(k*1.105,.78,1.64),lengthXZ);
  vec3 sunny=radiance(middayMap,vec2(u,v),lod);
  vec3 cirrus=radiance(veilMap,vec2(u,.636619772*atan(h*clamp(.776*k,.64,1.51),lengthXZ)),lod);
  // Rayleigh blue in the upper hemisphere, with low-angle aerosol haze.
  float grazing=exp(-6.4*h);
  float aerosol=.11+.087*alps+.118*grazing;
  vec3 blue=vec3(.042,.183,.421);
  vec3 milk=vec3(.61,.753,1.);
  vec3 daylight=mix(blue,milk,grazing);
  vec3 field=mix(sunny*vec3(.88,1.19,1.23),cirrus*vec3(.73,1.12,1.39),aerosol);
  float diffuseLevel=dot(field,vec3(.2126,.7152,.0722));
  float scattering=1.-smoothstep(.23,1.,diffuseLevel);
  field=mix(field,daylight,(.13+.096*alps)*scattering);
  field*=vec3(1.16,1.265,1.18);
  // Correct for the long blue air column in the captured panoramas.
  // Increase separation only in clear sky, preserving white cloud radiance.
  float clear=smoothstep(.048,.308,h)*smoothstep(.18,.52,(field.b-field.r)/(.027+field.b));
  field*=mix(vec3(1.),vec3(.505,.856,1.05),clear*(.61+.39*alps));
  field*=1.+.15*smoothstep(.57,2.3,diffuseLevel);
  if(evening>.018){
    float row=.636619772*atan(h*clamp(k*.1759,.35,2.78),lengthXZ);
    vec3 sunset=radiance(duskMap,vec2(u,row),lod);
    vec3 warm=vec3(.743,.374,.193)*(.94+.28*air);
    vec3 shade=vec3(.242,.228,.316);
    sunset*=mix(warm,shade,smoothstep(.07,.56,h)*.67+.33*(1.-incidence));
    field=mix(field,sunset,smoothstep(.07,.949,evening));
  }
  if(marine+storm>.002){
    vec3 cover=radiance(greyMap,vec2(u,up),lod);
    cover*=mix(vec3(.354,.386,.422),vec3(.167,.202,.253),storm);
    field=mix(field,cover,mix(.89,.966,storm)*max(marine,storm));
  }
  float line=exp(-23.*h);
  vec3 low=mix(milk,mix(vec3(.56,.347,.262),vec3(1.4,.774,.389),pow(incidence,10.)),evening);
  low=mix(low,vec3(.51,.64,.759),marine);
  low=mix(low,vec3(.205,.236,.292),storm);
  return mix(field,low,.77*line);
}
`,Qr=`
varying vec2 vUv;
const vec3 cie=vec3(.2126,.7152,.0722);
float lum(vec3 c){return dot(c,cie);}
`,Yc=`
uniform vec3 roof,tangent;
vec3 portalLight(vec3 color,vec3 delta,float clearPath){
  if(roof.x<.001)return color;
  float side=-dot(delta.xz,vec2(-tangent.z,tangent.x));
  float along=dot(delta,normalize(tangent));
  float spill=smoothstep(5.14,8.02,side);
  spill*=1.-roof.y;
  float forward=smoothstep(roof.z+2.,roof.z+13.,along)*smoothstep(.01,3.,roof.z);
  float seen=max(spill,forward);
  float far=smoothstep(2.52,9.12,length(delta));
  float doorway=far*seen*roof.x*clearPath;
  color*=1.+doorway*mix(12.3,5.1,roof.y);
  color+=vec3(.251,.27,.308)*doorway;
  float racer=(1.-smoothstep(.61,1.42,length(delta)))*roof.x;
  vec3 bounced=mix(vec3(.786,.812,.81),vec3(.432,.341,.269),roof.y);
  color*=mix(vec3(1.),bounced,racer);
  return color;
}`,q1=Qr+Yc+`
uniform vec2 offsetPx;
uniform sampler2D sceneTex,cloudsTex,zbuf;
uniform vec2 clipRange,lens;
uniform mat3 viewToWorld;
vec4 collect(vec2 uv){
  vec4 fog=texture2D(cloudsTex,uv);
  float z=texture2D(zbuf,uv).r;
  float depth=clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));
  vec4 hit=texture2D(sceneTex,uv);
  vec3 c=hit.rgb;
  if(depth>11.)c=c*(1.-fog.a)+fog.rgb;
  c=max(c,vec3(0.));
  vec3 delta=viewToWorld*vec3((uv*2.-1.)*lens,-1.)*depth;
  vec3 halo=portalLight(c,delta,hit.a);
  float y=lum(c);
  // Soft saturation prevents one glint from changing the exposure.
  return vec4(halo/(1.+.046*y),clamp(log2(y+.003),-7.,4.));
}
void main(){
  vec2 d=offsetPx;
  gl_FragColor=.25*(collect(vUv+d)+collect(vUv-d)+collect(vUv+vec2(d.x,-d.y))+collect(vUv-vec2(d.x,-d.y)));
}`,J1=Qr+`
uniform sampler2D stream;
uniform vec2 offsetPx;
void main(){
  vec2 d=offsetPx;
  vec4 c=texture2D(stream,vUv)*.16;
  c+=.147*(texture2D(stream,vUv+d)+texture2D(stream,vUv-d)
    +texture2D(stream,vUv+d*vec2(1.,-1.))+texture2D(stream,vUv+d*vec2(-1.,1.)));
  c+=.063*(texture2D(stream,vUv+vec2(1.84*d.x,0.))+texture2D(stream,vUv-vec2(1.84*d.x,0.))
    +texture2D(stream,vUv+vec2(0.,1.84*d.y))+texture2D(stream,vUv-vec2(0.,1.84*d.y)));
  gl_FragColor=c;
}`,H1=Qr+`
uniform sampler2D wideField,previous;
uniform float elapsed,alps,frost,storm,air,marine,evening;
void main(){
  float y=0.,w=0.,lights=0.;
  for(int i=0;i<7;i++)for(int j=0;j<5;j++){
    vec2 h=vec2((float(i)+.5)/7.,(float(j)+.5)/5.);
    vec2 p=(h-vec2(.5,.465))*vec2(1.86,1.57);
    float weight=1./(.43+dot(p,p));
    vec4 tap=texture2D(wideField,h);
    y+=tap.a*weight;
    w+=weight;
    lights+=max(0.,lum(tap.rgb))*weight;
  }
  y/=w;
  lights/=w;
  // Calibrate the target for white snow and for backlight. A bright
  // sky is allowed to exceed diffuse white, even through a tunnel mouth.
  float snow=alps*frost;
  float target=mix(-2.35,-1.33,snow)-.59*storm-.3*evening+.24*air;
  float e=target-y;
  float ev=clamp(e*mix(.275,.46,smoothstep(.8,3.6,e)),-.485,1.72);
  ev-=.084*smoothstep(.72,2.4,lights);
  float was=texture2D(previous,vec2(.5)).r;
  float k=elapsed<=0.?1.:1.-exp(-elapsed*(ev<was?6.8:2.14));
  gl_FragColor=vec4(mix(was,ev,k),y,lights,1.);
}`;function Z1(s,e,t){const o=e-s;return t&&o>0&&o<.25?o:0}class K1{constructor(e,t,o){this.active=o===Mc;const a=(i=1,h=1)=>new Qs(i,h,{depthBuffer:!1,type:o,minFilter:st,magFilter:st});this.layers=[a(),a(),a()],this.state=[a(),a()],this.U=e.U;const[n,r,c]=this.layers,f=i=>({value:i}),l={wideField:f(c.texture),midField:f(r.texture),nearField:f(n.texture),exposure:f(null),meterOn:f(0),previous:f(null),elapsed:f(0),offsetPx:f(new Re),stream:f(null)};Object.assign(this.U,l),this.reduce=t(q1),this.gather=t(J1),this.sample=t(H1)}resize(e,t,o){this.previousTime=void 0,this.enabled=this.active&&o!==0,this.U.meterOn.value=+this.enabled;for(let a=0;a<this.layers.length;a++){const n=(o===1?6:4)*4**a;this.layers[a].setSize(Math.max(1,Math.ceil(e/n)),Math.max(1,Math.ceil(t/n)))}}run(e,t,o,a){if(!this.enabled)return;const{U:n,layers:r,state:c}=this,[f,l]=c;n.elapsed.value=Z1(this.previousTime,a,o===this.view),this.previousTime=a,this.view=o;for(let i=0;i<r.length;i++){const h=r[i],p=i===0?.247:.286;n.offsetPx.value.set(p/h.width,p/h.height),i>0&&(n.stream.value=r[i-1].texture),e.setRenderTarget(h),e.render(i===0?this.reduce:this.gather,t)}n.previous.value=f.texture,e.setRenderTarget(l),e.render(this.sample,t),n.exposure.value=l.texture,c.reverse()}}const X1=Yc+`
uniform float meterOn;
uniform sampler2D exposure,wideField,midField,nearField;
// A smooth camera shoulder. The colour channels approach a shared white
// as exposure increases and retain their relative hue in the midtones.
vec3 film(vec3 c){
  const vec3 Y=vec3(.2126,.7152,.0722);
  c=max(c,vec3(0.));
  float y=dot(c,Y);
  float amount=.075+.126*smoothstep(.82,4.9,y);
  vec3 filmLight=mix(c,vec3(y),amount);
  vec3 s=pow(filmLight,vec3(1.18));
  s=pow(s/(s+.231),vec3(.734));
  float grey=dot(s,Y);
  vec3 result=mix(vec3(grey),s,1.076-.114*smoothstep(.59,.99,grey));
  result*=1.053;
  return clamp(.011+.986*result,0.,1.);
}
// Approximate in-lens scattering with three point-spread scales, allowing
// broad highlight shoulders while retaining local texture at smaller scales.
vec3 expose(vec3 c,vec2 uv){
  if(meterOn<.5)return c;
  float ev=texture2D(exposure,vec2(.5)).r;
  vec3 wide=texture2D(wideField,uv).rgb;
  vec3 mid=texture2D(midField,uv).rgb;
  vec3 local=texture2D(nearField,uv).rgb;
  const vec3 Y=vec3(.2126,.7152,.0722);
  vec3 bleed=wide*.012+mid*.021+local*.034;
  float luminance=dot(max(vec3(0.),c),Y);
  float surround=dot(mid,Y);
  float detail=clamp((luminance-surround)/(.068+luminance+surround),-.69,.69);
  float high=smoothstep(.35,3.,dot(wide+mid,Y));
  float wrap=.51+.53*high+1.11*roof.x;
  c+=wrap*(bleed-.067*c);
  return max(vec3(0.),c*(1.+.092*detail)*exp2(ev));
}`;class mi{constructor(){this.rear=new Ce,this.front=new Ce}set(e){const{root:t}=e;if(!t.visible||!e.grounded){this.front.set(0,-32e3,0),this.rear.copy(this.front);return}const o=e.road.body.visible;this.rear.set(0,0,o?.538:.557).applyQuaternion(t.quaternion).add(t.position),this.front.set(0,0,o?-.557:-.609).applyQuaternion(t.quaternion).add(t.position)}}const _1=`
uniform vec3 tread[4];
float contactShadow(vec3 point,vec3 rear,vec3 front){
  vec3 centre=point-.5*(rear+front);
  if(dot(centre,centre)>1.12)return 0.;
  vec3 axle=front-rear;
  float halfWheelbase=length(axle)*.5;
  float d=dot(centre,axle)*(.5/halfWheelbase);
  vec3 offset=centre-axle*(.5*d/halfWheelbase);
  float side=dot(offset,offset);
  float distance=abs(d)-halfWheelbase;
  float rim=distance*distance;
  float contact=.577*exp2(-519.*side-45.*rim);
  float underside=.167*exp2(-33.*side-9.*rim);
  float body=.117*exp2(-8.*side-2.79*d*d);
  return contact+underside+body;
}
`;class $1{constructor(){this.position=new Ce,this.orientation=new gs,this.delta=new gs,this.where=new Ce,this.move=new Ce,this.rotation=new Ce,this.angle=new Ce,this.travel=new Ce,this.valid=!1}sample(e,t,o,a,n=0){const r=t-this.last,c=this.where.copy(e.position);typeof n=="number"?c.z+=n:c.add(n);const f=this.delta.copy(this.orientation).invert().multiply(e.quaternion),l=this.move.subVectors(c,this.position),i=r>0&&r<.15&&a===this.pov&&o>.35&&Math.abs(f.w)>.99&&l.lengthSq()<(.08+r*(o*1.82+5))**2;if(i){const h=this.valid?1-Math.exp(-r*32):1,p=this.rotation.set(f.x,f.y,f.z).multiplyScalar(Math.sign(f.w)*2/r).clampLength(0,1.75),d=l.applyQuaternion(this.orientation.invert()).multiplyScalar(1/r);d.clampLength(0,Math.max(1.27*o,o+2.1)),this.angle.lerp(p,h),this.travel.lerp(d,h)}else this.angle.setScalar(0),this.travel.setScalar(0);return this.valid=i,this.last=t,this.pov=a,this.orientation.copy(e.quaternion),this.position.copy(c),i}}const e0=`
uniform vec3 angularRate;
uniform vec3 travelRate;
uniform float measured;
vec2 opticalFlow(vec2 p,float depth,float boost){
  vec3 r=vec3(2.*p*lens,-1.);
  // Linearised reprojection of the current ray into the preceding
  // camera. No history buffer or ghost of an occluded rider is needed.
  float distant=smoothstep(12.,170.,depth);
  vec3 derivative=cross(angularRate,r)*mix(.0068,.00158,distant)
    +travelRate*((.0142+.004*boost)/max(1.92,depth));
  return -(derivative.xy+derivative.z*r.xy)*.5/lens;
}
`,t0=`
uniform float sampleCount;
vec3 eyePoint(vec2 px){
  vec2 st=(floor(px)+.5)/screen;
  float z=rangeOf(texture2D(zbuf,st).r);
  return vec3((st*2.-1.)*lens,-1.)*z;
}
vec3 tangentAt(vec3 p,vec2 xy,vec2 direction){
  vec3 a=eyePoint(xy+direction)-p;
  vec3 b=p-eyePoint(xy-direction);
  // Pick the neighbour that belongs to the same depth surface.
  return abs(a.z)<abs(b.z)?a:b;
}
void main(){
  vec2 px=clamp(vUv*screen,vec2(1.),screen-2.);
  vec3 p=eyePoint(px);
  float z=-p.z;
  if(z>110.){gl_FragColor=vec4(0.,1.,1.,1.);return;}
  vec3 a=tangentAt(p,px,vec2(1.,0.));
  vec3 b=tangentAt(p,px,vec2(0.,1.));
  vec3 n=normalize(cross(a,b));
  // Pixel footprint grows slowly with distance. Hands receive much smaller
  // contact radii than a village across the road.
  float footprint=2.*lens.y*z/screen.y;
  float radius=min(.162+.082*z,2.97);
  float r=clamp(radius/footprint,4.,69.);
  float phase=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float phi=phase*6.2831853;
  vec2 axis=vec2(cos(phi),sin(phi));
  float mask=0.;
  float bias=.066+.047*smoothstep(20.,76.,z);
  for(int i=0;i<19;i++){
    if(float(i)>=sampleCount)break;
    float t=(float(i)+.663)/sampleCount;
    vec2 q=px+axis*(1.5+(r-1.5)*t*t);
    vec3 v=eyePoint(q)-p;
    axis=mat2(-.7373689,.6754903,-.6754903,-.7373689)*axis;
    float dd=dot(v,v);
    float access=max(0.,dot(v,n)*inversesqrt(dd+.0000001)-bias);
    float falloff=1.-smoothstep(.04,1.,dd/(radius*radius));
    mask+=access*falloff;
  }
  mask=clamp(2.83*mask/sampleCount,0.,.79);
  mask*=smoothstep(.113,.42,z)*(1.-smoothstep(37.,105.,z));
  // Log eye depth is split over two bytes. Leaves thin spokes and the
  // irregular edge of a helmet crisp when the filter crosses a silhouette.
  float q=log2(1.+z)*.141;
  gl_FragColor=vec4(mask,floor(255.*q)/255.,fract(255.*q),1.);
}
`,o0=`
uniform float occlusion;
uniform sampler2D ambientTex;
float ambientContact(vec2 uv,float z){
  if(occlusion<.001||z>105.)return 0.;
  float q=log2(1.+z)*.141;
  ivec2 size=textureSize(ambientTex,0);
  vec2 p=uv*vec2(size)-.5;
  ivec2 centre=ivec2(floor(p+.5));
  float w=0.,m=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    ivec2 ij=clamp(centre+ivec2(i,j),ivec2(0),size-1);
    vec3 tap=texelFetch(ambientTex,ij,0).rgb;
    float delta=(tap.g+tap.b/255.-q)*143.;
    vec2 d=vec2(ij)-p;
    float f=max(0.,1.-dot(d,d)*.261)/(1.+delta*delta);
    m+=tap.r*f;
    w+=f;
  }
  return min(.611,occlusion*m/max(.92,w));
}
`,gi="data:application/octet-stream;base64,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Wnaw1mOAud9si8Pnd5jN8ISm2PiRtOL/ncHs/6nN9f+z2P7/ExglNhshMUMrNUhbP1Jxhkpjj6pMZpq7Tmiew1JspMtYc6zTYH223GqJwOV1lsvugqXW94+z4f+bwez/p831/7HX/f+64P//ExgnOhsiM0ctOE5jQFV4j0likq9MZpu+UGqhyFZwqdBeerLZaIa94nSVyeyApNX1jbPg/pnA6/+kzPX/rtb9/7ff//+/5f//ExgoPRwjNUsuO1NpQVZ9lklilLNOZ53CU26lzFx4r9ZmhbrgcpPG6X+j0/OLst/8l7/q/6HL9P+r1fz/tN3//7zk///D6v//ExgoPx0kN04wPlhvQleBm0pjlbZRbKDGWnar0mWEuN1xk8XnfaLS8oix3/uTvur/nsnz/6fT+/+w2///uOL//7/o///G7f//FBkpQR8mOVEzQV10RFqEn05ombpYdKfLY4O12W+SxOV6otLxhbDe+o+86f+Zx/L/o9H6/6vZ//+04P//u+b//8Ls///I8P//FRoqQiIpPFM3RmJ5SF+Io1Vxn79ggbHTa5HC4nag0e+Ard76irno/5TE8f+dzvn/ptb//6/e//+35P//vur//8Tv///K8///FxwsQyYuQFY9Tmp/TmiQqFt8qsZljL7cb5vO7Hmp3PiDtef/jcDv/5fK9/+g0/3/qdv//7Lh//+55///wOz//8fx///N9f//GyAvRS43SFtEWXaIU3KcsV2EttBnlMnlcaHX9Huu4/6Fuuz/j8Tz/5nO+v+j1v//rN7//7Tk//+86v//w+///8nz///P9///ISY0SDVCVGRIY4SUVHinvF6JvtlomM/tcqXc+nyx5v+Hve7/kcf1/5vQ+/+l2f//ruD//7fm//++7P//xfD//8z1///R+f//Jy88TjtOZHJKaZChU3uuxl2Lw+BnmdLycqfe/X2z5/+Iv+//k8n2/53S+/+n2v//sOH//7nn///B7f//yPL//872///U+v//LjhIWD9WdIJJa5mtUnyyzluMxeVmmtP1cqje/3615/+JwO//lMr1/5/T+v+p2///s+L//7vo///D7v//yvL//9D2///W+v//",qc=[18,18,18],s0=4,a0=()=>Uint8Array.from(atob(gi.slice(gi.indexOf(",")+1)),s=>s.charCodeAt(0)),n0=`
vec3 encodeCloud(vec4 here,vec4 forwardProbe){
  vec3 z=vec3(0.366198897,0.134262994,-0.275174707);
  z.x+=dot(here,vec4(1.277418733,-0.015025591,0.033948246,-0.054025095))+dot(forwardProbe,vec4(-0.311197579,0.271531582,0.210917369,-0.400828719));
  z.y+=dot(here,vec4(-0.417457312,0.209872246,0.117479317,0.218027711))+dot(forwardProbe,vec4(0.257973343,-0.316028833,-0.372143656,0.654579163));
  z.z+=dot(here,vec4(-0.756864607,-0.054217078,-0.142410845,-0.085491978))+dot(forwardProbe,vec4(0.984206140,0.002771091,0.007539529,0.004924851));
  return .5+.5*tanh(z);
}
`,r0=`varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,ia=`
uniform vec3 sun;
uniform vec3 lightTint;
uniform float evening;
uniform float marine;
uniform float gold;
uniform float alps;
uniform float frost;
uniform float storm;
uniform float liftFade;
uniform float air;
uniform float now;
float sat(float x){return clamp(x,0.,1.);}
float hash12(vec2 p){
  vec3 p3 = fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),
             mix(hash12(i+vec2(0.,1.)),hash12(i+1.),f.x),f.y);
}
float fbm(vec2 p) {
  float n=noise(p);p=mat2(1.79,1.07,-1.07,1.79)*p;
  n+=.5*noise(p);p=mat2(1.79,1.07,-1.07,1.79)*p;
  n+=.25*noise(p); n+=.125*noise(2.07*p);return n*.5333;
}
${Wc}
vec3 skyBase(vec3 d){
  float h=clamp(d.y,0.,1.),mu=clamp(dot(d,sun),0.,1.);
  float hot=pow(mu,8.);
  vec3 zen=mix(vec3(.011,.074,.361),vec3(.009,.025,.073),evening);
  vec3 middle=mix(vec3(.098,.282,.884),vec3(.033,.073,.177),evening);
  vec3 horizon=mix(vec3(.61,.839,1.17),vec3(1.36,.683,.223)+hot*vec3(1.083,.398,.083),evening);
  vec3 sky=mix(middle,zen,smoothstep(.04,.52,h));
  sky=mix(sky,horizon,exp(-h*mix(10.8,13.8,evening)));
  sky*=mix(vec3(1.),vec3(.78,.85,.98)-vec3(.126,.11,.047)*frost,alps*smoothstep(.02,.41,d.y));
  sky=mix(sky,sky*vec3(.987,1.89,1.01)+vec3(.02,.025,.012),alps*(1.-frost)*smoothstep(.011,.42,h));
  vec3 sunGlow=(.088*hot+.36*pow(mu,42.)+1.93*pow(mu,283.)+7.*pow(mu,2230.)
    +35.*smoothstep(.999935,.999962,mu))*lightTint;
  if(gold+marine>.001){
    vec3 cinder=mix(vec3(.058,.046,.14),vec3(1.42,.426,.192),exp(-4.4*h));
    sky=mix(sky,cinder,(.35+.39*air)*gold);
    vec3 overcast=mix(vec3(.711,.808,.877),vec3(.078,.119,.212),smoothstep(.014,.47,h));
    overcast+=vec3(.113,.102,.108)*hot;
    sky=mix(sky,mix(overcast,overcast*vec3(.37,.42,.74)+hot*vec3(.317,.172,.145),air),.918*marine);
  }
  vec3 reflected=cloudCeiling(d,3.25);
  return mix(sky,reflected,.723-.35*air)+sunGlow*(.673-.48*evening)*(1.-.96*marine);
}
vec3 skyColor(vec3 d){
  float mu=sat(dot(d,sun));
  float disc=42.*smoothstep(.999978,.999994,mu);
  vec3 direct=lightTint*(disc+.088*pow(mu,28.)+.63*pow(mu,652.))*(1.-.981*marine)*(1.-storm);
  vec3 high=cloudCeiling(d,.07);
  vec3 c=high+direct;
  if(air>.001){
    // Above the lower deck a long, sunlit slant path gives way to a
    // shorter blue column. Separate the slow dome from fine cirrus in
    // the measured radiance, so the dusk field keeps its real structure.
    vec3 base=cloudCeiling(d,4.75);
    float detail=dot((high+.043)/(base+.043),vec3(.23,.65,.12));
    float up=smoothstep(.009,.482,d.y);
    float back=pow(mu,7.);
    vec3 clear=mix(vec3(.124,.266,.539),vec3(.006,.061,.203),smoothstep(.062,.675,d.y));
    float haze=exp(-max(d.y,0.)*8.31);
    vec3 path=mix(clear,vec3(.886,.72,.488)+vec3(1.,.49,.172)*back,haze);
    float veil=smoothstep(.898,1.413,detail)*smoothstep(.061,.192,d.y);
    vec3 silk=vec3(.32,.388,.473)+vec3(1.63,.869,.391)*(.25+back)*(.57+.29*up);
    vec3 clearSky=mix(path,silk,pow(veil,1.38)*.86);
    clearSky+=vec3(.773,.459,.26)*(.185*back+1.733*pow(mu,128.));
    clearSky=mix(clearSky,high*(1.+.46*(detail-1.)),.093+.283*haze);
    c=mix(c,clearSky+direct,air*(1.-.84*marine));
  }
  if(storm>.001){
    vec2 slopes=d.xz/(.25+max(.0,d.y));
    float cloud=.64*fbm(slopes*.95+now*.0028)+.36*fbm(slopes*3.73-now*.005);
    vec3 cold=mix(vec3(.245,.275,.341),vec3(.102,.132,.188),smoothstep(-.15,.64,d.y));
    cold*=.73+.57*cloud;
    cold+=vec3(.079,.085,.088)*pow(max(0.,dot(d,sun)),6.);
    if(storm>.999)return mix(c,cold,.29);
    c=mix(c,cold,.29*storm);
  }
  vec2 uv=.72*d.xz/(max(.001,d.y)+.121);
  uv=mat2(.9,.435,-.435,.9)*uv;
  float cover=fbm(uv*vec2(1.51,2.3)+now*.0011);
  float streaks=fbm(uv*vec2(4.16,6.27)+now*.0027);
  float low=1.-smoothstep(.04,.31,d.y);
  float n=smoothstep(.552,.814,cover*.51+streaks*.58);
  float fringe=smoothstep(.23,.94,n)*(1.-.67*smoothstep(.28,.72,n));
  vec3 wisps=mix(c*.69+vec3(.42,.456,.52),c*.24+vec3(.061,.064,.099)+lightTint*(.088+fringe*.72),evening);
  c=mix(c,wisps,n*smoothstep(.014,.072,d.y)*(.042+.081*low));
  if(evening>.18&&d.y>.008){
    // A separate high layer catches the low sun after the cloud base
    // falls into shadow. Angular projection avoids a painted sky dome.
    vec2 q=vec2(d.x*3.6+d.z*.87+now*.0011,d.y*18.65);
    q.y+=.32*noise(q*vec2(1.63,.35));
    float sheets=.73*fbm(q)+.27*fbm(q*vec2(4.2,3.64));
    float haze=smoothstep(.065,.187,d.y)*(1.-smoothstep(.36,.742,d.y));
    float rim=smoothstep(.462,.638,sheets);
    float glow=.13+pow(sat(dot(d,sun)),3.2);
    vec3 slender=vec3(.058,.064,.108)+vec3(1.02,.693,.412)*glow*(.078+rim*.42);
    c=mix(c,slender,.073*smoothstep(.53,.713,sheets)*haze*evening);
  }
  if(marine>.002){
    float deck=smoothstep(.28,.72,cover*.82+streaks*.24);
    vec3 haze=mix(vec3(.58,.67,.749),vec3(.13,.167,.203),deck);
    haze+=lightTint*pow(sat(dot(d,sun)),13.)*.35;
    c=mix(c,haze,marine*(1.-air)*(.67-.42*low));
  }
  return c;
}
`,Gr=`varying vec2 vUv;
uniform mat3 viewToWorld;
uniform vec2 screen;
uniform vec3 eye;
uniform vec2 lens;
uniform vec2 clipRange;
uniform sampler2D zbuf;
vec3 sight(vec2 uv){return viewToWorld*vec3((uv*2.-1.)*lens,-1.);}
float rangeOf(float z){return clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));}
`,i0=ia+Gr+`
uniform highp sampler3D vapor;
uniform highp sampler3D erosion;
uniform float zTravel;
uniform float fidelity;
uniform float fieldY;
uniform float fieldSize;
uniform float hazeVisibility;
uniform vec2 drift;

uniform highp sampler3D sunScatter;
${n0}
vec4 cloudDescriptor(vec4 cell){
  return vec4(sqrt(cell.g),sqrt(cell.a),sat(.61+2.4*(cell.r-.5)),sqrt(cell.b))*2.-1.;
}
// The learned first layer compresses visibility at this point and a second
// up-sun probe to 3 coordinates. The rest of the network is a 22.8 KiB LUT.
float solarBounce(vec4 cell,vec3 p,vec4 angles){
  vec3 beam=normalize(vec3(.094,.181,-.976));
  vec4 forwardProbe=texture(vapor,p+beam*(20./128.));
  vec3 z=encodeCloud(cloudDescriptor(cell),cloudDescriptor(forwardProbe));
  const vec3 dimensions=vec3(${qc.map(s=>s.toFixed(1)).join(",")});
  vec4 bins=texture(sunScatter,(z*(dimensions-1.)+.5)/dimensions);
  float coded=dot(angles,bins);
  return ${s0.toFixed(4)}*coded*coded;
}

float jitter(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec4 march(vec3 d, float limit, bool sunset){
  // The ocean resets its coordinates every 72 x 1280 m. Keep the axis of
  // travel stationary through the fog blend as well. The alpine field
  // uses independent world coordinates and can scale in every direction.
  vec3 size=sunset?vec3(914.,744.,1280.):vec3(1470.*fieldSize,593.*fieldSize,1280.*mix(1.,fieldSize,alps));
  vec3 origin=sunset?vec3(0.,67.,0.):vec3(0.,fieldY,0.);
  vec3 entry=(eye+vec3(drift.x,0.,drift.y)-origin)/size+vec3(.5,0.,.036);
  if(sunset)entry.x=(eye.x+16.*sin(.019*now))/size.x+.5;
  vec3 vdir=d/size;
  if(!sunset){
    // Rotate the daytime field off the direction of travel to break the
    // corridor into smaller, detached trade-wind cumulus.
    mat2 turn=mat2(64.,-34.,34.,64.)/72.;
    entry.xz=turn*entry.xz+vec2(.762,.321);
    vdir.xz=turn*vdir.xz;
  }
  float pitch=(d.y>=0.?1.:-1.)*max(abs(d.y),.00001);
  float a=((sunset?.002:.454)-entry.y)*size.y/pitch;
  float b=(.999-entry.y)*size.y/pitch;
  float lo=max(1.7,min(a,b)),hi=min(max(a,b),limit);
  if(hi<lo)return vec4(0.);

  float mu=sat(dot(d,sun));
  float broad=pow(mu,8.);
  float aureole=pow(mu,82.);
  float angle=3.*(1.-sqrt(clamp(.5-.5*dot(d,sun),0.,1.)));
  vec4 angles=max(vec4(0.),1.-abs(vec4(0.,1.,2.,3.)-angle));
  float quality=37./fidelity;
  float root=1./length(vdir);
  float j=.5+.084*(jitter(gl_FragCoord.xy)-.5);
  float t=lo+(j+.13)*root*.0021;
  vec3 twilight=min(skyBase(d),sunset?vec3(.74,.672,.547):vec3(.621,.863,1.15));
  vec3 L=vec3(0.);float T=1.;
  float lift=1.-smoothstep(95.,257.,eye.y);
  vec3 shadow=sunset?vec3(.012,.026,.057):vec3(.133,.199,.324);
  vec3 ambient=sunset?vec3(.083,.137,.244):vec3(.39,.48,.56);
  for(int i=0;i<94;i++){
    if(t>hi||T<.012)break;
    vec3 p=entry+vdir*t;
    // Warp the tile on long scales to prevent successive banks from
    // repeating. The large-scale drift is independent of rider speed.
    vec3 q=p;
    float channel=0.;
    float stretch=1.;
    if(sunset){
      float s=p.z-now*(.46/1280.);
      float clear=smoothstep(.146,1.06,.42+.42*cos(4.537856*s+2.03)+.26*sin(7.330383*s-2.84));
      // 24, 162 and 41 full turns across the 72-tile floating origin.
      // The crosswind shears high towers more than the low deck.
      float front=sin(p.z*3.57792497+.7);
      q.x+=.027*sin(p.z*2.094395)+.014*sin(p.z*14.137167+p.y*4.)+
           (p.y-.144)*.095*front;
      q.z+=.023*sin(p.x*10.52+p.y*5.8)*sin(p.z*1.5707963);
      stretch+=1.67*clear;
      q.y=(p.y-.122)*stretch+.122+
          .033*sin(p.x*14.33+2.1*front)*smoothstep(.082,.448,p.y);
      channel=(.096+.013*cos(37.69911*p.z)-abs(q.x-.5))*lift;
      channel-=.168*(1.-lift)+.141*smoothstep(.128,.411,p.y);
      if(q.y>=.992){
        t+=root*clamp((q.y-.903)/stretch,.015,.163);
        continue;
      }
    }
    vec4 m=texture(vapor,q);
    vec4 probe=m;
    float sdf=(m.r-.5)*.2;
    if(sunset){
      sdf=max(sdf,channel);
      float throat=lift*(1.-smoothstep(.056,.193,abs(q.x-.5)));
      m.g=mix(m.g,1.,.78*throat);
      m.a=mix(m.a,.74,.31*lift+.38*throat);
    }else{
      float tail=.027*sin(12.56637*q.z-1.3)*sin(12.56637*q.x+.47);
      sdf=max(sdf+.028+.017*alps,.486+tail+.021*m.a-q.y);
    }
    float rayScale=root/(1.+abs(d.y)*(stretch-1.));
    if(sdf>.019){
      float advance=max(.006,sdf-.0093);
      float leap=rayScale*advance*(.86+.127*j)*max(.975,quality*.63);
      if(sunset)L+=T*leap*.000157*m.g*vec3(1.,.666,.27)*(.094+.726*broad+1.33*aureole);
      t+=leap;
      continue;
    }
    // Rotation maps that wrap to 34 X and 64 Z periods. The erosion
    // noise must cover whole periods too, including all higher octaves.
    vec3 detail=q*vec3(sunset||alps>.5?1.97:67./34.,1.71,2.5);
    vec4 n=texture(erosion,detail+vec3(0.,now*.00072,.04));
    vec4 tuft=texture(erosion,detail*4.+n.gba*.052+vec3(.32,now*.0018,.59));
    float fleck=texture(erosion,detail*11.+tuft.bga*.062+vec3(now*.0025,0.,.43)).r;
    float micro=.614*n.r+.358*tuft.r+.171*fleck+.064*tuft.b;
    float density=.5-sdf*163.+(micro-.626)*3.856;
    if(sunset)density+=1.98*(micro-.616)+.52*(tuft.b+n.g-.88);
    else density+=1.87*(micro-.616)+.64*(n.b+tuft.g-.877);
    density=smoothstep(.08,1.03,density);
    if(!sunset)density*=smoothstep(.452,.566,q.y+n.g*.047);
    // Keep the view navigable when the route passes through a cloud.
    if(sunset){
      float window=smoothstep(5.,36.,t);
      float pass=smoothstep(.031,.084,abs(p.x-.5))+.74*smoothstep(148.,325.,t);
      density*=window*sat(pass+.083);
    }
    float stepSize=rayScale*max(.00212,.0019+t/root*.00246)*quality;
    stepSize*=mix(1.97,.91,smoothstep(0.,.43,density));
    if(density>.009){
      float single=sunset?m.g:m.b;
      float sky=m.a;
      float scatter=single*(.934+micro*.145);
      float darkening=.759+.251*micro+.061*n.g+.096*tuft.g;
      float softness=smoothstep(.075,.96,sky);
      vec3 colour=shadow*(.75+.31*micro)+ambient*softness;
      if(sunset){
        float rim=pow(max(.0,scatter),2.06);
        float altitude=.69+.412*smoothstep(.095,.448,q.y)+.28*lift;
        float mist=pow(single,.6)*(.052+.138*broad);
        float volume=sky*.148*(.24+.78*broad);
        vec3 ivory=vec3(1.12,.872,.541);
        vec3 silver=vec3(2.16,1.372,.592);
        float glow=.135+.403*broad+2.1*aureole;
        // Map the scalar in-scattering estimate into the existing warm
        // exposure. Keep the thin, bright direct rim on its own path.
        float indirect=solarBounce(probe,q,angles);
        float transport=indirect*(.069+.036*broad)+.071*(mist+volume);
        // Dynamic detail below the resolution of the offline light field.
        // A sunward offset exposes the bright side of each turbulent fold.
        float slope=0.;
        if(fidelity>23.){
          float above=texture(erosion,detail+vec3(.003,now*.00072+.006,.0075)).r;
          slope=n.r-above;
        }
        float veil=1.-smoothstep(.23,.92,density);
        float enrich=clamp(.901+.731*slope+.27*(tuft.r-.463)+.133*(fleck-.43),.523,1.42);
        float wrap=smoothstep(.031,.68,single+.387*indirect);
        float facing=max(0.,.72*slope+.33*(tuft.r-.38)+.12*veil);
        float glint=wrap*facing*(.191+.252*broad+.46*aureole);
        colour+=ivory*(transport+scatter*.119);
        colour+=vec3(.068,.106,.16)*softness*sqrt(single);
        colour+=silver*glint;
        darkening*=enrich;
        colour+=silver*rim*glow;
        colour*=altitude*darkening;
      }else{
        float diffuse=pow(scatter,.97);
        float fresh=smoothstep(.468,.621,q.y+n.b*.022);
        colour+=vec3(1.35,1.27,1.17)*(.068+.928*diffuse+.286*sky)*(.608+.392*fresh);
        colour+=lightTint*(.234+.61*broad+1.39*aureole)*diffuse;
        colour*=.762+.28*micro+.137*tuft.r;
        colour*=darkening;
      }
      if(gold>.001){
        vec3 blue=mix(vec3(.178,.097,.156),vec3(.045,.043,.103),single);
        vec3 dusk=mix(blue,colour*vec3(1.341,.713,.476),smoothstep(.08,.961,single+.27*sky));
        dusk+=vec3(1.,.417,.167)*(.157+.79*broad)*single;
        colour=mix(colour,dusk,gold*(sunset?.518:.931));
      }
      if(marine>.001){
        vec3 pewter=mix(vec3(.063,.101,.153),vec3(.87,.912,.98),sky*.58+single*.45);
        vec3 slate=colour*vec3(.514,.554,.703)+vec3(.018,.025,.061);
        colour=mix(colour,sunset?slate:pewter,marine*.88);
      }
      float dist=sunset?smoothstep(288.,2670.,t):smoothstep(1048.,6720.,t/fieldSize);
      colour=mix(colour,twilight,dist*.687);
      float trans=exp(-density*stepSize/root*(sunset?163.:97.));
      L+=T*(1.-trans)*colour;
      T*=trans;
    }
    t+=stepSize*(.921+.158*j);
  }
  return vec4(L,1.-T*smoothstep(.012,.068,T));
}
// A second volume for a dense, low stratus ceiling. Integrate in distance
// order and terminate at the first opaque surface from the depth buffer.
vec4 stratus(vec3 d,float limit){
  float T=1.;
  vec3 L=vec3(0.);
  float t=23.;
  float j=.14*(jitter(gl_FragCoord.xy)-.5);
  float hi=min(limit,3700.);
  for(int k=0;k<26;k++){
    float stepSize=20.+t*.19;
    stepSize=min(stepSize,hi-t);
    if(stepSize<=0.||T<.016)break;
    vec3 p=eye+d*(t+stepSize*(.5+j));
    vec3 q=(p+vec3(3.4*now,0.,now*.45))*vec3(.00083,.00163,.00094);
    vec4 f=texture(erosion,q);
    vec4 fluff=texture(erosion,q*3.2+f.gba*.29);
    float head=p.y-fieldY+484.*(f.r-.51)+247.*(fluff.b-.52)+96.*(fluff.a-.43);
    float mass=smoothstep(-152.,168.,head);
    float lower=smoothstep(.61,.89,.67*f.b+.33*fluff.r)*.68;
    float mist=.000051+.000044*f.g+.0019*mass+.00082*lower;
    float a=1.-exp(-mist*stepSize*smoothstep(20.,202.,t));
    vec3 tint=mix(vec3(.232,.26,.319),vec3(.308,.345,.41),.65*fluff.g+.35*f.r);
    tint*=1.-.26*smoothstep(.06,.63,d.y);
    L+=tint*T*a;
    T*=1.-a;
    t+=stepSize;
  }
  return vec4(L,1.-T);
}
void main(){
  vec3 ray=sight(vUv);float k=length(ray);
  vec3 d=ray/k;
  float depth=rangeOf(texture2D(zbuf,vUv).x)*k;
  if(depth<11.&&air>.02)depth=3300.;
  if(depth<8.||hazeVisibility<.002){gl_FragColor=vec4(0.);return;}
  if(storm>.999){gl_FragColor=stratus(d,depth);return;}
  vec4 daytime=vec4(0.),flight=vec4(0.);
  if(air<.999)daytime=march(d,min(depth,6800.*fieldSize),false);
  if(air>.001)flight=march(d,min(depth,3080.),true);
  gl_FragColor=mix(daytime,flight,air)*hazeVisibility;
  if(storm>.001)gl_FragColor=mix(gl_FragColor,stratus(d,depth),storm);
}`,c0=ia+Gr+o0+e0+_1+`
uniform sampler2D sceneTex;
uniform sampler2D cloudsTex;
uniform vec2 sunScreen;
uniform vec2 focal;
uniform float flare;
uniform float boost;
uniform float grain;
uniform float velo;
uniform float optics;
uniform float motion;

${X1}
vec3 base(vec2 uv){
  vec3 c=texture2D(sceneTex,uv).rgb;
  vec4 v=texture2D(cloudsTex,uv);
  return c*(1.-v.a)+v.rgb;
}
void main(){
  vec2 p=vUv-.5;
  vec2 uv=.5+p*(1.-optics*(.046-.092*dot(p,p)));
  float edge=dot(p,p),depth=rangeOf(texture2D(zbuf,uv).x);
  vec3 color=base(uv);
  if(depth<11.)color=texture2D(sceneTex,uv).rgb;
  vec2 asp=vec2(screen.x/screen.y,1.);
  // Keep the frame centre sharp. Preserve the direction of travel
  // through an apex even as the driver's eyes look into the bend.
  float perimeter=smoothstep(.151,.69,length(p*vec2(1.323,.98)));
  float scale=1./max(1.92,depth);
  float nearFade=smoothstep(.94,1.78,depth);
  float distant=1.-smoothstep(15.,115.,depth);
  float vignette=perimeter*nearFade*optics*motion;
  if(air>.001)vignette*=1.-.93*air*(1.-smoothstep(4.92,5.17,depth));
  vec2 zoom=(uv-focal)*((velo*(.003+.018*distant)+boost*(.016+.035*distant+.03*scale))*mix(.16,1.,distant));
  vec2 advance=(uv-focal)*velo*.458*scale;
  vec2 stepUV=mix(advance*.44+zoom*.55,opticalFlow(uv-.5,depth,boost)+zoom*(.144+.64*boost),measured);
  stepUV*=vignette;
  float pixels=length(screen*stepUV);
  if(pixels>.84){
    stepUV*=min(1.,screen.y*.061/pixels);
    int taps=pixels<5.?4:(pixels<12.?7:10);
    float stride=.94/float(taps);
    float shift=(hash12(gl_FragCoord.xy)-.5)*.69;
    vec3 streak=color*1.57;
    for(int i=0;i<10;i++){
      if(i>=taps)break;
      vec2 v=uv+stepUV*((float(i)+.5+shift)*stride-.47);
      vec3 sampleRGB=texture2D(sceneTex,v).rgb;
      if(depth>11.)sampleRGB=base(v);
      streak+=sampleRGB;
    }
    color=streak/(float(taps)+1.57);
  }
  if(roof.x>.001)color=portalLight(color,sight(uv)*depth,texture2D(sceneTex,uv).a);
  vec2 toward=sunScreen-uv;
  float radial=length(toward*asp);
  vec3 halo=vec3(0.);
  if(flare>.001){
    float visibility=step(.9999,texture2D(zbuf,sunScreen).x)*(1.-texture2D(cloudsTex,sunScreen).a);
    float rays=0.;
    for(int i=0;i<10;i++){
      vec2 q=uv+toward*(float(i)+hash12(gl_FragCoord.xy))*.092;
      rays+=step(.99991,texture2D(zbuf,q).x)*(1.-texture2D(cloudsTex,q).a);
    }
    float veil=(.013+.063*evening+.069*air)*rays*.1*pow(max(1.-radial,0.),3.)*smoothstep(0.,17.,depth);
    float streak=.075*exp(-abs(toward.y)*428.)*exp(-radial*3.);
    vec2 ghost=(p+(.5-sunScreen)*(-.92))*asp;
    float rim=exp(-abs(length(ghost)-.289)*103.);
    float glint=exp(-length(ghost)*19.);
    halo+=lightTint*(veil+optics*visibility*(streak+.007*rim));
    halo+=vec3(.015,.043,.059)*glint*visibility*optics;
  }
  vec3 bloom=vec3(0.);
  if(max(color.r,max(color.g,color.b))>1.26||radial<.212||boost>.01){
    for(int i=0;i<8;i++){
      float a=2.4*float(i);
      vec2 delta=vec2(cos(a),sin(a))*(2.+float(i)*.7)/screen;
      bloom+=max(base(uv+delta)-1.19,vec3(0.));
    }
  }
  color*=1.-ambientContact(uv,depth);
  if(depth<25.){
    vec3 pos=eye+sight(uv)*depth;
    float tyre=max(contactShadow(pos,tread[0],tread[1]),contactShadow(pos,tread[2],tread[3]));
    color*=1.-tyre*(1.-smoothstep(18.,25.,depth));
  }
  color+=bloom*.0046+halo*flare;
  if(marine>.002&&air<.998){
    // Low sea haze gets denser toward the horizon. The same fog leaves the
    // board and breaker readable while concealing only the distant islands.
    float column=1.-exp(-.0027*max(0.,min(depth,2400.)-26.));
    vec3 ray=normalize(sight(uv));
    float bank=1.-smoothstep(.032,.268,ray.y);
    vec3 haze=vec3(.464,.554,.633)+.119*pow(sat(dot(ray,sun)),5.);
    color=mix(color,haze,marine*column*bank*.582*(1.-air));
    color=mix(color,color*vec3(.725,.828,.888),marine*(1.-air)*.68);
  }
  color=expose(color,uv);
  color*=1.-.382*edge;
  color=film(color*1.024);
  if(storm>.001){
    float luma=dot(color,vec3(.2126,.7152,.0722));
    color=mix(color,mix(vec3(luma),color,.675)*vec3(.958,.978,1.013),storm);
  }
  if(marine>.001){
    float luma=dot(color,vec3(.2126,.7152,.0722));
    color=mix(color,vec3(luma),marine*(.274-.146*air));
  }
  color=mix(color,vec3(.814,.851,.902),liftFade);
  color+=grain*(hash12(gl_FragCoord.xy+fract(now))-.5)/214.;
  gl_FragColor=vec4(color,1.);
}`,Yo=`
float cloudShade(vec3 p,float t,float travel){
  vec2 a=(p.xz+vec2(-.74*t,travel+.46*t)+p.y*vec2(.42,-.68))*.00872664626;
  float k=sin(1.87*a.x+2.*a.y)+cos(2.41*a.x-a.y)+.73*sin(4.29*a.x+4.*a.y)+.21*sin(9.31*a.x-6.*a.y);
  return 1.-.32*smoothstep(.43,2.05,k);
}`;function l0(){const t=new Uint8Array(1048576),o=new Float32Array(8**3*3);let a=1291231;const n=()=>(a^=a<<13,a^=a>>>17,a^=a<<5,(a&16777215)/16777216);for(let c=0;c<o.length;c++)o[c]=.063+.874*n();for(let c=0;c<64**3;c++){const f=(c%64+.5)/8,l=((c>>6)%64+.5)/8,i=((c>>12)+.5)/8,h=f|0,p=l|0,d=i|0;let u=2,m=2;for(let g=-1;g<=1;g++)for(let v=-1;v<=1;v++)for(let x=-1;x<=1;x++){const w=3*((h+g&7)+8*(p+v&7)+64*(d+x&7)),b=h+g+o[w]-f,y=p+v+o[w+1]-l,k=d+x+o[w+2]-i,z=b*b+y*y+k*k;z<u?(m=u,u=z):m=Z(m,z)}t[4*c]=Math.round(255*U(1.106-Math.sqrt(u))),t[4*c+1]=Math.round(255*U(1.92*(Math.sqrt(m)-Math.sqrt(u)))),t[4*c+2]=n()*255,t[4*c+3]=n()*255}const r=new tr(t,64,64,64);return r.minFilter=r.magFilter=st,r.format=Dt,r.wrapS=r.wrapT=r.wrapR=qe,r.needsUpdate=!0,r}const ne=s=>({value:s});function f0(){return{sun:ne(new Ce(.44,.46,-.83).normalize()),lightTint:ne(new $e(1,.84,.65)),windEast:ne(new Re),shelter:ne(0),roof:ne(new Ce),gold:ne(0),marine:ne(0),alps:ne(0),frost:ne(0),storm:ne(0),liftFade:ne(0),evening:ne(.22),air:ne(0),now:ne(0),zTravel:ne(0),tangent:ne(new Ce),fieldY:ne(200),fieldSize:ne(1),hazeVisibility:ne(1),drift:ne(new Re)}}function en(s,e,t,o,a,n,r,c,f=0){const l=!!(n.alpine||n.extreme);if(n.extreme&&(f=Number(n.snow||0)),s.alps.value=+l,s.frost.value=f,s.windEast.value.set(.034*S(r*.018)+.023*S(r*.00613),.04*P(.013*r)-.028),s.shelter.value=.737*(n.cover||0)+.221*(n.bore||0),s.roof.value.set(n.cover||0,n.bore||0,n.opening||0),s.now.value=r,s.zTravel.value=l?0:-(c%92160),s.hazeVisibility.value=1,s.storm.value=n.storm??0,s.liftFade.value=n.liftFade??0,s.tangent.value.set(n.dx||0,n.dy||0,-(n.dn??1)),l){s.evening.value=0,s.air.value=0,s.fieldY.value=a.position.y+111,s.fieldSize.value=2.5,s.drift.value.set(r*1.45,-r*.54);const g=s.sun.value.set(-1,n.extreme?.73:.97,-.5).normalize(),v=e.target.position.set(n.x+n.dx*16,n.y+n.dy*10,n.z-n.dn*16);if(e.position.copy(v).addScaledVector(g,128),s.lightTint.value.setRGB(1.118,1.02,.895),e.color.copy(s.lightTint.value),e.intensity=3.42,t.color.setRGB(.427-.21*f,.66-.25*f,1.11),t.groundColor.setRGB(.377+.05*f,.327+.2*f,.342+.39*f),t.intensity=1.43,o.fog.color.setRGB(.682,.84,1.08),o.fog.density=n.extreme?32e-5:247e-6,n.powder){const x=s.storm.value;s.fieldY.value=B(s.fieldY.value,G(-84,a.position.y+18)+84*S(.0057*n.s),x),s.lightTint.value.lerp(new $e(.86,.92,1),x),e.color.copy(s.lightTint.value),e.intensity=B(3.42,.627,x),t.color.lerp(new $e(.755,.824,.957),x),t.groundColor.lerp(new $e(.522,.587,.71),x),t.intensity=B(1.43,1.91,x),o.fog.color.lerp(new $e(.216,.24,.302),x),o.fog.density=B(26e-5,289e-6,x)}return}const i=D(.14,.965,n.air||0),h=s.gold.value,p=s.marine.value,d=U(.028+.054*S(n.s*.0021-1)+.986*i+.968*h);s.drift.value.set(.74*r,s.zTravel.value+.46*r),s.fieldSize.value=1-.153*p,s.fieldY.value=-46-47*p+.788*G(0,a.position.y-84),s.evening.value=d,s.air.value=i;const u=s.sun.value.set(B(.45+.217*h,.076,i),B(.735-.614*h,.112-.061*h,i),B(-.632,-.99,i)).normalize();s.lightTint.value.setRGB(1.087+.22*d,.999-.313*d,.856-.58*d);const m=e.target.position.set(n.x+n.dx*14,n.y+n.dy*8,-n.s+c-14);e.position.copy(m).addScaledVector(u,128),e.color.copy(s.lightTint.value),e.intensity=(3.26-.719*d+.397*i)*(1-.704*p),t.color.setRGB(.55+.076*d,.74-.061*d,1.07),t.groundColor.setRGB(.405+.08*d,.347-.01*d,.285+.23*i),t.intensity=1.41-.399*h+.254*p,o.fog.color.setRGB(B(.44,.61,d),B(.69,.373,d),B(1.01,.266,d)),o.fog.density=B(B(.002,94e-5,D(29,304,n.y)),82e-5,i)}class h0{constructor(e,t,o,a,n){this.tyres=[new mi,new mi],this.cameraFlow=new $1,this.motion=1,this.forward=new Ce,this.ren=e,this.cam=t,this.world=o,this.light=a;const c=e.extensions.has("EXT_color_buffer_float")||e.extensions.has("EXT_color_buffer_half_float")?Mc:Dc;this.main=new Qs(4,4,{type:c,depthTexture:new Cc(4,4,Tc)}),this.ambient=new Qs(4,4,{depthBuffer:!1,magFilter:ci,minFilter:ci}),this.haze=new Qs(4,4,{type:c,depthBuffer:!1});const f=new tr(new Uint8Array(n),128,128,128);f.minFilter=f.magFilter=st,f.format=Dt,f.wrapS=f.wrapT=f.wrapR=qe,f.needsUpdate=!0;const l=new tr(a0(),...qc);l.format=Dt,l.minFilter=l.magFilter=st,l.needsUpdate=!0,this.U={...a,ambientTex:ne(this.ambient.texture),occlusion:ne(0),sampleCount:ne(14),sunScatter:ne(l),vapor:ne(f),erosion:ne(l0()),viewToWorld:ne(new r1),eye:ne(t.position),lens:ne(new Re),clipRange:ne(new Re(t.near,t.far)),screen:ne(new Re),zbuf:ne(this.main.depthTexture),sceneTex:ne(this.main.texture),cloudsTex:ne(this.haze.texture),cloudSize:ne(new Re),sunScreen:ne(new Re),flare:ne(0),boost:ne(0),tread:ne(this.tyres.flatMap(p=>[p.rear,p.front])),angularRate:ne(this.cameraFlow.angle),travelRate:ne(this.cameraFlow.travel),measured:ne(0),focal:ne(new Re(.5,.5)),motion:ne(1),grain:ne(1),velo:ne(0),fidelity:ne(37),optics:ne(1)};const i=new Me(new na(2600,24,20),new Qe({uniforms:a,side:i1,depthWrite:!1,vertexShader:`varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:ia+"varying vec3 dir;void main(){gl_FragColor=vec4(skyColor(normalize(dir)),1.);}"}));i.renderOrder=-999,i.frustumCulled=!1,o.add(i),this.sky=i,this.camera=new Ac(-1,1,1,-1,0,1);const h=p=>{const d=new Me(new Oo(2,2),new Qe({depthTest:!1,depthWrite:!1,uniforms:this.U,vertexShader:r0,fragmentShader:p}));return d.frustumCulled=!1,d};this.meter=new K1(this,h,c),this.contact=h(Gr+t0),this.volume=h(i0),this.finish=h(c0)}resize(e,t,o){const a=[68e4,126e4,231e4,83e5][o],n=Z(Math.sqrt(a/(e*t)),window.devicePixelRatio||1),r=G(2,Math.round(e*n)),c=G(2,Math.round(t*n));this.ren.setSize(r,c,!1),this.main.setSize(r,c),this.meter.resize(r,c,o);const f=[3.7,3,2.6,2.48][o];this.haze.setSize(Math.ceil(r/f),Math.ceil(c/f)),this.ambient.setSize(Math.ceil(r*.5),Math.ceil(c*.5)),this.U.sampleCount.value=o===3?19:13,this.U.occlusion.value=o>=2?.86:0,this.U.screen.value.set(r,c),this.U.cloudSize.value.set(this.haze.width,this.haze.height),this.U.fidelity.value=[21,29,37,45][o];const l=o>=2?Math.min(4,this.ren.capabilities.maxSamples):0;this.main.samples!==l&&(this.main.dispose(),this.main.samples=l)}render(e,t,o,a=0){const{ren:n,main:r,haze:c,cam:f,U:l,light:i,world:h}=this;f.updateMatrixWorld(),this.tyres[0].set(this.hero),this.tyres[1].set(this.friend),l.measured.value=Number(this.cameraFlow.sample(f,i.now.value,e,this.view,a)),this.sky.position.copy(f.position),l.viewToWorld.value.setFromMatrix4(f.matrixWorld);const p=Math.tan(f.fov*Math.PI/360);l.lens.value.set(p*f.aspect,p);const d=this.forward.copy(i.tangent.value).transformDirection(f.matrixWorldInverse),u=G(.43,-d.z);l.focal.value.set(.5+U(.5*d.x/(u*p*f.aspect),-.155,.155),.5+U(.5*d.y/(u*p),-.175,.175)),l.liftFade.value=G(l.liftFade.value,this.transition||0),l.motion.value=U(this.motion,0,2);const m=new Ce().copy(f.position).addScaledVector(i.sun.value,500).project(f);l.sunScreen.value.set(.5+.5*m.x,.5+.5*m.y),l.flare.value=m.z<1?1-D(.84,1.08,G(Math.abs(m.x),Math.abs(m.y))):0,l.flare.value*=1-i.storm.value,l.boost.value=t,l.velo.value=U(e/17,0,1.55),l.optics.value=o?1:0,n.setRenderTarget(r),n.render(h,f),l.occlusion.value>.001&&(n.setRenderTarget(this.ambient),n.render(this.contact,this.camera)),n.setRenderTarget(c),n.render(this.volume,this.camera),this.meter.run(n,this.camera,this.view,i.now.value),n.setRenderTarget(null),n.render(this.finish,this.camera)}}const Ut=1024,Gs=32,Jc=32,nr=Gs*Jc,Ia=3.25,ja=72/Gs,d0=`vec2(${Ut*Ia}.,${nr*ja}.)`;class p0{constructor(){this.data=new Uint8Array(Ut*nr*2);const e=this.texture=new bt(this.data,Ut,nr,Fc);e.wrapT=qe,e.magFilter=st,e.minFilter=wo,e.generateMipmaps=!0}add(e,t,o){const a=(e/72&Jc-1)*Ut*Gs;o?this.data.set(o,a*2):this.raster(t,this.data,a),this.texture.needsUpdate=!0}raster(e,t=new Uint8Array(2*Ut*Gs),o=0){const a=e.attributes.position.array,n=e.index.array;t.fill(0,2*o,2*(o+Ut*Gs));for(let r=0;r<n.length;r+=3){const c=n[r]*3,f=n[r+1]*3,l=n[r+2]*3,i=a[c+1],h=a[f+1],p=a[l+1];if(Math.max(i,h,p)<-16)continue;const d=a[c]/Ia+Ut/2-.5,u=a[f]/Ia+Ut/2-.5,m=a[l]/Ia+Ut/2-.5,g=Math.max(0,Math.ceil(Math.min(d,u,m))),v=Math.min(Ut-1,Math.floor(Math.max(d,u,m)));if(v<g)continue;const x=-a[c+2]/ja-.5,w=-a[f+2]/ja-.5,b=-a[l+2]/ja-.5,y=Math.ceil(Math.min(x,w,b)),k=Math.floor(Math.max(x,w,b)),z=(u-d)*(b-x)-(m-d)*(w-x);if(Math.abs(z)<1e-8)continue;const M=(b-x)/z,C=(x-w)/z;for(let R=y;R<=k;R++){let A=M*(g-d)-(m-d)*(R-x)/z,F=C*(g-d)+(u-d)*(R-x)/z,T=2*(o+R*Ut+g);for(let V=g;V<=v;V++,T+=2,A+=M,F+=C){if(A<-1e-5||F<-1e-5||A+F>1.00001)continue;const L=i+(h-i)*A+(p-i)*F;t[T]=Math.max(0,Math.min(255,128+8*L)),t[T+1]=Math.max(0,Math.min(255,191+112*L))}}}return t}}const Hc=2.37;function Zc(s){const e=s*Math.PI*2/8192;return{x:1940+183*Math.sin(e*3)+107*Math.sin(e*5),s:s+4390+112*Math.sin(e*4),rise:.992+.29*Math.sin(e*3+.8)}}function u0(s){const a=new Uint8Array(1048576).fill(255);for(let r=0;r<1024;r++){const c=Zc(r*8),f=255*Math.sqrt((16+8/c.rise)/768);for(let l=32;l<1024;l++){const i=l*8-2304;if(i<2016)s[r*2048+512+i/4]>=37&&(a[r*1024+l]=0);else{const h=(i-c.x)/Hc;if(h<128||h>2040)continue;const p=Math.round((c.s+h*.32)*.25)&2047;s[p*1024+512+Math.round(h/4)]>=f&&(a[r*1024+l]=0)}}}for(let r=-32*1024;r<1048576;r++){const c=r&1048575,f=r-1024&1048575;a[c]=Math.min(a[c],a[c-1&1048575]+8,a[f]+8,a[f-1&1048575]+11,a[f+1&1048575]+11)}for(let r=1048576+32*1024-1;r>=0;r--){const c=r&1048575,f=r+1024&1048575;a[c]=Math.min(a[c],a[c+1&1048575]+8,a[f]+8,a[f-1&1048575]+11,a[f+1&1048575]+11)}const n=new bt(a,1024,1024,Rc);return n.wrapT=qe,n.magFilter=st,n.minFilter=wo,n.generateMipmaps=!0,n.needsUpdate=!0,n}const m0=Yo+`
uniform float zTravel,coastal;
uniform sampler2D bed,reefField;
uniform float reefOrigin;

vec3 islandWater(vec2 p,vec3 V,float d){
  float t=waterClock.y;
  vec2 wind=vec2(.00034*p.x-p.y/5120.,p.y/1536.+.00029*p.x);
  vec4 gust=seaNoise(wind+vec2(.00041,-.00027)*now);
  vec4 trade=textureLod(waterMap,wind/vec2(3.,5.)+vec2(.00032,-.00017)*now,3.);
  vec4 weather=textureLod(polarMap,wind/vec2(2.,5.)+vec2(-.00016,.00014)*now,3.65);
  vec2 drift=(weather.ag-.5)*.071+(trade.rg-.5)*.013;
  vec2 wave=vec2(.00091*p.x+p.y/3072.,p.y/512.-.00058*p.x)+drift;
  vec4 w=seaNoise(wave+vec2(.001,-.003)*t);
  vec4 crossSea=seaNoise(vec2(wind.y,-wind.x)*vec2(3.,4.)+vec2(.002,.001)*t+.76*drift.yx);
  vec4 chopSea=texture2D(waterMap,wave*vec2(3.,6.)+vec2(.003,-.012)*t,-.28);
  vec2 packet=vec2(.00178*p.x+p.y/1536.,p.y/384.-.00103*p.x);
  vec4 roll=polar(packet+t*vec2(.002,-.006));
  vec2 shift=(roll.ga-.5)*.043+(w.bg-.5)*.019;
  vec4 froth=polar(wave*vec2(7.,5.)+shift+vec2(.012,-.021)*t);
  float broad=1.-smoothstep(845.,5470.,d);
  float breeze=smoothstep(.271,.683,.28*gust.b+.27*trade.r+.45*trade.b);
  float breaking=smoothstep(.05,.95,breeze+.31*marine);
  vec2 swell=(w.rg-.5)*.31+(crossSea.gr-.5)*vec2(-.135,.264);
  vec2 slope=(swell+(chopSea.rg-.5)*.312)*(.69+.52*breaking)*(.61+.39*broad);
  float nearWater=1.-smoothstep(18.,228.,d);
  if(nearWater>0.)slope+=nearWater*(chop(mapped.xy)*.406+oceanNormal.xz);
  // Near land the same cloud shadow crosses trees, road and water.
  // Offshore, softer patches and changing wind roughness dominate.
  float remote=smoothstep(127.,1086.,d);
  vec3 drifted=at+vec3(drift.x,0.,drift.y)*819.*remote;
  float localShade=cloudShade(drifted,now,zTravel);
  float overcast=smoothstep(.264,.726,.56*weather.a+.27*weather.g+.17*gust.r);
  float sunlight=mix(localShade,.63+.39*overcast,.59*remote);
  float skies=smoothstep(.223,.729,trade.b*.31+gust.b*.26+.43*weather.g);
  float light=(1.-1.39*(1.-sunlight))*(.653+.59*skies);

  // The near chart is rasterised from the actual coast geometry. Its
  // levels give local depth and the land fraction over 3, 16 and 150 m.
  const vec2 span=${d0};
  vec2 uv=vec2(.5,0.)+vec2(at.x,-at.z-zTravel)/span;
  float nearCoast=(1.-smoothstep(1300.,1570.,d))*(1.-smoothstep(19.,58.,at.z-cameraPosition.z));
  float origin=(-cameraPosition.z-zTravel)/span.y;
  vec2 rim=textureLod(bed,uv,0.).rg;
  float beach=textureLod(bed,uv,2.25).g;
  float shelf=textureLod(bed,uv,4.8).g;
  float bay=textureLod(bed,vec2(uv.x,max(uv.y,origin+8./span.y)),6.).g;
  float depth=max(0.,16.-31.875*rim.r+at.y);
  vec2 sandBar=(trade.gr-.5)*213.+(gust.gb-.5)*116.+(w.gb-.5)*33.;
  vec2 sandUV=uv+sandBar/span;
  sandUV.y=clamp(sandUV.y,origin-59./span.y,origin+1620./span.y);
  float sand=textureLod(bed,sandUV,4.64).r;
  float under=mix(depth,max(3.6,15.77-31.875*sand),smoothstep(1.3,5.1,depth));
  float floorLight=max(0.,exp(-under*.138)-.09);
  float reef=sat(.92*floorLight+.35*smoothstep(.02,.55,shelf)+.29*smoothstep(.01,.48,bay));

  // A continuous coast-distance chart follows both offshore island chains.
  // Its wide sampling footprint hides the 8 m terrain grid. The wave
  // slows and refracts as it crosses the bank and approaches the shore.
  vec2 atoll=vec2(at.x+2308.,reefOrigin-at.z+4.)/8192.;
  float reefs=255.*texture2D(reefField,atoll,.46).r;
  float charted=max(smoothstep(337.,544.,abs(at.x)),1.-nearCoast)
                *(1.-smoothstep(3910.,5250.,d));
  float vicinity=sat(.67*shelf+.81*bay+.41*beach);
  float sandbank=mix(255.,128.*(1.-vicinity),nearCoast*smoothstep(.003,.098,vicinity));
  float range=mix(sandbank,reefs,charted);
  float barrier=max(.03,range+(gust.g-.5)*34.+(trade.g-.5)*57.+(roll.a-.5)*23.+(w.b-.5)*8.);
  float lagoon=(1.-smoothstep(4.,161.,barrier))*(.37+.44*trade.r+.23*gust.b);
  float basis=max(reef*nearCoast,lagoon);
  float coral=.39*roll.g+.21*chopSea.b+.24*crossSea.g+.16*gust.b;
  float shallow=sat(basis*(.72+.58*coral));

  float phase=.123*barrier+6.44*(1.-exp(-barrier*.028))+1.17*waterClock.x;
  phase+=1.43*w.g+.74*roll.g;
  float width=min(3.141593,fwidth(phase));
  float visible=1.-smoothstep(.4,3.07,width);
  float pulse=cos(phase);
  float band=1.-smoothstep(33.,69.,abs(barrier-77.));
  float exposure=smoothstep(.315,.62,.39*gust.g+.29*trade.b+.32*crossSea.g);
  float energy=band*exposure*(.65+.61*breeze);
  float breaker=mix(.134,smoothstep(.811-.075*width,.986,pulse),visible)*energy;
  float remains=mix(.27,smoothstep(.095,.948,cos(phase-.869)),visible)*energy;
  float foamBody=smoothstep(.188,.782,.41*froth.r+.32*roll.g+.27*chopSea.a);
  float principal=.29+.64*foamBody+.23*froth.g;
  float lines=breaker*principal+remains*(.07+.42*foamBody);
  float tide=depth*1.42+1.71*waterClock.x+2.4*w.b+.72*roll.g;
  float washline=smoothstep(.24,.96,cos(tide));
  float fringe=sat(.72*rim.g+.87*beach+.51*exp(-depth*.82));
  float wash=(fringe+(.19+.49*washline)*shelf)*principal*nearCoast;
  float surge=(1.-smoothstep(3.,21.,range+8.*(w.g-.5)))*principal*charted;
  float crest=.64*w.g+.26*chopSea.g+.1*crossSea.b;
  float caps=smoothstep(.674,.856,crest)*smoothstep(.406,.727,chopSea.b+.24*froth.r);
  float foam=sat((.11+.51*breaking)*caps*broad+.72*wash+.84*surge+.92*lines);

  // Shade the lee of the front. Breaking foam scatters sunlight a little
  // into the nearby trough and the shallow bed focuses narrow moving rays.
  slope*=1.+.58*energy*visible*sin(phase);
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 refl=reflect(-V,n);
  float horizonView=smoothstep(-.24,.17,refl.y);
  float offshore=smoothstep(.239,.78,.35*trade.g+.22*gust.b+.43*weather.a);
  vec3 water=mix(vec3(.001,.029,.081),vec3(.004,.126,.188),offshore);
  water*=.89+.22*roll.a+.087*(crossSea.b-.5);
  float vent=smoothstep(.286,.759,.32*roll.g+.31*crossSea.b+.22*trade.a+.15*froth.g);
  vec3 coralBed=mix(vec3(.008,.185,.218),vec3(.012,.328,.347),vent);
  vec3 brightBed=mix(vec3(.026,.378,.342),vec3(.209,.626,.511),vent);
  water=mix(water,coralBed,smoothstep(.027,.651,shallow));
  water=mix(water,brightBed,smoothstep(.389,1.,shallow));
  if(seaDetail>.5&&nearWater>0.){
    vec2 bedUV=mapped.xy+refract(-V,n,.75).xz*min(8.,under);
    vec4 sunFocus=polar(bedUV*.062+vec2(.013,-.019)*t);
    float clarity=nearWater*shallow*smoothstep(.049,.68,V.y);
    water+=vec3(.107,.26,.178)*sunFocus.b*clarity*(.41+.78*vent);
  }
  water*=light*(.807+.294*dot(n,sun))*(.84+.315*coral);
  water*=1.-.216*energy*visible*(.5+.5*sin(phase-.46));
  water+=vec3(.016,.112,.077)*light*remains;
  water*=mix(vec3(1.),vec3(.782,.534,.716),gold*(1.-.5*air));
  water*=mix(vec3(1.),vec3(.726,.718,.787),marine);
  float fresnel=.022+.356*pow(1.-sat(dot(n,V)),4.67);
  vec3 sky=min(skyBase(vec3(refl.x,abs(refl.y),refl.z)),vec3(1.47));
  sky=mix(vec3(.129,.192,.276),sky,.49+.51*horizonView);
  vec3 scattered=mix(vec3(.367,.476,.611),vec3(.948,1.1,1.16),skies);
  float incidence=smoothstep(.013,.411,refl.y);
  sky=mix(sky,scattered,(.096+.312*incidence)*(1.-.72*overcast));
  sky*=.91+.08*weather.g;
  vec3 sea=mix(water,sky*vec3(.472,.611,.791),fresnel*(.261+.739*light));
  vec3 halfway=normalize(V+sun);
  float facet=sat(dot(n,halfway));
  float glitter=.176*pow(facet,58.)+2.64*pow(facet,630.)+9.23*pow(facet,2260.);
  sea+=lightTint*glitter*smoothstep(.59,1.,sunlight)*(.18+.82*broad)*(1.-.92*marine);
  vec3 spray=mix(vec3(.244,.467,.491),vec3(1.1,1.28,1.39),.21+.71*foamBody);
  spray*=light*mix(vec3(1.),vec3(1.11,.716,.472),gold)*(1.-.37*marine);
  sea=mix(sea,spray,foam);
  vec3 offshoreAir=mix(sea,horizon*vec3(.41,.638,.913),1.-exp(-d*.000106));
  if(d>4750.)offshoreAir=mix(offshoreAir,skyBase(-V),.58*smoothstep(4750.,14100.,d));
  return offshoreAir;
}
`,g0=jc+`
uniform vec4 waterClock;
uniform float zTravel;
attribute float stepMetres;
uniform vec3 waterPhase;
// Project only waves the stretched ocean grid can resolve. Analytic
// derivatives keep their normals synchronised as the grid recentres.
vec3 swell(vec2 p,out vec3 normal){
  vec3 o=vec3(0.),tx=vec3(1.,0.,0.),tz=vec3(0.,0.,1.);
  for(int i=0;i<5;i++){
    float f=float(i);
    float a=f*1.73-.6;
    vec2 d=vec2(cos(a),sin(a));
    float k=.29*pow(1.79,f), w=sqrt(9.8*k);
    // Anchor wave angle to whole milliradians per metre and per second.
    vec2 wave=vec2(k*d.x,.001*round(1000.*k*d.y));
    float phase=dot(p,wave)+.001*round(w*1000.)*waterClock.x;
    float amp=.175*pow(.57,f)*(1.-smoothstep(.69,2.08,k*stepMetres));
    float c=cos(phase),s=sin(phase);
    o+=amp*vec3(c*d.x*.56,s,c*d.y*.56);
    vec3 slope=amp*vec3(-s*d.x*.56,c,-s*d.y*.56);
    tx+=slope*wave.x;
    tz+=slope*wave.y;
  }
  // Where the camera is low keep the board and shoreline contact on
  // the high-resolution strip. Long swells reappear beyond that strip.
  float range=distance(cameraPosition.xz,p-vec2(0.,waterPhase.x));
  if(stepMetres<21.){
    vec3 swell=crossSwell(p,waterClock.x,stepMetres)*smoothstep(27.,91.,range);
    o.y+=swell.x;
    tx.y+=swell.y;
    tz.y+=swell.z;
  }
  normal=normalize(cross(tz,tx));
  return o;
}
`,v0=ia+`
varying vec3 at;
varying vec3 mapped;
uniform vec3 horizon;
varying vec3 oceanNormal;
uniform sampler2D waterMap;
${Gc}
${m0}
void main(){
  float d=length(cameraPosition-at);
  vec3 V=normalize(cameraPosition-at);
  vec3 water=vec3(0.);
  // Keep the distant reef and its shore break in the water chapter too.
  float chart=max(coastal,smoothstep(282.,537.,d));
  if(chart<1.)water=surfWater(mapped.xy,V,d,oceanNormal,at.y);
  if(chart>0.)water=mix(water,islandWater(mapped.xz,V,d),chart);
  gl_FragColor=vec4(water,1.);
}`;let Qa,Kc;async function vi(s){const e=new Uint8Array(await Lo("art/"+s+".bin"));if(e.length!==1024*1024*4)throw Error("Invalid ocean tile "+s);const t=new bt(e,1024,1024,Dt);return t.wrapS=t.wrapT=qe,t.generateMipmaps=!0,t.minFilter=wo,t.magFilter=st,t.anisotropy=4,t.needsUpdate=!0,t}async function x0(){return Qa||([Qa,Kc]=await Promise.all([vi("swell"),vi("polarSea")])),Qa}class w0{constructor(e,t){this.phase=new Ce,this.clock=new Bo,this.detail={value:1};const o={...t,waterPhase:{value:this.phase},waterClock:{value:this.clock},polarMap:{value:Kc},seaDetail:this.detail,waterMap:{value:Qa},horizon:{value:e.fog.color}};this.bed=new p0,this.coastal={value:0};const a=new Qe({uniforms:{...o,bed:{value:this.bed.texture},coastal:this.coastal},side:ce,vertexShader:g0+`varying vec3 at,mapped,oceanNormal;
        void main(){
          vec3 pos=(modelMatrix*vec4(position,1.)).xyz;
          vec2 uvw=pos.xz+vec2(0.,waterPhase.x);
          mapped=vec3(uvw.x,pos.z+waterPhase.y,pos.z+zTravel);
          at=pos+swell(uvw,oceanNormal);
          gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
        }`,fragmentShader:v0}),n=new Oo(2,2,232,268),r=n.attributes.position,c=new Float32Array(r.count);for(let f=0;f<r.count;f++){const l=r.getX(f),i=r.getY(f),h=Math.abs(i);r.setXYZ(f,l*(18+14400*l**6),-.23,-i*(24+14400*h**6)),c[f]=Math.max((18+100800*l**6)/116,(24+100800*h**6)/134)}n.setAttribute("stepMetres",new ve(c,1)),this.water=new Me(n,a),this.water.frustumCulled=!1,e.add(this.water),this.train=new O1(e,o,ia+Yo)}prepare(e,t,o,a,n,r){this.detail.value=e.userData.low?0:1,P1(this.phase,a),U1(this.clock,n),this.train.update(e,t,o,a,n,r),this.water.position.set(Math.round(e.position.x/6)*6,-1.32*r.r.surf,Math.round(e.position.z/6)*6)}update(e,t,o,a,n,r){const c=r.r;this.coastal.value=D(1.33,3.2,c.y)*(1-D(0,.78,c.water))}breaker(){return null}}function b0(s,e,t,o,a){if(!a||t<.54||o>.47)return null;const n=D(.54,.973,t)*(1-D(.026,.47,o));if(!n)return null;const r=.233*s-1.06+.18*S(.118*s),c=U(1.59+.967*S(r)+.158*S(.634*s+.29),.511,2.69),f=1-D(.45,1.51,e),l=4.95+.52*P(.49*s-1.9)+.638*P(.227*s+.82)+2.34*f,i=1.43+.426*S(.517*s-.93)+.219*P(.823*s+1.741);return{strength:n,arc:c,distance:l,height:i,fov:51.3+8*f+2.3*P(.429*s)}}function y0(s,e=0){if(e)return[+(e===1),+(e===2)];const t=S(s*792e-6-2.2)+.26*S(s*.0013+1.2),o=S(s*76e-5-3.11)+.33*S(s*.00179+.16),a=D(.32,.96,t),n=D(.25,1.04,o)*(1-a);return[a,n]}function k0(s,e,t,o){const[a,n]=t.alpine||t.extreme?[0,0]:y0(t.s,e),r=o<=0||Math.abs(s.atStation-t.s)>60||s.atStation===void 0||t.alpine||t.extreme;s.atStation=t.s,s.gold.value=r?a:U(Be(s.gold.value,a,2.43,o)),s.marine.value=r?n:U(Be(s.marine.value,n,2.43,o))}const rs=7200,xi=1800,Mn=225,Ao=rs*4,it=2,Fe=Ao*it,S0=[["ridge","cliff","park","spine","forest","canyon","ridge","slalom"],["forest","slalom","park","cedars","bridge","glade","cliff","park"],["spine","park","canyon","bridge","glade","park","ridge","slalom"],["slalom","cliff","forest","glade","bridge","park","cedars","spine"]],wi={ridge:[1,.86,.19,1.74,.57,-.27,[105]],cliff:[-.86,1,.18,1.55,.7,-.242,[145]],park:[.08,.12,.27,2.38,.3,-.194,[46,122,197]],spine:[1,1,.106,1.47,.81,-.314,[77,164]],forest:[.32,-.19,1,1.66,.95,-.202,[85]],canyon:[-1,-.72,.22,1.87,.61,-.303,[128]],slalom:[.22,.19,.48,2.15,1,-.254,[55,160]],bridge:[.97,.89,.42,1.64,.46,-.19,[178]],glade:[-.18,.53,.44,2.11,.54,-.327,[133]],cedars:[.65,-.52,.88,1.61,.8,-.229,[57,154]]};function bi(s){s=re(s,128);const e=W(re(s,32)/8),t=W(s/32),o=re(s,8);return S0[e][re(o+t*3,8)]}const ss=(s,e,t,o,a)=>D(s,e,a)*(1-D(t,o,a));function Xc(s){const e=re(W(s/Mn),128),t=re(s,Mn),o=bi(e),a=bi(e-1),n=wi[o],r=wi[a],c=D(0,26,t),f=u=>B(r[u],n[u],c),l=he(e+161)>.48?0:1,i=he(re(e-1,128)+161)>.48?0:1,h=u=>B(r[u^i],n[u^l],c);let p=t+Mn-r[6].at(-1);for(const u of n[6]){const m=t-u;J(m)<J(p)&&(p=m)}const d=o==="bridge"?ss(26,54,128,151,t):0;return{kind:o,id:e,t,jump:p,suspension:d,exposureL:h(0),exposureR:h(1),forest:f(2),width:f(3),slalom:f(4),tilt:f(5),park:B(+(a==="park"),+(o==="park"),c),rock:B(+(a==="canyon"||a==="cliff"),+(o==="canyon"||o==="cliff"),c)}}let z0;function M0(){const s=new Float64Array((Fe+1)*3),e=new Float32Array(Fe),t=new Float32Array(Fe),o=new Float32Array(Fe),a=new Float32Array(Fe),n=new Float32Array(Fe),r=new Float32Array(Fe),c=new Float32Array(Fe);let f=0,l=0,i=0;const h=[],p=K/Ao;for(let u=0;u<Fe;u++){const m=u/it,g=Xc(m),v=p*m,x=S(v*182+.78*S(v*47)+.48*S(v*107)+.32),w=S(v*337+.55*S(v*93)-.18),b=.45+.55*P(v*32),y=.43*S(v*66+.33)+.27*S(v*35+1.7),k=.62*x+.47*w+.12*S(v*556-.62),z=Math.tanh(x*2.24)*.86+.23*w;let M=B(k,z,b);M=y*.52+M*(.47+.78*g.slalom),M=1.26*Math.tanh(M*1.089);const C=g.jump;C===0&&h.push(m),M=B(M,.22,.94*g.suspension);let R=g.tilt+.109*P(v*112+.48)+.073*S(v*186-1.2)+.032*S(v*409+.27);R-=.178*D(.47,.93,P(v*74-.2)),R=U(R,-.621,-.037),R=B(R,-.117+.063*S((g.t-84)*.059),g.suspension);const A=he(81+g.id)*.092+.092+g.park*.055;R=B(R,A,ss(-11,-.56,.03,2.22,C)),R=B(R,-.422-A*.54,ss(.03,2.21,10,22,C)),R=B(R,-.133,ss(14.5,23,31,40,C)),R+=.0085*S(v*2481+1.3)+.005*S(v*3311);const F=Math.atan(R);e[u]=M,t[u]=F;const T=g.width+.17*P(v*72)+.082*S(v*215),V=B(T,Z(2.01,T),ss(-16,-11,.5,5,C));n[u]=B(V,1.84,g.suspension),c[u]=C}const d=u=>.75*S(u*p*49)+.07*P(u*p*83);for(let u=0;u<h.length;u++){const m=h[u],g=h[u+1]??h[0]+Ao,v=m+47,x=g-5;for(let w=m*it;w<g*it;w++){const b=w/it,y=w%Fe,k=D(v,x,b),z=B(d(m),d(g),k),M=ss(v,v+23,x-23,x,b);e[y]=B(z,e[y],M)}}for(let u=0;u<4;u++){const m=e.slice();for(let g=0;g<Fe;g++)e[g]=.29*m[g]+.235*(m[(g+2)%Fe]+m[re(g-2,Fe)])+.12*(m[(g+5)%Fe]+m[re(g-5,Fe)])}for(let u=0;u<Fe;u++){const m=(u+1)%Fe,g=.5*(t[u]+t[m]),v=.5*(e[u]+e[m]),x=S(v)*P(g),w=-P(v)*P(g);s[u*3]=f,s[u*3+1]=l,s[u*3+2]=i,f+=x/it,l+=S(g)/it,i+=w/it;const b=(e[(u+6)%Fe]-e[re(u-6,Fe)])*it/12;a[u]=b,r[u]=U(-b*4.8,-.349,.349);const y=9.8+12*J(r[u]),k=c[u]>-7&&c[u]<=0?21.1+.87*S(u/it*p*109):28.65;o[u]=U(Math.sqrt(y/G(.001,J(b))),9,k)}s[3*Fe]=f,s[3*Fe+1]=l,s[3*Fe+2]=i;for(let u=Fe+180;u>=0;u--){const m=u%Fe;o[m]=Z(o[m],Math.sqrt(o[(m+1)%Fe]**2+8.5/it))}return{xyz:s,bearing:e,pitch:t,turn:a,width:n,bank:r,limit:o,jump:c,delta:[f,l,i]}}class Or{constructor(e=!1){this._data=z0??=M0(),this.extreme=!0,this.snow=!!e,this.alpine=!1,this.seed=51,this.mode="freeride",this.length=rs,this.starts=[0,1800,3600,5400]}section(e){return W(this.station(e)/xi)}station(e){const t=re(e,rs);return t===rs?0:t}coord(e,t){const{xyz:o,delta:a}=this._data,n=W(e/Ao),r=(e-n*Ao)*it,c=Z(Fe-1,W(r)),f=3*c+t;return B(o[f],o[f+3],r-c)+n*a[t]}x(e){return this.coord(e,0)}y(e){return this.coord(e,1)}z(e){return this.coord(e,2)}altitude(e){return 3354+this.y(e)-this.y(e-this.station(e))}axis(e,t){return t===2?this.altitude(U(e,0,rs-.001)):t===1?-this.z(e):this.x(e)}sample(e){const t=this._data,o=W(e/Ao),a=(e-o*Ao)*it,n=Z(Fe-1,W(a)),r=(n+1)%Fe,c=a-n,f=v=>B(t.xyz[n*3+v],t.xyz[n*3+3+v],c)+o*t.delta[v],l=v=>B(v[n],v[r],c),i=-l(t.bearing),h=l(t.pitch),p=this.station(e),d=f(1),u=P(i),m=-S(i),g=t.jump[n]+c/it;return{s:e,p,x:f(0),y:d,z:f(2),dx:m,dn:u,dy:S(h),pitch:h,yaw:i,altitude:3354+d-this.y(e-p),grade:100*Math.tan(h),curvature:l(t.turn),limit:l(t.limit),bank:l(t.bank),width:l(t.width),extreme:!0,metric:1,snow:+this.snow,ch:W(p/xi),drop:g,ramp:g>=-9&&g<=.25,surf:0,air:0,trail:1,seaReach:0,water:0,gallery:0}}gate(e){const t=e*66+52,o=this.sample(t);return{...o,lane:U(o.curvature*7,-.58,.58),i:e}}}function C0(s,e,t){e>0&&(s.launched=!0);const{r:o,speed:a}=s;if(!s.launched)return 0;const n=o.limit*(s.route.snow?.982:1),r=(n-a)*2.4,c=e*.973/(83*G(.34,a)),f=.00254*(s.draft?.77:1)*a*a,l=(s.route.snow?.156:.126)*P(o.pitch);if(s.braking=!!t.brake||a>n+.1,s.flying>.01)return U(-f*.6,-1.6,0);if(t.brake)return-6;const i=-9.80665*S(o.pitch),h=e>0&&a<1.13?.48*U(e/80)*(1-D(.31,1.13,a)):-6;return U(G(h,Z(c+i-f-l,r)),-5.4,5.8)}function yi(s,e,t,o,a){if(!e||t.s-e.s>1||t.s<e.s){s.flying=s.flyV=s.airTime=s.landing=0;return}const n=s.speed;s.landing=G(0,(s.landing??0)-o*3.84),e.drop<0&&t.drop>=0&&t.drop<1&&n>6&&!s.flying&&(s.flyV=S(e.pitch)*n+1.23+U((s.watts??0)/620)*1.29,s.airTime=0,s.flying=.001,s.launchPitch=e.pitch,s.popCrank=(s.crank||0)+(s.poseOffset||0),s.standCrank=Math.round(s.popCrank/H)*H,s.effort=U((s.watts??s.power??0)/580),a&&a.push(["jump"])),s.flying>0&&(s.airTime+=o,s.flying+=s.flyV*o-.5*9.80665*o*o+e.y-t.y,s.flyV-=9.80665*o,(s.flying<=0||s.airTime>4)&&(s.flying=s.flyV=0,s.poseOffset=((s.standCrank??0)-(s.crank||0))%K,s.landing=1,a&&a.push(["land"])))}function D0(s,e,t){yi(s,e,s.r,t,s.events);const o=s.guide;if(!o)return;const a=s.speed+Z(1.3,1.68*(5.15-(o.s-s.s)));o.speed<a&&(o.s+=t*(a-o.speed),o.speed=a);const n=s.route.sample(o.s);yi(o,o.lastTrail,n,t),o.lastTrail=n,o.lean=Be(o.lean||0,U(-n.curvature*o.speed*o.speed*.038,-.425,.425),7,t),o.lane=U(o.lane,-.49,.49)}let pa;function _c(){if(!pa){const s=new Ss,e=async(t,o)=>{const a=await s.loadAsync(jt("art/"+t+".jpg"));return a.colorSpace=Ir,a.wrapS=a.wrapT=qe,a.flipY=!1,a.anisotropy=o,a};pa=Promise.all([e("snowV1",4),e("snowV1Plume",1)]).then(([t,o])=>({sastrugi:t,plume:o})).catch(t=>{throw pa=null,t})}return pa}function T0(s){const e=s.nx*16,t=s.nz*16,o=new Float32Array(e*t),a=new Uint8Array(e*t*4);for(let l=0;l<t;l++)for(let i=0;i<e;i++)o[l*e+i]=s.at(s.x0+16*i,s.z0+16*l);const n=[1,2,3,4,6,8,11,15,21,29,40,56,79,109],r=[1,3,9,27,71],c=[1,-1,e,-e,e+1,e-1,-e+1,-e-1];for(let l=0;l<t;l++)for(let i=0;i<e;i++){const h=l*e+i,p=o[h];let d=-1;for(let v=0;v<n.length;v++){const x=n[v];if(2*x>i||x>l)break;d=G(d,(o[h-(2+e)*x]-p)/(32*x))}let u=0,m=0;const g=Z(Z(i,e-i-1),Z(l,t-l-1));for(let v=0;v<8;v++){const x=c[v];let w=0;for(let b=0;b<r.length;b++){const y=r[b];if(y>g)break;const k=(o[h+x*y]-p)/(y*16);w=G(w,k),b<3&&(m-=k)}v>=4&&(w*=.707107),u+=w*w/(1+w*w)}a[h*4]=Math.round(255*(1-D(.61,.846,d))),a[h*4+1]=Math.round(255*U(1-u*.295)),a[h*4+2]=Math.round(255*U(.5+m*.128)),a[h*4+3]=Math.round(255*U(.44-.57*d))}const f=new bt(a,e,t,Dt);return f.generateMipmaps=!0,f.magFilter=st,f.minFilter=wo,f.needsUpdate=!0,f}const xn=`
  vec2 skyUV(vec2 point){
    return (point+vec2(4872.,7048.))/vec2(9728.,11776.);
  }
  vec2 localUV(vec2 point){
    return (point+vec2(2048.,1280.))/4096.;
  }
  // The same broad moving penumbrae travel over open snow and treetops.
  // Only the material response is modulated. The sky stays continuous.
  float cloudLight(vec3 p,float t){
    vec2 f=(p.xz+p.y*vec2(1.369863,.684932)+t*vec2(-3.4,1.38))*.0097;
    float a=sin(1.09*f.x+.91*f.y)+cos(1.6*f.y-.37*f.x);
    float w=.7*sin(2.82*f.x-2.74*f.y)+.358*cos(5.1*f.y+2.13*f.x);
    return smoothstep(-1.31,1.74,a+w);
  }
`;function $c(s,e,t=!1){const o=new or({map:s,side:ce,alphaTest:.435,depthPacking:c1});return o.customProgramCacheKey=()=>t?"verbier-canopy-depth":"park-canopy-depth",o.onBeforeCompile=a=>{a.uniforms.canopyTime=e.now,a.vertexShader=`uniform float canopyTime;
`+a.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vec3 rooted=instanceMatrix[3].xyz;
        float code=dot(rooted.xz,vec2(${t?".721,.263":".7321,.2183"}));
        if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(code)*4.);
      `),t&&(a.vertexShader=a.vertexShader.replace("#include <project_vertex>",`
      vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
      float treeHeight=length(instanceMatrix[1].xyz);
      float height=clamp((mvPosition.y-rooted.y)/treeHeight,0.,1.);
      float gust=sin(canopyTime*1.73+.140*rooted.x+.23*rooted.z);
      mvPosition.x+=(.026*gust+.013*sin(canopyTime*4.11+mvPosition.z))*height*height*treeHeight*.30;
      mvPosition=modelViewMatrix*mvPosition;
      gl_Position=projectionMatrix*mvPosition;
    `))},o}const el=`
  float valleyPath(vec3 p,vec3 eye,float time){
    vec3 ray=p-eye;
    float width=length(ray);
    if(width<134.)return 0.;
    vec3 n=vec3(.033,1.,-.137);
    float origin=dot(eye,n)+207.;
    float span=dot(ray,n);
    float t=clamp(-origin*span/(span*span+396.),.0,1.);
    vec3 point=eye+t*ray;
    vec2 f=(point.xz+time*vec2(-3.016,.934))*.0097;
    float puff=.463*sin(f.x+1.033*f.y)+.29*sin(f.y*1.88-.41*f.x)+.127*cos(f.x*3.12+.79*f.y);
    float axis=origin+span*t+62.*puff;
    float volume=1.-smoothstep(44.,217.,abs(axis));
    float swath=width*min(1.,261./max(1.,abs(span)));
    float density=smoothstep(-.731,.727,puff);
    return volume*smoothstep(134.,462.,width)*min(.321,swath*.000286)*(.156+.844*density);
  }
`,tl=`
  vec3 groundCloud(vec3 c,float amount,float stormCover){
    vec3 colour=mix(vec3(.811,.917,1.087),vec3(.337,.367,.408),stormCover);
    return mix(c,colour,amount*(.164+.836*stormCover));
  }
`;function Wr(s,e,t){s.uniforms.airClock=e.now,s.uniforms.airWeather=e.storm,s.vertexShader=el+`varying float airDepth;uniform float airClock;
`+s.vertexShader.replace("#include <worldpos_vertex>",`
      #include <worldpos_vertex>
      airDepth=valleyPath(${t},cameraPosition,airClock);
    `),s.fragmentShader=tl+`varying float airDepth;uniform float airWeather;
`+s.fragmentShader.replace("#include <opaque_fragment>",`
      outgoingLight=groundCloud(outgoingLight,airDepth,airWeather);
      #include <opaque_fragment>
    `)}function Yr(){return{value:Array.from({length:6},()=>new Bo(0,0,0,0))}}const ol=`
  uniform vec4 sprayCentres[6];
  float powderShade(vec2 receiver){
    float amount=0.;
    for(int i=0;i<6;i++){
      vec4 lamp=sprayCentres[i];
      vec2 d=receiver-lamp.xy;
      float edge=max(0.,1.-dot(d,d)*lamp.z);
      amount+=lamp.w*edge*edge;
    }
    return min(.214,amount);
  }
`;function A0(s,e,t,o,a,n){const r=t?{FINE_POWDER:1}:{},c={storm:e?.storm??{value:0},snow:s,height:{value:768},crust:{value:t},slip:{value:new Bo},sprayTime:e?.now??{value:0}};return o&&a&&(r.SURVEY=1,c.spraySky={value:o},c.sprayBank={value:a}),n&&(r.PARK=1,Object.assign(c,n.uniforms)),new Qe({defines:r,transparent:!0,depthWrite:!1,uniforms:c,vertexShader:`attribute vec4 state;
      attribute vec3 velocity;
      varying vec4 life,flight;
      uniform vec4 slip;
      uniform float sprayTime;
      #ifdef SURVEY
        uniform sampler2D spraySky,sprayBank;
        ${xn}
      #endif
      #ifdef PARK
        uniform mat4 parkMatrix;
        uniform highp sampler2DShadow ridgeDepth;
      #endif
      #ifdef FINE_POWDER
        attribute vec4 clearance;
        varying vec4 floorLine;
      #endif
      uniform float height;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        // Exposure time is bounded in world seconds. Individual grains
        // streak along their motion relative to the moving lens.
        vec3 relative=mat3(viewMatrix)*(velocity-slip.xyz);
        vec2 drift=relative.xy+p.xy*relative.z/max(.26,-p.z);
        float tail=state.z>.5?0.:min(.118,length(drift)*slip.w);
        float extent=state.y+tail;
        float size=height*.5*projectionMatrix[1][1]*extent/max(.3,-p.z);
        float key=1.;
        #ifdef SURVEY
          vec3 sky=textureLod(spraySky,skyUV(position.xz),0.).rgb;
          float shade=textureLod(sprayBank,localUV(position.xz),0.).g;
          key=sky.r*(1.-.814*shade)*(.721+.379*cloudLight(position,sprayTime));
        #endif
        #ifdef PARK
          vec3 sunRay=(parkMatrix*vec4(position,1.)).xyz*.5+.5;
          key=texture(ridgeDepth,sunRay-vec3(.0,.0,.00059));
        #endif
        flight=vec4(normalize(drift*vec2(1.,-1.)+vec2(.001,-.017)),
          clamp(extent/max(state.y,.005),1.,4.16),key);
        float viewport=clamp(height/876.,.625,1.83);
        gl_PointSize=clamp(size,.57,min(252.,197.*viewport));
        #ifdef FINE_POWDER
          // Project the local snow plane onto the billboard. The contact
          // fades *before* the hardware depth test cuts off a straight edge.
          vec3 plane=mat3(viewMatrix)*vec3(-clearance.y,1.,-clearance.z);
          float span=state.y*gl_PointSize/max(size,.001);
          floorLine=vec4(plane.x,-plane.y,clearance.x/max(.009,span),clearance.w);
        #endif
        vec2 ndc=gl_Position.xy/max(.1,gl_Position.w);
        float veiling=mix(.47,1.,smoothstep(.08,.64,length(ndc)));
        #ifdef FINE_POWDER
          // Keep a sightline through the heart of a turn. Retain the
          // density of snow blowing across the bars and into the margins.
          veiling*=.782+.218*smoothstep(.105,.521,length(ndc));
        #endif
        float fade=smoothstep(.17,.93,-p.z);
        life=vec4(state.x*fade*veiling*inversesqrt(flight.z),state.zw,1.-smoothstep(124.,352.,size/viewport));
      }`,fragmentShader:`varying vec4 life,flight;
      uniform float snow,storm;
      #ifdef FINE_POWDER
        uniform sampler2D crust;
        varying vec4 floorLine;
      #endif
      void main(){
        vec2 p=gl_PointCoord-.5;
        if(life.y<.5){
          p=vec2(dot(p,flight.xy),flight.z*dot(p,vec2(-flight.y,flight.x)));
        }
        float d=length(p);
        float skirt=1.-smoothstep(.31,.49,d);
        if(d>.494)discard;
        #ifdef FINE_POWDER
          float lift=1.,dispersion=0.;
          float above=floorLine.z+dot(floorLine.xy,p);
          if(life.y>.5){
            // A puff expands with the air. Its density is carried along
            // by the parcel rather than scrolling across the screen.
            float age=floorLine.w;
            vec2 q=p*(.49+.18*age)+life.z*vec2(.239,.163);
            vec3 plume=texture2D(crust,q+age*vec2(.043,-.077)).rgb;
            float swirl=texture2D(crust,q.yx*2.367+plume.rg*.093).b;
            float core=mix(plume.r,plume.g,smoothstep(.02,1.14,age));
            dispersion=(core-.5)*.854+(swirl-.5)*.32;
            d*=1.-.537*dispersion+.079*sin(p.y*14.+life.z+age*1.8);
            lift=clamp(.969+1.34*dispersion,.19,1.83);
          }else{
            // Individual crystals are tiny. Their angular extent is
            // greatest on the first bounce close to the lens.
            d*=1.+.124*sin(life.z)*p.x*p.y/max(.001,d*d);
          }
        #endif
        float alpha=life.x*skirt*(1.-smoothstep(.035,.5,d))*life.w;
        vec3 lit=mix(vec3(.241,.353,.602),vec3(.986,1.155,1.339),flight.w);
        vec3 dust=vec3(.391,.253,.157)*(.41+.59*flight.w);
        vec3 color=mix(dust,lit,snow);
        color=mix(color,vec3(.696,.781,.917)*(.894+.116*flight.w),storm);
        if(life.y<.5)alpha*=1.-.48*storm;
        #ifdef FINE_POWDER
          if(life.y>.5){
            float nearSnow=smoothstep(.016,.207,above);
            alpha*=lift*nearSnow*(.772+.088*life.w);
            color*=.812+.241*smoothstep(.0,.516,above)+.138*dispersion;
            color=mix(color,vec3(.293,.411,.636),(.25-.18*storm)*(1.-nearSnow));
          }
        #endif
        gl_FragColor=vec4(color,alpha);
      }`})}class ki{constructor(e,t,o,a,n,r,c){const f=new ze;this.position=new ve(new Float32Array(o*3),3).setUsage(da),this.state=new ve(new Float32Array(o*4),4).setUsage(da),this.velocity=new ve(new Float32Array(o*3),3).setUsage(da),this.centres=c.value.slice(a?3:0,a?6:3),f.setAttribute("velocity",this.velocity),f.setAttribute("position",this.position),f.setAttribute("state",this.state),this.field=n,r&&(this.clearance=new ve(new Float32Array(o*4),4).setUsage(da),f.setAttribute("clearance",this.clearance));const l=this.obj=new ks(f,t);l.frustumCulled=!1,l.renderOrder=a?41:42;const i=new Bo;l.onBeforeRender=p=>{t.uniforms.height.value=p.getCurrentViewport(i).w},this.guide=a,this.last=null,e.add(l);const h=be(a?8073:395);this.pool=Array.from({length:o},(p,d)=>{const u=d%6===0;return{mist:u,life:(a?.54:.3)+h()*(a?.36:.27),phase:h(),side:h()<.5?-1:1,size:u?.21+.26*h():.012+.044*h()**2.4,strength:.46+.83*h(),height:h(),curl:h()*6.28,spread:h(),pull:h(),x:0,y:0,z:0,vx:0,vy:0,vz:0,alpha:0,force:0,age:0,gx:0,gz:0}})}update(e,t,o,a,n,r){const{speed:c=0,lane:f=0,lean:l=0,flying:i=0,landing:h=0}=e,{dx:p,dn:d,dy:u}=t,m=D(1.5,15,c),g=U(l*2.1-(e.steer||0)*.088,-1,1),v=((t.powder?.535:.63)+(t.powder?.776:.65)*J(g)+h*.74)*(.56+.44*m)*r,x=m*(.177+.685*n+.21*h)*U(1-i*2.1),w=Math.sqrt(G(0,1-u*u)),b=.951+.146*Math.sin(.732*e.s)+.083*Math.cos(1.413*e.s+1),y=t.x+f*d-.46*p*w,k=t.z+f*p+.46*d*w,z=(this.field?this.field.at(y,k):t.y+f*t.bank-.46*u)+.064,M=this.last,C=M?a-M.time:0,R=!M||C<0||C>.4||Math.hypot(y-M.x,z-M.y,k-M.z)>G(4,C*(c+6)*1.7);let A=!1;for(const F of this.centres)F.set(0,0,0,0);for(let F=0;F<this.pool.length;F++){const T=this.pool[F];if(R||T.age+C>=T.life){const O=re(R?a+T.phase*T.life:T.age+C,T.life),X=(.15+.16*T.pull)*c-.9,se=T.side*(.18+T.spread*4.25),ie=T.mist&&T.pull<.341,ue=(se+(t.powder?3.87:2.77)*g)*v*(ie?1.156:1),me=C?U(O/C):0;T.x=(R?y-O*c*p*w:B(y,M.x,me))+d*T.side*.038,T.y=R?z-O*c*u:B(z,M.y,me),T.z=(R?k+O*c*d*w:B(k,M.z,me))+p*T.side*.038,T.vx=p*w*X+d*ue,T.vy=u*X+(1.184+4.186*T.height)*v*(ie?.623:1)+t.bank*ue*.41,T.vz=-d*w*X+p*ue,T.alpha=b*x*r*T.strength*(T.mist?this.guide?.352:.182:.834),T.gx=u*p/G(.22,w)+t.bank*d,T.gz=-u*d/G(.22,w)+t.bank*p,T.force=v,T.age=O}else T.age+=C;const V=T.age,L=V/T.life,N=T.alpha*(1-L*L)*D(0,.037,V),Q=T.size*(t.powder?T.mist?1.68:.62:1)*(T.mist?r*(.69+L*(2.33+T.force)):.89+.28*L),Y=T.mist?V*(1-.387*V):V,I=T.mist?T.force*V*Math.sin(T.curl+4.8*L)*.394:0,_=T.x+T.vx*Y+I+.376*(V-Y),$=T.y+V*(T.vy-(T.mist?4.152:4.905)*V)+I*.53,ee=T.z+T.vz*Y-I*.77;if(this.position.setXYZ(F,_-o.x,$-o.y,ee-o.z),T.mist||this.velocity.setXYZ(F,T.vx,T.vy-9.81*V,T.vz),this.field&&T.mist&&N>1e-5){const O=this.field.at(_,ee);this.clearance.setXYZW(F,$-O-.078,(this.field.at(_+.22,ee)-O)/.22,(this.field.at(_,ee+.22)-O)/.22,L)}else if(this.clearance&&T.mist&&N>1e-5){const O=T.y-.064+(_-T.x)*T.gx+(ee-T.z)*T.gz;this.clearance.setXYZW(F,$-O,T.gx,T.gz,L)}if(T.mist&&N>1e-4&&V<.405&&this.clearance){const O=G(0,this.clearance.getX(F)),X=this.centres[V<.101?0:V<.222?1:2],se=N*Q/(.43+O*O);X.x+=(_-o.x+.72*O)*se,X.y+=(ee-o.z+.36*O)*se,X.z+=Q*se,X.w+=se}this.state.setXYZW(F,N,Q,+T.mist,T.curl),A||=N>.001}for(let F=0;F<this.centres.length;F++){const T=this.centres[F];if(T.w<1e-4){T.w=0;continue}const V=.575+.403*F+T.z/T.w;T.set(T.x/T.w,T.y/T.w,1/(V*V),Z(.132,.023*T.w)*n)}this.last={x:y,y:z,z:k,time:a},this.obj.visible=A,this.clearance&&(this.clearance.needsUpdate=!0),this.velocity.needsUpdate=this.position.needsUpdate=this.state.needsUpdate=!0}}class sl{constructor(e,t,o,{depth:a=1,field:n=null,crust:r=null,sky:c=null,foot:f=null,park:l=null,centres:i=Yr()}={}){this.season=t,this.depth=a;const h=A0(t,o,r,c,f,l);this.slip=h.uniforms.slip,this.main=new ki(e,h,1384,!1,n,r,i),this.ahead=new ki(e,h,1270,!0,n,r,i)}update(e,t,o,a,n,r,c=!0,f=!0){const{r:l,route:i,guide:h}=e,p=e.speed||0,d=Math.sqrt(G(0,1-l.dy*l.dy))*p;if(this.slip.value.set(l.dx*d,l.dy*p,-l.dn*d,f?.00346:0),this.main.update(e,l,t,a,this.season.value,this.depth),c&&h&&e.companion!==!1&&h.s>e.s+1.5&&h.s<e.s+99){const u=i.sample(h.s);this.ahead.update(h,u,t,a,this.season.value,this.depth)}else{this.ahead.obj.visible=!1;for(const u of this.ahead.centres)u.w=0;this.ahead.last=null}}}function R0(s,e,t){const o=new ze,a=[],n=[],r=1536,c=9;for(let l=0;l<r;l++){const i=l*K/r,h=i+.083*S(7*i)+.034*S(14*i+.3),p=.5+.5*P(4*h+.61),d=1-J(S(i*11+1.17*S(i*5))),u=1-J(S(i*41+1.67*P(i*28)+S(i*21))),m=321+236*p+418*d+263*u+107*S(i*76+.5)+42*S(i*176)+31*S(i*303);for(let g=0;g<c;g++){const v=g/(c-1),x=i+.126*v,w=S(22*x+.412*P(26*i))+.371*S(49*x)+.184*P(i*79+1.17*v),b=8103+v*(1622+713*p)+222*w,y=m-(1-v)*(1861-375*w);if(a.push(S(i)*b,y,-P(i)*b),g<c-1){const k=l*c+g,z=(l+1)%r*c+g;n.push(k,z,k+1,k+1,z,z+1)}}}o.setAttribute("position",new Se(a,3)),o.setIndex(n),o.computeVertexNormals();const f=new Qe({side:ce,uniforms:{rock:{value:s.crag},snow:e,sun:t.sun},vertexShader:`
      varying vec3 face,point;
      void main(){
        face=mat3(modelMatrix)*normal;point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      uniform sampler2D rock;
      uniform vec3 sun;
      uniform float snow;
      varying vec3 face,point;
      void main(){
        vec3 rockN=normalize(face);
        if(rockN.y<0.)rockN=-rockN;
        vec2 q=(point.xz+point.y*vec2(.7,-.36))*.00281;
        float flecks=texture2D(rock,q).r;
        float strata=texture2D(rock,q*2.74+flecks*.18).g;
        float ledge=smoothstep(.361,.765,rockN.y+.33*flecks+.18*strata);
        float key=max(.0,dot(rockN,sun));
        float ice=ledge*(.23+.77*smoothstep(345.,862.,point.y+.37*strata));
        vec3 wall=mix(vec3(.312,.49,.673),vec3(.318,.486,.731),snow);
        wall+=vec3(.263,.236,.178)*key*ice;
        wall+=vec3(.147,.193,.185)*(flecks-.27)*(.28+ice);
        float haze=1.-smoothstep(-371.,849.,point.y);
        gl_FragColor=vec4(mix(wall,vec3(.586,.738,.932),.17+.741*haze),1.);
      }`});return new Me(o,f)}function F0(){return new Qe({depthWrite:!1,transparent:!0,side:ce,uniforms:{viewport:{value:new Re}},vertexShader:`
      attribute vec3 path;
      attribute float edge;
      uniform vec2 viewport;
      varying vec3 coverage;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        vec4 clip=projectionMatrix*v;
        vec4 t=projectionMatrix*(modelViewMatrix*vec4(path,0.));
        vec2 axis=(t.xy*clip.w-clip.xy*t.w)*viewport;
        vec2 across=normalize(vec2(-axis.y,axis.x)+vec2(.0001,.0));
        float depth=max(.27,-v.z);
        float radius=clamp(.019*projectionMatrix[1][1]*viewport.y/depth,.028,6.);
        float offset=edge*(radius+.57);
        clip.xy+=across*(2.*offset*clip.w)/viewport;
        coverage=vec3(offset,radius,smoothstep(93.,513.,depth));
        gl_Position=clip;
      }`,fragmentShader:`
      varying vec3 coverage;
      void main(){
        float d=abs(coverage.x),width=coverage.y;
        float extent=clamp(.5+width-d,0.,1.)-clamp(.5-width-d,0.,1.);
        vec3 iron=mix(vec3(.039,.044,.053),vec3(.371,.466,.59),coverage.z);
        gl_FragColor=vec4(iron,extent*.882);
      }`})}function P0(s,e){const t=[],o=[],a=[],n=[];for(let l=0;l<s.length;l+=2){const i=s[l],h=s[l+1],p=h.clone().sub(i),d=t.length/3;for(const u of[i,h])t.push(u.x,u.y,u.z,u.x,u.y,u.z),o.push(p.x,p.y,p.z,p.x,p.y,p.z),a.push(-1,1);n.push(d,d+1,d+2,d+1,d+2,d+3)}const r=new ze;r.setAttribute("position",new Se(t,3)),r.setAttribute("path",new Se(o,3)),r.setAttribute("edge",new Se(a,1)),r.setIndex(n);const c=new Me(r,e),f=new Bo;return c.onBeforeRender=l=>{l.getCurrentViewport(f),e.uniforms.viewport.value.set(f.z,f.w)},c}class U0{constructor(e,t){this.camera=new Ac(-212,212,212,-212,2,812),this.axis=new Ce(-1,.73,-.5).normalize(),this.camera.position.copy(this.axis),this.camera.lookAt(0,0,0),this.camera.updateMatrixWorld(),this.grid=[new Ce().setFromMatrixColumn(this.camera.matrixWorld,0),new Ce().setFromMatrixColumn(this.camera.matrixWorld,1)],this.depth=new or({side:ce,colorWrite:!1}),this.crown=new or({map:e.fir,alphaTest:.453,side:ce,colorWrite:!1}),this.crown.onBeforeCompile=o=>{o.vertexShader=o.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vec2 loc=instanceMatrix[3].xz;
        if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(loc.x*.7321+loc.y*.2183)*4.);
      `)},this.uniforms={parkMatrix:{value:new zs},ridgeDepth:{value:null},skyOrigin:{value:new Ce},parkNow:t.now,parkStep:{value:1/1024}},this.scene=new Pc,this.scene.matrixWorldAutoUpdate=!1}bake(e,t,o,a){const n=[512,768,1024,1280][e.level],r=W(o.s/90);if(this.last===r&&this.target?.width===n)return;if(!this.target||this.target.width!==n){this.target?.dispose();const g=new Cc(n,n,Tc);g.minFilter=g.magFilter=st,g.compareFunction=l1,this.target=new Qs(n,n,{depthTexture:g,generateMipmaps:!1}),this.uniforms.ridgeDepth.value=g,this.uniforms.parkStep.value=1/n}const c=t.sample(o.s+66),f=new Ce(c.x,c.y,c.z),l=424/n;for(const g of this.grid){const v=f.dot(g);f.addScaledVector(g,Math.round(v/l)*l-v)}f.sub(o);const{camera:i,scene:h}=this,p=e.ren;i.position.copy(f).addScaledVector(this.axis,402),i.updateMatrixWorld(),this.uniforms.parkMatrix.value.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this.uniforms.skyOrigin.value.set(re(o.x+o.y/.73,6e3),re(o.z+.5*o.y/.73,6e3),re(o.y,4096));const d=p.getRenderTarget(),u=p.autoClear,m=[];try{for(const[g,{group:v}]of a)if(!(g<r-2||g>r+5)){v.updateMatrixWorld(!0);for(const x of v.children){if(!x.visible||!x.isMesh)continue;const w=x.userData.solar;w==="fir"?m.push(x):(w==="rock"||w==="slope")&&h.children.push(x)}}p.setRenderTarget(this.target),p.autoClear=!0,h.overrideMaterial=this.depth,p.render(h,i),p.autoClear=!1,h.children.length=0,h.children.push(...m),h.overrideMaterial=this.crown,p.render(h,i),this.last=r}finally{h.children.length=0,h.overrideMaterial=null,p.autoClear=u,p.setRenderTarget(d)}}}const E0=`
  uniform mat4 parkMatrix;
  uniform vec3 skyOrigin;
  uniform float parkNow;
  varying vec4 parkRay;
  // Wave numbers are integers over a 6 km wrap. A floating origin change
  // does not move the broad cloud shadows even after a long ride.
  float parkCloud(vec3 p){
    vec2 anchor=p.xz+p.y*vec2(1.369863,.684932)+skyOrigin.xy;
    vec2 q=(anchor+parkNow*vec2(-4.236,1.47))*.001047197551;
    float level=sin(dot(q,vec2(15.,8.)))+.88*cos(dot(q,vec2(-7.,18.)))+
      .65*sin(dot(q,vec2(29.,-24.)))+.386*cos(dot(q,vec2(-44.,-23.)));
    return smoothstep(-1.323,1.453,level);
  }
`,V0=`
  varying vec4 parkRay;
  uniform highp sampler2DShadow ridgeDepth;
  uniform float parkStep;
  float parkShelter(){
    vec2 box=abs(parkRay.xy-.5);
    float activeSun=1.-smoothstep(.404,.494,max(box.x,box.y));
    // Ignore near coplanar terrain. The high-resolution moving rider
    // map still supplies contact and fine branches under the lens.
    vec3 p=parkRay.xyz;
    p.z-=.000526+min(.0034,.251*fwidth(p.z));
    float t=texture(ridgeDepth,p+vec3(.59,.33,.0)*parkStep);
    t+=texture(ridgeDepth,p+vec3(-.515,.363,.0)*parkStep);
    t+=texture(ridgeDepth,p+vec3(.0,-.569,.0)*parkStep);
    return (1.-.333333*t)*activeSun;
  }
`;function al(s,e){Object.assign(s.uniforms,e.uniforms),s.vertexShader=E0+s.vertexShader.replace("#include <project_vertex>",`
    vec4 meadow=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      meadow=instanceMatrix*meadow;
    #endif
    meadow=modelMatrix*meadow;
    parkRay=vec4((parkMatrix*meadow).xyz*.5+.5,parkCloud(meadow.xyz));
    #include <project_vertex>
  `),s.fragmentShader=V0+s.fragmentShader.replace("#include <lights_fragment_end>",`
    #include <lights_fragment_end>
    float shadeW=parkShelter();
    float sunW=mix(.617,1.114,parkRay.w);
    float directW=sunW*(1.-.919*shadeW);
    reflectedLight.directDiffuse*=directW;
    reflectedLight.directSpecular*=directW;
    reflectedLight.indirectDiffuse*=mix(.884,1.061,parkRay.w)*(1.-.105*shadeW);
  `)}let ua,rr;function Si(){return rr}async function yo(s,e=!1,t=!1){const o=await new Ss().loadAsync(jt(s));return e||(o.wrapS=o.wrapT=qe),t||(o.colorSpace=nt),o.flipY=!e,o.anisotropy=e?2:6,o}async function N0(){const s=await Lo("bernard/freeride.bin"),[e,t,o,a]=new Uint16Array(s,0,4),n=new Uint16Array(s,8);if(n.length!==e*t||e!==417||t!==667||o!==24||a!==16)throw Error("Invalid mountain data");const r=new ze,c=new Float32Array(e*t*3),f=new Float32Array(e*t*2),l=new Uint32Array(6*(e-1)*(t-1));let i=0;for(let v=0;v<t;v++)for(let x=0;x<e;x++){const w=v*e+x,b=3*w,y=v*o-7370,k=x*o-4770,z=-y*.757-k*.18,M=-k*.757+y*.18,C=Math.hypot(z,M),R=n[w]/a,A=B(-1140,(R-2430)*.702,D(610,1410,C));c[b]=z,c[b+1]=A,c[b+2]=M,f[w*2]=x*o/1e4,f[w*2+1]=v*o/16e3,x<e-1&&v<t-1&&(l[i++]=w,l[i++]=w+e,l[i++]=w+1,l[i++]=w+1,l[i++]=w+e,l[i++]=w+e+1)}const h=new Uint8Array(e*t*3),p=[1,2,4,7,11,18,29,46,74,116];for(let v=0;v<t;v++)for(let x=0;x<e;x++){const w=v*e+x,b=w*3,y=c[b+1];let k=-1,z=0,M=0;for(let R=0;R<p.length;R++){const A=p[R],F=Math.round(A*.838);if(x+F>=e||v+A>=t)break;const T=(c[(w+e*A+F)*3+1]-y)/(A*24.41);R<3&&(M+=T),k=G(k,T)}const C=Z(Z(x,e-1-x),Z(v,t-1-v));for(let R=1;R<=16&&R<=C;R*=4){const A=R*3,F=A*e;z+=(4*y-c[b-A+1]-c[b+A+1]-c[b-F+1]-c[b+F+1])/(R*117)}h[b]=Math.round(255*(1-D(.487,.792,k))),h[b+1]=Math.round(255*U(.5+.887*z)),h[b+2]=Math.round(255*U(.5+.26*M))}r.setAttribute("shelter",new ve(h,3,!0)),r.setAttribute("position",new ve(c,3)),r.setAttribute("uv",new ve(f,2)),r.setIndex(new ve(l,1)),r.computeVertexNormals();const d=[],u=104,m=111,g=new Ce;for(let v=0;v<t-1;v+=m)for(let x=0;x<e-1;x+=u){const w=new ze,b=new f1;for(const[k,z]of Object.entries(r.attributes))w.setAttribute(k,z);const y=new Uint32Array(u*m*6);for(let k=0;k<=m;k++){const z=((v+k)*(e-1)+x)*6;k<m&&y.set(l.subarray(z,z+u*6),k*u*6);for(let M=0;M<=u;M++)b.expandByPoint(g.fromArray(c,3*((v+k)*e+x+M)))}w.setIndex(new ve(y,1)),w.boundingSphere=b.getBoundingSphere(new Uc),d.push(w)}return d}function ir(){return ua||(ua=Promise.all([N0(),yo("bernard/albedo.jpg",!0),yo("bernard/solar.jpg",!0,!0),yo("art/snow_02_Diffuse.jpg"),yo("art/snow_02_nor_gl.jpg",!1,!0),yo("art/marble_cliff_06_Diffuse.jpg"),yo("art/gray_rocks_Diffuse.jpg"),_c(),yo("art/snowV1Piste.jpg",!1,!0)]).then(([s,e,t,o,a,n,r,c,f])=>(f.flipY=!1,rr={ridges:s,albedo:e,solar:t,ice:o,frost:a,crag:n,gravel:r,...c,piste:f},rr)).catch(s=>{throw ua=null,s})),ua}function B0(s,e,t){return new Qe({uniforms:{base:{value:s.albedo},solar:{value:s.solar},crag:{value:s.crag},snow:e,sun:t.sun,tint:t.lightTint,now:t.now,windRelief:{value:s.sastrugi}},side:ce,vertexShader:`
      attribute vec3 shelter;
      varying vec3 localN,point,fold;
      varying vec2 atlas;
      varying float viewDist;
      void main(){
        fold=shelter;
        localN=mat3(modelMatrix)*normal;
        atlas=uv;point=position;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        viewDist=length(mv.xyz);
        gl_Position=projectionMatrix*mv;
      }`,fragmentShader:`
      varying vec3 localN,point,fold;
      varying vec2 atlas;
      varying float viewDist;
      uniform sampler2D base,solar,crag,windRelief;
      uniform float snow,now;
      uniform vec3 sun,tint;
      void main(){
        vec3 photo=texture2D(base,atlas).rgb;
        vec3 terrain=texture2D(solar,atlas).rgb;
        vec2 n=(terrain.gb*255.-vec2(128.))/126.;
        vec3 N=normalize(vec3(.974*n.y-.232*n.x,.816*sqrt(max(.016,1.-dot(n,n))),-.974*n.x-.232*n.y));
        vec3 face=normalize(localN);
        if(face.y<0.)face=-face;
        N=normalize(mix(N,face,.186));
        vec2 q=point.xz+vec2(point.y*.76,-point.y*.54);
        vec3 fractal=texture2D(crag,.0049*q).rgb;
        vec3 cliff=texture2D(crag,.0193*q.yx+.21*fractal.r).rgb;
        vec3 scree=texture2D(windRelief,vec2(point.x*.00183,point.z*.00145)+fractal.rg*.055).rgb-.5;
        float ore=dot(cliff,vec3(.32,.49,.19));
        float lit=max(0.,dot(N,sun));
        float elevation=point.y+fractal.r*196.+scree.b*94.;
        float ridge=smoothstep(.15,.91,fold.g);
        float frost=clamp(.84*N.y+.18*fold.b-.143*ridge+.184*fractal.g+.356*ore+.31*scree.b,0.,1.);
        // Bedrock is scoured on the exposed faces. Sheltered gullies
        // retain white tongues even where the surrounding ridge is bare.
        float deposits=smoothstep(.431,.731,frost);
        float glacial=smoothstep(173.,548.,elevation+64.*fold.b);
        float summerIce=max(glacial,.38*smoothstep(364.,581.,elevation));
        vec3 stone=mix(vec3(ore*.528,ore*.536,ore*.566),cliff*.684,.53);
        float slope=1.-N.y;
        vec3 grass=photo*vec3(1.27,1.34,1.06);
        vec3 summer=mix(grass,stone,smoothstep(.09,.58,slope+.154*ore)*.86);
        float trees=(1.-smoothstep(.012,.079,photo.g))*(1.-smoothstep(-248.,-33.,point.y));
        vec3 ice=vec3(.826,.903,1.024)*(.83+.175*ridge+.16*scree.g+.23*ore);
        vec3 winter=mix(stone*.57,ice,deposits);
        winter=mix(winter,vec3(.053,.081,.118),trees*.719);
        vec3 raw=mix(summer,winter,max(summerIce,snow));
        vec2 weather=(q+now*vec2(-5.48,1.3))*.00157;
        float cloud=smoothstep(-1.,1.421,sin(weather.x*3.+weather.y)+cos(weather.y*2.-weather.x*1.72)+.49*sin(weather.y*5.9));
        float aperture=.63+.379*fold.g;
        float visibility=(.14+.86*fold.r)*(.802+.198*terrain.r)*(.656+.48*cloud);
        vec3 ambient=mix(vec3(.221,.29,.416),vec3(.128,.218,.396),snow);
        vec3 color=raw*(ambient*aperture+tint*1.384*visibility*lit);
        float haze=clamp(.027+pow(viewDist*.000151,1.46),.01,.921);
        haze*=1.-.341*smoothstep(146.,916.,point.y);
        vec3 blue=mix(vec3(.304,.512,.764),vec3(.197,.392,.746),snow);
        blue*=.82+.18*(1.-smoothstep(-580.,-30.,point.y));
        gl_FragColor=vec4(mix(color,blue,haze),1.);
      }`})}function L0(s,e,t){const o=new ot,a=B0(s,e,t);for(const n of s.ridges)o.add(new Me(n,a));return o.add(R0(s,e,t)),o}const Rs=192;class I0{constructor(){this.bytes=new Uint8Array(Rs*4);const e=new bt(this.bytes,Rs,1,Dt,Dc);e.wrapS=qe,e.minFilter=e.magFilter=st,this.texture={value:e},this.head={value:new Re},this.previous=[null,null]}stamp(e,t){const o=e.s-.46,a=e.lane||0;this.head.value.setComponent(t,re(o,rs));const n=W(o*4),r=U(1-(e.flying||0)*5),c=this.previous[t],f=!c||o<c.s||o-c.s>4;if(f)for(let i=0;i<Rs;i++)this.bytes[i*4+2+t]=0;const l=f?n:c.index;for(let i=l;i<=n;i++){const h=l===n?1:(i-l)/(n-l),p=f?a:B(c.lane,a,h),d=f?r:B(c.weight,r,h),u=re(i,Rs)*4+t;this.bytes[u]=Math.round(U(.5+p/5.6)*255),this.bytes[u+2]=Math.round(255*d)}this.previous[t]={s:o,lane:a,index:n,weight:r}}update(e){if(this.stamp(e,0),e.guide&&e.companion!==!1)this.stamp(e.guide,1);else if(this.previous[1]){this.previous[1]=null;for(let t=0;t<Rs;t++)this.bytes[t*4+3]=0}this.texture.value.needsUpdate=!0}}const j0=`
  float across=tr.x,s=tr.y;
  float edge=abs(across)-tr.z;
  float scale=max(fwidth(across),.0001);
  float depthScale=max(fwidth(s),.0001);
  float blur=smoothstep(.018,.186,scale);
  float range=length(vViewPosition);
  vec2 st=vec2(across,s);
  // All longitudinal frequencies close on the 7200 m ring.
  float phase=s*(TAU_T/7200.);
  vec2 b=st*vec2(.258,1267./7200.);
  vec3 grit=texture2D(gravel,st*vec2(.341,1661./7200.)).rgb;
  vec3 path=texture2D(dirt,b*vec2(.84,1.)).rgb;
  vec3 lawn=texture2D(map,st*vec2(.252,1237./7200.)).rgb;
  float field=texture2D(map,st*(187./7200.)).g;
  float smear=texture2D(map,st.yx*(439./7200.)).r;
  vec3 crust=texture2D(windRelief,st*.1).rgb-.5;
  vec3 streak=texture2D(windRelief,st.yx*vec2(167./7200.,.046)).rgb-.5;
  float shoulder=1.-smoothstep(-.392,.284,edge+grit.r*.368+smear*.45+.31*streak.z);
  float bank=tr.w;
  float scour=.142*cos(phase*131.+.644)+.323*sin(phase*64.)+.437*bank;
  float groove=clamp((across+scour)/4.8,-.477,.477);
  vec3 dry=texture2D(piste,vec2((2.5+groove)/3.,s/24.)).rgb-.5;
  float burn=abs(across+scour*.63+crust.z*.16);
  float wheel=(.54+.46*cos(s*TAU_T*9.5+across*.71))*(1.-smoothstep(.012,.058,depthScale));
  vec4 imprint=texture2D(contacts,vec2((4.*s+.5)/192.,.5));
  vec2 behind=mod(heads-s+3600.,7200.)-3600.;
  vec2 activeLine=smoothstep(vec2(-.11),vec2(.06),behind)*(1.-smoothstep(vec2(20.),vec2(33.),behind))*imprint.ba;
  vec2 gapFromTire=abs(vec2(across)-(imprint.rg-.5)*5.6);
  vec2 cut=1.-smoothstep(vec2(.024),vec2(.066+scale),gapFromTire);
  vec2 ridge=1.-smoothstep(vec2(.007),vec2(.022+scale),abs(gapFromTire-.071));
  float rut=min(1.,dot(cut,activeLine))*(1.-blur);
  float lip=min(1.,dot(ridge,activeLine))*(1.-blur);
  float rutFace=dot(sign(vec2(across)-(imprint.rg-.5)*5.6)*ridge,activeLine)*(1.-blur);
  float scourW=1.-smoothstep(-1.2,.022,edge+.264*burn);
  float trampling=clamp(-3.2*dry.b,0.,1.)*(1.-blur);
  vec3 gravelBed=mix(path*vec3(1.118,.817,.571),grit*vec3(.938,.811,.698),
    .096+.518*smoothstep(-1.07,.114,edge+.291*streak.b+.51*crust.b));
  gravelBed*=.596+smear*1.48+.235*smoothstep(.29,1.22,burn)+.476*streak.z+.287*crust.z;
  gravelBed=mix(gravelBed,vec3(.112,.066,.043),.161*scourW+.179*trampling);
  gravelBed*=1.-.396*trampling-rut*(.264+.138*wheel)+lip*.13;
  float stoneEdge=abs(groundInfo.z);
  vec2 cliffs=vec2(s+groundInfo.y*.5,groundInfo.y+across*.83);
  vec3 rock=texture2D(crag,cliffs*.125).rgb;
  float r=dot(rock,vec3(.31,.5,.19));
  vec3 stone=mix(vec3(r*.994,r*.966,r*1.02),rock,.28);
  stone*=.261+.71*texture2D(crag,cliffs*.03125).r;
  float crags=smoothstep(.105,.559,stoneEdge+earth*.105+smear*.51-.101+field*.245-.221*streak.z);
  // Dried blades on the windy edges, a deeper olive under the firs.
  float exposed=smoothstep(-.022,.371,field+.543*smear+.27*streak.b+.19*crust.b);
  vec3 meadow=lawn*mix(vec3(.463,.695,.363),vec3(1.437,1.076,.592),exposed);
  meadow*=.515+field*2.246+smear*.881+.394*crust.b;
  vec3 terrain=mix(meadow,stone,crags);
  vec3 summer=mix(terrain,gravelBed,shoulder);
  float wide=groundInfo.x;
  float skiSlope=1.-smoothstep(6.47+wide*4.,11.6+wide*7.,abs(across)+.621*sin(phase*81.)+.8*smear);
  float laneShift=.728*sin(phase*38.)+.59*cos(phase*71.)+.53*bank;
  vec2 oldSnow=vec2((.5+clamp((across+laneShift)/18.,-.481,.481))*2./3.,s/120.);
  vec3 lines=texture2D(piste,oldSnow).rgb-.5;
  float traffic=clamp(.883+.528*streak.z-.186*wide,.36,1.);
  lines*=skiSlope*traffic;
  float ripple=texture2D(ice,st*.185).r;
  float groom=clamp(.656+.445*wide+.882*streak.b+.381*crust.b,.19,1.)*skiSlope;
  float ridges=sin(across*149.+sin(phase*34.))*(1.-smoothstep(.007,.024,scale))*groom;
  float cuts=clamp(-2.467*lines.b+rut*(.704+.136*wheel),0.,1.);
  float relief=clamp(lines.b*1.34+.083*lip-.313*rut,-.397,.125);
  float coverage=1.-smoothstep(.436,.831,stoneEdge+.38*(.32-r)+.194*(.34-grit.r));
  float irregular=.964-.622*groom;
  float level=.617+ripple*.583+field*.075+relief+.029*ridges;
  level+=crust.z*(.121+.134*irregular)+.176*streak.z;
  vec3 powder=vec3(.807,.888,.974)*level;
  powder*=mix(vec3(1.),vec3(.61,.749,.923),cuts*(1.-blur));
  vec3 snowCol=mix(stone*.521,powder,max(coverage,skiSlope));
  vec3 finish=mix(summer,snowCol,snow);
  if(timber>.5){
    float plankRift=1.-smoothstep(.019,.066+depthScale,abs(fract(s*4.)-.5));
    float joint=1.-smoothstep(.008,.027+scale,length(vec2(abs(across)-1.42,(fract(s*4.)-.25)*.25)));
    vec3 board=texture2D(wood,vec2(across*.314,s*(761./7200.))).rgb;
    float boardId=fract(sin(floor(s*4.)*.624)*246.146);
    float boards=1.-smoothstep(.038,.134,depthScale);
    board*=vec3(1.463,1.248,1.153)*(.812+.396*boardId*boards);
    board*=1.-.554*plankRift*boards-.327*trampling+.235*crust.z;
    board=mix(board,vec3(.169,.177,.167),joint*(1.-blur));
    // Only bridge planks remain bare. Park kickers are packed snow
    // with icy shoulders and the scrape marks of previous landings.
    float sidePile=smoothstep(.664,1.63,abs(across)+crust.z+.143*streak.z);
    float whiteout=1.-landing.x*(.694-.658*sidePile);
    vec3 iceDeck=powder*mix(vec3(.946,1.,1.049),vec3(1.),sidePile);
    finish=mix(board,iceDeck,snow*whiteout);
  }
  finish*=1.-.082*abs(bank);
  if(snow>.01&&range<36.)finish*=1.-powderShade(receiver);
  diffuseColor.rgb*=finish*(.706+.356*groundInfo.w);
`;function zi(s,e,t,o=!1){const a=new le({map:s.grass,side:ce,roughness:.928});return a.customProgramCacheKey=()=>o?"freeride-deck":"freeride-field",a.onBeforeCompile=n=>{al(n,s.parkSun);for(const[r,c]of Object.entries({gravel:s.gravel,dirt:s.dirt,wood:s.bark,ice:s.ice,frost:s.frost,crag:s.crag,grain:s.normal,windRelief:s.sastrugi,piste:s.piste}))n.uniforms[r]={value:c};n.uniforms.snow=e,n.uniforms.sprayCentres=s.sprayCentres,n.uniforms.contacts=t.texture,n.uniforms.heads=t.head,n.vertexShader=`attribute vec4 profile;attribute vec4 fieldInfo; varying vec4 tr,groundInfo; varying vec2 landing,receiver;
`+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      tr=profile;landing=fieldInfo.zw;receiver=position.xz+modelMatrix[3].xz;
      groundInfo=vec4(fieldInfo.x,position.y+modelMatrix[3].y+skyOrigin.z,1.-abs(normal.y),fieldInfo.y);`),n.fragmentShader=ol+`varying vec4 tr,groundInfo;
      varying vec2 landing,receiver;
      uniform float snow;
      uniform sampler2D dirt,gravel,ice,crag,wood,grain,frost,contacts,piste,windRelief;
      uniform vec2 heads;
      const float TAU_T=6.28318530718;
      const float timber=${o?"1.":"0."};
      const float earth=${o?"0.":"1."};
    `+n.fragmentShader.replace("#include <map_fragment>",j0).replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(.918-.413*trampling*shoulder,.883-.37*cuts,snow);
      `).replace("#include <normal_fragment_maps>",`
        vec2 snowN=texture2D(frost,st*.185).xy*2.-1.;
        vec2 dirtN=texture2D(grain,st*vec2(.119,583./7200.)).xy*2.-1.;
        vec2 packed=lines.xy*.895+crust.xy*(.256+.401*irregular)+ridges*vec2(.042,0.);
        vec2 stones=crust.xy*(.392-.214*scourW)+dry.xy*.804*shoulder;
        vec2 dent=mix(dirtN*.286+stones,snowN*.43+packed,snow);
        dent.x+=rutFace*.161;
        float dir=landing.y;
        vec2 dx=vec2(cos(dir),sin(dir));
        vec2 slope=dx*dent.x+vec2(dx.y,-dx.x)*dent.y;
        normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,.0,slope.y));
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse*=mix(vec3(.886,.939,.923),vec3(1.154,1.106,1.038),snow);
        reflectedLight.indirectDiffuse*=.589+.417*smoothstep(.12,.78,groundInfo.w);
        float glint=smoothstep(.19,.374,crust.r)*smoothstep(.061,.298,crust.g);
        glint*=1.-smoothstep(.005,.042,depthScale);
        reflectedLight.directDiffuse*=1.+glint*snow*(1.-smoothstep(6.,16.,range))*1.292;
      `)},a}function tn(s,e,t=!1){const o=s.terrain,a=J(e),n=e<0?-1:1,r=n<0?o.exposureL:o.exposureR,c=G(0,a-s.width),f=s.s,l=a<s.width,i=r>0?1:0,p=Z(a,3.36)*n,d=s.x+e+(s.dn-1)*p,u=s.z+s.dx*p,m=s.bank*U(e,-s.width,s.width),g=D(.65,1.36,a/s.width)*(1-D(.26,2.35,c))*G(0,n*s.bank)*1.44;let v=m+g;const x=S(.207*f+e*.924)+.41*P(f*.613+e*2.91)+.161*S(f*1.213+e*4.72);if(!l&&!t){const w=D(.11,5.41,c),b=Z(c,145),y=r>0?1.12:.915,k=o.rock*.39+.21,z=.49*S(.021*f+.014*e)+.347*S(.059*f+.06*e);let M=r*b*y*(.6+.296*z+k*.25);M+=r*i*(11+19*r)*D(3,37,c);const C=6.17+8.61*o.rock+S(f*.079)*2.58+S(f*.243+a*.374)*1.36;M-=G(0,-r)*D(2.17,12.15,c)*C,M=B(M,38+.42*c,D(11,94,c));const R=S(f*.082+a*.124)+.51*S(f*.196+e*.227)+.32*P(f*.297+e*.547);v+=w*(-M+R*Z(.119*c,4.32)*(.82+k));const A=D(0,1.23,c),F=D(.03,.6,c)*(1-D(.61,2.8,c)),T=S(.063*f+e*.294)+.41*S(.134*f+e*.369);v+=A*(.184*x+.132+.157*T)+.27*D(.3,2.82,c),v+=(.104+.041*x)*F*(1-.68*o.park),v+=D(1.1,6.2,c)*(.282*T+.156*P(f*.387+e*1.37)),v-=D(124,282,c)*434}else t||(v+=.012*x*(.4+.6*D(.13,s.width,a)));return t||(v-=o.suspension*(36+Z(64,a*.46)),v-=Q0(o.jump)*.138),[d,s.y+v,u]}const Q0=s=>D(-11.36,-10.51,s)*(1-D(.31,.87,s));function G0(s,e,t){const o=s[0],a=(l,i,h=!1)=>{const p=i.length,d=p*l.length,u=new Float32Array(3*d),m=new Float32Array(2*d),g=new Float32Array(4*d),v=new Float32Array(4*d),x=new Uint16Array((p-1)*(l.length-1)*6);let w=0;for(let k=0;k<l.length;k++){const z=l[k],M=z.terrain,C=re(e,7200)+(z.s-e);for(let R=0;R<p;R++){const A=k*p+R,F=i[R],[T,V,L]=tn(z,F,h);u[3*A]=T-o.x,u[3*A+1]=V-o.y,u[3*A+2]=L-o.z,m[2*A]=F,m[2*A+1]=C,g[4*A]=F,g[4*A+1]=C,g[4*A+2]=z.width,g[4*A+3]=z.bank,v[4*A]=M.park,v[4*A+1]=.892+.078*P(z.s*.29+F*.33)-.156*M.forest,v[4*A+2]=h&&M.kind==="bridge"&&M.t>=23&&M.t<=154?1:0,v[4*A+3]=-z.yaw,R&&k&&(x[w++]=A-p-1,x[w++]=A-p,x[w++]=A-1,x[w++]=A-p,x[w++]=A,x[w++]=A-1)}}const b=new ze;b.setAttribute("position",new ve(u,3)),b.setAttribute("uv",new ve(m,2)),b.setAttribute("profile",new ve(g,4)),b.setAttribute("fieldInfo",new ve(v,4)),b.setIndex(new ve(x,1)),b.computeVertexNormals();const y=new Me(b,h?t.deck:t.field);return y.receiveShadow=!0,y.castShadow=h,y.userData.solar="slope",y},n=[.36,.72,1.03,1.32,1.55,1.81,2.09,2.42,2.84,3.46,4.23,5.3,6.63,8.54,11,14.5,19,25,33,44,58,76,109,166,210,288,356],r=n.slice().reverse().map(l=>-l).concat(0,n),c=[a(s,r)];let f=-1;for(let l=0;l<=s.length;l++){const i=s[l]?.terrain,h=i&&(i.suspension>0||i.kind==="bridge"&&i.t>=23&&i.t<=154),p=i&&(h||i.jump>=-11.5&&i.jump<=1);p&&f<0&&(f=l),!p&&f>=0&&(l-f>=2&&c.push(a(s.slice(f,l),[-1.94,-1.5,0,1.5,1.94],!0)),f=-1)}return c}function nl(s,e){const t=s.sample(e);return t.terrain=Xc(e),t}const q=(...s)=>new Ce(...s),xe=s=>new $e(s);class ke{pieces=[];put(e,t,o,a=[0,0,0]){const n=e.index?e.toNonIndexed():e;n.rotateX(a[0]),n.rotateY(a[1]),n.rotateZ(a[2]),n.translate(...o);const r=xe(t),c=new Float32Array(n.attributes.position.count*3);for(let f=0;f<c.length;f+=3)r.toArray(c,f);n.setAttribute("color",new ve(c,3)),this.pieces.push(n)}box(e,t,o,a){this.put(new Wo(...t),o,e,a)}cyl(e,t,o,a,n,r=12,c){this.put(new go(t,o,a,r),n,e,c)}ball(e,t,o,a){this.put(new na(1,12,8).scale(...t),o,e,a)}line(e,t,o,a,n,r=6){const c=q(...t).sub(q(...e)),f=new gs().setFromUnitVectors(q(0,1,0),c.clone().normalize());this.put(new go(a,o,c.length(),r).applyQuaternion(f),n,q(...e).lerp(q(...t),.5).toArray())}build(){return gn(this.pieces)}}class lt{pos=[];uv=[];ix=[];rgb=[];add(e,t,o,a,n,r){return this.pos.push(e,t,o),this.uv.push(a,n),this.rgb.push(r.r,r.g,r.b),this.pos.length/3-1}quad(e,t,o,a){this.ix.push(e,t,o,o,t,a)}build(e){const t=new ze;if(t.setAttribute("position",new Se(this.pos,3)),t.setAttribute("color",new Se(this.rgb,3)),t.setAttribute("uv",new Se(this.uv,2)),t.setIndex(this.ix),t.computeVertexNormals(),e){const o=t.attributes.normal;for(let a=0;a<o.count;a++){const n=q(o.getX(a)*.36,1,o.getZ(a)*.36).normalize();o.setXYZ(a,n.x,n.y,n.z)}}return t}}function O0(){const s=new ke,e=new lt,t=be(311),o=i=>[.53*i*i+.18*S(i*5),8*i,-.4*i+.23*S(i*4)],a=new go(.138,.264,8,12,31,!0),n=a.attributes.position,r=a.attributes.uv;for(let i=0;i<n.count;i++){const h=n.getY(i)/8+.5,[p,d,u]=o(h),m=1+.24*Math.exp((h-1)*21)+.062*P(85*h);n.setXYZ(i,p+n.getX(i)*m,d,u+n.getZ(i)*m),r.setXY(i,r.getX(i),h*5)}a.computeVertexNormals();const[c,f,l]=o(1);for(let i=0;i<32;i++){const h=i*2.399,p=i/32;s.line([c,f-.89+p,l],[c+.27*P(h),f-.59+p,l+.27*S(h)],.105,.043,i%2?7889463:5850666,4)}for(let i=0;i<21;i++){const h=i*2.399+.22*t(),p=P(h),d=S(h),u=2.8+t()*1.47,m=B(4.93,.317,i/20)+t()*.78,g=B(2.52,3.02,i/20)+t()*.71,v=xe(i>=18?8942645:[6650430,7308348,5403701,7377724,5072942][i%5]),x=(t()-.5)*.497,w=(b,y,k)=>{const z=b*u*(1-i/80)+y;return k+=x*S(b*H)*b+S(b*5.4)*.053,[c+z*p-d*k,f+m*b-g*b*b-J(k)*.46,l+z*d+p*k]};for(let b=1;b<=6;b++)s.line(w((b-1)/6,0,0),w(b/6,0,0),.055*(1.16-(b-1)/6),.049*(1.1-b/6),8814905,4);for(let b=0;b<35;b++){const y=.055+.921*b/35,k=(.25+.5*S(y*H))*(1-y*.34);for(const z of[-1,1]){const M=k*(.69+.41*t())*z,C=.23+.27*t(),R=y+.026+t()*.017,A=v.clone().multiplyScalar(.65+t()*.64),F=e.add(...w(y,0,0),0,0,A.clone().multiplyScalar(.59));e.add(...w(R,0,0),1,0,A),e.add(...w(y,C*.49,M*.6),0,.5,A),e.add(...w(R,C*.45,M*.65),1,.5,A);const T=w(y+.03,C,M);T[1]-=.113+t()*.372,e.add(...T,.5,1,A.clone().multiplyScalar(1.26)),e.quad(F,F+1,F+2,F+3),e.ix.push(F+2,F+3,F+4)}}}return[a,gn([s.build(),e.build(!0).toNonIndexed()])]}const{abs:W0,min:Mi,max:Ci,floor:ma}=Math,Di=(s,e)=>s*4096+e,Y0=({kind:s})=>s==="near"||s==="trees";function q0(s){const e=Array.from(s.values()).filter(Y0),t=new Map;for(const{records:o}of e)for(const a of o){const n=Di(ma(a[0]/16),ma(a[2]/16));let r=t.get(n);r||t.set(n,r=[]),r.push(a)}for(const{records:o}of e)for(const a of o){const n=a[0],r=a[1],c=a[2],f=a[4],l=ma(n/16),i=ma(c/16);let h=0,p=0;for(let d=l-1;d<=l+1;d++)for(let u=i-1;u<=i+1;u++){const m=t.get(Di(d,u));if(m)for(let g=0;g<m.length;g++){const v=m[g];if(a===v)continue;const x=v[0]-n,w=v[2]-c,b=x*x+w*w;if(b>416)continue;const y=v[1]+v[4]-r;if(y<=0)continue;p+=Ci(0,1-b/124)*Mi(1,y/f);const k=-(x+.5*w)*.894427;if(k<.3)continue;const z=W0(.5*x-w)*.894427,M=.218*v[3]+1.74;z>=M||(h=Ci(h,(y-k*.8676-.73*v[4]*(z/M)**2)/f))}}a[10]=Mi(1.24,h),a[11]=p/(p+2.21)}}function J0(s){const e=s.onBeforeCompile;return s.customProgramCacheKey=()=>"pass-woodland",s.onBeforeCompile=t=>{e(t);const o=`varying vec3 canopy;
`;t.vertexShader=o+t.vertexShader.replace("#include <color_vertex>",`
      // The same tree colour is shared by all its branches. Taller trees
      // on the lit edge of a stand get warmer needles.
      vec2 p=instanceMatrix[3].xz;
      float warm=sin(p.x*.056+p.y*.031)*.23+cos(p.y*.036-p.x*.011)*.27+.5;
      float tint=fract(p.x*1.321+p.y*2.113)*.386+.744*warm;
      float larch=smoothstep(.647,.898,tint);
      canopy=vec3(position.y,instanceColor.gb);
      vec3 needles=mix(vec3(.87,.98,1.12),vec3(1.799,1.274,.709),tint);
      needles*=mix(vec3(1.),vec3(1.691,1.221,.814),larch*smoothstep(.04,.879,position.y));
      vColor.rgb=color*mix(needles,vec3(1.),snow)*instanceColor.r;
    `),t.fragmentShader=o+t.fragmentShader.replace("reflectedLight.indirectDiffuse+=diffuseColor.rgb*.21;",`
      float up=smoothstep(.096,1.,canopy.x);
      float gap=smoothstep(canopy.y-.13,canopy.y+.253,canopy.x);
      float crowd=canopy.z;
      float sky=(1.-crowd*.52)+crowd*.41*up;
      float sun=gap*(.477+.714*up)*(1.-.29*crowd);
      reflectedLight.directDiffuse*=.11+1.124*sun;
      reflectedLight.indirectDiffuse*=sky*(.643+.656*up);
      reflectedLight.directSpecular*=mix(.065,.373,snow)*sun*treeShade;
      reflectedLight.indirectSpecular*=mix(.356,.721,snow)*sky;
      // Integrated light at the tips. A little chromatic variation goes
      // a long way at the tree line, where several texels share a pixel.
      float tops=smoothstep(.336,.91,sunlight+.16*up);
      vec3 subsurface=mix(vec3(1.38,1.22,.56),vec3(.94,1.,1.06),snow);
      float backlit=smoothstep(-.23,.82,dot(normalize(vViewPosition),mat3(viewMatrix)*normalize(vec3(1.,-.97,.5))));
      float transmission=.48+.417*backlit*(1.-snow);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*sky*(.103+sun*tops*subsurface*transmission);
    `)},s}function H0(s,e,t=!1){const o=new ke,a=[6177845,6372906,7886406,4799027][s],n=[12891553,14799542,12889235,9996929][s],r=14542061,c=3614500,f=6508612,l=6.4+2.32*(s%3),i=11.6+s%2*2.22,h=14.8,p=[2041133,2700094,2634306,12683595],d=.357+(s===1?.059:0),u=i*.5+.94,m=Math.tan(d)*u;o.box([0,(l-8)*.5,0],[i,l+8,h],n),o.box([0,l-1.556,0],[i+.13,3.18,h+.18],a);const g=new ze;g.setAttribute("position",new Se([-i/2,l-.014,h/2,i/2,l-.014,h/2,0,l+m,h/2,i/2,l-.014,-h/2,-i/2,l-.014,-h/2,0,l+m,-h/2],3)),g.setAttribute("uv",new Se(new Float32Array(12),2)),g.computeVertexNormals(),o.put(g,a,[0,0,0]);for(const y of[-1,1]){const k=[0,0,-y*d],z=u/P(d);if(o.box([y*(u*.5-.044),l+m*.5+.11,0],[z+.2,.49,h+2.52],r,k),e){o.box([y*u*.5,l+m*.5-.17,0],[z+.03,.28,h+2.37],c,k),o.box([0,l+.842,y*(h*.5+.046)],[1.01,.94,.09],3288362),o.box([y*(i*.5+.06),l-.23,0],[.21,.62,h+.2],c);const M=be(s+1150);for(let C=l-1.724;C>-.82;C-=3.153){for(let R=-1;R<=1;R++){const A=p[M()>.967?3:W(M()*3)],F=R*i*.281,T=h*.286*R,V=y*(h/2+.131);if(o.box([F,C,V],[1.87,1.655,.098],A),o.box([y*(i*.5+.101),C,T],[.11,1.642,2.01],A),e===2&&(o.box([F,C-.83,V+y*.11],[2.06,.11,.31],f),o.box([F,C,V+y*.067],[.094,1.68,.123],n),o.box([y*(i*.5+.174),C,T],[.11,1.65,.094],n),C<l-2))for(const L of[-1,1])o.box([F+L*1.18,C,V],[.411,1.72,.161],a)}if(s%2||C>l-2||t&&s===2&&C>l-5.57){const R=y*(h*.5+1.19);if(o.box([0,C-.71,R],[i*.939,.926,.17],a),o.box([0,C-.191,R],[i*.949,.128,.263],r),o.box([0,C-1.29,R-y*.527],[i*.964,.257,1.384],c),e===2)for(let A=-3;A<=3;A++)o.box([A*i*.147,C-.78,R+y*.115],[.115,1.163,.18],f)}}}else o.box([0,l-1.51,y*(h*.5+.18)],[i*.78,1.51,.21],2565160),o.box([y*(i*.5+.137),l-1.52,0],[.21,1.31,h*.79],2303530)}if(e&&(o.box([i*.29,l+1.42,h*-.31],[.97,3.17,.95],6774617),o.box([i*.29,l+3.04,h*-.31],[1.19,.18,1.16],r)),t&&e){if(s===0||s===2){const y=s===0?-1:1,k=i*.5+1.622,z=s===0?3.43:4.135;o.box([y*k,(z-5)*.5,-1.29],[3.676,z+5,8.583],a),o.box([y*k,z+.25,-1.29],[4.91,.31,9.42],r,[0,0,-y*.171]),o.box([y*k,1.13,3.054],[2.882,2.941,.126],c),o.box([y*k,2.042,3.149],[1.781,.567,.093],p[0]);for(let M=-1;M<=1;M++)o.box([y*(k+1.88),1.955,-1.29+M*2.33],[.124,1.317,1.46],p[1])}if(s===1||s===3)for(const y of[-1,1]){const k=y*(i*.5+.71),z=l-2.72;if(o.box([k,z,0],[1.43,.23,h*.941],c),o.box([k+.571*y,z+.532,0],[.151,.817,h*.941],a),o.box([k+.571*y,z+.974,0],[.213,.12,h*.952],r),e===2)for(let M=-2;M<=2;M++)o.box([k+.622*y,z+.506,M*h*.22],[.119,1.07,.187],c)}}if(t&&e===2){o.box([0,-1.85,0],[i+.18,4.46,h+.18],6709081);for(const y of[-1,1]){const k=y*(h*.5+1.16),z=y*(h*.5+.19),M=s%2?4600105:6768949;o.box([0,l-.096,z],[i+.067,.193,.228],c);for(let R=-2;R<=2;R++)o.box([R*i*.226,l-.046,k],[.166,.291,.542],M);if(s%2)for(let R=-1;R<=1;R++)o.box([R*i*.398,l*.5-1.539,k],[.235,l+.91,.239],a);const C=y*i*.169;o.box([C,1.26,z],[1.365,2.87,.237],c),o.box([C,1.981,z+y*.193],[.874,.62,.116],p[1]);for(const R of[-1,1])o.box([R*(i*.5+.032),2.09,y*(h*.5-.264)],[.247,7.78,.218],f)}}const v=o.build(),{color:x,position:w}=v.attributes,b=new Float32Array(w.count);for(let y=0;y<b.length;y++){const k=x.getZ(y)>.81&&x.getZ(y)>x.getX(y);b[y]=+k,w.getY(y)<.36&&x.setXYZ(y,x.getX(y)*.45,x.getY(y)*.45,x.getZ(y)*.45)}return v.setAttribute("roof",new ve(b,1)),v.computeBoundingSphere(),v}function Z0(s,e){const t=new le({roughness:.85,vertexColors:!0});return t.customProgramCacheKey=()=>e?"verbier-winter-lodge":"pass-alpine-lodge",t.onBeforeCompile=o=>{o.uniforms.cover=s;const a=`varying vec4 timberPos;
`;o.vertexShader=a+`attribute float roof;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
timberPos=vec4(position,roof);`),o.fragmentShader=a+`uniform float cover;
`+o.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 p=timberPos.xyz;
      float y=p.y*4.6;
      float face=p.z+p.x;
      float line=1.-smoothstep(.045,.111+fwidth(y),abs(fract(y)-.5));
      float small=1.-smoothstep(.24,.95,fwidth(y));
      float beam=sin(face*21.77+sin(y*5.)*.17)*.036;
      float knots=.055*sin(face*1.18+floor(y)*6.003);
      vec3 base=diffuseColor.rgb*(1.+small*(beam-.163*line+knots));
      vec3 slate=vec3(.097,.084,.081)*(.931+.186*sin(face*.5));
      diffuseColor.rgb=mix(base,mix(slate,diffuseColor.rgb,cover),timberPos.w);
      `),e&&(o.uniforms.reliefLight={value:e.art.reliefLight},o.uniforms.gables={value:e.art.sastrugi},o.vertexShader=`uniform sampler2D reliefLight;varying vec3 cabinShading;
`+o.vertexShader.replace("#include <project_vertex>",`
        #include <project_vertex>
        vec3 site=instanceMatrix[3].xyz;
        vec3 sky=textureLod(reliefLight,(site.xz+vec2(4872.,7048.))/vec2(9728.,11776.),0.).rgb;
        float seed=fract(dot(site.xz,vec2(.713,.193)));
        cabinShading=vec3(sky.r,sky.g,seed);`),o.fragmentShader=`varying vec3 cabinShading;uniform sampler2D gables;
`+o.fragmentShader.replace("#include <alphamap_fragment>",`
          #include <alphamap_fragment>
          vec3 wall=timberPos.xyz;
          float height=wall.y;
          float range=length(vViewPosition);
          float phase=cabinShading.z;
          float u=abs(wall.z)>7.27?wall.x:wall.z;
          vec2 pane=vec2((u+1.682)/3.37,(height+.522)/3.19);
          vec2 dw=clamp(fwidth(pane),vec2(.003),vec2(.341));
          vec2 shutter=1.-smoothstep(vec2(.193)-.31*dw,vec2(.29)+.52*dw,abs(fract(pane)-.5));
          float glazing=shutter.x*shutter.y * smoothstep(180.,402.,range);
          float balcony=1.-smoothstep(.274,.48,abs(fract(pane.y+.168)-.5));
          float facing=mix(.822,1.042,phase);
          float lower=.287+.713*smoothstep(-2.35,3.28,height);
          float wallDark=lower*facing*(.924-.096*balcony-.685*glazing);
          vec3 roofIce=mix(vec3(.663,.713,.774),vec3(1.12,1.11,1.06),phase);
          diffuseColor.rgb*=mix(vec3(wallDark),roofIce,timberPos.w);
          diffuseColor.rgb*=.703+.282*cabinShading.y;
          vec3 grain=texture2D(gables,vec2(.139*u,.21*height)+phase).rgb-.5;
          float washed=mix(.703,1.19,phase)*(.974+.216*grain.b+.081*grain.r);
          float flakes=(1.-smoothstep(-.466,.642,height+grain.b*.67))*(1.-timberPos.w);
          float cap=timberPos.w;
          float panelling=step(base.b+.021,base.r)*(1.-cap);
          diffuseColor.rgb*=mix(vec3(1.),vec3(washed,washed*.987,washed*.968),panelling);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.358,.409,.463),flakes*.64);
          diffuseColor.rgb+=vec3(.012,.009,.006)*glazing*(1.-cap);
          // Sparse warm panes, only on dark window glass. Avoid a noisy
          // grid of pin lights on the opposite side of the village.
          float glass=step(.007,base.b-base.r)*step(base.r,.047)*(1.-cap);
          float lamp=smoothstep(.933,.961,fract(floor(pane.x)*.618+floor(pane.y)*.465+phase));
          lamp*=1.-smoothstep(128.,302.,range);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.862,.468,.183),glass*lamp*.774);
          diffuseColor.rgb*=1.+cap*grain.z*.181;
        `).replace("#include <lights_fragment_end>",`
          #include <lights_fragment_end>
          reflectedLight.directDiffuse*=cabinShading.x;
        `),Wr(o,e.light,"(instanceMatrix*vec4(position,1.)).xyz"))},t}class rl{constructor(e,t,o,a=null){this.blocks=[],this.count=o.length;const n=new Map,r=new ro,c=Z0(t,a),f=new Map,l=new Map;for(const i of o){const{x:h,y:p,z:d,kind:u,angle:m,width:g,height:v,depth:x}=i,w=W(h/290)*500+W(d/290)*5+u;n.has(w)||n.set(w,[]),r.position.set(h,p,d),r.rotation.y=m,r.scale.set(g,v,x),r.updateMatrix(),n.get(w).push([r.matrix.clone(),u,he(W(h*17+d*31))])}for(const i of n.values()){const h=i[0][1];f.has(h)||f.set(h,[0,1,2].map(m=>H0(h,m,!!a)));const p=f.get(h),d=new Tt(p[0],c,i.length);i.forEach(([m,g,v],x)=>{d.setMatrixAt(x,m),d.setColorAt(x,xe(16777215).multiplyScalar(.61+.51*v))}),d.receiveShadow=!0,d.computeBoundingSphere(),d.boundingSphere.radius+=5,e.add(d);const u={batch:d,lods:p};if(this.blocks.push(u),a){const m=d.boundingSphere.center,g=h+W(m.x/960)*8+W(m.z/960)*128;l.has(g)||l.set(g,{chunks:[],n:0,dirty:!0});const v=l.get(g);v.chunks.push(u),v.n+=i.length,u.page=v}}this.pages=Array.from(l.values());for(const i of this.pages){const h=new Tt(i.chunks[0].lods[0],c,i.n);h.instanceColor=new h1(new Float32Array(i.n*3),3),h.boundingSphere=new Uc;for(const{batch:p}of i.chunks)h.boundingSphere.union(p.boundingSphere);h.visible=!1,i.mesh=h,e.add(h)}}update(e){for(const t of this.blocks){const{batch:o,lods:a,page:n}=t,r=o.boundingSphere,c=e.position.distanceTo(r.center)-r.radius;if(o.visible=c<3450,o.castShadow=c<85,o.geometry=a[c<72?2:c<301?1:0],!n)continue;const f=c>=301&&c<3230;t.far!==f&&(t.far=f,n.dirty=!0),o.visible=c<301}for(const t of this.pages){if(!t.dirty)continue;t.dirty=!1;const o=t.mesh;let a=0;for(const{far:n,batch:r}of t.chunks)n&&(o.instanceMatrix.array.set(r.instanceMatrix.array,a*16),o.instanceColor.array.set(r.instanceColor.array,a*3),a+=r.count);o.count=a,o.visible=a>0,o.instanceMatrix.needsUpdate=!0,o.instanceColor.needsUpdate=!0}}}function K0(s,e,t,o){const a=[[58,92,2],[2166,139,2],[3610,144,3],[4726,170,3],[6170,200,9],[6620,160,5],[11875,161,12],[12340,167,15],[13260,220,8],[13790,187,7],[14520,184,7],[15133,272,25],[15725,208,18]].map(([p,d,u])=>({r:d,n:u,p:o.sample(p,!0,!0),points:[]}));for(const p of s){const{position:d,attributesLand:u,normal:m}=p.geometry.attributes;p.geometry.computeBoundingSphere();const g=p.geometry.boundingSphere,v=a.filter(({r:x,p:w})=>Math.hypot(g.center.x-w.x,g.center.z-w.z)<g.radius+x);if(v.length)for(let x=0;x<d.count;x++){const w=u.getY(x),b=d.getY(x);if(w<23||w>198||m.getY(x)<.965||Math.abs(b+191.41)<1)continue;const y=d.getX(x),k=d.getZ(x);for(const z of v){const M=Math.hypot(y-z.p.x,k-z.p.z);M<z.r&&z.points.push({x:y,y:b,z:k,d:w,rank:M*(.91+.34*he(x))+w*.28})}}}const n=[],r=be(13458),c=26,f=(p,d)=>Math.floor(p/c)*4096+Math.floor(d/c),l=new Map;function i(p,d,u){const m=f(p,d);for(let g=-1;g<=1;g++)for(let v=-1;v<=1;v++){const x=l.get(m+g*4096+v);if(x&&(p-x.x)**2+(d-x.z)**2<(x.radius+u)**2)return!0}return!1}for(const{points:p,p:d,n:u}of a){let m=0;p.sort((g,v)=>g.rank-v.rank);for(const{x:g,y:v,z:x,d:w}of p){if(i(g,x,15)||l.has(f(g,x)))continue;const b=(.714+.564*r())*(d.s<4800?.831:1),y=d.yaw+Math.PI*.5+.303*(r()-.5),k={x:g,y:v,z:x,d:w,angle:y,kind:W(r()*4),radius:11.3*b,width:b,height:b*(.841+.441*r()),depth:b};if(n.push(k),l.set(f(g,x),k),++m>=u)break}}const h=new rl(e,t,n);return h.overlap=i,h}const ko=16,Ti=(s,e)=>s*4096+e;class X0{constructor(e,t){this.bins=new Map,this.rows=Array.from({length:t.length+1},(r,c)=>{const f=t.sample(c,!0,!0),l=Ti(W(f.x/ko),W(f.z/ko));return this.bins.has(l)||this.bins.set(l,[]),this.bins.get(l).push(f),f});const o=this.rows.length,a=new Float32Array(o*2),n=new Float32Array(o*2);for(const r of e){const{position:c,attributesLand:f}=r.geometry.attributes;for(let l=0;l<c.count;l++){const i=f.getY(l);if(i<6||i>16)continue;const h=c.getX(l),p=c.getZ(l),d=this.nearest(h,p);if(!d)continue;const u=(h-d.x)*d.dn+(p-d.z)*d.dx,m=G(0,1-.24*J(J(u)-11)),g=d.s*2+(u>0?1:0);a[g]+=m*(c.getY(l)-d.y),n[g]+=m}}this.sides=new Float32Array(o*2);for(let r=0;r<2*o;r++){let c=0,f=0;for(let l=-5;l<=5;l++){const i=r+2*l;if(i<0||i>=2*o)continue;const h=6-J(l);c+=a[i]*h,f+=n[i]*h}this.sides[r]=f?c/f:0}}grade(e,t){const o=U(Math.round(e),0,this.rows.length-1);return this.sides[2*o+(t>0?1:0)]}nearest(e,t){const o=W(e/ko),a=W(t/ko);let n=ko*ko,r=null;for(let c=o-1;c<=o+1;c++)for(let f=a-1;f<=a+1;f++){const l=this.bins.get(Ti(c,f));if(l)for(let i=0;i<l.length;i++){const h=l[i],p=h.x-e,d=h.z-t,u=p*p+d*d;u<n&&(r=h,n=u)}}return r}room(e,t){const o=this.nearest(e,t);if(!o)return ko-4.4;const a=o.gallery?2.13:0;return Math.hypot(e-o.x,t-o.z)-o.width-a-.08}}function cr(s,e){const t=new Ec(1,Math.max(0,e-1)),o=t.attributes.position,a=be(s),n=[];for(const r of[-1,1])n.push([q(r,.22,-.72).normalize(),.783+a()*.29]),n.push([q(r,.59,.62).normalize(),.861+a()*.21]),n.push([q(-.72,.92,r*.55).normalize(),.859+a()*.26]),n.push([q(r,-.58,.44).normalize(),.82+a()*.19]);for(let r=0;r<o.count;r++){const c=q().fromBufferAttribute(o,r);c.multiplyScalar((J(c.x)**3.67+J(c.y)**3.67+J(c.z)**3.67)**(-1/3.67));for(const[p,d]of n)c.addScaledVector(p,-G(0,c.dot(p)-d));const{x:f,y:l,z:i}=c,h=.063*P(12*l+.67*f-1.84*i);c.x+=.19*l+.069*S(6*i+8*f+s)+h,c.y+=-.26*f+.127*i+.073*P(5*f-4*i)-h,c.z+=-.172*l+.071*S(9*l-5*i+s)+h,o.setXYZ(r,c.x,c.y,c.z)}return Lr(t,.57)}function _0(s,e){const t=new le({map:s.crag,roughness:.856,side:ce});return t.customProgramCacheKey=()=>"pass-bedrock",t.onBeforeCompile=o=>{o.uniforms.snow=e,o.uniforms.grit={value:s.gravel},o.uniforms.fault={value:s.rock},o.uniforms.solar={value:s.solar},o.uniforms.slab={value:s.slab},o.uniforms.slabN={value:s.slabN},o.vertexShader=`varying vec3 stoneP,stoneN;varying float shade;
`+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        stoneP=(instanceMatrix*vec4(position,1.)).xyz;
        mat3 basis=mat3(instanceMatrix);
        vec3 corr=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        stoneN=normalize(basis*(normal/corr));
        shade=.487+.632*smoothstep(-.647,.526,position.y);
      #else
        stoneP=position;stoneN=normal;shade=uv.x;
      #endif
    `),o.fragmentShader=`uniform float snow;uniform sampler2D grit,fault,solar,slab,slabN;varying vec3 stoneP,stoneN;varying float shade;
`+o.fragmentShader.replace("#include <map_fragment>",`
        vec3 n=normalize(stoneN);
        // Preserve a sharp break between adjacent slabs but keep the
        // silhouettes of the smaller chips smooth at a distance.
        vec3 flatFace=normalize(cross(dFdx(stoneP),dFdy(stoneP)));
        n=faceforward(n,-flatFace,n);
        n=normalize(mix(n,flatFace,.196+.448*smoothstep(.057,.284,1.-abs(dot(flatFace,n)))));
        vec3 weights=pow(abs(n),vec3(5.));
        weights/=max(.001,dot(weights,vec3(1.)));
        vec3 p=stoneP;
        p.y+=.287*p.z-.139*p.x;
        vec2 bedding=vec2(p.x-.583*p.z,p.y);
        vec3 fold=texture2D(fault,bedding*vec2(.047,.072)).rgb;
        vec3 a=p*vec3(.108,.162,.137);
        a+=.049*sin(.37*p.yzx+.08*p)+.012*fold;
        // Matched colour and normal samples keep the relief of weathered
        // fractures coherent as the camera moves across the cut.
        vec3 raw=texture2D(slab,a.zy).rgb*weights.x
             +texture2D(slab,a.xz).rgb*weights.y+texture2D(slab,a.xy).rgb*weights.z;
        vec2 rockX=texture2D(slabN,a.zy).rg*2.-1.;
        vec2 rockY=texture2D(slabN,a.xz).rg*2.-1.;
        vec2 rockZ=texture2D(slabN,a.xy).rg*2.-1.;
        vec3 wear=vec3(.0,rockX.y,rockX.x)*weights.x
             +vec3(rockY.x,.0,rockY.y)*weights.y+vec3(rockZ,.0)*weights.z;
        vec3 skin=texture2D(map,bedding*vec2(.214,.328)+.073*fold.rg).rgb;
        vec3 seam=texture2D(fault,bedding*vec2(.037,.161)+.011*raw.rg).rgb;
        float crack=texture2D(grit,bedding*.491+.023*raw.gb).g;
        vec3 chip=texture2D(grit,p.xz*.29+p.y*.41+.072*seam.rg).rgb;
        float sampleLight=dot(raw,vec3(.291,.563,.146));
        float l=dot(skin,vec3(.29,.56,.15));
        float upper=smoothstep(91.,419.,stoneP.y);
        float oxide=smoothstep(.082,.273,seam.g+.234*skin.r)*upper;
        float slope=smoothstep(-.51,.297,n.x+.41*n.z);
        float amber=upper*(.183+.656*slope);
        float polish=smoothstep(.059,.321,.69*l+.43*crack+.29*seam.g);
        float flake=smoothstep(.117,.396,chip.r+.348*fold.r);
        float mineral=.011+sampleLight*(.75+.29*polish)+.39*(l-.227)+.107*(crack-.163);
        vec3 fleck=mix(vec3(.821,.878,.968),vec3(1.057,.968,.843),.282+.48*upper+.223*oxide);
        vec3 stone=mix(fleck*max(.065,mineral),raw,.116+.173*oxide);
        stone=mix(stone,vec3(.141,.127,.101)+chip*.463,.081+.239*flake);
        float vein=smoothstep(.019,.189,sampleLight+.058*(flake-.34));
        float bottom=smoothstep(.438,.98,shade);
        float damp=smoothstep(.086,.363,fold.r+.492*seam.r+.243*chip.g+.147*n.y);
        float moss=smoothstep(.181,.741,n.y+.538*damp-.647*flake-.37*vein+.733*(1.-bottom));
        stone*=mix(vec3(.734,.752,.726),vec3(1.12,1.063,.98),bottom);
        stone=mix(stone,vec3(.153,.132,.063)*(.56+chip+crack),moss*.793);
        stone*=shade*(.383+.596*vein)*(.807+.153*polish+.279*seam.g);
        #ifdef USE_INSTANCING
          stone*=1.-.366*smoothstep(23.,111.,length(vViewPosition));
        #endif
        float cap=smoothstep(.163,.682,n.y+.517*crack+.39*l-.079+.238*wear.y);
        vec3 frost=vec3(.827,.924,1.11)*(.726+.346*l+.213*crack);
        float blanket=snow*cap;
        diffuseColor.rgb=mix(diffuseColor.rgb*stone,frost,blanket);
        vec2 world=(stoneP.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
        float sky=texture2D(solar,world).r;
        float ridge=.21*crack+.42*l+seam.g*.261+.191*sampleLight;
      `).replace("#include <normal_fragment_maps>",`
        vec3 facing=normalize(n+wear*mix(1.21,.317,blanket));
        normal=normalize(mat3(viewMatrix)*facing);
        vec3 u=dFdx(-vViewPosition),v=dFdy(-vViewPosition);
        vec3 east=cross(v,normal),north=cross(normal,u);
        float area=dot(u,east);
        vec3 relief=sign(area)*(east*dFdx(ridge)+north*dFdy(ridge));
        vec3 bump=mix(.116,.019,blanket)*relief/max(.000001,abs(area));
        if(snow<1.)bump*=mix(inversesqrt(1.+2.43*dot(bump,bump)),1.,snow);
        normal=normalize(normal-bump);
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=sky*.957;
        vec3 bounce=mix(vec3(1.186,1.033,.768),vec3(.694,.842,.983),snow);
        float faceLight=clamp(dot(n,normalize(vec3(-1.,.97,-.5))),0.,1.);
        float capstone=smoothstep(338.,426.,stoneP.y);
        float skylight=(.032+.218*upper+.289*amber+.274*capstone)*(1.-.8*faceLight)+.043*sky;
        skylight*=clamp(.957+.301*facing.y+.229*wear.y,.451,1.286);
        reflectedLight.indirectDiffuse*=.683+.261*bottom+.188*facing.y;
        reflectedLight.indirectDiffuse+=bounce*diffuseColor.rgb*skylight*shade*mix(.72,1.,snow);
      `)},t}const Ai=[0,.108,.186,.264,.318,.382,.429,.506,.578,.621,.682,.783,.836,.917,.973,1,1,.873,.523,.118],$0=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,.76,1.94,3.29,4.66];function e2(s,e,t,o){const{rows:a}=s,n=Ai.length;for(const r of[-1,1])for(let c=0;c<a.length-1;c+=128){const f=[],l=[],i=[];let h=-1;for(let m=c;m<Z(a.length,c+129);m++){const g=a[m],v=s.grade(m,r),x=r<0?G(D(102,186,m)*(1-D(407,451,m)),D(428,464,m)*(1-D(686,708,m))):D(758,779,m)*(1-D(847,873,m));if(g.gallery||v+.714*x<1.76){h=-1;continue}const w=D(132,426,g.y),b=te(.054*m+r*24.4,191),y=D(2.14,5.58,v+w*.491+x*1.77),k=D(.13,.847,b+.45*y-.112),z=r<0?D(614,653,m)*(1-D(689,714,m)):0,M=r<0?D(458,484,m)*(1-D(519,549,m)):0,C=y*Z(14,v*(.438+.535*k+.263*x)+.517)*(1-.439*z-.233*M);if(C<.164){h=-1;continue}const R=g.width+1.496+1.54*(1-y)+.72*(1-k)-1.917*x,A=U(C*.25,.511,1.32),F=f.length/3;let T=!0;for(let V=0;V<n;V++){const L=Ai[V],N=(C+1.35)*L-1.35,Q=N+.22*m+1.78*te(.12*m+.084*N,768),Y=W(Q*.717),I=W(.299*m+.093*N+.436*te(m*.1,361)),_=he(I*31+Y*1223)-.5,$=he(307*I)-.5,ee=he(Y*13)-.5,O=te(m*.21+N*.33,817)-.5,X=te(m*.879+N*1.73,347)-.5,se=.29*O+.47*_+.232*X+.28*$,ie=.911*_+.913*O+.578*ee+.238*X+.473*$,ue=R+(ie+.677)*A+G(0,N)*.277+$0[V],Ee=(G(g.width+1.681-1.391*x,ue)+.086*z)*r,Je=g.x+Ee*g.dn+se*g.dx,He=g.z+Ee*g.dx-se*g.dn,tt=N+(.293*ee+.506*O+.31*X+.256*_)*A;s.room(Je,He)<1.511-1.389*x&&(T=!1),f.push(Je,g.y+tt,He);const Ge=U(.936-.309*ie+.091*X,.514,1.09);l.push((.612+.419*D(-.221,1.316,tt))*Ge,L)}if(!T){h=-1;continue}if(h!==-1)for(let V=1;V<n;V++){const L=h+V-1,N=F+V-1;r<0?i.push(L,N,L+1,N,N+1,L+1):i.push(L,L+1,N,N,L+1,N+1)}h=F}if(!i.length)continue;const p=new ze;p.setAttribute("position",new Se(f,3)),p.setAttribute("uv",new Se(l,2)),p.setIndex(i),p.computeVertexNormals(),p.computeBoundingSphere();const d=new Me(Lr(p,.882),e),u=p.boundingSphere;d.receiveShadow=!0,d.name="Pass rock cut",o.push({mesh:d,sphere:u,range:(844+u.radius)**2,shadow:(102+u.radius)**2}),t.add(d)}}function t2(s){const a=new Float32Array(39407),n=new Uint16Array(39407),r=new Float32Array(39407),c=i=>(i+4e3)/64,f=i=>(2e3-i)/64;for(const{geometry:i}of s){const h=i.attributes.position;for(let p=0;p<h.count;p++){const d=W(c(h.getX(p)))+W(f(h.getZ(p)))*157;n[d]++,a[d]+=h.getY(p)}}for(let i=0;i<39407;i++)a[i]/=G(1,n[i]);const l=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];for(let i=0;i<251;i++)for(let h=0;h<157;h++){const p=i*157+h;let d=0;for(const[u,m]of l){const g=u*m?90.51:64;let v=0;for(let x=1;x<=32;x*=2){const w=h+u*x,b=i+m*x;if(w<0||b<0||w>=157||b>=251)break;v=G(v,(a[w+b*157]-a[p])/(x*g))}d+=1/(1+v*v)}r[p]=U(1-(1-d*.125)*1.86,.27,1)}for(const{geometry:i}of s){const{position:h,attributesLand:p}=i.attributes;for(let d=0;d<h.count;d++){const u=U(c(h.getX(d))-.5,0,155.999),m=U(f(h.getZ(d))-.5,0,251-1.001),g=W(u),v=W(m),x=v*157+g;p.setZ(d,B(B(r[x],r[x+1],u-g),B(r[x+157],r[x+157+1],u-g),m-v))}}}const Et=1152,dt=768,ga=144,Ko=Et/dt;class o2{constructor(e,t){this.rocks=e.filter(({mesh:a})=>a.name==="Pass outcrop"||a.name==="Pass scree"),this.canopy=e.filter(({mesh:a})=>a.name==="Pass near"||a.name==="Pass trees"),this.lodges=t.blocks,this.centre=new Re(1/0,1/0),this.data=new Uint8Array(Et*Et*2);const o=this.map=new bt(this.data,Et,Et,Fc);o.magFilter=st,o.minFilter=wo,o.generateMipmaps=!0,this.origin=new Ce(0,0,1/dt)}update(e){if(J(e.position.x-this.centre.x)<89&&J(e.position.z-this.centre.y)<89)return;const t=ga*Math.round(e.position.x/ga),o=ga*Math.round(e.position.z/ga);this.centre.set(t,o);const a=t-dt*.5,n=o-dt*.5;this.origin.set(a,n,1/dt),this.data.fill(0);for(const{mesh:r,sphere:c}of this.rocks){const f=dt*.5+c.radius+14;if(J(c.center.x-t)>f||J(c.center.z-o)>f)continue;const l=r.instanceMatrix.array;for(let i=0;i<r.count;i++){const h=i*16,p=l[h+12]-a,d=l[h+14]-n;if(p<-12||p>dt+12||d<-12||d>dt+12)continue;const u=Math.hypot(l[h],l[h+1],l[h+2]),m=Math.hypot(l[h+8],l[h+9],l[h+10]),g=Math.hypot(l[h+4],l[h+5],l[h+6]),v=(u+m)*.5;if(v<.38)continue;const x=(p+.29*g)*Ko-.5,w=(d+.145*g)*Ko-.5,b=(v*1.62+.33*g+.27)*Ko,y=b**-2,k=U(v*.43+.35)*239,z=G(0,Math.ceil(x-b)),M=Z(Et-1,W(x+b)),C=G(0,Math.ceil(w-b)),R=Z(Et-1,W(w+b));for(let A=C;A<=R;A++){const F=(w-A)**2;for(let T=z;T<=M;T++){const V=1-((x-T)**2+F)*y;if(V<=0)continue;const L=2*(A*Et+T);this.data[L]=G(this.data[L],k*V*V)}}}}for(const{mesh:r,sphere:c}of this.canopy){const f=dt*.5+c.radius+40;if(J(c.center.x-t)>f||J(c.center.z-o)>f)continue;const l=r.instanceMatrix.array;for(let i=0;i<r.count;i++){const h=i*16,p=l[h+12]-a,d=l[h+14]-n;if(p<-36||p>dt+8||d<-24||d>dt+8)continue;const u=Math.hypot(l[h],l[h+1],l[h+2]),m=Math.hypot(l[h+4],l[h+5],l[h+6]);this.spot(p,d,u*.229+.45,218);for(let g=1;g<6;g++){const v=.196*g;this.spot(p+m*v,d+m*.5*v,u*(.286-.192*v)+.58,221-72*v)}}}for(const{batch:r}of this.lodges){const c=r.instanceMatrix.array;for(let f=0;f<r.count;f++){const l=f*16,i=c[l+12]-a,h=c[l+14]-n;if(i<-32||i>dt+30||h<-22||h>dt+30)continue;const p=Math.hypot(c[l],c[l+1],c[l+2]);this.spot(i,h,p*11.84,234),this.spot(i+c[l+5]*7.2,h+c[l+5]*3.6,p*9.61,217)}}this.map.needsUpdate=!0}spot(e,t,o,a){const n=e*Ko-.5,r=t*Ko-.5,c=o*Ko,f=G(0,Math.ceil(r-c)),l=Z(Et-1,W(r+c)),i=G(0,Math.ceil(n-c)),h=Z(Et-1,W(n+c)),p=1/(c*c);for(let d=f;d<=l;d++){const u=1-(d-r)**2*p;for(let m=i;m<=h;m++){const g=u-(m-n)**2*p;if(g<=0)continue;const v=2*(d*Et+m)+1;this.data[v]=G(this.data[v],a*Z(1,g*1.55))}}}}function Cn(s,e,t=null,o=!1){const a=new le({map:s,vertexColors:!0,roughness:1,side:ce,alphaTest:.335});return a.customProgramCacheKey=()=>o?"alpine_grass":"fir",a.onBeforeCompile=n=>{n.uniforms.snow=e,n.uniforms.weather={value:t},n.uniforms.useWeather={value:+!!t},n.vertexShader=`varying float treeShade;uniform sampler2D weather;uniform float useWeather,snow;
`+n.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vec3 location=instanceMatrix[3].xyz;
        vec2 area=(location.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
        treeShade=useWeather>.5?texture2D(weather,area).r:1.;
        if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(location.x*.7321+location.z*.2183)*4.);
      `),o&&(n.vertexShader=n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 transformed.y*=1.-snow*.82;`)),n.fragmentShader=`uniform float snow;varying float treeShade;
`+n.fragmentShader.replace("#include <map_fragment>",`
        vec4 texel=texture2D(map,vMapUv);
        float sunlight=texel.r;
        vec3 pine=vec3(.067,.158,.091)*(.129+1.22*sunlight*sunlight);
        vec3 twig=vec3(.138,.082,.054)*(.46+.51*sunlight);
        vec3 leaves=mix(pine,twig,texel.b);
        vec3 drift=vec3(.74,.84,1.)*(.345+.89*sunlight);
        vec3 winter=mix(leaves*.55,drift,smoothstep(.081,.61,texel.g*1.16));
        vec3 blade=vec3(.537,.427,.182)*(.096+1.16*sunlight);
        diffuseColor*=vec4(${o?"mix(blade,drift*.78,snow)":"mix(leaves,winter,snow)"},texel.a);
      `).replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=treeShade*.85;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.21;
      `)},a}const Xs=xe(16777215);function fs(s,e,t,o,a,n,r,c,f,l,i,h,p=0){const d=h.clone().multiplyScalar(.51),u=s.add(e-a,t,o-n,c,f,d);s.add(e+a,t,o+n,c+l,f,d),s.add(e-a,t+r+p,o-n,c,f+i,h),s.add(e+a,t+r-p,o+n,c+l,f+i,h),s.quad(u,u+1,u+2,u+3)}function vs(s=!1,e=!1){const t=new lt;for(let r=0;r<3;r++){const c=r*H/3;fs(t,0,0,0,P(c)*.246,S(c)*.246,1,.002,.003,.196,.994,Xs)}if(s){const r=be(518),c=e?75:42;for(let f=0;f<c;f++){const l=(f+r()*.6)/c,i=f*2.399,h=P(i),p=S(i),d=(e?.296:.249)*(.83+.27*r())*(1-l)**.74,u=.13+.793*l+(e?.023*S(79*l):0),m=Xs.clone().multiplyScalar((e?.784:.7)+l*.29);fs(t,h*d*.41,u-d*.45,p*d*.41,h*d*.57,p*d*.57,d,.801,.513,.198,.483,m,d*(.29-l*.25)),e&&f%3===0&&fs(t,h*d*.66,u-.43*d,p*d*.66,(h-p)*d*.32,(p+h)*d*.32,d*.69,.801,.513,.198,.483,m,.061*d)}}const o=t.build(!1),a=o.attributes.position,n=o.attributes.normal;for(let r=0;r<n.count;r++){const c=q(a.getX(r),.105+.084*a.getY(r),a.getZ(r)).normalize();n.setXYZ(r,c.x,c.y,c.z)}return o}function s2(){const s=new lt;for(let e=0;e<3;e++){const t=e*H/3;fs(s,0,0,0,.57*P(t),.57*S(t),1,.802,.006,.196,.483,Xs),fs(s,.55*P(t*2),-.034,.55*S(t*2),.426*S(t),.427*P(t),.736,.802,.006,.196,.483,Xs)}return s.build(!0)}function a2(s=0,e=2){const t=new sr(1,e);t.deleteAttribute("normal"),t.deleteAttribute("uv");const o=a1(t,1e-4),a=o.attributes.position;for(let n=0;n<a.count;n++){let r=a.getX(n),c=a.getY(n),f=a.getZ(n);const l=.975+.105*S(r*4+f*4-c*5+s)+.081*S(r*6+c*5+f*2-s*.91);c*=l,r=r*l+.22*c,f=f*l-.13*c,c>.37&&(c=.37+(c-.37)*.76+.06*r),r=U(r,-.96,.91),f=U(f,-.91,.96),a.setXYZ(n,r,c,f)}return o.computeVertexNormals(),o}function n2(){const s=new lt,e=be(671);for(let t=0;t<14;t++){const o=t*2.39996,a=P(o),n=S(o),r=.49*Math.sqrt(t/14),c=.23+.124*e(),f=.903+.247*e()-.74*r;fs(s,a*r,-.056,n*r,n*c,-a*c,f,.802,.514,.196,.481,Xs,c*.16)}return s.build(!0)}function r2(){const s=[],e=be(106);for(let t=0;t<6;t++){const o=t*2.39996,a=.91*Math.sqrt(t/6),n=(.268+e()*.276)*(1-a*.78),r=cr(t+31,1);r.scale(n,n*(.51+e()*.68),n*(.59+e()*.55)),r.rotateY(e()*K),r.translate(a*P(o),.047,a*S(o)),s.push(r)}return gn(s)}class i2{constructor(e,t,o,a,n){this.sets=[],t2(e);const r=this.survey=new X0(e,n);this.villages=K0(e,t,a,n);const c=Cn(o.fir,a,o.solar),f=J0(Cn(o.fir,a,o.solar)),l=_0(o,a);e2(r,l,t,this.sets);const i={trees:[vs(),f,1690,0,510],near:[vs(!0,!0),f,392,110,144],shrub:[n2(),c,241,72,110],outcrop:[cr(217,3),l,506,101,132],scree:[cr(451,2),l,288,79,126],debris:[r2(),l,81,37,72],tuft:[s2(),Cn(o.fir,a,o.solar,!0),137,0,84]},h=new Map,p=be(9271),d=(g,v,x,w,b,y,k,z,M=0,C=0,R=p()*K,A=0,F=0)=>{if(this.villages.overlap(v,w,Math.min(b*.32,5.2)))return;const T=i[g][4],V=g+W(v/T)+":"+W(w/T);h.has(V)||h.set(V,{kind:g,records:[]}),h.get(V).records.push([v,x,w,b,y,k,z,M,R,C,0,0,A,F])};for(const g of e){const{position:v,normal:x,attributesLand:w}=g.geometry.attributes;for(let b=0;b<v.count;b++){const y=v.getX(b),k=v.getY(b),z=v.getZ(b),M=w.getY(b),C=x.getY(b);if(M<3||J(k+191.41)<.21||C<.398)continue;let R=M<17?r.room(y,z):M-5.93;if(M<19){const O=r.nearest(y,z);O&&!O.gallery&&(n.roadside[G(O.s-12,0)]||n.roadside[Z(O.s+12,n.length)])&&(R-=2.15)}if(R<1.58)continue;const A=U(-x.getX(b)/C,-.95,.95),F=U(-x.getZ(b)/C,-.95,.95),T=.67*te(.019*y+.012*z)+.33*te(.052*z-.036*y+10),V=te(y*.0061+te(z*.0093)*4.3)+.68*te(.026*z+te(.042*y)),L=D(73,408,k),N=116+T*112+61*te(z*.016+.0133*y,747),Q=D(.329,.866,V)*D(N,N-128,k)*D(.54,.881,C),Y=M<15?4:M<69?16:M<240?64:134;if(M>=8&&(M<220||k<116)&&p()<Z(.861,.033*Y)*Q){const O=Z((R-.975)*1.996,(6.1+6.9*T+p()*9.2)*(1-.43*D(0,N,k))),X=O*(.68+.699*p()),se=Math.floor(37*y+71*z),ie=he(se),ue=X*(.826+.274*ie);if(d(M<32?"near":"trees",y,k-.083*O,z,X,O,ue,.747+p()*.629,(p()-.5)*.132,p()*.343),ie<.493&&M>19&&M<173)for(let me=0;me<(ie<.173?2:1);me++){const Ee=K*he(se+63+me),Je=O*(.193+.178*he(se+42+me)),He=P(Ee)*Je,tt=S(Ee)*Je,Ge=O*(.191+.474*he(se+31+me)),rt=.924+.393*he(se+17+me);R-Je<Ge*.72+1||d("trees",y+He,k+He*A+tt*F-.142*Ge,z+tt,Ge*rt,Ge,Ge*.89,1.02+ie,.109*(ie-.34),.1,Ee)}continue}if(M>228)continue;const I=.64*te(y*.071+z*.084,99)+.36*te(y*.343-z*.161,121),_=U(.59*D(.94,.52,C)+.62*I+.216*L,0,1.29);if(p()<(M<98?.413:.137)*_){const O=Z((R-1.52)*.436,(.14+p()**2.26*(.712+5.1*_))*(M>14?1.13:.726));if(O>.094){const X=O*(.731+p()*.398),se=O*(.54+p()*.735),ie=(p()-.5)*.386,ue=.229*S(y*.037+z*.015)+p()*.691,me=D(20,88,M),Ee=(.556+p()*.38)*(.387+.667*w.getZ(b))*(.44+.563*w.getX(b))*(1-.41*me);d(O>1.45?"outcrop":"scree",y,k-(.452+.301*me+.367*(1-C))*se,z,X,se,O,Ee,ie,p()*.127,ue)}}if(M<26&&C>.51&&I>.246&&p()<.378+.351*L){const O=Z((R-1.558)*.614,.294+p()**1.741*1.35);O>.089&&d("debris",y,k-.081*O,z,O,.727*O,O,.456+p()*.479,(p()-.5)*.29,0,p()*K,A,F)}const $=1-D(5,13,M),ee=(D(.247,.816,I+.238*T)+.587*$)*D(286,116,k);if(M<80&&C>.535&&p()<ee*(M<23?.864:.423)){const O=Z((R-1.01)*.763,.852+p()**1.37*2.146);d("shrub",y,k-.114*O,z,O*1.324,O*.912,O,1.44+p()*.939,(p()-.5)*.21,.523+.652*p(),p()*K,A*.71,F*.71)}if(M<24&&C>.53){const O=.61*T+.22*I+.17*p(),X=Z((R-.843)*.415,(.28+p()**1.633*.693)*(.351+.926*O));O>.174&&X>.126&&d("tuft",y,k-.122*X-.057,z,X*2.14,X,X*1.946,.468+p()*.682,(p()-.5)*.137,-.559+.832*L,p()*K,A,F)}}}q0(h);const u=new ro,m=new $e;for(const{kind:g,records:v}of h.values()){const[x,w,b,y]=i[g],k=new Tt(x,w,v.length);let z=0;for(const[C,R,A,F,T,V,L,N,Q,Y,I,_,$,ee]of v){u.position.set(C,R,A),u.scale.set(F,T,V),u.rotation.set(0,Q,N,"YXZ"),u.updateMatrix();const O=u.matrix.elements;O[1]+=O[0]*$+O[2]*ee,O[9]+=O[8]*$+O[10]*ee,k.setMatrixAt(z,u.matrix),k.setColorAt(z,w===f?m.setRGB(L,I,_):m.setRGB(L*(1+Y*.64),L*(1+Y*.077),L*(1-Y*.351))),z++}k.computeBoundingSphere();const M=k.boundingSphere;k.name="Pass "+g,k.receiveShadow=g!=="trees",this.sets.push({mesh:k,sphere:M,range:(b+M.radius)**2,shadow:y?(y+M.radius)**2:0}),t.add(k)}}update(e){for(const{mesh:t,sphere:o,range:a,shadow:n}of this.sets){const r=e.position.distanceToSquared(o.center);t.visible=r<a,t.castShadow=r<n}}}const lr=xe(16777215);function fr(s,e,t,o,a,n,r,c,f,l,i=0){const h=P(o)*a,p=S(o)*a,d=l.clone().multiplyScalar(.383),u=s.add(e-h,-.124,t-p,r,c,d);s.add(e+h,-.124,t+p,r+.193,c,d),s.add(e-h+.04,n+i,t-p,r,c+f,l),s.add(e+h+.04,n-i,t+p,r+.193,c+f,l),s.quad(u,u+1,u+2,u+3)}function c2(){const s=new lt,e=be(219);for(let t=0;t<4;t++){const o=t*2.39996,a=.284*Math.sqrt(t/4),n=a*P(o),r=a*S(o),c=.277+.146*e(),f=.912-a*1.12+.164*e();for(let l=0;l<3;l++)fr(s,n,r,o+l*H/3,c,f,.002,.003,.992,lr,.053*e())}return s.build(!0)}function l2(s){const e=new lt,t=be(s);for(let o=0;o<3;o++){const a=o*H/3;fr(e,.116*P(a),.106*S(a),a,.814,.638+.246*t(),.804,.006,.481,lr,.093*t()),fr(e,.45*S(a*2),.45*P(a*2),a+1.4,.476,.466+.129*t(),.804,.006,.481,lr)}if(s!==0){const o=xe([0,15129811,14919994,9601219][s]),a=xe(10644505),n=xe(6122279);for(let r=0;r<6;r++){const c=r*2.4,f=.39*Math.sqrt(t()),l=P(c)*f,i=S(c)*f,h=.543+t()*.42,p=e.add(l-.061,-.04,i-.032,0,0,n);e.add(l-.039,-.04,i-.032,0,0,n),e.add(l-.003,h,i,0,0,n),e.add(l+.006,h,i,0,0,n),e.quad(p,p+1,p+2,p+3);const d=.038+.03*t(),u=S(c)*.821,m=e.add(l,h,i,0,0,a);for(let g=0;g<10;g++){const v=K*g/10,x=d*(g%2?.51:1);e.add(l+P(v)*x,h+x*(.241+u*S(v)),i+S(v)*x,0,0,o),e.ix.push(m,m+1+g,m+1+(g+1)%10)}}}return e.build(!0)}function Ri(s,e,t,o=!1){const a=new le({map:s,vertexColors:!0,roughness:.972,side:ce,alphaTest:o?.274:.345});return a.customProgramCacheKey=()=>o?"park-pasture":"park-fir",a.onBeforeCompile=n=>{n.uniforms.snow=e,n.uniforms.groveTime=t.now,n.vertexShader=`varying vec3 habitat;uniform float snow,groveTime;
`+n.vertexShader.replace("#include <uv_vertex>",`
        #include <uv_vertex>
        vec2 a=instanceMatrix[3].xz;
        float variation=fract(a.x*.42135+a.y*.7294);
        habitat=vec3(clamp(position.y,0.,1.),variation,uv.x);
        ${o?"":"if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(a.x*.7321+a.y*.2183)*4.);"}
      `),o&&(n.vertexShader=n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      float wind=.037*sin(groveTime*2.1+a.y*.661)+.022*sin(groveTime*4.7+a.x*.614);
      transformed.x+=wind*habitat.x*habitat.x;
      transformed.y=transformed.y*(1.-snow*.93)-snow*.36;
    `));const r=`
      float t=step(.79,habitat.z);
      vec3 straw=mix(vec3(.136,.18,.052),vec3(.441,.319,.123),habitat.y);
      straw*=.213+1.076*sampled.r;
      straw*=1.06-.331*snow;
      diffuseColor*=mix(vec4(1.),vec4(straw,sampled.a),t);
    `,c=`
      float age=habitat.y,h=habitat.x;
      float light=sampled.r;
      float bark=sampled.b;
      vec3 pine=mix(vec3(.031,.088,.058),vec3(.104,.162,.067),age);
      pine*=.11+1.47*light*light;
      vec3 trunk=vec3(.123,.073,.052)*(.462+.73*light);
      vec3 base=mix(pine,trunk,bark);
      // Powder sheds from lower sheltered branches. A neighbouring
      // younger crown retains more snow on its upward-facing tips.
      float frost=sampled.g*(.651+.531*age)*(.683+.437*h);
      float catchment=smoothstep(.116,.624,frost)*(1.-bark*.61);
      vec3 laden=vec3(.794,.873,.962)*(.264+.973*light)*(.717+.32*h);
      vec3 colour=mix(base,laden,snow*catchment);
      colour*=.529+.527*smoothstep(.0,.536,h);
      diffuseColor*=vec4(colour,sampled.a);
    `;n.fragmentShader=`varying vec3 habitat;uniform float snow;
`+n.fragmentShader.replace("#include <map_fragment>",`
        vec4 sampled=texture2D(map,vMapUv);
        ${o?r:c}
      `).replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=.914;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(.092+.072*habitat.x);
      `)},a}function f2(s,e){const{profile:t,fieldInfo:o}=e.geometry.attributes,a=t.count/s.length,n=t.array,r=o.array,c=s[0].s,f=a-1>>1;return(l,i,h,p)=>{if(Math.abs(i)>31)return;const d=(l.s-c)*2,u=Math.ceil(2*h),m=1/(h*h);let g=f,v=f;for(i<=0&&(g=0),i>=0&&(v=a-1);g<v&&n[4*g]<i-h;)g++;for(;v>g&&n[4*v]>i+h;)v--;for(let x=G(0,d-u);x<=Z(s.length-1,d+u);x++){const w=D(0,4,Z(x,s.length-1-x)),b=(x-d)*.5,y=b*b*m;if(!(y>=1))for(let k=g;k<=v;k++){const z=4*(x*a+k),M=n[k*4]-i,C=G(0,1-y-M*M*m);r[z+1]=G(.111,r[z+1]*(1-p*C*C*w))}}}}const ut=5397345,Nt=15856879,ho=14107684,il=2386566,Os=6832937,Ga=13011275,vt=1384234;function h2(){const s=new ke;s.box([0,-1.1,0],[8.9,5.06,6.11],8684416),s.box([0,2.79,0],[8.51,3.82,5.97],9656626),s.box([0,.9,0],[9.44,.26,7.03],Os);for(let e of[-1,1]){s.box([0,5.48,e*1.92],[10,.35,4.47],3949641,[e*.438,0,0]);for(let t=0;t<9;t++)s.box([0,4.57+t*.18,0],[8.51,.199,6*(1-t/9)],t%2?Os:8475185);for(let t=-2;t<=2;t++)s.box([1.65*t,2.79,e*3.016],[1.14,1.64,.081],797495),s.box([1.65*t,2.79,e*3.086],[.071,1.64,.076],Ga),s.box([1.65*t,2.57,e*3.086],[1.2,.062,.076],Ga),s.box([1.65*t,1.886,e*3.06],[1.36,.116,.18],Nt);for(const t of[-1.4,0,1.4])s.box([e*4.28,2.65,t],[.103,1.51,1.01],1781817),s.box([e*4.34,2.65,t],[.11,.083,1.02],Ga);s.box([e*4.16,2.7,e*2.98],[.264,4.1,.21],Os)}return s.box([2.96,5.84,-1.61],[.79,3.54,.79],11050385),s.box([2.96,7.61,-1.61],[1.182,.127,1.11],vt),s.build()}function d2(){const s=new ke;s.box([0,-2.236,0],[2.06,.69,1.96],ho),s.box([0,-1.569,0],[2.05,.968,1.97],1522507),s.box([0,-1.05,0],[2.109,.156,2.013],vt),s.box([0,-2.596,0],[1.728,.147,1.72],vt);for(const e of[-1,1]){for(const t of[-.97,0,.97])s.box([t,-1.574,e*.99],[.086,1.01,.097],ut);for(const t of[-.93,0,.93])s.box([e*1.018,-1.574,t],[.093,1.07,.086],ut);s.box([e*1.037,-2.313,0],[.055,.105,1.82],Nt)}s.box([0,-.63,0],[.114,.871,.138],ut),s.box([0,-.121,0],[.916,.126,.164],ut);for(const e of[-.373,.373])s.cyl([e,-.054,0],.093,.093,.244,vt,7,[H*.5,0,0]);return s.build()}function p2(){const s=new ke;for(let e of[-1,1]){const t=2.91*e;s.box([t,1.78,0],[.22,5.93,.27],vt),s.box([t,1.02,0],[.36,2.06,.42],ho),s.box([t,2.32,0],[.257,.199,.29],Nt),s.box([t,2.67,0],[.257,.136,.29],Nt),s.line([t,3.476,0],[t*.637,4.68,0],.076,.076,ut)}s.box([0,4.68,0],[6.016,.34,.21],vt),s.box([0,4.53,0],[5.91,.09,.237],ho);for(let e=-2;e<=2;e++)s.box([e*.207,4.687,.119],[.103,.219,.018],Nt,[0,0,-.373]);return s.build()}function Fi(s){const e=new ke,t=s?ho:il;e.cyl([0,.89,0],.024,.036,2.76,10658987,7),e.cyl([0,.11,0],.072,.099,.76,t,9),e.cyl([0,2.274,0],.043,.044,.081,vt,8);const o=s?-1:1;e.cyl([o*.67,.91,0],.021,.029,2.69,t,7);const a=new Oo(.66,.723,9,7);e.put(a,t,[o*.339,1.82,0]);for(const n of[0,o*.67])e.cyl([n,1.451,0],.044,.043,.051,vt,7),e.cyl([n,2.175,0],.042,.041,.045,vt,7);return e.build()}function Dn(s,e,t,o="paint"){const a=o==="metal",n=o==="cloth",r=new le({vertexColors:!a,roughness:.81,side:ce});return r.customProgramCacheKey=()=>"park-"+o,r.onBeforeCompile=c=>{c.uniforms.snow=e,c.uniforms.wear={value:s.sastrugi},c.uniforms.wood={value:s.bark},c.uniforms.breeze=t.now,c.vertexShader=`uniform float breeze;varying vec4 plank;
`+c.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        float faceUp=normalize(mat3(instanceMatrix)*normal).y;
        plank=vec4(${a?"(instanceMatrix*vec4(position,1.)).xyz":"position"},faceUp);
        ${n?`
          float edge=sin(3.141593*clamp((abs(position.x)-.009)/.66,0.,1.));
          float flutter=sin(position.x*9.+position.y*5.3+3.6*breeze+instanceMatrix[3].x);
          transformed.z+=edge*(.036*flutter-.068);
          transformed.y-=.027*edge;
        `:""}
      `),c.fragmentShader=`uniform float snow;uniform sampler2D wear,wood;varying vec4 plank;
`+c.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 wall=vec2(plank.x+.83*plank.z,plank.y-.067*plank.x);
        vec3 scars=texture2D(wear,wall*.681).rgb-.5;
        float frost=smoothstep(.517,.829,plank.w+.133*scars.g);
        vec3 base=diffuseColor.rgb;
        float glaze=.0;
        ${n?`
          float x=abs(plank.x),y=plank.y;
          float fabric=step(.041,x)*step(x,.628)*step(1.445,y);
          float slash=abs(x-.313-.277*(y-1.798));
          float design=(1.-smoothstep(.029,.055,abs(slash-.082)))*(1.-smoothstep(.162,.191,abs(y-1.82)));
          float stitch=1.-smoothstep(.021,.04,abs(abs(y-1.819)-.314));
          float fold=sin(x*21.+9.4*y)*.065+cos(x*13.+5.6*y)*.053;
          base=mix(base,vec3(.781,.808,.847),fabric*max(design,.415*stitch));
          base*=1.+fold*fabric+.091*scars.b;
        `:`
          float grain=texture2D(wood,wall*.46).r;
          float timber=smoothstep(.037,.148,base.r)*smoothstep(.03,.158,base.g-base.b);
          glaze=step(.023,base.b-base.r)*step(base.r,.052);
          vec3 glass=mix(vec3(.014,.033,.048),vec3(.181,.274,.359),
            .283+.207*sin(wall.y*2.831+scars.g*.073)+.183*scars.b);
          base*=.94+.158*scars.z+.062*scars.g;
          base*=mix(1.,.644+grain*1.416,timber);
          base=mix(base,glass,glaze);
        `}
        diffuseColor.rgb=mix(base,vec3(.861,.912,1.)*(.96+.15*scars.b),frost*snow);
      `).replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        roughnessFactor=mix(${a?".47":".815"},.219,glaze);
      `)},r}function Pi(s,e){const t=new Wo(2,2,2,e,e,e),o=t.attributes.position,a=be(s),n=[];for(const r of[-1,1])n.push([q(r,a()*.61,-.56).normalize(),.88+a()*.19]),n.push([q(r,a()*.76,.77).normalize(),.915+a()*.15]),n.push([q(-.62,.81,r*.57).normalize(),1.022+a()*.19]);for(let r=0;r<o.count;r++){const c=q().fromBufferAttribute(o,r);for(const[h,p]of n)c.addScaledVector(h,-G(0,c.dot(h)-p));const{x:f,y:l,z:i}=c;c.x+=.212*l+.103*S(5.3*i+8.71*f+s)+.041*P(8*l-2*i),c.y+=-.271*f+.139*i+.077*P(5*f-4*i)+.061*S(8*i+3*l),c.z+=-.231*l+.082*S(9.41*l-5.17*i+s),o.setXYZ(r,c.x,c.y,c.z)}return Lr(t,.628)}function u2(s,e){const t=new le({map:s.crag,roughness:.917});return t.onBeforeCompile=o=>{o.uniforms.snow=e,o.uniforms.gravel={value:s.gravel},o.vertexShader=`varying vec3 rockN,rockP;varying float altitude;
`+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      rockP=(instanceMatrix*vec4(position,1.)).xyz;
      mat3 basis=mat3(instanceMatrix);
      vec3 correction=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
      rockN=normalize(basis*(normal/correction));
      altitude=position.y;
    `),o.fragmentShader=`uniform float snow;uniform sampler2D gravel;varying vec3 rockN,rockP;varying float altitude;
`+o.fragmentShader.replace("#include <map_fragment>",`
        vec3 weights=pow(abs(rockN),vec3(4.));
        weights/=dot(weights,vec3(1.));
        vec3 v=rockP;
        v.y+=v.z*.34-v.x*.17;
        vec3 q=v*vec3(.126,.209,.126);
        vec3 t=texture2D(map,q.zy).rgb*weights.x+texture2D(map,q.xz).rgb*weights.y+texture2D(map,q.xy).rgb*weights.z;
        float l=dot(t,vec3(.271,.537,.192));
        vec2 slab=vec2(v.x+v.z*.64,v.y+v.z*.15);
        vec3 cracks=texture2D(gravel,.291*slab).rgb;
        vec3 flecks=texture2D(map,vec2(slab.x-.72*v.z,v.y)*.079).rgb;
        float vein=smoothstep(.29,.68,cracks.g+.347*flecks.r);
        float dent=.36*cracks.r+l*.78+flecks.g*.38;
        vec3 granite=mix(t,vec3(.968*l,.94*l,.913*l),.68);
        granite*=vec3(.713,.771,.832)*(.45+vein*.32+l*.81+flecks.g*.41);
        float cap=smoothstep(.232,.48,rockN.y+.51*cracks.g+.31*l-.121);
        float cover=snow*cap;
        vec3 drift=vec3(.782,.938,1.09)*(.83+l*.34);
        float shade=.49+.67*smoothstep(-.81,.258,altitude);
        diffuseColor.rgb=mix(granite*diffuseColor.rgb,drift,cover)*shade;
      `).replace("#include <normal_fragment_maps>",`
        vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
        vec3 left=cross(b,normal),right=cross(normal,a);
        float det=dot(a,left);
        vec3 relief=sign(det)*(left*dFdx(dent)+right*dFdy(dent));
        normal=normalize(normal-mix(.112,.012,cover)*relief/max(.000001,abs(det)));
      `)},t}function m2(){const s=document.createElement("canvas");s.width=512,s.height=128;const e=s.getContext("2d");e.fillStyle="#e65e28";for(let o=0;o<512;o+=12)e.fillRect(o,0,3,128);for(let o=0;o<128;o+=14)e.fillRect(0,o,512,4);e.fillStyle="#ee7429",e.fillRect(0,0,512,9),e.fillRect(0,119,512,9);const t=new Zt(s);return t.colorSpace=nt,t.anisotropy=6,new le({map:t,alphaTest:.29,roughness:1,side:ce})}function g2(s,e,t){const o=new Map,a=new ro;return{spread:(l,i,h,p,d,u=16777215,m=0,g=0,v=0)=>{a.position.copy(i),a.rotation.set(g,m,v,"YXZ"),a.scale.set(h,p,d),a.updateMatrix(),o.has(l)||o.set(l,[]),o.get(l).push([a.matrix.clone(),typeof u=="number"?xe(u):u])},between:(l,i,h,p,d,u=p)=>{const m=h.clone().sub(i),g=new gs().setFromUnitVectors(q(0,1,0),m.clone().normalize()),v=new zs().compose(i.clone().lerp(h,.5),g,q(p,m.length(),u));o.has(l)||o.set(l,[]),o.get(l).push([v,xe(d)])},finish:()=>{for(const[l,i]of o){const{geometry:h,material:p,limit:d,cast:u,receive:m}=e[l],g=new Tt(h,p,i.length);for(let v=0;v<i.length;v++)g.setMatrixAt(v,i[v][0]),g.setColorAt(v,i[v][1]);g.userData.caster=u,g.userData.limit=d,(l==="fir"||l==="spruce")&&(g.userData.solar="fir"),(l==="lodge"||l==="outcrop"||l==="rocks")&&(g.userData.solar="rock"),g.userData.buried=l==="gravel"||l.startsWith("grass"),g.castShadow=u,g.receiveShadow=m,u&&l==="spruce"&&(g.customDepthMaterial=p.userData.crownDepth),g.computeBoundingSphere(),s.add(g)}},at:(l,i,h=0,p=!1)=>{const[d,u,m]=tn(l,i,p);return q(d-t.x,u-t.y+h,m-t.z)}}}class v2{constructor(e,t,o){const a=Dn(e,t,o,"metal"),n=Dn(e,t,o),r=Dn(e,t,o,"cloth"),c=u2(e,t),f=Ri(e.fir,t,o),l=Ri(e.fir,t,o,!0);for(const h of[a,n,r,c,f,l]){const p=h.onBeforeCompile;h.onBeforeCompile=d=>{p(d),al(d,e.parkSun)}}f.userData.crownDepth=$c(e.fir,o),c.customProgramCacheKey=()=>"park-rock",this.net=m2(),this.cable=F0(),this.shapes={},this.cars=new Set;const i=(h,p,d=n,u=7,m=!0,g=!0)=>{p.userData.shared=!0,this.shapes[h]={geometry:p,material:d,limit:u,cast:m,receive:g}};i("fir",vs(!1),f,9,!1,!1),i("spruce",vs(!0),f,5),i("outcrop",Pi(17,4),c,6),i("rocks",Pi(4,3),c,4),i("gravel",a2(1,0),c,2,!1,!0),i("bush",c2(),f,2,!1);for(let h=0;h<4;h++)i("grass"+h,l2(h),l,1,!1);i("cube",new Wo,a,8),i("pole",new go(.51,.5,1,8),a,7),i("wire",new go(.5,.5,1,5),a,9,!1,!1),i("gate",p2(),n,8),i("flagL",Fi(!0),r,5),i("flagR",Fi(!1),r,5),i("lodge",h2(),n,8),this.car=d2(),this.car.userData.shared=!0,this.carMat=n}dress(e,t,o,a,n){const{at:r,spread:c,between:f,finish:l}=g2(e,this.shapes,t[0]),i=be(a*1463+596341|0),h=be(a*15361+7418659|0),p=f2(t,n),d=w=>new $e(w,w,w),u=new lt,m=(w,b,y,k,z=ut,M=!1)=>f("pole",r(w,b,-.397,M),r(w,b,y,M),k,z),g=(w,b,y,k,z,M=Nt,C=!1)=>f("wire",r(w,y,k,C),r(b,y,k,C),z,M),v=(w,b,y,k)=>{const z=y*(w.width+.82),M=y*(b.width+.82),C=r(w,z,.095),R=r(b,M,.095),A=u.add(C.x,C.y,C.z,.001,.011,xe(Nt));u.add(R.x,R.y,R.z,.999,.011,xe(Nt)),u.add(C.x,C.y+k,C.z,.001,.991,xe(Nt)),u.add(R.x,R.y+k,R.z,.999,.991,xe(Nt)),u.quad(A,A+1,A+2,A+3),m(w,z,k+.245,.066,ho)},x=(w,b)=>t[w+b*2]??nl(o,a+w*.5+b);for(let w=0;w<t.length-1;w+=2){const b=t[w],y=b.terrain,k=b.s,z=y.park,M=y.kind==="bridge"&&y.t>=23&&y.t<=154;if(k%1800===9&&c("gate",r(b,0),1,1,1,16777215,b.yaw,b.pitch*.16),M){if((y.t===24||y.t===151)&&c("gate",r(b,0,0,!0),.798,.94,.81,16777215,b.yaw),k%3===0){for(const C of[-1,1]){const R=C*1.87,A=x(w,3);m(b,R,1.17,.126,Os,!0),g(b,A,R,.31,.063,vt,!0),g(b,A,R,.68,.067,vt,!0),g(b,A,R,1.03,.095,Ga,!0);const F=L=>1.5+8.31*((L.terrain.t-88)/63)**2,T=r(b,R,F(b),!0),V=r(A,R,F(A),!0);f("wire",T,V,.078,ut),f("wire",r(b,R,1.13,!0),T,.041,ut),(y.t<29||y.t>148)&&m(b,R,F(b)+.253,.238,vt,!0)}f("cube",r(b,-2.2,-.22,!0),r(b,2.2,-.22,!0),.23,Os,.346)}continue}if(y.kind==="slalom"&&k%21===0&&J(y.jump)>14){const C=k%42===0;c(C?"flagL":"flagR",r(b,(C?-1:1)*(b.width+.026)),1.06,1.064,1.04,16777215,b.yaw)}if(y.jump===-10)for(const C of[-1,1]){c(C<0?"flagL":"flagR",r(b,C*2.083,.04,!0),.74,.786,.74,16777215,b.yaw);const R=x(w,10),A=C*1.927;f("cube",r(b,A,.026,!0),r(R,A,.026,!0),.147,ho,.087),m(R,A,1.17,.064,ho,!0)}if(z>.94&&y.jump===-17){const R=(he(k*1291)>.54?1:-1)*4.24;let A=b;for(let F=0;F<=8;F+=2){const T=x(w,F+2);g(A,T,R,.76,.143,il),m(A,R,.78,.107,ut),A=T}}if(k%4===0&&J(y.jump)>14&&y.kind!=="slalom"){if((z>.81||y.forest>.73)&&y.t>42&&y.t<121){const C=he(y.id*11+1619)>.47?1:-1;v(b,x(w,4),C,.87)}else if(k%44===0){const C=b.curvature>0?-1:1,R=C*(b.width+.52);m(b,R,1.11,.064,ho),c("cube",r(b,R,.937),.084,.171,.085,Nt,b.yaw)}}(y.kind==="glade"&&y.t===69||y.kind==="park"&&y.t===75||y.kind==="ridge"&&y.t===163)&&this.lift(e,b,r,c,f);for(const C of[-1,1]){const R=C<0?y.exposureL:y.exposureR,A=J(R),F=.47+.52*te(k*.061+C*10.3),T=(.16+y.forest*.94)*F*(1-.91*z),V=Math.max(0,T*(1-y.rock*.73));if(i()<V*.66&&J(y.jump)>14){const N=(b.width+2.18+i()*8.6)*C,Q=(5.25+i()*9.25)*(.55+.67*y.forest),Y=Q*(.79+i()*.39);p(b,N,.58+.249*Q,.657),c("spruce",r(b,N,-Q*.105),Y,Q,Y,d(.78+i()*.419),i()*K,0,(i()-.5)*.106)}for(let N=0;N<4;N++){if(i()>V*.86+.046)continue;const Q=C*(14+i()**1.49*83),Y=(6.71+i()*12.34)*(.736+.573*y.forest),I=Y*(.764+.325*i());p(b,Q,.58+.221*Y,.512),c("fir",r(b,Q,-Y*.156),I,Y,I,d(.56+.64*i()),i()*K,0,(i()-.5)*.087)}if(i()<(.12+.59*A+.194*y.rock)*(1-z*.82)){const N=1.19+i()**1.3*21,Q=C*(b.width+N),Y=Z(N*.56,.244+i()**2.5*(.86+3.8*A));p(b,Q,.324+1.895*Y,.563),c("rocks",r(b,Q,-.517*Y),Y*1.171,Y*(.61+i()*.634),Y,d(.36+.51*i()),i()*K,0,(i()-.5)*.51)}if(R<-.4&&i()<.51||y.rock>.73&&i()<.205){const N=3.18+i()*24.14,Q=C*(b.width+N),Y=Z(N*.532,1.63+i()**1.58*6.52),I=.14*S(k*.114)+.24*S(k*.027),_=C*(.066+i()*.17);p(b,Q,.285+1.66*Y,.619),c("outcrop",r(b,Q,-Y*.343),Y*.86,Y*(1.08+i()*.752),Y*1.141,d(.43+.481*i()),I+i()*.65,_,C*.205)}(y.kind==="glade"&&y.t===86&&C===-1||y.kind==="park"&&y.t===108&&C===1)&&(p(b,16.48*C,7.16,.723),c("lodge",r(b,16.48*C,-.16),1,1,1,16777215,b.yaw+C*.523));const L=(.147+y.forest*.561+G(0,-R)*.392)*F*(1-.94*z);if(h()<L&&J(y.jump)>10){const N=1.02+h()**1.7*6.9,Q=.647+h()*1.69,Y=1+W(h()*3);for(let I=0;I<Y;I++){const _=C*(b.width+N+I*.557),$=Q*(.683+h()*.431),ee=r(b,_,-.159*Q);p(b,_,.311+.797*Q,.498),c("bush",ee,$,Q*(.611+h()*.674),$,d(.62+h()*.48),h()*K)}}for(let N=0;N<5;N++){const Q=C*(b.width+.18+i()**2.51*6.02),Y=y.jump>=-12&&y.jump<=1,I=(.216+i()*.424)*(.821+.485*F),_=N===4&&he(W(k*.14)+25*C)>.47?1+W(3*i()):0,$=Y?C*G(J(Q),2.067+I):Q,ee=r(b,$,-.057);ee.z-=(i()-.5)*.16;const O=d(.86+i()*.48),X=b.yaw+(i()-.5)*.324,se=(tn(b,$+.31)[1]-tn(b,$-.31)[1])/.62;if(J(se)>1.03)continue;const ie=Math.atan(se);p(b,$,.21+.74*I,.16),c("grass"+_,ee,I*1.531,I,I*1.326,O,X,b.pitch*.71,ie*.82)}for(let N=0;N<3;N++){const Q=C*(b.width-.31+i()**1.31*1.15),Y=.026+i()**2*.137;c("gravel",r(b,Q,-.026),Y*.82,Y*.63,Y*1.12,d(.43+i()*.482),i()*K)}}}if(u.pos.length){const w=new Me(u.build(!1),this.net);w.userData.limit=5,w.receiveShadow=!0,e.add(w)}l()}lift(e,t,o,a,n){const r=o(t,0,0,!0),c=-t.yaw,f=q(P(c),0,S(c)),l=q(S(c),0,-P(c)),i=he(t.s+95)>.5?1:-1,h=164,p=(g,v)=>r.clone().addScaledVector(f,g).addScaledVector(l,v*1.72).add(q(0,14.8+.156*g*i+Math.pow(g/h,2)*23.4,0)),d=[];for(const g of[-1,1]){for(let k=-h;k<h;k+=8){const z=p(k,g),M=p(k+8,g);d.push(z,M)}const v=12.27*g,x=p(v,0),w=o(t,v),b=q(x.x,w.y,x.z);n("pole",b.clone().add(q(0,-6.17,0)),x,.491,ut),a("cube",b.clone().add(q(0,-1.017,0)),1.248,4.65,1.239,6579559,t.yaw),a("pole",x.clone().add(q(0,-.346,0)),.732,.421,.732,3752264,t.yaw),n("cube",p(v,-1.48),p(v,1.48),.241,ut,.309);const y=x.clone().add(q(0,-2.14,0));for(const k of[-1,1])n("pole",y,p(v,1.26*k),.113,ut);for(const k of[-1,1]){const z=p(v,k);for(const M of[-1,1]){const C=z.clone().addScaledVector(f,M*.428);C.y-=.139,n("pole",C.clone().addScaledVector(l,-.124),C.clone().addScaledVector(l,.124),.326,vt)}n("cube",z.clone().addScaledVector(f,-.874),z.clone().addScaledVector(f,.874),.127,ut,.216)}a("cube",b.clone().add(q(0,1.212,0)),.898,2.594,.856,12273189,t.yaw)}const u=P0(d,this.cable);u.userData.limit=8,e.add(u);const m=new Tt(this.car,this.carMat,12);m.frustumCulled=!1,m.userData.limit=8,m.userData.caster=!0,e.add(m),e.userData.lift={cars:m,path:p,yaw:c,span:h}}update(e){const t=new ro;for(const o of this.cars){const{cars:a,path:n,yaw:r,span:c}=o;if(a.visible){for(let f=0;f<12;f++){const l=f%2===0?-1:1,i=l*(re(W(f/2)*c/3+e*4,2*c)-c);t.position.copy(n(i,l)),t.rotation.set(.048*S(e*1.24+f),-r,.041*P(e*.84+f),"YXZ"),t.updateMatrix(),a.setMatrixAt(f,t.matrix)}a.instanceMatrix.needsUpdate=!0}}}}const cl=(...s)=>new Ce(...s),So=90,va=(s,e,t)=>cl(s.x+e*s.dn,s.y+s.bank*e+t,s.z+s.dx*e),Xo=(s,e)=>({...s,x:s.x-e.x,z:s.z-e.z,y:s.y-e.y});class x2{constructor(e,t,o,a){this.root=e,this.light=t,this.art=o,this.route=a,this.parts=new Map,this.season={value:+a.snow},this.ready=!1,Si()?this.install(Si()):this.loading=ir().then(n=>this.install(n))}install(e){const t={...this.art,...e};t.parkSun=this.sunMap=new U0(t,this.light),t.sprayCentres=Yr(),this.tracks=new I0,this.mats={field:zi(t,this.season,this.tracks),deck:zi(t,this.season,this.tracks,!0)},this.horizon=L0(t,this.season,this.light),this.root.add(this.horizon),this.props=new v2(t,this.season,this.light),this.particles=new sl(this.root,this.season,this.light,{crust:t.plume,park:t.parkSun,centres:t.sprayCentres}),this.ready=!0}stage(e,t){if(!this.ready)return;const o=W(t/So);this.queue.plan("park",o-2,o+14,a=>this.parts.has(a)?null:this.make(a,e))}make(e,t){const o=e*So,a=Array.from({length:So*2+1},(c,f)=>nl(t,o+.5*f)),n=new ot,r=G0(a,o,this.mats);return n.add(...r),this.props.dress(n,a,t,o,r[0]),{group:n,first:a[0],land:r}}build(e,t){const o=this.queue?.take("park",e)??this.make(e,t);return this.root.add(o.group),o.group.userData.lift&&this.props.cars.add(o.group.userData.lift),this.parts.set(e,o),o}drop(e,t){this.root.remove(t.group),t.group.userData.lift&&this.props.cars.delete(t.group.userData.lift),t.group.traverse(o=>{o.isInstancedMesh&&o.dispose(),o.geometry&&!o.geometry.userData.shared&&o.geometry.dispose()}),this.parts.delete(e)}update(e,t,o,a,n,r=!0,c=!0){if(!this.ready)return;const{route:f,r:l,s:i}=e,h=W(i/So);this.route=f,this.season.value=n||!a?+f.snow:Be(this.season.value,+f.snow,2.6,a);const p=this.origin=f.sample(h*So),d=h-2,u=h+14;for(const[b,y]of this.parts)(b<d||b>u)&&this.drop(b,y);for(let b=d;b<=u;b++){const y=this.parts.get(b)??this.build(b,f),{group:k,first:z}=y;k.position.set(z.x-p.x,z.y-p.y,z.z-p.z);for(const M of k.children){const C=M.userData.limit;C&&(M.visible=J(b-h)<=C&&!(M.userData.buried&&this.season.value>.94)),M.userData.caster&&(M.castShadow=J(b-h)<2)}}const m=f.sample(i-103),g=f.sample(i+103),v=f.sample(i-51),x=f.sample(i+51),w=b=>.21*(m[b]+g[b])+.29*(v[b]+x[b])-p[b];this.horizon.position.set(w("x")-141*S(i*86e-5),w("y")+37*S(i*.0026),w("z")+113*P(i*79e-5)),this.horizon.rotation.y=-.12+.18*S(i*63e-5),this.tracks.update(e),this.particles.update(e,p,t,o,a,n,r,c),this.props.update(o,i)}cyclist(e,t,o,a,n,r=!1){const c=Xo(o,a),f=t.flying||0,l=Math.atan2(t.flyV||0,G(3,t.speed)),i=D(.01,.52,f),h=t.airTime||0,p=i*S(Z(1,h*.55)*Math.PI),d=S((t.landing||0)*Math.PI);if(f){const b=B(t.launchPitch??c.pitch,U(l*.79+.048,-.416,.327),D(0,.27,h)),y=t.flyV>0?1:D(0,3.62,f);c.pitch=B(c.pitch,b,y)}c.pitch-=d*.063;const u=p*(r?.096:.218+.218*(t.effort||0))*S(.013*o.s);c.yaw+=u,c.bank=c.bank*(1-i*.85)+u*.518;const m=U((t.lean||0)*.738,-.413,.413);c.y-=.063*d;const g=t.crank+(t.poseOffset||0),v=f?B(t.popCrank??g,t.standCrank??g,D(0,.21,h)):g,x=2.19*D(4,21,t.speed)+.46*d+.26*p,w=e.pose(c,{...t,lean:m,crank:v,boost:x,flyV:0},n,0,r);return w.position.z=c.z+t.lane*o.dx,w}camera(e,t,o,a,n){const{cam:r,reduced:c}=e,{speed:f,route:l,s:i,lane:h,r:p}=t,d=e.pov===1&&!o,u=e.pov===2||o,m=t.flying||0,g=D(1,22,f),v=D(.02,1.68,m),x=c?.18:1,w=(.016*S(i*.88)+.009*S(i*3.41)+.006*S(i*4.62))*x*g*(1-v),b=x*S((t.landing||0)*Math.PI),y=U(.75*t.lean+p.bank,-.71,.71),k=Xo(p,a);if(d){const z=e.hero.root;r.position.set(.011*S(t.crank)*x,1.414+.52*w-.053*b,-.076).applyQuaternion(z.quaternion).add(z.position);const M=l.sample(i+1.13+f*.104),C=B(z.rotation.y,M.yaw,.48)-.013*t.steer;r.rotation.set(z.rotation.x-.151-.018*b,C,y*x*.407,"YXZ"),r.fov=75+x*(g*11+v*3.7)}else{const z=(o?3.93:u?3.72:4.05)+v*.94,M=Xo(l.sample(i-z),a),C=o?r.aspect<1?-.71:-1.36:u?1.18*S(n*.278):U(5*p.curvature,-.38,.38),A=(u?1.37+S(n*.52)*.078:1.85+.143*g+.098*v)+m+w-.096*b,F=S(.023*i+1.2);if(r.position.copy(va(M,h+C+F*.62*x*v,A)),m){const V=D(.014,1.06,t.airTime||0),L=-S(t.launchPitch||0)*z,N=B(L,2.12-.72*U(t.flyV/8,-1,1),V),Q=t.flyV>0?1:D(0,4.02,m),Y=k.y+N+A+p.bank*h;r.position.y=B(r.position.y,Y,Q)}const T=va(k,h,(u?1.29:1.789)+m);if(u){const V=Xo(l.sample(i+4.1),a),L=va(V,h*.56,.83+m*.92);T.lerp(L,o?.313:.236),o&&(r.position.y=G(M.y+.57,k.y+A+U(M.y-k.y,-.18,.487)),T.y=k.y+1.311+m,T.addScaledVector(cl(p.dn,0,p.dx),-.76))}else{const V=Xo(l.sample(i+4),a);T.lerp(va(V,.74*h,1.88+m*.84),.184)}r.lookAt(T),r.rotateZ((u?.135:.29)*y*x),r.fov=u?r.aspect<1?56:o?46:43:58+x*(g*10.7+v*2.8)}e.compose(o)}render(e,t,o,a){const{route:n,s:r,guide:c,speed:f,r:l}=t,{clock:i,cam:h,hero:p,friend:d,light:u,scene:m}=e,g=n.sample(W(r/So)*So);this.cyclist(p,t,l,g,i,e.pov===1&&!a),d.root.visible=e.companion!==!1&&c.s>r+2.4&&c.s<r+99,this.cyclist(d,c,n.sample(c.s),g,i),this.camera(e,t,a,g,i),this.update(t,h,i,o,a,d.root.visible,!e.reduced);const v={...Xo(l,g),snow:this.season.value};en(u,e.sun,e.sky,m,h,v,i,0,this.season.value),u.drift.value.x+=g.x,u.drift.value.y+=g.z,this.sunMap?.bake(e,n,g,this.parts),e.optics.render(f,0,!e.reduced,g)}}const _o=0,Ns=1,gt=2,hs=3,hr=4;function on(s,e,t){if(e.gallery)return _o;const o=W(e.s/24)*24+12,a=r=>s.grade(o+r,t),n=-(a(0)*.46+(a(-8)+a(8))*.2+(a(-19)+a(19))*.07);if(e.s<974){if(t===1){if(e.s>=239&&e.s<406||e.s>=457&&e.s<539||e.s>=587&&e.s<641||e.s>=940)return gt;if(e.s>=406&&e.s<451)return hs;if(e.s>=171&&e.s<239||e.s>=544&&e.s<587||e.s>=641&&e.s<661)return Ns}if(t===-1){if(e.s>=704&&e.s<823)return gt;if(e.s>=823&&e.s<878)return Ns;if(e.s>=884&&e.s<941)return hs}return _o}return n<-3.91&&te(o*.00811+t*12)>.47?hr:n<.71?_o:o<3220?n>5.23?he(W(o/288)+3)>.52?gt:hs:n>2.43?Ns:_o:o<5270?n>4.91?gt:n>1.71?Ns:_o:n>.93?gt:_o}function w2(s,e){const t=new le({map:s.cement,roughness:.91}),o=new zc(1,1,1,1,.064);return t.userData.shape=o,t.onBeforeCompile=a=>{a.uniforms.snow=e;const n=`varying vec3 rockPoint;uniform float snow;
`;a.vertexShader=n+a.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 p=instanceMatrix[3].xyz;
      vec2 seed=fract(p.xz*.313);
      rockPoint=position;
      rockPoint.xz+=seed;
      transformed.xz*=.951-.143*position.y;
      transformed.xz+=.021*cos(p.zx+13.3*position.xy+15.6*position.zy);
      transformed.y+=position.x*(seed.y-.5)*.093+.057*snow*smoothstep(.38,.498,position.y);
    `),a.fragmentShader=n+a.fragmentShader.replace("#include <map_fragment>",`
      vec3 fleck=texture2D(map,rockPoint.xy*.731+rockPoint.zy*.517).rgb;
      vec3 salt=texture2D(map,rockPoint.xz*.396+rockPoint.yy*.263).rgb;
      float damp=smoothstep(-.183,.224,rockPoint.y+.36*(salt.g-.19));
      float spall=smoothstep(.04,.25,fleck.r+.34*(salt.g-.18));
      vec3 cement=vec3(.063,.058,.052)+fleck*.638+salt*.363;
      vec3 chalk=vec3(.271,.267,.246)+.613*fleck;
      vec3 patina=mix(cement,chalk,(.24+.64*spall)*damp);
      patina*=mix(vec3(.406,.422,.313),vec3(1.),damp);
      diffuseColor.rgb*=mix(patina,vec3(.745,.817,.926),snow*smoothstep(.401,.535,rockPoint.y+.23*salt.r));
    `)},t}function b2(s,e,t){const o=he(e.s*37+t),a=.374+o*.17,n=(e.width+.297)*t,r=.27+.094*he(4*e.s-1);s.add("granite",e,n,(a-.253)*.5,r,a+.253,r*1.14,o<.17?13089963:15460575,(o-.5)*.152)}const y2=`
  vec3 grain=texture2D(map,vMapUv*vec2(1.6,2.51)).rgb;
  float streak=texture2D(map,vMapUv*vec2(.73,.17)).r;
  float rib=landInfo.x;
  float rust=smoothstep(.218,.491,grain.r+.271*streak)*(1.-rib);
  vec3 zinc=vec3(.383,.431,.476)*(.437+.842*rib)*(.706+.792*grain+.451*streak);
  zinc=mix(zinc,zinc*vec3(.743,.569,.371),rust*.61);
  float cover=snow*smoothstep(.77,.974,landInfo.y+.053*streak);
  diffuseColor.rgb*=mix(zinc,vec3(.847,.917,1.),cover);
  vec3 eye=normalize(pGeo-cameraPosition);
  float reflected=reflect(eye,normalize(localN)).y;
  float glancing=pow(1.-clamp(abs(dot(eye,normalize(localN))),0.,1.),4.);
  vec3 sky=mix(vec3(.093,.093,.076),vec3(.324,.477,.671),smoothstep(-.043,.31,reflected));
  totalEmissiveRadiance+=sky*(.111+glancing*(.224+.18*rib))*(1.-.89*cover);
`,k2=`
  float height=landInfo.x;
  float stone=landInfo.z;
  float foot=smoothstep(-.063,.113,height);
  float phase=landInfo.y*mix(.328,1.194,stone)+.17;
  vec3 chip=texture2D(map,vMapUv).rgb;
  float streak=texture2D(map,vMapUv*vec2(2.1,.19)).g;
  float bed=texture2D(talus,vMapUv*.47).g;
  float face=abs(localN.y);
  float seamDistance=abs(fract(phase+.046*stone*(chip.g-.178))-.5);
  float joint=(1.-smoothstep(.002,.008+.017*stone,seamDistance))
              *(1.-smoothstep(.009,.227,fwidth(phase)));
  float moss=(1.-foot)*(.66+bed)+stone*smoothstep(.173,.453,bed)*.291;
  vec3 concrete=vec3(.352,.349,.322)*(.484+1.92*chip+.577*streak+bed*.49);
  vec3 lime=vec3(.317,.307,.262)*(.613+1.113*chip+.713*bed);
  vec3 blocks=mix(concrete,lime,stone);
  blocks*=1.-joint*.612;
  blocks*=mix(vec3(1.),vec3(.443,.429,.277),moss)*(.74+.294*foot);
  float snowLine=smoothstep(.134,.472,face+.166*bed)*snow;
  diffuseColor.rgb*=mix(blocks,vec3(.689,.759,.849)*(.831+chip),snowLine);
`,S2=[[.291,.518,.5],[.194,.567,.92],[.195,.588,.77],[.263,.642,.24],[.263,.673,.28],[.197,.731,.79],[.194,.752,1],[.279,.811,.94],[.318,.812,.76]];function z2(s,e,t,o,a,n,r){const c=n.rows.length-1,f=e.map(h=>{const p=d=>on(n,n.rows[Z(c,G(0,h.s+d))],t);return p(0)!==gt||p(-1)!==gt?1:p(1)!==gt||p(-2)!==gt?.29:0}),l=e[0].s,i=S2.map(([h,p,d])=>u=>{const m=f[u.s-l];return[(u.width+h+.319*m)*t,p-.372*m,u.s/2.61,p*.73,d,(p-.51)/.31]});r(s,e,t<0?i.reverse():i,a.rail,!0);for(let h=0;h<e.length-1;h++){const p=e[h],d=p.width;p.s%4===0&&f[h]===0&&(o.add("steel",p,(d+.356)*t,.403,.116,.752,.097,7567220),o.add("steel",p,(d+.354)*t,.154,.221,.036,.245,7039332),o.add("steel",p,(d+.258)*t,.661,.063,.05,.051,7434605)),p.s%12===0&&f[h]===0&&(o.add("steel",p,(d+.193)*t,.657,.073,.114,.129,2565667),o.add("lamp",p,(d+.19)*t,.661,.054,.069,.134,t>0?16739623:15136511))}}function M2(s,e,t,o,a,n,r,c){if(o===gt&&z2(s,e,t,a,n,r,c),o===gt||o===hs||o===hr){const f=o===hs,l=f?.49:o===gt?.126:.092,i=f?.124:.022,h=o===hr?.266:.546,d=[[i,-.431,-.458],[i,l-.036,l-.036],[i+.024,l,l],[h-.032,l,l+h-i],[h,l-.038,l+h],[h,-.368,l*2+h+.334]].map(([u,m,g])=>v=>{const x=D(-.35,.047,m),w=f?(te(v.s*.483)-.5)*.073:0;return[(v.width+u+w*.31)*t,m+w*x,v.s*.413,g*.474,m,v.s,+f]});c(s,e,t<0?d.reverse():d,n.curb,f,!0)}for(let f=0;f<e.length-1;f++){const l=e[f],i=l.width;if(o===Ns&&l.s%8===3+W(he(W(l.s/8))*2)&&b2(a,l,t),l.s%(l.s<3220?72:36)===0&&r.grade(l.s,t)<2.75){const h=(i+(o===gt?.486:o===hs?.698:.426))*t;a.add("structure",l,h,.313,.111,1.316,.093,15000538),a.add("structure",l,h,.911,.118,.258,.102,1316377),a.add("structure",l,h,1.095,.112,.116,.096,14934747),a.add("lamp",l,h,.917,.064,.143,.106,t>0?16741932:15857644)}}}class C2{constructor(e,t=!1){if(this.data=e,this.alpine=!0,this.starts=[0,2850,6620,11740],this.length=e.length/4-1,this.mode="bernard",this.snow=t,this.seed=0,this.length<15e3||this.length>17e3||!Number.isInteger(this.length))throw Error("Invalid descent track");this.bends=new Float32Array(this.length+1),this.limits=new Float32Array(this.length+1),this.winterLimits=new Float32Array(this.length+1),this.roadside=new Float32Array(this.length+1);for(let a=0;a<=this.length;a++){const n=G(a-4,0),r=Z(a+4,this.length),c=this.bearing(n),f=this.bearing(r),l=Math.atan2(S(f-c),P(f-c))/(r-n);this.bends[a]=l;const i=1/G(1e-4,J(l));this.limits[a]=U(Math.sqrt(8.21*i),6.75,29),this.winterLimits[a]=U(Math.sqrt(4.95*i),6.75,29),this.roadside[a]=this.data[a*4+3]}this.cover=new Float32Array(this.length+1),this.bore=new Float32Array(this.length+1),this.opening=new Float32Array(this.length+1);let o=this.length;for(let a=this.length;a>=0;a--){this.roadside[a]||(o=a),this.opening[a]=o-a;for(let n=-9;n<=9;n++){const r=this.roadside[U(a+n,0,this.length)];if(r){const c=(10-J(n))*.01;this.cover[a]+=c,r>1&&(this.bore[a]+=c)}}}this.spacing=new Float32Array(this.length+1);for(let a=0;a<=this.length;a++){const n=Math.max(this.bends[a],this.bends[Math.min(a+3,this.length)]);this.spacing[a]=U(2.62/(1-Math.min(.55,2.45*n)),3.05,5.82),a&&(this.spacing[a]=G(this.spacing[a],this.spacing[a-1]-.103))}for(let a=this.length-1;a>=0;a--)this.spacing[a]=G(this.spacing[a],this.spacing[a+1]-.084);for(let a=this.length-1;a>=0;a--)this.limits[a]=Z(this.limits[a],Math.sqrt(this.limits[a+1]**2+5.9)),this.winterLimits[a]=Z(this.winterLimits[a],Math.sqrt(this.winterLimits[a+1]**2+5.9))}axis(e,t){e=U(e,0,this.length);const o=Z(W(e),this.length-1),a=o*4+t;return B(this.data[a],this.data[a+4],e-o)}bearing(e){return Math.atan2(this.axis(e+2,0)-this.axis(e-2,0),this.axis(e+2,1)-this.axis(e-2,1))}station(e){return re(e,this.length)}x(e){return this.axis(this.station(e),0)}y(e){return this.axis(this.station(e),2)-2e3}section(e){return e<this.starts[1]?0:e<this.starts[2]?1:e<this.starts[3]?2:3}sample(e,t=!0,o=!1){const a=o?U(e,0,this.length):this.station(e),n=Z(this.length-1,W(a)),r=a-n,c=this.bearing(a),f=S(c),l=P(c),i=(this.axis(a+4,2)-this.axis(a-4,2))/(Z(a+4,this.length)-G(a-4,0)),h=B(this.bends[n],this.bends[n+1],r),p=U(100*i/Math.sqrt(G(.4,1-i*i)),-14,6),d=this.roadside[n],u=this.snow?this.winterLimits:this.limits,m=3.15+1.05*D(6200,6598,a)-.58*D(11650,11890,a);return{alpine:!0,snow:+this.snow,s:e,p:a,x:this.axis(a,0),z:-this.axis(a,1),y:this.axis(a,2)-2e3,dx:f,dy:i,dn:l,yaw:-c,pitch:Math.asin(U(i,-.3,.3)),curvature:h,bank:U(-h*1.1,-.046,.046),metric:1,grade:p,width:m,cover:B(this.cover[n],this.cover[n+1],r),bore:B(this.bore[n],this.bore[n+1],r),opening:B(this.opening[n],this.opening[n+1],r),gallery:d,spacing:B(this.spacing[n],this.spacing[n+1],r),limit:B(u[n],u[n+1],r),ch:this.section(a),surf:0,air:0,trail:0,seaReach:0,water:0}}gate(e){const t=e*66+52,o=this.sample(t);return{...o,lane:.86+U(o.curvature*7,-.68,.65),i:e}}}function D2(s,e,t){const{r:o,speed:a,route:n,draft:r}=s;if(e>0&&(s.launched=!0),!s.launched)return 0;const c=83,f=9.80665,l=1.225*Math.exp(-(2e3+o.y)/9e3),i=D(8,19,a),h=.5*l*B(.387,.275,i)*(r?.69:1)*a*a,p=c*f*(n.snow?.009:.0045)*P(o.pitch),u=(Z(327,.965*e/G(.78,a))-h-p)/c-f*S(o.pitch),m=o.limit*(n.snow?.9:1);return s.braking=t.brake||a>m+.24,t.brake?-5.2:U(Z(u,(m-a)*3),-4.4,3.8)}function mo(s,e=0,t=0,o=0){return[s.x+e*(s.dn??1),s.y+t+s.bank*e,s.alpine?s.z+s.dx*e:o-s.s]}const dr=1152;function T2(){const s=document.createElement("canvas");s.width=1024,s.height=dr;const e=s.getContext("2d");function t(c,f,l,i,h,p=0){e.fillStyle=h,e.beginPath(),e.roundRect(c,f,l,i,p),e.fill()}function o(c,f,l,i,h="Arial"){e.font="bold "+i+"px "+h,e.fillStyle="white",e.textAlign="center",e.fillText(c,f,l)}const a="#f8f9ee",n="#104881";for(let c=0;c<7;c++){const f=c*144;t(0,f,768,144,"#313b46"),t(3,f+3,762,138,a,10),t(8,f+8,752,128,c===0?"#754c33":n,7);const l=["Col du Grand-St-Bernard","Bourg-St-Pierre","Lac des Toules","Tunnel du Grand-St-Bernard","Les Toules","Orsières","Val d’Entremont"],i=["2 469 m     ·     SUISSE","VALAIS     /     21","BARRAGE     /     1 810 m","GALERIE      /      21","GALERIE      /      21","MARTIGNY      /      21","VALAIS      /      21"];o(l[c],384,f+70,47),o(i[c],384,f+111,24),t(778,f,232,140,a),t(784,f+5,220,130,c===0?"#bc291e":"#1d8558"),c===0?(t(841,f+54,110,32,a),t(880,f+15,32,110,a)):o(c%2?"SOS":"EXIT",896,f+94,64)}for(let c=0;c<2;c++){const f=144+c*231;t(776,f,244,226,"#5d5d5a"),t(779,f+3,238,220,a),e.save(),e.translate(898,f+113),e.scale(c?-1:1,1),e.fillStyle="#11161c",e.beginPath(),e.moveTo(-101,-110),e.lineTo(5,-110),e.lineTo(110,0),e.lineTo(5,110),e.lineTo(-101,110),e.lineTo(3,0),e.closePath(),e.fill(),e.restore();for(const l of[786,1009])for(const i of[10,215])e.fillStyle="#797a76",e.beginPath(),e.arc(l,f+i,2.75,0,2*H),e.fill()}for(let c=0;c<2;c++){const f=615+c*199;t(776,f,244,191,a),t(782,f+5,232,181,c?"#0d7d4f":"#b92319"),o(c?"SOS":"!",899,f+143,90)}t(0,1024,335,125,"#e57118",3),e.fillStyle="#ecede1",e.beginPath(),e.moveTo(13,1135),e.lineTo(63,1037),e.lineTo(113,1135),e.closePath(),e.fill(),e.strokeStyle="#ac2f21",e.lineWidth=7,e.stroke(),e.fillStyle="#18181b",e.font="bold 53px Arial",e.fillText("!",63,1120),e.font="bold 34px Arial",e.fillText("TRAVAUX",222,1084),e.font="bold 24px Arial",e.fillText("200 m",219,1117),t(343,1024,389,125,"#eeeee8",6),t(347,1028,381,117,"#11468a",4),o("Bourg-St-Pierre",537,1080,38),o("Martigny",537,1121,31);const r=new Zt(s);return r.colorSpace=nt,r.anisotropy=8,new le({map:r,roughness:.49,metalness:.02,side:ce})}const Ui=new Map([[27,0],[1974,1],[6030,2],[6484,3],[9132,4],[11907,1],[13659,6],[15552,5]]),xa=xe(16777215);function A2(s,e,t,o){const a=new lt;function n(f,l,i,h,p,d,u,m,g,v=0){let[x,w,b]=mo(f,l,i);x-=f.dx*.142,b+=f.dn*.142;const y=-f.yaw+v,k=P(y)*h*.5,z=S(y)*h*.5,M=(d+1)/1024,C=(d+m-1)/1024,R=1-(u+g-1)/dr,A=1-(u+1)/dr,F=a.add(x-k,w,b-z,M,R,xa);a.add(x+k,w,b+z,C,R,xa),a.add(x-k,w+p,b-z,M,A,xa),a.add(x+k,w+p,b+z,C,A,xa),a.quad(F,F+1,F+2,F+3)}const r=(f,l,i,h=.07,p=8488845)=>{t.add("steel",f,l,(i-1)*.5,h,i+1,h,p)};for(let f=0;f+1<e.length;f++){const l=e[f],i=l.s;if(Ui.has(i)&&!l.gallery){const h=Ui.get(i),p=l.width+2.44;for(const d of[-1.37,1.37])r(l,p+d,2.3,.093);n(l,p,1.64,4.17,.782,0,h*144,768,144),h===0&&n(l,p,2.476,1.2,.72,778,0,232,140)}if(l.gallery){i%180===0&&(n(l,l.width+.13,1.83,.65,.55,776,814,244,191,-.32),t.add("structure",l,l.width+.38,1.17,.29,.72,.51,14434332));continue}if(i===109||i===1341){const h=l.width+1.371;for(const p of[-1,1]){const d=h+p*.488;r(l,d,.873,.047,7171170),t.add("structure",l,d,-.324,.217,.226,.543,3749425)}n(l,h,.389,1.372,.516,0,1024,335,125),i===109&&(r(l,h,2.604,.067),n(l,h,1.793,2.137,.708,343,1024,389,125))}if(i%7===0&&J(l.curvature)>.046){const h=l.curvature>0,p=h?-1:1,d=p*(l.width+.68);r(l,d,1.588),t.add("steel",l,d,1.488,.871,.824,.043,6776933,-p*.401),n(l,d,1.074,.872,.828,776,h?144:375,244,226,p*.401)}if(i%63===0&&(i<431||i>819)){const h=i%126===0?1:-1,p=(l.width+.728)*h;r(l,p,2.31,.046,13337136);for(let d=0;d<3;d++)t.add("structure",l,p,2.23-d*.267,.056,.123,.056,1778993)}}if(!a.pos.length)return;o.signs??=T2();const c=new Me(a.build(!1),o.signs);c.castShadow=c.receiveShadow=!0,s.add(c)}const ll=`
  if(gl_Position.w>2000.){
    float band=log(gl_Position.w*.0005)*.302;
    float start=projectionMatrix[3][2]/2000.-projectionMatrix[2][2];
    gl_Position.z=gl_Position.w*mix(start,.99999958,min(1.,band));
  }
`,fl=`
vec3 aerialPass(vec3 surface,vec3 p,float cold){
  vec3 ray=p-cameraPosition;
  float d=length(ray);
  vec3 view=ray/max(.01,d);
  float sun=max(0.,dot(view,normalize(vec3(-1.,.97,-.5))));
  float atmosphere=exp(-max(-.71,(cameraPosition.y+p.y)*.000295));
  float optical=max(0.,d-61.)*.0000705*atmosphere;
  float aureole=sun*sun*sun*sun;
  optical*=1.+.28*aureole+.35*cold;
  vec3 beta=vec3(.857,1.03,1.268);
  vec3 transmission=exp(-beta*optical);
  float dense=smoothstep(.3,3.25,optical);
  vec3 tint=mix(vec3(.228,.354,.506),vec3(.422,.605,.826),dense);
  tint+=vec3(.237,.208,.137)*aureole;
  tint=mix(tint,vec3(.495,.668,.936),cold*.455);
  vec3 color=mix(tint,surface,transmission);
  return color;
}
float cloudDeck(vec3 p){
  // Project the cloud footprint along the same sun vector as the relief.
  vec2 q=(p.xz+(p.y-380.)*vec2(1.031,.5155))*.001;
  float mask=.91*sin(1.172*q.x-.356*q.y-1.16)
            +.612*cos(.705*q.x+2.143*q.y-.37)
            +.281*sin(3.417*q.x+3.759*q.y-.284)
            +.147*cos(7.574*q.x-5.831*q.y+1.734);
  mask+=.083*sin(13.17*q.y+11.45*q.x)+.043*sin(27.4*q.y-19.8*q.x);
  return smoothstep(-.058,.269,mask);
}
vec3 rangeTone(vec3 p,vec3 data,float cold){
  float altitude=smoothstep(-390.,364.,p.y);
  float stone=smoothstep(.192,.646,data.b+.323*altitude);
  float frost=smoothstep(970.,1490.,p.y-466.*data.b+151.*(data.g-.5));
  float powder=max(frost,cold)*(1.-smoothstep(.65,1.,data.b));
  vec3 meadow=mix(vec3(.065,.099,.046),vec3(.268,.207,.112),altitude);
  vec3 albedo=mix(meadow,vec3(.183,.171,.151),stone);
  albedo=mix(albedo,vec3(.793,.868,.996),powder);
  float direct=max(.0,data.r*1.2-.163*data.g);
  float shade=cloudDeck(p);
  vec3 bounced=vec3(.184,.223,.296)*(.474+.71*data.g)
      *mix(1.,.812,shade);
  vec3 light=vec3(1.23,1.088,.897)*direct*(1.-.876*shade);
  return albedo*(bounced+light)*(.49+.826*data.g);
}
`,R2=`
varying vec3 mountain;
void main(){
  mountain=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  ${ll}
}`,F2=fl+`
uniform sampler2D ridgeLight;
uniform float snow;
varying vec3 mountain;
void main(){
  vec2 uv=(mountain.xz+vec2(25000.,44000.))/vec2(60000.,70000.);
  vec3 irradiance=texture2D(ridgeLight,uv).rgb;
  vec3 land=rangeTone(mountain,irradiance,snow);
  gl_FragColor=vec4(aerialPass(land,mountain,snow),1.);
}`,Oa=751,Tn=876,St=125;function P2(s){const e=new Uint8Array(s);if(e.length!==Oa*Tn*2)throw Error("Unexpected alpine horizon dimensions");const t=new Int16Array(Oa*Tn);for(let o=0,a=0;o<Tn;o++)for(let n=0,r=0;n<Oa;n++,a++){const c=e[a]|e[a+t.length]<<8;if(r+=c>>1^-(c&1),r<0||r>5e3)throw Error("Invalid alpine horizon height");t[a]=r-2e3}return t}function Ei(s){const e=[],t=St+1;for(let o=0;o<St;o+=s)for(let a=0;a<St;a+=s){const n=o*t+a,r=n+s*t,c=r+s,f=n+s;if(s===1||a*o*(St-a-s)*(St-o-s)!==0){e.push(n,r,f,r,c,f);continue}const l=n+(t+1)*Math.floor(s*.5),i=(h,p,d)=>{const u=(p-h)/d;for(let m=0;m<d;m++)e.push(l,h+u*m,h+u*(m+1))};i(n,r,a===0?s:1),i(r,c,o+s===St?s:1),i(c,f,a+s===St?s:1),i(f,n,o===0?s:1)}return new Vc(e,1)}class U2{constructor(e,t,o,a){const n=P2(t),r=Ei(1),c=Ei(5),f=new Qe({uniforms:{ridgeLight:{value:o},snow:a},vertexShader:R2,fragmentShader:F2});this.tiles=[],this.view=new d1,this.vp=new zs;for(let l=0;l<6;l++)for(let i=0;i<7;i++){const h=new Float32Array((St+1)**2*3);for(let g=0,v=0;g<=St;g++)for(let x=0;x<=St;x++){const w=l*St+x,b=i*St+g,y=-24995+w*80,k=-43995+b*80,z=Z(4e3+y,6e3-y,2e3-k,14e3+k);h[v++]=y,h[v++]=n[b*Oa+w]+41-334*D(-55,245,z),h[v++]=k}const p=new ze;p.setAttribute("position",new ve(h,3));const d=G(0,14-10*l,10*l-30),u=G(0,20-10*i,10*i-45);p.setIndex(Math.hypot(d,u)>=9?c:r),p.computeBoundingSphere();const m=new Me(p,f);m.name="Pass distant skyline",m.frustumCulled=!1,m.renderOrder=2,e.add(m),this.tiles.push(m)}}update(e){e.updateMatrixWorld(),this.vp.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this.view.setFromProjectionMatrix(this.vp),this.view.planes[4].constant+=6e4;for(const t of this.tiles)t.visible=this.view.intersectsSphere(t.geometry.boundingSphere)}}function E2(){const s=document.createElement("canvas");s.width=512,s.height=4096;const e=s.getContext("2d",{alpha:!1}),t=be(831285),o=(f,l)=>f+(l-f)*t();e.setTransform(512/9,0,0,4096/119,256,0),e.lineCap="round",e.lineJoin="round",e.globalCompositeOperation="lighter";function a(f,l,i,h,p){const d=i-f,u=h-l,m=Math.hypot(d,u);if(m<.092){e.lineTo(i,h);return}const g=o(.34,.66),v=o(-1,1)*p/Math.max(1,m*.91),x=f+g*d+v*u,w=l+g*u-v*d;a(f,l,x,w,p),a(x,w,i,h,p)}function n(f,l,i){e.lineWidth=l,e.strokeStyle=f,e.globalAlpha=i,e.stroke()}function r(f,l,i,h,p,d){e.beginPath(),e.moveTo(f,l),a(f,l,i,h,d?.109:.24),d&&n("#f00",p*1.73,.24),n(d?"#f00":"#00f",p,o(.49,.93)),d&&n("#00f",p*.39,.45)}for(let f=0;f<17;f++){const l=o(-2.88,2.88),i=o(1,106),h=i+o(1,11);r(l,i,l+o(-.21,.21),h,o(.012,.041),t()<.43)}for(let f=0;f<6;f++){const l=3+19*f+o(0,12),i=t()<.54,h=t()<.5?1:-1;r(3.7*h,l,o(-3.9,.55)*h,l+o(-.41,.41),o(.022,.075),i),i||r(2.19*h,l,1.02*h,l+o(-.95,.94),.013,!1)}for(let f=0;f<7;f++){const l=o(.22,1.74),i=o(-2.98,2.99-l),h=o(3,113),p=o(.43,4.29);e.beginPath(),e.moveTo(i,h),a(i,h,i+l,h+.036,.024),a(i+l,h+.036,i+l,h+p,.032),a(i+l,h+p,i,h+p,.03),a(i,h+p,i,h,.027),e.closePath(),e.globalAlpha=o(.32,.95),e.fillStyle="#0f0",e.fill(),n("#00f",.026,.67)}for(const f of[-1,1])for(let l=0;l<32;l++){const i=f*o(2.64,3.13),h=o(1,116);for(let p=0;p<4;p++)r(i,h,i+f*o(-.16,.37),h+o(-.55,.55),.021,!1)}const c=new Zt(s);return c.flipY=!1,c.wrapT=qe,c.anisotropy=6,c}const V2=`
uniform sampler2D repairMap;
// Analytically integrate the stripe across the pixel footprint. A centre
// stripe must stay the same physical width at 2 m and 70 m.
float coverage(float d,float width,float footprint){
  float radius=.5*(width+footprint);
  return clamp((radius-abs(d))/footprint,0.,min(1.,width/footprint));
}
`,Wa=`
  vec2 st=vMapUv;
  float along=landInfo.y,lateral=landInfo.x;
  float a=abs(lateral),edge=landInfo.z-a;
  float wear=a-landInfo.z*.5;
  vec3 asphalt=texture2D(map,st).rgb;
  float luminance=dot(asphalt,vec3(.257,.636,.107));
  float dust=texture2D(talus,st*.74).g;
  float stone=texture2D(talus,st*2.64).r;
  float mottling=texture2D(talus,st.yx*vec2(.139,.37)).r;
  float pale=texture2D(map,st.yx*.149).r;
  float drift=texture2D(talus,st*.047).g;
  float tireWander=.042*sin(.094*along)+.081*sin(.018*along+1.69);
  tireWander+=snow*(.139*sin(.071*along+.227*a)+.193*(drift-.17));
  float track=abs(abs(wear+tireWander)-.71);
  float rolling=1.-smoothstep(.087,.47,track);
  float fineRoll=texture2D(map,vec2(1.56*(a+tireWander)+.133,st.y*.157)).r;
  float roadAge=.5+.28*sin(.031*along+.9)+.22*sin(.0097*along-.13);
  float station=along+3.1*sin(.046*along)+.149*sin(.374*along);
  vec3 repair=texture2D(repairMap,vec2(.5+(lateral+.11*sin(.12*along))/9.,station/119.)).rgb;
  float touch=texture2D(repairMap,vec2(.5-lateral/9.,(station*.793+46.)/119.)).b;
  float abrasion=clamp((.097-luminance)*10.+(dust-.146)*1.1+(mottling-.17)*1.69,0.,1.);
  float freshSeal=smoothstep(170.,327.,along)*(1.-smoothstep(1161.,1674.,along));
  float repairs=mix(.57,1.,roadAge)*(1.-vCover*.65)*(1.-.51*freshSeal);
  float tar=repair.r*repairs;
  float joint=coverage(lateral+.11+.04*sin(.1*along)+.223*(dust-.16),.023,max(.01,fwidth(lateral)));
  float seam=clamp(.47*(repair.b+.67*touch)+.29*joint,.0,.71)*repairs;
  // Aged granitic asphalt. Subtle warm fines at the edge give way to
  // cooler polished wheel paths; cross-road patches retain darker binder.
  vec3 mineral=mix(vec3(1.087,1.043,.911),vec3(.714,.778,.856),vCover);
  float binder=.113+1.281*luminance+.22*(pale-.101)+.086*(mottling-.172)+.11*(stone-.2);
  vec3 pavement=mineral*max(.042,binder);
  pavement*=1.+.112*(roadAge-.5)+.051*(drift-.17);
  pavement*=mix(vec3(1.),vec3(.966,.978,.992),rolling);
  pavement*=1.+rolling*clamp((fineRoll-.113)*1.53,-.114,.1);
  pavement*=1.-.32*repair.g*repairs;
  float shoulder=1.-smoothstep(.03,.81,edge+.314*(mottling-.19));
  pavement*=mix(vec3(1.),vec3(.844,.822,.768),shoulder);
  pavement=mix(pavement,vec3(.039,.039,.042),tar*.87);
  float aa=max(.005,fwidth(lateral));
  float sway=.012*sin(.55*along)+.009*sin(.23*along+1.4);
  float flake=.016*abrasion+.077*(dust-.164);
  float stripe=coverage(edge-.194+sway,.132-flake,aa);
  float lane=coverage(lateral+.61*sway,.146-flake,aa);
  float dash=coverage(mod(along+2.,8.)-4.,3.08,max(.022,fwidth(along)));
  float closed=max(smoothstep(5230.,5550.,along),smoothstep(.88,.98,sin(.0059*along+1.12)));
  float marking=max(stripe,lane*mix(dash,1.,closed));
  float chips=max(.0,.891-.329*abrasion+.414*(stone-.131));
  chips*=1.-.33*roadAge*abrasion-.41*repair.g*repairs;
  vec3 paint=vec3(.777,.771,.704)*clamp(.846+1.45*luminance+.46*(dust-.16),.34,1.32);
  pavement=mix(pavement,paint,marking*min(1.,chips));
  pavement*=1.-seam;
  // Chipped, uneven finish. The outer aggregate continues into the
  // three-dimensional gravel embankment.
  float lip=edge+.194*(stone-.177)+.492*(mottling-.176)+.063*(drift-.18);
  float edgeLoss=1.-smoothstep(.001,.114,lip);
  pavement=mix(pavement,vec3(.144,.122,.096)*(.22+2.26*dust+1.56*stone),edgeLoss);
  float cover=snow*(1.-.974*vCover);
  float rime=texture2D(ice,st*.721).r;
  float packed=texture2D(ice,vec2((a+tireWander)*1.53,st.y*.284)).g;
  float clearFilm=smoothstep(.018,.64,drift+.34*stone+.19*sin(.143*along+.84*lateral));
  float runnels=texture2D(map,vec2(2.77*(wear+tireWander),st.y*.341)).g;
  float width=.082+.105*packed+.052*clearFilm;
  float ragged=track+.218*(pale-.087)+.118*(dust-.161)+.174*(runnels-.091);
  float grooves=1.-smoothstep(.042,width+.107,ragged);
  float scuff=1.-smoothstep(.018,.115,abs(ragged-.269-.147*sin(along*.053+.71*wear)));
  float tracks=clamp(grooves*(.11+clearFilm*.51+fineRoll*1.83)+.137*rolling+.157*scuff,.0,.961);
  float ruts=clamp((1.-smoothstep(.017,.125,abs(ragged-width-.098)))*(.61+.59*packed),0.,1.);
  vec3 slush=vec3(.544,.614,.688)*(.574+.987*rime+.324*(packed-.34)+.291*stone);
  slush*=1.+.143*shoulder+.127*ruts-.221*rolling-.334*edgeLoss;
  slush*=mix(vec3(1.),vec3(.814,.791,.736),shoulder*smoothstep(.09,.359,mottling));
  float rutDepth=cover*(.021*ruts-.037*tracks+.013*rime+.019*runnels);
  vec3 glaze=mix(pavement,vec3(.228,.256,.266)*(.48+packed),.44);
  float melt=smoothstep(.366,.784,mottling*.37+drift+.127*sin(along*.183)+.091*sin(lateral*2.31));
  melt=max(melt,.71*(1.-smoothstep(.62,3.58,abs(along-748.07))));
  float damp=melt*(1.-smoothstep(.03,.68,.123*(dust-.14)+edge))*(1.-vCover);
  pavement=mix(pavement,mix(pavement*.39,vec3(.33,.469,.616),.24),damp);
  float bitumen=clamp(tar+.92*damp+cover*tracks*.68+rolling*.139,0.,1.);
  diffuseColor.rgb*=mix(pavement,mix(slush,glaze,tracks),cover);
`,N2=`
  #include <normal_fragment_maps>
  if(snow>0.){
    // The ruts are height differences in compacted snow. Perturb about
    // the local up vector without changing the bicycle contact plane.
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 hx=cross(dy,normal),hy=cross(normal,dx);
    float area=dot(dx,hx);
    vec3 displacement=sign(area)*(hx*dFdx(rutDepth)+hy*dFdy(rutDepth))/max(.000001,abs(area));
    normal=normalize(normal-displacement*inversesqrt(1.+10.3*dot(displacement,displacement)));
  }
`,B2=[[7104,6,.147,.42,0,1],[7632,8,.21,.56,2,1],[8304,6,.17,.503,1,1],[8832,8,.26,.437,0,1],[9216,6,1.87,.62,0,0],[9756,6,3.36,.79,0,0],[10464,8,.34,.543,1,1],[11016,6,.218,.391,1,1],[11544,8,.149,.472,0,1],[11784,6,.81,.582,2,0],[13944,6,.54,.507,0,1],[14280,4,2.16,.51,0,0],[1/0,6,1.13,.617,0,0]].map(([s,e,t,o,a,n])=>({end:s,pitch:e,sill:t,pier:o,vent:a,rail:n})),L2={pitch:6,sill:5.01,pier:.81,bore:!0};function pr(s){return s.gallery?s.gallery===2?L2:B2.find(e=>e.end>s.s):null}function I2(s,e){if(s.gallery!==2)return 0;for(let t=1;t<=19;t++)if(e.rows[s.s-t]?.gallery!==2||e.rows[s.s+t]?.gallery!==2)return t;return 20}function j2(s,e,t,o,a,n,r){const{sill:c,pitch:f,pier:l,vent:i,rail:h,bore:p}=t,d=v=>r(s,e,v.map(([x,w,b])=>y=>{const k=(y.width+Math.abs(x))*Math.sign(x);return[k,w,y.s*.341,b*.394,w,y.s,k]}),a.cement,!0),u=[[.66,4.31,4.31],[.091,4.94,5.16],[-.721,4.94,14.77],[-.721,5.614,15.41],[1.546,5.614,26.43]],m=i===1?1.486:3.338;if(p){const v=[[.496,-.81,-.81],[.496,.28,.28],[.603,1.07,1.07]];for(let x=0;x<=16;x++){const w=x*Math.PI/16,b=e[0].width+.603,y=Math.cos(w)*b,k=2.304+3.386*Math.sin(w);v.push([y,k,2.302+w*.5*(b+3.386)])}v.push([-.603,1.07,16.36],[-.496,.28,17.15],[-.496,-.81,18.24]),r(s,e,v.map(([x,w,b],y)=>k=>{let z=x,M=w;if(y<=2||y>=20)z=(k.width+Math.abs(x))*Math.sign(x);else{const C=Math.max(0,Math.min(1,(k.portal-1)/6)),R=z/(e[0].width+.603),A=(w-2.304)/3.386,F=1/Math.max(Math.abs(R),Math.abs(A));z=R*(k.width+.603)*(C+(1-C)*F),M=2.304+A*(3.386*C+2.636*F*(1-C))}return[z,M,k.s*.341,b*.394,M,k.s,z]}),a.cement,!0)}else i?(d([[.493,-.7,-.7],[.493,.311,.311],[.66,1,1],[.66,m,m],[1.546,m,m+.86],[1.546,-.7,2*m+1.52]]),d([[1.546,4.213,3.31],[.66,4.213,4.213],...u]),d([[1.991,m-.13,m-.13],[2.164,3.24,3.24],[1.978,4.731,4.731]])):d([[.493,-.7,-.7],[.493,.311,.311],[.66,1,1],...u,[1.546,-.7,32.61]]),d([[-.256,-.73,-.73],[-.256,c-.057,c-.057],[-.302,c,c],[-.932,c,c+.63],[-.932,-.73,2*c+1.36]]);for(const v of[-1,1]){const x=v>0?.39:.21;d([[.025*v,-.18,-.18],[.025*v,.116,.116],[.063*v,.145,.16],[(x+.165)*v,.145,x+.28],[(x+.165)*v,-.24,x+.62]])}const g=(v,x,w,b,y,k=0)=>{const z=[[v-w,x],[v-w,x+b],[v+w,x+b],[v+w,x]];r(s,e,z.map(([M,C])=>R=>[k*R.width+M,C,R.s*.38,M]),y)};p?(g(.518,2.33,.069,.059,a.wire,1),g(-.534,2.33,.069,.059,a.wire,-1),g(0,5.532,.107,.143,a.wire)):(g(.493,4.412,.042,.047,a.wire,1),g(.488,4.467,.036,.023,a.steel,1),h&&(g(-.421,c+.369,.044,.106,a.wire,-1),g(-.421,c+.866,.052,.114,a.wire,-1)));for(const v of e.slice(0,-1)){const x=v.s,w=v.width;if(!n.rows[x-1]?.gallery||!n.rows[x+1]?.gallery){o.add("support",v,.24,5.238,2*w+2.41,.862,.83,14144195);for(const y of[-1,1]){o.add("support",v,y*(w+.582),2.33,.822,5.17,.986,13025719);for(let k=0;k<6;k++)o.add("structure",v,y*(w+.292),.268+k*.209,.233,.21,1.018,k%2?15854560:1382168)}}if(p&&v.portal===1){o.add("support",v,0,5.174,2*w+2.163,.862,1.721,10460305);for(const y of[-1,1])o.add("support",v,y*(w+.577),2.391,.784,5.115,1.713,11710374)}if(!p&&x%f===0&&(o.add("support",v,-w-.512,2.67,.513,5.108,l,15262937),o.add("support",v,-w-.352,4.611,.924,.549,l+.084,13815231),i&&o.add("support",v,w+1.081,(4.24+m)*.5,.853,4.324-m,i===1?.68:1.944,15328730),c>1.22&&o.add("support",v,0,4.734,2*w+.763,.473,.258,14078142),o.add("wire",v,w+.524,4.427,.153,.141,.041,12959151)),!p&&c<1.22&&o.add("support",v,0,4.897,2*w+.818,.217,.159,he(x)<.32?13223355:13881538),h&&x%3===0&&o.add("wire",v,-w-.418,c+.448,.066,.978,.075,14540251),x%24===0&&(o.add("structure",v,w+.518,.662,.171,.143,.127,3683893),o.add("lamp",v,w+.482,.664,.084,.064,.135,15174209),o.add("lamp",v,-w-.245,.173,.103,.049,.106,13160655)),!i&&!p&&x%126===80&&(o.add("wire",v,w+.472,1.227,.197,2.172,1.095,4670528),o.add("structure",v,w+.373,1.202,.024,2.052,.928,7434084),o.add("steel",v,w+.34,1.167,.056,.038,.22,10394500)),x%24===9){o.add("wire",v,w+.201,.151,.289,.027,.633,9209727);for(let y=-2;y<=2;y++)o.add("steel",v,w+.21+y*.058,.169,.018,.015,.583,8289135)}const b=p?12:c>1.52?24:72;if(x%b===0){const y=p?16763510:14078908,k=p?5.455:4.684;o.add("wire",v,0,k,.317,.146,1.321,14867151),o.add("lamp",v,0,k-.081,.241,.047,1.136,y)}}}function Q2(s){const e=new le({map:s.cement,roughness:.93}),t=`varying vec3 pier;
`;return e.onBeforeCompile=o=>{o.vertexShader=t+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      pier=(instanceMatrix*vec4(position,1.)).xyz;
    `),o.fragmentShader=t+o.fragmentShader.replace("#include <map_fragment>",`
      vec2 samplePoint=vec2(pier.x+.713*pier.z,pier.y-.36*pier.z);
      vec3 chips=texture2D(map,samplePoint*.353).rgb;
      float streak=texture2D(map,samplePoint*vec2(.741,.116)).g;
      vec3 form=vec3(.168,.154,.124)+chips*.791+streak*.311;
      diffuseColor.rgb*=form;
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(.189,.223,.214);
    `)},e}const G2=`
varying vec4 vShed;
float barrier(float x,float width){
  float pixel=max(.002,fwidth(x));
  return clamp((.5*(width+pixel)-abs(x))/pixel,.0,min(1.,width/pixel));
}
float apertures(float s,float spacing,float feather){
  float d=abs(mod(s+spacing*.5,spacing)-.5*spacing);
  return smoothstep(.34-feather,.441+feather,d);
}
float hallLamp(float s,float sill,float tunnel){
  float pitch=tunnel>.5?12.:sill>1.52?24.:72.;
  float distanceToLight=abs(mod(s+pitch*.5,pitch)-.5*pitch);
  return 1./(1.+distanceToLight*distanceToLight*.138);
}
`,O2=`
  if(vCover>0.){
  float entrance=clamp(vCover,0.,1.);
  float sill=vShed.x;
  float spacing=vShed.y;
  float openRoof=1.-smoothstep(.58,4.62,sill);
  float d=length(vViewPosition);
  float lateralSun=max(.002,vShed.z+.5*vShed.w);
  float beamTravel=(landInfo.z+landInfo.x+.421)/lateralSun;
  float beamHeight=beamTravel*.97;
  float hitAlong=landInfo.y+beamTravel*(.5*vShed.z-vShed.w);
  float clear=smoothstep(sill-.14,sill+.096,beamHeight)
              *(1.-smoothstep(4.451,4.91,beamHeight));
  float bar=apertures(hitAlong,spacing,.064+.016*beamTravel);
  float sunGate=(1.-vBore)*mix(1.,.019+.981*clear*bar,smoothstep(21.,43.,d))*(.397-.198*openRoof);
  float ambientPath=1.-smoothstep(-4.6,3.9,landInfo.x);
  float lintel=apertures(landInfo.y,spacing,1.22);
  float pool=hallLamp(landInfo.y,sill,vBore);
  float diffuseSky=(.247+.617*openRoof)*(.625+.767*ambientPath)*(.841+.173*lintel);
  vec3 bounce=diffuseSky*vec3(.126,.163,.191)+vec3(.131,.117,.083)*(1.-vBore);
  vec3 glow=mix(vec3(.052,.051,.043),vec3(.144,.104,.039),vBore);
  reflectedLight.directDiffuse*=mix(1.,sunGate,entrance);
  reflectedLight.directSpecular*=mix(1.,sunGate*.61,entrance);
  reflectedLight.indirectDiffuse*=mix(vec3(1.),mix(vec3(diffuseSky),vec3(.072,.079,.093),vBore),entrance);
  reflectedLight.indirectDiffuse+=entrance*diffuseColor.rgb*(bounce+glow*pool);
  }
`,hl=`
  float s=landInfo.y,h=landInfo.x,x=landInfo.z;
  float sill=vShed.x,spacing=vShed.y;
  float wall=mix(step(0.,x),1.,vBore)*(1.-smoothstep(4.211,5.35,h));
  float floorSlab=1.-smoothstep(.176,.293,h);
  float inner=1.-smoothstep(4.885,5.609,h);
  float roof=smoothstep(4.231,4.921,h)*inner;
  float batchTone=smoothstep(.28,.82,.41+.32*sin(.031*s)+.26*sin(.15*s+.37));
  vec3 plaster=texture2D(map,vMapUv).rgb;
  vec3 grit=texture2D(talus,vMapUv.yx*1.83).rgb;
  float bleed=texture2D(map,vMapUv*vec2(1.63,.174)).g;
  float rain=texture2D(meadow,vMapUv*vec2(.813,.106)).r;
  float lift=smoothstep(.043,1.361,h);
  float line=barrier(mod(s+.037,spacing)-.037,.048);
  float panels=barrier(mod(s+.046,2.0)-.046,.019);
  float vertical=vMapUv.y/.394;
  float courses=barrier(mod(vertical+.051,.934)-.051,.016);
  float liftJoint=barrier(mod(vertical+.057,.224)-.057,.007);
  vec2 tie=vec2(mod(s+.23,1.)-.5,mod(vertical+.57,.934)-.467);
  float hole=1.-smoothstep(.019,.035+max(.0,fwidth(h)*.49),length(tie));
  hole*=1.-smoothstep(.031,.15,fwidth(s));
  float soot=smoothstep(3.16,4.88,h+bleed)*.281;
  float runoff=smoothstep(.161,.301,bleed+.617*rain+.274*plaster.r);
  float leak=runoff*smoothstep(1.173,4.61,h+1.132*sin(.713*s)+1.714*(grit.r-.178));
  float paint=smoothstep(.097,.261,h)*(1.-smoothstep(1.017,1.089,h+.177*grit.r));
  vec3 coarse=vec3(.197,.205,.181)+plaster*.846+grit*.187;
  coarse*=mix(vec3(.824,.746,.614),vec3(1.116,1.091,1.044),batchTone);
  float stainField=smoothstep(.079,.219,texture2D(meadow,vMapUv*.493+.055*grit.rg).g);
  float drain=smoothstep(.55,.83,.68*runoff+.261*sin(s*.231)+.167*stainField);
  float age=clamp(.55+.26*sin(.023*s)+.19*cos(.056*s),0.,1.);
  coarse*=1.-.184*runoff-.198*leak-.271*(1.-lift)-soot;
  coarse*=1.+age*(.156-.377*stainField-.256*drain-.119*leak);
  coarse*=1.-.358*roof*smoothstep(.34,.67,bleed+rain+stainField*.246);
  vec3 pigment=mix(coarse,vec3(.496,.494,.473)*(.701+plaster),paint*wall*.117);
  pigment*=1.-.367*line-.29*panels-.36*courses-.096*liftJoint-.521*hole;
  pigment=mix(pigment,vec3(.161,.138,.123)+plaster*.415,floorSlab);
  float recess=smoothstep(5.81,6.16,x);
  vec3 slate=texture2D(crag,vMapUv*.634+.107*grit.rg).rgb;
  vec3 wetRock=(.065+.481*slate+.326*grit)*vec3(.56,.584,.449);
  pigment=mix(pigment,wetRock,recess);
  diffuseColor.rgb*=max(vec3(.018),pigment);
  float pool=hallLamp(s,sill,vBore);
  float openRoof=1.-smoothstep(.58,4.62,sill);
  float reflected=apertures(s+.489,spacing,1.64);
  float light=.191+.686*openRoof*(.643+.389*reflected);
  light*=1.-.153*roof-.317*floorSlab;
  vec3 castLight=mix(vec3(.387,.491,.527),vec3(.831,.768,.603),wall);
  castLight*=light*(.759+.241*lift)*(1.-.93*vBore);
  vec3 lampColor=mix(vec3(.084,.082,.061),vec3(.273,.213,.079),vBore);
  vec3 bounce=castLight+lampColor*pool*(1.-.68*floorSlab);
  bounce*=1.-recess*smoothstep(1.45,4.089,h)*.859;
  float sunMask=mix(1.,1.-wall*.927-roof*.38,inner)*(1.-vBore)*(1.-recess);
`,W2=`
  reflectedLight.directDiffuse*=max(.0,sunMask);
  reflectedLight.directSpecular*=.26*max(.0,sunMask);
  reflectedLight.indirectDiffuse*=mix(vec3(.526,.479,.394),vec3(.071,.068,.058),vBore);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounce;
`,dl=[-.037,.022,.113,.237,.393,.604,.839,1.18,1.68,2.26,2.96,4.14],qr=400.313;function Y2(s,e,t){const o=e.s,a=s.grade(o,t),n=D(.46,5.56,a),r=te(.217*o+11*t),c=.61*te(.048*o+94*t)+.39*r,f=.171+.429*te(o*.121+31*t)+.124*te(o*.461-17*t),l=n*(.246+.715*c)*(.394+.633*D(6.4,3.33,a)),i=1-D(1,3.54,a),h=t>0?D(679,711,o)*(1-D(758,788,o)):0,p=.226+.1*c+.29*te(.136*o+t)-.28*h;return dl.map((u,m)=>{const g=D(.297,2.817,u),v=D(2.1,4.14,u),x=he((m+1)*17354+2*o+t)-.5,w=D(.014,1.51,u),b=x*(.036+.318*n)*w,y=(.084*(r-.53)+.061*(c-.48)+b)*D(.018,.4,u),k=B(-.044,l,g)+y-B(1.56,1.11,n)*v,z=-.041-.041*u-B(.266,.046,h)*u*u+y;let M=e.gallery?z:B(k,z,i);if(h&&o>741&&o<756){const A=((o-748.08)/2.55)**2+((u-1.34)/1.139)**2,F=D(.106,.46,u)*(1-D(1.12,2.72,A)),T=qr+.143*(A-.686)+.073*x;M=B(M,T-e.y-e.bank*(e.width+u),F)}const C=D(.012,.418,u+.022*x)*(1-D(.571,1.953,u)),R=e.gallery?0:(f+x*.056)*C;return[t*(e.width+u),M,u*.428,o*.419,R,u,p]})}const ur=`
  float w=landInfo.y;
  float fresh=texture2D(map,vMapUv*.894).r;
  vec3 chips=texture2D(talus,vMapUv*1.096).rgb;
  vec3 grit=texture2D(talus,vMapUv.yx*4.367).rgb;
  vec3 sod=texture2D(meadow,pGeo.xz*.53).rgb;
  float ground=texture2D(meadow,vMapUv*vec2(.426,.179)).g;
  float high=smoothstep(102.,439.,pGeo.y);
  float grass=smoothstep(.00,.42,w-landInfo.z+ground*.81+chips.g*.59);
  vec2 q=vec2(pGeo.x-.382*pGeo.z,.57*pGeo.x+pGeo.z);
  vec2 dip=vec2(.039*pGeo.y,.86*pGeo.y);
  vec3 match=texture2D(talus,(q+dip*.34)*.278).rgb;
  vec3 bed=texture2D(crag,(q+dip)*.171).rgb;
  float fracture=smoothstep(.11,.349,.318*match.g+.57*bed.g+.87*ground);
  vec3 yellow=mix(vec3(.084,.112,.041),vec3(.231,.181,.082),high);
  vec3 field=mix(yellow*(.368+2.23*sod.g+1.72*ground),
    mix(match*.813,bed*vec3(.72,.801,.822),.38),fracture*.916);
  field*=clamp(.513+1.13*match.r+.77*bed.r+1.29*(ground-.077),.581,1.276);
  vec3 gravel=vec3(.393,.373,.341)*(.27+1.16*chips.r+.647*grit.g)*(.32+chips+1.26*grit);
  vec3 verge=mix(gravel,field,grass)*(.699+.308*smoothstep(.08,.31,w));
  vec3 granular=mix(match*.77,field,.455);
  verge=mix(verge,granular,smoothstep(.74,1.94,w));
  vec2 groundUV=(pGeo.xz-contactOrigin.xy)*contactOrigin.z;
  float footing=texture2D(contactMap,groundUV).r*(1.-smoothstep(122.,180.,length(vViewPosition)));
  verge*=1.-.41*footing;
  float spring=1.-smoothstep(1.74,4.36,distance(pGeo.xz,vec2(-213.91,-41.04)));
  float wet=1.-smoothstep(.027,.114,abs(pGeo.y-400.313));
  vec3 herb=mix(vec3(.147,.136,.049),vec3(.273,.218,.067),smoothstep(.07,.29,ground+chips.r*.39));
  verge=mix(verge,herb*(.6+match+2.6*sod.g),spring*smoothstep(.24,.681,w));
  verge*=1.-spring*.252*wet;
  float plough=smoothstep(.03,.437,w);
  float stain=1.-smoothstep(.03,.31,w+chips.g*.213);
  vec3 snowbank=vec3(.657,.747,.884)*(.487+.879*fresh+.739*grit.r);
  snowbank*=.679+.318*plough-.301*stain;
  snowbank=mix(snowbank,vec3(.266,.262,.242),.423*stain);
  diffuseColor.rgb*=mix(verge,snowbank,snow);
`,q2=`
  transformed.y+=landInfo.x*snow;
  pGeo=transformed;
`,J2=`
  vec3 facet=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 h=cross(dy,normal),v=cross(normal,dx);
  float area=dot(dx,h);
  float elevation=mix(.023*chips.r+.012*grit.g,.021*fresh,snow);
  vec3 grad=sign(area)*(h*dFdx(elevation)+v*dFdy(elevation))/max(.00001,abs(area));
  grad*=inversesqrt(1.+dot(grad,grad)*3.2);
  normal=normalize(mix(normal,facet,.38+.269*snow)-grad);
`;function Vi(s){const e=be(s?73523:16337),t=[],o=[],a=(r,c,f,l)=>{t.push(r,c,f),o.push(l,l,l)};if(s)for(let r=0;r<16;r++){const c=r*2.399,f=.422*Math.sqrt(r/16),l=f*P(c),i=f*S(c),h=.017+e()*.025,p=.056+e()*.171,d=(.657+e()*.395)*(1-.66*f),u=S(c)*h,m=P(c)*h,g=.782+e()*.736;a(l-u,-.153,i+m,.313),a(l+u,-.153,i-m,.36),a(l+P(c)*p+.109,d,i+S(c)*p,g)}else for(let r=0;r<2;r++){const c=r*2.399,f=.332*Math.sqrt(r/2),l=f*P(c),i=f*S(c),h=.099+e()*.104,p=(.049+e()*.077)*(1-f),d=.749+e()*.384,u=[],m=[];for(let g=0;g<5;g++){const v=c+K*g/5,x=h*P(v),w=h*.784*S(v);m.push([l+x,-.063,i+w,.476*d]),u.push([l+x*.63+.019,p*(.76+.4*e()),i+w*.63-.016,.917*d])}for(let g=0;g<5;g++){const v=(g+1)%5;a(...m[g]),a(...u[g]),a(...m[v]),a(...m[v]),a(...u[g]),a(...u[v]),g>0&&g<4&&(a(...u[0]),a(...u[v]),a(...u[g]))}}const n=new ze;return n.setAttribute("position",new Se(t,3)),n.setAttribute("color",new Se(o,3)),n.computeVertexNormals(),n}function H2(s,e){const t=new le({side:ce,roughness:.968,vertexColors:!0});return t.onBeforeCompile=o=>{o.uniforms.snow=e,o.uniforms.solar={value:s.solar},o.vertexShader=`uniform float snow;varying vec2 geo;
`+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 origin=instanceMatrix[3].xyz;
      float vanish=smoothstep(41.,79.,distance(cameraPosition,origin));
      transformed*=1.-max(vanish,smoothstep(.0,.761,snow));
      transformed.y-=snow*.28;
      geo=(origin.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
    `),o.fragmentShader=`uniform sampler2D solar;varying vec2 geo;
`+o.fragmentShader.replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=texture2D(solar,geo).r;
      `)},{material:t,pebbles:Vi(!1),tufts:Vi(!0),pool:X2(s,e)}}function Z2(s,e,t,o,a,n,r){const c=be(937188+t[0].s*37313+717*o),f=new ro,l=new $e,i=[],h=[];for(let p=0;p<t.length-1;p++){const d=t[p],u=t[p+1];if(d.gallery||u.gallery)continue;const m=on(a,d,o),g=m===2||m===3||m===4,v=D(63,398,d.y),x=U(te(.12*d.s+o*77)+.41*te(.44*d.s+o*19)-.221),w=1+Math.floor(x*7);for(let b=0;b<w;b++){const y=b>=1,k=g?6:y?3:2,z=k+Math.floor(c()*(y?9-k:7-k)),M=c(),C=c(),R=Q=>{const Y=r[Q][z],I=r[Q][z+1];return mo(t[Q],B(Y[0],I[0],C),B(Y[1],I[1],C))},A=R(p),F=R(p+1),T=y?.071+.315*x*c():.083+.23*c(),V=v*.72+.28*c(),L=.639+.561*c();f.position.set(B(A[0],F[0],M),B(A[1],F[1],M)-.005,B(A[2],F[2],M)),f.rotation.set(0,c()*K,(c()-.5)*.277),f.scale.set(T*1.422,T,T*.91),f.updateMatrix(),y?l.setRGB(.119+.243*V,.153+.119*V,.044+.064*V):l.setRGB(.242,.212,.18),l.multiplyScalar(L),(y?i:h).push(f.matrix.clone(),l.clone())}}for(const[p,d]of[[i,n.tufts],[h,n.pebbles]]){if(!p.length)continue;const u=new Tt(d,n.material,p.length/2);for(let g=0;g<u.count;g++)u.setMatrixAt(g,p[2*g]),u.setColorAt(g,p[2*g+1]);u.name="Pass loose verge",u.receiveShadow=!0,u.computeBoundingSphere();const m=u.boundingSphere;s.push({mesh:u,sphere:m,range:(82+m.radius)**2,shadow:0}),e.add(u)}}function K2(s,e,t,o,a){for(const n of[-1,1]){const r=e.map(f=>Y2(o.survey,f,n)),c=dl.map((f,l)=>i=>r[i.s-e[0].s][l]);a(s,e,n<0?c.reverse():c,t.bank);for(let f=0;f<e.length-1;f+=80)Z2(o.sets,s,e.slice(f,f+81),n,o.survey,t.verge,r.slice(f,f+81));if(n===1&&e[0].s<=745&&e.at(-1).s>=751){const f=o.survey.rows.slice(745,752),l=[.195,2.73].map(i=>h=>{const p=h.width+i,d=qr-h.y-h.bank*p;return[p,d,(h.s-748.08)/2.55,(i-1.34)/1.139]});a(s,f,l,t.verge.pool,!1).name="Pass spring pool"}}}function X2(s,e){return new Qe({uniforms:{waterSkin:{value:s.normal},bedMap:{value:s.gravel},clouds:{value:s.ice},crest:{value:null},clock:{value:0},snow:e},vertexShader:`
      varying vec2 basin;
      varying vec3 site;
      uniform float snow;
      void main(){
        site=position;
        site.y-=snow*.53;
        basin=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(site,1.);
      }
    `,fragmentShader:`
      varying vec2 basin;
      varying vec3 site;
      uniform sampler2D waterSkin,bedMap,clouds,crest;
      uniform float clock;
      void main(){
        float margin=dot(basin,basin);
        if(margin>1.13)discard;
        vec2 p=site.xz;
        vec2 wind=vec2(.014,-.047)*clock;
        vec2 ripple=texture2D(waterSkin,p*vec2(.148,.436)+wind).rg-.5;
        vec2 capillary=texture2D(waterSkin,p.yx*vec2(.862,.46)-wind*.76).rg-.5;
        vec3 n=normalize(vec3(.183*ripple.x+.086*capillary.x,1.,.236*ripple.y+.063*capillary.y));
        vec3 v=normalize(cameraPosition-site);
        vec3 sky=reflect(-v,n);
        float grazing=pow(1.-clamp(dot(n,v),.0,1.),3.588);
        float azimuth=atan(sky.z,sky.x)*.1591549431+.5;
        float slope=texture2D(crest,vec2(azimuth,.5)).r;
        float altitude=sky.y/max(.13,length(sky.xz));
        float clearSky=smoothstep(slope-.019,slope+.031,altitude);
        float cloud=smoothstep(.36,.511,texture2D(clouds,sky.xz*1.348+.517*sky.y).r);
        vec3 highlight=mix(vec3(.198,.342,.528),vec3(.849,.903,.973),cloud*.77);
        vec3 relief=texture2D(bedMap,vec2(azimuth*4.1,altitude*1.4)).rgb;
        vec3 image=mix(vec3(.089,.114,.113)*(.48+relief*2.11),highlight,clearSky);
        vec3 gravel=texture2D(bedMap,p*.882).rgb;
        float edge=smoothstep(.267,.719,margin+.71*(gravel.g-.14));
        vec3 bed=mix(vec3(.055,.071,.062),gravel*vec3(.741,.622,.346),edge);
        gl_FragColor=vec4(mix(bed,image,(.173+.84*grazing)*(1.-.79*edge)),1.);
      }
    `})}function _2(s,e){const t=mo(e,e.width+1.34),o=512,a=new Uint8Array(o);for(const r of s){r.geometry.boundingSphere||r.geometry.computeBoundingSphere();const c=r.geometry.boundingSphere;if(Math.hypot(c.center.x-t[0],c.center.z-t[2])>c.radius+3100)continue;const{position:f,attributesLand:l}=r.geometry.attributes;for(let i=0;i<f.count;i++){const h=f.getY(i)-qr;if(h<.02)continue;const p=f.getX(i)-t[0],d=f.getZ(i)-t[2],u=Math.hypot(p,d);if(u<9||u>3100)continue;const m=Math.floor((.5+Math.atan2(d,p)/K)*o),g=Z(9,1+Math.floor(89*U(l.getY(i)*.063,1,12)/u)),v=Z(255,Math.round(255*h/u));for(let x=-g;x<=g;x++){const w=(m+x+o)%o;a[w]=G(a[w],v)}}}const n=new bt(a,o,1,Rc);return n.wrapS=qe,n.magFilter=n.minFilter=st,n.needsUpdate=!0,n}const An=s=>Lo("bernard/"+s);async function Pt(s,e=!1,t=!1){const o=await new Ss().loadAsync(jt((e?"bernard/":"art/")+s));return e?o.flipY=!1:o.wrapS=o.wrapT=qe,t||(o.colorSpace=nt),o.anisotropy=e?2:6,o}async function $2(s,e){const[t,o,a,n,r,c,f,l,i,h,p,d,u,m]=await Promise.all([An("road.bin"),An("relief.bin"),Pt("albedo.jpg",!0),Pt("solar.jpg",!0,!0),Pt("snow_02_Diffuse.jpg"),Pt("snow_02_nor_gl.jpg",!1,!0),Pt("marble_cliff_06_Diffuse.jpg"),Pt("concrete_wall_004_Diffuse.jpg"),Pt("gray_rocks_Diffuse.jpg"),An("passV1Range.bin"),Pt("passV1Light.jpg",!0,!0),Pt("passV1Soil.jpg",!0,!0),Pt("passV1Stone.jpg"),Pt("passV1StoneNormal.jpg",!1,!0)]);return new df(s,new C2(new Float32Array(t)),o,{...e,albedo:a,solar:n,ice:r,frost:c,crag:f,cement:l,gravel:i,range:h,ridgeLight:p,soil:d,slab:u,slabN:m})}const mr=`
  vec2 coord=vMapUv;
  vec3 photo=texture2D(map,coord).rgb;
  vec3 lightmap=texture2D(solar,coord).rgb;
  vec2 slope=(lightmap.gb*255.-128.)/126.;
  vec3 geomN=normalize(localN);
  vec3 bakedN=normalize(vec3(slope.x,sqrt(max(.018,1.-dot(slope,slope))),slope.y));
  vec3 n=normalize(mix(geomN,bakedN,.94*smoothstep(6.,95.,landInfo.y)));
  float horizon=length(vViewPosition);
  float distant=smoothstep(380.,2400.,horizon);
  float closeRange=1.-smoothstep(12.,162.,horizon);
  float rise=1.-n.y;
  float altitude=smoothstep(49.,396.,pGeo.y);
  float cavity=smoothstep(.732,.987,landInfo.x);
  float openness=landInfo.z;
  float shadow=smoothstep(.44,.97,openness);
  float luma=dot(photo,vec3(.28,.54,.18));
  vec2 q=vec2(pGeo.x-.382*pGeo.z,.57*pGeo.x+pGeo.z);
  vec2 dip=vec2(.039*pGeo.y,.86*pGeo.y);
  vec3 bands=texture2D(crag,(q+dip)*.00281).rgb;
  vec3 seam=texture2D(crag,vec2(q.x+.38*q.y,pGeo.y-.21*q.x)*.0143+.23*bands.gb).rgb;
  vec3 weight=pow(abs(n),vec3(4.));
  weight/=max(.001,dot(weight,vec3(1.)));
  vec3 a=pGeo*.087;
  a.y+=.293*a.z+.127*a.x;
  a+=vec3(seam.r,bands.b,seam.g)*.37;
  vec3 mineral=texture2D(crag,a.zy).rgb*weight.x
        +texture2D(crag,a.xz).rgb*weight.y+texture2D(crag,a.xy).rgb*weight.z;
  vec3 sod=texture2D(meadow,pGeo.xz*.237).rgb;
  vec3 gravel=texture2D(talus,(q+dip*.34)*.278).rgb;
  float grain=dot(mineral,vec3(.29,.54,.17));
  float wash=texture2D(meadow,q.yx*.029+bands.rg*.33).g;
  float organic=smoothstep(.011,.119,photo.g-photo.b+.047*wash);
  float crack=clamp(1.37*bands.r+.891*seam.r+.53*grain-.264,0.,1.);
  float textureGrain=smoothstep(.065,.391,grain+.35*gravel.g);
  float grassLum=.48*sod.r+.34*sod.g+.18*sod.b;
  vec3 stone=mix(mineral,vec3(grain*.888,grain*.927,grain*.968),.773);
  stone*=.355+.661*bands.g+.49*seam.r+.42*textureGrain;
  vec3 granite=mix(vec3(luma*.849,luma*.865,luma*.921),photo,.273);
  stone=mix(stone,granite*.861,(1.-closeRange)*.633);
  float exposed=rise+.113*(1.-organic)+.093*altitude+.196*(.52-crack)+.093*(.51-textureGrain);
  float bedrock=smoothstep(.212,.427,exposed);
  float haze=smoothstep(35.,360.,horizon);
  // Sub-four-metre structure from the 2023 SWISSIMAGE survey. The
  // main road survey is authoritative inside its transformed verges.
  vec2 location=pGeo.xz+vec2(960.,2800.);
  vec2 boundary=min(location,vec2(2400.,3200.)-location);
  float surveyBlend=smoothstep(12.,136.,min(boundary.x,boundary.y))
    *smoothstep(5.,14.,landInfo.y);
  vec3 measure=texture2D(passSoil,location/vec2(2400.,3200.)).rgb;
  float residual=(measure.g-.50)*surveyBlend;
  float gritClass=clamp((measure.b-measure.g)*2.704+.29,.0,1.);
  float rockClass=clamp((measure.r-measure.g)*2.78+.5,.0,1.);
  vec3 land=vec3(0.);
  float contactFace=.0;
  float exposure=0.,face=0.,sunlit=0.,cliff=0.,contact=0.;
  if(snow<1.){
    // The orthophoto already contains strong cast shadows. Recover a local
    // reflectance estimate from a 25 m neighbourhood, then apply the DEM
    // horizon and sunlight once. Leave sharp changes in actual cover intact.
    vec3 region=textureLod(map,coord,2.64).rgb;
    float avg=dot(region,vec3(.28,.54,.18));
    float photoDetail=clamp((luma+.068)/(avg+.068),.53,1.64);
    exposure=smoothstep(.012,.257,avg);
    float plant=smoothstep(.063,.411,(photo.g-photo.b)/(.039+luma));
    float treeline=smoothstep(-59.,249.,pGeo.y);
    face=smoothstep(-.53,.72,n.x-.48*n.z);
    sunlit=clamp(dot(n,normalize(vec3(-1.,.97,-.5))),0.,1.);

    // Project the mountain and the road cut onto the same dipping plane
    // so the inclination of the strata continues through each cliff.
    vec2 strike=vec2(pGeo.x-.583*pGeo.z,pGeo.y+.287*pGeo.z-.139*pGeo.x);
    vec3 fault=passSample(passFault,strike*vec2(.00226,.0094)+.089*bands.rg);
    vec3 fracture=passSample(crag,strike*vec2(.0112,.034)+.047*fault.rb+.084*seam.rg);
    vec2 hillside=vec2(pGeo.x+.37*pGeo.z-.19*pGeo.y,pGeo.z-.31*pGeo.x+.52*pGeo.y);
    vec3 tufts=passSample(passGroves,hillside*.00326+bands.rg*.078);
    vec3 brush=passSample(passGroves,vec2(hillside.y,-hillside.x)*.01157+seam.rg*.133);
    vec3 grit=passSample(talus,hillside*.02641+.19*tufts.gb);
    float gritValue=dot(grit,vec3(.28,.54,.18));
    float fold=clamp((fault.g-.14)*3.7+(fracture.g-.228)*1.27+(seam.r-.32)*.83,-.74,.86);
    float clump=clamp((brush.r-.46)*1.15+(tufts.r-.46)*.81,-.59,.54);
    float soil=clamp(.51+(tufts.g-.398)*.67+(wash-.131)*.97+.51*(brush.b-.418),0.,1.);
    float hummock=clamp(.78*clump+1.25*(gritValue-.181)+.39*(grain-.243),-.55,.62);
    float bareSlope=rise+.048*altitude+.072*(1.-plant)+.108*(.51-soil)+.07*(.56-cavity)-.128*fold;
    cliff=smoothstep(.177,.454,bareSlope);
    float scree=smoothstep(.16,.363,bareSlope+.42*(gritValue-.176)+.119*(.48-tufts.r));
    // Smooth crops, rocky gullies, and narrow veins of bedrock are
    // distinguished even on a shallow slope, where normal alone fails.
    float flake=smoothstep(.29,.82,rockClass+.47*gritClass+.13*residual);
    scree=mix(scree,max(scree*.51,flake),.88*surveyBlend);
    cliff=mix(cliff,max(cliff*.55,smoothstep(.42,.92,rockClass+.39*rise)),.64*surveyBlend);
    scree*=.117+.883*smoothstep(-48.,402.,pGeo.y);

    // Late-season grass bleaches first on open shoulders. Moist gullies
    // and the woodland below the tree line keep scattered cool greens.
    float dry=smoothstep(.137,.976,.505*altitude+.177*treeline+.129*cavity+.147*face
                    +.47*(soil-.5)+.324*(tufts.b-.42)-.17*plant);
    vec3 field=mix(vec3(.112,.147,.047),vec3(.29,.218,.073),dry);
    field=mix(field,vec3(.401,.323,.161),.57*dry*smoothstep(.48,.862,tufts.b+.27*gritValue));
    float timber=(1.-treeline)*smoothstep(.32,.82,plant*.49+tufts.g*.73+(1.-exposure)*.39);
    field=mix(field,vec3(.041,.077,.032),timber*.873);
    field*=clamp(.608+grassLum*2.13+wash*.79+.55*(soil-.5)+.72*hummock,.35,1.63);
    float drains=smoothstep(.18,.61,tufts.g+.26*brush.b-.71*rise+.33*(n.z-.25*n.x));
    field*=mix(vec3(.773,.883,.676),vec3(1.013,.984,1.043),drains*.72+.28*soil);
    field*=mix(vec3(.71,.86,.62),vec3(1.062,1.026,1.01),.54*shadow+.46*cavity);
    field*=1.+.143*sunlit*treeline*closeRange;

    // Mip-filtered talus, bedding and fractures read at different ranges.
    float warm=clamp(.454*altitude+.306*face+.31*fold+.26*(tufts.b-.4),.0,1.);
    vec3 quartz=mix(vec3(.218,.222,.232),vec3(.284,.248,.189),warm);
    quartz*=clamp(.781+.878*grain+.649*fold+.206*hummock,.362,1.628);
    vec3 shingle=mix(vec3(.174,.173,.169),vec3(.245,.205,.141),dry);
    shingle*=clamp(.613+.93*gravel.r+1.12*gritValue+.42*clump+.23*fold,.327,1.61);
    land=mix(field,shingle,scree*.82);
    land=mix(land,quartz,cliff);
    float verge=1.-smoothstep(3.48,4.214+wash*3.32,landInfo.y);
    land=mix(land,mix(gravel*.748,field,.367),verge*smoothstep(.64,.917,n.y));
    land*=mix(.628,1.067,cavity)*mix(.721,1.061,shadow);
    float coarse=smoothstep(17.,164.,horizon);
    float reliefTint=.378+.76*exposure;
    // Preserve broad valley shadows separately from the small-scale cuts.
    float valley=smoothstep(.026,.219,avg*(.73+.27*shadow));
    float basin=coarse*(1.-valley)*.226;
    float bank=(1.-coarse)*(1.-sunlit)*(.048+.169*smoothstep(.034,.251,rise));
    vec3 tint=mix(photo,vec3(1.18,1.036,.75)*luma,dry*.757);
    tint=mix(tint,luma*vec3(.944,.972,1.),cliff*.588);
    land=mix(land,tint,.392*haze);
    land*=mix(1.,reliefTint*(.274+.726*photoDetail),.885*coarse);
    land*=mix(1.,.754+.267*sunlit+.118*shadow,coarse)*(1.-basin-bank);
    // Local ridges in the 4 m DEM retain their directional light at range.
    vec2 wideN=(textureLod(solar,coord,3.).gb*255.-128.)/126.;
    vec2 detailN=slope-wideN;
    float facets=clamp(dot(detailN,vec2(-1.21,-.603)),-.34,.34);
    // Sample a 23 m cross-section in the sun direction. Normal divergence
    // distinguishes a protruding spur from the adjacent shaded gully.
    vec2 stepUV=vec2(.00102,-.000319);
    vec2 lee=textureLod(solar,coord+stepUV,1.22).gb;
    vec2 windward=textureLod(solar,coord-stepUV,1.22).gb;
    float ridge=clamp(dot(lee-windward,vec2(2.16,1.08)),-.47,.36);
    float detail=(facets*(.53+.68*cliff)+ridge*(.414+.54*cliff))*coarse;
    land*=1.+clamp(detail,-.58,.76);
    float pockets=smoothstep(.402,.744,.42*tufts.b+.58*brush.g-.39*fold-.16*clump);
    land*=1.-.472*pockets*(.51+.49*cliff);
    float slabs=smoothstep(.243,.633,.23+fold*.538+.51*tufts.r);
    float joint=1.-smoothstep(.259,.552,.96*fracture.g+.82*fault.r+.36*seam.g);
    float stratum=smoothstep(.07,.289,rise+.031*altitude-.18*soil);
    land*=1.+stratum*(.193+.807*coarse)*(.413*slabs-.316*joint);
    // Fine grain on the cut must stay put at grazing incidence.
    float closeWall=(1.-coarse)*smoothstep(.26,.691,rise);
    vec3 brokenFace=vec3(.169,.176,.185)+vec3(.07,.042,.003)*altitude;
    brokenFace*=clamp(.113+2.071*grain+.881*gravel.g+.773*gritValue+.431*fold,.272,1.69);
    land=mix(land,brokenFace,closeWall*.614);
    vec2 groundUV=(pGeo.xz-contactOrigin.xy)*contactOrigin.z;
    float footing=texture2D(contactMap,groundUV).r*(1.-smoothstep(122.,180.,horizon));
    land*=1.-footing*(.58+.32*smoothstep(14.,49.,horizon));
    land*=mix(1.,clamp(1.+residual*(2.54+.62*cliff),.16,1.97),.81);
    contact=.47*gritValue+.29*brush.r+.21*fracture.r+.19*seam.r+.51*residual;
    contactFace=smoothstep(.089,.344,rise)*(1.-smoothstep(8.,24.,landInfo.y));
    if(horizon<156.){
      // Keep the near-vertical road cut in register with adjacent exposed
      // sections of the DEM, where a top-down survey stretches badly.
      vec3 rockPoint=pGeo;
      rockPoint.y+=.287*pGeo.z-.139*pGeo.x;
      vec3 sheet=rockPoint*vec3(.108,.162,.137)+.049*sin(.37*rockPoint.yzx+.08*rockPoint);
      vec3 wall=texture2D(passSlab,sheet.zy).rgb*weight.x
               +texture2D(passSlab,sheet.xz).rgb*weight.y
               +texture2D(passSlab,sheet.xy).rgb*weight.z;
      float white=dot(wall,vec3(.291,.563,.146));
      vec3 bankStone=mix(vec3(1.045,.954,.869)*white,wall,.21);
      bankStone*=clamp(.431+.991*grain+.838*gritValue,.39,1.18);
      contactFace*=1.-smoothstep(81.,151.,horizon);
      land=mix(land,bankStone,contactFace*.792);
    }else contactFace=.0;
  }
  float cloud=.37*sin(.0047*pGeo.x-.0028*pGeo.z)+.484*cos(.0031*pGeo.z+.0062*pGeo.y)
    +.276*sin(.007*pGeo.z+.0057*pGeo.x)+.13*cos(.016*pGeo.x-.0049*pGeo.y);
  float shaft=smoothstep(-.34,.43,cloud+.053*crack);
  float windward=cloudDeck(pGeo)*smoothstep(110.,469.,horizon);
  float sunPatch=mix(1.,.84+.23*shaft,haze)*(1.-windward*.859);
  // Wind-scoured faces stay bare in winter. Vary deposition along gullies
  // instead of fading the entire mountainside to a flat sheet of white.
  float winter=max(snow,smoothstep(795.,1260.,pGeo.y-180.*bands.r));
  float thick=1.-smoothstep(.186,.474,rise+.341*(.32-grain)+.297*(.32-bands.r)+.193*(.29-seam.r));
  float grainIce=texture2D(ice,pGeo.xz*.196).r;
  thick=smoothstep(.01,.99,thick+residual*.87-.63*gritClass*surveyBlend*smoothstep(.089,.354,rise));
  vec3 drift=vec3(.746,.862,1.063)*(.57+.611*grainIce);
  drift*=mix(.661,1.038,cavity)*(.76+.179*crack+.241*grain+.21*luma);
  vec3 bare=mix(stone*.453,vec3(luma*.43),.24);
  vec3 finish=mix(land,mix(bare,drift,thick)*clamp(1.+residual*(1.51-1.18*thick),.39,1.75),winter);
  diffuseColor.rgb*=finish;

`,ef=`
varying vec3 pGeo;
varying vec3 localN;
varying vec3 landInfo;
uniform float snow;
attribute vec3 attributesLand;
`,tf=`
varying vec3 pGeo;
varying vec3 localN;
varying vec3 landInfo;
uniform float snow;
uniform sampler2D crag,ice,meadow,talus,solar,frostMap;
`,of=`
uniform sampler2D passGroves,passFault,contactMap,passSoil,passSlab;
uniform vec3 contactOrigin;
// The detail layers are already warped by larger features. Estimate the
// visible footprint after that warp so tiny grains neither crawl in motion
// nor need the full anisotropic filtering used on the survey itself.
vec3 passSample(sampler2D imageMap,vec2 uv){
  vec2 size=vec2(textureSize(imageMap,0));
  vec2 u=dFdx(uv)*size,v=dFdy(uv)*size;
  float lod=.5*log2(max(1.,.813*(dot(u,u)+dot(v,v))));
  return textureLod(imageMap,uv,lod).rgb;
}
`,sf=`
  float eyeDistance=length(vViewPosition);
  vec2 localLightUV=(pGeo.xz-contactOrigin.xy)*contactOrigin.z;
  float treeShadow=texture2D(contactMap,localLightUV).g*(1.-smoothstep(198.,279.,eyeDistance));
  float projected=smoothstep(21.,52.,eyeDistance);
  reflectedLight.directDiffuse*=1.-treeShadow*(.14+.858*projected);
  reflectedLight.directSpecular*=1.-treeShadow*projected;
  reflectedLight.indirectDiffuse*=1.-treeShadow*.256;
`,af=`
  float directSun=texture2D(solar,(pGeo.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.)).r;
  reflectedLight.directDiffuse*=directSun;
  reflectedLight.directSpecular*=directSun;
  reflectedLight.indirectDiffuse*=.88+.12*directSun;
`;function as(s,e,t,o,a="",n="",r=""){const c=new le({roughness:.93,...t});return c.customProgramCacheKey=()=>o,c.userData.gallery=o===Wa||o===hl,c.onBeforeCompile=f=>{for(const[l,i]of Object.entries({crag:s.crag,ice:s.ice,meadow:s.grass,talus:s.gravel,solar:s.solar,frostMap:s.frost}))f.uniforms[l]={value:i};if((o===ur||o===Wa)&&(f.uniforms.contactMap={value:s.rockContact.map},f.uniforms.contactOrigin={value:s.rockContact.origin},f.fragmentShader=`uniform sampler2D contactMap;uniform vec3 contactOrigin;
`+f.fragmentShader),o===mr&&(f.uniforms.passGroves={value:s.groves},f.uniforms.passSoil={value:s.soil},f.uniforms.passSlab={value:s.slab},f.uniforms.passFault={value:s.rock},f.uniforms.contactMap={value:s.rockContact.map},f.uniforms.contactOrigin={value:s.rockContact.origin},f.uniforms.ridgeLight={value:s.ridgeLight},f.vertexShader=f.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
`+ll),f.fragmentShader=`uniform sampler2D ridgeLight;
`+fl+of+f.fragmentShader.replace("#include <fog_fragment>",`
          float border=min(min(4000.+pGeo.x,6000.-pGeo.x),min(2000.-pGeo.z,14000.+pGeo.z));
          vec3 regional=texture2D(ridgeLight,(pGeo.xz+vec2(25000.,44000.))/vec2(60000.,70000.)).rgb;
          float blend=1.-smoothstep(50.,337.,border);
          vec3 mountains=mix(gl_FragColor.rgb,rangeTone(pGeo,regional,snow),blend);
          gl_FragColor.rgb=aerialPass(mountains,pGeo,snow);
        `)),f.uniforms.snow=e,f.vertexShader=ef+f.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      landInfo=attributesLand;
      localN=normal;
      pGeo=position;
      ${n}`),f.fragmentShader=tf+f.fragmentShader.replace("#include <map_fragment>",o).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+af+a+(o===mr||o===ur||o===Wa?sf:"")),c.userData.gallery){const l=`varying float vCover,vBore;
`;f.vertexShader=l+`varying vec4 vShed;attribute vec4 shed;attribute vec2 shelter;
`+f.vertexShader.replace("pGeo=position;","pGeo=position;vCover=shelter.x;vBore=shelter.y;vShed=shed;"),f.fragmentShader=l+G2+f.fragmentShader.replace("#include <opaque_fragment>",`#include <opaque_fragment>
 gl_FragColor.a=1.-clamp(vCover,0.,1.);`)}r&&(f.fragmentShader=f.fragmentShader.replace("#include <normal_fragment_maps>",r))},c}const _t=(s,e)=>new ve(s instanceof Float32Array?s:new Float32Array(s),e);function pl(s,e,t,o=!1,a=!0){const n=new Me(e,t);return s.add(n),n.castShadow=o,n.receiveShadow=a,n}function nf(s,e,t){const o=new DataView(e),a=[];let n=0;for(;n<e.byteLength;){const r=b=>o.getUint32(n+4*b,!0),c=r(0),f=r(1),l=r(2),i=r(3);if(l>65535||!l||i>l*3)throw Error("Bad terrain tile");n+=16;const h=new Float32Array(l*3),p=new Float32Array(l*3),d=new Float32Array(l*2),u=new Float32Array(l*3),m=new Uint16Array(e,n,l*3),g=new Uint8Array(e,n+l*6,l*4);n+=l*10;const v=new Uint16Array(e,n,i*3);n+=i*6;for(let b=0;b<l;b++){const y=b*3,k=b*4,z=c+m[y],M=f+m[y+1];h[y]=z*2-3999,h[y+1]=m[y+2]/16-2e3,h[y+2]=1999-2*M,d[b*2]=(z+.5)*2e-4,d[b*2+1]=(M+.5)*125e-6;const C=(g[k]-128)/54,R=(g[k+1]-128)/54,A=1/Math.sqrt(1+C*C+R*R);p[y]=C*A,p[y+1]=A,p[y+2]=R*A,u[y]=g[k+2]/255,u[y+1]=g[k+3]}const x=new ze;x.setAttribute("position",_t(h,3)),x.setAttribute("normal",_t(p,3)),x.setAttribute("uv",_t(d,2)),x.setAttribute("attributesLand",_t(u,3)),x.setIndex(new ve(v,1));const w=pl(s,x,t);a.push(w)}return a}function rf(s,e){const t=as(s,e,{map:s.pavement,normalMap:s.normal,normalScale:new Re(.24,.24),roughness:.8,side:ce},Wa,O2,"",N2),o=t.onBeforeCompile,a=E2();return t.onBeforeCompile=n=>{o(n),n.uniforms.repairMap={value:a},n.fragmentShader=V2+n.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=mix(.846,.294,bitumen);`)},t}function sn(s,e,t,o,a=!1,n=!1){const r=[],c=[],f=[],l=[],i=[],h=[],p=t.length;for(let u=0;u<e.length;u++){const m=e[u],g=m.s,v=o.userData.gallery?pr(m):null;for(let x=0;x<p;x++){const[w,b,y,k,z=0,M=g,C=m.width]=t[x](m);if(r.push(...mo(m,w,b)),c.push(y,k),f.push(z,M,C),o.userData.gallery){const R=m.gallery>1?.192+.808*D(0,20,m.portal):0;i.push(+!!m.gallery,R),h.push(v?.sill??.63,v?.pitch??6,m.dn,m.dx)}if(x&&u){const R=u*p+x;l.push(R-p-1,R-p,R-1,R-1,R-p,R)}}}if(n){const u=(e.length-1)*p;for(let m=1;m<p-1;m++)l.push(0,m+1,m,u,u+m,u+m+1)}const d=new ze;return d.setAttribute("position",_t(r,3)),d.setAttribute("uv",_t(c,2)),d.setAttribute("attributesLand",_t(f,3)),o.userData.gallery&&(d.setAttribute("shelter",_t(i,2)),d.setAttribute("shed",_t(h,4))),d.setIndex(l),d.computeVertexNormals(),pl(s,d,o,a)}function cf(s,e,t,o){const a=[-1,-.96,0,.96,1].map(n=>r=>{const c=n*r.width;return[c,-.032*n*n,c/3.2,r.s/3.2,c]});sn(s,e,a,t.road),K2(s,e,t,o,sn)}class lf{constructor(e,t){this.parent=e,this.mats=t,this.batches=new Map}add(e,t,o,a,n,r,c,f,l=0){const i=new ro;i.position.fromArray(mo(t,o,a)),i.rotation.set(t.pitch,t.yaw+l,0,"YXZ"),i.scale.set(n,r,c),i.updateMatrix(),this.batches.has(e)||this.batches.set(e,[]),this.batches.get(e).push([i.matrix,f])}finish(){for(const[e,t]of this.batches){const o=new Tt(this.mats[e].userData.shape||this.mats.cube,this.mats[e],t.length);t.forEach(([a,n],r)=>{o.setMatrixAt(r,a),o.setColorAt(r,xe(n))}),o.castShadow=e!=="lamp",o.receiveShadow=!0,o.computeBoundingSphere(),this.parent.add(o)}}}function ff(s,e,t,o){const a=new lf(s,t);let n=0;for(let r=1;r<e.length;r++){const c=e[r],f=pr(e[r-1]);if(r+1<e.length&&f===pr(c))continue;const l=e.slice(n,r+1),i=!!f;if(n=r,i)j2(s,l,f,a,t,o,sn);else for(const h of[-1,1]){let p=0;for(let d=0;d<l.length-1;){const u=on(o,l[d],h);p=d;do d++;while(d<l.length-1&&on(o,l[d],h)===u);const m=l.slice(p,d+1);M2(s,m,h,u,a,t,o,sn)}}}A2(s,e,a,t),a.finish()}function hf(s,e){const t=new le({side:ce,roughness:.61,metalness:.14});return{cube:new Wo,steel:t,granite:w2(s,e),structure:new le({roughness:.85}),lamp:new ar({color:new $e(1.48,1.42,1.29)}),earth:as(s,e,{map:s.albedo,side:ce},mr,`
      vec3 bounced=mix(vec3(.995,.958,.872),vec3(.759,.894,1.062),winter);
      reflectedLight.indirectDiffuse*=bounced*(.681+.46*openness+.092*altitude);
      reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.641,.806,.892),windward);
      float grazing=smoothstep(-.047,.278,dot(n,normalize(vec3(-1.,.97,-.5))));
      reflectedLight.directDiffuse*=sunPatch*(1.021-.074*winter+.09*distant)*(.126+.874*grazing);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.462,.385,.281)*contactFace*(1.-winter);
      vec3 bounce=mix(vec3(1.126,1.033,.894),vec3(.726,.829,1.07),1.-openness);
      float skylight=(.026+.061*altitude+.044*face+.05*exposure)*(1.-.84*sunlit*directSun);
      skylight*=.832+.168*exposure;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounce*skylight*(1.-winter);
    `,"",`
      vec3 grainN=texture2D(frostMap,pGeo.xz*.18).xyz*2.-1.;
      vec3 bumpN=normalize(n+vec3(grainN.x,0.,grainN.y)*(.061+.187*thick*winter));
      normal=normalize(mat3(viewMatrix)*bumpN);
      float depth=(.44*grain+.35*gravel.r+.21*grassLum)*(1.-thick*winter);
      vec3 aX=dFdx(-vViewPosition),aY=dFdy(-vViewPosition);
      vec3 aU=cross(aY,normal),aV=cross(normal,aX);
      float area=dot(aX,aU);
      vec3 gradient=sign(area)*(aU*dFdx(depth)+aV*dFdy(depth));
      vec3 terrainBump=(.036+.126*bedrock)*gradient/max(.000001,abs(area));
      terrainBump*=inversesqrt(1.+13.2*dot(terrainBump,terrainBump));
      normal=normalize(normal-terrainBump*(1.-haze));
      if(snow<1.){
        vec3 slopeDetail=sign(area)*(aU*dFdx(contact)+aV*dFdy(contact))/max(.000001,abs(area));
        float relief=(.246+.516*cliff)*smoothstep(5.,37.,horizon);
        slopeDetail*=inversesqrt(1.+17.*dot(slopeDetail,slopeDetail));
        normal=normalize(normal-slopeDetail*relief*(1.-winter));
      }
    `),road:rf(s,e),bank:as(s,e,{map:s.ice,side:ce},ur,"",q2,J2),verge:H2(s,e),cement:as(s,e,{map:s.cement,side:ce},hl,W2),support:Q2(s),wire:new le({color:3552049,roughness:.674,side:ce}),curb:as(s,e,{map:s.cement,side:ce},k2),rail:as(s,e,{map:s.cement,side:ce,roughness:.382,metalness:.28},y2)}}class df{constructor(e,t,o,a){this.route=t,this.parent=e,this.season={value:0},this.art=a;const n=this.mats=hf(a,this.season);this.tiles=nf(e,o,n.earth),this.horizon=new U2(e,a.range,a.ridgeLight,this.season),this.forest=new i2(this.tiles,e,a,this.season,t),n.verge.pool.uniforms.crest.value=_2(this.tiles,t.sample(748)),a.rockContact=new o2(this.forest.sets,this.forest.villages),this.blocks=[];for(let r=0;r<t.length;r+=240){const c=Array.from({length:Z(240,t.length-r)+1},(i,h)=>t.sample(r+h,!0,!0));for(const i of c)i.portal=I2(i,this.forest.survey);const f=new ot;e.add(f),cf(f,c,n,this.forest),ff(f,c,n,this.forest.survey);const l=c[W(c.length*.5)];this.blocks.push({block:f,mid:l,centre:q(l.x,l.y,l.z)})}}update(e,t,o,a,n){const r=+e.route.snow;this.mats.verge.pool.uniforms.clock.value=o,this.horizon.update(t),this.art.rockContact.update(t),this.forest.update(t),this.forest.villages.update(t),this.season.value=n||a===0?r:Be(this.season.value,r,2,a);for(const{block:c,centre:f}of this.blocks)c.visible=f.distanceToSquared(t.position)<1340*1340}}function pf(s,e,t){const o=s.length/3-1,a=(h,p)=>s[3*U(h,0,o)+p],n=(h,p,d)=>a(h+p,d)-a(h-p,d),r=new Float32Array(o+1),c=r.slice(),f=r.slice(),l=r.slice(),i=r.slice();for(let h=0;h<=o;h++){const p=n(h,3,1)/(Z(o,h+3)-G(0,h-3));c[h]=Math.asin(U(p,-.868,.27)),r[h]=Math.atan2(-n(h,2,0),-n(h,2,2));const d=-S(r[h]),u=P(r[h]),m=a(h,0),g=a(h,2);t&&(i[h]=U((t(m+u*1.67,g+d*1.67)-t(m-u*1.67,g-d*1.67))/3.34,-.67,.67))}for(let h=o;h>=0;h--){const p=G(h-3,0),d=Z(h+3,o);f[h]=(r[p]-r[d])/(d-p);const u=Math.sqrt(8.1/G(8e-5,J(f[h])));l[h]=U(Z(u,h<o?Math.sqrt(l[h+1]**2+8.6):15),9.8,26.15)}return{start:e,size:o,xyz:s,yaw:r,pitch:c,turn:f,limit:l,bank:i}}class uf{constructor(e,t=null){this.extreme=!0,this.powder=!0,this.snow=!0,this.mode="powder",this.storm=!0,this.seed=511,this.starts=[],this.arcs=[];const o=new DataView(e);if(o.getUint32(0,!0)!==3)throw Error("Invalid powder data");let a=4,n=0;for(let r=0;r<3;r++){const c=o.getUint32(a,!0);if(a+=4,c<3e3||c>4e3)throw Error("Invalid fall line");const f=pf(new Float32Array(e,a,c*3),n,t);this.starts.push(n,n+Math.round(f.size*.271),n+Math.round(f.size*.488),n+Math.round(f.size*.749)),this.arcs.push(f),n+=f.size,a+=c*12}this.length=n}section(e){let t=0;for(;t<11&&e>=this.starts[t+1];)t++;return t}axis(e,t){const o=this.sample(U(e,0,this.length-.001));return t===2?o.altitude:t===0?o.x:-o.z}sample(e){const t=re(e,this.length),o=this.section(t),a=W(o/4),n=this.arcs[a],r=t-n.start,c=Z(n.size-1,W(r)),f=r-c,l=c*3,i=w=>B(w[c],w[c+1],f),h=w=>B(n.xyz[l+w],n.xyz[l+3+w],f),p=h(0),d=h(1),u=h(2),m=i(n.pitch),g=i(n.yaw),v=-S(g),x=P(g);return{s:e,p:t,ch:o,x:p,y:d,z:u,yaw:g,pitch:m,dx:v,dn:x,dy:S(m),bank:i(n.bank),curvature:i(n.turn),metric:1,width:4.1,grade:100*Math.tan(m),altitude:d+2e3,limit:i(n.limit),line:a,progress:r,remaining:n.size-r,powder:!0,extreme:!0,snow:1,trail:1,surf:0,air:0,water:0,seaReach:0,gallery:0}}gate(e){return{s:e*66+52,lane:0,i:e}}}function mf(s,e,t){const{speed:o,r:a}=s;if(!s.launched)return 0;const n=-9.80665*S(a.pitch),r=(.00312-63e-5*D(70,270,e))*(s.draft?.84:1)*o*o,c=.32*P(a.pitch)+.018*o+.116*J(a.curvature)*o*o,f=.95*e/(83*G(3.4,o)),l=a.limit*B(.96,1.048,D(30,370,e));return s.braking=!!t.brake||o>l+.25,t.brake?-6.8:U(Z(f+n-r-c,(l-o)*2.4),-5.55,5.5)}function gf(s,e){const{guide:t,s:o,speed:a,route:n}=s,r=7.1+1.5*S(.014*o)+.81*S(.051*o),c=t.s-o;t.s=o+U(Be(c,r,.92,e),4.4,11);const f=n.sample(t.s);t.lean=Be(t.lean,U(-f.curvature*a*a*.056,-.613,.613),6.2,e),t.speed=a,t.lane=Be(t.lane,1.25*S(.082*t.s+.71*S(.019*t.s))+.76*P(.031*t.s),2.83,e)}const Ni=new Map,vf=256,is=[147,247,409,619];function xf(s){let e=Ni.get(s);if(e)return e;const t=s+1,o=[];for(const a of[1,2,4]){const n=new Uint16Array(t*t),r=l=>Math.max(a,l-l%a);for(let l=0;l<=s;l++)for(let i=0;i<=s;i++){const h=l*t+i;n[h]=l&&i&&l!==s&&i!==s?r(l)*t+r(i):h}const c=[],f=(l,i,h)=>{l!==i&&l!==h&&i!==h&&c.push(l,i,h)};for(let l=0;l<s;l++)for(let i=0;i<s;i++){const h=l*t+i,p=n[h],d=n[h+1],u=n[h+t],m=n[h+t+1];f(p,d,u),f(u,d,m)}o.push({cells:n,index:new Vc(c,1)})}return Ni.set(s,o),o}function wf(s,e){const{n:t,y:o}=s,a=new Int16Array(o.length*3);for(let n=1;n<t;n++)for(let r=1;r<t;r++){const c=n*(t+1)+r;a[3*c]=o[e[1].cells[c]]-o[c],a[3*c+1]=o[e[2].cells[c]]-o[c],a[3*c+2]=vf/t}return new ve(a,3)}function bf(s,e){const{x:t,z:o,zones:a}=s.userData.survey,n=Math.max(0,Math.abs(e.position.x-t-128)-128),r=Math.max(0,Math.abs(e.position.z-o-128)-128),c=n*n+r*r,f=c>is[3]**2?2:c>is[1]**2?1:0;s.geometry.index!==a[f].index&&s.geometry.setIndex(a[f].index)}const yf=`
  #include <begin_vertex>
  if(meshShift.z>0.){
    vec2 local=mod(position.xz,256.);
    float d=length(position.xz-cameraPosition.xz);
    float first=smoothstep(${is[0]}.,${is[1]}.,d);
    float last=smoothstep(${is[2]}.,${is[3]}.,d);
    vec2 cell=meshShift.z*vec2(2.,4.);
    vec2 stepA=max(-mod(local,cell.x),cell.x-local);
    vec2 stepB=max(-mod(local,cell.y),cell.y-local);
    transformed.xz+=mix(stepA*first,stepB,last);
    transformed.y+=mix(meshShift.x*first,meshShift.y,last)/24.;
  }
  snowPoint=transformed;
  landNormal=normal;
`;class kf{constructor(e){const t=new DataView(e);if(this.x0=t.getInt32(8,!0),this.z0=t.getInt32(12,!0),this.nx=t.getInt32(0,!0),this.nz=t.getInt32(4,!0),this.nx!==38||this.nz!==46)throw Error("Bad relief bounds");this.tiles=[];let o=16;for(let a=0;a<this.nx;a++)for(let n=0;n<this.nz;n++){const r=t.getUint16(o,!0);if(r<8||r>128||r&r-1)throw Error("Bad relief block");const c=new Uint16Array(e,o+2,(r+1)**2);this.tiles.push({x:this.x0+a*256,z:this.z0+n*256,n:r,y:c}),o+=2+c.byteLength}this.trees=new Int16Array(e,o+4,t.getUint32(o,!0)*3)}at(e,t){const o=W((e-this.x0)/256),a=W((t-this.z0)/256),n=this.tiles[this.nz*o+a];if(!n)return-1500;const r=(e-n.x)*n.n/256,c=(t-n.z)*n.n/256,f=W(r),l=W(c),i=f*(n.n+1)+l,h=r-f,p=c-l,d=n.y;return(h+p<1?d[i]*(1-h-p)+d[i+1]*p+d[i+n.n+1]*h:d[i+n.n+2]*(h+p-1)+d[i+1]*(1-h)+d[i+n.n+1]*(1-p))/24-1600}build(e,t){const o=new Map;for(const a of this.tiles){const n=a.n>=64?a:W(a.x/1024)+"/"+W(a.z/1024);o.has(n)||o.set(n,[]),o.get(n).push(a)}this.meshes=[];for(const a of o.values()){const n=a.reduce((u,m)=>u+m.y.length,0),r=new ze,c=new Float32Array(n*3),f=a.reduce((u,m)=>u+m.n*m.n,0),l=a[0].n>=64?xf(a[0].n):null,i=l?null:n>65535?new Uint32Array(f*6):new Uint16Array(f*6);let h=0,p=0;for(const u of a){u.geo=r,u.first=h;const m=u.n+1,g=256/u.n;for(let v=0;v<m;v++)for(let x=0;x<m;x++)c[3*h]=u.x+v*g,c[3*h+1]=u.y[v*m+x]/24-1600,c[3*h+2]=u.z+x*g,!l&&v<u.n&&x<u.n&&(i[p++]=h,i[p++]=h+1,i[p++]=h+m,i[p++]=h+m,i[p++]=h+1,i[p++]=h+m+1),h++}r.setIndex(l?l[0].index:new ve(i,1)),r.setAttribute("position",new ve(c,3)),r.setAttribute("meshShift",l?wf(a[0],l):new ve(new Int16Array(3*n),3)),r.computeVertexNormals(),r.computeBoundingSphere();const d=new Me(r,t);d.receiveShadow=!0,l&&(d.userData.survey={x:a[0].x,z:a[0].z,zones:l}),e.add(d),this.meshes.push(d)}}powder(e,t,o,a){const n=new Re(1/0,1/0),r=new bt(new Float32Array(324),9,9,Dt,vn);a.snowGrid={value:r},a.snowCentre={value:n};const c=new Oo(16,16,192,192).rotateX(-Math.PI*.5),f=new Me(c,ml(t,o,a,!0));f.receiveShadow=!0,f.frustumCulled=!1,f.renderOrder=-2,e.add(f),this.patch={mesh:f,centre:n,grid:r}}updateGrid(e){const{mesh:t,centre:o,grid:a}=this.patch,n=2*Math.round(e.position.x*.5),r=2*Math.round(e.position.z*.5)-4;if(o.x===n&&o.y===r)return;o.set(n,r);const c=a.image.data;for(let f=0;f<9;f++)for(let l=0;l<9;l++){const i=n-8+2*f,h=r-8+2*l,p=this.tiles[W((i-this.x0)/256)*this.nz+W((h-this.z0)/256)];if(!p||p.n!==128){t.visible=!1;return}const d=((i-p.x)*(p.n+1)+h-p.z)*.5,u=(f+9*l)*4,m=p.geo.attributes.normal.array,g=3*(p.first+d);c[u]=m[g],c[u+1]=m[g+1],c[u+2]=m[g+2],c[u+3]=p.y[d]/24-1600}a.needsUpdate=!0,t.visible=!0}range(e){this.patch&&this.updateGrid(e);for(const t of this.meshes)t.userData.survey&&bf(t,e)}}function Sf(s){const e=new Float32Array(16384);let t=0;for(let a=4095;a>=0;a--){const n=a-512;for(;t<s.size-1&&s.xyz[3*(t+1)+2]>n;)t++;const r=U((n-s.xyz[3*t+2])/(s.xyz[3*t+5]-s.xyz[3*t+2]),-5,6),c=U(r);e[a*4]=B(s.xyz[t*3],s.xyz[t*3+3],r),e[a*4+1]=s.start+t+r,e[a*4+2]=Math.cos(B(s.yaw[t],s.yaw[t+1],c)),e[a*4+3]=B(s.turn[t],s.turn[t+1],c)}const o=new bt(e,4096,1,Dt,vn);return o.needsUpdate=!0,o}const ul=`
  float invSlope=min((q.y-p.y)*ref.z,-.02);
  float skew=clamp(1.+invSlope*ref.w*off,.53,1.68);
  float ds=clamp(off*(q.x-p.x)*invSlope/skew,-8.,8.);
  s+=ds;
  off+=.5*ref.w*ds*ds/invSlope;
`,zf=`
  vec2 local=position.xz;
  vec2 grid=local*.5+4.;
  ivec2 ij=ivec2(clamp(floor(grid),vec2(0.),vec2(7.)));
  vec2 f=grid-vec2(ij);
  vec4 a=texelFetch(snowGrid,ij,0);
  vec4 b=texelFetch(snowGrid,ij+ivec2(0,1),0);
  vec4 c=texelFetch(snowGrid,ij+ivec2(1,0),0);
  vec4 d=texelFetch(snowGrid,ij+ivec2(1,1),0);
  // Same two triangles and interpolated normals as the source DEM.
  vec4 raw=f.x+f.y<1.?a*(1.-f.x-f.y)+b*f.y+c*f.x:
    d*(f.x+f.y-1.)+b*(1.-f.x)+c*(1.-f.y);
  vec2 st=local+snowCentre;
  vec2 clip=abs(st-cameraPosition.xz+vec2(.0,4.));
  float blend=1.-smoothstep(4.4,6.96,max(clip.x,clip.y));
  float col=clamp(st.y+512.,0.,4094.999);
  int j=int(col);
  vec4 p=texelFetch(track,ivec2(j,0),0),q=texelFetch(track,ivec2(j+1,0),0);
  vec4 ref=mix(p,q,fract(col));
  float off=(st.x-ref.x)*ref.z;
  float s=ref.y;
  ${ul}
  vec4 path=contactAt(s-station.x);
  vec2 load=path.ga*(1.-smoothstep(vec2(-.66),vec2(.31),s-station));
  // Round off the narrow trough and push the displaced snow into two
  // uneven ridges. Overlapping passes compress only once.
  vec2 churn=textureLod(snowBump,st*.267,5.).xy-.5;
  vec2 wind=textureLod(snowBump,st*.053,2.8).yx-.5;
  // Seed clumps at fixed survey coordinates, never in camera space.
  vec3 grain=fract(floor(st.xyx*12.+.5)*vec3(.1031,.103,.0973));
  grain+=dot(grain,grain.yzx+33.33);
  vec2 chunks=fract((grain.xx+grain.yz)*grain.zy)-.5;
  vec2 trackSide=off-path.rb+.121*churn+.15*wind+.037*chunks;
  vec2 edge=abs(trackSide)-vec2(.117,.146)-abs(ref.w)*1.15;
  vec2 side=sign(trackSide);
  vec2 steering=path.rb-contactAt(s-station.x-.65).rb;
  vec2 pressure=.78-.38*side*clamp(29.*ref.w+steering*2.63,-1.,1.);
  vec2 cut=clamp((edge+.113)/.196,0.,1.);
  vec2 rim=clamp((abs(edge-.109)-.009)/.168,0.,1.);
  vec2 peak=load*pressure*clamp(.082+.23*churn.y-.13*wind+.074*chunks.yx,.035,.139);
  vec2 valley=load*clamp(.071+.069*churn+.042*wind.x+.015*chunks,.052,.086);
  vec2 lift=peak*(1.-smoothstep(vec2(0.),vec2(1.),rim));
  vec2 depth=valley*(1.-smoothstep(vec2(0.),vec2(1.),cut));
  vec3 eroded=textureLod(windRelief,st*.09765,2.83).rgb-.5;
  vec2 scallop=textureLod(windRelief,st.yx*.29,3.73).xy-.5;
  float rimHeight=max(lift.x,lift.y);
  float packed=max(depth.x,depth.y);
  float exposed=1.-smoothstep(.003,.077,packed);
  float height=.086+.064*wind.x+.034*churn.x+rimHeight-packed;
  height+=exposed*(.116*eroded.z+.033*scallop.x);
  float top=raw.w+blend*max(.003,height)-.003*(1.-blend);
  vec3 transformed=vec3(st.x,top,st.y);
  vec2 gradient=6.*(valley*cut*(1.-cut)/.196-peak*rim*(1.-rim)*sign(edge-.109)/.168);
  float slope=clamp(dot(gradient,side)*.45,-.47,.47);
  vec3 across=vec3(1.,.0,p.x-q.x)*ref.z;
  snowPoint=transformed;landNormal=normalize(raw.xyz-across*slope*blend);
`,Mf=`
  vec3 worldP=snowPoint;
  vec2 st=worldP.xz;
  vec2 geoUV=(st.yx+vec2(7200.,5000.))/vec2(12000.,10000.);
  vec3 coeff=texture2D(silva,geoUV).rgb;
  float dist=length(worldP-cameraPosition);
  float viewNear=1.-smoothstep(15.,79.,dist);
  float closeFade=1.-smoothstep(7.,31.,dist);
  vec2 ns=(coeff.yz*255.-128.)/125.;
  vec3 nBaked=normalize(vec3(ns.x,sqrt(max(.006,1.-dot(ns,ns))),ns.y));
  vec3 n=mix(nBaked,normalize(landNormal),viewNear*.912);
  vec2 drift=texture2D(snowBump,st*.014).rg-.5;
  vec3 bulk=texture2D(granite,st*.013+drift*.091).rgb;
  float shape=texture2D(granite,st*.043+bulk.xy*.15).r;
  float crust=texture2D(granite,st*.00115).g;
  float wind=texture2D(ice,vec2(st.x*.034,st.y*.018)+bulk.yx*.276).g;
  vec3 detail=texture2D(snowBump,st*.212+drift*.124).xyz*2.-1.;
  vec3 crystals=texture2D(snowBump,st.yx*1.242).xyz*2.-1.;
  float frost=texture2D(ice,st*.92).r;
  vec2 dents=(detail.xy*.208+crystals.yx*.166)*viewNear;
  vec3 brown=texture2D(granite,vec2(st.x*.081+st.y*.03,worldP.y*.086)).rgb;
  float slope=1.-n.y;
  float shale=smoothstep(.221,.476,slope+.28*(.31-bulk.g)+.267*(.258-shape)+.18*drift.y);
  shale*=1.-viewNear;
  float rock=mix(.79,.054+.358*shape+.25*bulk.b+.174*brown.r,shale);
  float wood=smoothstep(.07,.812,coeff.x*1.12+.12*drift.x);
  wood*=.43+.57*smoothstep(24.,440.,dist);
  float shadow=1.-wood*clamp(.83+.19*drift.y-.25*shape,0.,1.);
  // Separate overcast contact, cast silhouettes, tracks in the village
  // and snow cover below the houses. Do not tint the snow under a roof
  // with the tree survey colour.
  vec4 foothold=texture2D(footing,localUV(st));
  vec4 skyLight=texture2D(reliefLight,skyUV(st));
  shadow=mix(shadow,1.,foothold.a*.93);
  shadow*=1.-.602*foothold.r;
  float valleyLane=foothold.b*(.74+.32*wind);
  shadow*=1.-.27*valleyLane;
  float highSun=skyLight.r*(1.-.789*foothold.g);
  float overcast=mix(.626,1.16,skyLight.g)*mix(.728,1.197,skyLight.b);
  float dapple=mix(.73,1.095,broadLight);
  float distant=smoothstep(55.,693.,dist);
  shadow*=mix(1.,overcast,.353+.57*distant);
  shadow*=mix(1.,dapple,.683-.06*storm);
  float weathering=.856+.114*crust+.116*bulk.g+.085*wind+.096*shape;
  float textureFine=1.+viewNear*(.18*(frost-.54)+.161*(wind-.56)+.106*detail.r+.076*drift.y);
  // Wind-formed ridges at 1 cm spacing and a coarser layer turned
  // across the slope. The derivatives and height are filtered together.
  vec3 packedFine=texture2D(windRelief,st*.09765).rgb-.5;
  vec3 cornice=texture2D(windRelief,st.yx*.0213+bulk.xy*.097).rgb-.5;
  float exposure=.6+.57*skyLight.a+.34*shape;
  float cover=1.-smoothstep(76.,227.,dist);
  vec2 facets=packedFine.rg*(.592+.19*exposure)+cornice.gr*.326*exposure;
  dents+=facets*cover;
  float driftHeight=(packedFine.b*viewNear+.916*cornice.b)*cover;
  float freshet=dot(facets,vec2(-.94,-.519))*cover;
  float trailTone=1.+.183*driftHeight+.195*freshet*storm;
  // Layer wind-packed snow, choppy ridges, and finer ripples. Preserve
  // crests in soft light where a diffuse response alone would wash out.
  float sastrugi=texture2D(granite,st*.217+drift*.217).g;
  vec2 flake=(texture2D(snowBump,st*.059+bulk.gb*.223).xy-.5)*2.;
  float rough=smoothstep(.09,.45,shape+.11*drift.x);
  float pocket=smoothstep(.03,.39,sastrugi-.16*detail.x);
  trailTone*=1.-(.258-.16*wind)*rough*viewNear*(.78+.51*flake.x);
  trailTone+=viewNear*(.156*(sastrugi-.24)+.135*(pocket-.56)+.048*flake.y);
  // Raised, irregular snow on the outside of old ski tracks. A fresh, deeper
  // trench is cut only as far as the front rider has actually travelled.
  if(dist<118.){
    float col=clamp(st.y+512.,0.,4094.999);
    int j=int(col);
    vec4 p=texelFetch(track,ivec2(j,0),0),q=texelFetch(track,ivec2(j+1,0),0);
    vec4 ref=mix(p,q,fract(col));
    float off=(st.x-ref.x)*ref.z;
    float s=ref.y;
    vec2 old=vec2(off-3.7*sin(.062*s+1.7*sin(.019*s))-3.7,
                  off-5.4*sin(.052*s+.716*sin(.031*s))+.8);
    old+=.094*drift+.091*detail.xy+.178*flake+.06*packedFine.rg;
    vec2 split=vec2(.225,.218)+.043*sin(s*vec2(.172,.14)+vec2(.48,4.17));
    float pairs=min(abs(abs(old.x)-split.x),abs(abs(old.y)-split.y));
    float mottle=smoothstep(-.61,.187,sin(.027*s)-.27);
    float aa=min(.132,length(fwidth(st))*.34);
    float rut=(1.-smoothstep(.031,.137+aa,pairs))*mix(.18,.579,mottle);
    float oldRim=1.-smoothstep(.011,.061+aa*.63,abs(pairs-.162));
    float fading=1.-smoothstep(54.,115.,dist);
    trailTone+=(-.338*rut+.088*oldRim)*fading*(1.-.61*smoothstep(.03,.131,aa));
    // Wide powder turns compress the soft layer. Side lobes catch the
    // sky around a track and persist through several short turns.
    vec2 line=vec2(off+1.45+3.86*sin(.0601*s+.46*sin(.019*s)),
                   off-2.81-2.82*cos(.049*s+.31*cos(.029*s)));
    line+=.084*detail.xy+.113*flake;
    vec2 fresnel=smoothstep(vec2(.01),vec2(.37),abs(line));
    vec2 crestShape=1.-smoothstep(vec2(.047),vec2(.29),abs(abs(line)-.49));
    vec2 compacted=(1.-fresnel)*(.92+.21*pocket);
    vec2 age=.13+.87*smoothstep(vec2(-.7),vec2(.89),sin(.022*s+vec2(1.6,4.6))+.134*flake);
    vec2 across=2.*smoothstep(vec2(-.14),vec2(.14),line)-1.;
    vec2 heel=across*crestShape;
    trailTone+=dot(age,-.201*compacted+.096*crestShape+.103*heel)*fading;
    // A partial, swept edge collects jagged bits of older snow.
    trailTone+=viewNear*dot(age,crestShape)*(.142*packedFine.g+.158*cornice.b);
    dents.x+=dot(age,across*(.301*compacted+.14*crestShape))*viewNear;
    if(dist<34.){
      // A lateral offset also moves the rider along the z-axis. Project
      // back onto the slope before reading quarter-metre contact history.
      ${ul}
      vec4 trail=contactAt(s-station.x);
      vec2 along=s-station;
      vec2 under=1.-smoothstep(vec2(.048),vec2(1.),along*along*.661+(off-lane)*(off-lane)*3.19);
      shadow*=1.-max(under.x,under.y)*.239;
      shadow*=1.-powderShade(st)*(1.-.27*storm);
      vec2 delta=off-trail.rb+drift*.117+.105*detail.xy+flake*.095;
      vec2 cut=trail.ga*(vec2(1.)-smoothstep(vec2(-.53),vec2(.16),s-station));
      vec2 halfWidth=vec2(.111,.138)+.08*abs(crystals.xy)+abs(ref.w)*1.21;
      vec2 edge=abs(delta)-halfWidth;
      vec2 trough=1.-smoothstep(vec2(-.113),vec2(.068),edge);
      vec2 crest=1.-smoothstep(vec2(.006),vec2(.127),abs(edge-.106));
      vec2 sunward=(2.*smoothstep(vec2(-.071),vec2(.071),delta)-1.)*exp(-abs(edge)*8.);
      // Crossed trenches compress once. The cut remains blue-grey under
      // diffuse skylight while the displaced crystals catch both rims.
      vec2 groove=cut*trough,bead=cut*crest;
      float compressed=max(groove.x,groove.y);
      float churned=max(bead.x,bead.y);
      trailTone+=(-.215*compressed+(.172+.158*packedFine.r)*churned+.101*dot(cut,sunward))*closeFade;
      dents-=facets*compressed*.64;
      dents+=vec2(1.,p.x-q.x)*ref.z*dot(sunward,cut)*.124*closeFade;
      // Leave faint staggered tread blocks in the compressed base. Drop
      // the relief before it can flicker below the sampling interval.
      vec2 tread=s*10.9+abs(delta)*5.2;
      vec2 visible=1.-smoothstep(vec2(.128),vec2(.371),fwidth(tread));
      vec2 pressed=visible*cut*(1.-smoothstep(vec2(.039),vec2(.081),abs(delta)));
      vec2 prints=pressed*(smoothstep(vec2(-.181),vec2(.48),cos(tread*6.2832))-.41);
      trailTone-=(.083+.079*pocket)*dot(prints,vec2(1.));
    }
  }
  n=normalize(n+vec3(dents.x,0.,dents.y));
  vec3 iceTone=mix(vec3(.867,.921,1.023),vec3(.895,.948,1.043),storm);
  float occl=clamp(1.+.485*(n.y-.849)+.156*n.x+.128*n.z,.66,1.09);
  diffuseColor.rgb=iceTone*weathering*textureFine*rock*shadow*max(.25,trailTone)*occl;
`;function ml(s,e,t,o=!1){const a=new le({roughness:.882,metalness:0});return a.onBeforeCompile=n=>{Object.assign(n.uniforms,t,{silva:{value:s.silva},granite:{value:s.rock},ice:{value:s.ice},snowBump:{value:s.frost},storm:e.storm,reliefLight:{value:s.reliefLight},windRelief:{value:s.sastrugi},windClock:e.now});const r=`varying vec3 snowPoint,landNormal; varying float broadLight;
`+xn,c=o?_a+`uniform sampler2D snowGrid,track,snowBump,windRelief;
      uniform vec2 station,snowCentre;
    `:`attribute vec3 meshShift;
`;n.vertexShader=r+`uniform float windClock;
`+c+n.vertexShader.replace("#include <begin_vertex>",(o?zf:yf)+`
broadLight=cloudLight(snowPoint,windClock);`),n.fragmentShader=r+_a+ol+`uniform sampler2D silva,ice,granite,snowBump,track,footing,windRelief,reliefLight;
      uniform float storm; uniform vec2 station,lane;
    `+n.fragmentShader.replace("#include <map_fragment>",Mf).replace("#include <normal_fragment_maps>","normal=normalize(mat3(viewMatrix)*n);").replace("#include <fog_fragment>",`
        #include <fog_fragment>
        #ifdef USE_FOG
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(4060.,6570.,dist));
        #endif
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float direct=highSun*mix(.712,1.121,broadLight);
        reflectedLight.directDiffuse*=mix(.087,1.,direct);
        reflectedLight.directSpecular*=direct*.651;
        reflectedLight.indirectDiffuse*=.767+.262*skyLight.g-.125*foothold.g;
        reflectedLight.indirectDiffuse*=mix(vec3(1.201,1.138,1.027),vec3(1.),storm);
      `),o||Wr(n,e,"snowPoint")},a.customProgramCacheKey=()=>o?"verbier-powder":"verbier-snow",a}function Cf(){const s=be(371),e=[],t=[],o=10,a=[[-2.2,.703],[-.398,1.027],[.221,.946],[.519,.811],[.658,.897],[.831,.771],[.986,.415],[1.05,.074]],n=Array.from({length:o},(f,l)=>{const i=(l+s()*.39)*K/o;return[P(i),S(i),.848+.262*s(),s()-.5]});for(let f=0;f<a.length;f++){const[l,i]=a[f];for(let h=0;h<o;h++){const[p,d,u,m]=n[h],g=D(.455,.903,l),v=i*u*(1+(.14*s()-.068)*(1-g)),x=l+m*.253*(1-g)+.089*p+.054*d;if(e.push(p*v+.119*x,x,d*v-.14*x),f>0){const w=f*o+h,b=f*o+(h+1)%o;t.push(w-o,w,b-o,b-o,w,b)}}}const r=o*(a.length-1);for(let f=1;f<o-1;f++)t.push(r,r+f+1,r+f,0,f,f+1);const c=new ze;return c.setAttribute("position",new Se(e,3)),c.setIndex(t),c.computeVertexNormals(),c}function Df(s,e){const t=new le({map:s.rock,roughness:.936});return t.customProgramCacheKey=()=>"verbier-ledge",t.onBeforeCompile=o=>{o.uniforms.reliefLight={value:s.reliefLight},o.uniforms.sastrugi={value:s.sastrugi},o.uniforms.windClock=e.now,o.uniforms.storm=e.storm;const a=`varying vec3 bed,top; varying vec3 crevice; varying float diffuseSky;
`;o.vertexShader=a+xn+`
      uniform sampler2D reliefLight;
      uniform float windClock;
    `+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 base=instanceMatrix[3].xyz;
      float dist=distance(base,cameraPosition);
      transformed.y-=1.911*smoothstep(375.,677.,dist);
      bed=(instanceMatrix*vec4(transformed,1.)).xyz;
      top=position;
      vec3 horizon=textureLod(reliefLight,skyUV(base.xz),0.).rgb;
      crevice=instanceColor;
      diffuseSky=.44+.38*horizon.y+.083*horizon.x+.21*cloudLight(base,windClock);
    `),o.fragmentShader=a+`
      uniform sampler2D sastrugi;
      uniform float storm;
    `+o.fragmentShader.replace("#include <map_fragment>",`
      vec3 slopes=normalize(cross(dFdx(bed),dFdy(bed)));
      vec3 weights=slopes*slopes;
      vec3 pos=bed*vec3(.149,.224,.116);
      pos.y+=.165*pos.x+.227*pos.z;
      vec3 t=texture2D(map,pos.zy).rgb*weights.x+
             texture2D(map,pos.xz).rgb*weights.y+
             texture2D(map,pos.xy).rgb*weights.z;
      float mineral=dot(t,vec3(.261,.526,.213));
      vec3 grains=texture2D(sastrugi,bed.xz*.24+top.y*.036).rgb-.5;
      float basket=top.y-.066*top.x+.022*top.z;
      float bedHeight=basket+grains.b*.196+.22*mineral+.241*max(.0,slopes.y);
      float snow=smoothstep(.526,.794,bedHeight+crevice.g);
      float occlusion=mix(.27,1.,smoothstep(-.57,.61,basket));
      vec3 stone=mix(t,vec3(.808,.832,.904)*mineral,.646)*(.72+.59*crevice.x);
      stone*=1.-.374*smoothstep(.21,.55,basket);
      vec3 ice=vec3(.578,.64,.724)*(.87+.263*grains.z-.204*grains.x+.121*crevice.b);
      diffuseColor.rgb=mix(stone,ice,snow)*diffuseSky*occlusion;
    `).replace("#include <color_fragment>","").replace("#include <normal_fragment_maps>",`
        vec3 exposed=mat3(viewMatrix)*slopes;
        vec3 powder=normal+mat3(viewMatrix)*vec3(grains.x*.426,.0,grains.y*.412);
        normal=normalize(mix(exposed,powder,.173+.827*snow));
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse+=vec3(.008,.012,.016)*snow*storm;
      `),Wr(o,e,"bed")},t}class Tf{constructor(e,t,o,a,n,r,c){const f=Cf(),l=Df(r,c),i=new Map,h=be(47212),p=new ro,d=(u,m,g,v,x)=>{const w=t.at(u,m),b=g*(.934+.192*h()),y=g*(.66+.418*h()),k=g*(.713+.672*h());if(n.onPath(u,m,7.2+1.76*G(b,y))||n.inside(u,m))return;const z=(t.at(u+g,m)-t.at(u-g,m))/(g*2),M=(t.at(u,m+g)-t.at(u,m-g))/(g*2),C=Math.min(Math.hypot(z,M),1.71),R=Z(.826,.532+.24*h()+.107*C);p.position.set(u,w-R*k,m),p.rotation.set(.126*U(M,-1,1),v,-.047+.107*U(z,-1,1)),p.scale.set(b,k,y),p.updateMatrix();const A=W(u/178)*1024+W(m/178);i.has(A)||i.set(A,[]);const F=x?.07+.173*h():-.581+.401*h();i.get(A).push([p.matrix.clone(),new $e(h(),F,h())]),a.patch(u,m,2.01*g+1.54,168),k>2&&a.cast(u,m,w,k*(1-R),g*.83)};for(const u of o.arcs)for(let m=8;m<u.size;m+=9){const g=o.sample(u.start+m),v=D(133,456,g.y),x=.5+.5*S(.069*g.x-.019*g.z+1.49*P(.029*g.x+.044*g.z));if(h()>.051+v*(.272+.569*x))continue;const w=h()<.5?-1:1,b=8.31+h()**1.32*(23+71*v),y=g.x+w*g.dn*b,k=g.z+w*g.dx*b,z=Z((b-6)*.343,1.28+h()**1.41*(1.41+v*7.1)),M=.8*S(.02*y-.01*k)+.48,C=b<17||h()>.613*v,R=3+W(6*h());for(let A=0;A<R;A++){const F=((A-2)*.581+h()-.5)*z,T=(h()-.5)*z*2.83,V=z*(1-.707*A/R)*(.368+.84*h());d(y+F*P(M)-T*S(M),k+F*S(M)+T*P(M),V,M+.94*h(),C&&h()>.182)}}this.meshes=[];for(const u of i.values()){const m=new Tt(f,l,u.length);u.forEach(([g,v],x)=>{m.setMatrixAt(x,g),m.setColorAt(x,v)}),m.computeBoundingSphere(),m.receiveShadow=!0,this.meshes.push(m),e.add(m)}}update(e){for(const t of this.meshes){const o=t.boundingSphere,a=o.center.distanceTo(e.position)-o.radius;t.visible=a<684,t.castShadow=a<72}}}const Af=new Ce(0,1,0);function Rf(s,e,t,o,a,n,r){const c=[],f=[],l=new Map,i=be(7316),h=new ro,p=new Ce,d=(v,x)=>new Ce(v,e.at(v,x),x);for(const v of o){const{x,z:w,width:b,height:y,angle:k,depth:z,kind:M,y:C}=v,R=P(k),A=S(k),F=(O,X)=>d(x+R*O+A*X,w+R*X-A*O),T=O=>!t.inside(O.x,O.z)&&!t.onPath(O.x,O.z,15);if(i()<.65){const O=1+W(3.1*i()),X=(i()>.5?1:-1)*(13.7+i()*8.71),se=(i()-.5)*23;for(let ie=0;ie<O;ie++){const ue=F(X*b+(i()-.5)*8,se+(i()-.5)*13);T(ue)&&c.push([ue,2.9+i()**.93*8.87])}}if(!t.onPath(x,w,221))continue;if(i()<.346){const O=11.6+M%2*2.22,X=6.4+2.32*(M%3),se=F(O*.29*b,-14.8*.31*z);se.y=C+(X+2.96)*y,f.push(se)}const V=i()>.5?-1:1,L=13.9*b,N=V*(9.7*z+5.8),Q=F(-L,N),Y=F(L,N);if(!T(Q)||!T(Y))continue;for(let O=-7;O<=7;O++){const X=F(L*O/7,N+.96*V+.51*P(.43*O));a.patch(X.x,X.z,4.8,144,2),a.patch(X.x,X.z,11.7,235,3)}if(i()<.317)continue;const I=W(x/412)*64+W(w/412);l.has(I)||l.set(I,[]);const _=l.get(I),$=(O,X,se,ie,ue)=>{p.subVectors(X,O),h.scale.set(se,p.length(),ie),h.quaternion.setFromUnitVectors(Af,p.normalize()),h.position.lerpVectors(O,X,.5),h.updateMatrix(),_.push([h.matrix.clone(),new $e(ue)])};let ee;for(let O=-4;O<=4;O++){const X=F(L*O/4,N);if(!T(X)||O===0){ee=void 0;continue}const se=X.clone();se.y+=1.16+i()*.31;const ie=X.clone();if(ie.y-=.43,$(ie,se,.149,.136,5391161),a.patch(X.x,X.z,2.57,133),ee&&ee.distanceTo(X)<5.8){const ue=ee.clone(),me=X.clone();ue.y+=.531,me.y+=.531,$(ue,me,.121,.119,6836029),ue.y+=.46,me.y+=.46,$(ue,me,.159,.188,5850680),ue.y+=.109,me.y+=.109,$(ue,me,.183,.088,15134197)}ee=X}}const u=new le({roughness:.972}),m=new Wo,g=[];for(const v of l.values()){if(!v.length)continue;const x=new Tt(m,u,v.length);v.forEach(([w,b],y)=>{x.setMatrixAt(y,w),x.setColorAt(y,b)}),x.computeBoundingSphere(),x.receiveShadow=!0,x.visible=!1,s.add(x),g.push(x)}return f.length&&s.add(Ff(f,n,r)),{trees:c,update(v){for(const x of g){const w=x.boundingSphere,b=v.position.distanceTo(w.center)-w.radius;x.visible=b<246,x.castShadow=b<57}}}}function Ff(s,e,t){const o=new Oo(1,1,2,8),a=new Qe({transparent:!0,depthWrite:!1,side:ce,uniforms:{plume:{value:e.plume},now:t.now,storm:t.storm},vertexShader:`
      uniform float now,storm;
      varying vec4 stream;
      void main(){
        vec3 root=instanceMatrix[3].xyz;
        float seed=fract(dot(root.xz,vec2(.187,.372)));
        float h=uv.y;
        float lift=4.7+5.3*seed;
        vec3 p=root+vec3(.294+.24*h,1.,.12)*lift*h;
        p.x+=h*sin(h*7.-now*.78+seed*17.73)*.7;
        vec4 v=viewMatrix*vec4(p,1.);
        v.x+=(uv.x-.5)*(.85+h*6.77);
        float fade=1.-smoothstep(155.,263.,length(v.xyz));
        stream=vec4(uv,seed,fade*(.156+.136*storm));
        gl_Position=projectionMatrix*v;
      }`,fragmentShader:`
      uniform sampler2D plume;
      uniform float now;
      varying vec4 stream;
      void main(){
        float y=stream.y;
        vec2 uv=stream.xy*vec2(.381,.824)+vec2(stream.z,-.174*now);
        vec3 ash=texture2D(plume,uv).rgb;
        float x=abs(stream.x-.5+(ash.g-.5)*.372);
        float density=(1.-smoothstep(.067,.48,x))*smoothstep(.0,.12,y)*(1.-smoothstep(.2,1.,y));
        gl_FragColor=vec4(.623,.697,.787,density*stream.w*(.39+ash.r));
      }`}),n=new Tt(o,a,s.length),r=new zs;return s.forEach((c,f)=>n.setMatrixAt(f,r.makeTranslation(c.x,c.y,c.z))),n.renderOrder=34,n.computeBoundingSphere(),n.boundingSphere.radius+=19,n}function Pf(s,e){return new Qe({uniforms:{map:{value:s.fir},storm:e.storm,now:e.now,sun:e.sun,reliefLight:{value:s.reliefLight},msaa:{value:1}},side:ce,vertexColors:!0,alphaToCoverage:!0,vertexShader:`
      varying vec2 tex;
      varying vec4 shade;
      varying float farTree;
      varying float range;
      uniform float now;
      uniform vec3 sun;
      uniform sampler2D reliefLight;
      varying vec3 woodLight;
      ${xn}
      ${el}
      varying float airDepth;
      void main(){
        vec3 base=instanceMatrix[3].xyz;
        float seed=fract(base.x*.721+base.z*.263);
        tex=uv;
        if(tex.x<.21)tex.x+=.2*floor(seed*4.);
        vec3 local=(instanceMatrix*vec4(position,1.)).xyz;
        float sizeY=length(instanceMatrix[1].xyz);
        float h=clamp((local.y-base.y)/sizeY,0.,1.);
        float wind=sin(now*1.73+.140*base.x+.23*base.z);
        local.x+=(.026*wind+.013*sin(now*4.11+local.z))*(h*h)*sizeY*.30;
        vec3 direction=normalize(mat3(instanceMatrix)*normal);
        float key=max(0.,dot(direction,sun));
        float twig=step(.8,uv.x);
        vec3 aperture=textureLod(reliefLight,skyUV(base.xz),0.).rgb;
        float cloud=cloudLight(base,now);
        float drift=.5+.5*sin(.048*base.x+.062*base.z+wind*.017);
        float ao=mix(.32,1.,h)*mix(.716,1.113,seed);
        float sunlit=key*mix(.63,1.13,cloud)*aperture.r;
        woodLight=vec3(aperture.g*.67+.33*aperture.b,cloud,drift);
        shade=vec4(ao,sunlit,twig,seed);
        vec4 eye=viewMatrix*vec4(local,1.);
        range=length(eye.xyz);
        airDepth=valleyPath(local,cameraPosition,now);
        farTree=smoothstep(366.,977.,range);
        gl_Position=projectionMatrix*eye;
      }`,fragmentShader:`
      varying vec2 tex;
      varying vec4 shade;
      varying float farTree;
      varying float range;
      uniform sampler2D map;
      uniform float storm,msaa;
      ${tl}
      varying float airDepth;
      varying vec3 woodLight;
      void main(){
        vec4 m=texture2D(map,tex);
        // Dissolve the close branch cards before their instance group
        // changes LOD. MSAA resolves fractional coverage on thin needles.
        float threshold=.295+farTree*.681+shade.z*.83*smoothstep(29.,54.,range);
        float margin=clamp(fwidth(m.a)*.68,.023,.225)*msaa;
        float coverage=smoothstep(threshold-margin-.001,threshold+margin+.001,m.a);
        if(coverage<.084)discard;
        // The texture stores premultiplied snow density. Restore part of
        // the lost light on thin branch tips and allow canopy variation.
        float detail=mix(1.,inversesqrt(max(.36,m.a)),.39);
        float b=m.r*detail;
        float deposit=.587*shade.w+.413*woodLight.z;
        float ice=m.g*detail*1.15+.255*deposit+.041*storm;
        float snow=smoothstep(.437,.852,ice)*(.153+.823*shade.x+.068*storm);
        vec3 leaves=mix(vec3(.016,.032,.035),vec3(.077,.049,.036),m.b);
        vec3 pine=leaves*(.314+b*b*1.17);
        vec3 drift=vec3(.424,.507,.634)*(.326+b*.71);
        vec3 coat=mix(pine,drift,snow);
        vec3 overcast=coat*(.412+.397*shade.x+.216*shade.y+.078*shade.z);
        vec3 clear=coat*vec3(.78,.902,1.16)*(.61+.31*shade.x)+
          mix(pine,vec3(1.21,1.095,.997)*(.49+b*.63),snow)*shade.y;
        vec3 c=mix(clear,overcast,storm);
        c*=mix(.55,1.18,woodLight.x)*mix(.842,1.117,woodLight.y);
        c+=vec3(.013,.019,.024)*shade.x*(.42+.82*woodLight.z);
        // Let distant crowns join the survey canopy before culling.
        c=mix(c,vec3(.075,.096,.137),farTree*.527);
        vec3 fog=mix(vec3(.682,.84,1.08),vec3(.216,.24,.302),storm);
        float f=1.-exp(-range*range*mix(.00000007,.00000027,storm)-storm*range*.000088);
        c=groundCloud(c,airDepth,storm);
        gl_FragColor=vec4(mix(c,fog,f),coverage);
      }`})}function Uf(s){const o=new Uint8Array(9437184);function a(c,f,l,i,h=0){const p=(c+2048)*.375-.5,d=(f+1280)*.375-.5,u=l*.375;if(!(p<u||p>=1536-u||d<u||d>=1536-u))for(let m=Math.ceil(d-u);m<=d+u;m++)for(let g=Math.ceil(p-u);g<=p+u;g++){const v=1-((m-d)**2+(g-p)**2)/(u*u);if(v>0){const x=(m*1536+g)*4+h;o[x]=G(o[x],v*v*i)}}}function n(c,f,l,i,h,p=!1){const d=U(i/(.73+U((s.at(c+10,f+5)-l)*.1,-.428,1)),1,57),u=Math.ceil(d/(p?5.2:2.79));for(let m=0;m<=u;m++){const g=m/u,v=p?h:h*(1-.63*g)+1.6;a(c+g*d,f+.5*g*d,v,(p?251:237)*(1-.28*g*g),1)}}const r=new bt(o,1536,1536,Dt);return r.generateMipmaps=!0,r.minFilter=wo,r.magFilter=st,r.needsUpdate=!0,{patch:a,cast:n,texture:r}}const Fs=(s,e)=>s*4096+e;function Ef(s,e,t,o,a,n){const r=new Map,c=new Set,f=[],l=(g,v)=>Fs(W(g/44),W(v/44));for(const{xyz:g}of t.arcs)for(let v=0;v<g.length;v+=12){const x=g[v],w=g[v+2],b=l(x,w);r.has(b)||r.set(b,[]),r.get(b).push([x,w])}function i(g,v,x=44){const w=l(g,v),b=Math.ceil(x/44);for(let y=-b;y<=b;y++)for(let k=-b;k<=b;k++)if(r.get(w+Fs(y,k))?.some(([M,C])=>(M-g)**2+(C-v)**2<x*x))return!0;return!1}const h=new Map;for(let g=0;g<e.trees.length;g+=3){const v=l(e.trees[g]*.1,e.trees[g+1]*.1);h.set(v,(h.get(v)||0)+1)}const p=be(78531);function d(g,v,x,w,b){const y=e.at(g,v);if(y>-128&&h.get(l(g,v))>14||i(g,v)||J(e.at(g+10*w,v)-y)>6.14*w||J(e.at(g,v+10*w)-y)>6.24*w)return;for(let A=-1;A<=1;A+=2)for(let F=-1;F<=1;F+=2){const T=(7*A*P(x)+8*F*S(x))*w,V=(-7*A*S(x)+8*F*P(x))*w,L=e.at(g+T,v+V)-y;if(L<-7.3*b||L>5.55*b)return}const k=Math.ceil(10.24*w/5),z=W(g/5),M=W(v/5);for(let A=-k;A<=k;A++)for(let F=-k;F<=k;F++)if(c.has(Fs(z+A,M+F)))return;for(let A=-k;A<=k;A++)for(let F=-k;F<=k;F++)c.add(Fs(z+A,M+F));let C=W(p()*4);C===2&&f.some(A=>A.kind===C&&(g-A.x)**2+(v-A.z)**2<49**2)&&(C=he(g+v)>.5?0:3);const R=C===2?.821*b:b;f.push({x:g,y,z:v,kind:C,angle:x,width:w,height:R,depth:w*(.83+.36*p())})}for(let g=-34;g<=39;g++)for(let v=-30;v<=29;v++){const x=g*28+16*(p()-.5),w=v*36-570+42*S(g*.18)+12*(p()-.5),b=e.at(x,w),y=Math.hypot((x-170)*.79,w+617),k=S(.057*x+.828*S(.0087*w))+.711*P(.061*w-.019*x);if(b<-695||b>-132||k<-.92||y>1040||w>332||p()>.881-.284*U(y/873))continue;const z=.764+.63*p();d(x,w,.24*S(g*.17)-.125+.31*(p()-.5),z,z*(.772+.593*p()))}const u=[[44,920,6,3,-.28],[317,758,5,3,.46],[-237,644,5,4,.16],[-75,517,3,4,-.28],[612,1350,3,2,.61],[-471,1320,4,3,-.67],[182,1490,3,1,.48],[64,1190,2,2,-.415],[-512,812,3,1,.29]];for(const[g,v,x,w,b]of u)for(let y=-x;y<=x;y++)for(let k=-w;k<=w;k++){if((y/x)**2+(k/w)**2>1.24||p()<.242)continue;const z=(y+.35*p())*32,M=(k+.27*p())*38+18*S(.41*y),C=g+z*P(b)+M*S(b),R=v-z*S(b)+M*P(b),A=.654+.501*p();d(C,R,b+.38*(p()-.5),A,A*(.741+.416*p()))}for(let g=-4;g<=6;g++)for(let v=-791;v<1091;v+=2){const x=g*108-557+42*S(.18*v/28)+7*S(.0082*v+g);Math.hypot((v-170)*.79,x+617)>903||i(v,x)||(o.patch(v,x,9.6,222,2),o.patch(v,x,24,205,3))}for(const{x:g,y:v,z:x,width:w,height:b}of f)o.patch(g,x,21.6*w,245),o.patch(g,x,38.4*w,255,3),o.cast(g,x,v,b*9.85,17*w,!0);const m=new rl(s,{value:1},f,{art:a,light:n});return m.onPath=i,m.inside=(g,v)=>c.has(Fs(W(g/5),W(v/5))),m.yards=Rf(s,e,m,f,o,a,n),m}class Vf{constructor(e,t,o,a,n){const r=t.trees,c=new Map,f=144,l=Pf(o,a),i=vs(),h=vs(!0),p=new ro;this.groups=[];const d=$c(o.fir,a,!0);l.map=o.fir,this.contact=Uf(t),this.town=Ef(e,t,n,this.contact,o,a);const u=be(91984);for(let g=0;g<r.length;g+=3){const v=r[g]*.1,x=r[g+1]*.1,w=t.at(v,x);if(w<-448&&x<108||this.town.inside(v,x))continue;const b=W(v/f)*100+W(x/f);c.has(b)||c.set(b,[]);const y=.475+.62*(1-D(-322,384,w)),k=(9.5+u()**.744*18.73)*y*(.689+.39*r[g+2]/255);this.contact.patch(v+k*.046,x+k*.022,2.3+k*.43,206),this.contact.cast(v,x,w,k*.91,k*.313),p.position.set(v,w-.05*k-.36,x),p.rotation.set((u()-.5)*.091,u()*K,(u()-.5)*.134);const z=k*(.766+.586*u());p.scale.set(z,k,z),p.updateMatrix(),c.get(b).push(p.matrix.clone())}const m=be(14987);for(const g of n.arcs){const v=g.xyz;for(let x=0;x<g.size;x+=3){const w=v[x*3],b=v[x*3+2],y=v[x*3+1],k=m()>.5?1:-1,z=.4*P(.049*w+.111*b)+.6*S(.067*w-.027*b);if(y>355||m()>.159+z*.432)continue;const M=9.55+m()**1.2*24,C=w+M*k*P(g.yaw[x]),R=b-M*k*S(g.yaw[x]),A=2+W(m()*4);for(let F=0;F<A;F++){const T=C+11*(m()-.5),V=R+13*(m()-.5);if(this.town.onPath(T,V,8)||this.town.inside(T,V))continue;const L=t.at(T,V),N=(1.74+m()**1.66*6.17)*(.65+.406*D(301,51,L)),Q=N*(.84+m()*.71);p.position.set(T,L-.138*N-.22,V),p.rotation.set((m()-.5)*.14,m()*K,(m()-.5)*.205),p.scale.set(Q,N,Q),p.updateMatrix();const Y=W(T/f)*100+W(V/f);c.has(Y)||c.set(Y,[]),c.get(Y).push(p.matrix.clone()),this.contact.patch(T,V,1.9+N*.5,153),this.contact.cast(T,V,L,N*.865,Q*.364)}}}for(const[g,v]of this.town.yards.trees){const{x,y:w,z:b}=g,y=W(x/f)*100+W(b/f),k=v*(.818+.427*m());p.position.set(x,w-.109*v,b),p.rotation.set(.031*m(),m()*K,.087*(m()-.5)),p.scale.set(k,v,k),p.updateMatrix(),c.has(y)||c.set(y,[]),c.get(y).push(p.matrix.clone()),this.contact.patch(x,b,2.1+v*.427,171),this.contact.cast(x,b,w,v*.886,k*.314)}this.town.yards.trees.length=0;for(const g of c.values()){const v=new Tt(i,l,g.length);g.forEach((x,w)=>v.setMatrixAt(w,x)),v.computeBoundingSphere(),v.receiveShadow=!1,v.customDepthMaterial=d,v.visible=!1,e.add(v),this.groups.push(v)}this.ledges=new Tf(e,t,n,this.contact,this.town,o,a),this.planes=i,this.full=h,this.msaa=l.uniforms.msaa}update(e,t,o=3){this.msaa.value=+(t>0),this.town.update(e),this.town.yards.update(e),this.ledges.update(e);for(const a of this.groups){const n=a.boundingSphere,r=n.center.distanceTo(e.position)-n.radius;a.visible=r<942,a.visible&&(a.geometry=r<58?this.full:this.planes,a.castShadow=r<67&&o>0)}}}async function Rn(s,e=!1,t=!1){const o=await new Ss().loadAsync(jt(s));return e||(o.colorSpace=nt),t?o.flipY=!1:o.wrapS=o.wrapT=qe,o.anisotropy=t?2:6,o}const Bi=s=>Lo("verbier/"+s);async function Nf(s,e,t){const[o,a,n,r,c,f]=await Promise.all([Bi("arcs.bin"),Bi("valley.bin"),Rn("verbier/silva.jpg",!0,!0),Rn("art/snow_02_Diffuse.jpg"),Rn("art/snow_02_nor_gl.jpg",!0),_c()]),l=new kf(a),i=new uf(o,(h,p)=>l.at(h,p));return new jf(s,i,l,{...e,silva:n,ice:r,frost:c,...f,reliefLight:T0(l)},t)}function Bf(s){const e=new ze,t=new Float32Array(18900),o=be(48);for(let r=0;r<t.length;r++)t[r]=o();e.setAttribute("position",new ve(t,3));const a=new Qe({uniforms:{storm:s.storm,now:s.now,height:{value:1024},speed:{value:0},tangent:s.tangent},depthWrite:!1,transparent:!0,vertexShader:`
      uniform float now,storm,height,speed;
      uniform vec3 tangent;
      varying float alpha;
      varying vec3 flutter;
      void main(){
        float gust=sin(now*.8+position.y*14.);
        float fall=1.19+1.37*position.z;
        vec3 p=position*42.+vec3(now*.766+.38*gust,-fall*now,.32*now+.5*gust);
        p=mod(p-cameraPosition+21.,42.)-21.;
        vec4 mv=viewMatrix*vec4(cameraPosition+p,1.);
        gl_Position=projectionMatrix*mv;
        float dist=length(p);
        // Resolve the relative motion into the lens plane. Snow moving
        // past the helmet stretches outwards, even through a fast lean.
        vec3 wind=vec3(.766+gust*.26,-fall,.32)-tangent*speed;
        vec3 drift=mat3(viewMatrix)*wind;
        vec2 travel=drift.xy+mv.xy*drift.z/max(.2,-mv.z);
        float blur=min(.131,length(travel)*.0057);
        float size=.006+.024*position.x*position.z;
        float live=size+.69*blur;
        gl_PointSize=clamp(height*.5*projectionMatrix[1][1]*live/max(.25,-mv.z),1.,43.);
        alpha=storm*(1.-smoothstep(9.,20.,dist))*smoothstep(.4,1.63,dist);
        alpha*=(.341+.414*position.x)*sqrt(size/live);
        flutter=vec3(normalize(travel*vec2(1.,-1.)+vec2(.001,.021)),min(5.1,live/size));
      }`,fragmentShader:`
      varying float alpha;
      varying vec3 flutter;
      void main(){
        vec2 p=gl_PointCoord-.5;
        vec2 v=vec2(dot(p,flutter.xy),dot(p,vec2(-flutter.y,flutter.x))*flutter.z);
        gl_FragColor=vec4(.817,.881,.964,alpha*(1.-smoothstep(.071,.496,length(v))));
      }`}),n=new ks(e,a);return n.frustumCulled=!1,n.renderOrder=46,n.onBeforeRender=r=>{a.uniforms.height.value=r.domElement.height},n}function Lf(s,e,t,o){const a=be(2846),n=[],r=[];for(const i of s.arcs)for(let h=4;h<i.size;h+=6){const p=s.sample(i.start+h);if(a()>.21+.76*D(-64,322,p.y))continue;const d=(a()<.5?-1:1)*(3.87+a()**1.4*26),u=p.x+d*p.dn,m=p.z+d*p.dx,g=e.at(u,m),v=(e.at(u+2,m)-e.at(u-2,m))*.25,x=(e.at(u,m+2)-e.at(u,m-2))*.25,w=9.4+a()*17.4;n.push(u,g+.117*w,m),r.push(v,x,a(),w)}const c=new ze;c.setAttribute("position",new Se(n,3)),c.setAttribute("flurry",new Se(r,4));const f=new Qe({transparent:!0,depthWrite:!1,uniforms:{snowMist:{value:t},now:o.now,storm:o.storm,height:{value:1}},vertexShader:`
      attribute vec4 flurry;
      uniform float now,height,storm;
      varying vec4 veil;
      varying vec2 flow;
      void main(){
        float phase=flurry.z;
        float loop=fract(phase+now*(.064+.031*phase));
        float gust=sin(3.14159265*loop);
        float span=flurry.w;
        vec2 shift=(loop-.5)*vec2(.58,-.17)*span;
        vec3 centre=position+vec3(shift.x,dot(flurry.xy,shift),shift.y);
        vec4 eye=viewMatrix*vec4(centre,1.);
        vec3 slope=mat3(viewMatrix)*vec3(-flurry.x,1.,-flurry.y);
        float d=length(eye.xyz);
        float t=gust*gust*smoothstep(14.,39.,d)*(1.-smoothstep(98.,211.,d));
        float density=t*(.46+.54*storm)*(.076+.126*phase);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(.5*height*projectionMatrix[1][1]*span/max(.5,-eye.z),2.,284.);
        if(density<.002)gl_Position=vec4(2.,2.,2.,1.);
        veil=vec4(slope.x,-slope.y,.117,density);
        flow=vec2(phase*6.2-loop*.38,loop*.17+phase);
      }`,fragmentShader:`
      uniform sampler2D snowMist;
      varying vec4 veil;
      varying vec2 flow;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float h=dot(veil.xy,p)+veil.z;
        vec3 fine=texture2D(snowMist,flow+vec2(p.x*.432,h*.586)).rgb;
        float roll=(fine.g-.43)*.087;
        float skirt=(1.-smoothstep(.154,.491,length(p)))*smoothstep(.061,.117,h);
        float edge=1.-smoothstep(.103,.279,h+roll);
        float plume=skirt*edge*(.27+.92*fine.r+.26*fine.b);
        gl_FragColor=vec4(.827,.908,1.056,veil.w*plume);
      }`}),l=new ks(c,f);return l.frustumCulled=!1,l.renderOrder=37,l.onBeforeRender=i=>{f.uniforms.height.value=i.domElement.height},l}const If={x:0,y:0,z:0},gl=(...s)=>new Ce(...s),Fn=(s,e,t)=>gl(s.x+s.dn*e,s.y+e*s.bank+t,s.z+s.dx*e);class jf{constructor(e,t,o,a,n){this.route=t,this.field=o,this.storm=1,this.track=t.arcs.map(Sf),this.contacts=new Lc,this.uniforms={...this.contacts.uniforms,track:{value:this.track[0]},station:{value:new Re},lane:{value:new Re}},this.valley=new Vf(e,o,a,n,t),this.uniforms.footing={value:this.valley.contact.texture},this.uniforms.sprayCentres=Yr(),o.build(e,ml(a,n,this.uniforms)),o.powder(e,a,n,this.uniforms),this.spray=new sl(e,{value:1},n,{depth:1.26,field:o,crust:a.plume,sky:a.reliefLight,foot:this.valley.contact.texture,centres:this.uniforms.sprayCentres}),this.flakes=Bf(n),e.add(this.flakes,Lf(t,o,a.plume,n))}cyclist(e,t,o,a,n){const r=t.lane,c=o.yaw,f=U(.46*Math.atan(o.bank),-.233,.233),l={...o,yaw:c,bank:f},i=o.x+r*o.dn,h=o.z+r*o.dx;return l.y=this.field.at(i,h)-r*f-.076,this.pose(e,t,l,a,n,h)}pose(e,t,o,a,n,r){const c=e.pose(o,{...t,lean:.82*t.lean},a,0,n);return c.position.z=r,c}render(e,t,o,a){const{s:n,r,speed:c,lane:f,guide:l,route:i}=t,{hero:h,friend:p,clock:d,light:u,cam:m,reduced:g}=e,v=e.pov===1&&!a,x=e.pov===2||a,w=i.sample(l.s),b=this.cyclist(h,t,r,d,v);p.root.visible=e.companion!==!1&&l.s-n>1.1&&w.line===r.line,this.cyclist(p,l,w,d,!1),this.storm=!o||a?+i.storm:Be(this.storm,+i.storm,2.1,o);const y=D(1,22,c),k=g?.105:1,z=k*U(t.lean+r.bank*.25,-.67,.67),M=(.018*S(.84*n)+.009*S(2.03*n)+.025*S(.4*n))*y*k,C=T=>i.sample(n+U(T,-r.progress,r.remaining-.006)),R=C(4.62+c*.205);if(v){m.position.set(.017*S(t.crank)*k,1.426+M*.69,.079).applyQuaternion(b.quaternion).add(b.position);const T=B(r.yaw,R.yaw,.49)-t.steer*.013,V=B(r.pitch,R.pitch,.39)-.116+M*.131;m.rotation.set(V,T,z*.321,"YXZ"),m.fov=(m.aspect>1.26?62.7:68.3)+9.6*y*k}else{const T=x?3.42:4.41+y*.57,V=C(-T),L=x?a?m.aspect<1?-.91:-1.64:1.87*P(d*.375):-z*.76,N=x?1.58+.119*S(d*.53):2.21+.29*y+M;if(m.position.copy(Fn(V,f+L,N)),r.progress<T){const Y=P(r.pitch);m.position.addScaledVector(gl(r.dx*Y,r.dy,-r.dn*Y),r.progress-T)}m.position.y=G(m.position.y,this.field.at(m.position.x,m.position.z)+.93);const Q=Fn(r,f+(a?-.93:0),x?1.046:1.45);a||Q.lerp(Fn(R,f*.41,x?1.42:1.96),x?.086:.23),m.lookAt(Q),m.rotateZ(z*(x?.099:.237)),m.fov=x?m.aspect<1?56:44:60+y*k*10.6}e.compose(a),this.lastLine!==r.line&&(this.contacts.last.fill(null),this.lastLine=r.line),this.contacts.update(t);const A=this.uniforms;A.track.value=this.track[r.line],A.station.value.set(r.p,p.root.visible?w.p:-100),A.lane.value.set(f,l.lane),this.flakes.visible=this.storm>.002,this.flakes.material.uniforms.speed.value=g?0:c,this.field.range(m),this.valley.update(m,e.optics.main.samples,e.level),this.spray.update(t,If,m,d,o,a,p.root.visible,!g);const F=a?0:t.lift;en(u,e.sun,e.sky,e.scene,m,{...r,storm:this.storm,liftFade:F},d,0,1),e.optics.render(c,0,!g)}}const gr={transparent:!0,depthWrite:!1,blending:p1};function Qf(){const s=new ot,e=new ar({...gr,color:new $e(3.1,1.63,.36)}),t=new ar({...gr,color:new $e(.29,.106,.013)}),o=(n,r=e)=>{const c=new Me(n,r);return s.add(c),c};o(new Jt(1.47,.019,6,96,H*1.46)).rotation.z=-.23*H,o(new Jt(1.47,.072,6,88,H*1.46),t).rotation.z=-.23*H;for(let n of[-1,1]){const r=o(new Jt(1.54,.011,5,18,.47));r.rotation.z=n<0?H-.64:.17;const c=o(new Wo(.096,.096,.096));c.position.set(1.47*n,0,0),c.rotation.z=.785}const a=o(new Ec(.097));return a.scale.y=1.74,a.position.y=-.14,{root:s,mat:e,shell:t,core:a}}function Li(s,e=1){const t=new ze,o=new ve(new Float32Array(s*3),3);t.setAttribute("position",o);const a=new ve(new Float32Array(s),1);t.setAttribute("gain",a);const n=new Qe({...gr,uniforms:{tint:{value:new $e(1,.7,.35)},size:{value:17},strength:{value:e}},vertexShader:`attribute float gain; varying float intensity;
      uniform float size;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v; intensity=gain;
        gl_PointSize=clamp(size*gain/max(.34,-v.z),1.,40.);
      }`,fragmentShader:`uniform vec3 tint; varying float intensity; uniform float strength;
      void main(){float radius=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,(1.-smoothstep(.0,.5,radius))*intensity*strength);}`}),r=new ks(t,n);return r.frustumCulled=!1,{pts:r,mat:n,pos:o,a,count:s}}function Gf(){const s=new ze;s.setAttribute("position",new Se([0,.02,-.17,.56,.11,-.16,.53,.07,.06,0,0,.21,1.06,-.04,.31,.82,.016,.092],3)),s.setIndex([0,1,2,2,3,0,1,5,2,5,4,2]),s.computeVertexNormals();const e=new le({color:16250347,side:ce}),t=new na(1,10,6).scale(.079,.079,.292);return Array.from({length:13},()=>{const o=new ot;for(let a of[-1,1]){const n=new Me(s,e);n.scale.x=a,o.add(n)}return o.add(new Me(t,e)),o})}class Of{constructor(e){this.gates=Array.from({length:4},Qf),this.shine=Li(117,.98),this.flock=Gf(),this.crumbs=Li(92,.83),e.add(...this.gates.map(t=>t.root),this.shine.pts,...this.flock,this.crumbs.pts)}update(e,t,o,a,n,r){const{s:c,r:f,route:l,pulse:i,speed:h,boost:p,lane:d}=e;for(let v=0;v<this.gates.length;v++){const{root:x,mat:w,shell:b,core:y}=this.gates[v],k=l.gate(e.nextGate+v),z=Uo(k,o,k.lane);x.position.set(z.x+z.lane,z.y+1.01+z.lane*z.bank,t-z.s),x.rotation.set(z.pitch,z.yaw,z.bank,"YXZ"),x.visible=!a&&this.collect!==!1;const M=1-D(93,214,z.s-c);w.opacity=(.73+.15*P(o*2))*M,b.opacity=.96*M,y.rotation.y=o*3,y.position.y=-.18+.16*S(o*3)}const u=n/980,{shine:m,crumbs:g}=this;if(m.pts.visible=(i>0||p>0)&&!a,m.pts.visible){const v=G(i,p*.15);m.mat.uniforms.size.value=44*u;for(let x=0;x<m.count;x++){const w=K*he(x+220),b=re(he(113+x)+o*(.69+.29*he(x)),1),y=(.36+1.36*b)*(.72+.71*he(x+104));m.pos.setXYZ(x,f.x+d+P(w)*y,r.height+1.11+S(w)*y,t-c+4.1*b-.76),m.a.setX(x,(1-b)*v*2)}}if(g.pts.visible=f.air>.01,g.pts.visible){g.mat.uniforms.size.value=15*u;for(let v=0;v<g.count;v++){const x=re(v*4.91-c,72)-4,w=l.sample(c+x,!1);g.pos.setXYZ(v,w.x+(he(v+7)-.5)*8,w.y-1+S(v+o)*1.22,t-c-x),g.a.setX(v,f.air*D(.9,3.2,x)*(.19+he(v+24)*.67))}}for(let v of[m,g])v.pts.visible&&(v.pos.needsUpdate=v.a.needsUpdate=!0);for(let v=0;v<this.flock.length;v++){const x=this.flock[v],w=re(he(v+142)*198-c+o*3.84,198)-22,b=c+w,y=l.sample(b,!1),k=o*3+v;x.position.set(y.x+24+S(v*3.41+k*.16)*22,y.y+7+S(v*2.9+k*.29)*5,t-b),x.rotation.set(.07*S(k),.48*P(k*.27),.37*S(k*.26)),x.children[1].rotation.z=S(k*2)*(.17+.25*P(k*.3)),x.children[0].rotation.z=-x.children[1].rotation.z,x.scale.setScalar(.81+he(v+8)*.74)}}}const Wf=s=>vl(s,"grove.bin"),Yf=s=>vl(s,"pali.bin");function vl(s,e){const t=ArrayBuffer.isView(s)?new DataView(s.buffer,s.byteOffset,s.byteLength):new DataView(s);let o=0;const a=()=>{throw Error("Invalid "+e+" at byte "+o)},n=p=>{o+p>t.byteLength&&a()},r=()=>{n(4);const p=t.getUint32(o,!0);return o+=4,p},c=()=>{const p=t.getInt16(o,!0);return o+=2,p};function f(p,d=!1){const u=r(),m=r();(!u||u>=65535||!m||m%3||m>3e5)&&a(),n(18*u+m*2);const g=new Float32Array(u*3),v=new Float32Array(u*3),x=new Float32Array(u*2),w=new Float32Array(u*3);for(let k=0;k<u;k++){for(let M=0;M<3;M++)g[k*3+M]=c()*p/4096;for(let M=0;M<3;M++)v[k*3+M]=c()/32767;x[k*2]=c()/32767,x[k*2+1]=c()/32767;const z=c()/32767;z<0&&a(),w[k*3]=z*(d?.89:.74),w[k*3+1]=z*(d?.822:.834),w[k*3+2]=z*(d?.734:.88)}const b=new Uint16Array(m);for(let k=0;k<m;k++)b[k]=t.getUint16(o,!0),o+=2,b[k]>=u&&a();const y=new ze;for(const[k,z,M]of[["position",g,3],["normal",v,3],["uv",x,2],["color",w,3]])y.setAttribute(k,new ve(z,M));return y.setIndex(new ve(b,1)),y}function l(p){const d=gn([f(p,!0),f(p,!0)]),u=r();(!u||u>8192)&&a(),n(u*20);const m=new Float32Array(u*5);for(let g=0;g<m.length;g++){const v=t.getFloat32(o,!0);o+=4,(!Number.isFinite(v)||Math.abs(v)>8)&&a(),m[g]=g%5===3?v:v*p}return{wood:d,canopy:m}}if(e==="pali.bin"){r()!==826692434&&a();const p=[f(1),f(1),f(1)];return o!==t.byteLength&&a(),{stones:p}}r()!==827609680&&a();const i=[l(1.81),l(2.44)],h=[f(1),f(1),f(1),f(1)];return o!==t.byteLength&&a(),{trees:i,plants:h}}const xl=s=>Lo("art/"+s);async function qf(s){const[e,...t]=await Promise.all([xl("grove.bin"),...["fern_02","shrub_02"].map(o=>s.loadAsync(jt("art/"+o+".png")))]);for(const o of t)o.flipY=!1,o.colorSpace=nt,o.anisotropy=4;return{...Wf(e),textures:t}}async function Jf(s){const[e,t,o,a,n]=await Promise.all([xl("pali.bin"),...["pali-diff","pali-nor_gl","strata","strata-slope"].map(r=>s.loadAsync(jt("art/"+r+".jpg")))]);for(const r of[t,o,a,n])r.flipY=!1,r.anisotropy=4,r.wrapS=r.wrapT=qe;return t.colorSpace=a.colorSpace=nt,{...Yf(e),diffuse:t,normal:o,face:a,relief:n}}const Hf=`
  float cliffMask=archipelago*(1.-.68*blend)*smoothstep(.769,.928,bare+.12*slope+.06*cliff);
  vec2 skew=vec2(leaf.g-.5,canopy.b-.52);
  vec2 warp=vec2((folds.b-.5)*.91+(billow-.136)*3.2,.51*(leaf.b-.47)+.47*(field.g-.48));
  float horizontal=p.x*.26+p.z*.125+warp.x;
  vec2 zFace=(vec2(p.x,-p.y+horizontal)+warp*1.43)/vec2(64.,32.);
  vec2 xFace=(vec2(p.z,-p.y-horizontal*.5625)+warp.yx*1.26)/vec2(64.,32.)+vec2(.293,.46);
  vec2 sides=pow(abs(n.zx),vec2(4.));
  sides/=max(.00015,sides.x+sides.y);
  vec3 broken=texture2D(strataColor,zFace).rgb*sides.x+texture2D(strataColor,xFace).rgb*sides.y;
  vec3 cutZ=texture2D(strataSlope,zFace).rgb-vec3(.5);
  vec3 cutX=texture2D(strataSlope,xFace).rgb-vec3(.5);
  float bulge=cutZ.b*sides.x+cutX.b*sides.y;
  vec3 chipped=vec3(cutZ.r,cutZ.g,0.)*sides.x+vec3(0.,cutX.g,-cutX.r)*sides.y;
  float seep=.286*leaf.r+.19*field.g+.356*canopy.g+.38*(scar.b-.6)
    +.27*(1.-slope)-.435*bulge+.071*chipped.y;
  float vines=smoothstep(.433,.649,seep);
  vec3 lichen=mix(vec3(.051,.074,.027),vec3(.101,.147,.039),field.b);
  float detail=dot(broken,vec3(.31,.58,.11));
  vec3 coarse=mix(broken,vec3(detail),.42)*vec3(.808,1.026,.983);
  vec3 shingle=clamp((.467+3.31*l)*(.794+.858*leaf.r)*(.934+.503*bulge),.31,1.72)*coarse;
  vec3 wetrock=mix(shingle,lichen*(.384+2.15*detail+1.29*leaf.r),.79*vines);
  // Oxides collected under runoff give the otherwise uniform grey rock a
  // warm edge where the face is exposed.
  wetrock*=mix(vec3(.723,.899,.897),vec3(1.144,.963,.771),smoothstep(.17,.77,field.g+.56*skew.x));
  n=normalize(n+cliffMask*(chipped*1.582+.19*spur));
  float rugged=archipelago*(1.-blend)*smoothstep(.34,.89,bare+.246*slope-.091);
  stone=mix(stone,wetrock,.932*rugged);
  shade*=1.+rugged*(.73*bulge+.315*chipped.y);
`,Zf=new le({vertexColors:!0,roughness:.74,side:ce}),Pn=10001821,Kf=14342345,wa=4220276,Un=12930866,zo=8871479,Ii=new WeakMap;function Xf(s,e,t){let o=null,a=1/0;for(const n of t?[36,24]:[108,76]){for(let r=0;r<=372;r+=12)for(const c of r?[1,-1]:[1]){const f=e+r*c;let l=0,i=0,h=0,p,d=!0,u=0;for(let x=-n;x<=n;x+=4){const w=s.sample(f+x),b=Math.abs(w.dy)/Math.hypot(1,w.dx);if(b>(t?.33:.239)||w.y<37||w.water>.001||(t?w.trail<.96:w.trail>.035)){d=!1;break}l=G(l,b),p&&(h+=Math.abs(w.yaw-p.yaw)),i+=b,p=w,u++}if(!d)continue;const m=l*.74+i/u*.39+r*.00118+h*.019-n*.00218;if(m>=a)continue;a=m;const g=Math.round(n/3),v=!t&&h<3.65&&s.y(f)>80;if(o={centre:f,half:n,narrow:t,tower:g,suspension:v},!r&&n>30)return o}if(o)return o}return o}function _f(s,e,t){let o=Ii.get(s);o||(o=new Map,Ii.set(s,o));const a=[];for(const n of[!1,!0]){const r=n?1772:2420,c=n?1733:845,f=c+Math.round((e-c)/r)*r;if(Math.abs(e-f)>499+t)continue;const l=2*f+Number(n);o.has(l)||(o.size>18&&o.delete(o.keys().next().value),o.set(l,Xf(s,f,n)));const i=o.get(l);i&&e+t>=i.centre-i.half&&e<=i.centre+i.half&&a.push(i)}return a}function $f(s,e){const t=e[0].s,o=(p,d,u)=>q(p.x+d,p.y+u+d*p.bank,t-p.s),a=[],n=[],r=[],c=(p,d,u,m,g,v=1)=>{const x=a.length/3,w=xe(g).multiplyScalar(v);for(const b of[p,d,u,m])a.push(b.x,b.y,b.z),n.push(w.r,w.g,w.b);r.push(x,x+1,x+2,x+2,x+1,x+3)};function f(p,d,u,m,g,v,x){u(p)>m(p)&&([u,m]=[m,u]);const w=F=>[o(F,u(F),g),o(F,m(F),g),o(F,u(F),v),o(F,m(F),v)],[b,y,k,z]=w(p),[M,C,R,A]=w(d);c(k,z,R,A,x),c(M,C,b,y,x,.51),c(b,k,M,R,x,.79),c(z,y,A,C,x,.69),p.softness>.999&&c(b,y,k,z,x,.77),d.softness>.999&&c(C,M,A,R,x,.77)}function l(p,d,u,m,g){const v=d.clone().sub(p).normalize(),x=Math.abs(v.y)>.92?q(0,0,1):q(0,1,0),w=v.clone().cross(x).normalize(),b=w.clone().cross(v).normalize();w.multiplyScalar(u*.5),b.multiplyScalar(m*.5);const y=a.length/3;for(const k of[p,d])for(const z of[-1,1])for(const M of[-1,1]){const C=k.clone().addScaledVector(w,z).addScaledVector(b,M),R=xe(g).multiplyScalar(M===1?1:.67);a.push(C.x,C.y,C.z),n.push(R.r,R.g,R.b)}for(const[k,z,M,C]of[[0,1,2,3],[6,7,4,5],[0,4,1,5],[3,7,2,6],[2,6,0,4],[1,5,3,7]])r.push(y+k,y+z,y+M,y+M,y+z,y+C)}for(let p=0;p+1<e.length;p++){const d=e[p],u=e[p+1];if(d.softness>.999&&u.softness>.999){if(d.town>.43&&u.town>.43)for(const b of[-1,1]){const y=C=>b*C.width,k=C=>b*(C.width+.749);if(f(d,u,y,k,-.793,.068,14010029),(d.s+(b>0?13:0))%29>22)continue;const z=C=>b*(C.width+.438),M=b>0?.434:.284;f(d,u,z,k,.068,M,16774106),f(d,u,C=>z(C)-.028*b,C=>k(C)+.048*b,M,M+.098,13089183)}continue}const m=d.boardwalk>0||u.boardwalk>0,g=d.span||u.span,v=d.s,x=(b,y,k=.23)=>y*(b.width+k),w=b=>b.width+.46;for(const b of[-1,1]){const y=x(d,b),k=x(u,b),z=o(d,y,-.89),M=o(d,y,.936),C=V=>b*(V.width+.004),R=V=>b*w(V);f(d,u,C,R,-1.17,-.042,m?zo:Pn),f(d,u,C,R,-1.5,-1.17,m?zo:wa),v%3===0&&l(z,M,.12,.116,m?zo:wa);for(const V of[.42,.91])l(o(d,y,V),o(u,k,V),.134,.093,m?zo:Kf);if(m||!g?.suspension)continue;const{centre:A,tower:F}=g,T=v-A;if(T>=-2*F&&T<2*F){const V=L=>{const N=Math.abs(L)/F;return 1.06+.331*F*(N<1?N*N:2-N)};if(l(o(d,y,V(T)),o(u,k,V(T+1)),.14,.15,Un),v%3===0&&l(M,o(d,y,V(T)),.045,.042,wa),Math.abs(T)===F){const L=V(T);if(l(o(d,y,-1.4),o(d,y,L+1.16),.714,.686,Un),b>0)for(const N of[L-1.95,L+.47])l(o(d,-y,N),o(d,y,N),.635,.712,Un)}}}if(f(d,u,b=>-b.width-.019,b=>b.width+.019,-1.16,-.19,m?zo:Pn),v%15===0){const b=o(d,0,-.95);l(b,o(d,0,-G(50,d.y*.51)),m?.94:1.7,m?.73:1.9,m?zo:Pn);for(const y of[-1,1])l(o(d,0,-6),o(d,y*d.width,-1.2),.45,.52,m?zo:wa)}}if(!a.length)return;const i=new ze;i.setAttribute("position",new Se(a,3)),i.setAttribute("color",new Se(n,3)),i.setIndex(r),i.computeVertexNormals();const h=new Me(i,Zf);h.castShadow=h.receiveShadow=!0,s.add(h)}const ba=(s,e,t,o,a)=>1-D(o,a,J(re(s-t+e/2,e)-e/2));function wl(s,e=[]){const t=s.s,o=D(65,235,s.y),a=1-D(6,61,s.y),n=D(.2,2.4,s.y)*(1-s.water),r=s.air>0?D(24174,24557,s.p):0,c=G(1-D(.012,.986,s.water),r),f=ba(t,1471,1289,83,172)*(1-D(46,123,s.y))*(1-s.trail)*n,l=ba(t,1183,592,73,197)*(1-s.trail),i=G(s.trail,ba(t,1447,169,122,270)*(.24+.76*o)),h=e.find(z=>J(t-z.centre)<z.half),p=h?1-D(.387*h.half,h.half,J(t-h.centre)):0,d=h?.narrow?0:p,u=h?.narrow?p:0,m=ba(t,851,141,111,342),g=D(38,2,s.y)*(1-s.trail),v=D(.12,.76,te(t*.005+93))*(1-s.trail),x=.625+.26*te(t*.019+398)+.13*P(t*.034),w=B(B(.255,1.23,l),-.92,i),b=.036*S(t*.33)+.021*P(.17*t),y=1-G(u,d),k=1-U(.418*o+.86*s.trail+.15*v);return{...s,high:o,low:a,shore:n,town:f,bluff:l,ridge:i,span:h,bridge:d,boardwalk:u,salt:g,jungles:v,drop:x,slope:w,sidewalk:b,softness:y,line:k,inlet:m,presence:c}}function ji(s,e,t){const o=e*.25+512,a=t*.25,n=W(o),r=W(a),c=o-n,f=a-r,l=n&1023,i=n+1&1023,h=(r&2047)*1024,p=(r+1&2047)*1024,d=B(B(s[l+h],s[i+h],c),B(s[l+p],s[i+p],c),f)/255;return d*d*768-16}const at=(s,e)=>s.x*(1-D(38,378,J(e)))+e;function Ya(s,e,t=null){const o=J(e),a=e<0?-1:1,n=G(0,o-s.width),r=s.s,c=at(s,e),f=D(16750,18180,s.p)*(1-D(23520,24450,s.p)),l=t?B(ji(t,c,r),-28,f):0;if(o>=550)return l;const i=n,h=a<0,p=s.presence,d=p>=1?-10:B(-10,l,D(76,224,o));if(p<=0)return d;const u=s.y+a*s.bank*Z(s.width,o)-.118,m=S(.233*r+.411*e)*.187+.078*P(.62*r-.93*e)+.047*S(r*1.12+e*1.83),g=D(.01,2.28,i),v=(h?s.slope:-s.drop)*(1-.72*s.town)+.068*S(.22*r+.12*e),x=u+D(0,.7,i)*(.092+s.sidewalk)+g*(v*i+m),w=D(.1,6,i)*(.8+te(r*.066)),b=D(0,19,i)*s.bluff;let y=x+.52*w*S(.094*r+.27*e)+(.53*P(.21*r+e*.29)+1.66*S(.091*r-.056*e))*b;if(i>8){const z=B(1,.33,s.town),M=te(.0159*r-.007*e)+.51*te(.044*r+.039*e),C=te(.008*e+te(r*.009)*4.7),R=te(.0071*r+e*.0058+te(e*.012)*.59),A=(M-.627)*.23+(C-.5)*.38+(R-.39)*.446,F=h?B(.67+.29*b,-.97,s.ridge):-.882-.164*s.inlet,V=(.44-J(2*te(r*.024+e*.018+te(e*.007+r*.003)*.82)-1))*.194*Z(168,i),L=A*Z(194,i)+Z(i,30)*.105*P(.059*r-.049*e)+V,N=s.y+i*F*z+L;if(y=B(y,N,D(8,37,i)),h){const Q=D(17,107,i)*s.high*(1-s.town);if(Q>0&&t){const Y=ji(t,-864+.39*c+.31*i,1.44*r+.91*c+1919),I=33*te(.011*r-.004*c+37)+17*te(.021*c+.014*r);y+=Q*((Y-219)*.122-I-13*(1-s.ridge))}y=B(y,l,D(74,319,o))}else{const Q=G(88,Z(508,76+1.21*s.y)),Y=B(y,G(-13,s.y*.062+L*.5-22),D(Q*.54,Q,o));y=B(Y,l,D(Q*.59,Q+29,o))}if(y<8&&o<360){const Q=G(-6,y*.34+.23*m);y=B(y,Q,D(8,-1,y))}}const k=s.bridge*G(21,s.y*.36)+s.boardwalk*21;if(i>4.55&&i<226&&y>1.8&&p>.08){const z=U(.39+.51*s.high+.44*s.bluff+.189*s.ridge),M=r+.21*i,C=1.73*te(.084*M-.054*e+78),R=J(te(.139*M+.18*e+C+34)-.45),A=J(te(.057*M-.062*e+.75*C+249)-.47),F=te(.091*M+.047*e+195),T=D(4.55,41,i)*(1-D(99,226,i))*(1-s.town),V=2.08*(R-.253)+4.67*(A-.24)+4.56*(F-.56);y+=V*T*z*D(1.8,11,y)}return y-=k*(1-D(4,86,o)),y-=.316*s.town*(1-D(.95,1.786,i)),B(d,y,p)}const qo=`
  #ifdef USE_FOG
    float coastFog=length(vViewPosition)*(.000384+.139*fogDensity);
    float hazeAmount=.84*(1.-exp(-coastFog*coastFog));
    vec3 islandAir=fogColor*vec3(.354,.572,.684);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,islandAir,hazeAmount);
  #endif
`,eh=`
  #ifdef USE_FOG
    float metres=length(vViewPosition);
    float coastFog=metres*mix(.000384+.139*fogDensity,.000238+.107*fogDensity,archipelago);
    float hazeAmount=(.84+.03*archipelago)*(1.-exp(-coastFog*coastFog));
    vec3 chain=mix(vec3(.222,.401,.587),vec3(.49,.686,.839),smoothstep(1400.,5800.,metres));
    vec3 islandAir=fogColor*mix(vec3(.354,.572,.684),chain,archipelago);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,islandAir,hazeAmount);
  #endif
`,th=`
  float range=distance(cameraPosition,worldPos);
  float aft=worldPos.z-cameraPosition.z;
  float reach=max(range,aft*1590./aftRange);
  float wide=max(archipelago,rearCoast*smoothstep(4.,84.,aft));
  float limit=mix(smoothstep(1380.,1720.,range),smoothstep(1260.,1590.,reach),wide);
  if(coast.y<0.){
    layer.y=0.;
    // The underlying relief reaches full height before the detailed
    // strip descends. Keep distant land stable through chunk changes.
    float rim=max(range,max(aft*4.75/(1.+2.5*rearCoast),-aft*(1.+1.04*rearCoast)));
    limit=1.-wide*smoothstep(920.,1250.,reach)*(1.-smoothstep(4780.,5700.,rim));
  }
  float isle=smoothstep(340.,590.,worldPos.x)*(1.-smoothstep(1160.,1590.,worldPos.x));
  float height=position.y-.18*archipelago*isle*max(0.,position.y-18.);
  float elevation=mix(height,min(-25.,position.y),limit);
  float nearReef=smoothstep(92.,219.,coast.x)*(1.-smoothstep(.29,1.6,-elevation));
  transformed.y=mix(elevation,max(elevation,.37),nearReef);
  at.y=elevation;
`,oh=`
uniform sampler2D cliffs,shoreSand,soil,cover,topography,coverField,paving,strataColor,strataSlope;
uniform float sunTime,travel,archipelago;
varying vec3 worldPos;
varying vec3 at;
varying vec3 layer;
varying vec3 normalWorld;
${Yo}
`,sh=`
  float visibleSky=cloudShade(worldPos,sunTime,travel);
  reflectedLight.directDiffuse*=visibleSky;
  reflectedLight.directSpecular*=visibleSky*.158;
`;function Qi(s,e,t,o,a){return s.customProgramCacheKey=()=>o,s.onBeforeCompile=n=>{Object.assign(n.uniforms,{cliffs:{value:e.rock},shoreSand:{value:e.sand},soil:{value:e.dirt},sunTime:t.now,travel:t.zTravel,cover:{value:e.groves},topography:{value:e.topography},coverField:{value:e.coverField},paving:{value:e.paving}}),a===Bs&&(n.uniforms.strataColor={value:e.basalt.face},n.uniforms.strataSlope={value:e.basalt.relief},n.uniforms.archipelago=s.userData.archipelago,n.uniforms.rearCoast=s.userData.rearCoast,n.uniforms.aftRange=s.userData.aftRange),n.vertexShader=`uniform float archipelago,rearCoast,aftRange;varying vec3 worldPos,at,layer,normalWorld;attribute vec3 coast;
`+n.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        worldPos=(modelMatrix*vec4(position,1.)).xyz;
        at=vec3(uv.x,position.y,uv.y);layer=coast;normalWorld=normal;
        ${a===Bs?th:""}
      `),n.fragmentShader=oh+n.fragmentShader.replace("#include <map_fragment>",a).replace("#include <fog_fragment>",a===Bs?eh:qo).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+sh),a===Bs&&(n.fragmentShader=n.fragmentShader.replace("#include <normal_fragment_maps>","normal=normalize(mat3(viewMatrix)*n);").replace("reflectedLight.directDiffuse*=visibleSky;","reflectedLight.directDiffuse*=visibleSky*mix(1.,.061+.939*survey.r,blend);"))},s}const Bs=`
  vec3 n=normalize(normalWorld);
  vec3 p=at;
  float h=p.y;
  float d=layer.x;
  float cliff=layer.y;
  float grassiness=layer.z;
  vec2 mapUV=(p.xz*.25+vec2(512.5,.5))/vec2(1024.,2048.);
  vec4 relief=texture2D(topography,mapUV);
  vec3 survey=texture2D(coverField,mapUV).rgb;
  relief.a=survey.r;
  vec2 bn=relief.xy*2.-1.;
  float blend=smoothstep(104.,323.+178.*smoothstep(0.,1.,p.x),d);
  vec3 fine=vec3(bn.x,sqrt(max(.021,1.-dot(bn,bn))),bn.y);
  n=normalize(mix(n,fine,.93*blend));
  float shade=mix(1.,(.611+.78*relief.b)*(.417+.583*relief.a),blend);
  float exposed=smoothstep(2.,31.,d)*(1.-blend);
  vec2 uvSlope=vec2(-783.+h*.91-p.x*.54,p.z*1.74+h*.416+p.x*.77);
  vec4 folds=texture2D(topography,(uvSlope*.25+vec2(512.5,.5))/vec2(1024.,2048.));
  vec3 spur=vec3(folds.r-.52,folds.b-.48,folds.g-.5);
  n=normalize(n+.83*exposed*spur);
  float cut=archipelago*exposed*smoothstep(.124,.66,1.-abs(n.y));
  vec2 face=vec2(-954.+p.x*2.7+p.z*.138-h*.75,p.z*.47+h*3.17-p.x*.98);
  vec4 scar=texture2D(topography,(face*.25+vec2(512.5,.5))/vec2(1024.,2048.));
  n=normalize(n+cut*vec3(1.31*(scar.x-.5),.87*(scar.b-.46),1.12*(scar.y-.5)));
  shade*=mix(1.,(.564+.95*folds.b)*(.662+.338*folds.a),exposed);
  vec2 hill=p.xz+vec2(-.173,.368)*h;
  vec3 canopy=texture2D(cover,hill/143.).rgb;
  vec3 leaf=texture2D(cover,vec2(hill.y*.86+hill.x*.38,hill.x*.86-hill.y*.38)/51.).rgb;
  canopy.r=mix(canopy.r,leaf.r*.736+canopy.r*.19,.736*exposed);
  vec3 field=texture2D(cover,hill.yx/627.).rgb;
  float broad=texture2D(map,p.xz*.00283).g;
  float billow=texture2D(map,p.zx*.0119).r;
  vec3 grass=texture2D(map,p.xz*.343).rgb;
  float variation=texture2D(soil,p.xz*.0381).g;
  float fertile=smoothstep(.073,.193,broad*.77+billow*.34+variation*.31);
  vec3 lime=vec3(.269,.402,.041);
  vec3 laurel=vec3(.043,.184,.057);
  vec3 meadow=mix(lime,laurel,.92*fertile);
  vec3 garden=meadow*(.32+grass.g*3.97+variation*1.37);
  float stand=smoothstep(.20,.71,.68*field.g+.21*canopy.g+.21*billow);
  float humid=smoothstep(.14,.69,.58*field.b+.34*canopy.b+.33*broad);
  vec3 fern=mix(vec3(.176,.264,.061),vec3(.054,.184,.058),humid);
  vec3 cedar=mix(vec3(.047,.152,.035),vec3(.013,.092,.044),humid);
  vec3 forest=mix(fern,cedar,stand);
  forest*=max(.146,.213+1.84*canopy.r+.751*field.r-.29*stand);

  // Sunny saddles and exposed slopes dry first. Wet groves fill drainage
  // lines. Use different crown contrast there than in wind-flattened grass.
  float foldsMask=mix(folds.b,relief.b,blend);
  float drainage=.56*field.g+.25*canopy.g+.19*leaf.b+.17*(.5-foldsMask);
  float woodland=smoothstep(.291,.476,drainage);
  vec3 prairie=mix(vec3(.331,.401,.116),vec3(.143,.237,.068),humid);
  vec3 thicket=mix(vec3(.047,.117,.044),vec3(.023,.074,.039),humid);
  float tuft=.066+canopy.r*.49+grass.g*1.82+variation*1.42+field.r*.31+leaf.r*.26;
  float crown=max(.158,.137+1.44*canopy.r+.572*leaf.r);
  vec3 grasses=mix(vec3(.236,.309,.073),vec3(.084,.148,.043),.46*fertile+.53*humid);
  garden=mix(garden,grasses*(.24+grass.g*4.16+variation*1.91),archipelago);
  forest=mix(forest,mix(prairie*tuft,thicket*crown,woodland),archipelago);
  garden=mix(garden,forest,smoothstep(4.,36.,d));
  vec3 tint=mix(vec3(.9,1.04,.95),vec3(1.32,1.07,.84),grassiness);
  garden*=tint;
  vec3 weights=pow(abs(n),vec3(4.));
  weights/=max(.001,dot(weights,vec3(1.)));
  vec3 xyz=p*.115;
  vec3 rock=texture2D(cliffs,xyz.zy).rgb*weights.x
           +texture2D(cliffs,xyz.xz).rgb*weights.y
           +texture2D(cliffs,xyz.xy).rgb*weights.z;
  float vein=texture2D(cliffs,vec2(xyz.x+xyz.z,xyz.y)*.104).g;
  float l=dot(rock,vec3(.325,.49,.185));
  vec3 stone=mix(rock,vec3(l*.69,l*.79,l*.924),.49)*(.59+vein*1.47+broad*.66);
  float slope=1.-abs(n.y);
  float crag=(.356*canopy.b+.77*field.g-.58)*.343;
  float bare=smoothstep(.28,.537,slope+cliff*.18+.136*vein+.283*l+crag-.11*fertile);
  bare*=mix(1.,smoothstep(.18,.57,slope),archipelago);
  float moss=smoothstep(.153,.235,billow+grass.g*.65)*.41*bare;
  stone=mix(stone,laurel*(.67+2.6*grass.g),moss);
  stone*=mix(vec3(1.),vec3(1.18,1.13,1.079)*(.739+1.47*vein+.46*leaf.b),archipelago);
  float ledges=smoothstep(.16,.78,scar.b+.184*folds.b+.23*leaf.b-.15);
  vec3 basalt=mix(vec3(.173,.165,.14),vec3(.367,.342,.273),ledges);
  stone=mix(stone,basalt*(.417+crag+.597*leaf.r+2.13*vein),cut*.63);
  shade*=mix(1.,(.765+.66*scar.b)*(.781+.254*scar.a),cut);
  ${Hf}
  // Windward pali. A multi-season optical estimate of vegetation is
  // registered to the same reprojected patch as the measured hill normals.
  // Preserve the eroded ridges on either side of the procedural saddle.
  float measured=blend*(1.-smoothstep(-492.,-143.,p.x))*smoothstep(2.1,29.,p.y);
  float crowns=clamp(survey.g*1.09+.414*(canopy.g-.5)+.17*(leaf.r-.44),0.,1.);
  float wood=smoothstep(.18,.76,crowns+.31*(1.-slope));
  float wind=clamp(.6*canopy.b+.61*field.g+.46*relief.b-.18,0.,1.);
  float outcrop=smoothstep(.15,.68,slope-.39*crowns+.127*scar.b-.076);
  float fernBed=clamp(.207+survey.b*.74+.407*leaf.g+.42*(grass.g-variation),.18,1.3);
  vec3 lowFoliage=mix(vec3(.126,.137,.043),vec3(.061,.11,.038),wind);
  vec3 highFoliage=mix(vec3(.058,.106,.047),vec3(.011,.048,.026),humid);
  vec3 rainforest=mix(lowFoliage,highFoliage,wood);
  rainforest*=mix(.91,1.22,canopy.g)*mix(.659+1.85*canopy.r,.79*tuft,.247);
  rainforest*=mix(.47,1.44,fernBed)*(.88+.17*leaf.b);
  vec3 rockwall=mix(vec3(.09,.081,.063),vec3(.264,.128,.073),.55*wind+.36*field.g);
  rockwall*=clamp(.76*canopy.r+.44*leaf.b+.56*survey.b+2.25*vein+.43*l,.254,2.);
  vec3 pali=mix(rockwall,rainforest,smoothstep(.23,.787,wood-.621*outcrop+.113*leaf.g));
  pali*=.58+.81*survey.b;
  float distantGreen=smoothstep(36.,163.,d);
  vec3 grade=mix(vec3(.967,.942,.952),vec3(.812,.747,.817),distantGreen);
  // Narrow strips of exposed ochre earth run through the short grass.
  vec3 straw=texture2D(soil,vec2(hill.x*.427,hill.y*.29)).rgb;
  float grassBreak=smoothstep(.01,.064,variation-.24*grass.g-.037*field.b-.044*canopy.r);
  float margin=smoothstep(.2,1.84,d)*(1.-smoothstep(4.8,31.,d));
  vec3 ochre=mix(straw*vec3(1.087,1.021,.686),vec3(.097,.127,.044)*(1.+.92*leaf.g),.29);
  float earthPatch=smoothstep(.448,.876,leaf.g*.63+grass.g+variation*1.35+.217*grassBreak+.28*slope);
  garden=mix(garden,ochre,.372*margin*earthPatch);
  garden*=mix(1.,clamp(.267+1.24*leaf.r+1.92*straw.g+.613*grass.g,.379,1.38),margin);
  garden*=grade;
  garden=mix(garden,vec3(dot(garden,vec3(.213,.715,.072))),.096+.049*distantGreen);
  vec3 ground=mix(mix(garden,stone,bare),pali,measured);
  float distant=smoothstep(4.,59.,d);
  float sharp=smoothstep(.053,.218,billow+grass.g*.34);
  ground*=mix(1.,shade*(.622+sharp*.589+vein*.22),distant);
  ground*=1.+measured*(relief.b-.5)*.337;
  float sandband=1.-smoothstep(.9,5.9,h-8.*variation+1.7*field.g);
  vec3 strand=texture2D(shoreSand,p.xz*.29).rgb;
  strand*=vec3(1.98,2.04,1.93)*(.85+variation*2.8);
  float wet=1.-smoothstep(.0,1.26,h);
  strand=mix(strand,strand*vec3(.64,.71,.76),wet);
  float nearLane=1.-smoothstep(.0,.33+variation*1.81,d);
  vec3 gravel=texture2D(soil,p.xz*.48).rgb*vec3(1.51,1.3,1.17);
  ground=mix(ground,gravel,.85*nearLane);
  vec3 shell=mix(strand,strand*vec3(1.54,1.48,1.32)+vec3(.216,.215,.119),distant);
  ground=mix(ground,shell,sandband*(1.-.86*bare)*smoothstep(.26,2.,d));
  // A pale wash of surf over sand, then a shallow reef before deep water.
  float reef=smoothstep(92.,186.,d);
  float beach=h+canopy.g*.78-.427+sin(sunTime*.95+field.b*3.)*.217;
  float tideline=1.-smoothstep(.05,1.41,abs(beach+.19));
  vec3 shoal=mix(vec3(.022,.759,.573),vec3(.007,.134,.337),smoothstep(.32,10.,-beach));
  shoal*=.68+canopy.r*.21+field.b*.51;
  ground=mix(ground,shoal,(1.-smoothstep(-1.12,.12,beach))*reef);
  ground=mix(ground,vec3(1.24,1.58,1.35),tideline*reef*.72);
  diffuseColor.rgb*=ground;
`,ah=`
  // Road space in metres. Frequency ratios are integers over the
  // 8,192 m station wrap. Two survey strides avoid a repeating repair.
  vec2 st=vec2(at.x,at.z)*.296875;
  float lateral=abs(layer.x);
  float along=layer.y;
  float dirt=layer.z;
  float paintVisibility=vColor.g;
  vec3 asphalt=texture2D(map,st).rgb;
  vec3 aggregate=texture2D(map,vec2(-st.y,st.x)*2.).rgb;
  vec3 gravel=texture2D(soil,st*.83).rgb;
  float striation=texture2D(map,st.yx*.147).r;
  vec2 rect=vec2(.5+.472*layer.x,along*(117./8192.));
  float phase=along*(6.2831853/8192.);
  vec2 skew=vec2(.014*sin(phase*391.)+.018*sin(phase*109.),.257*sin(phase*17.));
  vec3 breakage=texture2D(paving,rect+skew).rgb;
  vec3 scars=texture2D(paving,vec2(1.-rect.x,along*(193./8192.)+.71)-skew.yx*.367).rgb;
  vec3 drift=texture2D(cover,vec2(.041*at.x,along*(137./8192.))).rgb;
  float grain=breakage.b+.32*(scars.b-.51);
  float lava=dot(asphalt,vec3(.2126,.7152,.0722));
  float fineL=dot(aggregate,vec3(.2126,.7152,.0722));
  float k=clamp(.61+1.8*lava+2.22*fineL+.38*(grain-.54)+.12*drift.b,.32,1.68);
  vec3 road=mix(vec3(.105,.112,.128),vec3(.178,.165,.152),drift.g*.71+striation*.62);
  float resurfaced=breakage.g*smoothstep(.16,.58,drift.b)+.28*scars.g;
  float fracture=clamp(breakage.r*(.518+.738*drift.g)+scars.r*.337,0.,1.);
  float rubber=smoothstep(.196,.336,cos(12.56637*(lateral-.295)+.11*cos(phase*161.)));
  float wear=1.-smoothstep(.016,.145,abs(abs(lateral-.517)-.244));
  road*=k*(.94+.096*drift.r-.13*wear-.024*rubber);
  road=mix(road,vec3(.057,.062,.074)*k,resurfaced*.807);
  road*=1.-.65*fracture;
  float w=max(.001,fwidth(lateral));
  float stripe=(1.-smoothstep(.013,.013+w,abs(lateral-.892)))*min(1.,.031/w);
  float lines=(1.-smoothstep(.012,.012+w,abs(lateral-.035)))*min(1.,.033/w);
  float dash=1.-smoothstep(1.44,1.64,abs(mod(along,8.)-4.));
  float centre=(1.-smoothstep(.014,.014+w,lateral))*min(1.,.031/w);
  float dense=smoothstep(.47,.89,1.-paintVisibility);
  float town=smoothstep(.79,.984,paintVisibility);
  float markings=mix(lines,centre*dash,town);
  float chips=smoothstep(.083,.425,grain-.39*fracture);
  float pigment=clamp((.634+.337*grain-.314*resurfaced)*chips,0.,1.);
  vec3 salt=vec3(.68,.655,.586)*k;
  vec3 yellow=vec3(.709,.421,.068)*k;
  vec3 accent=mix(yellow,salt,town);
  float fade=(1.-dense)*(.58+.389*paintVisibility);
  road=mix(road,accent,markings*pigment*fade);
  road=mix(road,salt,stripe*pigment*min(1.,fade+.083));
  // The edge is eroded by centimetres, with intermittent encroachment
  // of pale stone. Taper the paint before a transition to the dirt trail.
  float gravelL=dot(gravel,vec3(.33));
  float abrasion=grain*.061+.057*drift.r+.102*gravelL+.059*fracture;
  float boundary=smoothstep(.96,1.017,lateral+abrasion-.029);
  vec3 grit=gravel*vec3(1.47,1.37,1.25);
  road=mix(road,grit,boundary);
  vec3 trail=mix(grit*vec3(1.54,1.11,.863),asphalt*vec3(1.61,1.23,.976),.24);
  trail*=.923+.235*(1.-smoothstep(.021,.36,abs(lateral-.411)));
  vec3 grass=texture2D(shoreSand,st*.73).rgb;
  vec2 verge=texture2D(cover,st*.038).gb;
  float gritEdge=texture2D(soil,st.yx*1.661).r;
  float dropOff=smoothstep(.915,1.,lateral+(verge.g-.47)*.174+(gritEdge-gravelL)*.41);
  vec3 loam=mix(gravel*vec3(1.18,1.266,.819),grass*vec3(1.04,1.173,.67),.68*verge.r);
  trail=mix(trail,loam,dropOff*.87);
  float run=along*3.25;
  float edge=max(.022,fwidth(run));
  float board=floor(run);
  float score=abs(fract(run)-.5);
  float gap=smoothstep(.469-edge*.45,.469+edge*.55,score)*(1.-smoothstep(.23,.81,edge));
  float figure=texture2D(cliffs,vec2(at.x*.27,along*1.47+board*.51)).r;
  vec3 cedar=vec3(.358,.201,.096)*(.75+figure*.736+gravel.r*.82+.061*sin(board*71.));
  cedar*=1.-.47*gap;
  float boards=smoothstep(.077,.312,vColor.b);
  trail=mix(trail,cedar,boards);
  diffuseColor.rgb=mix(road,trail,dirt)*vColor.r/max(vec3(.001),vColor.rgb);
`;function nh(s,e){const t=Qi(new le({map:s.pavement,normalMap:s.normal,normalScale:new Re(.385,.385),side:ce,roughness:.85,vertexColors:!0}),{...s,sand:s.grass,rock:s.bark},e,"coast road",ah),o=Qi(new le({map:s.grass,side:ce,roughness:.938,vertexColors:!0}),s,e,"coast hill",Bs);return o.userData.archipelago={value:0},o.userData.rearCoast={value:0},o.userData.aftRange={value:127.2},{road:t,earth:o}}function ya(s,[e,t],[o,a]){let n=0,r=0;for(;n<t||r<a;)(n+1)*a<=(r+1)*t?(s.push(e+n,o+r,e+n+1),n++):(s.push(e+n,o+r,o+r+1),r++)}function Gi(s,e,t,o,a,n){const r=new ze;for(const[f,l,i]of[["position",s,3],["uv",e,2],["color",t,3],["coast",o,3]])r.setAttribute(f,new Se(l,i));r.setIndex(a),r.computeVertexNormals(),r.computeBoundingSphere();const c=new Me(r,n);return c.receiveShadow=!0,c}const Gt=[-.31,-.078,.01,.14,.32,.56,.86,1.27,1.85,2.6,3.5,4.55,5.87,7.32,9.15,11.37,12.73,14.1,15.72,17.4,19.1,21.28,23.33,25.73,28.51,31.6,34.9,38.3,42,46.1,50.5,55.2,60.6,65.5,71.3,77.4,83.1,90.4,105,121,138,156,174,192,211,231,252,274,297,321,346,372,399,427,456,486,517];for(let s=544;s<1300;s+=16)Gt.push(s);for(let s=1304;s<=2047;s+=31)Gt.push(s);function rh(s,e,t,o,a=72){const n=_f(e,s,a),r=Array.from({length:a+1},(k,z)=>wl(e.sample(s+z),n)),c=r.every(k=>k.presence<1e-4),f=[],l=[],i=[],h=[],p=[],d=[],u=[],m=re(s,8192);for(const k of[-1,1]){const z=d.length;for(const M of Gt){if(c&&M<59)continue;const C=M<3.75?1:M<26?2:M<59?3:M<107?4:M<443?8:M<1277?9:12,R=[f.length/3,a/C];d.push(R);for(let A=0;A<=a;A+=C){const F=r[A],T=M===Gt[0]?1-D(.016,.117,F.water):1,V=(M+F.width)*k*T,L=Ya(F,V,o),N=at(F,V);f.push(N,L,-A),l.push(N,m+A),h.push(M,F.bluff*D(.31,4,M)*(1-D(35,120,M)),F.salt);const Q=.93+.145*te(F.s*.059+M*.153)-.21*(1-D(.21,1.96,M));i.push(Q,Q,Q)}if(d.length>z+1){u[d.length-2]=p.length;const A=d.at(-2);k>0?ya(p,A,R):ya(p,R,A)}}}c||ya(p,d[0],d[Gt.length]);const g=[Gi(f,l,i,h,p,t.earth)];if(!c){const k=[],z=[],M=[],C=[],R=[];let A;for(const T of[-1.013,-.987,-.926,-.65,-.21,0,.21,.65,.926,.987,1.013]){const V=[k.length/3,a];r.forEach((L,N)=>{const Q=(1-D(.045,.88,L.water))*L.width,Y=L.trail*L.softness*(.101*S(L.s*.419+2*T)+.035*P(L.s*1.71-.87*T)),I=T*Q+Y*T**4*(1-L.water),_=L.y+L.bank*I-.053*T*T-.105*(J(T)>1)-L.water*L.water*1.86;k.push(I+L.x,_,-N),z.push(I,m+N);const $=1-.058*te(L.s*.083+1.2*T);M.push($,.05+.95*L.line,.024+.976*L.boardwalk),C.push(T,m+N,L.trail)}),A&&ya(R,A,V),A=V}const F=Gi(k,z,M,C,R,t.road);g.push(F)}const v=g[0].geometry,x=v.attributes.position.array,w=v.index.array;function b(k,z,M=0,C=at(k,z),R=null){if(R&&(R[0]=0,R[1]=0),c)return Ya(k,z,o);const A=z<0?-1:1,F=U((k.s-s+M)/a);let T=A<0?0:Gt.length,V=T+Gt.length-1;for(;V-T>1;){const $=T+V>>1,[ee,O]=d[$],X=F*O,se=Z(W(X),O-1),ie=3*(ee+se);A*(B(x[ie],x[ie+3],X-se)-C)>0?V=$:T=$}const L=d[T][1],N=d[V][1],Q=u[T],Y=W(L*F)+W(N*F),I=Q+3*Z(L+N,Y+3),_=-a*F;for(let $=Q+3*G(0,Y-3);$<I;$+=3){const ee=3*w[$],O=3*w[$+1],X=3*w[$+2],se=x[O]-x[ee],ie=x[O+2]-x[ee+2],ue=x[X]-x[ee],me=x[X+2]-x[ee+2],Ee=se*me-ie*ue;if(J(Ee)<1e-7)continue;const Je=C-x[ee],He=_-x[ee+2],tt=(Je*me-He*ue)/Ee,Ge=(He*se-Je*ie)/Ee;if(tt<-1e-4||Ge<-1e-4||tt+Ge>1.0001)continue;const rt=x[O+1]-x[ee+1],ht=x[X+1]-x[ee+1];return R&&(R[0]=(rt*me-ie*ht)/Ee,R[1]=(rt*ue-se*ht)/Ee),x[ee+1]+tt*rt+Ge*ht}return Ya(k,z,o)}const y=g[0].geometry.attributes.color.array;return b.shade=(k,z,M,C)=>{if(c)return;const R=J(z)-k.width,A=k.s-s,F=z>0?Gt.length:0;for(let T=0;T<Gt.length;T++){const V=Gt[T]-R;if(V>M)break;if(V<-M)continue;const[L,N]=d[F+T],Q=G(1,W((A-M)*N/a)),Y=Z(N-1,Math.ceil((A+M)*N/a));for(let I=Q;I<=Y;I++){const _=I*a/N-A,$=G(0,1-(V*V+_*_)/(M*M)),ee=(L+I)*3;y[ee]=y[ee+1]=y[ee+2]=Z(y[ee],1-C*$)}}},{meshes:g,path:r,sea:c,surface:b}}function vr(s,e){if(s.water>.012||s.trail>.09||s.softness<.996||s.y<7||s.town>.32)return 0;const t=319+(e>0?0:86),o=s.s+(e>0?43:121),a=W(o/t),n=re(o,t),r=t*(.557+.332*he(273+a+e*7)),c=e>0?D(6,29,s.y)*(.71+.29*s.drop):D(.24,.82,s.ridge)*D(82,181,s.y),f=e>0?9:78;return D(f,f+9,n)*(1-D(r-9,r,n))*D(.02,.36,c)*(1-D(.052,.316,s.town))}function ih(s){const e=new le({vertexColors:!0,roughness:.516,metalness:.152,side:ce});return e.onBeforeCompile=t=>{t.uniforms.saltSpray={value:s.rock},t.uniforms.lichen={value:s.groves};const o=`varying vec2 beamFace;varying float metalPart;
`;t.vertexShader=o+`attribute float grade;
`+t.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      beamFace=uv;metalPart=grade;
    `),t.fragmentShader=o+`uniform sampler2D saltSpray,lichen;
`+t.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 p=beamFace;
        vec3 plate=texture2D(saltSpray,p*vec2(.178,.57)).rgb;
        vec3 spots=texture2D(lichen,p.yx*vec2(.04,.083)).rgb;
        float layer=smoothstep(.068,.214,plate.r*.41+.71*plate.g);
        float oxide=smoothstep(.47,.691,.538*spots.g+.64*spots.b-.31*layer);
        float wear=clamp(.56+layer*.44+spots.r*.18,.52,1.18);
        vec3 steel=diffuseColor.rgb*wear;
        steel=mix(steel,vec3(.195,.067,.031),oxide*.47);
        diffuseColor.rgb=mix(steel,diffuseColor.rgb,metalPart);
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float edge=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
        reflectedLight.indirectSpecular+=vec3(.623,.759,.992)*(.012+.076*edge)*(1.-metalPart);
        reflectedLight.indirectDiffuse+=metalPart*diffuseColor.rgb*.27;
      `)},e}const En=[[.029,.688],[.011,.67],[-.006,.646],[-.022,.606],[.038,.556],[.03,.531],[-.025,.486],[-.006,.434],[.032,.413],[.072,.409]],Oi=9214109,Vn=4015433,Wi=12107459,ch=5326909;function lh(s,e,t){const o=e[0].s,a=[],n=[],r=[],c=[],f=[],l=(d,u,m,g,v,x,w=0)=>{const b=f.length,y=xe(v).multiplyScalar(x);for(const k of[d,u,m,g])a.push(k.x,k.y,k.z),r.push(y.r,y.g,y.b),n.push(re(o,3072)-k.z,k.y),f.push(w);c.push(b,b+1,b+2,b+2,b+1,b+3)},i=(d,u,m,g,v,x=1,w=0)=>{const b=[];for(const y of[-1,1])for(const k of[-1,1])for(const z of[-1,1])b.push(d.clone().addScaledVector(u,k).addScaledVector(m,z).addScaledVector(g,y));for(const[y,k,z,M,C]of[[0,1,2,3,.81],[4,6,5,7,.92],[0,2,4,6,.51],[1,5,3,7,1.09],[0,4,1,5,.72],[2,3,6,7,.77]])l(b[y],b[k],b[z],b[M],v,x*C,w)};for(let d=0;d<e.length-1;d++){const u=e[d],m=e[d+1];if(u.trail>.116||u.water>.043)continue;const g=o-u.s,v=P(u.yaw),x=S(u.yaw),w=y=>q(v*y,0,-x*y),b=y=>q(x*y,0,v*y);if(u.s%8===0&&u.line<.913){const y=q(u.x,u.y+.007,g);i(y,w(.047),q(0,.012,0),b(.062),13546870,.95,1),i(y.clone().add(b(.063)),w(.034),q(0,.01,0),b(.004),15902748,1,1)}for(const y of[-1,1]){const k=vr(u,y),z=vr(m,y);if(G(k,z)<.01)continue;const M=(Q,Y,I,_)=>{const $=y*(Q.width+.188+.15*(1-Y)+I);return q(Q.x+$,Q.y+y*Q.bank*Q.width+_*Y-.112*(1-Y)-.046,o-Q.s)},C=(Q,Y)=>M(u,k,Q,Y),R=(Q,Y)=>M(m,z,Q,Y),A=.81+.24*he(W(u.s/5)+91*y);for(let Q=1;Q<En.length;Q++){const Y=En[Q-1],I=En[Q];l(C(...Y),C(...I),R(...Y),R(...I),Q===1?Wi:Oi,A*[1,1.18,1.03,.917,.53,.688,1,.87,.77,.61][Q])}if(u.s%3||k<.35)continue;const F=C(.155,.323);if(i(F,w(.063),q(0,.632,0),b(.071),Vn),i(C(.092,.543),w(.075),q(0,.091,0),b(.103),ch),i(C(.017,.535),w(.012),q(0,.021,0),b(.024),Wi),u.s%12||k<.94)continue;const T=C(.032,.764);if(i(T,w(.054),q(0,.087,0),b(.024),Vn),i(T.clone().add(b(.025)),w(.038),q(0,.06,0),b(.003),y>0?15653293:16166473,.914,1),J(u.curvature)<.028||u.curvature*y>0||u.s%24)continue;const V=C(.38,1.183);i(V,w(.027),q(0,.91,0),b(.03),Oi);const L=C(.38,1.804);i(L,w(.254),q(0,.359,0),b(.025),Vn);const N=(Q,Y)=>L.clone().add(b(.038)).add(w(-y*Q)).add(q(0,Y,0));l(N(-.24,-.347),N(.24,-.347),N(-.24,.347),N(.24,.347),16035879,.996,1);for(const Q of[-1,1]){const Y=(I,_)=>N(I,_).add(b(.005));l(Y(-.012,0),Y(.19,0),Y(-.196,Q*.293),Y(.006,Q*.293),1251613,1,1)}}}if(!c.length)return;const h=new ze;h.setIndex(c);for(const[d,u,m]of[["position",a,3],["color",r,3],["uv",n,2],["grade",f,1]])h.setAttribute(d,new Se(u,m));h.computeVertexNormals();const p=new Me(h,t);p.name="Coastal edge protection",p.castShadow=p.receiveShadow=!0,p.userData.range=1040,s.add(p)}const Ze=16774876,qa=11443845,an=1849409,Mt=4080961,$o=[16774882,16037496,16770235,15846800],ka=[1470337,3170131,5800569,3764869],Sa=[12474420,12146486,13202755,10967088];function Nn(s,e=!1){const t=new ke,o=e?2:[1,2,2,3][s],a=o*2.91,n=6.8,r=2.64,c=s===0||s===2;if(t.box([0,-9.17,0],[n+.376,18.68,r*2+.4],qa),t.box([0,.235,0],[n+.476,.284,r*2+.592],Ze),t.box([0,a*.5+.112,0],[n,a+.147,r*2],$o[s]),c){t.box([0,a+.224,0],[n+.336,.395,r*2+.313],Ze);for(const f of[-1,1])t.box([0,a+.623,f*r],[n,.527,.187],$o[s]),t.box([f*n*.5,a+.623,0],[.196,.527,r*2+.133],$o[s]);t.box([-1.41,a+1.123,-.763],[3.11,1.72,2.56],$o[s]),t.box([-1.41,a+2.06,-.763],[3.28,.187,2.78],Ze),e||t.box([-1.47,a+1.124,.533],[.94,1.72,.056],ka[s])}else{for(const l of[-1,1])t.box([0,a+.51,l*1.428],[n+.65,.276,3.08],Sa[s],[l*.278,0,0]),t.box([0,a+.063,l*2.638],[n+.45,.174,.286],Ze);t.box([0,a+.917,0],[n+.74,.34,.27],Sa[s]),t.box([0,a+.4,0],[n,.644,2.295],$o[s])}t.box([2.045,a+.64,-1.21],[.562,1.927,.651],$o[s]),t.box([2.045,a+1.634,-1.21],[.764,.163,.834],Sa[s]);for(let f=0;f<o;f++){const l=1.685+f*2.91;for(const i of[-1,1]){const h=i*r;for(const p of[-1,0,1]){const d=2.15*p,u=!f&&!p&&i>0,m=u?1.967:1.467,g=u?1.271:l;if(t.box([d,g,h+i*.063],[u?1.23:.902,m,.164],u?ka[s]:an),!e){if(t.box([d,g+m*.5,h+i*.116],[u?1.47:1.24,.154,.223],Ze),u)t.box([d,.279,3.077],[1.577,.235,.817],qa),t.box([d,.103,3.563],[1.915,.193,.729],qa),t.box([d+.273,1.38,2.818],[.078,.097,.074],14003043);else if(t.box([d,l-.756,h+i*.17],[1.172,.116,.311],Ze),i>0){t.box([d,l,h+i*.157],[.045,1.39,.075],Ze),t.box([d,l+.214,h+i*.158],[.96,.049,.066],Ze);const v=re(p*7+s*5+f*11,9)===0;for(const x of[-1,1]){const w=d+(v?.234:.71)*x,b=v?.224:.079,y=v?0:x*(.112+.1*re(p+s+f,3));t.box([w,l,h+b],[.448,1.5,.094],ka[s],[0,y,0])}if(f===1&&p!==0&&s!==1){t.box([d,l-.608,h+.296],[.961,.227,.31],Sa[s]);for(let x=-2;x<=2;x++){const w=d+.178*x;t.put(new sr(.195,0),5402159,[w,l-.423,h+.328]),t.put(new sr(.102,0),s===2?14440545:12006473,[w+.031,l-.373+.042*S(x*31),h+.461])}}}}}for(const p of[-1,1]){const d=i*(n*.5+.058);if(t.box([d,l,p*1.367],[.14,1.35,.92],an),!e){t.box([d,l-.695,p*1.367],[.268,.126,1.216],Ze),t.box([d,l+.715,p*1.367],[.182,.139,1.131],Ze),t.box([d+i*.078,l,p*1.367],[.075,1.374,.043],Ze);for(const u of[-1,1])t.box([d,l,p*1.367+u*.647],[.145,1.381,.337],ka[s],[0,u*.107,0])}}}if(f===1&&s===1&&!e){t.box([0,3.214,r+.371],[n+.285,.157,1.18],Ze);for(let i=-9;i<=9;i++)t.box([i*.365,3.721,r+.903],[.051,.91,.044],Mt);t.box([0,4.174,r+.903],[n,.075,.082],Mt);for(const i of[-1,1])t.box([i*3.278,4.174,r+.436],[.076,.082,.96],Mt)}}if(!e&&(s===1||s===3)){const f=s===1?11091513:2782865;for(let l=-7;l<=7;l++){const i=l%2===0?Ze:f;t.box([l*.431,2.763,r+.674],[.434,.085,1.492],i,[.264,0,0]),t.box([l*.431,2.437,r+1.387],[.435,.264,.057],i)}for(const l of[-1,1])t.line([l*2.918,2.14,r+.073],[l*2.918,2.513,r+1.344],.052,.045,Mt)}if(s===0&&!e){for(const f of[-1,1])t.box([f*2.8,1.408,r+1.37],[.141,2.805,.148],8609853),t.box([0,2.83,r+.67+f*.71],[n,.112,.149],7755064);for(let f=-6;f<=6;f++)t.box([f*.522,2.952,r+.739],[.213,.11,1.799],f%3?Ze:3772062)}return t.build()}function fh(){const s=new ke;s.box([0,-3.657,0],[5.216,8.58,5.216],qa),s.box([0,5.2,0],[4.364,10.571,4.364],16773844);for(const e of[.5,6.763,10.28,14.18])s.box([0,e,0],[4.828,.314,4.828],Ze),s.box([0,e-.185,0],[4.567,.16,4.567],13282955);for(const e of[-1,1]){s.box([0,3.6,2.189*e],[.748,2.636,.125],an),s.box([2.189*e,3.6,0],[.125,2.636,.748],an),s.cyl([0,8.552,2.224*e],1.159,1.159,.123,3627878,24,[H/2,0,0]),s.cyl([0,8.552,2.32*e],1.029,1.029,.106,Ze,24,[H/2,0,0]),s.box([.064,8.894,2.388*e],[.078,.826,.061],Mt,[0,0,-.215]),s.box([-.215,8.423,2.388*e],[.682,.078,.061],Mt,[0,0,.623]);for(const t of[-1,1])s.box([t*1.667,12.26,1.667*e],[.65,3.715,.65],Ze)}return s.cyl([0,12.548,0],.591,.917,1.59,11895359,18),s.cyl([0,11.711,0],.939,1.26,.34,10253117,18),s.cyl([0,14.993,0],2.12,2.12,1.563,Ze,24),s.put(new na(2.143,24,12,0,K,0,H*.5),2190489,[0,15.714,0]),s.cyl([0,18.232,0],.062,.113,1.28,13216355,7),s.build()}function hh(){const s=new ke;s.cyl([0,.44,0],.111,.161,1.014,Mt,8),s.cyl([0,1.89,0],.052,.088,3.694,Mt,8),s.cyl([0,3.748,0],.215,.071,.231,Mt,8),s.cyl([0,4.063,0],.209,.16,.443,16770208,6),s.cyl([0,4.421,0],.079,.306,.298,Mt,6),s.cyl([0,4.605,0],.027,.066,.14,Mt,6);for(let e=0;e<6;e++){const t=K*e/6;s.cyl([Math.cos(t)*.193,4.064,S(t)*.193],.016,.017,.504,Mt,4)}return s.build()}function dh(s,e){const t=new le({vertexColors:!0,roughness:.91});return t.onBeforeCompile=o=>{Object.assign(o.uniforms,{stucco:{value:s.sand},masonry:{value:s.rock},t:e.now,zAdvance:e.zTravel}),o.vertexShader=`varying vec3 localWall,worldWall; varying vec2 address;
`+o.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        localWall=position;
        address=vec2(fract(dot(instanceMatrix[3].xz,vec2(.3731,.7413))),abs(normal.x));
        worldWall=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      `),o.fragmentShader=`varying vec3 localWall,worldWall;varying vec2 address;uniform sampler2D stucco,masonry;uniform float t,zAdvance;
`+Yo+`
`+o.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 st=vec2(localWall.x+localWall.z,localWall.y+localWall.z*.57);
        float wash=texture2D(stucco,st*.317).g;
        float age=texture2D(stucco,st*.068).r;
        diffuseColor.rgb*=.742+.651*wash+.397*age;
        diffuseColor.rgb*=.56+.44*smoothstep(-.56,1.69,localWall.y+wash);
        vec3 slate=texture2D(masonry,st*.173).rgb;
        if(localWall.y<.17)diffuseColor.rgb*=.68+2.917*slate;
        float side=step(.56,address.y);
        float across=mix(localWall.x/2.15,localWall.z/2.734-.5,side);
        float storey=floor(localWall.y/2.91);
        float seed=fract(address.x*7.316+storey*.641+.763*floor(across+.5));
        vec2 windowUV=vec2((fract(across+.5)-.5)*mix(2.15,2.734,side),
          mod(localWall.y,2.91)-1.685);
        if(vColor.r>.43&&vColor.g>.22){
          vec3 tint=mix(vec3(1.031,.93,.84),vec3(.936,1.05,1.127),address.x);
          diffuseColor.rgb*=tint;
          vec2 frame=max(abs(windowUV)-vec2(.556,.829),vec2(0.));
          diffuseColor.rgb*=1.-.185*exp(-9.52*length(frame));
        }
        if(vColor.b>2.6*vColor.r&&vColor.b<.089){
          vec3 direction=reflect(-normalize(vViewPosition),normalize(vNormal));
          direction=inverseTransformDirection(direction,viewMatrix);
          float gleam=smoothstep(-.11,.216,direction.y+.047*age);
          float slat=.5+.5*sin(localWall.y*56.34);
          float fold=.54+.46*cos(windowUV.x*28.);
          vec3 reflection=mix(vec3(.007,.023,.028),vec3(.086,.209,.294),gleam);
          vec3 blinds=mix(vec3(.269,.223,.149),vec3(.32,.312,.289),seed);
          float closed=smoothstep(.023,.046,windowUV.y-.897+1.47*pow(seed,2.));
          float curtain=smoothstep(.21,.431,abs(windowUV.x))*step(.51,fract(seed*4.19));
          diffuseColor.rgb+=reflection*(.52+.68*fract(seed*91.319));
          diffuseColor.rgb=mix(diffuseColor.rgb,blinds*(.723+.189*slat+.165*fold),max(closed,curtain*.53));
        }else if(vColor.g>2.1*vColor.r){
          float slat=sin(localWall.y*63.);
          float clarity=1.-smoothstep(.047,.11,fwidth(localWall.y));
          diffuseColor.rgb*=.87+.187*slat*clarity;
        }
        if(vColor.r>vColor.g*1.94){
          vec2 tile=localWall.xz*vec2(5.,3.);
          float width=fwidth(tile.x);
          float ridge=sin(tile.x*6.283);
          float rows=1.-smoothstep(.423,.48,abs(fract(tile.y)-.5));
          diffuseColor.rgb*=1.+(.173*ridge+.221*rows-.151)*(1.-smoothstep(.34,.67,width));
        }
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=cloudShade(worldWall,t,zAdvance);
      `).replace("#include <fog_fragment>",qo)},t}function ph(s,e,t){const o=dh(e,t);for(let a=0;a<4;a++)s("villa"+a,Nn(a),o,!0,647);s("rooftops",Nn(1,!0),o,!1,991),s("terraces",Nn(0,!0),o,!1,991),s("tower",fh(),o,!0,1054),s("lantern",hh(),null,!0,420)}function uh(s,e,t,o){for(let a=0;a<s.length-1;a++){const n=s[a];if(n.town<.255||n.softness<.99)continue;const r=Math.round((n.s-1289)/1471),c=1289+r*1471,f=re(r,3)===1;if(n.s===c-19&&n.town>.6&&re(r,3)!==2){const l=-(n.width+15),i=at(n,l);t("tower",i,e(n,l)-.16,-a,1.12,1.12,1.12,n.yaw+H/2)}if(n.town>.52&&n.s%34===0){const l=n.s%68===0?1:-1;t("lantern",n.x+l*(n.width+.618),n.y+l*n.bank*n.width+.178,-a,1,1,1)}for(const l of[-1,1])for(let i=0;i<5;i++){const h=[16,19,17,23,31][i];if(re(n.s+i*13+l*17,h)!==0||l<0&&i===1&&J(n.s-c+19)<9)continue;const p=l<0?.927:f?.827:.574;if(o()>p*Z(1,n.town*1.28))continue;const d=i===0,u=d?(6.37+1.44*o())*Math.hypot(1,n.dx):[0,18,31,48,70][i]+o()*3.782,m=l*(n.width+u),g=at(n,m),v=e(n,m);if(v<.45||!Number.isFinite(v))continue;const x=J(e(n,m+3)-e(n,m-3));if(x>5.12||v>n.y+19&&i>2)continue;const w=.84+o()*.337,b=W(he(n.s+r*431+i*73+l*1963)*4),y=n.yaw-l*H*.5+(o()-.5)*(d?.29:.74),k=i<2?"villa"+b:b<2?"rooftops":"terraces";e.shade(n,m,6.75*w,.61);const z=.843+o()*.216;t(k,g,v+.239+x*.127,-a,w,w*(.91+o()*.25),w,y,z)}}}function mh({path:s,j:e,side:t,route:o,root:a,away:n,angle:r,tilt:c,w:f,h:l,positions:i}){const h=s[e];let p=h.width+n;const d=Math.cos(r),u=Math.sin(r),m=Math.cos(c),g=Math.sin(c),v=s.length-1,x=[],w=z=>s[z]??(x[z+v]??=o.sample(h.s+z-e,!1)),b=a(p*t);let y=p,k=p;for(let z=0;z<i.length;z+=3){const M=i[z]*f,C=i[z+1]*l,R=i[z+2]*f,A=M*m-C*g,F=d*A+u*R,T=g*M+m*C,V=u*A-d*R,L=e+V,N=Math.floor(L),Q=L-N,Y=N<0||N>v?w(N):s[N],I=N<-1||N>=v?w(N+1):s[N+1],$=(Y.x+Q*(I.x-Y.x)-h.x+t*(Y.width+Q*(I.width-Y.width))-F)*t+.36;$<=p||(k=Math.max(k,$),b+T<Y.y+Q*(I.y-Y.y)+5.25&&(y=Math.max(y,$)))}return y>p&&a(y*t)<b-.08&&(y=k),y*t}const bl=new WeakMap,gh=xe(16776684);function vh(s,e){const t=new le({vertexColors:!0,side:ce,roughness:.982,map:s.canopy,alphaTest:.341});return t.onBeforeCompile=o=>{Object.assign(o.uniforms,{tide:e.now,advance:e.zTravel}),o.vertexShader=`varying vec3 pos;uniform float tide,advance;
`+o.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec4 v=vec4(position,1.);
        #ifdef USE_INSTANCING
          v=instanceMatrix*v;
        #endif
        pos=(modelMatrix*v).xyz;
        // Accumulate an integer number of gusts in 92,160 m.
        float phase=(pos.z+advance)*(6.28318530718/92160.);
        float gust=.75*sin(tide*1.7+10854.*phase+pos.x*.515)+
                     .37*sin(tide*2.22+7334.*phase+pos.y*.74);
        transformed.x+=.036*fract(uv.y*4.)*gust;
        #ifndef USE_INSTANCING
          float dist=distance(cameraPosition,pos);
          float forest=1.-step(.5,uv.y);
          float fade=mix(5.1*smoothstep(82.,141.,dist),34.*smoothstep(578.,818.,dist),forest);
          transformed.y-=fade;
        #endif
      `),o.fragmentShader=`varying vec3 pos;uniform float tide,advance;
`+Yo+`
`+o.fragmentShader.replace("#include <fog_fragment>",qo).replace("#include <normal_fragment_maps>","normal=normalize(vNormal);").replace("#include <color_fragment>",`
        #include <color_fragment>
        float tone=dot(diffuseColor.rgb,vec3(.24,.67,.09));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(tone),.206)*vec3(.90,.80,1.11);
        // Distinguish the cooler understorey and the sunlit leaf tips.
        if(vMapUv.y<.50&&(vMapUv.y>.25||vMapUv.x<.50))
          diffuseColor.rgb*=vec3(.368,.744,.592);
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float shadow=cloudShade(pos,tide,advance);
        reflectedLight.directDiffuse*=shadow;
        reflectedLight.directSpecular*=.028;
        reflectedLight.indirectSpecular*=.028;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.106;
      `)},t}function Ws(s,e,t,o,a,n,r,c,f,l=0,i=0,h=2,p=0,d=0){const u=r%4*.25,m=1-W(r/4)*.25,g=a*.5,v=n*S(l),x=.0013,w=gh.clone().multiplyScalar(f),b=w.clone().multiplyScalar(r>=12?.46:.37);for(let y=0;y<h;y++){const k=c+y*H/h,z=S(k),M=P(k),C=e+v*z,R=t+n*P(l),A=o+v*M,F=U(g*(p*M+d*z),-.74*n,.74*n),T=s.add(e-g*M,t-F,o+g*z,u+x,m-.25+x,b);s.add(e+g*M,t+F,o-g*z,u+.25-x,m-.25+x,b),s.add(C-g*M,R+i-.53*F,A+g*z,u+x,m-x,w),s.add(C+g*M,R-i+.53*F,A-g*z,u+.25-x,m-x,w),s.quad(T,T+1,T+2,T+3)}}function xh(s,e,t){const o=new lt,a=be(s),{wood:n,canopy:r}=t.trees[e],c=8+e*2,f=e?1.94:-.29;for(let p=0;p<r.length;p+=5){const d=r[p],u=r[p+1],m=r[p+2],g=r[p+3],v=r[p+4]*(1.29+a()*.247),x=(a()-.52)*1.38,w=a()*K,b=(.51+a()*.54)*(.17+g*1.12);Ws(o,d,u-v*.46*P(x),m,v*1.07,v,c+(a()<.61?1:0),w,b,x,(a()-.5)*v*.39,2)}const l=o.build(!1),i=l.attributes.position,h=l.attributes.normal;for(let p=0;p<i.count;p++){const d=q(i.getX(p)*.48,.68+(i.getY(p)-5)*.41,(i.getZ(p)-f)*.5);d.x+=.67*h.getX(p),d.y+=.464*h.getY(p),d.z+=.67*h.getZ(p),d.normalize(),h.setXYZ(p,d.x,d.y,d.z)}return[n,l]}function wh(s,e){const t=new le({vertexColors:!0,map:s,roughness:.82,alphaTest:.32,side:ce});return t.onBeforeCompile=o=>{Object.assign(o.uniforms,{tide:e.now,advance:e.zTravel});const a=`varying vec3 pos;uniform float tide,advance;
`;o.vertexShader=a+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      pos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      float phase=(pos.z+advance)*(6.28318530718/92160.);
      transformed.x+=.043*max(0.,position.y)*sin(1.9*tide+10129.*phase+.53*pos.x);
      transformed.y-=3.6*smoothstep(58.,91.,distance(cameraPosition,pos));
    `),o.fragmentShader=a+Yo+`
`+o.fragmentShader.replace("#include <fog_fragment>",qo).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float shade=cloudShade(pos,tide,advance);
        reflectedLight.directDiffuse*=shade;
        reflectedLight.directSpecular*=.56*shade;
        reflectedLight.indirectDiffuse+=.154*diffuseColor.rgb;
      `)},t}function bh(s,e,t,o){const a=be(W(e[0].s*7919+t.seed*67+67491)),n=[0,0];for(let r=0;r+1<e.length;r++){const c=e[r];if(!(c.softness<.995||c.water>.025||c.y<.18||c.town>.516))for(const f of[-1,1]){const l=te(.059*c.s+f*176)+.25*c.jungles;if(a()>(.17+.41*l)*(1-.61*c.high))continue;const i=a()<.55+.274*c.jungles,h=W(a()*2)+(i?0:2),p=i?1.57+a()*1.22:.657+a()*.72,d=p*(i?.647:.96),u=d*Math.hypot(1,c.dx)+.18+a()**1.72*(i?1.56:3.45),m=f*(c.width+u),g=c.x+m,v=o(c,m,0,g,n);if(v<.06||Math.hypot(...n)>1.106)continue;const x=(.73+a()*.493)*Ys(n);o.shade(c,m,d*1.62,.48),s("leaf"+h,g,v-.034,-r,p,p,p,K*a(),x,.35*Math.atan(n[0]))}}}function yh(){const s=new lt,e=be(6382),t=xe(5865016),o=xe(8562494),a=xe(3231795);for(let n=0;n<21;n++){const r=n*2.399+.11*e(),c=S(r),f=P(r),l=1.83+e()*1.21,i=.18*l;let h;for(let p=0;p<=8;p++){const d=p/8,u=i*S(H*d)**.76*.47+.003,m=d*l*(.35+n*.023),g=l*(d*(1.55-.038*n)-.744*d*d)-.07,v=m*f,x=m*c,w=s.add(v-c*u,g,x+f*u,0,d,a);s.add(v,g+.31*u,x,.5,d,o),s.add(v+c*u,g,x-f*u,1,d,t),p&&(s.quad(h,h+1,w,w+1),s.quad(h+1,h+2,w+1,w+2)),h=w}}return s.build(!0)}function Yi(s,e){const t=new le({vertexColors:!0,side:ce,roughness:.75});return t.customProgramCacheKey=()=>e?"strappy leaves":"palm leaves",t.onBeforeCompile=o=>{Object.assign(o.uniforms,{tide:s.now,advance:s.zTravel});const a=`varying vec3 pos;varying vec2 blade;uniform float tide,advance;
`;o.vertexShader=a+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      blade=uv;
      pos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      float phase=(pos.z+advance)*(6.28318530718/92160.);
      float wave=sin(2.17*tide+7875.*phase+.538*pos.x);
      float wag=sin(tide*3.55+14149.*phase+pos.x+pos.y*.77);
      float weight=${e?"uv.y*uv.y":"smoothstep(.382,4.52,length(position.xz))"};
      transformed.x+=weight*(.131*wave+.063*wag);
      transformed.y+=weight*(.051*wave+.072*wag);
      transformed.z+=weight*.054*wag;
    `),o.fragmentShader=a+Yo+`
`+o.fragmentShader.replace("#include <fog_fragment>",qo).replace("#include <color_fragment>",`
        #include <color_fragment>
        ${e?`
        float r=abs(blade.x-.5)*2.;
        float veins=blade.y*218.-r*3.4+sin(blade.x*8.)*1.72;
        float lines=1.-smoothstep(.4,3.5,fwidth(veins));
        float rib=smoothstep(.947,.998,1.-r);
        diffuseColor.rgb*=.71+.47*blade.y+.144*rib+lines*(.153*sin(veins)+.096*cos(1.28*veins));
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.72,1.09,.68),
          smoothstep(.817,.974,r+.14*sin(6.94*blade.y)));
        `:`
        diffuseColor.rgb*=.87+.32*blade.y;
        `}
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float shade=cloudShade(pos,tide,advance);
        reflectedLight.directDiffuse*=shade;
        reflectedLight.directSpecular*=.383*shade;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.173;
      `)},t}const Ys=s=>.51+.51*D(-.48,.59,(.74-.45*s[0]-.63*s[1])/Math.hypot(1,s[0],s[1]));function kh(s,e,t,o){const a=be(W(e[0].s*7479+t.seed*5387+47737)),n=[0,0];for(let r=0;r+3<e.length;r+=3)for(const c of[-1,1])for(let f=0;f<23;f++){const l=r+W(a()*3),i=e[l];if(i.presence<.993||i.water>.035)continue;const h=11+2.8*(a()+f)**1.44;if(h<45&&i.town>.3)continue;const p=te(.023*i.s+.017*h+17*c)+.588*te(.036*h-.0098*i.s+181),d=D(.24,.87,p),u=U(.94-.25*i.high-.17*i.trail);if(a()>.62*d*u)continue;const m=(i.width+h)*c,g=G(-l,.77*(a()-.5)),v=at(i,m),x=o(i,m,g,v,n);if(x<2.9)continue;const w=Math.hypot(n[0],n[1]);if(w>1.19||w>.76&&a()<.44)continue;const b=(5.98+a()*8.3)*(.736+.446*D(6,112,h)),y=w>.73||a()<.49,k=x<28&&a()<.71?15:i.trail>.47&&a()<.31?14:a()<.67?12:13,z=b*(y?.776:1.22),M=z*(y?1.24:.962)*(.83+a()*.42),C=(.438+a()*.319)*(.81+d*.224)*Ys(n),R=M*.5+z*.11;h<R*Math.hypot(1,J(i.dx)+.57)+1||(o.shade(i,m,M*.994,.684),Ws(s,v,x-z*(y?.261:.165),-l-g,M,z,k,a()*H,C,.19*(a()-.5),z*(a()-.5)*.138,3,.58*n[0],.58*n[1]))}}const Ls=155;function Sh(s,e,t){const o=vh(e,t),a=new le({map:e.bark,roughness:.94,side:ce}),n=new le({map:e.bark,vertexColors:!0,roughness:1}),[r,c]=O0(),f=[];f[2]=c.attributes.position.array,bl.set(o,f),s("palm",r,a,!0,Ls),s("crown",c,Yi(t,!1),!0,Ls),s("flax",yh(),Yi(t,!0),!0,132);for(let i=0;i<2;i++){const[h,p]=xh(635+i*2464,i,e.flora);f[i]=p.attributes.position.array,s("stem"+i,h,n,!0,Ls),s("broad"+i,p,o,!0,Ls)}const l=e.flora.textures.map(i=>wh(i,t));return e.flora.plants.forEach((i,h)=>s("leaf"+h,i,l[h>>1],!0,96)),o}function zh(s,e,t,o,a,n){const r=new lt,c=[0,0],f=new lt,l=new lt,i=be(W(e[0].s*3849+t.seed*919+79081));function h(u,m,g,v,x,w,b,y,k=!0){const z=u.town>.39?1.384:.035,M=.505*w+.122*x,C=Math.min(.53,.6*M*Math.abs(u.curvature)*(1+u.dx*u.dx)**1.5),R=(u.width+G(b,M*Math.hypot(1,Math.abs(u.dx)+C)+z))*m,A=G(-g,i()-.5),F=at(u,R)+u.dx*A,T=-g-A,V=n(u,R,A,F,c)-.08;if(V<.09)return;const L=Math.hypot(c[0],c[1]),N=i()*H,Q=(i()-.5)*.21,Y=x*(i()-.5)*.17;if(L>1.53&&x>1.9||n.onSteps?.(F,T,M))return;const I=k?.87:.58;x>1.4&&n.shade(u,R,w*.852,.49),Ws(k?f:l,F,V-x*(k?.245:.228),T,w,x*(k?1.18:1),v,N,y*.768*Ys(c),Q,Y,k?2:3,I*c[0],I*c[1])}function p(u,m,g,v,x,w,b=1){const y=K*i();if(u.town>.39&&(v=G(v,2.36)),n(u,(u.width+v)*m)<.577)return;const k=x===2,z=k?(i()-.51)*.24:(i()-.5)*.113,M=k?w*(.93+i()*.35):w,C=k?w:w*(.8+i()*.47),R=mh({path:e,j:g,side:m,route:t,root:T=>n(u,T),away:v,angle:y,tilt:z,w:C,h:M,positions:bl.get(o)[x]}),A=u.x+R,F=n(u,R,0,A,c)-(k?.52:.145);F<.33||(n.shade(u,R,2.847*w,.522),k?(Ws(r,A,F-.39*M,-g,10.7*w,11.29*M,15,y,b*.79*Ys(c)),a("palm",A,F,-g,w,M,w,y,b*1.62,z),a("crown",A,F,-g,w,M,w,y,b*1.045,z)):(Ws(r,A,F-.65*w,-g,10.6*C,(x?10.34:9.93)*w,12+x,y,b*.87*Ys(c)),a("stem"+x,A,F,-g,C,w,C,y,b*1.54,z),a("broad"+x,A,F,-g,C,w,C,y,b,z)))}for(let u=0;u+1<e.length;u++){const m=e[u],g=m.s;if(m.softness<.995||m.water>.025||m.y<.16)continue;const v=m.trail>.47;for(const x of[-1,1]){const w=x>0,b=.68+.31*te(.087*g+x*8),y=U(w?.81*m.ridge+.67*m.high:.4*m.ridge+.3*m.high),k=(m.town>.32||m.low>.19||v)&&te(.084*g+x*44)>.563,z=te(g*.12+x*2.31),M=!v&&m.high<.592,C=m.town>.38;if(C){if(i()<.089){const A=6.4+i()*6.8;h(m,x,u,14,A,A*(.314+i()*.175),3.9+i()*2.9,.64,!1)}if(i()<.46){const A=1.47+i()*.87;h(m,x,u,i()<.33?6:4,A,A*(.86+i()*.83),2.218+i()*4.27,b*.89,!1)}if(i()<.39){const A=6.01+i()*7.213;h(m,x,u,i()<.49?13:14,A,A*(.61+i()*.34),12+i()*35,b*.74,!1)}}for(let A=0;A<(C?4:9);A++){const F=.093+i()**2*(A<6?1.4:6.1),T=C?A===3:A>5;if(T&&w&&m.high>.48&&i()<.69)continue;const V=(T?.813+i()*1.54:.31+i()*.73)*(.73+.52*z),L=(T?.81+i()*.65:.33+i()*.453)*(.64+.73*z)*(1-y*.33),N=T?k?5+W(he(53+x+W(g/16))*3):4:i()<.15&&k?3:i()>.5?0:m.jungles>.52?2:1;h(m,x,u,N,L,V,F,b*(.82+i()*.57))}if(M&&i()<.18*(1-y)*(1-.74*m.town)){const A=2.31+i()*2.64,F=.52+i()*.62,T=x*(m.width+G(A,2.61*F*Math.hypot(1,m.dx)+.12)),V=n(m,T);V>.42&&a("flax",m.x+T,V-.12,-u,F,F,F,i()*K,b)}if(i()<.79*(1-.947*m.town)){const A=5.4+i()*16,F=.86+i()*3.54;h(m,x,u,4,F,F*(.9+i()),A,b*(.76+i()*.47))}const R=te(.029*g+x*51)+te(.008*g+x*67)*.46;if(v){if(R>.613&&i()<.29){const A=3.1+i()*17.4,F=5.95+i()*9.6;h(m,x,u,14,F,F*.76,A,b*.89,!1)}}else{const A=(.058+.109*m.jungles)*(1-y*.91);if(R>.473&&m.town<.68&&i()<A){const F=i()<.36?1:0,T=.74+i()*.632;p(m,x,u,2.4+i()*4.14,F,T,b)}M&&(g+(w?1:8))%(C?33:w?18:15)===0&&m.salt<.95&&m.high<.63&&p(m,x,u,1.38+i()*3.29,2,.66+i()*.589,b)}if(!C&&(R>.47||!w))for(let A=0;A<3;A++){if(i()>.42*(.75+.25*R)*(1-.81*y))continue;const F=9.36+i()**1.3*53,T=(6.46+i()*9.84)*(.95+.19*R),V=v?14:m.y<55&&i()>.64?15:12+W(i()*1.94);h(m,x,u,V,T,T*(.78+i()*.54),F,b*(.53+i()*.57),!1)}}}for(let u=0;u+1<e.length;u++){const m=e[u],g=W(m.s/83);m.s===g*83+W(12+57*he(812+g+t.seed))&&(m.high<.67||m.ridge<.53||m.trail>.1||m.water>0||m.softness<.995||p(m,-1,u,2.12+i(),1,1.04+.314*i(),.88))}bh(a,e,t,n),kh(l,e,t,n);const d=(u,m,g,v=-1/0)=>{if(!u.pos.length)return;const x=u.build(!1),w=x.attributes.normal.array;for(let y=0;y<w.length;y+=3){const k=w[y]*.36,z=w[y+2]*.36,M=1/Math.sqrt(k*k+z*z+1);w[y]=k*M,w[y+1]=M,w[y+2]=z*M}const b=new Me(x,o);b.userData.near=v,b.castShadow=g,b.receiveShadow=g,b.userData.range=m,s.add(b)};d(f,143,!0),d(l,822,!1),d(r,822,!1,Ls)}const Mh=16777215;function Ch(){const s=new ke;s.cyl([0,-4.86,0],4.137,5.983,10.563,8156522,21),s.cyl([0,.287,0],4.251,4.199,.556,14604483,21),s.cyl([0,1.13,0],3.015,3.327,1.173,11385789,21);for(let e=0;e<4;e++)s.cyl([0,1.86+3.72*e,0],2.67-e*.29,2.96-e*.29,3.72,e===2?14110005:16512740,22);s.cyl([0,15,0],2.53,2.1,.54,2503236,24),s.cyl([0,16.7,0],1.28,1.28,2.9,16766090,16),s.cyl([0,18.8,0],.15,2.12,1.75,12072999,21);for(let e=0;e<16;e++){const t=K*e/16;s.cyl([P(t)*2.4,15.78,S(t)*2.4],.04,.04,1.16,3426392,4),e%2===0&&s.cyl([P(t)*1.32,16.7,S(t)*1.32],.096,.096,2.9,3360600,5)}s.put(new Jt(2.4,.068,5,24),3426392,[0,16.29,0],[H*.5,0,0]);for(let e=0;e<4;e++)s.box([0,2.3+3.6*e,2.87-.29*e],[.65,1.37,.23],2109504);return s.cyl([0,20.324,0],.039,.089,1.583,15190404,8),s.box([0,1.91,-2.866],[1.229,2.768,.181],10178354),s.box([0,3.449,-2.976],[1.75,.19,.926],16773593),s.build()}function Dh(){const s=new ke;s.ball([0,.193,0],[5.18,1.241,1.452],16250867),s.ball([0,.365,0],[5.29,.318,1.477],2180698),s.box([-.61,1.179,0],[4.61,.519,1.79],3564153),s.box([-.61,1.481,0],[4.794,.144,1.967],16774886),s.cyl([0,6,0],.053,.081,12.611,12565426,6);for(let e=0;e<2;e++){const t=e?1:-1,o=new ze,a=[],n=[],r=[];for(let c=0;c<=8;c++){const f=c/8;for(let l=0;l<=6;l++){const i=l/6,h=.539*S(i*H)*(1-f);if(a.push((.155+4.483*i*(1-.956*f))*t,1.744+f*(e?9.911:8.153),h+.749*t*i*(1-f)),n.push(i,f),l&&c){const p=c*7+l;r.push(p-8,p-7,p,p,p-1,p-8)}}}o.setAttribute("position",new Se(a,3)),o.setAttribute("uv",new Se(n,2)),o.setIndex(r),o.computeVertexNormals(),s.put(o,e?16775134:16118769,[0,0,0]),s.line([t*.25,1.688,0],[t*4.666,1.688,t*.747],.041,.064,11570014),s.line([0,12.135,0],[t*4.875,.915,0],.029,.027,10661043)}return s.build()}function qi(s=!1){const e=new ke;for(let t=0;t<22;t++){const o=t*K/22,a=t%2===0?s?2203554:14240045:s?16774873:16762728,n=new na(1,3,11,o,K/22+.007),r=n.attributes.position;for(let c=0;c<r.count;c++){let f=r.getY(c),l=(4.02+1.59*f)*(c%4===0||c%4===3?.969:1.03);r.setXYZ(c,r.getX(c)*l,9+5*f,r.getZ(c)*l)}n.computeVertexNormals(),e.put(n,a,[0,0,0])}e.box([0,.5,0],[1.45,1.1,1.45],8673338),e.cyl([0,4.115,0],1.687,.745,1.941,7552297,16),e.box([0,1.063,0],[1.521,.125,1.521],4533537);for(let t of[-1,1])for(let o of[-1,1])e.line([t*.69,1,o*.69],[t*.82,5,o*.82],.046,.06,5649444,4);return e.build()}function Th(s){const e=new le({map:s.basalt.diffuse,normalMap:s.basalt.normal,vertexColors:!0,normalScale:new Re(.842,.842),roughness:.937});return e.onBeforeCompile=t=>{Object.assign(t.uniforms,{moss:{value:s.grass},cover:{value:s.groves}}),t.vertexShader=`varying vec3 stonePoint;
`+t.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      stonePoint=(instanceMatrix*vec4(position,1.)).xyz;
    `),t.fragmentShader=`varying vec3 stonePoint;uniform sampler2D moss,cover;
`+t.fragmentShader.replace("#include <map_fragment>",`
        #include <map_fragment>
        vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);
        vec2 st=stonePoint.xz*.41+vec2(.11,.26)*stonePoint.y;
        float cracks=texture2D(cover,st*.086).g;
        float grass=texture2D(moss,st*.716).g;
        vec3 fern=vec3(.147,.184,.076)*(.33+grass*2.36);
        float soil=smoothstep(.832,1.564,n.y+cracks*.58+grass*.73);
        diffuseColor.rgb*=mix(vec3(1.33,1.31,1.57),4.16*fern,.717*soil);
      `).replace("#include <fog_fragment>",qo)},e}function Ji(s,e,t){const o=new le({vertexColors:!0,roughness:.92,side:ce});return o.customProgramCacheKey=()=>s?"rigging":"balloon",o.onBeforeCompile=a=>{Object.assign(a.uniforms,{clock:e.now,surge:t}),a.vertexShader=`uniform float clock,surge;
`+a.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 center=(modelMatrix*instanceMatrix[3]).xyz;
        float phase=instanceMatrix[3].x*.253+instanceMatrix[3].z*.079;
        ${s?`
          float reach=1.-smoothstep(233.,305.,distance(cameraPosition,center));
          transformed.z+=.036*sin(clock*.858+phase)*position.y;
          transformed.y+=.126*sin(clock*1.781+phase)+.034*cos(clock*1.21+phase)*position.x;
          transformed.y+=surge*(1.34*reach-1.32)/length(instanceMatrix[1].xyz);
        `:`
          transformed.x+=1.962*sin(clock*.115+phase);
          transformed.y+=1.238*cos(clock*.13+phase);
        `}
      `),a.fragmentShader=a.fragmentShader.replace("#include <fog_fragment>",qo)},o}function Ah(s,e,t,o){for(let a=0;a<s.length-1;a++){const n=s[a];if(n.presence<.99||n.water>.01||n.town>.327)continue;const r=n.bluff>.35||n.softness<.846;if(r&&a%6===0){const m=1.682+o()*3.879,g=-(n.width+G(1.74*m*Math.hypot(1,n.dx),8.64+o()*17.28)),v=e(n,g);v>.3&&(t("stone2",at(n,g),v-.61*m,-a,m,m*(.868+o()*.64),m*1.512,n.yaw+o()*.8,.716+o()*.371),e.shade(n,g,1.53*m,.538))}if(n.softness<.98)continue;if(n.trail<.27&&n.high<.7&&J(n.curvature)>.024&&n.s%9===0){const m=(n.curvature>0?-1:1)*(n.width+.467),g=e(n,m);g>.47&&vr(n,m>0?1:-1)<.01&&t("post",at(n,m),g,-a,1,1,1,n.yaw)}if(n.trail>.9&&n.s%43===0&&J(n.curvature)>.019){const m=(n.curvature>0?-1:1)*(n.width+.464);t("flag",at(n,m),e(n,m),-a,1,.795,1,n.yaw)}const c=te(n.s*.0336+519);if(o()>.089+.175*c+.164*n.bluff+.121*n.trail)continue;const f=o()<.74||r?-1:1,l=.219+o()**1.56*(.674+1.02*n.bluff+.931*c),i=f*(n.width+l*1.74*Math.hypot(1,n.dx)+o()*2.221+.321),h=e(n,i);if(h<.12)continue;const p=at(n,i),d=n.yaw+(o()-.5)*.545,u=l*(.496+o()*(f<0?1.119:.48));if(t("stone"+W(o()*2),p,h-.263*u,-a,l,u,l*1.32,d,.792+o()*.412),e.shade(n,i,l*1.658,.466),l>1.02){const m=i*.905;t("stone0",at(n,m),e(n,m)-l*.122,-a+.62,l*.683,l*.443,l*.738,d+.87,.873)}}}function Rh(s,e,t,o){for(let a=0;a<s.length-1;a++){const n=s[a],r=n.s;if(n.air>.836){const h=re(r-17488,2069);if(h===0||h===64||h===147){const d=(h===64?-1:1)*(26+o()*13),u=h===147?1.417:1.024,m=G(e(n,d)+24,n.y-16+o()*11);t(h===64?"aqua":"balloon",n.x+d,m,-a,u,u,u,o()*K)}continue}if(n.air>.01||n.trail>.2)continue;if(n.surf>.942&&re(r-11119,2713)===0){const h=n.x-68;t("light",h,1.284,-a,1.11,1.11,1.11,.43);for(let p=0;p<13;p++){const d=K*p/13,u=3.1+o()*2.18,m=o()*5+3;t("stone2",h+m*P(d),-1.589,-a+m*S(d),u,2.3+o()*1.86,u*1.43,o()*K,.9)}}if(n.y>1.31&&n.y<102&&n.town<.29&&re(r-10549,8203)===0){const h=-n.width-13.11;t("light",at(n,h),e(n,h)-.415,-a,1,1,1,n.yaw+.63)}if(n.y>158||n.surf>.01&&n.surf<.97||re(r-173,317)!==0)continue;const c=n.surf>.97,f=c?-57-o()*6:G(68,1.43*n.y)+o()*89;if(e(n,f)>-2.1)continue;const l=at(n,f),i=c?1:1+W(o()*3);for(let h=0;h<i;h++){const p=.91+o()*.66;e(n,f+h*17)>-.88||t("boat",l+h*(16+o()*12),-.23,-a+(o()-.5)*46,p,p,p,(o()-.5)*2.15,.95+o()*.23)}}}class Fh{constructor(e,t,o){this.scene=e,this.prototypes={};const a=new le({vertexColors:!0,side:ce,roughness:.84}),n=Th(t);this.surf={value:0};const r=(i,h,p=null,d=!0,u=820)=>{h.userData.shared=!0,this.prototypes[i]={g:h,mat:p??a,cast:d,range:u}};this.galvanized=ih(t),this.leaf=Sh(r,t,o);for(let i=0;i<3;i++)r("stone"+i,t.basalt.stones[i],n,!0,i===2?680:288);ph(r,t,o);const c=Ji(!1,o,this.surf);r("light",Ch()),r("boat",Dh(),Ji(!0,o,this.surf),!1,913),r("balloon",qi(),c,!1,1056),r("aqua",qi(!0),c,!1,1056);const f=new ke;f.box([0,.39,0],[.113,.95,.126],15131861),f.box([0,.721,0],[.116,.17,.13],2307138),f.box([0,.723,.069],[.075,.086,.018],15045157),r("post",f.build());const l=new ke;l.cyl([0,.5,0],.052,.064,1.31,11240038,7),l.box([0,.96,0],[.32,.23,.045],15362368),r("flag",l.build())}populate(e,t,o,a,n,r,c){const f={},l=be((t+a.seed*521)*8191+60649),i=new zs,h=new gs,p=(d,u,m,g,v,x,w,b=0,y=1,k=0)=>{h.setFromEuler(new u1(0,b,k)),i.compose(q(u,m,g),h,q(v,x,w)),(f[d]??=[]).push([i.clone(),xe(Mh).multiplyScalar(y)])};r||(uh(n,c,p,l),zh(e,n,a,this.leaf,p,c),$f(e,n),lh(e,n,this.galvanized),Ah(n,c,p,l)),Rh(n,c,p,l);for(const[d,u]of Object.entries(f)){const{g:m,mat:g,cast:v,range:x}=this.prototypes[d],w=new Tt(m,g,u.length);u.forEach(([b,y],k)=>{w.setMatrixAt(k,b),w.setColorAt(k,y)}),w.castShadow=v,w.receiveShadow=!0,w.userData.range=x,e.add(w)}}update(e,t,o,a){this.surf.value=a.sample(t,!1).surf}}const Hi=8192,Ot=1024,cs=32,nn=2016,Ph=nn*2/cs+1;function Uh(s,e){const t=[],o=[],a=[];function n(f,l,i,h){const p=(l-f)/i+1,d=t.length/3;for(let m=0;m<=Ot;m+=i){const g=e+m,v=h?Zc(g):null;for(let x=f;x<=l;x+=i){const w=h?v.s+x*.32:g,b=(Math.round(w*.25)&2047)*1024+(512+x/4&1023),y=(s[b]/255)**2*768-16,k=h?y*v.rise-8:y,z=h?v.x+x*Hc:x;t.push(z,k,-m),o.push(x,w)}}const u=m=>t[m*3+1]>-2||Math.abs(t[m*3])<570;for(let m=0;m<Ot/i;m++)for(let g=0;g<p-1;g++){const v=d+p*m+g,x=v+1,w=v+p,b=w+1;(u(v)||u(x)||u(w))&&a.push(v,x,w),(u(x)||u(w)||u(b))&&a.push(x,b,w)}}n(-nn,nn,cs,!1),n(128,2048,64,!0);const r=new ze;r.setAttribute("position",new Se(t,3)),r.setAttribute("uv",new Se(o,2));const c=new Float32Array(t.length);for(let f=0;f<c.length;f+=3)c[f]=Math.abs(t[f]),c[f+1]=-1;return r.setAttribute("coast",new ve(c,3)),r.setAttribute("color",new ve(new Uint8Array(t.length).fill(250),3,!0)),r.setIndex(a),r.computeVertexNormals(),r.computeBoundingSphere(),r}function Eh(s,e,t,o){const{position:a,uv:n}=s.attributes;for(let r=0;r<=Ot;r+=cs){const c=wl(t.sample(e+r));for(let f=-544;f<=544;f+=cs){const l=r/cs*Ph+(f+nn)/cs,i=at(c,f);a.setXY(l,i,Ya(c,f,o)),n.setX(l,i)}}a.needsUpdate=n.needsUpdate=!0,s.computeVertexNormals()}class Vh{constructor(e,t,o){this.fade=o.userData.archipelago,this.rear=o.userData.rearCoast,this.field=t,this.group=new ot,e.add(this.group),this.parts=Array.from({length:Hi/Ot},(a,n)=>{const r=new Me(Uh(t,n*Ot),o);return r.renderOrder=2,this.group.add(r),r})}update(e,t,o,a,n){this.fade.value=1-D(10176,10727,o.p)*(1-D(24112,24598,o.p)),this.rear.value=D(10536,10727,o.p)*(1-D(16773,16804,o.p));const r=n.quaternion,c=1-2*(r.x*r.x+r.y*r.y),f=Math.tan(n.fov*Math.PI/360)*Math.hypot(1,n.aspect),l=c<f/Math.hypot(1,f);if(this.group.visible=this.fade.value>0||this.rear.value>0&&l,!this.group.visible)return;const i=W((t-1250-3*Ot*this.rear.value)/Ot)*Ot;for(let h=0;h<this.parts.length;h++){const p=i+h*Ot,d=this.parts[re(p,Hi)/Ot];(d.userData.origin!==p||this.route!==a)&&(Eh(d.geometry,p,a,this.field),d.userData.origin=p),d.position.z=e-p}this.route=a}}const yt=72,Zi=11,Ki=s=>s.mode+":"+s.seed+":"+s.offset,za=(s,e=4)=>(s.wrapS=s.wrapT=qe,s.anisotropy=e,s);async function Nh(){const s=new Ss,e=["asphalt_01_Diffuse","asphalt_01_nor_gl","grass_path_3_Diffuse","rock_face_03_Diffuse","grass_ground_Diffuse","palm_bark_Diffuse","coast_sand_01_Diffuse"],t=m=>jt("art/"+m),o=e.map(async m=>{const g=za(await s.loadAsync(t(m+".jpg")),8);return m.includes("nor_gl")||(g.colorSpace=nt),g}),[a,n,r,c,f,l,i,h,p,d,u]=await Promise.all([Promise.all([...o,Lo("art/air.bin")]),s.loadAsync(t("fir.png")),s.loadAsync(t("canopy.png")),s.loadAsync(t("groves.png")),Lo("art/tropic.bin"),Y1(),s.loadAsync(t("wind-slope.jpg")),s.loadAsync(t("wind-field.jpg")),s.loadAsync(t("paving.jpg")),qf(s),Jf(s)]);if(a.at(-1).byteLength!==128**3*4)throw Error("Invalid atmosphere volume");if(f.byteLength!==1024*2048)throw Error("Invalid tropical relief");n.anisotropy=4,r.colorSpace=nt,r.anisotropy=4,c.flipY=!1;for(const m of[i,h])m.flipY=!1,m.colorSpace=Ir,za(m,4);return p.flipY=!1,{sky:l,flora:d,basalt:u,topography:i,coverField:h,paving:za(p,8),fir:n,canopy:r,groves:za(c),tropic:new Uint8Array(f),...Object.fromEntries(["pavement","normal","dirt","rock","grass","bark","sand","air"].map((m,g)=>[m,a[g]]))}}class Bh{constructor(e,t,o){this.scene=e,this.mats=nh(o,t),this.field=o.tropic,this.ocean=new w0(e,t),this.archipelago=new Vh(e,this.field,this.mats.earth),this.reefOrigin={value:0},Object.assign(this.ocean.water.material.uniforms,{reefField:{value:u0(this.field)},reefOrigin:this.reefOrigin}),this.garden=new Fh(e,o,t),this.chunks=new Map,this.base=0}stage(e,t){const o=W(t/yt),a=Ki(e);this.queue.plan(a,o-2,o+24,n=>{if(this.key===a&&this.chunks.has(n))return;const r=this.make(n,e);return r.userData.strip=this.ocean.bed.raster(r.children[0].geometry),r})}make(e,t){const o=e*yt,a=new ot,{meshes:n,path:r,sea:c,surface:f}=rh(o,t,this.mats,this.field,yt),l=this.ocean.breaker?.(o,yt,t);return l&&n.push(l),n.length&&a.add(...n),this.garden.populate(a,o,yt,t,r,c,f),a}add(e,t){const o=this.queue?.take(this.key,e)??this.make(e,t);this.chunks.set(e,o),this.scene.add(o)}drop(e,t){this.scene.remove(t),t.traverse(o=>{o.isInstancedMesh&&o.dispose(),o.geometry&&!o.geometry.userData.shared&&o.geometry.dispose()}),this.chunks.delete(e)}update(e,t,o,a,n){const r=W(e/yt),c=Zi*D(0,.25,o.userData.surfDolly||0),f=r-2-Math.ceil(c),l=r+24;this.mats.earth.userData.aftRange.value=(2+c)*yt-16.8;const i=n.r.p,h=i>9920&&i<11760?r-2-Zi:f;this.base=r*yt;const p=Ki(t);for(const[d,u]of this.chunks)this.key!==p||d<h||d>l?this.drop(d,u):d<f&&(u.visible=!1,u.userData.charted=!1);if(this.key!==p&&(this.route=t),this.key=p,i>10690){for(let d=f-1;d>=h;d--)if(!this.chunks.has(d)){this.add(d,t),this.chunks.get(d).visible=!1;break}}for(let d=f;d<=l;d++){this.chunks.has(d)||this.add(d,t);const u=this.chunks.get(d),m=d>=r-2;m&&!u.userData.charted&&(this.ocean.bed.add(d*yt,u.children[0].geometry,u.userData.strip),u.userData.strip=null),u.userData.charted=m,u.visible=!0,u.position.z=this.base-d*yt;const g=d*yt-e,v=c>0?G(g,-g-yt):g;for(const x of u.children)x.visible=v<(x.userData.range||1/0)&&v>=(x.userData.near??-1/0)}this.reefOrigin.value=re(this.base,8192),this.archipelago.update(this.base,e,n.r,this.route,o),this.ocean.update(o,e,t,this.base,a,n),this.garden.update(a,e,this.base,t,o)}}const Jr=`
uniform vec3 sun;
uniform float alps,air,marine,storm,evening,shelter;
float sat(float x){return clamp(x,0.,1.);}
${Wc}
vec3 reflectSky(vec3 ray,float lod){
  vec3 s=cloudCeiling(ray,lod);
  s=mix(vec3(.048,.052,.059),s,smoothstep(-.08,.25,ray.y));
  return mix(s,vec3(.031,.028,.025),shelter);
}
`;function yl(s,e){const t=`
  varying vec3 point3,normal3;
  varying vec2 st;
  void main(){
    st=uv;
    normal3=normalize(mat3(modelMatrix)*normal);
    point3=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,o=Jr+`
  uniform sampler2D face;
  varying vec3 point3,normal3;
  varying vec2 st;

  void main(){
    vec3 n=normalize(normal3),v=normalize(cameraPosition-point3);
    float nv=clamp(dot(n,v),0.,1.);
    vec3 r=reflect(-v,n);
    vec3 sky=min(vec3(3.8),reflectSky(r,1.73));
    float edge=min(min(st.x,1.-st.x),min(st.y,1.-st.y)*1.49);
    float seal=.39+.61*smoothstep(0.,.06,edge);
    float polarized=smoothstep(.22,.92,nv);
    vec3 lcd=texture2D(face,st).rgb;
    float reflection=.089+.36*pow(1.-nv,3.83);
    vec3 light=sky*reflection*vec3(.777,.886,1.02);
    vec3 body=mix(vec3(.0047,.0091,.0128),lcd*vec3(.277,.316,.312),.53+.47*polarized);
    body*=mix(1.,.49,shelter);
    vec3 color=light+body*seal;
    color+=.14*vec3(.38,.49,.56)*pow(max(0.,dot(r,sun)),965.)*(1.-shelter);
    gl_FragColor=vec4(color,1.);
  }`;return new Qe({uniforms:{...s,face:{value:e}},vertexShader:t,fragmentShader:o})}const ao=[-1,1],de=1186084,Pe=2371644,Eo=8360089,rn=12635857,xs=15969341,vo=16730140,_s=1100751,ls=16774617,Io=s=>{const e=new ot;return s.add(e),e},bo=(s,e=0)=>new le({vertexColors:!0,roughness:s,metalness:e}),cn=bo(.36,.35),Hr=bo(.248,.13),ln=bo(.78),Lh=bo(.79,.04),Ke=(s,e,t=cn)=>{const o=new Me(e,t);return o.castShadow=o.receiveShadow=!0,s.add(o),o};function Ue(s,e,t,o,a=12,n=5){const r=new ra(e.map(c=>q(...c)));s.put(new jr(r,a,t,n),o,[0,0,0])}function to(s,e,t,o=!1){const a=new lt;for(let n=0;n<=s;n++)for(let r=0;r<=e;r++){const c=n/s,f=r/e,[l,i,h=c,p=f]=t(c,f),d=a.add(...l,h,p,i);if(n<s&&r<e){const u=d+1,m=d+e+1;o?a.quad(d,m,u,m+1):a.quad(d,u,m,m+1)}}return a.build()}const Bn=[];function Ih(s){if(Bn[+s])return Bn[+s];const e=document.createElement("canvas"),t=e.width=1024,o=e.height=512,a=e.getContext("2d"),n=s?"#047e8d":"#c94222",r=s?"#47d4c4":"#f4a54b",c="#142b37";a.fillStyle="#e0dcca",a.fillRect(0,0,t,o);function f(d,u,m){a.fillStyle=m,a.beginPath(),a.moveTo(0,d),a.bezierCurveTo(434,d+44,761,d+71,t,d+265),a.lineTo(t,d+265+u),a.bezierCurveTo(761,d+71+u,434,d+44+u,0,d+u),a.closePath(),a.fill()}f(-294,328,n),f(-294,243,c),f(38,10,r),f(61,6,c),f(77,2,c);function l(d,...u){a.beginPath(),u.forEach(([m,g],v)=>v?a.lineTo(m,g):a.moveTo(m,g)),a.closePath(),a.fillStyle=d,a.fill()}l(c,[0,0],[154,0],[67,249],[0,316]),l(n,[0,181],[144,0],[163,0],[0,273]),l(c,[0,473],[341,482],[610,460],[736,409],[913,311],[1024,229],[1024,512],[0,512]),l(n,[670,512],[915,110],[1024,100],[1024,512]),l(r,[636,512],[797,293],[687,512]),l(c,[728,512],[926,180],[934,512]),l(c,[943,512],[980,182],[984,512]),l(c,[0,323],[361,512],[0,512]),l(r,[0,303],[288,448],[0,319]);for(let d=0;d<10;d++){const u=t*d/10,m=t/10,g=a.createLinearGradient(u,0,u+m,0);g.addColorStop(0,"rgba(14,22,29,.44)"),g.addColorStop(.048,"rgba(16,27,32,.08)"),g.addColorStop(.37,"rgba(255,255,221,.06)"),g.addColorStop(.93,"rgba(22,22,24,.09)"),g.addColorStop(1,"rgba(25,27,32,.30)"),a.fillStyle=g,a.fillRect(u,0,m,o),a.fillStyle="#12242a7a",a.fillRect(u,0,1.5,o),a.fillStyle="#ffecd4aa";for(let v=0;v<o;v+=10)a.fillRect(u+2,v,1.2,6)}const i=be(45);for(let d=0;d<10;d++){const u=t*d/10;for(let m=0;m<33;m++){const g=i()*o,x=(i()<.5?1:-1)*(4+24*i()),w=(.5-i())*28;a.lineWidth=.67+1.46*i(),a.strokeStyle="rgba(28,39,50,.12)",a.beginPath(),a.moveTo(u,g),a.lineTo(u+x,g+w),a.stroke(),a.lineWidth=1.18,a.strokeStyle="rgba(255,251,213,.22)",a.beginPath(),a.moveTo(u,g+1),a.lineTo(u+x,g+w+1),a.stroke()}for(const m of[26,435])l("#27313785",[u-11,m],[u+11,m],[u,m+(m>99?-58:42)]),a.fillStyle=c,a.fillRect(u-4,m-3,8,6)}for(const d of[172,364])a.fillStyle="#303e4543",a.fillRect(0,d,t,2),a.fillStyle="#fff7e045",a.fillRect(0,d+2,t,1.5);for(let d=0;d<t;d+=6)a.fillStyle="#14172109",a.fillRect(d,0,1,o);for(let d=0;d<o;d+=10)a.fillStyle="#31231d11",a.fillRect(0,d,t,1);l(c,[134,210],[284,270],[236,286],[202,330],[213,278]),l(n,[244,291],[309,264],[237,323]),a.fillStyle=c,a.fillRect(0,0,t,11),a.fillRect(0,o-17,t,17),a.fillStyle=r,a.fillRect(0,o-23,t,4);const h=new Zt(e);h.colorSpace=nt,h.anisotropy=8,h.flipY=!1;const p=bo(.676,.018);return p.map=h,p.onBeforeCompile=d=>{d.fragmentShader=d.fragmentShader.replace("#include <normal_fragment_maps>",`
      vec2 st=vMapUv*vec2(10.,1.);
      float rib=cos(st.x*6.283185);
      float wrinkle=sin(st.y*92.+st.x*7.7+sin(st.y*28.+st.x*2.1));
      float ripple=sin(st.x*35.+2.1*sin(st.y*21.))*.27+wrinkle*.62;
      float mm=1.-smoothstep(.069,.388,max(length(dFdx(st)),length(dFdy(st))));
      float relief=.00164*(.37+.63*max(.0,rib))*ripple*mm;
      vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
      vec3 U=cross(dv,normal),W=cross(normal,du);
      float area=dot(du,U);
      vec3 slope=sign(area)*(U*dFdx(relief)+W*dFdy(relief));
      normal=normalize(normal-slope/max(.00000001,abs(area)));
    `).replace("#include <lights_fragment_end>",`
      #include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        vec3 s=directionalLights[0].direction;
        float rear=clamp(-dot(s,normalize(vViewPosition)),0.,1.);
        float lobe=.31+.69*rear*rear;
        float trans=(.137+.166*max(0.,-dot(normal,s)))*(.866-.164*rib);
        totalEmissiveRadiance+=diffuseColor.rgb*directionalLights[0].color*(lobe*trans);
      #endif
    `)},Bn[+s]=p,p}function Xi(s,e,t){const o=Io(s);o.position.set(e*.186,.654,.014);const a=new ke,n=t?_s:vo;function r(i,h,p=1){const d=.022+i*2.82-.085*i**12,u=1.566-.413*i-.522*i*i-.416*i**9,m=-.862+.168*i+1.714*i*i+.085*i**11+h*u,g=.07*S(1.72*H*i)+.21*i+.49*i**7+.131*D(.922,1,i),v=Math.sqrt(Math.max(0,S(H*h))),x=S(H*10*i)**2,w=.064*S(H*h)+.037*(1-2*h),b=v*(.069*(1-.65*h)+.027*x)*(.99-.72*i**6),y=g+u*(w+p*b)-.037*S(h*H*.69)*i;return[e*d,y,m]}const c=to(80,32,(i,h)=>{const p=(1-P(h*K))*.5,d=(h<.5?1:.723)*(.77+.23*D(0,.189,i));return[r(i,p,h<.5?1:-1),new $e(d,d,d),i,p]},e<0);Ke(o,c,Ih(t));const f=i=>Array.from({length:35},(h,p)=>r(p/34,i));Ue(a,f(0),.023,de,40,8),Ue(a,f(1),.011,Pe,48);for(let i=0;i<=10;i++){const h=i/10,p=Array.from({length:10},(d,u)=>r(h,u/9));Ue(a,p,i%5?.00351:.008,i%5?7892567:Pe,12),a.ball(r(h,.005),[.022,.025,.028],i%5?rn:n),a.ball(r(h,1),[.017,.013,.027],i%2?xs:Pe)}for(const i of[0,1]){const h=[];for(let d=0;d<=20;d++){const[u,m,g]=r(i,(1-P(d*H/10))*.5,d<10?1:-1);h.push([u,m,g])}Ue(a,h,.014,de,24);const p=to(1,12,(d,u)=>[r(i,u,d?1:-1),xe(de)],e<0==(i===1));Ke(o,p,cn)}const l=[e*.071,.416,-.131];a.line([0,0,0],l,.026,.018,Pe,9),a.line([0,0,.27],l,.021,.017,Pe),a.line([0,0,.18],r(.511,.305,-1),.02,.01,Pe,8),a.line([0,-.174,-.317],r(.677,.17,-1),.021,.009,Pe,8),a.ball(l,[.034,.032,.046],Eo);for(const[i,h]of[[.364,.11],[.658,.064],[.873,.732],[.476,.914]]){const p=r(i,h),d=q(...l),u=q(...p);a.line(l,p,.0042,.0029,de,4),a.line(d.clone().lerp(u,.019).toArray(),d.lerp(u,.136).toArray(),.009,.007,xs),a.ball(p,[.021,.019,.017],de)}a.ball(r(.997,.123),[.024,.032,.05],ls),a.ball(r(.999,.24),[.021,.029,.056],e<0?vo:_s),a.line([0,0,-.34],[0,0,.385],.035,.026,Eo,10),a.line([-e*.158,.067,-.364],[0,0,-.34],.027,.022,de),a.line([-e*.15,.004,.295],[0,0,.311],.021,.027,Pe);for(const i of[-.34,.06,.311])a.cyl([0,0,i],.045,.045,.086,de,12,[0,0,H/2]);Ke(o,a.build());for(const i of o.children){const h=i.geometry,p=h.attributes.position,d=p.clone(),u=h.attributes.normal.clone();for(let m=0;m<p.count;m++){const g=p.getX(m),v=p.getZ(m),x=g/2.76;d.setXYZ(m,g-.031*x*x*x,p.getY(m)+x*x*(.197+.044*v),v+.058*x*x);const w=q().fromBufferAttribute(u,m);w.x-=x*(.157+.032*v)*w.y+.042*x*w.z,w.z-=.044*x*x*w.y,w.normalize(),u.setXYZ(m,w.x,w.y,w.z)}h.morphAttributes.position=[d],h.morphAttributes.normal=[u],i.updateMorphTargets()}return o}const Ln=[];function jh(s){if(Ln[+s])return Ln[+s];const e=document.createElement("canvas"),t=e.width=512,o=e.height=1536,a=e.getContext("2d");a.fillStyle=s?"#2b5c73":"#144c59",a.fillRect(0,0,t,o);for(const c of ao){a.save(),a.translate(t/2,0),a.scale(c,1),a.fillStyle="#1c2d38",a.beginPath(),a.moveTo(0,0),a.lineTo(37,0),a.quadraticCurveTo(145,380,193,538),a.lineTo(160,1311),a.lineTo(94,o),a.lineTo(0,o),a.fill(),a.lineWidth=10,a.strokeStyle=s?"#21c6cb":"#df562c",a.beginPath(),a.moveTo(10,0),a.lineTo(150,358),a.lineTo(122,637),a.stroke(),a.lineWidth=3,a.strokeStyle="#ded9c2",a.beginPath(),a.moveTo(11,0),a.lineTo(133,371),a.lineTo(108,617),a.stroke();for(let f=0;f<21;f++)a.lineWidth=3.4,a.strokeStyle="#62909358",a.beginPath(),a.moveTo(161,632+f*24),a.quadraticCurveTo(155+f*2,674+f*24,230,690+f*24),a.stroke();for(let f=0;f<3;f++)a.fillStyle=f===2?"#ec5f36":"#ded8c3",a.beginPath(),a.moveTo(95,1229+24*f),a.lineTo(185,1283+24*f),a.lineTo(182,1296+24*f),a.lineTo(95,1244+24*f),a.fill();a.restore()}a.translate(t*.5,0),a.fillStyle="#b5c6c1",a.textAlign="center",a.font="italic 900 41px Arial",a.fillText("PELAGIC",0,349,197);for(let c=-t;c<2*o;c+=8)a.lineWidth=2,a.strokeStyle="#10263338",a.beginPath(),a.moveTo(-t*.5,c),a.lineTo(t*.5,c-t),a.stroke(),a.strokeStyle="#d8f0f01b",a.beginPath(),a.moveTo(-t*.5,c-t),a.lineTo(t*.5,c),a.stroke();const n=new Zt(e);n.anisotropy=4,n.flipY=!1,n.colorSpace=nt;const r=bo(.321,.161);return r.map=n,Ln[+s]=r,r}function Qh(s,e){const t=Io(s),o=Io(t),a=new ke,n=e?_s:vo,r=[],c=.557,f=-.609;function l(d,u){const m=S(u),v=.409*(Math.sqrt(1-(1-d)**3)*(.958-.181*d**6))*m,x=-1.431+d*2.629+d**10*(.046*m*m-.153*Math.exp(-14*m*m)),b=.052+.291*(1-d)**6+.095*d**7+(.073-.018*d)*P(u)*D(0,.061,d);return[v,b,x]}const i=to(58,64,(d,u)=>{const m=P(u*K),g=l(d,u*K),v=m>.789?16777215:m>.677?ls:m>.558?n:m>-.1?7720655:m>-.263?de:5674155;return[g,xe(v),.5+g[0]*1.25,d]},!0);Ke(o,i,jh(e));const h=to(1,56,(d,u)=>{const[m,g,v]=l(1,u*K);return[[m*d,B(.14,g,d),B(1.038,v,d)],xe(Pe)]},!0);Ke(o,h,Hr);const p=[new ke,new ke];for(const d of ao){const u=m=>Array.from({length:26},(g,v)=>l(v/25,d*m));Ue(a,u(.552),.01,ls,32),Ue(a,u(.682),.013,n,32),Ue(a,u(1.443),.011,de,32),Ue(a,u(2.312),.008,xs,32),Ue(a,Array.from({length:11},(m,g)=>l(.052+g*.015,d*.418)),.005,ls,14);for(const m of[f,c]){const g=p[m===f?0:1],v=[.084*d,.358,m];for(const x of[-1,1]){const w=[.192*d,.151,m+.209*x];g.line(w,v,.022,.017,Pe,9),g.cyl(w,.031,.043,.04,rn,12),g.cyl([w[0],.177,w[2]],.016,.019,.016,de),g.line(w,[w[0]*.88,.196,m+.162*x],.026,.024,n,8)}g.cyl(v,.041,.041,.042,Eo,11,[0,0,H/2]),g.cyl([.111*d,.358,m],.024,.024,.021,xs,9,[0,0,H/2]),g.box([.187*d,.137,m],[.083,.027,.535],de)}a.ball([d*.249,-.005,.873],[.023,.217,.126],de,[-.612,0,d*.201]),a.ball([d*.262,-.052,.957],[.017,.196,.073],n,[-.628,0,d*.214]),a.line([d*.135,.193,.995],[d*.224,.199,.917],.014,.016,ls),a.line([d*.135,.193,.995],[0,.205,.93],.016,.014,n)}for(let d=0;d<23;d++){const u=.706+.0138*d,m=.151+.00228*d;a.box([0,m,u],[.38-d*.005,.023,.011],d<19?de:n,[-.15,0,0])}a.box([0,.128,-.117],[.233,.025,1.61],Pe);for(let d=0;d<18;d++)a.box([0,.149,-.61+d*.051],[.214,.015,.009],4476499);a.ball([0,.19,-1.016],[.065,.01,.068],de,[.29,0,0]),a.ball([0,.201,-1.017],[.047,.008,.048],n,[.29,0,0]),a.ball([0,.206,-1.017],[.037,.008,.039],Pe,[.29,0,0]),a.box([0,-.231,.169],[.067,.648,.179],Pe,[.056,0,0]),a.line([0,-.514,-.607],[0,-.555,.89],.045,.026,Eo,9),a.line([0,-.509,-.745],[0,-.514,-.606],.006,.045,n,9);for(const d of ao)a.ball([d*.343,-.56,-.348],[.388,.036,.119],Pe,[0,-.237*d,-.127*d]),a.ball([d*.184,-.524,.722],[.232,.024,.078],Eo,[0,-.262*d,.126*d]),a.ball([d*.692,-.603,-.259],[.051,.024,.07],n);Ke(o,a.build(),cn);for(const[d,u]of[f,c].entries()){const m=p[d].build().translate(0,-.358,-u),g=Ke(t,m,cn);g.position.set(0,.358,u),r.push(g)}return t.deploy=d=>{if(t.visible=d>.001,!t.visible)return 0;const u=D(.008,.279,d),m=D(.021,.394,d),g=.613*m+.387*D(.084,.799,d),v=.693*D(.058,.946,d)+.307*g;o.visible=v>.002,o.scale.set(g,v,.65+.35*m);for(const x of r)x.visible=u>.002,x.scale.set(u*(.404+.596*g),u*(.358-.151*v)/.207,u*(.28+.72*g));return v},t}function Gh(s,e){const t=Io(s),o=Io(t),a=new ke,n=new ke;o.position.set(0,.358,-.609);const r=[0,H/2,0];n.put(new Jt(.294,.062,14,72),1909547,[0,0,0],r);for(const l of ao){n.put(new Jt(.294,.015,6,60),2435889,[l*.052,0,0],r),n.put(new Jt(.253,.006,5,60),8819867,[l*.051,0,0],r);for(let h=0;h<48;h++){const p=K*(h+.32*l)/48;n.box([l*.033,.345*P(p),.345*S(p)],[.059,.021,.02],h%6?de:5859187,[p,l*.317,-l*.19])}const i=[l*.059,0,0];for(const h of[-.315,.286])a.line(i,[l*.075,-.282,h],.019,.025,de,9),a.line([l*.07,-.249,h*.883],[l*.074,-.296,h],.024,.024,vo);a.line([l*.074,-.276,.316],[l*.074,-.279,-.321],.019,.015,Pe),a.line([l*.069,-.113,.091],[l*.074,-.278,-.198],.017,.021,rn),a.cyl(i,.044,.044,.05,Eo,15,[0,0,H/2]),a.cyl([l*.093,0,0],.024,.024,.027,xs,9,[0,0,H/2])}const c=Ke(e,n.build(),Lh);function f(l,i){const h=S(K*i)*(.106+.04*(1-l)**3+.018*l**9)*Math.sqrt(D(0,.094,l)),p=-.331+.225*(1-l)**6+.093*l**8+.022*P(i*K);return[h,p,-.818+1.369*l]}Ke(o,to(56,32,(l,i)=>{const h=J(S(i*K)),p=h>.91?rn:h>.79?vo:l<.21||l>.927?14903864:Pe;return[f(l,i),xe(p)]},!0),Hr);for(const l of ao){const i=Array.from({length:30},(h,p)=>f(p/29,l*.24));Ue(a,i,.009,de,32),Ue(a,[[l*.073,-.293,-.289],[l*.086,-.274,-.476],[l*.06,-.143,-.688],[0,-.108,-.746]],.013,Pe)}return a.line([0,-.092,-.733],[0,-.021,.004],.004,.006,xs),Ke(o,a.build()),{body:t,tyre:c,ski:o}}function Oh(s,e){const t=document.createElement("canvas");t.width=176,t.height=268;const o=t.getContext("2d"),a=new Zt(t);a.colorSpace=nt,a.anisotropy=4;const n=new Me(new Oo(.073,.112),yl(e,a));n.rotation.x=.273-H*.5,n.position.set(0,1.058,-.544),s.add(n);const r=new ke,c=[.273,0,0],f=(h,p,d,u)=>r.put(new zc(...p,2,d),u,h,c);f([0,1.038,-.55],[.091,.031,.137],.0097,de),f([0,1.049,-.547],[.087,.0135,.131],.005,Pe),f([0,1.053,-.545],[.079,.007,.118],.003,988698);for(const h of ao){for(const p of[-.577,-.553,-.525]){const d=1.039-.28*(p+.55);f([h*.045,d,p],[.005,.013,.017],.0025,h<0&&p>-.54?vo:Eo)}f([h*.041,1.053,-.546],[.004,.008,.119],.0019,de)}f([0,1.037,-.488],[.029,.007,.005],.002,Pe),Ke(s,r.build());let l="",i=-10;return(h,p,d)=>{if(d>i&&d-i<.111)return;i=d;const u=h.air>.5?"GLIDE":h.surf>.5?"FOIL":h.powder?"SNOW":"RIDE",m=Math.round(3.6*p.speed),g=Math.round(p.watts||p.power||0),v=u+" "+m+" "+g;if(l===v)return;l=v,o.textAlign="center",o.fillStyle="#0d202a",o.fillRect(0,0,176,268);const x=(w,b,y,k)=>{o.font="bold "+y+"px Arial",o.fillStyle=k,o.fillText(w,88,b)};x(u,31,30,"#75ead5"),o.fillStyle="#dbe7e0",o.fillRect(0,43,176,111),x(m,134,111,"#0a121c"),o.fillStyle="#ff7833",o.fillRect(0,156,Math.min(176,g*.46),8),x(g+" W",224,49,"#fffde9");for(let w=0;w<14;w++)o.fillStyle=w*3.7<m?"#75ead5":"#335468",o.fillRect(4+12*w,237,9,15);a.needsUpdate=!0}}const Wh=bo(.15,.28),kl=bo(.602);kl.side=ce;function Yh(s,e,t,o=!1){const a=Io(s),n=new ke,r=t?_s:vo,c=e?1.09:1,f=to(34,88,(d,u)=>{const m=.01+d*1.726,g=K*u,v=S(g)*S(m),x=P(g)*S(m),b=(Math.min(J(J(v)-.214),J(J(v)-.523))/.094)**2+(J(x-.047)/.673)**6,y=(1-D(.54,1,b))*(e?.39:1),k=1-y*.092,z=[.132*v*k,.048+.137*P(m)*k,.008+.163*x*k],M=y>.21?de:d>.947?Pe:J(v)>.811?2503490:e?3425362:J(v)<.067?r:o?t?9349286:13158334:15001828;return[z,xe(M).multiplyScalar(1-y*.73)]},!0);Ke(a,f,Hr),n.ball([0,.017,.002],[.122,.098,.144],de),n.ball([0,-.041,-.034],[.102,.095,.117],Pe),n.ball([0,-.052,-.076],[.09,.081,.091],2700095),n.ball([0,-.062,-.091],[.092,.071,.074],de);for(let d=0;d<4;d++){const u=-.059-.01*d;n.line([-.054,u,-.148],[0,u-.009,-.164+.003*d],.004,.004,3620938),n.line([.054,u,-.148],[0,u-.009,-.164+.003*d],.004,.004,3620938)}const l=e?-.103:-.144;if(o){const d=to(7,28,(u,m)=>{const g=(m-.5)*2.76,v=S(g),x=P(g),w=(e?.202:.232)-.091*u;return[[.142*v,.079+.014*x-.021*v*v-.016*u,-w*x],xe(u>.71?Pe:u<.134?7570826:de)]},!0);Ke(a,d,kl),Ue(n,[[-.109,-.018,-.065],[-.091,-.087,-.114],[0,-.108,-.159],[.091,-.087,-.114],[.109,-.018,-.065]],.019,Pe,23);for(const u of ao)n.cyl([u*.126,.047,-.044],.019,.019,.013,de,14,[0,0,H/2]),n.cyl([u*.134,.047,-.044],.01,.01,.007,7174528,9,[0,0,H/2])}else n.ball([0,.074,l],[.138,.013,.091],de,[.123,0,0]),n.ball([0,.08,l],[.132,.011,.092],e?Pe:13882825,[.123,0,0]);n.box([0,.012,.147],[.135,.047,.037],de,[.137,0,0]),n.box([0,.013,.166],[.069,.021,.009],r);for(let d=0;d<4;d++)n.box([-.024+.016*d,.012,.172],[.008,.012,.005],ls);for(const d of ao)n.ball([d*.103,-.024,.022],[.019,.064,.052],de),Ue(n,[[d*.117,.034,-.09],[d*.132,.033,-.006],[d*.123,.027,.068],[d*.067,.012,.15]],.019,Pe),n.box([d*.13,.026,.007],[.009,.026,.042],r),Ue(n,[[d*.104,.007,-.065],[d*.089,-.081,-.021],[d*.05,-.127,-.054]],.009,de),Ue(n,[[d*.109,.035,.054],[d*.105,-.001,.041],[d*.089,-.082,-.021]],.009,Pe),n.ball([d*.085,.058,.127],[.014,.022,.015],de,[.04,d*.47,0]);Ke(a,n.build(),ln);function i(d,u){const m=(d-.5)*2.49,g=S(m),v=.028*(1-D(0,.36,J(g)));return[.133*g,B(-.046+.01*g*g+v,.061-.014*g*g,u),-.018-.153*P(m)-.013*S(u*H)]}const h=to(48,14,(d,u)=>{const m=.452+.031*S(12*d)+.053*P(21*d),g=J(d-.5)*2,v=xe(e?8398609:732749);return v.lerp(xe(e?16747305:40628),D(.01,.57,u)),v.lerp(xe(e?16371325:11462641),D(.44,.68,u)),v.lerp(xe(e?8665418:3691911),D(.71,1,u)),v.multiplyScalar((.32+.72*D(m-.008,m+.01,u))*(1-.38*g)),[i(d,u),v]},!1);Ke(a,h,Wh);const p=new ke;for(const d of[0,1])Ue(p,Array.from({length:31},(u,m)=>i(m/30,d)),.009,de,30);for(const d of[0,1])Ue(p,[i(d,0),i(d,.5),i(d,1)],.009,de,5);return e&&(p.ball([0,.004,.061],[.165,.163,.125],3688784),p.ball([0,-.084,.022],[.175,.097,.156],4280664),Ue(p,[[-.129,-.071,-.062],[-.154,.044,-.016],[-.081,.142,.063],[0,.157,.058],[.081,.142,.063],[.154,.044,-.016],[.129,-.071,-.062]],.022,5530990,24)),Ke(a,p.build(),ln),a.scale.setScalar(c),a}function qh(s,e,t){const o=Io(s),a=new ke,n=e?11981265:t?_s:vo,r=e?.157:.126,c=e?.204:.173,f=e?.192:.157,l=e?.289:.311;function i(u,m,g=0){const v=Math.sqrt(Math.max(1e-4,1-(2*u-1)**6)),x=S(m),w=P(m),b=S(37*u+3*m)*.003+.0036*S(17*u+4*m),y=r*(.892+.128*u+.039*S(u*H*2))+b,k=(e?.083:.066)*(.933+.195*S(H*u))+b;return[(y*v+g)*x,l+(u*2-1)*c,f+.009*u+(.051+k*v+g)*w*.75]}const h=to(26,38,(u,m)=>{const g=m*K,v=J(S(g)),x=v>.81?1515046:u<.24?2174264:v>.51?2503744:2898243;return[i(u,g),xe(x).multiplyScalar(.68+.33*S(H*u))]});Ke(o,h,ln);const p=(u,m,g)=>Array.from({length:19},(v,x)=>g(B(u,m,x/18)));for(const u of ao){const m=(e?.152:.123)*u,g=e?-.181:-.122,v=[[u*.076,.433,f],[m,.501,.066],[m,.48,-.062],[m*.86,.371,g],[m*1.16,.223,g*.66],[m*1.24,.21,.065],[r*u*.72,.198,f]];Ue(a,v,e?.024:.018,de,16);const x=m*.917;a.box([x,.335,g],[.049,.031,.018],Pe,[.14,0,-u*.091]),a.line([x,.33,g],[0,.337,g-.009],.009,.009,de),Ue(a,p(.052,.973,w=>i(w,u*(.904+.213*P(H*w)),.004)),.005,de,19),Ue(a,p(.283,.884,w=>i(w,u*(.702+.093*S(w*H)),.004)),.0039,5858416,18);for(const w of[.31,.58,.737]){const b=i(w,u*.74,.006);a.box(b,[.024,.016,.011],w>.7?n:de,[0,u*.74,0]),Ue(a,p(.76,1.7,y=>i(w,y*u,.005)),.0086,de,9)}for(const w of[.324,.459])Ue(a,p(-.748,.748,b=>i(w+.13*(b/1.496+.5),b*u,.009)),.0033,de,14);if(a.line(i(.24,u*.19,.006),i(.173,u*.24,.011),.0039,.0034,n),Ue(a,p(.63,.88,w=>i(w,u*(.335+.203*(1-w)),.004)),.0036,de,9),e){const w=r*u;a.line([w*.974,.138,f],[w*1.03,.309,f],.016,.021,Pe),a.line([w*.974,.217,f],[w,.244,f],.021,.023,de)}}Ue(a,p(-1.091,1.103,u=>i(.24+.032*P(u),u,.007)),.0051,de,17),Ue(a,p(-.641,.641,u=>i(.887+.027*P(u),u,.003)),.0056,de,13);for(let u=0;u<3;u++){const m=u*.157-.157;a.line(i(.64,m,.006),i(.727,m+.069,.009),.0048,.005,u===2?n:13620431,5)}const d=i(.956,0);return Ue(a,[d,[-.021,d[1]+.022,f+.048],[.021,d[1]+.022,f+.048],i(.956,.24)],.0057,4410709,16),Ke(o,a.build(),ln),o}function Jh(){const s=be(37234),e=document.createElement("canvas"),t=e.width=768,o=e.height=1280,a=e.getContext("2d"),n=a.createImageData(t,o),r=n.data;for(let f=0;f<t*o*4;f+=4)r[f]=78+s()*102,r[f+1]=34+s()*191,r[f+2]=0,r[f+3]=255;a.putImageData(n,0,0);for(let f=0;f<7400;f++){const l=s()*t,i=s()*o,h=s(),p=.61+h*h*2.68;if(a.fillStyle="rgba(36,52,0,"+(.11+.21*s())+")",a.beginPath(),a.ellipse(l,i,p,.73*p,s()*3,0,K),a.fill(),s()<.49)continue;const d=5.5+s()*25,u=1.38*S(l*.00818+i*.0057)+s()-.5,m=Math.sqrt(1+u*u),g=l+u*d/m,v=i-d/m;a.strokeStyle="rgba(81,162,255,"+(.26+.73*s())+")",a.lineWidth=.48+s()*.71;for(const x of[0,l<64?t:-t])if(a.beginPath(),a.moveTo(l+x,i),a.quadraticCurveTo((l+g)*.5+s()*10-5+x,v,g+x,v),a.stroke(),l>64&&l<t-64)break}const c=new Zt(e);return c.wrapS=qe,c.anisotropy=4,c.flipY=!1,c}const Hh=`
  float t=armCoords.z;
  float a=6.283185*armCoords.x;
  vec3 tex=texture2D(surfaceField,armCoords.xy).rgb;
  float hair=tex.b;
  float pores=tex.g-.5;
  float small=tex.r-.5;
  float veinWave=a*4.+.63*cos(t*8.+2.*cos(a))+.41*sin(23.*t+.5*a*2.);
  float vein=pow(max(.0,cos(veinWave)),9.)*smoothstep(.14,.44,t);
  float tendons=pow(max(.0,cos(7.*a+2.71*t)),4.)*smoothstep(.51,.88,t);
  float exposed=1.-smoothstep(.857,.905,t);
  float mottle=texture2D(surfaceField,armCoords.xy*vec2(5.,.19)).r-.5;
  float tanLine=.953+.047*sin(2.*a+.81*t+.63*cos(8.*t));
  float value=tanLine*(1.+.264*small+.17*mottle-.61*hair+.063*tendons);
  diffuseColor.rgb*=mix(vec3(1.),vec3(value)*mix(vec3(1.),vec3(.913,.969,.987),vein),exposed);
  float cuticle=(.00009*pores+.000138*hair+.00068*vein+.00062*tendons)*exposed;
`;let es;function Zh(){if(es)return es;const s=Jh();return es=new le({roughness:.574,vertexColors:!0}),es.customProgramCacheKey=()=>"road-skin",es.onBeforeCompile=e=>{e.uniforms.surfaceField={value:s};const t=`varying vec3 armCoords;
`;e.vertexShader=t+e.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      armCoords=vec3(uv.x,clamp(position.y,.0,1.),position.y);
    `),e.fragmentShader=t+`uniform sampler2D surfaceField;
`+e.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+Hh).replace("#include <normal_fragment_maps>",`
        vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
        vec3 U=cross(dv,normal),W=cross(normal,du);
        float det=dot(du,U);
        vec3 slope=sign(det)*(U*dFdx(cuticle)+W*dFdy(cuticle));
        normal=normalize(normal-.78*slope/max(.00000001,abs(det)));
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        vec3 eye=normalize(vViewPosition);
        float rim=pow(1.-clamp(dot(normal,eye),0.,1.),2.96);
        float side=clamp(normal.y*.69+.37,0.,1.);
        float glow=.64+1.31*length(reflectedLight.directDiffuse);
        vec3 amber=vec3(1.,.768,.524);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.134,.095,.073)*exposed;
        reflectedLight.indirectSpecular+=glow*exposed*amber*((.078+.18*side)*rim+
          hair*(.23+1.338*rim)*(.093+.918*side)+.007*pores);
      `)},es}function Kh(s,e){const t=new ke,o=e?16184558:14737883,a=12699592,n=1515815;t.ball([0,-.025,-.044],[.054,.042,.141],o,[.015,0,0]),t.ball([0,-.008,.032],[.048,.054,.061],o),t.ball([0,.001,-.01],[.048,.038,.078],o,[.305,0,0]),t.ball([0,-.056,-.048],[.056,.015,.141],n),t.ball([0,-.063,-.08],[.053,.011,.081],3817801),t.ball([0,-.062,.046],[.038,.012,.036],n),t.ball([0,-.07,.063],[.025,.005,.02],a),t.box([0,-.075,-.069],[.078,.014,.064],2566187),t.box([0,-.024,.092],[.034,.009,.005],n,[-.18,0,0]);for(const r of[-1,1]){const c=[r*.049,-.032,-.096],f=[r*.036,-.034,.067];t.line(c,f,.004,.002,a),t.line([r*.045,-.006,.027],[r*.02,-.023,.085],.003,.004,a)}for(const r of[-.026,-.089]){const c=s*(r<-.068?.043:.039),f=.021+.27*r;t.cyl([c,f,r],.013,.014,.009,5396833,14,[0,0,-s*.82]),t.cyl([c+s*.006,f+.004,r],.011,.011,.004,o,14,[0,0,-s*.82]),t.line([c,f,r],[-c*.39,f+.012,r-.016],.0016,.0016,n,6),t.line([c,f,r],[-c*.39,f+.018,r+.013],.0016,.0016,n,6)}return t.build()}function Xh(s){const e=document.createElement("canvas"),t=e.width=1536,o=e.height=640,a=e.getContext("2d"),n=s?"#efece5":"#22313c",r=s?"#c2c6c8":"#1d2631",c=s?"#328287":"#de552f",f=s?"#18232a":"#f2ede0";a.fillStyle=n,a.fillRect(0,0,t,o);for(const i of[-1,1]){a.save(),a.translate(t/2,0),a.scale(i,1),a.beginPath(),a.moveTo(309,0),a.lineTo(617,0),a.quadraticCurveTo(421,206,495,406),a.lineTo(469,o),a.lineTo(278,o),a.quadraticCurveTo(261,375,355,154),a.lineTo(309,0),a.closePath(),a.fillStyle=r,a.fill(),a.strokeStyle=s?"#888b8c":"#0a191d",a.lineWidth=4,a.stroke(),a.globalAlpha=.64;for(let h=0;h<72;h++)a.fillStyle=c,a.fillRect(332+Math.sin(h*.12)*18,83+h*3.6,81+h*.6,1.6);a.globalAlpha=1,a.strokeStyle=s?"#c9cbcf":"#1b232c",a.lineWidth=3,a.beginPath(),a.moveTo(98,-10),a.bezierCurveTo(178,114,272,112,243,255),a.lineTo(207,417),a.lineTo(240,o),a.stroke(),a.restore()}a.fillStyle=f,a.textAlign="center",a.font="italic 900 74px Arial",a.fillText("PELAGIC",768,277,354),a.fillStyle=c,a.fillRect(645,296,246,7),a.fillStyle=f,a.font="bold 22px Arial",a.fillText("C Y C L I N G",768,337),a.fillStyle=c,a.fillRect(752,0,32,71),a.fillStyle=r,a.fillRect(0,581,t,46),a.fillStyle=c,a.fillRect(0,601,t,7);const l=new Zt(e);return l.wrapS=qe,l.anisotropy=4,l.colorSpace=nt,l}const In=[];function _h(s){if(In[+s])return In[+s];const e=new le({vertexColors:!0,roughness:.71}),t=Xh(s);return e.customProgramCacheKey=()=>"printed",e.onBeforeCompile=o=>{o.uniforms.dyeMap={value:t};const a=`varying vec2 panelCoord;varying float panelLift;
`;o.vertexShader=a+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      panelCoord=vec2(uv.x+.5,(position.y-.086)*2.32);
      panelLift=position.z;
    `),o.fragmentShader=a+`uniform sampler2D dyeMap;
`+o.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec3 knit=texture2D(dyeMap,panelCoord).rgb;
        float region=smoothstep(.004,.045,panelCoord.y)*(1.-smoothstep(.946,.99,panelCoord.y));
        vec2 st=panelCoord*vec2(561.,233.);
        float AA=1.-smoothstep(.45,1.13,max(length(dFdx(st)),length(dFdy(st))));
        float thread=cos(6.283185*st.x)*cos(6.283185*(st.y+st.x*.43));
        float occlude=mix(1.,smoothstep(.025,.108,panelLift),smoothstep(.041,.106,panelLift));
        diffuseColor.rgb*=mix(vec3(1.),knit,region)*occlude*(1.+.152*AA*thread);
      `).replace("#include <lights_fragment_end>",`
        #include <lights_fragment_end>
        float edge=pow(1.-max(.0,dot(normal,normalize(vViewPosition))),3.14);
        reflectedLight.indirectSpecular+=vec3(.044,.05,.06)*edge;
      `)},In[+s]=e,e}function $h(s,e){const t=e?15329764:2504516,o=e?11580090:1120549;for(let a=-1;a<=1;a++){const n=a*.623-.295,r=a*.623+.295,c=(h,p,d)=>[.167*S(h),.124+.127*p-.008*Math.abs(a),(.135-.011*p)*P(h)+d],f=10,l=new Oo(1,1,f,4),i=l.getAttribute("position");for(let h=0;h<=4;h++)for(let p=0;p<=f;p++){const d=(4-h)*.25,u=p/f,m=n+(r-n)*u,g=.005+.016*S(3.14159*u)*S(2.4*d);i.setXYZ(h*(f+1)+p,...c(m,d,g))}l.computeVertexNormals(),s.put(l,t,[0,0,0]);for(let h=0;h<f;h++){const p=d=>c(n+(r-n)*d,1,.006+.011*S(3.14159*d));s.line(p(h/f),p((h+1)/f),.004,.004,o)}for(const h of[n,r])s.line(c(h,0,.005),c(h,1,.006),.0028,.0028,o)}}const je=0,Zr=1,Oe=2,_e=3,Cs=4,ds=5,Ve=6,jo=7,mt=8,jn=new Map;function ed(s){return jn.has(s)||jn.set(s,new $e(s)),jn.get(s)}class io{p=[];uv=[];rgb=[];ix=[];finish=[];seams=[];constructor(e=!1){this.low=e}patch(e,t,o,a,n,r=!1,c=!1){this.low&&(t=G(4,Math.ceil(t*.48)));const f=this.finish.length;for(let l=0;l<=e;l++){const i=this.finish.length;for(let h=0;h<=t;h++){const[p,d,u,m=1,g=a,v=o]=n(l/e,h/t,l,h),x=ed(g);if(this.p.push(p.x*.001,p.y*.001,p.z*.001),this.uv.push(d,u),this.rgb.push(x.r*m,x.g*m,x.b*m),this.finish.push(v),l&&h){const w=f+l*(t+1)+h,b=w-t-1,y=b-1,k=w-1;r?this.ix.push(y,k,b,b,k,w):this.ix.push(y,b,k,b,w,k)}}c&&this.seams.push(i,i+t)}}tube(e,t,o,a=je,n=14,r=9,c=1){this.low&&(n=G(2,Math.ceil(n*.45)));const f=new ra(e.map(m=>q(...m))),{normals:l,binormals:i}=f.computeFrenetFrames(n,!1),h=f.getLength(),p=typeof t=="function"?t:()=>t,d=K*p(.5),u=f.getSpacedPoints(n);return this.patch(n,r,a,o,(m,g,v)=>{const x=g*K,w=p(m);return[u[v].clone().addScaledVector(l[v],P(x)*w).addScaledVector(i[v],S(x)*w*c),m*h,g*d]},!1,!0),(m,g)=>{const v=l[m].dot(g),x=i[m].dot(g),w=p(m/n)/G(.001,Math.hypot(v,x/c));return u[m].clone().addScaledVector(l[m],v*w).addScaledVector(i[m],x*w).toArray()}}loft(e,t,o=je,a=24,n={}){const r=(f,l)=>{const i=U(f,0,e.length-1),h=Z(e.length-2,W(i)),p=e[h],d=e[h+1],u=w=>B(p[w]||0,d[w]||0,i-h),m=(l-.5)*K,g=u(5),v=u(3)*S(m),x=u(4)*P(m);return q(u(1)+v*P(g)-x*S(g),u(2)+v*S(g)+x*P(g),u(0)+u(6)*S(m))},c=e[W(e.length*.5)][3]*K;return this.patch(e.length-1,a,o,t,(f,l,i)=>{const h=r(i,l),p=(l-.5)*c,d=n.tone?.(i,l)??1;return[h,p,-h.z,d,n.color?.(i,l)??t]},n.reverse??!1,!0),r}panel(e,t,o,a,n,r,c,f,l=8,i=6){const h=m=>typeof m=="function"?m:()=>m,p=h(a),d=h(n),u=(m,g)=>{const v=B(t,o,m),x=B(p(m),d(m),g),w=e(v,x),b=e(v,x+.001).sub(e(v,x-.001)),y=e(v+.001,x).sub(e(v-.001,x));return w.addScaledVector(b.cross(y).normalize(),r)};return this.patch(l,i,f,c,(m,g)=>{const v=u(m,g);return[v,v.x,-v.z]},o<t),u}geometry(e=[]){const t=new ze;t.setAttribute("position",new Se(this.p,3)),t.setAttribute("uv",new Se(this.uv,2)),t.setAttribute("color",new Se(this.rgb,3)),t.setAttribute("finish",new Se(this.finish,1)),t.setIndex(this.ix),t.computeVertexNormals();const o=t.attributes.normal,a=q();for(let r=0;r<this.seams.length;r+=2){const c=this.seams[r],f=this.seams[r+1];a.set(o.getX(c)+o.getX(f),o.getY(c)+o.getY(f),o.getZ(c)+o.getZ(f)).normalize(),o.setXYZ(c,a.x,a.y,a.z),o.setXYZ(f,a.x,a.y,a.z)}const n=new Float32Array(this.finish.length);if(!this.low&&e.length)for(let r=0;r<n.length;r++){const c=this.p[3*r]*1e3,f=this.p[3*r+1]*1e3,l=this.p[3*r+2]*1e3,i=o.getX(r),h=o.getY(r),p=o.getZ(r);let d=0;for(const u of e){const m=u[0]-c,g=u[1]-f,v=u[2]-l,x=u[3],w=m*m+g*g+v*v;if(w>x*x*8)continue;const b=i*m+h*g+p*v+.39*x;if(b<=0)continue;const y=G(0,Z(1,x*x/(1+w))-.125);d=G(d,y*b/Math.sqrt(1+w))}n[r]=Z(.71,d*.87)}return t.setAttribute("contact",new ve(n,1)),t}}const td=`
  vec2 q=kitCoord;
  float texels=max(length(dFdx(q)),length(dFdy(q)));
  float fine=1.-smoothstep(.74,1.97,texels);
  float medium=1.-smoothstep(1.36,4.29,texels);
  float ridge=0.,rough=.55,metal=.062,sheen=.13;
  vec2 p=vec2(q.x+.92*q.y,q.x-.92*q.y);
  vec2 lattice=fract(p*.311)-.5;
  float fiber=cos(3.4*p.x)*cos(2.94*p.y);
  if(kitSurface<.5){
    ridge=.013*fiber*fine;
  }else if(kitSurface<1.5){
    float indent=1.-smoothstep(.117,.247,length(lattice));
    ridge=(.063*fiber-.323*indent)*fine;
    rough=.84;metal=.012;sheen=.26;
  }else if(kitSurface<2.5){
    float pebble=sin(q.x*3.16+.55*sin(q.y*4.))*cos(q.y*2.68+.55*cos(q.x*3.58));
    ridge=(.07*pebble+.035*fiber)*fine;
    rough=.62;metal=.036;sheen=.214;
  }else if(kitSurface<3.5){
    ridge=(.18*cos(2.63*q.y+.26*q.x)+.041*fiber)*fine;
    rough=.728;metal=.026;sheen=.125;
  }else if(kitSurface<4.5){
    vec2 checker=floor(.492*p);
    float weave=mod(checker.x+checker.y,2.);
    ridge=(.126*(weave-.5)+.046*mix(cos(p.x*3.1),cos(p.y*3.1),weave))*fine;
    rough=.308;metal=.32;sheen=.305;
  }else if(kitSurface<5.5){
    float band=fract((q.x+q.y*.157)/16.65);
    float overlap=1.-smoothstep(.0,.134,band);
    float shine=smoothstep(.71,.988,band);
    vec2 hole=fract(vec2(q.x*.293,q.y*.284)+vec2(.49*mod(floor(q.y*.284),2.),0.))-.5;
    ridge=(.147*shine-.366*overlap)*medium-.373*(1.-smoothstep(.074,.261,length(hole)))*fine;
    rough=.731;metal=.01;sheen=.176;
  }else if(kitSurface<6.5){
    rough=.24;metal=.62;sheen=.337;
  }else if(kitSurface<7.5){
    ridge=.41*(.5-smoothstep(.35,.451,abs(fract(q.x*.3)-.5)))*medium;
    rough=.73;metal=.02;sheen=.108;
  }else{
    rough=.56;metal=.021;sheen=.109;
  }
  diffuseColor.rgb*=1.+ridge;
`,Qn=new WeakMap;function od(s){if(Qn.has(s))return Qn.get(s);const e=new le({vertexColors:!0,side:ce});return e.customProgramCacheKey=()=>"road-hands",e.onBeforeCompile=t=>{Object.assign(t.uniforms,s);const o=`varying vec2 kitCoord;varying float kitSurface;varying float kitShade;
`;t.vertexShader=o+`attribute float finish;attribute float contact;
`+t.vertexShader.replace("#include <begin_vertex>",`
    #include <begin_vertex>
    kitCoord=uv;kitSurface=finish;kitShade=1.-contact;
  `),t.fragmentShader=o+Jr+t.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+td).replace("#include <roughnessmap_fragment>","float roughnessFactor=rough;").replace("#include <metalnessmap_fragment>","float metalnessFactor=metal;").replace("#include <normal_fragment_maps>",`
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 U=cross(dy,normal),W=cross(normal,dx);
      float det=dot(dx,U);
      vec3 gradient=sign(det)*(U*dFdx(ridge)+W*dFdy(ridge));
      normal=normalize(normal-.000286*gradient/max(.00000001,abs(det)));
    `).replace("#include <lights_fragment_end>",`
      #include <lights_fragment_end>
      float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.57);
      vec3 viewRay=reflect(-normalize(vViewPosition),normal);
      vec3 ray=normalize(viewRay*mat3(viewMatrix));
      vec3 surfaceSky=reflectSky(ray,3.4+4.2*rough);
      vec3 sky=.182*vec3(.747,.848,1.094)+1.34*min(surfaceSky,vec3(.849,1.01,1.19));
      float skyward=max(0.,dot(normal,mat3(viewMatrix)*vec3(.0,1.,.0)));
      reflectedLight.indirectSpecular+=sky*sheen*(.009+.022*skyward+.169*fresnel);
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*.138;
      reflectedLight.indirectDiffuse*=kitShade;
      reflectedLight.indirectSpecular*=kitShade;
      reflectedLight.directDiffuse*=kitShade;
      reflectedLight.directSpecular*=kitShade;
    `)},Qn.set(s,e),e}function Ja(s,e,t,o){const a=new Me(e,od(o));return a.name=t,a.castShadow=a.receiveShadow=!0,s.add(a),a}const sd=1382683,xr=8688280,Ha=3159870,Is=987927,Sl=.32,ad=q(0,1044,-607),nd=q(1,0,0),Kr=(s,e,t)=>q(s*.732,e*.917,t*.675).applyAxisAngle(nd,Sl).add(ad);function Ma(s,e,t,o){s.patch(e.length-1,28,o,t,(a,n,r,c)=>{const[f,l,i,h]=e[r],p=Math.floor(c%28/7),d=(p+c%7/6)*H*.5,u=(l-h)*(p===1||p===2?-1:1)+P(d)*h,m=(i-h)*(p>=2?-1:1)+S(d)*h;return[Kr(u,f,m),u,m]},!0,!0)}function Qt(s,e,t,o,a,n,r,c,f=16,l=Ve){const i=[[n,-r],[n,-.24*r],[a,0],[0,0]];s.patch(3,f,l,c,(h,p,d)=>{const[u,m]=i[d],g=P(K*p)*u,v=S(K*p)*u;return[q(e+g,t+m,o+v),g,v]},!0,!0)}function rd(s){s.loft([[-352,0,971,.1,.1],[-356,0,972,15,14],[-370,0,974,21,19],[-389,0,977,21,19],[-447,0,989,21,20],[-469,0,994,25,21],[-480,0,996,29,23],[-498,0,1002,33,23],[-516,0,1003,33,24],[-532,0,1001,30,23],[-543,0,999,23,16],[-551,0,999,16,10],[-583,0,1005,13,8],[-606,0,1009,18,8],[-622,0,1010,15,8],[-628,0,1010,.1,.1]],Ha,Cs,20);for(const e of[-1,1])for(const t of[-488,-520]){const o=e*21,a=t===-488?1021:1025;Qt(s,o,a,t,5.9,6.7,14,1975338,12),Qt(s,o,a+.7,t,4.6,5.2,2.3,xr,12),Qt(s,o,a+.8,t,2.65,2.7,.31,Is,6)}Qt(s,0,1006,-370,22,23,17,Is,22),Qt(s,0,1008,-370,18,19,3,Ha,22),Qt(s,0,1010,-370,6,7,4,xr,14),Qt(s,0,1010.2,-370,3.5,3.5,.5,Is,6),Qt(s,0,1026,-610,19,21,16,Is,20),Qt(s,0,1035,-610,22,21,13,Ha,18),Qt(s,0,1028,-610,22,22,2,5002590,18)}let _i;function id(){const s=new io;rd(s),Ma(s,[[-13,0,0,0],[-13,40,65,8],[-11,44,68,10],[-5,47,71,13],[2,47,71,13]],Ha,je),Ma(s,[[-2,47,71,13],[-1,48,72,14],[6,48,72,14],[9,47,71,13],[11,46,70,12]],sd,_e),Ma(s,[[10.5,46.3,70.3,12.2],[11.7,46.3,70.3,12.2],[12.7,45.1,69.1,11]],5857642,Ve),Ma(s,[[12.63,45.2,69.2,11],[13.4,44,68,10],[13.4,40,62,6],[12.8,36,60,5],[12.8,0,0,0]],Is,je);for(const e of[-1,1])for(const t of[-24,7,32]){const o=(n,r)=>Kr(n*e,2,t+r).toArray(),a=[o(44,-10),o(47,-8),o(48,0),o(47,8),o(44,10)];s.tube(a,3.01,t===32&&e>0?16204309:xr,Ve,8,8,.86)}return s.geometry()}function cd(){const o=new m1;o.moveTo(-.0412+.0066,-.0642),o.lineTo(.0412-.0066,-.0642),o.quadraticCurveTo(.0412,-.0642,.0412,-.0642+.0066),o.lineTo(.0412,.0642-.0066),o.quadraticCurveTo(.0412,.0642,.0412-.0066,.0642),o.lineTo(-.0412+.0066,.0642),o.quadraticCurveTo(-.0412,.0642,-.0412,.0642-.0066),o.lineTo(-.0412,-.0642+.0066),o.quadraticCurveTo(-.0412,-.0642,-.0412+.0066,-.0642);const a=new g1(o,5),{position:n,uv:r}=a.attributes;for(let c=0;c<r.count;c++)r.setXY(c,.5+n.getX(c)/(2*.0412),.5+n.getY(c)/(2*.0642));return a}function ld(s,e,t){if(_i??=id(),Ja(s,_i,"GPS, stem clamps and mount",t),e)return;const o=document.createElement("canvas");o.width=256,o.height=400;const a=o.getContext("2d"),n=new Zt(o);n.colorSpace=nt,n.anisotropy=4;const r=new Me(cd(),yl(t,n));r.name="GPS screen",r.visible=!1,r.scale.set(.732,.675,1),r.rotation.x=-H*.5+Sl,r.position.copy(Kr(0,13.78,0)).multiplyScalar(.001),s.add(r);const c=a.createLinearGradient(0,0,58,289);c.addColorStop(0,"rgba(177,207,240,.093)"),c.addColorStop(.57,"rgba(128,165,204,.026)"),c.addColorStop(1,"rgba(92,135,167,0)");const f=(i,h,p,d,u,m)=>{a.font="bold "+d+"px Arial",a.fillStyle=u,a.fillText(i,h,p,m)};a.textAlign="center",a.textBaseline="alphabetic";let l="";return(i,h)=>{const p=Math.round(i.speed*3.6),d=Math.round(i.watts??i.power??0),u=Math.round((h.grade??100*Math.tan(h.pitch))*10)/10,m=[p,d,u,!!i.braking].join("/");l===m||!Number.isFinite(p)||(r.visible=!0,l=m,a.fillStyle="#101c24",a.fillRect(0,0,256,400),f("PELAGIC",76,33,27,"#d9e2e5",128),f("KM/H",202,33,22,"#a9c4cc",74),a.fillStyle="#1e323d",a.fillRect(0,46,256,146),f(p,128,171,145,"#e3eceb",234),a.fillStyle="#344651",a.fillRect(0,192,256,9),a.fillStyle="#60efe4",a.fillRect(0,192,Z(256,G(0,d*.614)),9),f(d,105,283,79,"#ced7d1",176),f("W",218,281,35,"#91cace",40),a.fillStyle="#495965",a.fillRect(17,302,222,2),f(u.toFixed(1)+"%",128,372,62,i.braking?"#ff8a46":"#75e2fe",228),a.fillStyle=c,a.fillRect(0,0,256,400),n.needsUpdate=!0)}}const Ht=1119770,ws=2370353,zl=1909287,Za=3160127,fd=3225405,wr=1120026,hd=7239545,fn=10266543,dd=15068651,$i=16732194;function co(s,e,t,o=.74,a=wr,n=Oe,r=13){const c=Array.from({length:r},(f,l)=>e(l/(r-1),t).toArray());s.tube(c,o,a,n,r,5)}const Xr=[[235,1019,-553,26],[230,1022,-577,24],[225,1028,-594,17],[191,1012,-551,16],[185,1003,-564,14],[185,993,-576,13],[212,1038,-602,12],[215,1041,-615,12],[222,1038,-631,11],[240,1029,-596,12],[245,1028,-612,12],[248,1022,-627,11],[223,991,-577,19],[218,994,-610,21],[216,999,-623,21],[208,1025,-643,20],[203,1030,-657,19],[202,1041,-669,15],[194,996,-524,17],[216,989,-546,17],[223,980,-574,17],[232,942,-613,17],[239,908,-613,17],[5,1020,-513,30]];function pd(s){const e=s.loft([[-472,249,1007,30,27,-.08],[-476,247,1008,44,44,-.11],[-480,246,1009,45.5,44.5,-.14],[-488,244,1011,44,43,-.16],[-498,241,1013,42,40,-.18],[-504,239,1015,40,37,-.2],[-510,238,1016,39,33,-.22],[-517,237,1019,37,29,-.24,1],[-525,236,1021,39,29,-.247,2],[-536,235,1022,42,28,-.286,3],[-546,235,1022,43,27,-.308,5],[-557,234,1022,45,26,-.317,7],[-567,233,1022,46,25,-.397,9],[-576,233,1022,46,24,-.434,11],[-585,232,1022,46,22,-.471,13],[-592,231,1022,45,20,-.483,14],[-600,230,1020,41,17,-.519,15],[-606,230,1019,34,14,-.58,15],[-611,229,1016,24,11,-.624,11],[-615,229,1016,12,7,-.67,5],[-617,229,1015,.23,.21,-.7]],zl,Oe,36,{tone:(r,c)=>.6+.42*D(.158,.459,.5-J(c-.5))});if(s.low)return;const t=s.panel(e,6.42,14.47,r=>.354-.049*S(r*H),r=>.677+.029*S(r*H),.624,fd,Zr,17,20);for(const r of[0,1])co(s,t,r,1.06),co(s,t,r?.974:.026,.5,hd,jo);const o=s.panel(e,7.25,14.62,r=>.198+.022*r,r=>.329-.045*S(H*r),.774,ws,Oe,13,8);co(s,o,1,.81);for(let r=0;r<4;r++){const c=.343+r*.097,f=s.panel(e,12.48+J(r-1.48)*.5,16.19-r*.077,l=>c+.007-.018*S(H*l),l=>c+.059+.014*S(H*l),1.352,ws,Oe,7,7);co(s,f,0,.684,wr),co(s,f,1,.684,wr);for(const l of[0,1])s.panel(e,13.79+l*.47+J(r-1.47)*.25,13.972+l*.47+J(r-1.47)*.25,c+.004,c+.061,1.97,l?Za:4673882,je,2,6)}const a=s.panel(e,1.22,5.98,.213,.737,1.248,Ht,_e,9,20);for(const r of[0,1])co(s,a,r,.85);s.panel(e,2.14,5.12,r=>.323+.017*r,r=>.511+.018*r,2.11,Za,Oe,5,10);for(let r=0;r<3;r++){const c=.423+r*.032;s.panel(e,2.75,4.45+r*.19,f=>c+.024*f,f=>c+.014+.024*f,2.73,r===2?$i:dd,mt,4,3)}const n=s.panel(e,5.23,6.21,.54,.668,1.74,Za,Oe,2,6);co(s,n,.956,.913,$i,mt,5);for(const r of[.436,.531,.623]){const c=s.panel(e,7.48,12.98,f=>r+.022*(1-f),f=>r+.024*(1-f)+.006,.93,2501424,Oe,11,2);co(s,c,1,.48,6450033,jo)}}function ec(s,e,t){const o=new io(e),a=s,n=t?yd(s):[[[219,1022,-524],[207,1020,-538],[196,1016,-553],[189,1008,-566],[187,996,-576],[190,985,-584],[199,976,-588],[208,974,-588],[218,974,-583]],[[214,1033+4*a,-579+2*a],[213,1042+5*a,-594+3*a],[215,1044+6*a,-613+3*a],[222,1038+5*a,-631+3*a],[225,1031+3*a,-649+3*a],[222,1024,-667+2*a],[212,1016,-677+1.7*a],[200,1014,-674+1.7*a],[195,1014,-664+a]],[[236,1026+4*a,-575+2*a],[239,1034+5*a,-592+3*a],[245,1032+6*a,-611+3*a],[248,1024+5*a,-627+4*a],[246,1004+3*a,-646+6*a],[238,989,-666+6*a],[226,984,-678+7*a],[213,983,-675+7*a],[207,984,-667+7*a]],[[252,1011,-564],[256,1013,-577],[261,1008,-591],[262,993,-603],[255,979,-606],[245,966,-605],[233,959,-599],[222,961,-595]],[[255,1002,-550],[262,994,-563],[266,981,-570],[263,970,-575],[253,960,-575],[241,958,-570],[231,961,-566]]];for(let r=0;r<n.length;r++){const c=n[r],f=[15.48,11.92,11.36,10.61,9.79][r],l=d=>{const u=.074*P(5.98*H*d+.96)-.036*P(11.5*H*d);return f*(1+u+.176*(1-D(.08,.543,d))-.116*d)*Math.sqrt(1-D(.897,1.001,d)**2)},i=o.tube(c,l,r===0?ws:zl,Oe,28,14,r===0?.955:.94);if(e)continue;const h=r===0?q(-.8,.77,.09):q(.68,.9,-.06),p=Array.from({length:16},(d,u)=>i(u+3,h));if(o.tube(p,.737,Ht,Oe,16,5),r<3){const d=r===0?q(-.57,.98,.1):q(.47,.96,-.1);o.tube(Array.from({length:13},(u,m)=>i(m+4,d)),.495,6449776,jo,13,5)}}return o.geometry(t?Ml:Xr)}function ud(s){const e=new ra([[0,1002,-514],[51,1004,-518],[117,1013,-533],[161,1016,-540],[197,996,-524],[219,989,-546],[223,980,-574],[226,966,-597],[232,942,-613],[239,908,-613],[247,871,-585],[253,852,-537],[256,846,-456]].map(r=>q(...r))),t=e.getLength(),o=118,a=q(0,1,0),n=[];for(let r=0;r<=o;r++){const c=r/o,f=e.getTangentAt(c);a.addScaledVector(f,-a.dot(f)).normalize(),n.push([e.getPointAt(c),a.clone(),q().crossVectors(f,a)])}for(const[r,c,f,l]of[[0,124,Cs,Za],[124,131,je,Ht],[131,t,ds,ws]]){const i=Math.ceil((c-r)/(s.low?9.5:f===ds?4.2:5.6));s.patch(i,14,f,l,(h,p)=>{const d=B(r,c,h),m=d/t*o,g=Z(o-1,Math.floor(m)),[v,x,w]=n[g],[b,y,k]=n[g+1],z=m-g,M=v.clone().lerp(b,z),C=D(124,212,d),R=1-D(0,.186,(d+p*16.65)%16.65/16.65),A=f===ds?1.41-.731*R:f===je?1.21:0,F=B(10.28,15.46,C)+A,T=B(23.72,15.46,C)+A;return M.addScaledVector(x.clone().lerp(y,z),F*P(K*p)),M.addScaledVector(w.clone().lerp(k,z),T*S(K*p)),[M,d,p*106]},!1,!0)}if(!s.low){for(const[r,c,f]of[[34,Ht,1.58],[37,fn,.516]]){const l=Array.from({length:17},(i,h)=>[r,1003+10.799*P(K*h/16),-517+23.862*S(K*h/16)]);s.tube(l,f,c,Ve,20,6)}s.tube([[256,846,-461],[256,846,-454],[256,846,-450]],r=>17.35*(1-D(.71,1,r)),Ht,je,7,14)}}function md(s){const e=s.loft([[-551,223,986,15,16,-.11],[-564,223,990,20,17,-.12],[-578,223,991,21,18,-.13],[-592,222,992,21,21,-.14],[-610,218,994,21,22,-.176],[-623,216,999,20,24,-.19],[-634,212,1008,20,29,-.207],[-641,208,1015,19,32,-.19],[-648,205,1022,19,34,-.139],[-657,203,1029,18,30,-.123],[-667,202,1037,17,23,-.11],[-673,202,1041,16,18,-.09],[-678,202,1043,12,12,-.07],[-681,202,1043,.08,.08]],Ht,_e,24);if(!s.low){s.panel(e,7.42,10.92,.222,.581,.84,ws,je,9,15);for(let t=0;t<4;t++){const o=7.51+t*.698;s.panel(e,o,o+.147,.316,.543,1.39,t===3?8554896:3619905,_e,2,8)}s.tube([[192,1041,-645],[191,1044,-649],[190,1047,-653]],.961,fn,Ve,6,6),s.tube([[227,1021,-644],[231,1021,-644]],4.54,fn,Ve,3,9),s.tube([[230,1021,-644],[232,1021,-644]],2.46,Ht,je,2,6)}}function gd(s,e){const t=e>0?0:17,o=[[114,999,-522],[135,978,-562],[146,956,-622-t],[126,934,-677-t],[74,917,-711-t],[-6,883,-682-t],[-34,842,-593],[9,814,-468],[12,805,-437]];s.tube(o,2.54,1514529,Oe,48,8),!s.low&&(s.tube([[11,809,-451],[12,805,-437]],4.12,Ht,_e,4,8),s.tube([o[0],[122,991,-539]],3.91,Ht,_e,4,8),s.tube([[121,992,-537],[123,990,-541]],4.26,9476511,Ve,2,7))}function vd(s){const e=new io(s);return e.tube([[0,3,2],[3,-14,-9],[11,-39,-11],[20,-76,-6],[30,-116,3],[36,-145,11],[36,-153,10]],t=>(9.72-2.12*S(H*t))*(1-D(.967,1,t)),ws,Cs,26,12,.831),s||e.tube([[-5,-2,-4],[-2,-19,-13],[8,-61,-12],[19,-98,-8],[26,-122,-3]],1.21,fn,Ve,17,6),e.tube([[9,-53,-4],[11,-68,1],[28,-107,16],[31,-112,15]],4.71,Ht,je,15,8),e.geometry()}function Ca(s,e){const t=[-1,1].map(n=>{const r=new io(s);ud(r),md(r),e||gd(r,n);const c=r.finish.length;pd(r),e&&bd(r,c);const f=r.geometry(e?Ml:Xr);if(!s){const l=f.attributes.position.clone();for(let i=c;i<l.count;i++){const h=l.getX(i),p=l.getY(i),d=l.getZ(i),u=e?D(.576,.644,-d)*D(.908,.961,p):D(.527,.598,-d)*D(1.006,1.033,p)*(1-D(.245,.271,h));l.setXYZ(i,h-.00142*u,p+.00486*u,d+.0037*u)}f.morphAttributes.position=[l],f.morphAttributes.normal=[f.attributes.normal]}return f}),o=ec(0,s,e),a=ec(1,s,e);for(const n of["position","normal"])o.morphAttributes[n]=[a.getAttribute(n)];return{bars:t,fingers:o,lever:vd(s)}}let tc,Ps,xd,wd;function oc(s,e,t){tc??=Ca(!1),Ps??=Ca(!0);const o=new ot,a=e<0?0:1;o.scale.x=e,s.add(o);const n=Ja(o,Ps.bars[a],"Hood, tape and glove",t),r=Ja(o,Ps.fingers,"Fingers",t),c=Ja(o,Ps.lever,"Brake lever",t);return c.position.set(.211,1.021,-.657),{squeeze(f,l,i){const h=i?l?wd??=Ca(!1,!0):xd??=Ca(!0,!0):l?tc:Ps;n.geometry=h.bars[a],r.geometry=h.fingers,c.geometry=h.lever,l&&(n.morphTargetInfluences||n.updateMorphTargets(),n.morphTargetInfluences[0]=f),r.morphTargetInfluences[0]=f,c.rotation.x=-.182*f}}}const Ml=[...Xr.slice(13),[258,913,-594,27],[237,909,-599,17],[232,944,-609,19],[245,882,-592,20],[266,951,-601,12],[255,926,-644,12],[247,926,-662,11],[272,913,-601,19],[282,919,-567,15],[258,885,-571,14]];function bd(s,e){const t=P(-1.28),o=S(-1.28);for(let a=e;a<s.finish.length;a++){const n=a*3,r=s.p[n]-Na[0],c=s.p[n+1]-Na[1],f=s.p[n+2]-Na[2];s.p[n]=Ba[0]+t*r-o*c+.084*f,s.p[n+1]=Ba[1]+o*r+t*c-.033*f,s.p[n+2]=Ba[2]+f}}function yd(s){return[[[255,937,-545],[247,943,-551],[233,954,-561],[219,958,-575],[211,956,-592],[204,943,-607],[204,925,-609],[211,917,-608]],[[269,936,-598],[264,947,-613],[259,950,-628+5*s],[257,946,-647+10*s],[253,942,-662+14*s],[244,939,-678+15*s],[231,938,-684+15*s],[217,938,-681+15*s],[214,939,-673+15*s]],[[269,918,-593],[271,923,-614],[266,924,-634+8*s],[264,920,-651+12*s],[262,918,-667+18*s],[255,915,-678+19*s],[241,913,-681+19*s],[229,913,-679+19*s],[225,914,-671+19*s]],[[259,899,-582],[268,901,-599],[268,898,-613],[260,894,-628],[245,891,-635],[230,888,-634],[219,884,-623],[218,881,-610]],[[251,881,-566],[259,879,-577],[262,875,-590],[255,871,-602],[242,870,-607],[231,871,-601],[224,872,-590],[224,874,-578]]]}const Vt=1185049,Do=2172720,qs=8949397,kd=new le({roughness:.49,metalness:.17,vertexColors:!0}),Sd=new le({roughness:.27,metalness:.32,vertexColors:!0});function Cl(s,e,t=kd){const o=new Me(e.build(),t);return o.castShadow=o.receiveShadow=!0,s.add(o),o}function sc(s,e,t,o,a=16,n=10){const r=new ra(e.map(c=>q(...c)));s.put(new jr(r,a,t,n),o,[0,0,0])}function Da(s,e,t,o,a=0){s.put(new Jt(e,t,9,72),o,[a,0,0],[0,H/2,0])}function ac(s,e){const t=new ke;Da(t,.339,.0165,1974306),t.cyl([0,0,0],.018,.018,.131,Vt,12,[0,0,H/2]),t.put(new go(.322,.322,.031,72,1,!0),Do,[0,0,0],[0,0,H/2]),t.put(new go(.278,.278,.017,72,1,!0),Vt,[0,0,0],[0,0,H/2]);for(const a of[-1,1]){Da(t,.334,.0054,10516048,a*.015);const n=new Nc([new Re(.278,.008),new Re(.29,.013),new Re(.324,.0155)],72);t.put(n,Vt,[0,0,0],[0,0,-a*H/2]),Da(t,.317,.00174,4540747,a*.0157),t.cyl([a*.042,0,0],.031,.031,.008,Vt,12,[0,0,H/2]);for(let r=0;r<12;r++){const c=K*(r+a*.24)/12;t.line([a*.039,.029*S(c+a*.7),.029*P(c+a*.7)],[0,.281*S(c),.281*P(c)],.0013,.0014,5331300,4)}for(let r=0;r<3;r++){const c=(r+.015)*K/3;t.put(new Bc(.297,.303,14,1,c,.136),9014678,[a*.0151,0,0],[0,a*H/2,0])}}Da(t,.075,.006,qs,-.054);for(let a=0;a<6;a++){const n=a*K/6;t.line([-.054,0,0],[-.054,.074*S(n),.074*P(n)],.006,.004,qs)}if(!e)for(let a=0;a<9;a++)t.cyl([.036+.004*a,0,0],.092-.008*a,.092-.008*a,.0024,a%2?3356477:qs,26,[0,0,H/2]);const o=Cl(s,t);return o.position.set(0,.355,e?-.557:.538),o}function zd(s,e){const t=new ke,o=e?989474:13054490,a=[0,.321,.094];for(const n of[-1,1]){const r=[n*.069,.355,.538],c=[n*.058,.355,-.557],f=[n*.013,.644,.155];t.line(r,[n*.053,.321,.094],.011,.015,Vt),sc(t,[r,[n*.038,.565,.262],f],.011,Do,8),sc(t,[c,[n*.042,.588,-.482],[n*.035,.712,-.451],[0,.744,-.433]],.017,o,14),t.cyl([n*.063,.355,-.557],.013,.013,.016,Vt,7,[0,0,H/2])}t.line(a,[0,.752,-.431],.028,.034,o,14),t.line([0,.72,-.443],[0,.945,-.374],.034,.026,Do,14),t.line([0,.761,.181],[0,.86,-.403],.016,.024,o,12),t.line(a,[0,.763,.182],.027,.022,o,12),t.line([0,.761,.18],[0,.957,.215],.016,.013,Vt,12),t.ball([0,.944,.214],[.083,.019,.151],Vt),t.ball([0,.932,.199],[.046,.013,.097],Do),t.box([0,.898,.255],[.044,.018,.021],15941158),t.cyl(a,.041,.041,.121,Do,12,[0,0,H/2]),t.put(new Jt(.098,.008,7,48),Do,[.069,.321,.094],[0,H/2,0]);for(let n=0;n<5;n++)t.line([.068,.321,.094],[.068,.321+.094*S(n*K/5),.094+.094*P(n*K/5)],.012,.009,Vt);return t.line([.07,.423,.099],[.066,.423,.54],.004,.004,qs),t.line([.07,.22,.097],[.069,.236,.569],.004,.004,qs),t.line([.074,.354,.538],[.07,.236,.569],.012,.013,Vt),t.line([0,.406,.07],[0,.613,.121],.036,.036,15592927,12),t.line([0,.613,.121],[0,.651,.131],.033,.019,Vt,12),t.line([0,.55,.105],[0,.57,.111],.037,.037,o,12),t.line([0,.895,-.388],[0,.992,-.365],.021,.019,Do,12),Cl(s,t,Sd),[ac(s,!1),ac(s,!0)]}class Md{constructor(e,t,o){this.body=new ot,e.add(this.body),this.wheels=zd(this.body,t),this.hands=[oc(this.body,-1,o),oc(this.body,1,o)],this.draw=ld(this.body,t,o),this.pressure=0,this.refresh=-1,this.previous=-1,this.braking=!1}update(e,t,o,a){if(this.body.visible=!!t.alpine,!this.body.visible){this.previous=-1,this.refresh=-1;return}for(const c of this.wheels)c.rotation.x=-e.wheel;const n=a-this.previous,r=!!e.braking;this.pressure=n<0||n>.5||this.previous===-1?+r:Be(this.pressure,+r,14,n);for(const c of this.hands)c.squeeze(this.pressure,o,!t.snow);o?(a-this.refresh>.126||n<=0||this.braking!==r)&&(this.refresh=a,this.draw?.(e,t)):this.refresh=-1,this.previous=a,this.braking=r}}const Cd=9,Dl=10;let nc;function Dd(){const e=be(841),t=new Uint8Array(4*512*512),o=document.createElement("canvas");o.width=512,o.height=144;const a=o.getContext("2d");a.fillStyle="#fff",a.font="italic 900 112px Arial",a.textAlign="center",a.fillText("PELAGIC",512/2,105,451);const n=a.getImageData(0,0,512,o.height).data;for(let f=0;f<512;f++)for(let l=0;l<512;l++){const i=4*(l+f*512),h=l*K/512,p=f*K/512,d=S(33*h+41*p+1.1*S(9*h+4*p))*.084+P(117*h-196*p)*.078;t[i]=255*U(.5+d+(e()-.5)*.674),t[i+3]=n[4*(l+Math.floor(f*o.height/512)*512)+3]}const r=(f,l,i,h,p,d)=>{const u=Math.ceil(i),m=Math.ceil(i*h);for(let g=-m;g<=m;g++)for(let v=-u;v<=u;v++){const x=1-(v*v+g*g/(h*h))/(i*i);if(x<=0)continue;const w=4*((f+v&511)+(l+g&511)*512)+p;t[w]=Math.max(t[w],d*Math.sqrt(x))}};for(let f=0;f<585;f++){const l=Math.floor(e()*512),i=Math.floor(e()*512);r(l,i,1.32+9*e()**4,.84+.52*e(),1,255)}for(let f=0;f<743;f++){const l=Math.floor(e()*512),i=Math.floor(e()*512),h=1.54+16*e()**4;for(let p=0;p<h*2.76;p++){const d=e()*K,u=h*e();r(l+Math.round(P(d)*u),i+Math.round(S(d)*u),.73+2.93*e(),.6+e(),2,51+204*e())}}const c=new bt(t,512,512,Dt);return c.wrapT=c.wrapS=qe,c.magFilter=st,c.minFilter=wo,c.anisotropy=4,c.generateMipmaps=!0,c.needsUpdate=!0,c}const Td=`
  vec2 q=fibre.xy;
  float kind=fibre.z;
  bool label=kind>8.5&&kind<9.5;
  vec2 screen=vec2(length(dFdx(q)),length(dFdy(q)));
  float span=max(screen.x,screen.y);
  float fine=1.-smoothstep(.48,1.47,span),medium=1.-smoothstep(1.36,4.7,span);
  vec2 st=q;
  st.x*=fibre.w;
  vec3 warp=texture2D(kitMap,st/91.+vec2(.175*fibre.w,.31)).rgb;
  float dye=warp.r-.5;
  float coarse=texture2D(kitMap,st/333.).r-.5;
  vec2 bias=vec2(q.x+.618*q.y,q.x-.883*q.y);
  float twill=cos(4.86*bias.x)*cos(4.8*bias.y);
  float rough=.51,metal=.018,rim=.163;
  float relief=.19*dye+.014*twill*fine;
  if(kind<.5){
    relief*=.51;
  }else if(kind<1.5){
    vec2 lattice=fract(.239*bias)-.5;
    float pore=1.-smoothstep(.081,.248,length(lattice));
    relief=.44*dye+.136*coarse+(.146*twill-.419*pore)*fine;
    rough=.817;rim=.16;
  }else if(kind<2.5){
    float pebble=sin(2.61*q.x+1.7*coarse)*cos(2.34*q.y+1.9*dye);
    relief=.416*dye+.24*coarse+.093*pebble*fine;
    rough=.637;
  }else if(kind<3.5){
    float flange=cos(2.12*q.y+.4*q.x);
    relief=.125*dye+.176*flange*fine;
    rough=.71;rim=.121;
  }else if(kind<4.5){
    vec2 p=vec2(q.x+q.y,q.y-q.x)*.303;
    float thread=step(1.5,mod(floor(p.x)+floor(p.y),4.));
    relief=(.175*(thread-.5)+.123*mix(cos(p.x*6.283),cos(p.y*6.283),thread))*medium+.066*dye;
    rough=.341;metal=.264;rim=.384;
  }else if(kind<5.5){
    vec2 panes=abs(fract(q/7.79)-.5);
    float grid=smoothstep(.434,.5,max(panes.x,panes.y));
    relief=.329*dye+.14*coarse+.218*twill*fine+.093*grid*medium;
    rough=.735;rim=.193;
  }else if(kind<6.5){
    rough=.294;metal=.637;rim=.49;
  }else if(kind<7.5){
    relief=.54*(.5-smoothstep(.314,.463,abs(fract(q.x*.267)-.5)))*medium;
    rough=.72;rim=.147;
  }else if(kind<8.5){
    rough=.429;metal=.134;rim=.187;
  }else if(label){
    vec2 labelUV=vec2(.5+(q.x-.5)*fibre.w,1.-q.y);
    float ink=texture2D(kitMap,labelUV).a;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.515,.538),ink);
    relief=.18*ink;rough=.64;
  }else{
    vec2 tread=smoothstep(.23,.46,abs(fract(vec2(q.x+.71*q.y,q.x-.71*q.y)/3.3)-.5));
    relief=(.37-.414*max(tread.x,tread.y))*medium+.25*dye;
    rough=.772;rim=.104;
  }
  float exposed=label?0.:smoothstep(-.09,.76,panelShade.x);
  float cling=(kind>3.5&&kind<4.5)||(kind>5.5&&kind<6.5)?.323:1.;
  float field=sin(.141*st.y+.414*st.x)+sin(.39*st.y-.11*st.x+cos(.132*st.x));
  float clump=smoothstep(.04,1.49,field+.51*coarse);
  float snow=surfaceLoad.y*exposed*cling*smoothstep(.308,.923,warp.b)*(.089+.84*clump);
  float wet=surfaceLoad.x*(.21+.79*exposed);
  float bead=wet*smoothstep(.178,.928,warp.g)*(.61+.39*clump);
  float grime=surfaceLoad.z*exposed*smoothstep(.056,.63,warp.b);
  float edge=smoothstep(.09,.56,bead);
  rough=mix(rough,.187,edge);
  rough=mix(rough,.846,snow);
  rough*=1.-.17*wet;
  metal*=1.-snow;
  diffuseColor.rgb*=max(.12,1.+relief)*(1.-wet*.183-.285*edge);
  diffuseColor.rgb+=vec3(.135,.081,.038)*grime;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.612,.681,.721),snow*.92);
  float depthMM=.275*relief+.68*bead+.471*snow;
`,Ad=`
  // Ray in the rider's environment, with the same sky and sun as the LCD.
  vec3 view=normalize(vViewPosition);
  vec3 ray=normalize(reflect(-view,normal)*mat3(viewMatrix));
  float outer=pow(1.-sat(dot(normal,view)),2.616);
  vec3 sky=min(reflectSky(ray,2.1+5.*rough),vec3(1.42,1.58,1.79));
  vec3 fill=vec3(.096,.123,.16)+1.57*sky;
  float top=sat(panelShade.x);
  float lobe=.015+.039*top+.225*outer;
  float contact=panelShade.y;
  vec3 hint=fill*rim*lobe*(1.+wet*.13);
  float drop=smoothstep(.11,.74,bead);
  hint+=drop*(.19*sky+vec3(.033,.034,.042));
  reflectedLight.indirectSpecular+=hint;
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*.118;
  reflectedLight.directDiffuse*=contact;
  reflectedLight.directSpecular*=contact;
  reflectedLight.indirectDiffuse*=contact;
  reflectedLight.indirectSpecular*=contact;
`;function Rd(s){nc??=Dd();const e=new le({vertexColors:!0,side:ce}),t=e.userData.load=new Ce;return e.customProgramCacheKey=()=>"expedition-shell",e.onBeforeCompile=o=>{Object.assign(o.uniforms,s,{surfaceLoad:{value:t},kitMap:{value:nc}});const a=`varying vec4 fibre; varying vec2 panelShade;
`;o.vertexShader=a+`attribute float contact; attribute float finish;
`+o.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        float hand=sign(dot(cross(modelMatrix[0].xyz,modelMatrix[1].xyz),modelMatrix[2].xyz));
        fibre=vec4(uv,finish,hand);
        panelShade=vec2(dot(normalize(transformedNormal),viewMatrix[1].xyz),1.-contact);
      `),o.fragmentShader=a+Jr+`uniform sampler2D kitMap;uniform vec3 surfaceLoad;
`+o.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+Td).replace("#include <roughnessmap_fragment>","float roughnessFactor=rough;").replace("#include <metalnessmap_fragment>","float metalnessFactor=metal;").replace("#include <normal_fragment_maps>",`
        vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
        vec3 U=cross(dv,normal),W=cross(normal,du);
        float det=dot(du,U);
        vec3 slope=sign(det)*(U*dFdx(depthMM)+W*dFdy(depthMM));
        normal=normalize(normal-.001*slope/max(.00000001,abs(det)));
      `).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+Ad)},e}const Js=[-101,-7,-42],Fd=[11,26,69],Pd=2303786,kt=1119771,Ud=3292744,ps=3159613,Tl=1910059,rc=5396833,br=8687763,Ed=14806248,yr=14766892;function kr(s,e){const t=.297*e,o=-14.8*S(Math.min(1,s/85)*H)+6.1*D(64,77,s),a=s*S(t)+o*P(t);return[Js[0]+s*P(t)-o*S(t),Js[1]+.378*a-3.2*D(0,42,s),Js[2]+.926*a]}function Mo(s,e,t,o=.64,a=kt,n=Oe,r=12){const c=Array.from({length:r+1},(f,l)=>e(l/r,t).toArray());s.tube(c,o,a,n,r,5)}function Vd(s,e){s.patch(6,16,Cd,ps,(t,o)=>[e(t,o),o,t])}function Nd(s){const e=s.loft([[106,25,23,28,29],[103,24,24,39,37,-.023],[99,23,24,41,38,-.037],[94,21,24,41,37,-.056],[86,18,25,40,36,-.064],[79,15,25,39,34,-.073],[71,12,26,37,32,-.082],[67,11,26,36,31,-.107],[62,10,26,36,30,-.114],[55,8,25,38,28,-.118],[47,6,25,40,27,-.12,2],[38,4,24,42,27,-.121,3],[29,3,24,44,26,-.129,5],[21,2,25,45,25,-.142,6],[13,1,27,45,23,-.147,7],[6,0,29,44,21,-.162,8],[-1,-1,31,43,18,-.164,9],[-8,-2,31,42,15.5,-.165,10],[-13,-3,30,40,13,-.158,10],[-17,-5,29,35,9,-.141,9],[-19,-6,28,24,5,-.13,6],[-21,-7,27,.5,.5]],Pd,Oe,40,{tone:(c,f)=>.46+.54*D(.074,.441,.5-J(f-.5))});if(s.low)return;const t=s.panel(e,7.26,16.1,c=>.331-.021*S(c*H),c=>.692+.023*S(c*H)-.017*c,1.1,Ud,Zr,22,19),o=s.panel(e,8.4,16.76,c=>.213+.016*c,c=>.317-.017*S(H*c),.99,ps,Oe,15,8);Mo(s,o,1,.834,kt);for(const c of[0,1])Mo(s,t,c,.966,kt),Mo(s,t,c?.976:.024,.457,br,jo);for(let c=0;c<4;c++){const f=[.372,.465,.543,.638][c],l=[.051,.036,.034,.047][c],i=12.38+.54*J(c-1.44),h=17.46-c*.271,p=m=>f-l*(.67+.31*S(H*m))-.013*m,d=m=>f+l*(.67+.31*S(H*m))-.012*m,u=s.panel(e,i,h,p,d,2.6,Tl,_e,13,8);Mo(s,u,0,.76,kt),Mo(s,u,1,.76,kt);for(let m=0;m<3;m++){const g=i+.55+.87*m,v=f-.003*m;s.panel(e,g,g+.294,v-.69*l,v+.55*l,3.23,m===1?4081230:ps,je,2,4)}}const a=Array.from({length:19},(c,f)=>{const l=f/18;return e(11.97+.76*P(H*l),.35+.302*l).add(q(0,1.27,0)).toArray()});s.tube(a,.864,kt,je,18,6),s.tube(a.map(([c,f,l])=>[c,f+.56,l+1.7]),.517,rc,jo,18,5);for(let c=0;c<3;c++){const f=.459+.031*c;s.panel(e,8.43,11.22,l=>f+.029*l,l=>f+.017+.029*l,1.76,c===2?yr:Ed,mt,7,4)}const n=s.panel(e,2.22,6.63,.113,.829,1.4,kt,_e,12,22);for(const c of[0,1])Mo(s,n,c,.865,kt);const r=s.panel(e,3.14,6.42,c=>.299+.018*c,c=>.651-.015*c,2.72,ps,Oe,8,20);for(const c of[0,1])Mo(s,r,c,.947,kt);Vd(s,(c,f)=>r(.173+.663*c,.131+.548*f).add(q(0,.914,0))),s.panel(e,3.77,5.92,.666,.689,2.48,yr,mt,6,4);for(let c=0;c<4;c++){const f=.24+c*.015;s.panel(e,3.62,5.46,f,f+.006,1.842,rc,Oe,4,2)}}function Bd(s,e,t){const[o,a,n]=kr(59,e),r=[[[-11,22,52],[-22,18,44],[-32,10,33],[-39,.8,22],[-43,-12,13],[-44,-21,4],[-42,-25,-6],[-39,-23,-15],[-36,-19,-22]],[[-23,31,9],[-29,34.3,-4],[-34,31+5.3*e,-19+4*e],[-39,25+7.4*e,-36+6*e],[-41,15+8.7*e,-51+9*e],[o+1,a+18,n-9],[o,a+4,n-14],[o,a-6,n-13],[o-1,a-13,n-7],[o-1,a-14,n+1]],[[-9,29,8],[-10,32,-7],[-11,26,-19],[-11,16,-26],[-11,2,-29],[-11,-11,-26],[-11,-20,-18],[-12,-26,-8],[-12,-26,5]],[[11,27,10],[11,30,-3],[11,25,-16],[11,16,-24],[11,3,-28],[10,-11,-26],[10,-21,-18],[10,-26,-7],[10,-25,4]],[[30,23,15],[31,26,2],[32,24,-10],[32,17,-21],[31,6,-26],[30,-6,-26],[29,-18,-19],[29,-23,-11],[29,-25,-3]]];for(let c=0;c<5;c++){const f=r[c],l=[15.02,11.83,11.63,10.69,9.81][c],i=m=>{const g=1+.063*S(6*H*m+.43)-.031*P(11*H*m+.12),v=1+.167*(1-D(.14,.48,m))-.129*m;return l*g*v*Math.sqrt(1-D(.877,1.001,m)**2)};if(t)for(let m=0;m<f.length;m++){const g=m/(f.length-1),v=D(.09,.69,g),[x,w,b]=f[m],y=c===0?[-26-54*g,14-14*g,47-78*g]:[(c-2.4)*(21+12*g),26+8*S(H*g)-14*g,7-[0,88,104,97,84][c]*g];f[m]=[B(x,y[0],v),B(w,y[1],v),B(b,y[2],v)]}const h=s.tube(f,i,c===1?ps:Tl,Oe,32,14,.949);if(s.low)continue;const p=q(-.701,.86,-.79),d=q(.49,.94,-.93),u=Array.from({length:20},(m,g)=>h(g+4,p));if(s.tube(u,.824,kt,je,20,6),c<3&&s.tube(Array.from({length:17},(m,g)=>h(g+6,d)),.56,br,jo,17,5),c===1)for(const m of[8,10,12,17,19]){const g=Array.from({length:10},(v,x)=>h(m,q(x*.29-1.26,1,-.94)));s.tube(g,m<15?.927:.707,m===8?br:kt,je,9,5)}}}function Us(s,e=0,t=!1){const o=new io(s);if(Nd(o),e)for(let n=0;n<o.finish.length;n++){const r=n*3,c=(1-D(-.033,.011,o.p[r]))*(1-D(-.007,.042,o.p[r+2]))*D(.017,.041,o.p[r+1]);o.p[r+1]+=.00321*c,o.p[r+2]+=.00131*c}Bd(o,e,t);const a=[[-43,-14,12,13],[-32,3,21,16],[-21,25,22,21],[-42,15,-55,11],[-34,33,-18,12],[-11,11,-26,11],[10,19,-22,11],[32,11,-23,10],[-8,28,3,15],[13,28,4,15],[33,24,4,12],[11,24,71,32]];for(let n=-54;n<=54;n+=16)a.push([n,0,0,16]);return o.geometry(a)}function ic(s,e){const t=new io(s),o=(a,n=0)=>a.map(r=>{const c=kr(r,e);return c[1]+=n,c});return t.tube(o([-3,0,8,21,35,51,64,69,73,76,78]),a=>(5.97+4.96*(1-D(.063,.317,a))+.8*S(H*a)+1.94*D(.83,.956,a))*(1-D(.967,1.001,a)),ps,Ve,31,14,.818),s||(t.tube(o([8,22,39,55,69,75],5.76),1.297,10924214,Ve,21,7),t.tube(o([9,17,25],7.4),1.528,yr,mt,9,6),t.tube(o([43,63,69,74],4.39),1.174,kt,_e,9,6)),t.geometry([Js.concat(11),kr(59,e).concat(12)])}function Gn(s,...e){for(const t of["position","normal"])s.morphAttributes[t]=e.map(o=>o.getAttribute(t));return s}const Ld=[];function Id(s){return Ld[+s]??={glove:s?Gn(Us(!0),Us(!0,1),Us(!0,0,!0)):Gn(Us(!1),Us(!1,1)),blade:Gn(ic(s,0),ic(s,1))}}const et=1251615,_r=2370610,$s=2569278,Yt=4608344,jd=10463400,wn=11896394,Qd=14112042,Gd=14344156,Od=1042,Wd=-477,$r=s=>s?393:316;function Ct(s,e,t,o,a,n=Ve,r=16){const c=q(...t).normalize(),f=q().crossVectors(c,Math.abs(c.y)<.8?q(0,1,0):q(1,0,0)).normalize(),l=q().crossVectors(c,f);s.patch(o.length-1,r,n,a,(i,h,p)=>{const[d,u,m=a]=o[p],g=K*h;return[q(...e).addScaledVector(c,d).addScaledVector(f,u*P(g)).addScaledVector(l,u*S(g)),d,u*g,1,m]},!1,!0)}const hn=[0,1,0],dn=[1,0,0];function ea(s,e,t=1){Ct(s,e,hn,[[-1.3,5.8*t],[.37,5.72*t],[.72,5.01*t],[.76,3.6*t],[.47,3.28*t]],jd,Ve,14),Ct(s,e,hn,[[.69,3.87*t],[.43,2.46*t],[.362,.025]],et,je,6)}function pn(s,e,t,o,a,n=Ve){const r=.5*o;Ct(s,[e,0,0],dn,[[-r,t-3],[-r+.6,t-1],[-r+1.38,t],[r-1.43,t],[r-.61,t-.87],[r,t-4]],a,n,24)}function Yd(s,e){pn(s,-127,16.95,13.2,Yt),pn(s,-86,15.69,10.76,et);const t=s.loft([[16,-109,-2,8,8],[13,-107,-1,17,11],[4,-106,-1,21,16],[-6,-106,-2,22,17],[-19,-107,-3,21,16],[-29,-108,-5,19,15],[-38,-108,-6,17,13],[-45,-109,-7,14,11],[-52,-111,-8,11,9],[-57,-112,-9,7,6],[-59,-112,-9,.01,.01]],$s,Ve,22);Ct(s,Js,hn,[[-12,6],[-10,8],[10,8],[13,7],[14,3]],Yt,Ve,16),s.low||(s.panel(t,1.9,5.31,.341,.66,1.21,et,je,9,13),s.panel(t,3.17,3.43,.382,.562,1.98,Yt,Ve,2,9),s.panel(t,3.59,3.81,.382,.497,1.98,wn,Ve,2,8),ea(s,[-101,7,-42],.97),ea(s,[-121,11,-12],.664),Ct(s,[-129,1,13],[0,.22,.98],[[-5,4.66],[1,5.1],[5,4.68],[5.44,.1]],et,Ve),s.tube([[-82,-13,2],[-78,-25,8],[-65,-33,12]],4.86,Yt,Ve,9,10),s.tube([[-78,-32,12],[-69,-33,13],[-57,-31,17],[-51,-29,19]],o=>7.92*(1-D(.8,1,o)),_r,Dl,9,12,.64),e>0&&(s.tube([[-86,1,-9],[-84,-4,9],[-77,-11,21],[-69,-13,22]],4.86,et,_e,10,9),s.tube([[-84,-7,18],[-76,-9,24],[-68,-11,26]],2.32,Yt,je,7)))}function qd(s,e,t){const o=t>0?0:19,a=[[-115,-8,-46],[-127,-11,-65],[-152,-16,-92-o],[-.62*e,-21,-124-o],[-.8*e,-33,-143-o],[-e+18,-51,-136-o],[-e-33,-92,-84-o],[-e-43,-124,-26],[-e-31,-169,29],[-e-18,-195,36]];if(s.tube(a,2.76,2106667,Oe,46,9),s.low)return;s.tube(a.slice(0,2),5.35,Yt,Ve,6,12),s.tube([a[1],[-135,-12,-74-o*.34]],4.118,et,_e,6),s.tube([[-124,-10,-61],[-126,-11,-64]],5.687,wn,Ve,3,12);const n=[[-88,-9,-9],[-123,-21,-41],[-147,-27,-48],[-.68*e,-39,-51],[-.74*e,-48,-38],[-.78*e,-47,-25]];s.tube(n,1.93,et,je,33,8),s.tube(n.slice(-2),3.07,_r,_e,5),s.tube([n.at(-1),[-.78*e,-43,-23]],5.38,et,_e,4,7)}function Jd(s,e,t){const o=e-148,a=(f,l,i=0)=>{const h=D(17,o,f),p=l*K,u=11.1+6.4*(1-D(34,o,f))+i;return q(f-e,-37*(1-h)+u*P(p),-30*(1-h)+u*S(p))};if(s.patch(s.low?17:55,25,Cs,$s,(f,l)=>{const i=(e+68)*f;return[a(i,l),i,l*88]},!1,!0),Ct(s,[0,0,0],dn,[[-72,13],[-70,16],[-64,16.93],[-57,15.94],[-38,15.12],[-14,15.74],[6,16.12],[24,16.2],[46,16.48],[57,16.73],[62,18.5],[68,18.3],[69,12]],_r,Dl,28),pn(s,-70,18.4,9.7,Yt),pn(s,68,18.17,7.31,et,_e),Ct(s,[71,0,0],dn,[[0,15],[1,14],[1.19,1]],et,je,20),s.low)return;ea(s,[-70,18,0],.67);const n=(f,l,i,h=mt,p=.56,d=0)=>{s.patch(2,14,h,i,(u,m)=>[a(f+u*l,p*(m-.5)+d,.424),f+u*l,m*p*106])};n(35,4,et),n(41,1,wn,Ve),n(43,1.24,Yt);for(let f=0;f<8;f++)n(48+f*3.7,.81,f===3?Gd:10858940,mt,f%3===0?.109:.061,.089);n(o-6,1.71,Yt),n(o-3.31,1,10136750);const r=85,c=Math.min(160,o-13);if(t>0){for(const f of[r+5,r+23,c-18])n(f,1,9476771,mt,.051,.045);n(r,2.9,11159851,mt,.087,.045),n(r+11,c-r-25,5989482,mt,.011,.021)}else for(let f=0;f<3;f++){const l=112+f*6.51;s.patch(3,10,mt,f===2?Qd:8489873,(i,h)=>{const p=a(l+i*3.41+7.68*h,.123-.17*h,.491);return[p,p.x,p.y]},!0)}}function Hd(s,e){const t=[21-e,-37,-30];Ct(s,t,dn,[[-12,18],[-11,22],[-8,24],[8,24],[11,22],[12,18]],Yt,Ve,22);for(const o of[-46,-14])Ct(s,[19-e,-37,o],hn,[[-12,9],[9,10],[16,8],[17,2]],$s,Ve,14),s.low||ea(s,[19-e,-19.62,o]);s.low||(s.tube([[12-e,-36,-17],[14-e,-44,2],[14-e,-53,39],[12-e,-61,67]],14.821,$s,Cs,12,15),s.tube([[9-e,-45,-41],[8-e,-32,-62],[12-e,-26,-75]],8.81,et,_e,9,10))}function cc(s,e,t){const o=new io(t),a=$r(s);Jd(o,a,e),Hd(o,a),Yd(o,e),qd(o,a,e);const n=[[-106,-3,-16,18],[-94,-7,-37,11],[-127,0,0,16],[11,21,8,34],[-29,23,6,22],[-44,-12,8,15],[-59,11,0,14],[-a,-25,-63,49],[-a+28,-34,-26,25]];return o.geometry(n)}function Zd(s){const e=new io(s),t=[0,.952,.305],o=[0,979,-409];return Ct(e,o,t,[[-48,24],[-41,29],[-34,31],[11,31],[13,30],[15,27],[16,23],[17,22],[18,.1]],$s,Ve,34),s||(Ct(e,o,t,[[14,29],[15,29],[16,28],[17,26]],wn,Ve,33),Ct(e,o,t,[[16,24],[18,24],[19,20],[19.5,8],[20,5]],et,Cs,32),ea(e,[0,999,-402],1.17)),e.geometry()}function Kd(s){const e=new ke,t=$r(s)*.001;for(const o of[-1,1]){const a=[(t-.148)*o,1.042,-.477];e.line([0,1.005,-.507],a,.018,.013,et,6),e.line(a,[(t+.069)*o,1.042,-.477],.014,.017,et,6),e.ball([o*t,1.068,-.456],[.052,.035,.078],et),e.line([o*(t-.113),1.034,-.503],[o*(t-.044),1.032,-.531],.013,.009,et)}return e.build()}const Xd=[];function lc(s,e){const t=2*+e+ +s,o=!e;return Xd[t]??={...Id(o),cap:Zd(o),shade:e?Kd(s):null,bar:[cc(s,-1,o),cc(s,1,o)]}}const Al=new le({roughness:.593,vertexColors:!0,side:ce}),Ta=q(0,.975,-.41),_d=q(0,.952,.305).normalize(),On=q(...Fd).multiplyScalar(.001),Wn=s=>{const e=new ot;return s.add(e),e};function Es(s,e,t){const o=new Me(e,Al);return o.name=t,o.castShadow=o.receiveShadow=!0,s.add(o),o}class $d{constructor(e,t,o,a){this.steer=Wn(e),this.steer.position.copy(Ta),this.front=Wn(this.steer),this.front.position.copy(Ta).negate(),this.pressure=0,this.previous=-1,t||(this.fabric=Rd(o));const n=lc(!1,!1);this.cap=Es(this.front,n.cap,"Headset"),t||(this.shade=Es(this.front,n.cap,"Bar shadow"),this.shade.material=a),this.grips=[-1,1].map((r,c)=>{const f=Wn(this.front);f.scale.x=r;const l=Es(f,n.bar[c],"Riser, hoses and controls"),i=Es(f,n.blade,"Hydraulic brake lever"),h=Es(f,n.glove,"Glove");return{body:f,grip:l,blade:i,glove:h,side:r}}),this.unsteer=new gs}equip(e,t){if(this.powder===e&&this.first===t)return;const o=lc(e,t),a=t?this.fabric:Al;this.powder=e,this.first=t,this.cap.geometry=o.cap,this.cap.material=a,this.cap.castShadow=!t,this.shade&&(this.shade.visible=t,t&&(this.shade.geometry=o.shade));for(const[n,{body:r,grip:c,blade:f,glove:l,side:i}]of this.grips.entries())r.position.set(i*$r(e)*.001,Od*.001,Wd*.001),c.geometry=o.bar[n],c.material=a,f.geometry=o.blade,f.material=a,l.geometry=o.glove,l.material=a,c.castShadow=f.castShadow=l.castShadow=!t,l.updateMorphTargets()}update(e,t,o,a){if(t.alpine){this.previous=-1;return}const n=!!t.powder;this.equip(n,a);const r=o-this.previous,c=+!!e.braking,f=Math.abs(this.station-t.s)>24;this.pressure=this.previous<0||f||r<0||r>.4?c:Be(this.pressure,c,16,r),this.previous=o,this.station=t.s;const l=U(-1.124*t.curvature-.023*(e.steer||0),-.165,.165);this.steer.quaternion.setFromAxisAngle(_d,l*D(0,3,e.speed)*(1-.89*t.surf)),this.unsteer.copy(this.steer.quaternion).invert(),a&&this.fabric.userData.load.set(t.surf,n?.513:t.snow?.227:0,t.extreme&&!t.snow?.213:0)}wrist(e,t,o){const{body:a,glove:n,blade:r}=this.grips[e<0?0:1],c=On.clone().multiply(a.scale).add(a.position).sub(Ta).applyQuaternion(this.steer.quaternion).add(Ta);if(n.morphTargetInfluences[0]=this.pressure*(1-t),this.first||(n.morphTargetInfluences[1]=t),r.morphTargetInfluences[0]=this.pressure*(1-t),n.rotation.set(-.32*t,-1.03*t,.33*t,"YXZ"),n.position.setScalar(0),t){const f=o.sub(c).multiplyScalar(t);c.add(f),f.applyQuaternion(this.unsteer).multiply(a.scale),n.position.copy(On).applyQuaternion(n.quaternion).negate().add(On).add(f)}return c}}const Aa=1317408,fc=2107182,e3=3753299,hc=5924721,t3=[[.013,.104,-1.7,.027,4.3],[.112,.032,1.1,.031,4.68],[.206,.076,.6,.039,3.65],[.331,.112,-.23,.052,2.92],[.53,.121,-.72,.042,3.21],[.609,.069,1.01,.023,2.73],[.713,.049,2.43,.026,2.98],[.763,.041,-.15,.019,3.4],[.817,.032,.79,.016,4.67],[.878,.01,.96,.015,3.91]],Ro=[[-.101,11],[-.088,35],[-.064,49],[-.035,56],[.036,61],[.13,64.5],[.209,63],[.316,60],[.453,56],[.564,52.8],[.696,49.3],[.759,47.8],[.812,46.9],[.858,45.6],[.894,44.3],[.903,45.2],[.909,44.4],[.914,41.1],[.917,35.1],[.942,33.5],[.987,28],[.998,6]];function o3(s){for(let e=1;e<Ro.length;e++)if(s<=Ro[e][0]){const[t,o]=Ro[e-1],[a,n]=Ro[e];return B(o,n,(s-t)/(a-t))}return 6}function s3(s,e,t){const o=new io(s),a=e?t?9018009:5863302:t?1277064:12665893,n=e?t?4478818:3164508:t?2373942:2570051,r=e?12570580:t?8115924:15227956,c=s?292:496;function f(h,p){const d=K*(p-.5),u=P(d),m=S(d);let g=o3(h)*(1+(e?.216:.017)*(1-D(.78,.911,h)));const v=D(-.091,-.002,h)*(1-D(.835,.906,h));let x=1.22*S(5*d+8*h)+.89*S(3*d-12*h+.34*P(5*d));for(const[y,k,z,M,C]of t3){const R=(h-y-k*S(d+z)-.009*S(3*d+3*z))/M;if(Math.abs(R)>3.5)continue;const A=.64+.36*P(2*d-4*z);x+=C*A*(Math.exp(-R*R)-.672*Math.exp(-((R+1.18)**2)))}g+=x*v*(e?1.38:1);const w=1.8+2.37*S(h*H),b=1+.035*P(2*d+.76*h);return q(g*b*m,1e3*h,(g*u-w*v)/b)}const l=[];for(let h=0;h<Ro.length-1;h++){const p=Ro[h][0],d=Ro[h+1][0]-p,u=Math.ceil(d/(s?.051:.0122));for(let m=0;m<u;m++)l.push(p+d*m/u)}l.push(.998);const i=h=>.435+.106*P(K*(h-.423));if(o.patch(l.length-1,44,ds,n,(h,p,d)=>{const u=l[d],m=f(u,p),g=D(-.09,.09,u)*(1-D(.857,.926,u)),v=1-D(.193,.281,Math.abs(p-.5)),x=.8+.19*g+.07*v,w=u>.84?fc:u<.09?n:u<i(p)?a:n;return[m,324*p,u*c,x,w,u>.84?_e:ds]},!1,!0),!s){const h=(...y)=>{const k=o.finish.length,z=o.panel(f,...y);for(let M=k;M<o.finish.length;M++)o.uv[2*M]=324*(.5+Math.atan2(o.p[3*M],o.p[3*M+2])/K),o.uv[2*M+1]=c*o.p[3*M+1];return z},p=y=>.33+.042*S(y*4.74+.85),d=y=>.721-.041*P(y*4.3),u=(y,k,z,M,C,R,A)=>{const F=Array.from({length:36},(T,V)=>{const L=B(y,k,V/35),N=f(L,z(L)),Q=q(N.x,0,N.z).normalize();return N.addScaledVector(Q,M).toArray()});o.tube(F,A,C,R,48,5)};for(const y of[p,d])u(.03,.842,y,.453,Aa,Oe,1.417),u(.39,.842,k=>y(k)+.011,.81,hc,jo,.795);const m=y=>.72-.028*S(H*y),g=h(.523,.81,m,y=>m(y)+.108,1.27,a,ds,28,8),v=[0,1].map(y=>Array.from({length:16},(k,z)=>g(z/15,y).toArray()));for(const y of v)o.tube(y,.819,Aa,je,22,5);h(.546,.79,y=>m(y)+.012,y=>m(y)+.024,1.976,r,mt,28,2),h(.768,.84,.409,.598,1.02,n,Zr,12,14);const x=h(.837,.911,.13,.881,1.16,fc,_e,9,28);for(const y of[.051,.87]){const k=Array.from({length:32},(z,M)=>x(y,M/31).toArray());o.tube(k,.817,Aa,Oe,36,6)}const w=h(.847,.902,y=>.314+.013*y,y=>.624-.031*y,2.135,e3,Oe,8,21),b=Array.from({length:9},(y,k)=>w(k/8,.019).toArray());o.tube(b,1.533,Aa,_e,10,5),h(.851,.899,.344,.366,2.99,r,mt,6,3);for(let y=0;y<5;y++){const k=.423+y*.027;h(.857,.89,z=>k+.012*z,z=>k+.026+.012*z,2.85,hc,je,4,2)}}return o.geometry()}const a3=[],n3=new zs,Yn=q(),ts=q(),lo=q();function r3(s,e,t,o,a,n,r,c){const f=+r+2*+n+4*+a;s.geometry=a3[f]??=s3(!r,n,a),s.material=c,lo.subVectors(t,e),s.position.copy(e),s.scale.set(o,lo.length(),1),lo.normalize(),ts.set(0,1,0).addScaledVector(lo,-lo.y),ts.lengthSq()<.001&&ts.set(0,0,1),Yn.crossVectors(lo,ts).normalize(),ts.crossVectors(Yn,lo),s.quaternion.setFromRotationMatrix(n3.makeBasis(Yn,lo,ts))}const qn=[];function Jn(s){if(qn[+s])return qn[+s];const e=document.createElement("canvas");e.width=1024,e.height=512;const t=e.getContext("2d");t.fillStyle="#fff",t.fillRect(0,0,1024,512);for(const n of[-1,1]){if(t.save(),t.translate(512,0),t.scale(n,1),t.beginPath(),t.moveTo(193,-5),t.bezierCurveTo(171,126,204,244,169,358),t.lineTo(138,518),t.lineTo(361,518),t.quadraticCurveTo(292,225,332,117),t.lineTo(367,-5),t.closePath(),t.fillStyle=s?"#99afbc":"#b5c3ce",t.fill(),t.lineWidth=4,t.strokeStyle="#455469",t.stroke(),t.lineWidth=1.5,t.strokeStyle="#d8dadd",t.setLineDash([6,4]),t.stroke(),t.setLineDash([]),t.strokeStyle="#8695a8",t.lineWidth=3,t.beginPath(),t.moveTo(69,517),t.bezierCurveTo(47,387,112,222,74,-5),t.stroke(),s){t.fillStyle="#a9b8c0",t.fillRect(208,195,92,112),t.fillStyle="#425068",t.fillRect(205,293,97,9),t.fillStyle="#777c82",t.fillRect(206,262,95,23);for(let r=0;r<5;r++)t.fillRect(201+20*r,424,10,36)}else t.fillStyle="#53637a",t.beginPath(),t.moveTo(0,0),t.lineTo(381,0),t.lineTo(339,137),t.lineTo(213,148),t.lineTo(165,95),t.lineTo(0,113),t.fill(),t.fillStyle="#374358",t.fillRect(0,374,512,7),t.fillStyle="#cec7b3",t.fillRect(0,383,512,3);t.restore()}const o=new Zt(e);o.wrapS=qe,o.anisotropy=4,o.colorSpace=nt;const a=new le({map:o,vertexColors:!0,roughness:.776});return a.onBeforeCompile=n=>{n.fragmentShader=n.fragmentShader.replace("#include <lights_fragment_end>",`
      #include <lights_fragment_end>
      float fuzz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2);
      reflectedLight.indirectSpecular+=fuzz*vec3(.039,.046,.054);
    `)},qn[+s]=a,a}function i3(s,e){const{position:t,color:o}=s.attributes;for(let a=0;a<t.count;a++){const n=t.getX(a),r=t.getY(a),c=t.getZ(a),f=D(.037,.104,c),l=(1-D(.019,.128,r))*f,i=l*(1-D(.005,.058,J(n))),h=.978-.21*l-.283*i-.486*f*(1-D(.094,e?.195:.163,J(n)))*D(.146,.282,r);t.setZ(a,c-.017*i),o.setXYZ(a,o.getX(a)*h,o.getY(a)*h,o.getZ(a)*h)}return s.computeVertexNormals(),s}function c3(s,e){const n=s([[-.126,.057,.062,1449252],[-.068,.079,.09,2568249],[.036,.097,.104,2568249,.006],[.149,.097,.109,3359054,.007],[.274,.093,.102,3359054,.007],[.416,.09,.091,2568249],[.573,.084,.084,2568249],[.637,.081,.087,3359054],[.69,.081,.083,3359054],[.732,.08,.079,3359054],[.765,.079,.079,1449252],[.813,.067,.07,1449252],[.912,.063,.072,2568249],[.989,.061,.069,2568249],[1.093,.043,.046,1449252]],24,e?.0051:.0029),r=s([[-.091,.034,.037,1449252],[-.041,.052,.066,2568249],[.026,.062,.07,2568249],[.092,.061,.068,2568249],[.142,.057,.066,1449252],[.217,.061,.072,1449252],[.321,.064,.073,3359054],[.392,.061,.07,3359054],[.517,.058,.063,2568249],[.61,.052,.056,2568249],[.641,.051,.056,9017245],[.661,.05,.053,2568249],[.725,.048,.05,2568249],[.789,.046,.049,3359054],[.822,.047,.051,3359054],[.853,.045,.046,1449252],[.948,.044,.046,2568249],[1.089,.023,.029,1449252]],22,e?.0055:.0028);return e&&(n.scale(1.145,1,1.117),r.scale(1.21,1,1.16)),[n,r]}function l3(s,e,t){const o=new ke,a=1844012,n=3422522,r=3817798,c=t?2132884:13849636;o.ball([0,-.026,-.044],[.056,.051,.141],r,[.016,0,0]),o.ball([0,-.003,.029],[.055,.063,.065],a),o.ball([0,-.013,-.015],[.051,.061,.079],r,[.354,0,0]),o.ball([0,-.052,-.047],[.062,.021,.144],9012090),o.ball([0,-.061,-.047],[.061,.015,.144],n),o.ball([0,-.036,-.139],[.052,.029,.048],a);for(let f=0;f<5;f++)o.box([0,-.071,-.141+.048*f],[.093,.011,.024],a);for(const f of[-.007,-.071]){const l=.029+.24*f;o.line([-.038,l,f],[.038,l,f+.01],.008,.008,a,8),o.cyl([.042*s,l,f],.014,.014,.009,a,12,[0,0,-s*.95]),o.cyl([.047*s,l+.004,f],.009,.01,.005,8226702,9,[0,0,-s*.95])}return e&&(o.ball([0,.026,.021],[.061,.073,.072],a),o.cyl([0,.071,.018],.063,.061,.018,r,16)),o.box([0,-.017,.091],[.049,.013,.013],c),o.line([s*.057,-.041,-.085],[s*.046,-.019,.057],.005,.004,a),o.cyl([s*.024,-.078,-.066],.024,.024,.063,a,7,[0,0,H/2]),o.build()}const ye=1317670,Ne=2107700,Rl=1644829,Hn=16116434,Sr=10068651,zt=3753043,Fl=16759628,Hs=s=>{const e=new ot;return s.add(e),e},bn=(s={})=>new le({vertexColors:!0,roughness:.69,...s}),zr=bn({roughness:.33,metalness:.32}),f3=bn({roughness:.63,metalness:.19}),us=bn(),h3=bn({roughness:.22,metalness:.11}),Mr=new Qe({vertexShader:"void main(){gl_Position=vec4(2.,2.,2.,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.);}",depthWrite:!1,colorWrite:!1});function Bt(s,e,t=zr){const o=new Me(e,t);return o.castShadow=!0,o.receiveShadow=!0,s.add(o),o}function Pl(s,e,t,o,a,n=[0,0,0],r=56){s.put(new Jt(t,o,7,r),a,e,n)}function Cr(s,e,t,o,a=12){const n=new ra(e.map(r=>q(...r)));s.put(new jr(n,a,t,6),o,[0,0,0])}function Kt(s,e=24,t=0,o=!1){const a=[],n=[],r=[],c=[],[f,,,l,i=0]=s[0],[h,,,p,d=0]=s[s.length-1],u=[[f-.012,0,0,l,i]];for(let v=0;v<s.length-1;v++){const x=s[v],w=s[v+1];u.push(x),(w[0]-x[0]>.048||o&&w[0]-x[0]>.027)&&u.push([B(x[0],w[0],.5),B(x[1],w[1],.5),B(x[2],w[2],.5),x[3],B(x[4]||0,w[4]||0,.5)])}u.push(s[s.length-1],[h+.012,0,0,p,d]),u.forEach(([v,x,w,b,y=0],k)=>{const z=xe(b);for(let M=0;M<=e;M++){const C=K*M/e,R=S(k*2.437+1.61*S(2*C+.41*k))*(.54+.46*P(3*C+k*.81)),A=t*(.83*R+.27*S(C*7+k*1.43))*D(0,.038,x),F=D(.937,.999,J(S(C))),T=(1+.114*R-.154*F)*(.937-.065*P(C)**2),V=o?.35*F*(1-D(.36,.472,v)):0;if(a.push((x+A)*S(C),v,y+(w+A)*P(C)),c.push(z.r*T*(1-V),z.g*T*(1-.7*V),z.b*T),r.push(M/e,k/(u.length-1)),k<u.length-1&&M<e){const L=(e+1)*k+M;n.push(L,L+1,L+e+1,L+1,L+e+2,L+e+1)}}});const m=new ze;m.setIndex(n);for(const[v,x,w]of[["position",a,3],["color",c,3],["uv",r,2]])m.setAttribute(v,new Se(x,w));m.computeVertexNormals();const g=m.getAttribute("normal");for(let v=0;v<u.length;v++){const x=(e+1)*v,w=q().fromBufferAttribute(g,x).add(q().fromBufferAttribute(g,x+e)).normalize();g.setXYZ(x,w.x,w.y,w.z),g.setXYZ(x+e,w.x,w.y,w.z)}return m}const d3=[];function p3(s){const e=new ke,t=[0,H/2,0],o=[0,0,H/2],a=(r,c)=>{const f=r.map(([l,i])=>new Re(i,l));e.put(new Nc(f,68),c,[0,0,0],[0,0,-H/2])};a([[-.017,.302],[-.026,.314],[-.031,.327],[-.029,.34],[-.021,.348],[-.011,.352],[.011,.352],[.021,.348],[.029,.34],[.031,.327],[.026,.314],[.017,.302]],2368807),a([[-.018,.308],[-.015,.288],[-.01,.277],[.01,.277],[.015,.288],[.018,.308],[-.018,.308]],2370611);function n(r,c,f,l,i=0,h=K){e.put(new Bc(c,c+f,Math.max(3,Math.ceil(11*h)),1,i,h),l,[r,0,0],[0,Math.sign(r)*H/2,0])}for(const r of[-1,1]){n(r*.0299,.316,.0079,8414537),n(r*.0191,.299,.002,5859443);for(let c=0;c<3;c++){const f=c*K/3;n(r*.0314,.326,.003,11575174,f,.208),n(r*.0154,.286,.008,7963529,f+.1,.147),n(r*.0155,.286,.008,13394751,f+.27,.046)}e.cyl([.037*r,0,0],.027,.027,.009,zt,15,o);for(let c=0;c<14;c++){const f=K*(c+(r===1?.5:0))/14,l=f+(c%2?1.02:-1.02);e.line([r*.036,.025*S(l),.025*P(l)],[0,.282*S(f),.282*P(f)],.00165,.00136,5660519,4)}}e.cyl([0,0,0],.022,.022,.157,ye,16,o);for(let r=0;r<55;r++){const c=K*r/55,f=(l,i,h,p,d,u)=>{e.put(new Wo(p,.0095,.014).rotateY(d).rotateZ(u).rotateX(i),Rl,[l,h*P(i),h*S(i)])};f(r%2?.006:-.006,c,.3534,.024,r%2?.253:-.253,0);for(const l of[-1,1])f(l*.0232,c+l*.039,.347,.014,.24*l,-.472*l)}for(let r=0;r<7;r++){const c=r*K/7;e.line([-.058,.02*S(c+.62),.02*P(c+.62)],[-.058,.088*S(c),.088*P(c)],.006,.0045,9213079),n(-.061,.086,.008,10857131,c,.79)}if(Pl(e,[-.058,0,0],.088,.004,8291722,t,42),!s){for(let r=0;r<7;r++){const c=r*K/7;e.line([.046,0,0],[.046,.093*S(c),.093*P(c)],.013,.007,ye,6)}for(let r=0;r<10;r++){const c=.045+.0036*r,f=.102-.0088*r;e.put(new go(f,f,.003,30,1,!0),4804949,[c,0,0],o),n(c+.00167,f-.013,.013,r%3?5462622:7567224)}}return e.build()}function dc(s,e){const t=Bt(s,d3[+e]??=p3(e),f3);return t.position.set(0,.358,e?-.609:.557),t}function u3(s,e,t){const o=new ke,a=new ke,n=[0,0,H/2],r=12602924,c=11170118;for(const l of[-1,1]){const i=[l*.079,.358,.557],h=[l*.046,.66,.146],p=[l*.075,.358,-.609];o.line(i,[l*.058,.323,.092],.012,.022,ye,9),o.line(i,h,.012,.017,t,9),o.line(h,[l*.03,.61,-.048],.023,.013,zt,9);for(const d of[h,i])o.cyl(d,.024,.024,.026,Ne,13,n);o.cyl([l*.067,.66,.146],.011,.011,.011,Sr,6,n),o.line([l*.024,.875,.206],[l*.037,.917,.267],.006,.006,zt),o.line([l*.024,.875,.206],[l*.02,.922,.144],.006,.006,zt),a.line(p,[l*.073,.656,-.511],.021,.027,ye,14),a.line([l*.073,.649,-.516],[l*.073,.813,-.463],.0176,.0176,c,14),a.line([l*.073,.811,-.463],[0,.826,-.456],.023,.031,Ne,10),a.line([l*.073,.643,-.514],[l*.073,.66,-.511],.028,.027,zt,12),a.line([l*.073,.817,-.461],[l*.073,.836,-.455],.017,.014,l<0?r:4352899,9),a.cyl(p,.024,.024,.037,Ne,12,n),a.cyl([l*.096,.358,-.609],.012,.012,.007,11779526,6,n);for(let d=0;d<3;d++){const u=[l*.087,.513+.016*d,-.582+.005*d];a.line(u,[l*.087,u[1]+.01,u[2]+.003],.011,.011,d?6845568:r)}for(let d=0;d<3;d++){const u=[l*.039,.644+d*.023,-.226-d*.022];o.line(u,[l*.039,u[1]+.015,u[2]-.015],.0071,.0071,d?6517888:r)}}Cr(a,[[-.073,.61,-.524],[-.059,.685,-.569],[0,.736,-.604],[.059,.685,-.569],[.073,.61,-.524]],.014,ye,16),o.line([0,.314,.102],[0,.827,-.445],.038,.046,t,14),o.line([0,.704,.146],[0,.766,-.11],.029,.026,t,12),o.line([0,.766,-.11],[0,.899,-.451],.026,.034,t,12),o.line([0,.312,.107],[0,.75,.167],.032,.024,Ne,12),o.line([0,.359,.101],[0,.46,.124],.036,.029,t,12),o.line([0,.704,.157],[0,.934,.223],.019,.016,ye,12),o.line([0,.758,.173],[0,.777,.179],.027,.026,zt,12),o.line([0,.782,-.472],[0,.977,-.406],.041,.028,t,14),o.line([0,.925,-.423],[0,.95,-.415],.034,.033,ye,12),a.line([0,.975,-.41],[0,1.002,-.512],.023,.021,ye,12),o.ball([0,.936,.237],[.086,.022,.111],ye,[-.054,0,0]),o.ball([0,.942,.155],[.047,.017,.093],Ne),o.box([0,.902,.267],[.046,.024,.019],ye),o.box([0,.903,.279],[.039,.011,.008],15222051),o.line([0,.493,-.07],[0,.668,.125],.022,.019,ye);const f=[];for(let l=0;l<=82;l++){const i=l/82,h=i*7*K;f.push([.032*P(h),.513+.124*i+.023*S(h),-.049+.139*i-.021*S(h)])}Cr(o,f,.0048,r,97),o.cyl([0,.321,.094],.047,.047,.12,ye,13,n),Pl(o,[.07,.321,.094],.077,.006,7568254,[0,H/2,0]);for(let l=0;l<5;l++){const i=K*l/5;o.line([.07,.321,.094],[.07,.321+.078*S(i),.094+.078*P(i)],.013,.007,Ne)}o.line([.07,.398,.098],[.065,.413,.555],.004,.004,7568254),o.line([.07,.244,.098],[.079,.206,.561],.004,.004,zt),o.line([.082,.359,.555],[.084,.278,.597],.017,.014,Ne),o.line([.084,.278,.597],[.083,.23,.564],.011,.009,zt);for(const[l,i]of[[.23,.564],[.278,.597]])o.cyl([.084,l,i],.024,.024,.011,ye,12,n),o.cyl([.091,l,i],.009,.009,.006,10133150,6,n);Bt(s,o.build(),zr),Bt(e,a.build(),zr)}function m3(s,e,t,o,a,n){if(n)return{foot:Bt(s,l3(e,t,o),us)};if(a)return{foot:Bt(s,Kh(e,o),h3)};const r=new ke,c=t?10399661:o?1296320:Fl;r.ball([0,-.021,-.047],[.057,.047,.142],2501943),r.ball([0,-.05,-.046],[.06,.02,.144],t?5857384:14605519),r.ball([0,.001,.032],[.055,.046,.063],ye),r.box([0,-.076,-.069],[.123,.021,.102],2305074);for(let l=0;l<3;l++)r.box([0,.022-.004*l,-.047-l*.032],[.097,.013,.015],6449520,[.11,0,.045]);if(r.box([0,-.014,.09],[.051,.014,.011],c),t){r.ball([0,.034,.021],[.063,.087,.069],Ne);for(let l=0;l<3;l++)r.box([0,.037+.019*l,-.02],[.107,.011,.037],ye);r.cyl([0,.088,.018],.069,.061,.024,ye)}const f=Bt(s,r.build(),us);return t&&f.scale.setScalar(1.11),{foot:f}}function Ra(s,e,t,o=!1,a=!o){const n=o?e?15921380:2571340:t?e?8952729:5863050:a?e?1479578:13191467:e?897981:16271651,r=o?e?11254207:3230565:t?e?5729136:3361888:a?e?2316901:8991266:e?882052:11806229,c=t?12964563:Hn,f=Hs(s),l=Hs(f),i=Yh(f,t,e,a),h=t?[[-.088,.138,.09,ye],[-.036,.184,.144,Ne],[.026,.187,.15,Ne],[.038,.206,.153,r],[.063,.212,.155,r],[.066,.215,.152,n],[.081,.223,.158,n],[.103,.206,.139,n],[.115,.216,.155,n],[.143,.211,.158,n],[.174,.2,.154,n],[.187,.206,.151,n],[.206,.19,.15,n],[.218,.202,.155,n],[.265,.207,.168,n],[.342,.22,.168,n],[.389,.228,.18,n],[.423,.232,.176,n],[.435,.237,.177,r],[.49,.222,.152,r],[.526,.197,.139,r],[.539,.155,.141,r],[.555,.148,.141,n],[.581,.152,.125,n],[.623,.131,.114,r],[.641,.102,.099,ye]]:[[-.063,.118,.088,ye],[.013,.169,.116,ye],[.092,.164,.122,Ne],[.116,.172,.131,Ne],[.12,.175,.132,r],[.126,.176,.131,n],[.145,.173,.128,n],[.16,.172,.124,n],[.177,.166,.119,n],[.204,.159,.117,n],[.226,.163,.121,n],[.239,.157,.115,n],[.248,.163,.116,n],[.267,.16,.119,n],[.32,.186,.13,n],[.38,.201,.14,n],[.43,.209,.127,n],[.465,.212,.112,r],[.498,.172,.104,r],[.528,.117,.091,n],[.541,.096,.084,ye],[.585,.079,.073,Ne],[.671,.076,.071,Ne]],p=o?h.map(([I,_,$,ee])=>[I,_*.969,$*.955,I>.106&&I<.489?16777215:ee]):h,d=Kt(p,o?52:36,t?.0095:o?.0032:.005,!0);a&&i3(d,t),Bt(l,d,o?_h(e):a?Jn(!1):us);const u=new ke,m=h.filter(I=>I[0]>.117&&I[0]<.549).map(([I,,_])=>[0,I,-_-.003]);if(Cr(u,m,.0062,ye,24),u.box([0,.478,t?-.166:-.114],[.013,.038,.009],Sr,[.394,0,0]),u.box([.051,.416,t?-.171:-.127],[.047,.011,.008],c,[.156,-.23,0]),o&&$h(u,e),t){for(const I of[-1,1]){const _=I*.125;u.box([_,.315,-.139],[.087,.105,.031],r,[.091,-I*.48,0]),u.box([_,.348,-.153],[.083,.016,.024],Ne,[.117,-I*.48,0]),u.line([_,.365,-.167],[_+.014,.317,-.174],.004,.005,Sr),u.line([_,.506,-.116],[_*.81,.432,-.173],.006,.005,ye),u.ball([_*.81,.432,-.173],[.009,.018,.009],Fl)}u.ball([0,.539,.102],[.182,.104,.089],r),u.ball([0,.558,.095],[.174,.102,.099],n)}Bt(l,u.build(),us);const g=a?qh(l,t,e):Hs(l),v=t?1.256:a?.963:1,x=t?.0059:.0036,w=I=>Kt(I.map(([_,$,ee,O])=>[_,$*v,ee*v,O]),24,x),b=13077096,y=9985861,k=o?Kt([[-.154,.019,.021,r],[-.116,.054,.052,r],[.014,.075,.071,r],[.118,.077,.075,n],[.248,.072,.073,n],[.35,.064,.065,n],[.472,.06,.06,n],[.591,.059,.058,r],[.603,.06,.058,c],[.619,.059,.058,r],[.65,.055,.055,r],[.655,.055,.056,n],[.662,.053,.051,y],[.695,.054,.052,b],[.728,.053,.052,b],[.85,.045,.046,b],[.949,.042,.046,b],[1.021,.043,.043,b],[1.11,.019,.021,y]],28,.0012):w([[-.099,.024,.022,r],[.016,.073,.072,r],[.121,.084,.086,r],[.186,.083,.079,n],[.261,.081,.081,n],[.314,.077,.074,n],[.357,.074,.074,n],[.389,.074,.072,r],[.397,.075,.071,c],[.417,.075,.07,c],[.427,.073,.069,n],[.504,.063,.064,n],[.541,.064,.067,n],[.574,.067,.066,n],[.676,.062,.063,n],[.721,.062,.059,n],[.761,.056,.059,n],[.799,.065,.064,n],[.842,.057,.057,r],[.88,.061,.062,r],[1,.056,.056,r],[1.08,.037,.037,r]]),z=o?Kt([[-.103,.025,.028,y],[-.052,.037,.038,b],[0,.042,.044,b],[.062,.044,.045,b,.002],[.169,.047,.051,b,.003],[.209,.048,.052,b,.003],[.291,.048,.05,b,.004],[.344,.045,.047,b,.003],[.406,.042,.044,b,.002],[.478,.039,.04,b,.001],[.538,.037,.038,b],[.61,.034,.035,b],[.678,.031,.034,b],[.737,.029,.033,b],[.787,.029,.032,b],[.834,.03,.034,b],[.872,.029,.033,b],[.883,.029,.032,y],[.893,.031,.035,ye],[.916,.032,.036,Ne],[.949,.033,.035,Rl],[1.032,.033,.032,ye]],48,247e-6):w([[-.092,.028,.03,r],[0,.061,.064,r],[.073,.061,.064,n],[.11,.064,.062,n],[.174,.067,.067,n],[.221,.062,.062,n],[.249,.064,.061,n],[.33,.058,.058,n],[.381,.055,.056,n],[.428,.056,.055,r],[.443,.056,.054,c],[.47,.056,.054,c],[.482,.054,.053,Ne],[.537,.052,.052,Ne],[.548,.053,.051,n],[.62,.05,.05,n],[.669,.051,.051,n],[.698,.048,.046,n],[.722,.052,.05,n],[.76,.046,.045,n],[.789,.05,.047,n],[.822,.047,.047,n],[.855,.043,.043,r],[.864,.046,.046,Ne],[.942,.044,.045,ye],[.957,.044,.043,zt],[1,.037,.037,ye],[1.054,.02,.024,ye]]),M=t?3753296:ye,C=2369845,R=a?c3(Kt,t):null,A=R?.[0]??(o?Kt([[-.145,.036,.067,M,.003],[-.089,.079,.094,C,.009],[.004,.094,.101,C,.011],[.136,.098,.107,C,.013],[.284,.095,.096,C,.006],[.37,.086,.091,C],[.465,.083,.088,C,-.002],[.523,.079,.083,C,-.003],[.671,.073,.078,2961979,-.003],[.689,.074,.079,C,-.002],[.695,.074,.078,zt],[.707,.073,.078,C],[.749,.071,.076,1909803],[.75,.069,.074,y],[.782,.069,.074,b],[.833,.063,.068,b],[.891,.054,.063,b],[.96,.049,.058,b],[1.025,.046,.058,b],[1.07,.036,.041,y]],28,.0016):Kt([[-.08,.055,.062,ye],[0,.096,.099,Ne],[.23,.097,.1,Ne],[.53,.085,.084,M],[.71,.072,.076,M],[.76,.074,.076,zt],[.78,.073,.074,ye],[.86,.064,.069,o?b:ye],[.96,.058,.064,o?b:Ne],[1.07,.042,.048,o?y:Ne]],22,.003)),F=Hn,T=R?.[1]??(o?Kt([[-.077,.035,.037,y],[.012,.047,.055,b],[.093,.046,.054,b,.003],[.17,.051,.062,b,.006],[.265,.058,.063,b,.009],[.321,.057,.061,b,.009],[.39,.053,.057,b,.007],[.475,.047,.049,b,.005],[.549,.042,.045,b,.003],[.582,.039,.041,y],[.585,.043,.044,F],[.599,.043,.045,F],[.661,.039,.042,15462121],[.686,.037,.041,zt],[.7,.037,.04,F],[.734,.036,.04,F],[.834,.033,.037,F],[.927,.033,.036,F],[1,.037,.037,F],[1.06,.029,.031,Hn]],26,85e-5):Kt([[-.079,.045,.048,o?y:Ne],[.03,.062,.062,o?b:Ne],[.19,.066,.071,o?b:M],[.39,.06,.065,o?b:M],[.55,.046,.052,o?y:M],[.57,.044,.048,F],[.68,.041,.046,F],[.71,.041,.045,ye],[.76,.038,.041,F],[.99,.033,.033,F],[1.08,.022,.025,ye]],22,.0016)),V=[-1,1].map(I=>{const _=new ke;_.line([I*.091,0,0],[I*.11,0,.17],.014,.016,ye);const $=Bt(f,_.build());$.position.set(0,.321,.094);const[ee,O,X,se]=[A,T,k,z].map(me=>Bt(f,me,us));a&&(ee.material=O.material=Jn(!0),X.material=Jn(!1));const{foot:ie}=m3(f,I,t,e,o,a);o&&(se.material=Zh());const ue=a?Bt(se,z,Mr):null;return{side:I,thigh:ee,calf:O,upper:X,forearm:se,link:$,foot:ie,lining:ue}}),L=[l,i,...V.flatMap(I=>[I.upper,I.thigh,I.calf,I.foot])],N=[];for(const I of L)I.traverse(_=>{_.isMesh&&N.push([_,_.material])});let Q=!1;function Y(I){if(I!==Q){Q=I;for(const[_,$]of N)_.material=I?Mr:$}}return{kit:f,torso:l,head:i,pack:g,limbs:V,powder:t,racing:o,expedition:a,eyes:Y}}const g3=q(0,1,0);function Fa(s,e,t){const o=t.clone().sub(e);s.position.copy(e),s.scale.y=o.length(),s.quaternion.setFromUnitVectors(g3,o.normalize())}function pc(s,e,t,o,a){const n=e.clone().sub(s),r=n.length();n.normalize();const c=(r*r+t*t-o*o)/(2*r),f=Math.sqrt(Math.max(0,t*t-c*c));return a.addScaledVector(n,-n.dot(a)).normalize(),s.clone().addScaledVector(n,c).addScaledVector(a,f)}class uc{constructor(e,t=!1,o){const a=this.root=Hs(e);this.guide=t,this.mtb=Hs(a),this.road=new Md(a,t,o),this.bars=new $d(this.mtb,t,o,Mr);const n=this.bars.front;u3(this.mtb,n,t?1515565:1390408),t||(this.display=Oh(n,o)),this.wheels=[dc(this.mtb,!1),dc(n,!0)],this.board=Qh(a,t),this.sails=[Xi(a,-1,t),Xi(a,1,t)],this.summer=Ra(a,t,!1),Object.assign(this,this.summer)}dress(e,t,o){this.powder===e&&this.racing===t&&this.expedition===(!t&&!o)||(o&&!this.passKit&&(this.passKit=Ra(this.root,this.guide,!1,!1,!1)),t&&!this.roadKit&&(this.roadKit=Ra(this.root,this.guide,!1,!0)),e&&!this.winter&&(this.winter=Ra(this.root,this.guide,!0),this.snow=Gh(this.bars.front,this.wheels[0])),this.kit.visible=!1,Object.assign(this,t?this.roadKit:o?this.passKit:e?this.winter:this.summer),this.kit.visible=!0,this.snow&&(this.snow.body.visible=this.snow.tyre.visible=e),this.wheels[1].visible=!e)}pose(e,t,o,a,n=!1){const{lane:r,crank:c,wheel:f,lean:l=0,flying:i=0,flyV:h=0,boost:p=0}=t;e=Uo(e,o,r,t);const d=!!e.powder;this.dress(d,!!e.alpine&&!e.snow,!!e.alpine&&!!e.snow);const u=e.surf||0,m=e.air||0,g=this.root,v=.004*u*S(o*3.7)+.13*m*S(o*1.8);this.height=e.y+e.bank*r+i+v+.26*m,g.position.set(e.x+r*(e.dn??1),this.height,e.alpine?e.z+r*e.dx:a-e.s);const x=e.alpine?U(Math.atan2(t.steer||0,Math.max(3,t.speed)),-.155,.155):0;g.rotation.set(e.pitch+h*.022+(.017*u+.033*m)*S(o*3),e.yaw-x,e.bank+l+.043*u*S(o*2.5),"YXZ"),this.mtb.visible=!e.alpine,this.road.update(t,e,n,o),this.bars.update(t,e,o,n),n&&!e.alpine&&this.display?.(e,t,o),this.pack.visible=!e.alpine;const w=this.board.deploy(m>0?u:D(.325,.836,u));this.wheels.forEach(I=>{I.rotation.x=-f,I.scale.set(1-.16*w,1-.51*w,1-.51*w)}),d&&this.snow.ski.rotation.set(.085*D(.01,.8,i),-.141*l,.28*l),this.sails.forEach((I,_)=>{const $=2*_-1;if(I.visible=m>.001,!I.visible)return;const ee=D(0,.966,m),O=D(0,.634,m),X=.28*S(o*1.61+.11*$)+.131*S(o*3.74+1.37),se=U(.42+X-.21*$*l-.025*h);I.scale.set(m*(.68+.32*O),O*(.58+.42*ee),O*(.54+.46*ee)),I.rotation.set(.019*S(1.81*o)-$*.138*l,$*(ee-1)*.773,$*(.013*X+U(-h,-3,3)*.011)-.19*l,"YXZ");for(const ie of I.children)ie.morphTargetInfluences[0]=se});const b=Math.tanh(l*1.95),y=(t.watts??t.power??0)/Math.max(65,t.reference??165),k=e.alpine?D(.1,1.98,y)*(1-.77*Math.abs(b))*(1-this.road.pressure):0,z=e.alpine?.0057*S(o*2.6+.21*S(o*1.22)):0,M=D(0,3,p)+.28*m+(e.alpine?.31+.62*D(6,19,t.speed):0),C=d?U(1.92*l+1.27*e.bank-.26*S((e.s??t.s??0)*.084),-.89,.89)*D(1,9,t.speed):0,R=e.alpine?-Math.tanh(l*2.6):0,A=t.splash?t.time-t.splash.time:1.5,F=u*D(0,.067,A)*(1-D(.076,.418,A)),T=u*U((e.bank+.15)*.8+.17*(t.steer||0),0,1),V=e.alpine||d?0:D(4,19,t.speed)*(1-.74*m),L=e.alpine?0:this.bars.pressure,N=d?.061-.058*J(C)-.081*(t.landing||0)+.043*D(0,.48,i):-.125*F-.065*T+.058*u*D(0,.67,i)+.026*V-.037*L,Q=q((.016+.021*k)*S(c)+.081*C+.048*R,1.024+(.009+.011*k)*P(2*c)+.039*M+N-.032*J(R)+.035*k+z,.205-.05*M+.051*J(C)+.064*V+.036*L);this.torso.position.copy(Q);const Y=-.86-.163*M-.074*T+.121*F-(e.alpine?.187*D(4,14,t.speed):0)+(.018+.017*k)*P(c*2)+.071*k+z*2.5+(d?.168-.096*J(C):0);this.torso.rotation.set(Y,(.038+.051*k)*S(c)+.214*C-.071*R,(.032+.071*k)*S(c)-l*.126-.21*C+.09*R,"XZY"),this.head.position.copy(Q).add(q(0,d?.692:.675,-.085).applyQuaternion(this.torso.quaternion)),this.head.rotation.set(-.125-.083*M+.092*T,l*.43-.166*T+.22*C-.11*R+.032*k*S(o*2.4),.064*S(c)-l*.22-.235*C),this.eyes(n),this.grounded=!d&&u<.028&&m<.024&&i<.038;for(const{side:I,thigh:_,calf:$,upper:ee,forearm:O,link:X,foot:se,lining:ie}of this.limbs){const ue=c+(I>0?H:0);X.rotation.x=-ue;const me=q(I*.116,.397+.17*S(ue),.163+.17*P(ue));se.position.copy(me),se.rotation.x=.11*P(ue)-.063;const Ee=Q.clone().add(q(.088*I,0,0)),Je=pc(Ee,me,.436,.443,q(I*.12+C*.172+.099*R+.152*Math.max(0,I*R)*R,0,-1));Fa(_,Ee,Je),Fa($,Je,me);const He=Q.clone().add(q((d?.201:.18)*I,.442,0).applyQuaternion(this.torso.quaternion)),tt=this.guide&&d?D(.21,.71,I*C):0,Ge=tt?He.clone().add(q(I*.543,-.157+.123*J(C),-.149)):null,rt=e.alpine?k1(e.snow,I):this.bars.wrist(I,tt,Ge),ht=pc(He,rt,.323,.293,d?q(I*1.32,-.37,.84):e.alpine?q(I*.106,-.83,.733):q(I*(.654+.291*V),-.546+.184*V,.677));Fa(ee,He,ht);const Ft=n?e.alpine?q(I*(e.snow?.491:.509)-.044*l,(e.snow?1.013:1.156)+.026*S(c+I)+I*.118*l,e.snow?-.137:-.322):q(I*((d?.643:.571)+.038*L+.026*(t.landing||0))+.031*l,1.064+.014*S(c+I)+I*.056*l-.029*L,.029):ht;e.alpine?Fa(O,Ft,rt):(ie.visible=n,O.castShadow=!n,r3(O,Ft,rt,I,this.guide,d,n,n?this.bars.fabric:us))}return g}}const Zn=(...s)=>new Ce(...s);class v3{async load(e){this.canvas=e,this.scene=new Pc,this.scene.fog=new v1(10209005,.0023),this.cam=new x1(66,1,.085,16500),this.sun=new w1(16774613,3.1),this.sky=new b1(14808319,16768956,1.7),this.light=f0(),this.scene.add(this.sun,this.sun.target,this.sky),this.ren=new n1({canvas:e,antialias:!1,alpha:!1,powerPreference:"high-performance"}),this.ren.shadowMap.enabled=!0,this.ren.shadowMap.type=y1,this.ren.info.autoReset=!1,this.sun.castShadow=!0,Object.assign(this.sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:2,far:290}),this.sun.shadow.camera.updateProjectionMatrix(),this.sun.shadow.mapSize.set(2048,2048),this.sun.shadow.bias=-44e-6,this.sun.shadow.normalBias=.019,this.sun.shadow.radius=.926;const[t]=await Promise.all([Nh(),x0()]);Object.assign(this.light,t.sky),this.chest=new S1,this.optics=new h0(this.ren,this.cam,this.scene,this.light,t.air),this.art=t,this.fantasy=new ot,this.fantasy.fog=this.scene.fog,this.peak=new ot,this.ridge=new ot,this.powderGroup=new ot,this.scene.add(this.fantasy,this.peak,this.ridge,this.powderGroup),this.world=new Bh(this.fantasy,this.light,t),this.staging=this.world.queue=new z1,this.hero=new uc(this.scene,!1,this.light),this.friend=new uc(this.scene,!0,this.light),this.optics.hero=this.hero,this.optics.friend=this.friend,this.effects=new Of(this.fantasy),this.level=2,this.pov=0,this.reduced=!1,this.resize(),this.clock=0}preload(e,t){this.staging.clear(),!(!e||e.powder||e.alpine)&&(e.extreme?this.freeride?.stage(e,t):this.world.stage(e,t))}prepareLeg(e,t){if(e.tour){const o=e.current;if(e.inbound!==o&&(e.inbound=o,this.staging.clear()),o.end-e.s<160&&e.staged!==o){e.staged=o;const a=e.legs[e.leg+1];a&&this.preload(a.route,a.start)}this.staging.step(t)}}async snowField(){this.snowReady||(this.snowReady=Nf(this.powderGroup,this.art,this.light));try{return this.powder=await this.snowReady,this.powder.route}catch(e){throw this.snowReady=null,e}}async mountains(){this.loading||(this.loading=$2(this.peak,this.art));try{return this.alps=await this.loading,this.alps.route}catch(e){throw this.loading=null,e}}resize(){const e=this.canvas.clientWidth,t=this.canvas.clientHeight;this.cam.aspect=e/t,this.cam.updateProjectionMatrix(),this.optics.resize(e,t,this.level)}compose(e){const{cam:t}=this;if(e&&t.aspect<.98){const o=this.hero.root.position;t.lookAt(o.x,o.y+1.02,o.z),t.fov=61,t.rotateX(.192)}t.updateProjectionMatrix()}render(e,t,o=!1){this.ren.info.reset(),this.clock+=t;const{cam:a,world:n}=this,{s:r,route:c,lane:f,r:l}=e,i=W(r/72)*72;if(k0(this.light,e.skyMode,l,t),this.optics.transition=o?0:e.fade||0,this.optics.view=o?-1:this.pov,this.optics.motion=this.pov===2&&!o?.51:1,this.fantasy.visible=!e.mountain,this.peak.visible=e.alpine,this.ridge.visible=e.extreme&&!e.powder,this.powderGroup.visible=e.powder,e.powder){this.powder.render(this,e,t,o);return}if(e.extreme){this.freeride??=new x2(this.ridge,this.light,this.art,e.route),this.freeride.queue=this.staging,this.freeride.render(this,e,t,o);return}if(e.alpine){this.downhill(e,t,o);return}const h=D(0,1,e.boost),p=this.pov===1&&!o,d=o||this.pov===2,u=this.hero.pose(l,e,this.clock,i,p);this.friend.root.visible=this.companion!==!1&&Math.abs(e.guide.s-r)<90,this.friend.pose(c.sample(e.guide.s),e.guide,this.clock,i);const m=Uo(l,this.clock,f,e),g=D(1,22,e.speed),v=this.reduced?.15:1,x=m.surf,w=l.air,b=this.hero.height,y=c.sample(r+B(10,21,g),!1),k=Math.atan2(y.x-l.x,y.s-r),z=U(k+l.yaw,-.73,.73),M=b0(this.clock,a.aspect,x,w,d&&!o&&!this.reduced),C=a.userData.surfDolly=M?.strength??0,R=x*(.76+.26*S(this.clock*.74)),A=u.position.x,F=i-r;if(p){a.position.set(0,1.432+.007*S(e.crank*2)*v,.021).applyQuaternion(u.quaternion).add(u.position);const T=(m.bank+e.lean)*v;a.rotation.set(m.pitch*(1-w*.53-x*.42)-.141+e.flyV*.008,m.yaw-z*.258-e.steer*.022,T*(.39-.26*w),"YXZ"),a.fov=75+v*(h*7+g*10)}else{const T=o?a.aspect<.85?-.76:-1.42:d?1.64*P(this.clock*.429):-.19+z*.84-.538*R,V=d?x*(o?4.93:4.06+1.53*S(this.clock*.56)):0,L=o?0:D(.11,.994,w)*(1-C),N=this.clock*.217*v,Q=d?L*(4.55*S(N+.81)+1.41*S(N*1.648)):0,Y=U((1.49-a.aspect)*.96,0,1.12),I=T-V+Q,_=d?B(o?3.92:4.28,o?2.35:3.14,x)+L*(5.01+1.46*S(N*.816-.48)+7.98*Y):4.46+1.29*w+g*v*.38+L*(.49+6.48*Y),$=m.pitch*(.895-.47*w-.52*x),ee=U($,-.66,.52),O=-l.yaw+z*(d?.134:.29),X=_*P(ee);let se=X*P(O)+I*S(O),ie=-X*S(O)+I*P(O);if(M){const Ft=O+M.arc;se=B(se,M.distance*P(Ft),C),ie=B(ie,-M.distance*S(Ft),C)}const ue=d?1.32+.059*S(this.clock*.42)+.19*x+L*(1.44+1.42*S(N*.78-.65)):2.01+g*.43-.68*x+.14*w,me=b+B(ue-_*S(ee),M?.height??0,C)-.17*e.flying,Ee=c.sample(r-se,!1);let Je=Ee.y+.83;if(x>.33){const Ft=Uo(Ee,this.clock,A+ie-Ee.x);Je=Ft.y+(A+ie-Ee.x)*Ft.bank+.45}a.position.set(A+ie,G(me,Je),F+se);const He=o?-.99:d?.28*S(.3*this.clock):.28*z,tt=o?1.096:d?1.056-.128*C+L*(1.32+.85*S(N*.68+1.1)):1.08+.46*w+.17*g,Ge=d?.237*C+1.88*L:1.4+w*.52,rt=-l.yaw+z*.64;a.lookAt(A+He*P(O)+Ge*S(rt),b+tt+Ge*S(ee),F+He*S(O)-Ge*P(rt));const ht=(e.lean*.368+m.bank*.336-.105*R-.174*z)*v;a.rotateZ(o?0:U(ht,-.386,.386)*(1-.31*C)),a.fov=d?o?a.aspect<1?56:42:54+x*4+w*4:58.5+x*3.6+v*(h*6.3+g*12.5),M&&(a.fov=B(a.fov,M.fov,C))}this.compose(o),a.userData.pixels=this.canvas.height,a.userData.low=this.level<2,n.ocean.prepare(a,r,c,i,this.clock,e),this.effects.update(e,i,this.clock,o,this.ren.domElement.height,this.hero),n.update(r,c,a,this.clock,e),en(this.light,this.sun,this.sky,this.scene,a,l,this.clock,i),this.optics.render(e.speed,h,!this.reduced,-i)}downhill(e,t,o){const{r:a,lane:n,route:r,s:c,guide:f,speed:l}=e,{cam:i}=this,h=this.pov===1&&!o,p=this.pov===2||o,d=this.hero.pose(a,e,this.clock,0,h);if(this.friend.root.visible=this.companion!==!1&&Math.abs(f.s-c)<95&&f.s-c>1.65&&a.p+f.s-c<r.length,this.friend.pose(r.sample(f.s),f,this.clock,0),h)this.chest.position(i,d,e,this.clock,this.reduced);else{const m=p?3.44:4.2,g=r.sample(a.p-m,!0,!0),v=r.sample(a.p+(p?4.2:6),!0,!0),x=n+(p?o?-1.52:-1.27*P(this.clock*.25):0),w=p?1.21+.073*S(this.clock*.53):2.07;i.position.fromArray(mo(g,x,w)),a.p<m&&i.position.addScaledVector(Zn(g.dx,g.dy,-g.dn),a.p-m);const b=Zn().fromArray(mo(v,n*.68+(o?-.96:0),p?1.03:.45));o&&b.lerp(Zn().fromArray(mo(a,n-.99,1.045)),.61),i.lookAt(b),i.rotateZ(e.lean*(this.reduced?.02:.135)),i.fov=p?i.aspect<1?57:43:62+l*(this.reduced?.04:.42)}this.compose(o),this.alps.update(e,i,this.clock,t,o);const u=h?a:r.sample(a.p-(p?3.44:4.2),!0,!0);en(this.light,this.sun,this.sky,this.scene,i,{...a,cover:u.cover,bore:u.bore,opening:u.opening,liftFade:o?0:e.lift},this.clock,0,this.alps.season.value),this.optics.render(l,0,!this.reduced)}}class x3{constructor(){this.level=2,this.reset()}reset(){this.cooldown=0,this.backoff=16,this.trial=!1,this.clean=0,this.restart()}restart(){this.warmup=.84,this.time=0,this.frames=0,this.late=0,this.clean=0}sample(e){if(!(e>0&&e<=1))return!1;if(this.cooldown=Math.max(0,this.cooldown-e),this.warmup>0)return this.warmup-=e,!1;if(this.frames++,this.time+=Math.min(.086,e),e>.025&&this.late++,this.time<2-1e-8)return!1;const t=this.frames/this.time,o=this.late/this.frames;return this.time=this.frames=this.late=0,t<43||o>.3?this.level?(this.level--,this.cooldown=this.trial?this.backoff:8,this.trial&&(this.backoff=Math.min(this.backoff*2,112)),this.trial=!1,this.restart(),!0):(this.clean=0,!1):(this.clean=t>=55&&o<.066?this.clean+1:0,this.clean>=3&&(this.trial=!1),this.level<2&&this.clean>=5&&this.cooldown<=0?(this.level++,this.restart(),this.trial=!0,!0):!1)}}const mc=[0,.59,.06,.06,.03,-.095,.04],gc=(s,e)=>{let t=0;for(let o=0;o<s.length;o++)t+=s[o]*e[o];return t};class w3{constructor(){this.weights=Float64Array.from(mc),this.breakSequence()}breakSequence(){this.context=null,this.forecast=1,this.effort=1,this.trend=1}observe(e,t,o,a,n){const r=U(e/t,0,2.55),c=this.context;if(c){const p=.241*U(r-this.forecast,-.91,.91)/(.26+gc(c,c));for(let d=0;d<this.weights.length;d++){const u=this.weights[d];this.weights[d]=U(u+p*c[d]+.002*(mc[d]-u),-1.3,1.3)}}this.trend=B(this.trend,r,.188);const f=U(Math.tan(a.pitch)*6,-1,1),l=D(.009,.069,Math.abs(a.curvature)),i=o===""?0:U((o-81)/46,-1,1);return this.context=[1,r-1,r-this.effort,this.trend-1,f,Math.max(l,+!!n),i],this.effort=r,this.forecast=U(1+gc(this.context,this.weights),0,2.2),this.forecast}}function Ul(s,e,t,o=!1){const n=U(t*(o?.247:.164),1.6,4),r=s.bends,c=r.length-1,f=v=>{const x=U(e+n+v,0,c-.001),w=Math.floor(x);return B(r[w],r[w+1],x-w)},l=U(11+t*.62,13,26),i=Math.tanh((f(-3)+f(3)+f(0))*7.34),h=Math.tanh(21*f(l)),p=Math.tanh(14*f(-l)),d=o?.242*S(e*.041+.79)+.128*S(e*.093):.158*S(e*.041+.22),u=(o?.87:.71)*i,m=(.568*h+.275*p)*(1-.89*Math.abs(i)),g=.525*D(.094,.18,f(0));return U(1.204+u-m+d*(1-Math.abs(i)*.74)-g,.36,2.27)}function b3(s,e,t,o){const{route:a,r:n,s:r,speed:c,pace:f}=s,l=U(o,2.96,10.2),i=a.sample(n.p+l,!0,!0),h=D(.008,.075,Math.abs(i.curvature)),p=D(3,19,c),d=D(.18,1.36,f.forecast),u=U(s.watts/s.reference,0,1.92),m=S(r*.0217+.34)+.55*P(r*.042-.46),g=U(4.13+p*(1.21+1.08*m+1.47*(d-.51))-h*1.19-1.13*(u-1),n.spacing+.15,8.51),v=Math.max(n.spacing+.07,3.28+.154*m+.19*(1-d)),x=B(g,v,n.cover||0),w=U((x-l)*1.32+.49*U(i.limit-n.limit,-3.7,1.55),-2.57,2.6),b=Be(e.relativeSpeed||0,w,3.37,t)*D(.12,1.6,c);e.relativeSpeed=b;const y=U(l+Math.max(-c,b)*t,n.spacing,9.5);e.s=r+y,e.speed=Math.max(0,c+(y-l)/t);const k=Ul(a,i.p,e.speed,!0),z=e.lane,M=t*Math.min(c*.22,2.08);e.lane=U(Be(z,k,3.9,t),z-M,z+M),e.steer=(e.lane-z)/t,e.braking=i.limit<e.speed+.16||s.braking&&l<3.5;const C=-Math.atan(i.curvature*e.speed*e.speed/9.80665);e.lean=Be(e.lean,U(C-.069*e.steer,-.692,.692),7.4,t);const R=D(0,4,c)*(1-D(10.8+2.6*d,14.4+2.74*d,c))*(1-D(.016,.038,Math.abs(i.curvature)));if(e.power=s.reference*f.forecast*R,e.spin=Be(e.spin||0,e.braking?0:R*(5.92+3.59*d),4,t),e.crank+=t*e.spin,Math.abs(e.lean)>.15&&e.spin<1.8&&c>2){const A=Math.sign(e.lean)*Math.PI*.5-e.crank,F=Math.atan2(S(A),P(A));e.crank+=t*U(F*5.8,-3.9,5.2)}e.wheel+=t*e.speed/.343}function Pa(s,e=!1){const t=(1-D(.002,.325,s.water))*(1-s.trail),o=U(s.curvature*8,-.266,.266),a=s.width*(e?.426:.49)+o+(e?.26:.12)*S(s.s*(e?.043:.025));return B(e?.72*S(s.s*.043)+.87*(1-.47*s.trail):.22*S(.025*s.s),a,t)}class ca{constructor({mode:e="voyage",seed:t=0,reference:o=165,start:a=0,assist:n=!0,route:r=null}={}){this.route=r||new Ms(e,t),this.alpine=!!this.route.alpine,this.extreme=!!this.route.extreme,this.powder=!!this.route.powder,this.mountain=this.alpine||this.extreme,this.launched=!1,this.braking=!1,this.reference=o,this.assist=n,this.mode=e,this.skyMode=0,this.time=0,this.distance=0,this.joules=0,this.maxPower=0,this.topSpeed=0,this.drop=0,this.turns=0,this.samples=[],this.ticks=0,this.wattSum=0,this.rpmSum=0,this.rpmCount=0,this.acc=0,this.watts=0,this.rpm=0,this.speed=0,this.gates=0,this.combo=0,this.best=0,this.energy=0,this.bursts=0,this.points=0,this.crank=0,this.wheel=0,this.spent=0,this.startedAt=Date.now(),this.events=[],this.pace=new w3,this.seek(a)}continueFrom(e){for(const t of["time","ticks","distance","spent","joules","maxPower","topSpeed","drop","turns","samples","wattSum","rpmSum","rpmCount","acc","gates","best","points","bursts","startedAt","skyMode"])this[t]=e[t];return this.pace=e.pace,this.pace.breakSequence(),this.mixed=!0,this.crank=e.crank,this.wheel=e.wheel,this.watts=e.watts,this.rpm=e.rpm,this.speed=this.guide.speed=Math.min(e.speed,this.r.limit??30),this.launched=e.launched,this}seek(e){this.s=e,this.r=this.route.sample(e),this.pace.breakSequence(),this.lift=0,this.lifting=!1,this.fromHere=0,this.nextGate=Math.floor((e-52)/66)+1,this.gate=this.route.gate(this.nextGate),this.lane=this.alpine?.85:this.extreme?0:Pa(this.r)*(1-this.r.water)*(1-this.r.trail),this.lean=0,this.steer=0,this.flying=0,this.flyV=0,this.splash=null,this.landing=0,this.airTime=0,this.jumpTimer=0,this.manual=0,this.boost=0,this.pulse=0,this.guide={s:e+(this.powder?7.8:this.alpine?Math.max(this.r.spacing,4.69):10),lane:.85,speed:this.speed,crank:0,wheel:0,power:0,lean:0},!this.mountain&&this.r.water<.001&&this.r.trail<.001&&(this.guide.lane=Pa(this.route.sample(this.guide.s),!0))}skip(e=(this.r.ch+1)%(this.route.starts?.length??Va.length)){if(this.mountain){const o=this.route.starts[e];this.seek(this.s-this.r.p+o+(o<=this.r.p?this.route.length:0)),this.events.push(["chapter",e]);return}const t=Va[e].view;this.seek(this.s-re(this.s,uo)+t+(t<=re(this.s,uo)?uo:0)),this.combo=0,this.events.push(["chapter",e])}jump(){!this.mountain&&this.jumpTimer<=0&&this.flying<=0&&this.speed>3&&(this.flyV=B(5+this.speed*.17,4.33+Z(this.speed,27)*.045,D(.21,.69,this.r.surf)),this.jumpTimer=2.45,this.events.push(["jump"]))}step(e,t){for(this.acc+=Number.isFinite(e)?U(e,0,1):0;this.acc>=1/120-1e-10;)this.tick(t,1/120),this.acc-=1/120}tick(e,t){const o=this.r,a=U(e.watts||0,0,4e3),n=e.cadence===null||e.cadence===void 0?a?U(42+Math.sqrt(a)*3.05,25,144):0:U(e.cadence,0,250),r=a/this.reference,c=this.s;this.watts=Be(this.watts,a,3.4,t),this.rpm=Be(this.rpm,n,5,t),this.crank+=K*this.rpm/60*t,this.wheel+=this.speed/.356*t,this.time=++this.ticks/120,this.wattSum+=a,(!e.source||e.cadence!=null)&&(this.rpmSum+=n,this.rpmCount++),this.maxPower=G(this.maxPower,a),this.joules+=a*t,this.pulse=G(0,this.pulse-t*1.8),this.boost=G(0,this.boost-t),!this.boost&&!this.mountain&&(this.energy=U(this.energy+t*(r===0?-.16:r<.42?r*.018:.032+G(0,r-.73)*.29)),this.energy>=1&&(this.energy=0,this.boost=3.25,this.bursts++,this.pulse=1,(o.surf>.5||o.trail>.5)&&this.jump(),this.events.push(["surge"])));const f=this.guide,l=f.s-c;this.draft=this.companion!==!1&&l>0&&l<9&&Math.abs(f.lane-this.lane)<1.1,a>0&&(this.launched=!0);const i=S(o.pitch),h=o.surf,p=o.air,d=1-o.water,u=10.94*Math.cbrt(r)*(1+.44*h+.78*p+.186*o.trail),m=G(0,-i)*d,g=d*.26*D(.017,.372,i),v=u*(1-g)+D(0,.55,this.boost)*7.25+(this.draft&&a?.8:0),x=Math.min(31,v+m*31.7),w=a?1:this.launched?D(.035,.23,m):0,b=B(30,14,D(.027,.062,Math.abs(o.curvature))),y=w*Math.min(x,b+4*o.water),k=U((y-this.speed)*(a?.61:.237),-5.45,4.89+m*4.6),z=this.powder?mf(this,a,e):this.extreme?C0(this,a,e):this.alpine?D2(this,a,e):e.brake?-6.2:k;this.speed=G(0,this.speed+z*t),this.speed<.06&&!a&&(this.speed=0);const M=t*this.speed;if(this.s+=M/o.metric,this.distance+=M,this.fromHere+=M,this.r=this.route.sample(this.s),this.topSpeed=G(this.topSpeed,this.speed*3.6),this.mountain&&(this.drop+=G(0,o.y-this.r.y)),this.powder||this.alpine){const L=this.r.remaining??this.route.length-this.r.p;(this.r.p<o.p||this.r.line!==o.line)&&(this.lifting=!0,this.lift=1,this.guide.s=this.s+(this.powder?7.4:9.5)),this.lifting?(this.lift=G(0,this.lift-t*1.39),this.lift||(this.lifting=!1)):this.lift=(1-D(.25,1,L/G(this.speed,1.36)))*D(.06,2.54,this.speed)}if(this.r.ch!==o.ch&&this.events.push(["chapter",this.r.ch,+(this.r.grade??100*Math.tan(this.r.pitch)).toFixed(2)]),this.jumpTimer-=t,this.splash&&this.time-this.splash.time>1.22&&(this.splash=null),!this.extreme){const L=this.flying>0;this.flyV-=t*11,this.flying=G(0,this.flying+this.flyV*t),this.flying||(L&&this.r.surf>.64&&(this.splash={s:this.s,time:this.time,speed:this.speed,lane:this.lane,load:U(-this.flyV/5.35)},this.events.push(["land"])),this.flyV=0)}const C=e.steer||0;this.manual=C?2:G(0,this.manual-t);const R=o.width*.81;let A=this.gate.lane;this.powder?A=-.55*S(c*.064)-.46*P(c*.03):this.extreme?A=U(this.route.sample(this.s+6).curvature*5,-.56,.56):this.alpine?A=Ul(this.route,this.r.p,this.speed):this.collect===!1&&(A=Pa(o),o.surf&&(A+=o.surf*I1(c,this.time,this.watts/this.reference)));const F=this.manual||!this.assist?C*4.35:U((A-this.lane)*(this.alpine?3.76:1.45),-2.4,2.4);this.steer=Be(this.steer,F*Z(1,this.speed*.2),7,t),this.lane=U(this.lane+t*this.steer,-R,R);const T=o.curvature*this.speed*this.speed,V=this.alpine?U(-Math.atan(T/9.80665)-this.steer*.074,-.673,.673):U(-this.steer*.086-T*.076,-.53,.53);this.lean=Be(this.lean,V,this.alpine?6.92:5,t),this.s>=this.gate.s&&(Math.abs(this.lane-this.gate.lane)<1.12&&this.collect!==!1&&!this.mountain?(this.combo++,this.gates++,this.points+=100*Z(5,this.combo),this.best=G(this.combo,this.best),this.energy=Z(1,this.energy+.081),this.pulse=1,this.events.push(["gate",this.combo])):this.collect!==!1&&!this.mountain&&(this.combo=0,this.events.push(["miss"])),this.gate=this.route.gate(++this.nextGate)),this.alpine?b3(this,f,t,this.r.p<o.p?6.25:l):this.paceTogether(f,o,l,t),this.powder?gf(this,t):this.extreme&&D0(this,o,t),this.ticks%120===0&&this.record()}paceTogether(e,t,o,a){const n=1+.11*S(.18*this.time)+.09*P(this.time*.43),r=he(Math.floor(this.time/7)+888)>.74||t.pitch>.13;e.power=this.reference*(n+(r?.23:0))*B(.6,1.31,U(this.pace.forecast/1.78))*Z(1,this.speed*.2);const c=U((10+3.27*S(this.time*.22)-o)*.67,-5,10);e.speed=Be(e.speed,U(.74*this.speed+3.19*Math.cbrt(e.power/this.reference)+c+(r?.9:0),0,G(0,this.speed*1.55)),1.25,a);const f=this.route.sample(e.s);this.mountain&&(e.speed=Be(e.speed,U(this.speed+(8-o)*.61,0,f.limit*1.016),4,a),e.lean=Be(e.lean,U(-f.curvature*e.speed*e.speed*.082,-.54,.54),6,a)),e.s+=e.speed*a/f.metric;const l=this.mountain?.72*S(e.s*.043)+.87*(1-.47*t.trail):Pa(f,!0),i=e.lane;if(e.lane=Be(i,l,1.5*Z(1,e.speed*.3),a),!this.mountain){e.steer=(e.lane-i)/a;const h=Math.atan(f.curvature*e.speed*e.speed/9.80665);e.lean=Be(e.lean,U(-h-.074*e.steer,-.56,.56)*(1-.77*f.water),6.2,a)}if(!this.mountain){const h=e.s-this.s,p=5.25+1.16*S(this.time*.263),d=this.speed+Z(2.5,1.8*(p-h));e.speed<d&&(e.s+=a*(d-e.speed)/G(1,t.metric),e.speed=d),e.s=G(e.s,this.s+3.53)}e.crank+=a*(e.speed&&(!this.mountain||e.speed<14)?8.1+(r?1.7:0):0),e.wheel+=a*e.speed/.356}sampleRow(e){const t=this.rpmCount?+(this.rpmSum/this.rpmCount).toFixed(1):"",o=this.powder?"POWDER":this.extreme?this.route.snow?"SNOWPARK":"FREERIDE":this.alpine?this.route.snow?"WINTER":"ALPINE":Va[this.r.ch].kind;return[+this.time.toFixed(6),Math.round(this.distance*10)/10,+(this.wattSum/e).toFixed(2),t,+(this.speed*3.6).toFixed(1),o,+(this.r.grade??100*Math.tan(this.r.pitch)).toFixed(2)]}record(){const e=this.sampleRow(120);this.pace.observe(this.wattSum/120,this.reference,e[3],this.r,this.braking),this.samples.push(e),this.rpmCount=0,this.rpmSum=0,this.wattSum=0}get stats(){return{time:this.time,distance:this.distance,avgPower:this.time?Math.round(this.joules/this.time):0,maxPower:this.maxPower,drop:this.drop,topSpeed:this.topSpeed,kj:this.joules/1e3,points:this.points,gates:this.gates,best:this.best,bursts:this.bursts}}csv(){const e=this.samples.map(o=>o.join(",")),t=this.ticks%120;return t&&e.push(this.sampleRow(t).join(",")),["elapsed_s,distance_m,power_w,cadence_rpm,virtual_speed_kmh,chapter,grade_pct",...e].join(`\r
`)+`\r
`}}const Dr="pelagic.start.v1",At=["voyage","coast","surf","sky","trail","bernard","winter","freeride","snowpark","powder","tour"];function El(s,e,t){return{mode:s.mode,s:s.s,light:s.skyMode,pov:e,clock:t}}function y3(s,e,t,o){const a={v:1,...El(s,t,o),mode:e};return s.tour&&(a.lap=s.lap,a.leg=s.leg),s.powder?a.storm=!!s.route.storm:s.mountain&&(a.snow=!!s.route.snow),a}function Tr(s,e){if(!e||e.mode!==s.mode)return s;if(s.tour){if(!s.locate(e.lap,e.leg,e.s))return s}else s.seek(e.s);return s.powder&&e.storm!==void 0?s.route.storm=e.storm:s.mountain&&e.snow!==void 0&&(s.route.snow=e.snow),s.skyMode=e.light,s.startView=e.pov,s}const Ar=(s,e)=>Number.isFinite(s)&&s>=0&&s<=e,Ua=(s,e)=>Number.isInteger(s)&&Ar(s,e);function Rr(s){try{const e=JSON.parse((s??localStorage).getItem(Dr));if(!e||e.v!==1||!At.includes(e.mode)||!Ar(e.s,1e9)||!Ar(e.clock,1e8)||!Ua(e.light,3)||!Ua(e.pov,2))return null;const t={v:1,mode:e.mode,s:e.s,clock:e.clock,light:e.light,pov:e.pov};if(e.mode==="tour"){if(!Ua(e.leg,6)||!Ua(e.lap,25e3))return null;t.leg=e.leg,t.lap=e.lap}return typeof e.snow=="boolean"&&(t.snow=e.snow),typeof e.storm=="boolean"&&(t.storm=e.storm),t}catch{return null}}function vc(s,e){try{const t=e??localStorage;return s?t.setItem(Dr,JSON.stringify(s)):t.removeItem(Dr),!0}catch{return!1}}const Ye=(s,e,t,o,a=16,n=187,r=1.1,c=!0,f=!1)=>({route:s,s:e,pov:t,seconds:o,speed:a,watts:n,t:r,companion:c,hold:f}),k3=Ye("powder",7178,1,8.5,14),S3=Ye("surf",765,2,32,15,187,.2,!1),z3=Ye("voyage",99,0,5.5,17,186),M3=[Ye("bernard",490,1,5,17,201,2.81),Ye("bernard",673,1,9.5,19,66,1.42),Ye("bernard",3925,1,6,14,0,2.71),Ye("bernard",6528,1,7,20,112,3.1),Ye("bernard",7880,0,3.5,19,0,3.42)],C3=[Ye("voyage",10752,0,6,16,198,2.41,!1),{...Ye("surf",698,0,6,15,178,1.29,!1),light:1},{...Ye("surf",910,2,5.5,16,174,.91,!1),light:2}],D3=[Ye("voyage",16709,0,7,18,234,2,!1),Ye("voyage",17321,0,6,20,167,2.34),{...Ye("voyage",19600,2,4.5,19,167,2,!1),light:3},Ye("voyage",24563,0,6,21,214,2.4)],Wt=[k3,...M3,Ye("winter",4660,0,3,16,129),Ye("freeride",448,0,4.5,17,183),Ye("snowpark",1662,1,5,19,182),z3,{...Ye("voyage",707,1,4.5,14,165),light:1},...C3,{...S3,seconds:17},...D3],Vl=[["베르비에의 가루눈","Powder at Verbier"],["그랑 생베르나르","Grand St Bernard"],["돌기둥 헤어핀","Stone marker hairpin"],["전나무 숲의 급회전","Fir forest switchback"],["산골 마을에서 갤러리로","Village to gallery"],["빛이 드는 회랑","Sunlit gallery"],["한겨울의 알프스","Alpine winter"],["능선 점프","Ridgeline jump"],["글레이셔 파크","Glacier park"],["화산섬 내리막","Volcanic descent"],["노을빛 다리","Sunset bridge"],["해안에서 바다로","Into the ocean"],["노을 속 배럴","Sunset barrel"],["해무 속 파도","Waves in the mist"],["파도의 안쪽","Inside the wave"],["수면 위 이륙","Ocean takeoff"],["구름 사이로","Through the clouds"],["하늘 위의 일몰","Above the clouds"],["하늘 정원에 착륙","Landing on the ridge"]],T3=Wt.reduce((s,e)=>s+e.seconds,0);function A3(s,e){return Wt.slice(0,s).reduce((o,a)=>o+a.seconds,0)+Math.min(Wt[s].seconds,Math.max(0,e))}function R3(s,e,t){e.pov=t.pov,e.clock=t.t,e.companion=s.companion=t.companion,s.collect=e.effects.collect=!1,s.assist=!0,s.reference=165,s.speed=t.speed,s.seek(t.s),s.skyMode=t.light||0,s.watts=t.watts,s.rpm=t.watts?80:0,s.launched=t.speed>0,s.guide.speed=t.speed,s.crank=1.1}const F3={trash:"M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",pin:"M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5Z",snow:"M12 1v22M2 6l20 12M2 18 22 6M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1",sun:"M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",brake:"M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M4 5Q-2 12 4 19M20 5q6 7 0 14M12 8v5m0 2v1",alps:"M2 19 9 4l4 8 3-6 6 13ZM7 10l3 2 2-1",connect:"M6 6l12 12-6 4V2l6 4L6 18",full:"M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",sound:"M11 4L5.5 9H2v6h3.5l5.5 5V4ZM15 8q4 4 0 8m3-11q7 7 0 14",mute:"M11 4L5.5 9H2v6h3.5l5.5 5V4ZM16 9l6 6m0-6-6 6",play:"M6 3.7L20 12 6 20.3Z",right:"M4 12h16m-7-7 7 7-7 7",prev:"M15 5l-7 7 7 7",next:"M9 5l7 7-7 7",view:"M2 9Q12 1 22 9v9Q12 12 2 18ZM9.7 11a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 1 0-4.6 0",pause:"M7 5v14M17 5v14",close:"M6 6l12 12M18 6 6 18",tuning:"M3 6h5m5 0h8M3 17h10m5 0h3M13 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m5 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .3-1 2v.1M12 17h.01",nextLeg:"M4 5v14l10-7ZM19 5v14",jump:"M12 21V4m-7 7 7-7 7 7",plus:"M12 4v16M4 12h16",minus:"M4 12h16",download:"M12 2v13M7 10l5 5 5-5M4 16v5h16v-5",journey:"M2 15q6-11 12-4t6 2q-2-8-11 0T2 15",coast:"M2 17q3-2 5 0t5 0 5 0 5 0M6 13a6 6 0 0 1 12 0M12 2v2m-8 2 2 2m14-2-2 2",surf:"M2 17c6 2 6-12 14-12q6 0 6 6c-4-4-8 1-5 4m-15 3q3 2 6 0t6 0 6 0",sky:"M19 18H6a4 4 0 1 1 0-8 6 6 0 0 1 12 0 4 4 0 1 1 1 8",trail:"M2 19 10 4l5 9 3-5 5 11H2ZM7 10l4 1 2-2"},Ka=s=>`<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="${s==="play"?"currentColor":"none"}" stroke="currentColor" stroke-width="${s==="pause"?3.6:1.95}" stroke-linejoin="round" stroke-linecap="round"><path d="${F3[s]}"/></svg>`,P3='<svg viewBox="0 0 64 44" width="52" height="38" fill="currentColor" aria-hidden="true"><path d="M0 33 25 5h10L10 33zm14 0L39 5h10L24 33zm14 0L53 5h10L46 24c-3.7 4.1-1.1 7.7 3 7.7H61L53 40H38c-5.4 0-9-2.1-10-7z"/></svg>',wt={preparing:"해안과 하늘을 준비하고 있습니다",notes:"제작 노트",readCode:"소스 코드",switchLanguage:"영어로 전환",pin:"지점 저장",replace:"지점 덮어쓰기",restore:"저장 지점",forget:"저장한 위치 삭제",noStorage:"이 브라우저에 위치를 저장할 수 없습니다.",pinInfo:"이 브라우저에 출발점 한 곳을 저장할 수 있어요. 운동 기록은 종료 후 CSV로 저장하세요.",stored:"출발점을 저장했어요. 다음에 첫 화면의 코스 선택에서 불러오세요.",preview:"2분 미리보기",prevCut:"이전 풍경",previewResume:"미리보기 계속",fromHere:"출발점으로 선택",customStart:"선택한 출발점",clearStart:"기본 출발점으로 돌아가기",go:"라이딩 시작",test:"장비 없이 체험",pair:"트레이너 연결",source:"연결 기기",name:"끝없는 자전거 여행",intro:"해안에서 파도 속으로, 구름 너머까지.",play:"계속 달리기",end:"라이딩 종료",home:"처음으로",connect:"기기 연결",again:"다시 연결",scan:"다른 기기 찾기",unpair:"연결 해제",device:"KICKR · 블루투스 파워미터",settings:"라이딩 설정",paused:"잠시 쉬는 중",help:"조작 방법",select:"코스 선택",full:"전체 화면",sound:"소리",mute:"음소거",close:"닫기",next:"다음 풍경",pause:"일시정지",view:"시점 전환",quality:"화질",ql:["절전","표준","높음","최대 해상도","자동"],screen:"화면 효과 줄이기",assist:"자동 조향",friend:"동반 라이더",rings:"빛의 고리",camera:"시점",views:["추적","핸들","시네마틱"],lang:"언어",ref:"기준 파워",refHint:"가속과 도약에 필요한 게임 내 기준값",ready:"준비 완료",waiting:"페달을 돌려 신호를 확인하세요",scanning:"블루투스 기기를 선택하세요",connecting:"파워 센서를 확인하는 중",unsupported:"이 환경에서는 Web Bluetooth를 사용할 수 없습니다. Mac 또는 Windows의 Chrome에서 localhost나 HTTPS로 여세요.",disconnected:"블루투스가 끊겨 주행을 멈췄어요. 기기를 다시 연결해 주세요.",stale:"파워 신호가 멈췄어요. 페달을 돌리거나 다시 연결해 주세요.",cancel:"기기 선택을 취소했습니다.",permission:"Chrome과 운영체제의 블루투스 권한을 확인해 주세요.",profile:"이 기기에서 사이클링 파워 또는 FTMS 알림을 찾지 못했습니다.",connection:"연결하지 못했습니다. 다른 앱에서 트레이너 연결을 끊고 다시 시도해 주세요.",timeout:"연결 시간이 초과됐어요. 기기를 깨운 뒤 다시 시도해 주세요.",pairing:"KICKR를 깨우고 목록에서 선택하세요. 기본값은 측정 전용입니다. 노면 저항은 FTMS 시뮬레이션을 지원하는 기기에서 켤 수 있습니다.",slope:"노면 저항",strength:"경사 반영",readOnly:"측정 전용",noSim:"이 연결에서는 저항 제어를 사용할 수 없어요.",safety:"처음에는 낮은 강도로 시작하세요. CLIMB 등 경사 장치가 움직일 수 있습니다. 주행 중 R을 누르면 저항 제어를 끕니다.",limits:"전송 경사 −1.5% ~ +3.0% · 일시정지 시 평지와 FTMS 초기화를 요청합니다. 기기 운동 타이머가 초기화될 수 있습니다.",released:"저항 제어를 껐습니다.",returning:"기기 제어를 종료하는 중",ftStart:"기기 제어 요청 중",simFail:"저항 제어 응답이 없어 측정 모드로 전환했습니다. 장비 상태를 확인하세요.",unconfirmed:"저항 초기화를 확인하지 못했습니다. 트레이너에서 직접 상태를 확인하고 다시 연결하세요.",offNow:"저항 끄기",modes:["끝없는 여정","햇살 해안","청록빛 파도","구름 항로","하늘 정원","그랑 생베르나르","한겨울의 알프스","산악 프리라이드","글레이셔 파크","베르비에 파우더","그랜드 투어"],info:["네 개의 풍경이 한 길로 이어집니다.","바닷가 마을을 지나는 해안 도로","파도에 올라타는 수상 자전거","구름 사이를 가르는 글라이더","하늘 위 들꽃이 핀 산길","스위스 고갯길 15.9km · 고도차 1,026m","같은 다운힐 코스를 설경으로 즐겨요","점프대와 뱅크가 이어지는 7.2km 급경사","깊은 계곡과 하얀 스노파크 위를 날아보세요","안개 낀 침엽수림 · 세 갈래의 설원 9.84km","바다부터 알프스까지 · 약 88km마다 새 여정"],tour:"일곱 구간, 약 88km · 해안에서 알프스까지 끝없이",tourHelp:"N으로 다음 풍경을 미리 만나세요. 바다와 산을 넘는 동안 주행 기록은 계속 이어집니다.",changeCourse:"기록 유지하고 코스 변경",mixed:"이어 달린 코스",coastKey:"페달 멈추기 / 다시 밟기",sceneTap:"풍경을 누르면 계기판을 숨기거나 다시 표시합니다.",powerTap:"체험 중에는 W 표시를 눌러 페달을 멈추거나 다시 밟을 수 있습니다.",credits:"자료 및 라이선스",powder:"베르비에 · 깊은 눈을 가르며 전나무 숲에서 마을까지",snowLegs:["눈구름 고개","바람 골짜기","전나무 숲","베르비에 마을"],snowHelp:"Space 브레이크  ·  V 날씨 전환  ·  N 구간 이동  ·  H 계기판",lightMode:"하늘과 빛 바꾸기",skyOptions:["길을 따라 변하는 하늘","황금빛 노을","해무와 구름","맑은 하늘"],skyChange:"설산 날씨 바꾸기",blizzard:"눈 내리는 숲",bluebird:"맑은 설원",xtLegs:["바람 절벽","전나무 숲길","글레이셔 파크","푸른 협곡"],xt:"스위스 산맥을 배경으로 달리는 점프와 급강하 코스",pass:"그랑 생베르나르 · 스위스의 고갯마루에서 계곡까지",ski:"알프스 설원 · 눈 쌓인 고갯길을 따라 15.9km",weather:"여름과 겨울 전환",brake:"브레이크",ease:"자동 감속",slip:"드래프팅",legs:["고갯마루","헤어핀 계곡","눈사태 방호 갤러리","전나무 숲"],drop:"내려온 높이",fastest:"최고 속도",alt:"해발 고도",gradient:"경사",descent:"페달로 출발하면 내리막에서 관성으로 달리고 커브 앞에서 자동 감속합니다.",advice:"Space 브레이크  ·  V 계절 전환  ·  N 구간 이동  ·  H 계기판",geo:"스위스 지형을 불러오는 중",descendHelp:"산악 코스에서 Space를 누르고 있으면 감속합니다. V로 여름과 겨울을 바꿀 수 있어요.",keys:["체험 파워 조절","좌우 조향","도약","시점 전환","다음 풍경","계기판 숨기기","일시정지"],tips:"페달을 밟으면 앞으로 나아갑니다. 파워를 높이면 가속하고, 에너지가 차면 파도와 산길에서 자동으로 도약합니다.",reminder:"체험 모드에서는 ↑ ↓ 키로 파워를 조절하세요.",auto:"자동 조향 중에도 좌우로 움직일 수 있어요. 설정에서 고리 수집을 켤 수 있습니다.",simulation:"체험",lost:"신호 대기",stats:"여정 기록",save:"CSV 저장",avg:"평균 출력",peak:"최대 출력",elapsed:"주행 시간",distance:"주행 거리",count:"통과한 고리",best:"최고 연속",boosts:"자동 가속",effort:"페달 에너지",surge:"가속",back:"돌아가기",skip:"이동",demo:"시뮬레이터",demoDetail:"장비 없이 자동으로 출발합니다.",resume:"다시 달리기",note:"키커와 파워미터를 연결하려면 Chrome을 사용하세요.",course:"코스",start:"바로 달리기",zero:"페달을 돌려 출발하세요",hint:"시점",more:"더 보기",failed:"장면을 불러오지 못했습니다. WebGL 2 지원과 네트워크 연결을 확인한 뒤 다시 시도하세요.",reload:"다시 불러오기",ride:"라이딩",rest:"일시정지",controller:"트레이너",noChange:"기록의 정확성을 위해 한 세션에서는 입력 종류를 유지합니다.",rideAgain:"새 라이딩",soundOn:"소리 켜기",soundOff:"소리 끄기"},ei={preparing:"Preparing the coast and sky",notes:"Production notes",readCode:"Source code",switchLanguage:"Switch to Korean",pin:"Save spot",replace:"Replace spot",restore:"Saved spot",forget:"Remove saved location",noStorage:"Local storage is unavailable.",pinInfo:"Keep one starting point in this browser. Export the workout separately as CSV when you finish.",stored:"Start saved. Find it in Select a route on the home screen.",preview:"2 min preview",prevCut:"Previous scene",previewResume:"Continue preview",fromHere:"Set start point",customStart:"Chosen start",clearStart:"Restore default start",go:"Start ride",test:"Try without a trainer",pair:"Connect trainer",source:"Input",name:"An endless cycling adventure",intro:"Ride the coast, carve the surf and soar through the clouds.",play:"Resume",end:"Finish ride",home:"Home",connect:"Connect",again:"Reconnect",scan:"Choose another device",unpair:"Disconnect",device:"KICKR · Bluetooth power meter",settings:"Ride settings",paused:"Paused",help:"How to ride",select:"Select a route",full:"Fullscreen",sound:"Sound",mute:"Mute",close:"Close",next:"Next landscape",pause:"Pause",view:"Change camera",quality:"Quality",ql:["Eco","Standard","High","Native","Auto"],screen:"Reduce visual effects",assist:"Auto steer",friend:"Pace partner",rings:"Light gates",camera:"Camera",views:["Chase","Handlebar","Cinematic"],lang:"Language",ref:"Reference power",refHint:"Sets the effort for acceleration and jumps",ready:"Ready",waiting:"Pedal to check the signal",scanning:"Choose a Bluetooth device",connecting:"Checking sensors",unsupported:"Web Bluetooth is unavailable here. Try Chrome on macOS or Windows over HTTPS or localhost.",disconnected:"Bluetooth disconnected. Your ride has paused. Reconnect to continue.",stale:"No new power readings. Try pedalling or reconnecting.",cancel:"Device selection cancelled.",permission:"Check your OS and Chrome Bluetooth permissions.",profile:"No Cycling Power or FTMS notifications on this device.",connection:"Connection failed. Disconnect other training apps and try again.",timeout:"Connection timed out. Wake the trainer and try again.",pairing:"Wake your KICKR and choose it from the list. The default is read-only. Trainers with FTMS bike simulation can also follow the terrain.",slope:"Terrain resistance",strength:"Grade scale",readOnly:"Read only",noSim:"Simulation control is unavailable on this connection.",safety:"Start low. Accessories such as CLIMB may move. Press R during a ride to turn resistance control off.",limits:"Sent grades stay between −1.5% and +3.0%. Pausing requests flat terrain and an FTMS reset, which may clear the trainer timer.",released:"Terrain control off",returning:"Releasing control",ftStart:"Requesting control",simFail:"Control unavailable. Switched to readings only. Check the trainer.",unconfirmed:"Trainer reset was not confirmed. Check your equipment and reconnect.",offNow:"Disable resistance",modes:["Endless voyage","Sunlit coast","Glass breaker","Sea of clouds","Hanging gardens","Grand St Bernard","Alpine winter","Mountain freeride","Glacier park","Verbier powder","Grand tour"],info:["Four landscapes, one continuous journey.","Follow the sun through coastal villages.","Ride the curling wall of a wave.","Glide between scattered clouds.","Ride the alpine crest above the sea.","Swiss descent · 15.9 km · 1,026 m drop","The same winding pass under fresh snow.","7.2 km of banks, drops and jumps.","Ride fresh snow through the glacier park.","Three descents through snowy forests · 9.84 km","Ocean to Alps · a new journey every ~88 km"],tour:"Seven legs · about 88 km from the sea to the Alps and back",tourHelp:"Press N for the next landscape. Your ride log continues through each region.",changeCourse:"Switch course and keep log",mixed:"Mixed ride",coastKey:"Coast / restore demo power",sceneTap:"Tap the scenery to hide or restore the gauges.",powerTap:"In the demo, tap the watt reading to coast or restore power.",credits:"Data and licences",powder:"Verbier · From the snow-covered firs to the village below",snowLegs:["White saddle","Wind bowl","Fir forest","Verbier village"],snowHelp:"Space Brake  ·  V Weather  ·  N Section  ·  H Gauges",skyChange:"Change snow conditions",blizzard:"Snowfall",bluebird:"Clear skies",xtLegs:["Windwall","Fir Run","Glacier park","Blue Ravine"],xt:"Drop into a mountain run of jumps, berms and steep turns",pass:"Grand St Bernard · from the Swiss pass to the valley",ski:"15.9 kilometres of alpine winter",lightMode:"Light and sky",skyOptions:["Sky follows the route","Golden hour","Ocean mist","Clear sky"],weather:"Switch season",brake:"Brake",ease:"Auto brake",slip:"Drafting",legs:["Summit","Switchbacks","Avalanche gallery","Fir valley"],drop:"Descent",fastest:"Top speed",alt:"Altitude",gradient:"Grade",descent:"Pedal to start. Coast downhill with automatic braking before turns.",advice:"Space Brake  ·  V Season  ·  N Section  ·  H Gauges",geo:"Loading the Swiss Alps",descendHelp:"On the Alpine descent, hold Space to brake. V changes the season mid-ride.",keys:["Adjust demo power","Steer","Jump","Change camera","Next landscape","Hide gauges","Pause"],tips:"Pedal to go. Add power to charge a burst and launch on the waves or trails.",reminder:"Adjust demo power with ↑ ↓.",auto:"Steer manually at any time. Switch on gate collection in settings.",simulation:"Demo",lost:"Waiting for signal",stats:"Ride log",save:"Save CSV",avg:"Avg power",peak:"Peak power",elapsed:"Ride time",distance:"Distance",count:"Gates",best:"Best chain",boosts:"Surges",effort:"Energy",surge:"Surge",back:"Back",skip:"Skip",demo:"Simulator",demoDetail:"Pedal-free mode starts automatically.",resume:"Resume",note:"Use Chrome to pair a KICKR or power meter.",course:"Route",start:"Ride now",zero:"Pedal to start",hint:"View",more:"More",failed:"The world could not load. Check WebGL 2 support and your connection, then try again.",reload:"Reload",ride:"Ride",rest:"Pause",controller:"Trainer",noChange:"Input type stays fixed during a session for consistent records.",rideAgain:"New ride",soundOn:"Enable audio",soundOff:"Disable audio"},Te=(s,e,t="",o="round",a="")=>`<button type="button" class="${o}" data-action="${s}" title="${e}" aria-label="${e}">${t?Ka(t):""}${a}</button>`;function U3(s,e){const t=[10,0,1,2,3,4,5,6,7,8,9],o=a=>`<button class="route-pick ${a===e?"selected":""}" data-action="route${a}" aria-pressed="${a===e}">
    <img alt="" src="${jt("cards/"+a+".webp")}" draggable="false">
    <span class="tile-id">${a===e?"✓ ":""}${a===10?"∞":String(a+1).padStart(2,"0")}</span>
    <span class="tile-text"><b>${s.modes[a]}</b><small>${s.info[a]}</small></span>
  </button>`;return`<div class="route-grid">${t.map(o).join("")}</div><div class="map-note">Derived from © swisstopo</div>`}const E3=(s,e,t,o,a="")=>`
  <section id="home">
    <button class="locale round" data-action="language" title="${s.switchLanguage}" aria-label="${s.switchLanguage}" lang="${s===wt?"en":"ko"}">${s===wt?"English":"한국어"}</button>
    <nav>${Te("preview",s.preview,"play","preview-open round",s.preview)}${o}</nav>
    <div class="lead">
      <div class="kicker">${P3}<span>INFINITE CYCLING</span></div>
      <h1>PELAGIC</h1>
      ${a?'<button class="place" data-action="clearStart" title="'+s.clearStart+'">'+s.customStart+" · "+a+Ka("close")+"</button>":"<p>"+(e===10?s.tour:e===9?s.powder:e===5?s.pass:e===6?s.ski:e>=7?s.xt:s.intro)+"</p>"}
      <div class="actions">
        ${Te("go",t?s.go:s.test,"play","primary",t?s.go:s.test)}
        ${Te("device",t?s.source:s.pair,"connect","ghost",t?"KICKR / BLE":s.pair)}
      </div>
    </div>
    <div class="routes">
      ${Te("prev",s.select,"prev","tiny")}
      <button class="course" data-action="routes" aria-label="${s.select}">
        <span class="season">${Ka(["journey","coast","surf","sky","trail","alps","snow","trail","snow","snow","journey"][e])}</span>
        <span><small>${s.select} &nbsp; ${String(e+1).padStart(2,"0")} / ${String(s.modes.length).padStart(2,"0")}</small><b>${s.modes[e]}</b></span>
      </button>
      ${Te("next",s.select,"next","tiny")}
    </div>
    <div class="dots">${Array.from({length:s.modes.length},(n,r)=>`<i class="${r===e?"current":""}"></i>`).join("")}</div>
    ${e>=5?'<div class="credit">Derived from © swisstopo</div>':""}
    <button data-action="help" class="how">${Ka("help")}${s.help}</button>
  </section>`,V3=(s,e,t,o=!1)=>`
  <section id="hud">
    <div class="gauges">
      ${e?"":'<button class="coast" title="'+s.coastKey+' (0)" aria-label="'+s.coastKey+'" data-action="coast"></button>'}
      <div class="power"><strong id="watts">0</strong><b>W</b></div>
      <div class="meter"><i id="effort"></i></div>
      <div class="below"><span><b id="rpm">—</b> RPM</span><span><b id="speed">0.0</b> KM/H</span></div>
    </div>
    <div class="stage">
      <div class="course-label"><i></i><b id="leg"></b><i></i></div>
      <div class="values"><span><b id="km">0.00</b> KM</span><em></em><b id="watch">00:00</b></div>
    </div>
    <nav>${t}</nav>
    <div class="bottom-left">
      <div class="combo"><b id="combo"></b><span id="score">0</span> PTS</div>
      <button data-action="release" id="release" hidden></button>
      <div class="signal"><i></i><span id="source"></span></div>
    </div>
    ${o?'<div class="gradient"><span id="grade"></span><b id="alt"></b> m<div id="profile"></div><i id="status"></i></div>':""}
    <div class="boost"><i id="charge"></i></div>
    <div id="moment"></div>
    <div class="phone">
      ${Te("left",s.keys[1],"prev","round hold")}${Te("right",s.keys[1],"next","round hold")}
    </div>
    <div id="hints"></div>
    <div class="pad">
      ${e?"":Te("down",s.keys[0],"minus","tiny hold")+Te("up",s.keys[0],"plus","tiny hold")}
      ${o?Te("brake",s.brake,"brake","round hold"):Te("jump",s.keys[2],"jump","round")}
    </div>
  </section>`,N3=(s,e,t)=>`<div class="veil"><section class="panel" role="dialog" aria-modal="true" aria-label="${s}">
  <div class="title"><h2>${s}</h2>${Te("close",e.close,"close","tiny")}</div>${t}</section></div>`,xc=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");class B3{constructor({g:e,aud:t,t:o,ui:a,course:n,done:r,budget:c,auto:f}){Object.assign(this,{g:e,aud:t,t:o,ui:a,course:n,done:r,budget:c,auto:f}),this.paused=!1,this.hidden=!1,this.select(0)}select(e){this.index=(e+Wt.length)%Wt.length;const{g:t,course:o,index:a}=this,n=this.clip=Wt[a];this.elapsed=A3(a,0),this.ride=new ca({mode:n.route,route:o(n.route),start:n.s}),R3(this.ride,t,n),t.render(this.ride,0);const r=Wt[a+1];!r||["bernard","winter","powder"].includes(r.route)?t.preload?.(null):t.preload?.(o(r.route)??new Ms(r.route),r.s),this.drawControls(),this.budget.restart()}drawControls(){const{ui:e,t,aud:o,index:a,paused:n}=this,r=Vl.map(l=>l[+(t!==wt)]),c=Te("cutPrev",t.prevCut,"prev")+Te("cutPause",n?t.previewResume:t.pause,n?"play":"pause")+Te("cutNext",t.next,"next"),f=Wt.map((l,i)=>`<button type="button" data-action="cut-${i}" title="${r[i]}" aria-label="${i+1}. ${r[i]}" class="${i===a?"active":i<a?"past":""}" aria-current="${i===a?"step":"false"}" style="--portion:${l.seconds}"><i></i></button>`);e.innerHTML=`<section id="preview" class="${this.hidden?"invisible":""}">
      <nav>${Te("cutSound",o.active?t.soundOff:t.soundOn,o.active?"sound":"mute")+Te("fullscreen",t.full,"full")+Te("cutClose",t.close,"close")}</nav>
      <footer>
        <div class="cut-info"><small>${t.preview} · ${String(a+1).padStart(2,0)} / ${Wt.length}</small><b>${r[a]}</b></div>
        <div class="cut-controls">${c}</div>
        <div class="cut-pick"><time></time>${Te("cutPick",t.fromHere,"right","primary",t.fromHere)}</div>
        <div class="cuts">${f.join("")}</div>
      </footer>
      <span class="cut-credit">Derived from © swisstopo</span>
    </section>`,this.bar=e.querySelector(".cuts .active i"),this.display=e.querySelector("time"),this.lastSecond=-1,this.progress()}progress(){const{ride:e,clip:t}=this;this.bar.style.transform="scaleX("+Math.min(1,e.time/t.seconds)+")";const o=Math.floor(this.elapsed+e.time);o!==this.lastSecond&&(this.lastSecond=o,this.display.textContent=xc(o)+" / "+xc(T3))}hide(){this.hidden=!this.hidden,this.ui.firstElementChild.classList.toggle("invisible",this.hidden)}pause(e){this.paused=e,this.hidden=!1,e?this.aud.stop():this.aud.unlock(),this.drawControls()}action(e){if(e==="cutClose")return this.done(null);if(e==="cutPick"){const t=El(this.ride,this.g.pov,this.g.clock);return t.index=this.index,this.done(t)}this.hidden=!1,e==="cutPrev"&&this.select(this.index-1),e==="cutNext"&&this.select(this.index+1),e==="cutPause"&&this.pause(!this.paused),e==="cutSound"&&(this.aud.active=!this.aud.active,this.aud.active&&!this.paused&&this.aud.unlock(),this.drawControls()),e==="cutCamera"&&(this.g.pov=(this.g.pov+1)%3,this.g.render(this.ride,0),this.drawControls()),/^cut-\d+$/.test(e)&&this.select(Number(e.slice(4)))}key(e){if(e.repeat||(e.code==="Space"||e.code==="Enter")&&e.target.tagName==="BUTTON")return;if(e.code==="KeyH"){this.hide();return}const t={Escape:"cutClose",ArrowLeft:"cutPrev",ArrowRight:"cutNext",KeyN:"cutNext",Space:"cutPause",KeyP:"cutPause",Enter:"cutPick",KeyM:"cutSound",KeyC:"cutCamera"}[e.code];t&&(e.preventDefault(),this.action(t))}tick(e){if(this.paused)return;const{ride:t,clip:o,g:a,aud:n}=this;if(t.time>=o.seconds-1e-6){if(this.index===Wt.length-1){this.done(null);return}this.select(this.index+1);return}e=Math.min(e,.1,o.seconds-t.time),t.step(e,{watts:o.watts});for(const[r]of t.events)n.accent(r);t.events.length=0,n.update(t,a.clock+e),a.render(t,e),this.progress(),a.staging?.step(e),this.auto&&this.budget.sample(e)&&(a.level=this.budget.level,a.resize())}}function Kn({pass:s,powder:e},t=0){const o=new Ms("voyage"),a=new Or,n=t*uo,r=2*t*a.length,c=e.arcs[2].start;return[{route:o,start:n,end:n+24600,views:[10980,17340]},{route:e,start:c,end:e.length,storm:!0},{route:s,start:0,end:s.length,snow:!!(t%2)},{route:a,start:r,end:r+a.length,snow:!1},{route:a,start:r+a.length,end:r+2*a.length,snow:!0},{route:e,start:0,end:c,storm:!1},{route:o,start:n+24600,end:n+uo,views:[7788]}]}class L3 extends ca{constructor(e,t={}){const o=Kn(e);super({...t,mode:"tour",route:o[0].route,start:o[0].start}),this.worlds=e,this.legs=o,this.lap=0,this.leg=0,this.tour=!0,this.reveal=0,this.fade=0}get current(){return this.legs[this.leg]}locate(e,t,o){if(!Number.isInteger(e)||e<0||e>25e3||!Number.isInteger(t)||!Number.isFinite(o))return!1;const a=Kn(this.worlds,e);return!a[t]||o<a[t].start||o>=a[t].end?!1:(this.legs=a,this.lap=e,this.leg=t,this.enter(o),!0)}enter(e){const{route:t,snow:o,storm:a}=this.current;o!==void 0&&(t.snow=o),a!==void 0&&(t.storm=a),this.route=t,this.alpine=!!t.alpine,this.extreme=!!t.extreme,this.powder=!!t.powder,this.mountain=this.alpine||this.extreme,this.energy=0,this.combo=0,this.braking=!1,this.draft=!1,this.seek(e)}changeLeg(e=!1){++this.leg===this.legs.length&&(this.legs=Kn(this.worlds,++this.lap),this.leg=0),delete this.startView,this.enter(this.current.start),this.reveal=this.fade=e?.34:1,this.events.push(["world",this.leg])}skip(){const e=this.current.views?.find(t=>this.s<this.current.start+t-1);e!==void 0?(this.seek(this.current.start+e),this.combo=0,this.events.push(["chapter",this.r.ch])):this.changeLeg(!0)}tick(e,t){if(super.tick(e,t),this.s>=this.current.end){this.changeLeg();return}this.reveal=Math.max(0,this.reveal-t*1.365);const o=(this.current.end-this.s)*this.r.metric/Math.max(1.4,this.speed),a=(1-D(.18,.86,o))*D(.08,2.31,this.speed);this.fade=U(Math.max(a,this.reveal))}}const I3=10956,j3=10969,Q3=10970,wc=0,bc=1,G3=7,O3=17,W3=128,os="characteristicvaluechanged",po={down:-1.5,up:3,rate:.34,interval:1e3},Zs=(s,e,t,o)=>Number.isFinite(s)?U(s,e,t):o;function Y3(s){return!!(s?.byteLength>=8&&s.getUint32(4,!0)&8192)}function Xn(s=0,e=40,t=32){const o=new ArrayBuffer(7),a=new DataView(o);return a.setUint8(0,O3),a.setInt16(1,0,!0),a.setInt16(3,Math.round(Zs(s,po.down,po.up,0)*100),!0),a.setUint8(5,Math.round(Zs(e,40,84,40))),a.setUint8(6,Math.round(Zs(t,23,36,32))),new Uint8Array(o)}function q3(s,e){const{r:t,route:o}=s;let a=t.grade??100*Math.tan(t.pitch);a=Zs(a,-14,10,0);const n=Zs(e,0,1,0),r=a*n*(a<0?.43:1),c=r<0?po.down*Math.tanh(r/po.down):po.up*Math.tanh(r/po.up),f=o.snow&&!t.gallery?42:32*t.trail+16*t.surf,l=40+Math.round(f*Math.sqrt(n)),i=s.draft?24:t.air>.5?28:32;return{grade:c,crr:l,cw:i}}async function J3(s,e){try{const t=await s.getCharacteristic(I3);if(!Y3(await t.readValue()))return null;const o=await s.getCharacteristic(j3);if(!o.properties.indicate||!o.properties.write||!o.writeValueWithResponse)return null;let a;try{a=await s.getCharacteristic(Q3)}catch{}return new H3(o,{...e,status:a})}catch{return null}}const _n=()=>({grade:0,crr:40,cw:32});class H3{constructor(e,{status:t,clock:o=()=>performance.now(),valid:a=()=>!1,change:n=()=>{},deadline:r=1600}={}){this.point=e,this.status=t,this.valid=a,this.clock=o,this.change=n,this.deadline=r,this.state="off",this.enabled=!1,this.strength=.3,this.rearm=0,this.owned=!1,this.subscribed=!1,this.closed=!1,this.sent=_n(),this.last=this.clock(),this.watch=null,this.onReply=c=>{const f=c.target.value,l=this.pending;if(!l||f.byteLength<3||f.getUint8(0)!==W3||f.getUint8(1)!==l.op)return;const i=f.getUint8(2);i===5&&(this.revoked=!0,this.owned=!1,this.enabled=!1),i===1?l.accept():l.reject(Error("FTMS status "+i))},this.onStatus=c=>{const f=c.target.value;if(!f.byteLength||this.closed)return;const l=f.getUint8(0);[1,2,3,255].includes(l)&&(!this.engaged&&(l===1||!this.busy&&!this.enabled)||(this.revoked=!0,this.owned=!1,this.enabled=!1,this.pending?.op!==bc&&this.pending?.reject(Error("Trainer stopped")),this.engaged?this.stop("rejected"):(this.rearm++,this.change())))}}get engaged(){return this.state==="live"||this.state==="starting"}get busy(){return this.engaged||this.state==="stopping"}set(e,t=""){this.state=e,this.reason=t,this.change()}async subscribe(){if(this.subscribed)return;const e=this.point;e.addEventListener(os,this.onReply);try{if(await e.startNotifications(),this.closed)return;this.status?.properties.notify&&(this.status.addEventListener(os,this.onStatus),await this.status.startNotifications()),this.subscribed=!0}catch(t){throw e.removeEventListener(os,this.onReply),this.status?.removeEventListener(os,this.onStatus),t}}send(e){if(this.closed||this.pending)return Promise.reject(Error("FTMS point unavailable"));const t=Uint8Array.from(e);return new Promise((o,a)=>{let n=!1,r=!1,c=!1;const f=i=>{c||(c=!0,clearTimeout(l),this.pending=null,i?a(i):o())},l=setTimeout(()=>{t[0]===wc&&(this.claimUnconfirmed=!0),f(Error("FTMS timeout"))},this.deadline);this.pending={op:t[0],reject:f,accept:()=>{r=!0,n&&f()}};try{this.point.writeValueWithResponse(t).then(()=>{n=!0,r&&f()},f)}catch(i){f(i)}})}async acquire(){let e;try{await Promise.race([this.subscribe(),new Promise((t,o)=>{e=setTimeout(()=>o(Error("FTMS subscription timeout")),2*this.deadline)})])}finally{clearTimeout(e)}if(!this.engaged||!this.valid())throw Error("Not ready");await this.send([wc]),!(this.closed||this.revoked)&&(this.owned=!0,!(!this.engaged||!this.valid())&&(await this.send([G3]),!(!this.engaged||!this.valid())&&(await this.send(Xn()),this.sent=_n(),this.last=this.clock())))}start(){if(this.closed||!this.enabled||this.reason==="release"||!this.valid())return Promise.resolve(!1);if(this.state==="stopping"){const e=++this.rearm;return this.releasing.then(()=>this.enabled&&this.rearm===e&&this.start())}return this.engaged?this.work:(this.revoked=!1,this.claimUnconfirmed=!1,this.set("starting"),clearInterval(this.watch),this.watch=setInterval(()=>{this.engaged&&(!this.valid()||this.clock()-this.heartbeat>3e3)&&this.stop("stale")},400),this.heartbeat=this.clock(),this.work=this.acquire().then(()=>this.engaged?this.valid()?(this.set("live"),!0):(this.stop("stale"),!1):!1).catch(()=>(this.engaged&&this.stop("rejected"),!1)),this.work)}update(e){if(!this.engaged)return;const t=this.clock();if(this.heartbeat=t,!this.valid()){this.stop("stale");return}if(this.state!=="live"||this.pending||t-this.last<po.interval)return;const o=q3(e,this.strength),a=(r,c)=>this.sent[r]+U(o[r]-this.sent[r],-c,c),n={grade:Math.round(a("grade",po.rate)*100)/100,crr:Math.round(a("crr",7)),cw:Math.round(a("cw",4))};Math.abs(n.grade-this.sent.grade)<.04&&n.crr===this.sent.crr&&n.cw===this.sent.cw||(this.last=t,this.work=this.send(Xn(n.grade,n.crr,n.cw)).then(()=>{this.sent=n}).catch(()=>{this.engaged&&this.stop("rejected")}))}disable(){return this.enabled=!1,this.stop()}stop(e=""){if(this.rearm++,e&&(this.enabled=!1),this.state==="stopping")return this.releasing;if(!this.engaged)return Promise.resolve();clearInterval(this.watch),this.state="stopping";const t=async()=>{const o=!e||!this.revoked;await this.work;let a=e,n=!1;if(this.owned&&!this.closed){try{await this.send(Xn())}catch{}if(this.owned&&!this.closed)try{await this.send([bc]),n=!0}catch{a="release"}}(this.claimUnconfirmed||o&&this.revoked&&!n)&&(a="release"),this.owned=!1,this.sent=_n(),a&&(this.enabled=!1),this.closed||this.set(a?"failed":"off",a)};return this.releasing=t(),this.change(),this.releasing}close(){this.closed=!0,this.enabled=!1,clearInterval(this.watch),this.point.removeEventListener(os,this.onReply),this.status?.removeEventListener(os,this.onStatus),this.pending?.reject(Error("Disconnected")),this.owned=!1,this.state="off"}}const Fr=6168,Z3=10851,un=6182,K3=10962,X3=[[Fr,Z3,"CPS"],[un,K3,"FTMS"]],_3={filters:[{services:[Fr]},{services:[un]},{namePrefix:"KICKR"},{namePrefix:"Wahoo"}],optionalServices:[Fr,un]};function yc(s,e,t){return s&&t-s.at<1800?s:!s||e?.at>s.at?e:s}function Nl(s){return s<0?0:s<=4e3?s:null}function Bl(s){return s instanceof DataView?s:ArrayBuffer.isView(s)?new DataView(s.buffer,s.byteOffset,s.byteLength):new DataView(s)}function $3(s){const e=Bl(s);if(e.byteLength<2)return null;const t=e.getUint16(0,!0);let o=2;t&1||(o+=2),t&2&&(o+=2);let a=null,n=null;if(t&4){if(o+2>e.byteLength)return null;const r=e.getUint16(o,!0)*.5;a=r<=250?r:null,o+=2}if(t&8&&(o+=2),t&16&&(o+=3),t&32&&(o+=2),t&64){if(o+2>e.byteLength)return null;n=Nl(e.getInt16(o,!0)),o+=2}return t&128&&(o+=2),t&256&&(o+=5),t&512&&o++,t&1024&&o++,t&2048&&(o+=2),t&4096&&(o+=2),o>e.byteLength?null:{watts:n,cadence:a}}function ep(s,e,t){const o=Bl(s);if(o.byteLength<4)return null;const a=o.getUint16(0,!0),n=Nl(o.getInt16(2,!0));let r=4;if(a&1&&r++,a&4&&(r+=2),a&16&&(r+=6),r>o.byteLength)return null;let c=null,f=null;if(a&32){if(r+4>o.byteLength)return null;const l=o.getUint16(r,!0),i=o.getUint16(r+2,!0);if(r+=4,c={count:l,stamp:i,at:t,cadence:null},e){const h=l-e.count&65535,p=i-e.stamp&65535;if(!h||!p)c=e,f=t-e.at<2400?e.cadence:0;else if(t-e.at<64e3){const d=h*61440/p;d<=250&&(f=c.cadence=d)}}}return a&64&&(r+=4),a&128&&(r+=4),a&256&&(r+=3),a&512&&(r+=2),a&1024&&(r+=2),a&2048&&(r+=2),r>o.byteLength?null:{watts:n,cadence:f,crank:c}}class tp{constructor(e,t=globalThis.navigator?.bluetooth,o=()=>performance.now()){this.change=e,this.bt=t,this.clock=o,this.control=null,this.releaseIssue=!1,this.version=0,this.state="idle",this.device=null,this.handlers=[],this.reset()}reset(){this.cps=null,this.ftms=null,this.cad=null,this.directCad=null,this.crank=null,this.when=this.clock(),this.received=0}set(e,t=""){this.state=e,this.reason=t,this.change?.(this)}get connected(){return this.state==="waiting"||this.state==="ready"}feed(e,t){const o=this.clock(),a=e==="CPS"?ep(t,this.crank,o):$3(t);a&&(e==="CPS"&&a.crank&&(this.crank=a.crank),a.cadence!==null&&(this[e==="CPS"?"cad":"directCad"]={value:a.cadence,at:o}),a.watts!==null&&(this[e==="CPS"?"cps":"ftms"]={at:o,value:a.watts,type:e},this.received++,this.state==="waiting"&&this.set("ready")))}read(e=this.clock()){const t=yc(this.cps,this.ftms,e),o=yc(this.directCad,this.cad,e),a=e-(t?.at??this.when),n=!!t&&this.connected&&a<2500,r=o&&e-o.at<2500?o.value:null;return{watts:n?t.value:0,cadence:n?r:null,valid:n,age:a,source:t?.type??"",lost:!this.connected||a>5200}}clear(e=!0){this.version++,(this.control?.busy||this.control?.reason==="release")&&(this.releaseIssue=!0),this.control?.close(),this.control=null;for(const[t,o]of this.handlers)t.removeEventListener("characteristicvaluechanged",o);this.handlers=[],this.device&&(this.device.removeEventListener("gattserverdisconnected",this.onDrop),e&&this.device.gatt?.connected&&this.device.gatt.disconnect()),this.reset()}async disconnect(){const e=this.version;this.control?.busy&&await this.control.disable(),this.version===e&&(this.clear(),this.device=null,this.set("idle"))}async connect(e=!1){if(!this.bt)return this.set("error","unsupported"),!1;if(this.state==="scanning"||this.state==="connecting"||this.control?.busy)return!1;this.clear();const t=this.version;let o=e?this.device:null,a,n;const r=()=>t===this.version&&this.state==="connecting",c=()=>(this.when=this.clock(),this.releaseIssue=!1,this.set(this.received?"ready":"waiting"),!0);try{if(o||(this.set("scanning"),o=await this.bt.requestDevice(_3)),t!==this.version)return!1;this.device=o,this.onDrop=()=>{t===this.version&&(this.clear(!1),this.set("lost","disconnected"))},o.addEventListener("gattserverdisconnected",this.onDrop),this.set("connecting");const f=new Promise((i,h)=>{a=setTimeout(()=>h(new Error("timeout")),16e3)}),l=async()=>{const i=await o.gatt.connect();if(t!==this.version)return(o!==this.device||!this.connected&&this.state!=="connecting")&&i.disconnect(),!1;let h;for(const[p,d,u]of X3){if(!r())return!1;try{const m=await i.getPrimaryService(p);if(!r())return!1;p===un&&(h=m);const g=await m.getCharacteristic(d);if(!r())return!1;const v=w=>{t===this.version&&this.feed(u,w.target.value)};g.addEventListener("characteristicvaluechanged",v);const x=()=>g.removeEventListener("characteristicvaluechanged",v);n=x;try{await g.startNotifications()}catch(w){throw x(),w}finally{n=null}if(!r())return x(),!1;this.handlers.push([g,v])}catch(m){if(!i.connected)throw m}}if(!r())return!1;if(!this.handlers.length)throw new Error("profile");if(h){let p;const d=J3(h,{valid:()=>t===this.version&&this.read().valid&&!!o.gatt?.connected,clock:this.clock,change:()=>{t===this.version&&this.change?.(this)}}),u=await Promise.race([d,new Promise(m=>{p=setTimeout(()=>m(null),2500)})]).finally(()=>clearTimeout(p));if(!r())return u?.close(),!1;this.control=u}return c()};return await Promise.race([l(),f])}catch(f){return t!==this.version?!1:f.message==="timeout"&&o?.gatt?.connected&&this.handlers.length&&this.cps&&this.clock()-this.cps.at<2500?c():(this.clear(),f.name==="NotFoundError"?this.set("idle","cancel"):this.set("error",["profile","timeout"].includes(f.message)?f.message:f.name==="SecurityError"?"permission":"connection"),!1)}finally{clearTimeout(a),n?.()}}}function op(s,e){const t=s.sampleRate,o=w=>s.createBuffer(1,Math.ceil(t*w),t),a=o(5.71),n=a.getChannelData(0);for(let w=0;w<n.length;w++)n[w]=2*e()-1;const r=o(4.67),c=r.getChannelData(0);for(let w=0;w<2570;w++){const b=W(e()*c.length),y=t*(6e-4+.0045*e()**2),k=.14+.84*e()**3;for(let z=0;z<y*3;z++){const M=z/y;c[(b+z)%c.length]+=k*Z(1,M*9)*ns(-M)*(e()*2-1)}}const f=o(2),l=f.getChannelData(0);for(let w=0;w<236;w++){const b=W((w+.093*e())*l.length/236),y=(.58+.41*e())*(w%3===0?1.1:.83),k=K*(1+.09*e())/t;for(let z=0;z<t*.0058;z++){const M=z/t,C=(e()*2-1)*ns(-M*1020),R=.42*S(k*z*1720)+.29*P(k*z*3130)+.16*S(k*z*4670);l[b+z]=y*(C+ns(-M*774)*R)}}const i=o(5.71),h=i.getChannelData(0),p=o(4.67),d=p.getChannelData(0);let u=0,m=0,g=0;const v=1-ns(-K*104/t),x=W(.036*t);for(let w=0;w<n.length;w++)w%x===0&&(g=e()**2),m+=(g-m)*v*.119,u+=(n[w]-u)*v,h[w]=n[w]*.71+u*(.78+1.46*m),w<c.length&&(d[w]=.57*c[w]+.217*n[w]);return{white:a,grains:r,pawls:f,wind:i,spray:p}}function sp(s,e){const t=s.sampleRate,o=s.createBuffer(2,W(t*.79),t);for(let a=0;a<2;a++){const n=o.getChannelData(a);for(const[c,f]of[[.018,.73],[.029,-.44],[.044,.38],[.066,.29],[.094,-.2]]){const l=a===0?.0054+.003*e():.0014*e();n[W(t*(c+l))]=f*(a===0?.81:1)}let r=0;for(let c=W(.024*t);c<n.length;c++)r+=.57*(e()*2-1-r),n[c]+=r*ns(-c/t*6.9)*.046*Math.sqrt(48e3/t)}return o}function kc(s,e,t){if(t&&s.createPanner){const a=s.createPanner();if(a.positionX)return a.panningModel="HRTF",a.rolloffFactor=0,a.positionZ.value=-1,a.connect(e),a}if(!s.createStereoPanner)return e;const o=s.createStereoPanner();return o.connect(e),o}function fo(s,e,t,o,a,n,r){J(s[e]-a)<r||(s[e]=a,t.setTargetAtTime(a,o,n))}class ap{constructor(e){this.ctx=e,this.random=be(714936),this.table=op(e,this.random);const t=this.direct=e.createGain(),o=this.solid=e.createGain(),a=this.master=e.createGain(),n=e.createBiquadFilter();t.gain.value=1.93,a.gain.value=0,n.type="highpass",n.frequency.value=34,n.Q.value=.61,o.connect(t),t.connect(n);const r=e.createWaveShaper(),c=new Float32Array(2049);for(let h=0;h<c.length;h++){const p=h/1024-1;c[h]=J(p)<.46?p:Math.sign(p)*(.46+.243*Math.tanh((J(p)-.46)/.243))}r.curve=c,n.connect(r),r.connect(a),a.connect(e.destination);const f=e.createConvolver(),l=e.createGain();f.normalize=!1,f.buffer=sp(e,this.random),l.gain.value=0,this.echo=l.gain,o.connect(f),f.connect(l),l.connect(t);const i=(h,p="white",d="bandpass",u=.62,m=!1)=>{const g=e.createBiquadFilter(),v=kc(e,h,m);if(g.type=d,g.Q.value=u,g.frequency.value=800,p==="pawls"&&d==="highpass"){const b=e.createBiquadFilter();b.type="highshelf",b.frequency.value=3570,b.gain.value=-5.8,g.connect(b),b.connect(v)}else g.connect(v);const x=this.table[p],w=this.random()*x.duration;return{buffer:x,offset:w,filter:g,frequency:g.frequency,pos:v,local:m,level:0}};this.channels={left:i(t,"wind","lowpass",-.92),right:i(t,"wind","lowpass",-.92),collar:i(t),roll:i(o,"white","bandpass",.83),tread:i(o),gravel:i(o,"grains","bandpass",.68),chain:i(o,"pawls","bandpass",.68),hub:i(o,"pawls","highpass",-.64),brake:i(o,"grains","bandpass",1.73),wall:i(o,"white","bandpass",.94),pack:i(o,"white","bandpass",.58),edge:i(o,"grains","bandpass",.56),companion:i(t,"spray","bandpass",.54),swell:i(t,"white","lowpass",-1.21),lip:i(t,"white","bandpass",.59,!0),spray:i(t,"spray","bandpass",.72),wash:i(t)},this.shots=new Set,this.reverb=0,this.on=!1}release(e,t,o){e.source&&(e.gain.setTargetAtTime(0,t,o),e.source.stop(t+o*8),e.level=0,e.source=null)}set(e,t,o,a,n=0,r=1,c=.079,f=-1,l=0){const i=this.channels[e],h=i.pos;if(!(o>(i.source?13e-5:28e-5))){this.release(i,t,c);return}const p=i.source?c:.012;if(!i.source){const d=i.source=this.ctx.createBufferSource(),u=this.ctx.createGain();d.buffer=i.buffer,d.loop=!0,i.rate=d.playbackRate,i.rate.value=i.speed=U(r,.16,3.1),u.gain.value=0,i.gain=u.gain,d.connect(u),u.connect(i.filter),d.start(t,i.offset)}if(fo(i,"level",i.gain,t,o,c,93e-6),fo(i,"hz",i.frequency,t,U(a,45,this.ctx.sampleRate*.43),p,1.5),fo(i,"speed",i.rate,t,U(r,.16,3.1),p,.0028),h.pan){const d=i.local?n/Math.hypot(n,G(1,J(f)),l):U(n,-1,1);fo(i,"x",h.pan,t,d,p,.0102)}else h.positionX&&(fo(i,"x",h.positionX,t,n,p,.091),fo(i,"z",h.positionZ,t,f,p,.091),fo(i,"y",h.positionY,t,l,p,.091))}reflect(e,t){fo(this,"reverb",this.echo,e,t,t?.073:.154,.005)}hit(e,t,o,a,n,r,c=0,f=.006){if(!this.on||o<=0||this.shots.size>=24)return;const l=this.ctx,i=l.createBufferSource(),h=l.createBiquadFilter(),p=l.createGain();i.buffer=this.table[t],h.type="bandpass",h.Q.value=.83,h.frequency.setValueAtTime(a,e),h.frequency.exponentialRampToValueAtTime(n,e+r),p.gain.setValueAtTime(0,e),p.gain.linearRampToValueAtTime(o,e+f),p.gain.exponentialRampToValueAtTime(1e-5,e+r),p.gain.setValueAtTime(0,e+r+.005);const d=kc(l,this.solid,!1);d.pan&&(d.pan.value=U(c,-1,1)),i.connect(h),h.connect(p),p.connect(d),this.shots.add(i),i.onended=()=>this.shots.delete(i),i.start(e,this.random()*(i.buffer.duration-r-.01),r+.006)}level(e,t){this.on&&this.volume===t||((!this.on||this.volume===0)&&this.master.gain.cancelScheduledValues(e),this.on=!0,this.volume=t,this.master.gain.setTargetAtTime(t,e,t===0?.024:.067),t===0&&this.master.gain.setValueAtTime(0,e+.23))}quiet(e){if(!this.on)return;this.on=!1;const t=this.master.gain;t.cancelScheduledValues(e),t.setTargetAtTime(0,e,.006),t.setValueAtTime(0,e+.067),this.echo.setTargetAtTime(0,e,.015),this.reverb=0;for(const o of Object.values(this.channels))this.release(o,e,.013);for(const o of this.shots)o.stop(e+.069);this.shots.clear()}}const Le=(s,e=0)=>Number.isFinite(s)?s:e;function np(s,e,t,o,a,n,r,c,f,l){if(!n&&!r){for(const z of["swell","lip","spray","wash"])s.set(z,e,0);return}const i=Lt(o,t),h=Lt(o+12,t),p=Lt(o-10,t),d=Po(i,a),u=i.front+i.width*S(i.span)+i.shift*(1-P(i.span))-a,m=i.tide+i.radius*(1-P(i.span))-d.y-1.51,g=(p.crash-h.crash)*4.2-1.16,v=1-D(1.7,9.5,Math.hypot(u,m,g)),x=i.curl*.27+i.fall*.38+i.crash*.35,w=i.crash*(.59+.41*v),b=U(u*.157,-.82,.82),y=.51+.48*te(t*.42+o*.019,578),k=S(o*.253-t*2.34);return s.set("swell",e,n*(.112+.178*x+.091*w)+r*.041*y,118+98*x+69*w,n*(b*.29-.12)+r*.47,.91+.127*y,.167),s.set("lip",e,n*(.039+.087*x+.093*w)*(.63+.57*v),466+638*i.curl+646*w,u,1+.071*k,.087,g,m),s.set("spray",e,n*(1-l)*(.055+.142*w+.052*f)*c,2470+987*w+411*k,b*.44+.32*S(t*2.39+o*.116),.82+.29*c,.052),s.set("wash",e,n*(.023+.041*p.crash+.033*h.crash)+r*.026*y,405+350*y+314*h.crash,n*(-.38-.25*p.crash)+r*.69,.87+.17*y,.205),{hit:w,side:b}}class rp{constructor(e=null){this.ctx=e,this.owned=!e,this.enabled=!0,this.paused=!0,this.events=new Set,this.last=-1}get active(){return this.enabled}set active(e){this.enabled=!!e,this.enabled||this.stop()}unlock(){if(this.enabled){clearTimeout(this.release);try{if(!this.ctx||this.ctx.state==="closed"){const t=globalThis.AudioContext||globalThis.webkitAudioContext;if(!t||!this.owned)return;this.ctx=new t,this.fx=null}const e=this.ctx;this.owned&&e.resume()?.catch(()=>{}),this.fx??=new ap(e),this.paused=!1}catch{const e=this.ctx;if(this.paused=!0,this.owned){this.ctx=null,this.fx=null;try{e?.close?.()?.catch(()=>{})}catch{}}}}}stop(){if(this.paused)return;this.paused=!0,this.last=-1,this.events.clear();const e=this.ctx;!e||e.state==="closed"||(this.fx.quiet(e.currentTime),this.owned&&(this.release=setTimeout(()=>{if(this.paused&&this.ctx===e&&e.state==="running")try{e.suspend()?.catch(()=>{})}catch{}},115)))}accent(e){!this.paused&&this.enabled&&["jump","land","surge","gate","world"].includes(e)&&this.events.add(e)}update(e,t=e.time,o=0){const a=this.ctx;if(!a||!this.enabled||this.paused||!this.fx||this.owned&&a.state!=="running")return;const n=this.owned?a.currentTime:G(a.currentTime,Le(o)),r=n-this.last,c=this.fx,f=this.events,l=U(Le(e.speed),0,44);if(l<.051){c.quiet(n),f.clear(),this.last=-1;return}if(r>=0&&r<.029&&!f.size)return;const i=e.r,h=e.route,p=Le(e.s),d=Le(e.lane),u=Le(t,n),m=Math.floor(p/36)!==Math.floor(this.station/36),g=this.last<0||r>.41||r<0||f.has("world")||h!==this.route||i.line!==this.line||J(p-this.station)>G(2.3,r*l*1.9+1);this.last=n,this.station=p,this.route=h,this.line=i.line;const v=U(Le(i.surf)),x=U(Le(i.air)),w=U(1-v-x),b=Le(i.gallery),y=b>1,k=b>0,z=+!!((h?.snow||i.snow)&&!k),M=+!!e.powder,C=U(Le(i.trail))*(1-z),R=D(.002,.142,Le(e.flying)),A=w*(1-R),F=U(l/18,0,1.59),T=F**.78,V=U(Le(e.steer)/4.35,-1,1),L=U(Le(e.lean)*1.92,-1,1),N=U(-L*.85+V*.24,-1,1),Q=U(J(L)*.76+.26*J(V)+.31*J(Le(i.bank))),Y=e.braking?1:0,I=U(Le(e.rpm),0,220),_=D(3,67,Le(e.watts)),$=U(G(Le(e.lift),Le(e.fade)));c.level(n,.79*D(0,1.22,l)*(1-.83*$));const ee=.68+.43*te(u*.77+p*.028,1384)+.28*te(u*3.5+p*.067,573),O=U((te(u*.43+p*.0091,37)-.5)*1.01+N*.59,-.9,.9),X=(y?.26:k?.43:1)*(e.draft?.83:1)*(1-.31*v),se=.179*F*ee*X*(1+.19*x+.073*R),ie=111+251*F+94*x+51*R,ue=k&&!y?1-D(.19,1.44,J(re(p+3,6)-3)):0;c.set("left",n,se*(1-.32*O)*(1-.34*ue),ie*(1-.2*O),-.83,.89+.12*ee,.071),c.set("right",n,se*(1+.32*O),ie*(1+.2*O),.83,1.13-.135*ee,.071),c.set("collar",n,se*(.093+.038*Q+.044*x),940+1120*F,-O*.68,.88+.19*ee,.084);const me=.56+.58*te(p*.146,7)+.22*te(p*.51,167),Ee=A*(1-z)*T,Je=w*(z?e.alpine?.51:.083:1),He=G(0,l-I*.16),tt=D(.54,4.2,He)*(1-.93*_),Ge=Je*tt*T,rt=Je*_*D(2,38,I);c.set("hub",n,Ge*.153,1090+202*F,.17,.15+.106*He,.049),c.set("chain",n,rt*(.067+.018*P(2*Le(e.crank))),1450+I*8,.32,I*.0071,.069),c.set("roll",n,Ee*me*(.107+.052*C),237+244*F,N*.21,.57+.46*F),c.set("tread",n,Ee*(.019+.021*Q+.009*Y),1275+986*F,N*.42,.69+.38*F,.056),c.set("gravel",n,Ee*me*(.018+.127*C),912+709*F,-N*.34,.37+.65*F,.045),c.set("brake",n,A*T*Y*(z?.024:.131),812+681*F+153*me,N*.17,.81+.27*F,.045),c.reflect(n,y?1.09:k?.728:0),c.set("wall",n,T*(y?.089:k?.033+.071*ue:0),199+103*F+185*ue,y?.04:.43-1.15*ue,.98,.035);const ht=U(Q+.39*Y+.061*J(S(p*.122))),Ft=z*A*T;c.set("pack",n,Ft*(.117+.14*ht)*me,205+182*F+137*ht,N*.32,.82+.35*F,.067),c.set("edge",n,Ft*(.041+.131*ht+.017*M),1040+864*ht+272*F,-N*.68,.63+.417*F,.047);const Ts=e.guide,ha=Le(Ts?.s)-p,o1=(e.companion!==!1&&Ts&&ha>1.64&&ha<16?1-D(3,16,ha):0)*T*(1-D(0,.17,Le(Ts?.flying)))*(1-x),ii=Le(Ts?.lane)-d;c.set("companion",n,o1*(.019+.016*v+z*(.038+.087*J(Le(Ts?.lean)))),z?1703:v?1260:864,ii/Math.hypot(ii,ha*.56,1),.86+.22*F,.096);const s1=e.mountain?0:w*(1-D(3,128,Le(i.y))),As=np(c,n,u,p,d,v,s1,T,Q,R);if(!g){const Ho=N*.38;if(k&&m&&l>3&&(c.hit(n,"white",.163*T,474,109,.195,.09,.003),c.hit(n+1.095/l,"white",.118*T,359,84,.192,-.08,.004)),f.has("jump")&&c.hit(n,"grains",.152,1063,194,.255,Ho),f.has("land")||this.inAir&&!e.flying){const Sn=U(.51+this.descent*.051,.5,1.47);c.hit(n,"white",.47*Sn,450,97,.255,Ho,.004),c.hit(n+.038,"white",.24*Sn,213,68,.32,-Ho,.009),c.hit(n,"grains",(.253+z*.096+v*.14)*Sn,2620,417,.56,-Ho,.019)}f.has("gate")&&c.hit(n,"white",.083,2750,572,.31,Ho,.061),f.has("surge")&&c.hit(n,"white",.19,475,1183,.87,-Ho,.176),As&&v>.8&&As.hit>.43&&this.hit<=.43&&(c.hit(n,"white",.26,525,118,.82,As.side,.042),c.hit(n+.083,"spray",.27,2390,619,.97,As.side,.058)),Ge>.16&&this.free<=.16&&F>.27&&c.hit(n,"pawls",.19,2715,918,.146,.23,.004)}this.hit=As?.hit||0,this.free=Ge,this.inAir=!!e.flying,this.descent=G(0,-Le(e.flyV)),f.clear()}}const fe=s=>document.getElementById(s),yn=fe("ride"),It=fe("ui"),oo=document.createElement("div");It.after(oo);const ae={language:"en",quality:4,pov:0,alpinePov:1,sound:!0,reference:165,assist:!0,companion:!0,collect:!1,reduced:matchMedia("(prefers-reduced-motion: reduce)").matches};try{const s=JSON.parse(localStorage.getItem("pelagic.settings.v1")||"{}");for(const e of Object.keys(ae))typeof s[e]==typeof ae[e]&&(ae[e]=s[e])}catch{}ae.reference=U(Math.round(ae.reference),30,550);ae.quality=U(Math.round(ae.quality),0,4);ae.alpinePov=U(Math.round(ae.alpinePov),0,2);ae.pov=U(Math.round(ae.pov),0,2);const bs=new URLSearchParams(location.search);["ko","en"].includes(bs.get("lang"))&&(ae.language=bs.get("lang"));let E=ae.language==="ko"?wt:ei;const Ll=()=>"https://keeneye7.github.io/"+(E===wt?"?lang=ko":"");function Il(){document.documentElement.lang=E===wt?"ko":"en",document.title="Pelagic · "+E.name,yn.setAttribute("aria-label",E.name)}function jl(s){if(ae.language=s==="ko"?"ko":"en",E=ae.language==="ko"?wt:ei,bs.has("lang")){bs.set("lang",ae.language);const e=new URL(location.href);e.searchParams.set("lang",ae.language);try{history.replaceState(history.state,"",e)}catch{}}Il()}Il();const Ql=[146,406,765,17340,24638,518,518,81,476,7214,17340];let we=Math.max(0,At.indexOf(bs.get("route")||"tour"));const pe=new v3,ft=new rp;let j,ge=!1,pt,De="loading",Ae="",ti="",eo=0,$n=-.2,Pr=156,qt=156,ys=0,Gl=0,Ol=0,Vo=!1,kn="",Jo=!1;const no=new x3;let Ea=0,xo=null,We=null,No="",er=-100,ta=0;const xt=new Set,oa=new Map,ct=()=>De==="home",Ur=s=>[...s>=3600?[Math.floor(s/3600)]:[],Math.floor(s/60)%60,Math.floor(s)%60].map(e=>String(e).padStart(2,"0")).join(":"),Er=s=>s.toFixed(2),ip=s=>String(s).replace(/[&<>"']/g,e=>"&#"+e.charCodeAt(0)+";"),oe=new tp(s=>{if(Jo){if(ge&&De==="ride"){if(s.state==="lost"){Rt("disconnected");return}if(s.control?.state==="failed"&&(ms(s.control.reason==="release"?E.unconfirmed:E.simFail,9),s.control.reason==="release")){Rt("unconfirmed");return}}Ae==="device"||Ae==="pause"||Ae==="summary"?Xe(Ae):ct()&&!Ae&&Go()}});function mn(){try{localStorage.setItem("pelagic.settings.v1",JSON.stringify(ae))}catch{}}function Qo(){pe.reduced=ae.reduced,pe.companion=ae.companion,pe.effects.collect=ae.collect,pe.pov=j.startView??(j.alpine||j.powder?ae.alpinePov:ae.pov),j.assist=ae.assist,j.reference=ae.reference,j.collect=ae.collect,j.companion=ae.companion,ft.active=ae.sound,ae.sound||ft.stop();const s=ae.quality===4?no.level:ae.quality;pe.level!==s&&(pe.level=s,pe.resize())}function cp(){return Te("sound",ae.sound?E.soundOff:E.soundOn,ae.sound?"sound":"mute")}function oi(s=we){if(s===10)return new Ms("voyage");if(s<5)return null;if(s===9)return pe.powder.route.storm=!0,pe.powder.route;if(s>=7)return new Or(s===8);const e=pe.alps.route;return e.snow=s===6,e}function Wl(){const s=We?.s??Ql[we];j=We&&we===10?si():Tr(new ca({mode:At[we],reference:ae.reference,start:s,route:oi()}),We),We&&(pe.clock=We.clock),j.crank=1.21,j.guide.s=s+17,Qo(),pe.render(j,0,!0),pe.preload(we===10&&!We?new Ms("voyage"):null,0)}function Xa(){return oe.releaseIssue||oe.control?.reason==="release"?'<p class="attention" role="alert">'+E.unconfirmed+"</p>":oe.control?.state==="stopping"?'<p class="attention" role="status">'+E.returning+"</p>":""}function Yl(s){return s.index!==void 0?Vl[s.index][+(E!==wt)]:E.modes[At.indexOf(s.mode)]+(s.mode==="tour"?"  ·  "+(s.leg+1)+"/7":"")}function Go(){It.innerHTML=E3(E,we,oe.connected,cp()+Te("fullscreen",E.full,"full")+Te("options",E.settings,"tuning"),We?Yl(We):"")+Xa()}function sa(){We&&We.mode!==At[we]&&(We=null),De="home",ge=!1,Ds(),ft.stop(),Vo=!1,Wl(),Go()}function so(){if(It.innerHTML=V3(E,ge,Te("camera",E.view+" (C)","view")+(j.mountain?Te("season",(j.powder?E.skyChange:E.weather)+" (V)",(j.powder?j.route.storm:j.route.snow)?"sun":"snow"):Te("season",E.lightMode+" (V)",j.skyMode===1?"sky":"sun"))+(we===0||j.tour||j.mountain?Te("skip",E.next+" (N)","nextLeg"):"")+Te("sound",ae.sound?E.soundOff:E.soundOn,ae.sound?"sound":"mute")+Te("pause",E.pause+" (Esc)","pause"),j.mountain),j.mountain){let s="";const e=j.route.axis(0,2),t=j.route.axis(j.route.length,2);j.profileY=o=>3+31*U((e-o)/Math.max(e-t,1));for(let o=0;o<=156;o++){const a=j.route.axis(o/156*j.route.length,2);s+=o+","+j.profileY(a).toFixed(1)+" "}fe("profile").innerHTML='<svg viewBox="-2 -2 160 41" width="151" height="36"><polygon fill="#ffffff26" points="0,37 '+s+'156,37"/><polyline fill="none" stroke="#d9f3ff" stroke-width="1.6" points="'+s+'"/><circle id="station" cx="1" cy="2" r="3.2" fill="#fd7943" stroke="white" stroke-width="1.5"/></svg>'}fe("hud").classList.toggle("hidden",Vo),fe("hud").classList.toggle("minimal",!ae.collect||j.mountain),fe("hints").style.opacity=0,ai()}function la(){xt.clear(),oa.clear(),clearInterval(ta),ta=0}function si(){no.reset();const s={reference:ae.reference,assist:ae.assist};return Tr(we===10?new L3({pass:pe.alps.route,powder:pe.powder.route},s):new ca({...s,mode:At[we],start:we===9?bs.get("start")==="summit"?0:7174:we>=5?0:Ql[we],route:oi()}),We)}function Vr(){if(ge=oe.connected,ge&&!oe.read().valid){Xe("device");return}if(oe.state==="connecting"||oe.state==="scanning"){Xe("device");return}la(),Ds(),De="ride",Vo=!1,eo=0,qt=156,kn="",Pr=qt,j=si(),We&&(pe.clock=We.clock),j.crank=1.21,Qo(),ft.unlock(),so(),ge&&oe.control?.start(),ms(ge&&!j.launched&&!oe.read().watts?E.zero:j.tour?E.tourHelp:j.powder?E.snowHelp:j.mountain?E.advice:ge?E.tips:E.reminder+"  ·  C "+E.hint+"  ·  Esc "+E.pause,7),ys=performance.now()}function ms(s,e=3.8){const t=fe("hints");t&&(t.textContent=s,t.style.opacity="1",Ol=eo+e)}function Fo(s,e=1.5){fe("moment")&&(fe("moment").textContent=s,Gl=eo+e)}function Rt(s=""){De==="ride"&&(ft.stop(),De="paused",kn=s,No="",la(),ge&&(s==="stale"&&!oe.read().valid?oe.control?.disable():oe.control?.stop()),Xe("pause"))}function ql(){if(no.restart(),ge&&!oe.read().valid){Xe("device");return}kn="",Ds(),la(),ft.unlock(),De="ride",ys=performance.now(),Vo=!1,so(),ge&&oe.control?.start()}function lp(){const s=document.createElement("a");s.href=URL.createObjectURL(new Blob([j.csv()],{type:"text/csv;charset=utf-8"})),s.download=`pelagic-${ge?"power":"demo"}-${new Date(j.startedAt).toISOString().slice(0,19).replaceAll(":","-")}.csv`,s.click();const e=s.href;setTimeout(()=>URL.revokeObjectURL(e),1500)}function fp(){oe.control?.disable(),pt=j.stats,De="summary",It.replaceChildren(),ft.stop(),Xe("summary")}function Nr(s){const e=j.mountain?"":Va[s]?.[E===wt?"ko":"en"];return j.tour?j.leg+1+"/7  ·  "+(j.powder?E.modes[9]:j.extreme?E.modes[j.route.snow?8:7]:j.alpine?E.modes[j.route.snow?6:5]:e):j.powder?E.snowLegs[s%4]+"  ·  "+(1+Math.floor(s/4))+"/3":j.mountain?(j.extreme?E.xtLegs:E.legs)[s]:e}function ai(){const s=ge?oe.read():null,e=ge?s.watts:qt;if(fe("watts").textContent=ge&&!s.valid?"—":Math.round(e),fe("speed").textContent=(j.speed*3.6).toFixed(1),fe("rpm").textContent=ge?s.cadence===null?"—":Math.round(s.cadence):Math.round(j.rpm),fe("km").textContent=Er(j.distance/1e3),fe("watch").textContent=Ur(j.time),fe("leg").textContent=Nr(j.r.ch),j.mountain){const a=j.r;fe("grade").textContent=(a.grade>0?"+":"")+a.grade.toFixed(1)+"%",fe("alt").textContent=Math.round(a.altitude??a.y+2e3).toLocaleString(),fe("station").setAttribute("cx",156*a.p/j.route.length),fe("station").setAttribute("cy",j.profileY(a.altitude??a.y+2e3)),fe("status").textContent=xt.has("brake")?E.brake:j.braking?E.ease:j.draft?E.slip:""}fe("effort").style.transform=`scaleX(${U(e/(ae.reference*1.6))})`,fe("effort").style.background=e<ae.reference?"var(--mint)":e>1.34*ae.reference?"#fd6633":"#ffdd87",fe("source").textContent=ge?s.valid?(oe.device?.name||"BLE")+" · "+s.source:E.lost:E.demo+" · "+E.ql[pe.level],fe("source").parentNode.classList.toggle("fault",ge&&!s.valid);const t=ge?oe.control:null,o=fe("release");o.hidden=!t||t.state==="off",o.hidden||(o.dataset.state=t.state,o.textContent=t.state==="starting"?E.ftStart:t.state==="stopping"?E.returning:t.state==="failed"?t.reason==="release"?E.unconfirmed:E.simFail:"SIM "+t.sent.grade.toFixed(2)+"%  ·  "+E.offNow+" (R)",o.disabled=!t.busy,t.state==="stopping"&&t.enabled&&(o.textContent+="  ·  "+E.offNow+" (R)")),fe("combo").textContent=j.combo?"×"+Math.min(j.combo,5):"",fe("score").textContent=j.points.toLocaleString(),eo>Ol&&(fe("hints").style.opacity="0"),fe("moment").style.opacity=eo<Gl?"1":"0",fe("charge").style.transform=`scaleX(${j.boost?j.boost/3.25:j.energy})`}function $t(s,e,t){return`<label class="row"><span>${s}${e?"<small>"+e+"</small>":""}</span>${t}</label>`}function Sc(s,e,t,o=ae[e]){return $t(s,"",`<select data-option="${e}">${t.map((a,n)=>`<option value="${n}" ${o===n?"selected":""}>${a}</option>`).join("")}</select>`)}function Vs(s,e){return $t(e,"",`<input type="checkbox" data-option="${s}" ${ae[s]?"checked":""}>`)}const Ie=(s,e,t="",o="secondary")=>Te(s,e,t,o,e);function Jl(){const s=oe.read(),e=ip(oe.device?.name||E.device),t=oe.reason||oe.state,o=oe.connected?s.valid?E.ready:s.age>5200?E.stale:E.waiting:E[t]||"";return`<strong>${e}</strong><div class="live">${s.valid?Math.round(s.watts):"—"} <small>W</small>
    ${s.cadence===null?"—":Math.round(s.cadence)} <small>RPM</small></div>
    <small class="${s.valid?"":"caution"}">${o} ${s.valid?s.source:""}</small>`}function hp(){if(!oe.connected)return"";const s=oe.control;if(!s)return"<p><small>"+E.readOnly+" · "+E.noSim+"</small></p>";const e=s.busy||s.reason==="release",t=s.state==="failed"?s.reason==="release"?E.unconfirmed:E.simFail:"";return'<div class="ftms">'+$t(E.slope+" · FTMS",e?E.returning:"",`<input type="checkbox" data-sim="active" ${s.enabled?"checked":""} ${e?"disabled":""}>`)+(t?'<p class="caution">'+t+"</p>":"")+(s.enabled?$t(E.strength,"",`<select data-sim="strength" ${e?"disabled":""}>`+[10,20,30,50,75,100].map(o=>`<option value="${o}" ${Math.round(s.strength*100)===o?"selected":""}>${o}%</option>`).join("")+"</select>")+'<div class="safety">'+E.safety+"<span>"+E.limits+"</span></div>":"")+"</div>"}async function Hl(){const s=oe.control;!ge||!s||!(s.enabled||s.busy)||(ms(E.returning,5),await s.disable(),!(!ge||s!==oe.control||De!=="ride")&&(s.state==="off"?ms(E.released,3.2):s.reason==="release"&&ms(E.unconfirmed,9)))}function Ds(){oo.replaceChildren(),Ae="",ti="",It.inert=!1}function ni(){if(Ae==="summary"){sa();return}if(Ae==="pause"){!ge||oe.read().valid?ql():Xe("device");return}if(De==="paused"){Xe("pause");return}if(ti==="options"&&Ae==="help"){Xe("options");return}Ds(),ct()&&Go()}function Xe(s){const e=s===Ae;e||(ti=Ae),Ae=s,It.inert=!0;let t,o="";if(Ae==="options")t=E.settings,o=Sc(E.quality,"quality",E.ql)+Sc(E.camera,j.alpine||j.powder?"alpinePov":"pov",E.views,pe.pov)+$t(E.ref+" (W)",E.refHint,`<input type="number" min="30" max="550" step="5" value="${ae.reference}" data-option="reference">`)+Vs("assist",E.assist)+Vs("companion",E.friend)+(j.mountain?"":Vs("collect",E.rings))+Vs("reduced",E.screen)+Vs("sound",E.sound)+$t(E.lang,"",`<select data-option="language"><option value="en" ${E===ei?"selected":""}>English</option><option value="ko" ${E===wt?"selected":""}>한국어</option></select>`)+Ie("close",E.back,"right","primary")+Ie("help",E.help,"help","back");else if(Ae==="routes"){t=De==="paused"?E.changeCourse:E.select;const r=ct()?Rr():null;o=r?'<div class="stored">'+Te("restorePoint",E.restore,"pin","stored-start",E.restore+" · "+Yl(r))+Te("forgetPoint",E.forget,"trash","tiny")+"</div>":"",No==="failed"&&(o+="<small>"+E.noStorage+"</small>"),o+=U3(E,we)}else if(Ae==="help")t=E.help,o="<p>"+(we===10?E.tourHelp:j.mountain?E.descent:E.tips)+"</p><p>"+(j.powder?E.snowHelp:j.mountain?E.descendHelp:E.auto)+"</p><p>"+E.sceneTap+(ge?"":" "+E.powerTap)+"</p>"+$t(j.powder?E.skyChange:j.mountain?E.weather:E.lightMode,"","<kbd>V</kbd>")+E.keys.map((r,c)=>c===0&&ge||c===4&&we!==0&&we!==10&&!j.mountain?"":$t(c===2&&j.mountain?E.brake:r,"",`<kbd>${["↑ / ↓","← / →","Space","C","N","H","Esc"][c]}</kbd>`)).join("")+(ge?"":$t(E.coastKey,"","<kbd>0</kbd>"))+Ie("close",E.back,"right","primary")+`<div class="info-links"><a href="${jt("credits.html")}${E===wt?"#ko":""}" target="_blank" rel="noopener">${E.credits} ↗</a><a href="${Ll()}" rel="noopener noreferrer" target="_blank">${E.notes} ↗</a><a href="https://github.com/keeneye7/pelagic" rel="noopener noreferrer" target="_blank">${E.readCode} ↗</a></div>`;else if(Ae==="device"){t=E.pair;const r=oe.state==="scanning"||oe.state==="connecting";o=(oe.releaseIssue?Xa():"")+`<div class="note" id="tracker">${Jl()}</div>`+(oe.bt&&!oe.connected?"<p>"+E.pairing+"</p>":"")+hp(),r?o+=`<small>${E[oe.state]}</small>`:oe.bt?(oe.connected&&(o+=Ie(ct()?"go":"resume",ct()?E.go:E.play,"play","primary")),oe.device&&(o+=Ie("reconnect",E.again,"connect",oe.connected?"secondary":"primary")),o+=Ie("pair",oe.device?E.scan:E.connect,"connect",oe.device?"secondary":"primary"),oe.device&&(o+=Ie("disconnect",E.unpair,"","back"))):o+="<p>"+E.unsupported+"</p>",!oe.connected&&!r&&ct()&&(o+=Ie("demo",E.test,"play","secondary"))}else if(Ae==="pause"){t=E.paused;const r=ge&&!oe.read().valid;ge&&(o+=Xa()),r&&(o+=`<p class="note">${E[kn]||E.stale}</p>`),o+=`<div class="record"><div><small>${E.distance}</small><b>${Er(j.distance/1e3)}</b>km</div><div><small>${E.elapsed}</small><b>${Ur(j.time)}</b></div></div>`,o+=r?Ie("device",E.again,"connect","primary"):Ie("resume",E.play,"play","primary"),o+=`<div class="pausebar">${Ie("options",E.settings,"tuning")+Ie("help",E.help,"help")}</div>`+(ge&&!r?Ie("device",E.source,"connect"):"")+Ie("routes",E.changeCourse,"journey")+'<div class="pausebar">'+Ie("setPoint",Rr()?E.replace:E.pin,"pin")+Ie("fullscreen",E.full,"full")+'</div><small class="store-hint" role="status">'+(No==="failed"?E.noStorage:No==="saved"?E.stored:E.pinInfo)+"</small>"+Ie("finish",E.end,"","back")}else if(Ae==="summary"){t=E.stats;const r=[[E.distance,Er(pt.distance/1e3),"km"],[E.elapsed,Ur(pt.time),""],[E.avg,pt.avgPower,"W"],[E.peak,pt.maxPower,"W"],...j.mountain||j.tour?[[E.fastest,pt.topSpeed.toFixed(1),"km/h"],[E.drop,Math.round(pt.drop),"m"],j.tour?[E.boosts,pt.bursts,""]:[E.alt,Math.round(j.r.altitude??j.r.y+2e3),"m"]]:[[E.count,pt.gates,""],[E.best,pt.best,""],[E.boosts,pt.bursts,""]],[E.effort,pt.kj.toFixed(1),"kJ"]];o=Xa()+`<p>${j.mixed?E.mixed:E.modes[we]} · ${ge?"BLE":E.simulation} · ${j.mountain||j.tour?"© swisstopo":pt.points.toLocaleString()+" PTS"}</p>
      <div class="record">${r.map(([c,f,l])=>`<div><small>${c}</small><b>${f}</b>${l}</div>`).join("")}</div>`+Ie("save",E.save,"download")+Ie("home",E.home,"right","primary")}const a=oo.querySelector(".panel")?.scrollTop||0;oo.innerHTML=N3(t,E,o);const n=oo.querySelector(".panel");Ae==="routes"&&n.classList.add("atlas"),n.scrollTop=e&&Ae!=="routes"?a:0,n.querySelector("button")?.focus({preventScroll:!0})}async function ri(s=we){if(s===10){const[e,t]=await Promise.all([pe.mountains(),pe.snowField(),ir()]);for(const o of[e,t,new Or,new Ms("voyage")]){const a=new ca({route:o,start:o.powder?7174:0});pe.render(a,0,!0)}}else s===9?await pe.snowField():s>=7?await ir():s>=5&&await pe.mountains()}async function dp(){if(!(De!=="home"||Ae||oe.control?.busy)){De="loading",It.innerHTML='<div class="loading">'+E.geo+"</div>",ft.unlock();try{if(we!==10&&await ri(10),!Jo)return;no.reset(),xo=new B3({g:pe,aud:ft,t:E,ui:It,budget:no,auto:ae.quality===4,course:s=>oi(At.indexOf(s)),done:s=>{xo=null,s&&(We=s,we=At.indexOf(s.mode)),sa()}}),ys=performance.now(),De="preview"}catch(s){fa(s)}}}async function js(s,e=null){const t=De==="paused"&&Ae==="routes";if(!(De!=="home"&&!t)){if(t&&s===we){Xe("pause");return}if(We=e,No="",we=(s+At.length)%At.length,Ds(),we>=7||we>=5&&!pe.alps){De="loading",It.innerHTML='<div class="loading">'+E.geo+"</div>";try{await ri()}catch(o){fa(o);return}De="home"}t?(j=si().continueFrom(j),De="paused",Qo(),so(),pe.render(j,0,!1),Xe("pause")):(Wl(),Go())}}function Zl(){if(De==="ride"){if(!j.mountain){j.skyMode=((j.skyMode||0)+1)%E.skyOptions.length,so(),Fo(E.skyOptions[j.skyMode],2);return}if(j.powder){j.route.storm=!j.route.storm,so(),Fo(j.route.storm?E.blizzard:E.bluebird);return}j.tour?j.route.snow=!j.route.snow:(we=we%2?we+1:we-1,j.route.snow=we%2===0),so(),Fo(E.modes[(j.extreme?7:5)+Number(j.route.snow)])}}function aa(s){ge||(qt=U(qt+s,0,900))}function Kl(){delete j.startView;const s=j.alpine||j.powder?"alpinePov":"pov";ae[s]=(pe.pov+1)%3,pe.pov=ae[s],mn(),ms(E.views[pe.pov],1.2)}function Xl(){(we===0||j.tour||j.mountain)&&j.skip()}function Br(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch(()=>{})}function _l(){De!=="ride"||Ae||(Vo=!Vo,fe("hud").classList.toggle("hidden",Vo))}function $l(){ge||De!=="ride"||Ae||(qt?(Pr=qt,qt=0):qt=Pr||156,ai())}function e1(s){if(De==="preview"&&s!=="fullscreen"){xo.action(s);return}if(s==="language"&&ct()){jl(E===wt?"en":"ko"),mn(),Go(),It.querySelector('[data-action="language"]')?.focus({preventScroll:!0});return}if(s==="preview"){dp();return}if(s==="clearStart"){We=null,sa();return}if(s==="setPoint"&&Ae==="pause"){const e=y3(j,At[we],pe.pov,pe.clock);No=vc(e)?"saved":"failed",Xe("pause");return}if(s==="restorePoint"&&ct()){const e=Rr();e?js(At.indexOf(e.mode),e):Xe("routes");return}if(s==="forgetPoint"&&ct()){No=vc(null)?"":"failed",Xe("routes");return}if(s.startsWith("route")&&s!=="routes"){js(Number(s.slice(5)));return}switch(s){case"go":Vr();break;case"demo":oe.disconnect(),Vr();break;case"next":js(we+1);break;case"prev":js(we-1);break;case"device":case"routes":case"help":case"options":Xe(s);break;case"pair":case"reconnect":oe.connect(s==="reconnect");break;case"disconnect":oe.disconnect();break;case"release":Hl();break;case"pause":Rt();break;case"resume":ql();break;case"finish":fp();break;case"save":lp();break;case"home":sa();break;case"close":ni();break;case"camera":Kl();break;case"coast":$l();break;case"skip":Xl();break;case"jump":j.jump();break;case"season":Zl();break;case"fullscreen":Br();break;case"sound":ae.sound=!ae.sound,Qo(),mn(),De==="ride"?(ft.unlock(),so()):Go();break;case"reload":location.reload();break}}document.addEventListener("click",s=>{const e=s.target.closest("[data-action]");if(e){const t=e.dataset.action;e.classList.contains("hold")?s.detail||aa(t==="up"?15:t==="down"?-15:0):e1(t),e.isConnected&&s.detail&&e.blur()}else s.target.classList.contains("veil")?ni():s.target===yn&&!oa.size&&(De==="preview"?xo.hide():_l())});oo.addEventListener("change",s=>{const e=s.target,t=e.dataset.option;if(e.dataset.sim&&oe.control&&!oe.control.busy){e.dataset.sim==="active"&&(oe.control.enabled=e.checked),e.dataset.sim==="strength"&&(oe.control.strength=U(Number(e.value)*.01,.1,1)),Xe("device");return}t&&(t==="language"?(jl(e.value),Xe("options")):t==="reference"?(ae[t]=U(Math.round(e.valueAsNumber||165),30,550),e.value=ae[t]):ae[t]=e.type==="checkbox"?e.checked:Number(e.value),t==="quality"&&no.reset(),(t==="pov"||t==="alpinePov")&&(delete j.startView,We&&(We.pov=ae[t])),mn(),Qo(),ct()?Go():De==="paused"&&so(),pe.render(j,0,ct()))});document.addEventListener("pointerdown",s=>{const e=s.target.closest(".hold");if(!e||De!=="ride")return;s.preventDefault(),e.setPointerCapture(s.pointerId);const t=e.dataset.action;if(oa.set(s.pointerId,t),xt.add(t),["up","down"].includes(t)){const o=t==="up"?15:-15;aa(o),clearInterval(ta),ta=setInterval(()=>aa(o),145)}});function pp(s){const e=oa.get(s.pointerId);e&&(xt.delete(e),oa.delete(s.pointerId),(e==="up"||e==="down")&&clearInterval(ta))}for(const s of["pointerup","pointercancel","lostpointercapture"])document.addEventListener(s,pp);addEventListener("keydown",s=>{if(!Jo||s.metaKey||s.altKey||s.ctrlKey)return;const e=s.code;if(De==="preview"){e==="KeyF"&&!s.repeat?Br():xo.key(s);return}if(e==="KeyR"&&ge&&!s.repeat){Hl();return}if(e==="Escape"&&!s.repeat){s.preventDefault(),Ae?ni():Rt();return}if(Ae){if(e==="Tab"){const t=oo.querySelectorAll("button:not([disabled]),input,select,a[href]"),o=t[0],a=t[t.length-1];document.activeElement===(s.shiftKey?o:a)&&(s.preventDefault(),(s.shiftKey?a:o).focus())}return}if(e==="KeyF"&&!s.repeat){Br();return}if(ct()){["ArrowLeft","ArrowRight"].includes(e)&&!s.repeat&&js(we+(e==="ArrowRight"?1:-1)),e==="Enter"&&s.target.tagName!=="BUTTON"&&Vr();return}De==="ride"&&((e==="Space"||e==="Enter")&&s.target.tagName==="BUTTON"||(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e)&&s.preventDefault(),(e==="ArrowUp"||e==="KeyW")&&aa(15),(e==="ArrowDown"||e==="KeyS")&&aa(-15),!s.repeat&&((e==="ArrowLeft"||e==="KeyA")&&xt.add("left"),(e==="ArrowRight"||e==="KeyD")&&xt.add("right"),e==="Space"&&(j.mountain?xt.add("brake"):j.jump()),(e==="Digit0"||e==="Numpad0")&&$l(),e==="KeyV"&&Zl(),e==="KeyC"&&Kl(),e==="KeyN"&&Xl(),e==="KeyM"&&e1("sound"),e==="KeyP"&&Rt(),e==="KeyH"&&_l())))});addEventListener("keyup",s=>{s.code==="Space"&&xt.delete("brake"),(s.code==="ArrowLeft"||s.code==="KeyA")&&xt.delete("left"),(s.code==="ArrowRight"||s.code==="KeyD")&&xt.delete("right")});document.addEventListener("visibilitychange",()=>{document.hidden?(la(),Rt(),xo?.pause(!0)):ys=performance.now()});addEventListener("blur",()=>{la(),ge&&oe.control?.busy&&Rt()});addEventListener("pagehide",()=>{Rt(),ft.stop(),oe.disconnect()});addEventListener("resize",()=>{Jo&&(no.reset(),pe.resize(),pe.render(xo?.ride??j,0,ct()))});function up(s){if(ge&&!oe.connected){Rt("disconnected");return}const e=ge?oe.read():{watts:qt,cadence:null};if(ge&&!e.valid){Rt("stale");return}ge&&oe.control?.update(j),eo+=s,j.step(s,{...e,brake:xt.has("brake"),steer:Number(xt.has("right"))-Number(xt.has("left"))});for(const[t,o]of j.events)t==="world"&&(no.reset(),Qo(),so(),Fo(Nr(j.r.ch),2.5)),t==="chapter"&&Fo(Nr(o),2.1),t==="surge"&&Fo(E.surge,1.25),t==="gate"&&ae.collect&&o%5===0&&Fo("×"+o+(E===wt?"  연속":"  CHAIN"),1.22),ft.accent(t);j.events.length=0,(eo-$n>.067||$n>eo)&&(ai(),$n=eo),ft.update(j,pe.clock+s),pe.render(j,s),pe.prepareLeg(j,s),ae.quality===4&&no.sample(s)&&Qo()}function t1(s){if(Jo)try{mp(s)}catch(e){fa(e)}}function mp(s){const e=Math.max(0,(s-ys)*.001);if(ys=s,!document.hidden)if(De==="preview"?xo.tick(e):De==="ride"?e>1?Rt("stale"):up(e):ct()&&!Ae&&!ae.reduced&&s-er>47&&(pe.render(j,Math.min(.1,(s-er)*.001),!0),er=s,pe.staging.step(.05)),Ae==="device"&&s-Ea>250){fe("tracker").innerHTML=Jl();const t=oo.querySelector('[data-action="go"],[data-action="resume"]');t&&(t.disabled=!oe.read().valid),Ea=s}else ge&&Ae==="pause"&&s-Ea>250&&(!!oo.querySelector('[data-action="resume"]')!==oe.read().valid&&Xe("pause"),Ea=s);requestAnimationFrame(t1)}function fa(s){if(Jo=!1,De="error",ft.stop(),oe.disconnect(),Ds(),console.error(s),fe("boot")){fe("boot").querySelector("progress")?.remove(),fe("loadText").textContent=E.failed,fe("assetCount").textContent="",Ks.onProgress=void 0,fe("boot").insertAdjacentHTML("beforeend",Ie("reload",E.reload));return}It.innerHTML=`<div class="loading"><b>PELAGIC</b><p>${E.failed}</p>${j?.time?Ie("save",E.save,"download"):""}${Ie("reload",E.reload)}</div>`}yn.addEventListener("webglcontextlost",s=>{s.preventDefault(),Rt(),fa("WebGL context lost")});async function gp(){fe("loadText").textContent=E.preparing;const s=fe("boot").querySelector("progress"),e=fe("assetCount"),t=fe("readWhileLoading");t.textContent=E.notes+" ↗",t.href=Ll(),s.setAttribute("aria-label",E.preparing);let o=0,a=0;Ks.onProgress=(r,c,f)=>{a=c,s.max=Math.max(1,f-o),s.value=Math.max(0,c-o),e.textContent=s.value+" / "+s.max},await pe.load(yn);let n="";if(pe.ren.debug.onShaderError=(r,c,f,l)=>{n=r.getShaderInfoLog(l)||r.getShaderInfoLog(f)||r.getProgramInfoLog(c),console.error(n)},we>=5&&(o=a,fe("loadText").textContent=E.geo,s.removeAttribute("value"),s.setAttribute("aria-label",E.geo),e.textContent="",await ri()),Ks.onProgress=void 0,Jo=!0,sa(),n)throw Error(n);requestAnimationFrame(t1)}gp().catch(fa);
