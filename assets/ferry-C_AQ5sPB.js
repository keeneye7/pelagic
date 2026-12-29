import{U as Z}from"./three-webgl-4Aedilcn.js";import{K as I}from"./world-BmUi0feM.js";import{cn as H,g as E,cx as J,b1 as Q,af as $,ci as tt,ae as K,ar as O,cD as W,ag as et,cf as ot,ac as st,D as at}from"./three-core-B3m0PQ8P.js";import"./index-BitQQRkq.js";const nt=[[350,552],[502,602],[704,647],[981,708],[1235,747],[1413,776],[1504,794],[1554,811],[1584,842],[1594,887],[1581,925],[1542,955],[1498,961],[1433,958],[1340,948],[1233,933],[953,883],[741,835],[541,797],[304,737],[128,656],[-59,516],[-281,359],[-494,190],[-695,-18],[-876,-282],[-976,-563],[-985,-865],[-970,-1005],[-948,-1078],[-909,-1125],[-851,-1142],[-802,-1126],[-761,-1073],[-727,-1015],[-606,-811],[-465,-585],[-354,-341],[-213,-90],[-85,133],[51,296],[186,447]],G=(P,_,u)=>P+(_-P)*u,R=[-1,1],X=10.65;function it(){const P=new H(nt.map(([o,n])=>new E(o,0,-n)),!0);P.arcLengthDivisions=1160;const _=P.getLength(),u=Math.ceil(_/3.2),g=_/u,q=Array.from({length:u},(o,n)=>P.getPointAt(n/u)),y=q.map((o,n)=>{const a=q[(n+u-1)%u],l=q[(n+1)%u],f=l.x-a.x,h=l.z-a.z,v=1/Math.hypot(f,h),A=((l.z-o.z)*(o.x-a.x)-(l.x-o.x)*(o.z-a.z))/(g*g*g),T=Math.min(X,Math.sqrt(.52/Math.max(Math.abs(A),1e-4)));return{x:o.x,z:o.z,dx:f*v,dz:h*v,bend:A,speed:T}});for(const o of R)for(let n=0;n<u*2;n++){const a=(u+o*(n%u))%u,l=y[a],f=y[(a-o+u)%u].speed;l.speed=Math.min(l.speed,Math.sqrt(f*f+.5*g))}const b=new Float64Array(u+1);for(let o=0;o<u;o++)b[o+1]=b[o]+2*g/(y[o].speed+y[(o+1)%u].speed);const r=b[u];function p(o){const n=o-r*Math.floor(o/r);let a=0,l=u;for(;l>a+1;){const f=a+l>>1;b[f]<n?a=f:l=f}return g*(a+(n-b[a])/(b[l]-b[a]))}function x(o,n){const a=(o-_*Math.floor(o/_))/g,l=Math.floor(a),f=a-l,h=y[l%u],v=y[(l+1)%u];return n.x=G(h.x,v.x,f),n.z=G(h.z,v.z,f),n.dx=G(h.dx,v.dx,f),n.dz=G(h.dz,v.dz,f),n.speed=G(h.speed,v.speed,f),n.bend=G(h.bend,v.bend,f),n}return{station:p,sample:x,period:r,length:_}}function rt(P,_,u,g){const q=new J,y=new I(q,P,_,u);y.animated=!0;const b=([t,e,i])=>[t+20,e+7,i],r=(t,e,i,s="metal")=>y.box(b(t),e,i,0,s),p=(t,e,i,s,d,z="metal")=>y.face(b(t),b(e),b(i),s&&b(s),d,z),x=(t,e,i,s,d=6,z=i,w="metal")=>y.tube(b(t),b(e),i,s,d,z,w),o=(t,e,i,s,d,z="metal")=>y.beam(b(t),b(e),i,s,d,z),n=15264483,a=14146776,l=9871265,f=8883600,h=2173230,v=1520969,A=2639703,T=16766115,M=g?14058557:3772317;function m(t,e,i,s,d){return[[t,-i+.44,s],[t+.48,-i,s],[e-d,-i,s],[e,-i*.59,s],[e,i*.59,s],[e-d,i,s],[t+.48,i,s],[t,i-.44,s]]}function c(t,e,i,s="metal",d=!1){const z=t.length;for(let w=0;w<z;w++){const F=(w+1)%z;p(t[w],t[F],e[F],e[w],i,s)}if(d)for(let w=2;w<z;w++)p(e[0],e[w-1],e[w],null,i,s)}const k=[[-14.52,.91],[-9.1,1.02],[4,1.04],[9.77,.88],[12.83,.6],[14.76,.19]];for(const t of R){const e=t*3.08,i=(F,U)=>[...k.map(([D,N])=>[D,e-N*U,F]),...k.slice().reverse().map(([D,N])=>[D,e+N*U,F])],s=i(-1.36,.52),d=i(.22,.87),z=i(.63,.96),w=i(.79,1);c(s,d,3486775,"dark"),c(d,z,v),c(z,w,M),c(w,i(1.74,1.09),g?v:n,"metal",!0),x([-14.61,e,.21],[-14.94,e,.18],.38,h,8);for(let F=1;F<k.length;F++){const[U,D]=k[F-1],[N,Y]=k[F];o([U,e+t*1.07*D,1.53],[N,e+t*1.07*Y,1.53],.21,.23,h,"dark")}}const L=m(-14.67,14.21,4.18,1.82,4.13);c(m(-14.6,14.12,4.1,1.44,4.04),L,a,"metal",!0),c(m(-14.67,14.2,4.22,1.51,4.07),m(-14.67,14.2,4.22,1.69,4.07),h,"dark");const j=m(-10.86,11.89,3.73,2.59,3.51),V=m(-10.48,9.87,3.44,4.43,2.55);c(m(-11.1,12.32,3.82,1.8,3.6),j,n),c(j,V,A,"glass");for(let t=0;t<j.length;t++)o(j[t],V[t],.18,.16,a);c(V,m(-11.42,10.32,3.88,4.78,2.87),v),c(m(-11.61,10.46,3.94,4.71,2.91),m(-11.58,10.43,3.92,4.96,2.91),n,"metal",!0);for(const t of R){const e=t*3.76;for(let s=0;s<11;s++){const d=-9.38+s*1.58;o([d,e,2.59],[d-.43,t*3.46,4.44],.094,.11,s%3?4412770:n),s%3&&o([d+.11,t*3.53,4.11],[d+1.36,t*3.53,4.11],.06,.069,T,"light")}o([-9.94,e,2.51],[8.51,e,2.51],.16,.18,M),o([-10.05,e,2.18],[9.29,e,2.18],.22,.41,v);for(const s of[-9.09,5.42])r([s,t*3.844,3.03],[1.29,.146,2.44],a),r([s,t*3.931,3.39],[.94,.052,1.42],A,"glass");for(let s=t<0?0:1;s<3;s++){const d=t*s*.735;o([11.92,d,2.59],[9.9,d,4.46],.084,.12,s?l:n)}const i=[[-14.6,t*3.61,1.82],[-11.16,t*4.05,1.82],[9.14,t*4.05,1.82],[13.9,t*2.43,1.82]];for(let s=0;s<i.length;s++){const[d,z,w]=i[s];if(o([d,z,w],[d,z,w+1.02],.11,.1,f),!s)continue;const[F,U]=i[s-1];for(const D of[.52,1.02])o([F,U,w+D],[d,z,w+D],.066,.074,f)}for(const s of[-12.92,11.1])r([s,t*3.43,1.99],[.43,.25,.39],h,"dark");for(const s of[-8.3,-3.7,1.92,6.3,9.1])o([s,t*4,1.78],[s,t*4,2.86],.094,.1,f);o([-12.81,2.91*t,1.89],[-9.49,t*2.91,4.94],.2,.22,n),o([-14.55,t*3.59,2.82],[-14.55,t*.72,2.82],.1,.09,f)}r([-10.96,0,3.1],[.56,2.31,2.41],n);for(const t of R){r([-11.26,t*.531,3.16],[.085,1,2.1],A,"glass"),r([-11.33,t*.16,3.03],[.084,.076,.59],a),r([-13.91,t*2.22,2.14],[.98,1.99,.69],a),r([-13.91,t*2.22,2.53],[1.04,2.09,.16],M),r([-14.65,t*2.24,1.92],[.15,2.84,.48],v),r([-14.72,t*2.96,2.05],[.11,.44,.14],16738128,"light");for(const e of[2.97,3.72])o([-10.95,1.18*t,e],[-10.95,2.9*t,e],.15,.13,f);p([8.81,3.811*t,2.04],[11.62,2.691*t,2.45],[11.6,2.667*t,2.51],[8.81,3.764*t,2.46],M)}o([13.91,-2.44,2.84],[13.91,2.44,2.84],.11,.1,f),r([14.09,0,1.32],[.47,4.85,.77],h,"dark");for(const t of R)r([14.25,t*1.8,1.72],[.71,.44,.86],4212554,"dark");const C=m(2.25,7.11,2.64,5.92,1.2),B=m(2.13,7.61,2.91,7.22,1.51);c(m(1.97,7.01,2.82,4.89,1.19),C,n),c(C,B,2506576,"glass"),c(m(1.68,8.07,3.19,7.19,1.81),m(1.68,8.07,3.19,7.47,1.81),n,"metal",!0);for(let t=0;t<C.length;t++)o(C[t],B[t],.114,.097,a);for(let t=-1;t<=1;t++)o([7.14,.93*t,5.9],[7.65,.99*t,7.25],.11,.1,l);r([4.87,0,7.62],[1.27,1.13,.36],a),x([2.4,0,7.46],[2.4,0,10.46],.13,n,6,.078),x([2.4,0,10.41],[2.4,0,10.63],.119,T,6,.108,"light"),r([2.41,0,8.53],[.24,2.31,.22],n),r([2.19,0,9.77],[.29,1.81,.14],l);for(const t of R){x([3.41,t*1.46,7.35],[3.41,t*1.46,9.31],.049,a,5,.031),r([6.12,t*3.19,7.24],[.44,.23,.25],t>0?16669517:4519064,"light"),x([.81,t*2.14,4.93],[.81,t*2.14,5.79],.52,a,8,.44),x([.81,t*2.14,5.8],[.81,t*2.14,6.63],.46,v,8,.35);for(const e of[5.61,6.1])o([-11.1,t*3.64,e],[1.91,t*3.64,e],.082,.097,n);for(let e=0;e<9;e++)o([-11.1+e*1.62,t*3.64,4.89],[-11.1+e*1.62,t*3.64,6.15],.088,.093,a);for(let e=0;e<6;e++)r([-9.97+1.64*e,t*1.94,5.39],[.51,2.12,.87],g?v:6125175);for(const e of[-9.74,-5.6,-1.63])o([e+.32,3.13*t,4.94],[e,3.13*t,6.88],.11,.116,n);for(const e of[-10.02,-2.8])x([e,t*3.53,5.63],[e,t*3.8,5.63],.38,15624494,10,.38),x([e,t*3.79,5.63],[e,t*3.84,5.63],.18,h,8,.18,"dark")}r([-5.87,0,6.92],[9.4,6.61,.16],g?6190457:n),r([-5.87,0,6.99],[9.52,6.77,.14],M);for(const t of R)for(let e=0;e<3;e++)r([-8.94+e*3.08,1.51*t,7.08],[2.81,2.65,.083],g?a:4357767);for(const t of R)for(let e=0;e<4;e++){const i=-9.61+(e+Number(g))*1.64,s=t*(e%2?1.25:2.6),d=[3495276,8151633,4148816,10319693][e];x([i,s,5.22],[i-.06,s,5.93],.23,d,5,.19,"dark"),x([i-.05,s,5.92],[i-.02,s,6.17],.139,e%2?9925729:4472376,6,.128,"dark")}y.flush();const S=q.children[0];return S.geometry.translate(-20,0,7),g&&S.geometry.scale(26/29.6,8/8.5,.94),S.name="East River catamaran",S}const lt=`
  #include <fog_pars_vertex>
  varying vec2 trail;
  varying vec3 across;
  uniform float clockTime;
  uniform float drive;
  void main(){
    trail=uv;
    float dist=distance(position.xz,cameraPosition.xz);
    float skin=.082+.14*smoothstep(240.,1030.,dist);
    float bow=(1.-smoothstep(9.,28.,uv.x))*smoothstep(-.8,3.,uv.x);
    float flank=1.-smoothstep(.65,3.3,abs(abs(uv.y)-3.54-.16*uv.x));
    float undulation=.028*sin(1.62*uv.x+uv.y-4.5*clockTime);
    float stern=(1.-smoothstep(29.,38.,uv.x))*smoothstep(24.,30.,uv.x);
    float crest=bow*flank*(.35+.157*cos(uv.x+2.37*clockTime));
    crest+=stern*(1.-smoothstep(2.8,6.8,abs(uv.y)))*(.168+.084*sin(uv.y+3.8*clockTime));
    across=position+vec3(0.,skin+drive*(crest+undulation),0.);
    vec4 mvPosition=modelViewMatrix*vec4(across,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }
`,ct=`
  #include <fog_pars_fragment>
  varying vec2 trail;
  varying vec3 across;
  uniform float clockTime;
  uniform float drive;
  uniform float quality;
  uniform float dusk;
  uniform vec3 sun;
  float hash(vec2 p){
    vec3 s=fract(vec3(p.xyx)*vec3(.1031,.1151,.0917));
    s+=dot(s,s.yzx+19.19);
    return fract((s.x+s.z)*s.y);
  }
  float noiseAt(vec2 p){
    vec2 a=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(hash(a),hash(a+vec2(1.,0.)),u.x),
      mix(hash(a+vec2(0.,1.)),hash(a+1.),u.x),u.y);
  }
  float band(float x,float width){
    float t=x/width;
    return exp2(-1.42*t*t);
  }
  void main(){
    float x=trail.x,y=abs(trail.y);
    float aa=clamp(length(fwidth(trail)),.06,12.);
    float astern=max(0.,x-29.);
    float exhaust=smoothstep(27.7,30.7,x);
    float life=1.-smoothstep(55.,161.,x);
    // World-anchored bubbles stay in the river as the hull moves on.
    vec2 p=across.xz;
    float n=noiseAt(p*.328+vec2(.16,-.31)*clockTime)-.5;
    float detail=(1.-smoothstep(.5,3.4,aa))*smoothstep(-.1,1.,quality);
    float fine=0.;
    if(detail>.025){
      fine=.63*(noiseAt(p*1.1+vec2(.28,.13)*clockTime+1.7*n)-.5);
      if(quality>1.5)fine+=.37*(noiseAt(p*3.6+2.9*n)-.5);
      fine*=detail;
    }
    float churn=.9*n+.86*fine;
    // Outside of the divergent bow wave is a glinting crest followed
    // by two irregular, more translucent wave fronts toward the keel.
    float wing=y-3.18-max(0.,x-1.1)*.226;
    float broken=wing+churn*(.69+.021*x);
    float spray=smoothstep(-.5,2.1,x)*(1.-smoothstep(17.,92.,x));
    float crest=band(broken,.63+.019*x+.055*aa)*spray;
    float cusp=band(broken+.115*x,.43+.024*x)*spray*.51;
    float wave=(.66+.34*sin(1.15*wing+4.*churn));
    float wakelet=wave*band(broken+1.42,.79+.052*x)*life*smoothstep(5.,31.,x);
    float bow=band(y-3.67-.072*x+.47*churn,.79+.047*x)*
      smoothstep(-.94,2.51,x)*(1.-smoothstep(7.,26.,x));
    // Twin plumes meet in the centre. Broad pale aerated water outlives
    // the sharper specks of white foam. Small transverse arcs close the fan.
    float d=y-3.06-.015*astern;
    float jet=band(d+churn*(.7+.061*astern),1.09+.061*astern+.07*aa);
    float body=band(y+3.2*churn,3.35+.097*astern);
    float crosswave=sin(.66*astern-.035*y*y+1.72*churn);
    float curls=smoothstep(.3,.94,crosswave)*band(y-6.,3.+.071*astern);
    float flush=exhaust*life;
    float tail=flush*(jet*(1.-smoothstep(9.,121.,astern))+.33*body+.14*curls);
    float seams=clamp(.92*tail+.76*crest+.86*bow+.49*cusp+.18*wakelet,0.,1.);
    float froth=clamp(seams*(.91+.95*churn)+.13*flush*jet,0.,1.);
    float silt=flush*(.51*body+.46*jet)+.27*wakelet;
    float alpha=clamp((.68*froth+.426*silt)*(.22+.78*drive),0.,.89);
    alpha*=1.-smoothstep(1.15e3,2.4e3,distance(cameraPosition,across));
    if(alpha<.006)discard;
    vec3 V=normalize(cameraPosition-across);
    float glint=pow(max(0.,dot(reflect(-V,vec3(0.,1.,0.)),sun)),22.);
    vec3 foam=mix(vec3(.72,.86,.86),vec3(.24,.32,.41),dusk);
    vec3 wash=mix(vec3(.091,.301,.294),vec3(.055,.102,.13),dusk);
    vec3 ink=mix(wash,foam,smoothstep(.03,.72,froth+.18*seams));
    ink+=vec3(.57,.395,.172)*glint*(.32+.49*froth);
    gl_FragColor=vec4(ink,alpha);
    #include <fog_fragment>
  }
`,ft=`
  #include <fog_pars_vertex>
  uniform float clockTime;
  uniform float drive;
  uniform float sizeRatio;
  varying float weight;
  void main(){
    float edge=sign(position.x),noiseVal=position.z;
    float aft=step(1.5,abs(position.x));
    float spray=step(.41,uv.x);
    float duration=.37+.57*noiseVal;
    float f=fract(position.y+clockTime/duration);
    float height=4.*f*(1.-f)*(.21+.43*noiseVal+.42*noiseVal*spray)*drive;
    float x=mix(14.29,-14.31,aft)-f*(4.3+5.*uv.y)-1.39*position.y;
    float transverse=edge*(3.49-.55*aft+f*(.7+1.56*noiseVal)+.64*position.y);
    vec3 pos=vec3(x*sizeRatio,height+.17,transverse);
    vec4 mvPosition=modelViewMatrix*vec4(pos,1.);
    gl_Position=projectionMatrix*mvPosition;
    float diameter=mix(924.+478.*uv.y,82.+318.*uv.y,spray);
    float size=diameter*projectionMatrix[1][1]/max(6.,-mvPosition.z);
    gl_PointSize=clamp(size,1.,24.);
    weight=sin(3.141593*f)*drive*(.53+.43*spray)*(1.-smoothstep(345.,754.,-mvPosition.z));
    #include <fog_vertex>
  }
`,ut=`
  #include <fog_pars_fragment>
  uniform float dusk;
  varying float weight;
  void main(){
    vec2 d=2.*gl_PointCoord-1.;
    float alpha=weight*exp2(-3.9*dot(d,d))*(1.-smoothstep(.55,1.,dot(d,d)));
    gl_FragColor=vec4(mix(vec3(.85,.95,.97),vec3(.28,.36,.39),dusk),.53*alpha);
    #include <fog_fragment>
  }
`;function dt(P,_,u,g,q){const y={...Q.clone(Z.fog),clockTime:{value:0},drive:{value:1},sizeRatio:{value:g},quality:{value:3},dusk:_.dusk,sun:_.sun},b=(c,k)=>new st({uniforms:y,vertexShader:c,fragmentShader:k,fog:!0,transparent:!0,depthWrite:!1,side:at,forceSinglePass:!0}),r=58,p=9,x=new $(new Float32Array(r*p*3),3);x.setUsage(tt);const o=[],n=[];for(let c=0;c<r;c++){const k=-2+c*2.94,L=6.8+.252*Math.max(0,k);for(let j=0;j<p;j++){if(o.push(k,L*(2*j/(p-1)-1)),!c||!j)continue;const V=c*p+j;n.push(V-p-1,V-p,V,V-p-1,V,V-1)}}const a=new K;a.setAttribute("position",x),a.setAttribute("uv",new O(o,2)),a.setIndex(n),a.boundingSphere=new W(new E,138);const l=new et(a,b(lt,ct));l.name="East River wash",l.renderOrder=1;const f=[],h=[];let v=126155313;const A=()=>(v=Math.imul(1664525,v)+1013904223>>>0)/4294967296;for(let c=0;c<432;c++){const k=(c%2?1:-1)*(c%4<2?1:2);f.push(k,(A()+q)%1,A()),h.push(A(),A())}const T=new K;T.setAttribute("position",new O(f,3)),T.setAttribute("uv",new O(h,2)),T.boundingSphere=new W(new E(-6,0,0),25);const M=new ot(T,b(ft,ut));M.name="Bow and propeller spray",M.renderOrder=2,P.add(l,M);const m={};return(c,k,L,j,V,C)=>{if(y.quality.value=j,y.clockTime.value=L,y.drive.value=k.speed/X,M.visible=V<784&&j>0,M.visible&&(M.position.set(k.x,0,k.z),M.rotation.y=C,T.setDrawRange(0,j>=3?432:j===2?248:120)),l.visible=V<2580,!!l.visible){for(let B=0;B<r;B++){const S=B*p;u.sample(c+(14.8-o[2*S])*g,m),B===r/2&&a.boundingSphere.center.set(m.x,0,m.z);for(let t=S;t<S+p;t++){const e=o[2*t+1]*(.5+.5*g);x.setXYZ(t,m.x-m.dz*e,0,m.z+m.dx*e)}}x.needsUpdate=!0}}}function vt(P,_,u,g){const q=it();function y(p){const x=rt(u,_,g,p);x.layers.enable(4),P.add(x);const o=p?205:0,n=dt(P,g,q,p?26/29.6:1,p?.317:0),a={};return(l,f,h)=>{const v=q.station(l+o);q.sample(v,a);const A=Number.isFinite(h?.x)&&Number.isFinite(h?.z)?Math.hypot(h.x-a.x,h.z-a.z):0,T=-Math.atan2(a.dz,a.dx),M=.066*a.bend*a.speed*a.speed,m=(l+o)*1.82,c=(l+o)*3.27;x.position.set(a.x,.061*Math.sin(m)+.033*Math.cos(c),a.z),x.rotation.set(M+.014*Math.sin(m*.73),T,.004+.005*Math.sin(c),"YZX"),n(v,a,l,f,A,T)}}const b=y(!1),r=y(!0);return(p,x,o,n)=>{const a=n?.position||n;b(p,x,a),r(p,x,a)}}export{vt as ferry};
