import * as T from 'three'
import {Kit} from './kit.js'

// Scenic circuit through the mapped East River channel, not a ferry timetable.
// The eastbound run frames the Brooklyn and Manhattan bridges from DUMBO.
const channel=[
  [350,552],[502,602],[704,647],[981,708],[1235,747],[1413,776],[1504,794],
  [1554,811],[1584,842],[1594,887],[1581,925],[1542,955],[1498,961],
  [1433,958],[1340,948],[1233,933],[953,883],[741,835],[541,797],[304,737],
  [128,656],[-59,516],[-281,359],[-494,190],[-695,-18],[-876,-282],
  [-976,-563],[-985,-865],[-970,-1005],[-948,-1078],[-909,-1125],
  [-851,-1142],[-802,-1126],[-761,-1073],[-727,-1015],
  [-606,-811],[-465,-585],[-354,-341],[-213,-90],[-85,133],[51,296],[186,447]
]
const mix=(a,b,t)=>a+(b-a)*t
const sides=[-1,1]
const cruise=10.65

// Parameterize once in metres, then integrate a turn-limited speed profile.
// Signed curvature also drives a little banking. Sampling is deterministic
// even for scrubbing, camera cuts, low frame rates and negative game time.
function navigation() {
  const curve=new T.CatmullRomCurve3(channel.map(([x,n])=>new T.Vector3(x,0,-n)),true)
  curve.arcLengthDivisions=1160
  const length=curve.getLength(),count=Math.ceil(length/3.2),step=length/count
  const knots=Array.from({length:count},(_,i)=>curve.getPointAt(i/count))
  const lane=knots.map((p,i)=>{
    const a=knots[(i+count-1)%count],b=knots[(i+1)%count]
    const dx=b.x-a.x,dz=b.z-a.z,r=1/Math.hypot(dx,dz)
    const bend=((b.z-p.z)*(p.x-a.x)-(b.x-p.x)*(p.z-a.z))/(step*step*step)
    const speed=Math.min(cruise,Math.sqrt(.52/Math.max(Math.abs(bend),.0001)))
    return {x:p.x,z:p.z,dx:dx*r,dz:dz*r,bend,speed}
  })
  for(const dir of sides) {
    // Limit acceleration on either side of each bend, across the loop seam.
    for(let i=0;i<count*2;i++){
      const j=(count+dir*(i%count))%count
      const p=lane[j],v=lane[(j-dir+count)%count].speed
      p.speed=Math.min(p.speed,Math.sqrt(v*v+.5*step))
    }
  }
  const clock=new Float64Array(count+1)
  for(let i=0;i<count;i++)clock[i+1]=clock[i]+2*step/(lane[i].speed+lane[(i+1)%count].speed)
  const period=clock[count]
  function station(time) {
    const t=time-period*Math.floor(time/period)
    let a=0,b=count
    while(b>a+1){
      const m=(a+b)>>1
      if(clock[m]<t)a=m
      else b=m
    }
    return step*(a+(t-clock[a])/(clock[b]-clock[a]))
  }
  function sample(s,out) {
    const at=(s-length*Math.floor(s/length))/step
    const i=Math.floor(at),u=at-i,a=lane[i%count],b=lane[(i+1)%count]
    out.x=mix(a.x,b.x,u)
    out.z=mix(a.z,b.z,u)
    out.dx=mix(a.dx,b.dx,u)
    out.dz=mix(a.dz,b.dz,u)
    out.speed=mix(a.speed,b.speed,u)
    out.bend=mix(a.bend,b.bend,u)
    return out
  }
  return {station,sample,period,length}
}

// An original commuter catamaran. Local +x points forward, +y to port.
// The construction offset keeps its entire hull in a single Kit mesh.
function catamaran(data,route,U,short) {
  const base=new T.Group(),k=new Kit(base,data,route,U)
  k.animated=true
  const point=([x,y,h])=>[x+20,y+7,h]
  const box=(p,size,col,kind='metal')=>k.box(point(p),size,col,0,kind)
  const face=(a,b,c,d,col,kind='metal')=>k.face(point(a),point(b),point(c),d&&point(d),col,kind)
  const tube=(a,b,r,col,n=6,t=r,kind='metal')=>k.tube(point(a),point(b),r,col,n,t,kind)
  const beam=(a,b,w,d,col,kind='metal')=>k.beam(point(a),point(b),w,d,col,kind)
  const white=0xe8eae3,cream=0xd7dcd8,shade=0x969fa1,rail=0x878d90
  const rubber=0x21292e,blue=0x173549,glass=0x284757,light=0xffd4a3
  const trim=short?0xd6843d:0x398f9d
  function outline(a,b,w,h,clip) {
    return [[a,-w+.44,h],[a+.48,-w,h],[b-clip,-w,h],[b,-w*.59,h],
      [b,w*.59,h],[b-clip,w,h],[a+.48,w,h],[a,w-.44,h]]
  }
  function join(lower,upper,col,kind='metal',lid=false) {
    const n=lower.length
    for(let i=0;i<n;i++) {
      const j=(i+1)%n
      face(lower[i],lower[j],upper[j],upper[i],col,kind)
    }
    if(lid)for(let i=2;i<n;i++)face(upper[0],upper[i-1],upper[i],null,col,kind)
  }
  // The twin, flared bows carry separate boot stripes. Leave a dark
  // opening between the two hulls above the waterline.
  const lines=[[-14.52,.91],[-9.1,1.02],[4,1.04],[9.77,.88],[12.83,.6],[14.76,.19]]
  for(const e of sides){
    const y=e*3.08
    const hull=(h,r)=>[
      ...lines.map(([x,w])=>[x,y-w*r,h]),
      ...lines.slice().reverse().map(([x,w])=>[x,y+w*r,h])
    ]
    const keel=hull(-1.36,.52),waterline=hull(.22,.87),belt=hull(.63,.96),chine=hull(.79,1)
    join(keel,waterline,0x353437,'dark')
    join(waterline,belt,blue)
    join(belt,chine,trim)
    join(chine,hull(1.74,1.09),short?blue:white,'metal',true)
    tube([-14.61,y,.21],[-14.94,y,.18],.38,rubber,8)
    for(let i=1;i<lines.length;i++){
      const [a,w]=lines[i-1],[b,v]=lines[i]
      beam([a,y+e*1.07*w,1.53],[b,y+e*1.07*v,1.53],.21,.23,rubber,'dark')
    }
  }
  const deck=outline(-14.67,14.21,4.18,1.82,4.13)
  join(outline(-14.6,14.12,4.1,1.44,4.04),deck,cream,'metal',true)
  join(outline(-14.67,14.2,4.22,1.51,4.07),outline(-14.67,14.2,4.22,1.69,4.07),rubber,'dark')
  // Raked wraparound glazing, with a deep eyebrow to shade the cabin.
  const sill=outline(-10.86,11.89,3.73,2.59,3.51)
  const head=outline(-10.48,9.87,3.44,4.43,2.55)
  join(outline(-11.1,12.32,3.82,1.8,3.6),sill,white)
  join(sill,head,glass,'glass')
  for(let i=0;i<sill.length;i++)beam(sill[i],head[i],.18,.16,cream)
  join(head,outline(-11.42,10.32,3.88,4.78,2.87),blue)
  join(outline(-11.61,10.46,3.94,4.71,2.91),outline(-11.58,10.43,3.92,4.96,2.91),white,'metal',true)
  for(const e of sides){
    const p=e*3.76
    for(let j=0;j<11;j++){
      const a=-9.38+j*1.58
      beam([a,p,2.59],[a-.43,e*3.46,4.44],.094,.11,j%3?0x435562:white)
      if(j%3)beam([a+.11,e*3.53,4.11],[a+1.36,e*3.53,4.11],.06,.069,light,'light')
    }
    beam([-9.94,p,2.51],[8.51,p,2.51],.16,.18,trim)
    beam([-10.05,p,2.18],[9.29,p,2.18],.22,.41,blue)
    for(const a of [-9.09,5.42]){
      box([a,e*3.844,3.03],[1.29,.146,2.44],cream)
      box([a,e*3.931,3.39],[.94,.052,1.42],glass,'glass')
    }
    // Six windows forward of the wheelhouse, plus hatches and mooring gear.
    for(let j=e<0?0:1;j<3;j++) {
      const a=e*j*.735
      beam([11.92,a,2.59],[9.9,a,4.46],.084,.12,j?shade:white)
    }
    const fence=[[-14.6,e*3.61,1.82],[-11.16,e*4.05,1.82],[9.14,e*4.05,1.82],[13.9,e*2.43,1.82]]
    for(let j=0;j<fence.length;j++){
      const [x,y,h]=fence[j]
      beam([x,y,h],[x,y,h+1.02],.11,.1,rail)
      if(!j)continue
      const [a,b]=fence[j-1]
      for(const q of [.52,1.02])beam([a,b,h+q],[x,y,h+q],.066,.074,rail)
    }
    for(const s of [-12.92,11.1])box([s,e*3.43,1.99],[.43,.25,.39],rubber,'dark')
    for(const s of [-8.3,-3.7,1.92,6.3,9.1])
      beam([s,e*4,1.78],[s,e*4,2.86],.094,.1,rail)
    beam([-12.81,2.91*e,1.89],[-9.49,e*2.91,4.94],.2,.22,white)
    beam([-14.55,e*3.59,2.82],[-14.55,e*.72,2.82],.1,.09,rail)
  }
  // Twin aft boarding gates with a step up into the cabin.
  box([-10.96,0,3.1],[.56,2.31,2.41],white)
  for(const e of sides){
    box([-11.26,e*.531,3.16],[.085,1,2.1],glass,'glass')
    box([-11.33,e*.16,3.03],[.084,.076,.59],cream)
    box([-13.91,e*2.22,2.14],[.98,1.99,.69],cream)
    box([-13.91,e*2.22,2.53],[1.04,2.09,.16],trim)
    box([-14.65,e*2.24,1.92],[.15,2.84,.48],blue)
    box([-14.72,e*2.96,2.05],[.11,.44,.14],0xff6750,'light')
    for(const h of [2.97,3.72])beam([-10.95,1.18*e,h],[-10.95,2.9*e,h],.15,.13,rail)
    // Tapered accent under the chines, just proud of the chamfered bow.
    face([8.81,3.811*e,2.04],[11.62,2.691*e,2.45],[11.6,2.667*e,2.51],
      [8.81,3.764*e,2.46],trim)
  }
  beam([13.91,-2.44,2.84],[13.91,2.44,2.84],.11,.1,rail)
  box([14.09,0,1.32],[.47,4.85,.77],rubber,'dark')
  for(const e of sides)box([14.25,e*1.8,1.72],[.71,.44,.86],0x40474a,'dark')
  // The cab leans forward, quite distinct from the sloping salon below.
  const baseGlass=outline(2.25,7.11,2.64,5.92,1.2),topGlass=outline(2.13,7.61,2.91,7.22,1.51)
  join(outline(1.97,7.01,2.82,4.89,1.19),baseGlass,white)
  join(baseGlass,topGlass,0x263f50,'glass')
  join(outline(1.68,8.07,3.19,7.19,1.81),outline(1.68,8.07,3.19,7.47,1.81),white,'metal',true)
  for(let j=0;j<baseGlass.length;j++)beam(baseGlass[j],topGlass[j],.114,.097,cream)
  for(let j=-1;j<=1;j++)beam([7.14,.93*j,5.9],[7.65,.99*j,7.25],.11,.1,shade)
  box([4.87,0,7.62],[1.27,1.13,.36],cream)
  tube([2.4,0,7.46],[2.4,0,10.46],.13,white,6,.078)
  tube([2.4,0,10.41],[2.4,0,10.63],.119,light,6,.108,'light')
  box([2.41,0,8.53],[.24,2.31,.22],white)
  box([2.19,0,9.77],[.29,1.81,.14],shade)
  for(const e of sides) {
    tube([3.41,e*1.46,7.35],[3.41,e*1.46,9.31],.049,cream,5,.031)
    box([6.12,e*3.19,7.24],[.44,.23,.25],e>0?0xfe5b4d:0x44f498,'light')
    tube([.81,e*2.14,4.93],[.81,e*2.14,5.79],.52,cream,8,.44)
    tube([.81,e*2.14,5.8],[.81,e*2.14,6.63],.46,blue,8,.35)
    for(const q of [5.61,6.1])beam([-11.1,e*3.64,q],[1.91,e*3.64,q],.082,.097,white)
    for(let j=0;j<9;j++)beam([-11.1+j*1.62,e*3.64,4.89],[-11.1+j*1.62,e*3.64,6.15],.088,.093,cream)
    for(let j=0;j<6;j++)box([-9.97+1.64*j,e*1.94,5.39],[.51,2.12,.87],short?blue:0x5d7677)
    for(const a of [-9.74,-5.6,-1.63])beam([a+.32,3.13*e,4.94],[a,3.13*e,6.88],.11,.116,white)
    for(const a of [-10.02,-2.8]) {
      tube([a,e*3.53,5.63],[a,e*3.8,5.63],.38,0xee692e,10,.38)
      tube([a,e*3.79,5.63],[a,e*3.84,5.63],.18,rubber,8,.18,'dark')
    }
  }
  // Stagger the upper canopy and passenger silhouettes on the two vessels.
  box([-5.87,0,6.92],[9.4,6.61,.16],short?0x5e7579:white)
  box([-5.87,0,6.99],[9.52,6.77,.14],trim)
  for(const y of sides)for(let j=0;j<3;j++)box([-8.94+j*3.08,1.51*y,7.08],[2.81,2.65,.083],short?cream:0x427e87)
  for(const e of sides){
    for(let j=0;j<4;j++){
      const x=-9.61+(j+Number(short))*1.64,y=e*(j%2?1.25:2.6)
      const jacket=[0x35556c,0x7c6251,0x3f4e50,0x9d774d][j]
      tube([x,y,5.22],[x-.06,y,5.93],.23,jacket,5,.19,'dark')
      tube([x-.05,y,5.92],[x-.02,y,6.17],.139,j%2?0x977461:0x443e38,6,.128,'dark')
    }
  }
  k.flush()
  const hull=base.children[0]
  hull.geometry.translate(-20,0,7)
  if(short)hull.geometry.scale(26/29.6,8/8.5,.94)
  hull.name='East River catamaran'
  return hull
}

const wakeVertex=`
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
`

const wakeFragment=`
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
`

const mistVertex=`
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
`

const mistFragment=`
  #include <fog_pars_fragment>
  uniform float dusk;
  varying float weight;
  void main(){
    vec2 d=2.*gl_PointCoord-1.;
    float alpha=weight*exp2(-3.9*dot(d,d))*(1.-smoothstep(.55,1.,dot(d,d)));
    gl_FragColor=vec4(mix(vec3(.85,.95,.97),vec3(.28,.36,.39),dusk),.53*alpha);
    #include <fog_fragment>
  }
`

// Dynamic positions follow the travelled channel rather than rotating a broad
// plane with the vessel. The foam can keep curving around a turn behind it.
function effects(root,U,lane,ratio,phase) {
  const uniforms={
    ...T.UniformsUtils.clone(T.UniformsLib.fog),
    clockTime:{value:0},drive:{value:1},sizeRatio:{value:ratio},
    quality:{value:3},dusk:U.dusk,sun:U.sun
  }
  const material=(vertexShader,fragmentShader)=>new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,fog:true,transparent:true,
    depthWrite:false,side:T.DoubleSide,forceSinglePass:true
  })
  const rows=58,cols=9
  const vertices=new T.BufferAttribute(new Float32Array(rows*cols*3),3)
  vertices.setUsage(T.DynamicDrawUsage)
  const uv=[],indices=[]
  for(let i=0;i<rows;i++){
    const x=-2+i*2.94,w=6.8+.252*Math.max(0,x)
    for(let j=0;j<cols;j++){
      uv.push(x,w*(2*j/(cols-1)-1))
      if(!i||!j)continue
      const b=i*cols+j
      indices.push(b-cols-1,b-cols,b,b-cols-1,b,b-1)
    }
  }
  const foam=new T.BufferGeometry()
  foam.setAttribute('position',vertices)
  foam.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  foam.setIndex(indices)
  foam.boundingSphere=new T.Sphere(new T.Vector3(),138)
  const ribbon=new T.Mesh(foam,material(wakeVertex,wakeFragment))
  ribbon.name='East River wash'
  ribbon.renderOrder=1
  const seeds=[],sizes=[]
  let state=0x784fa31
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  for(let i=0;i<432;i++){
    const pair=(i%2?1:-1)*(i%4<2?1:2)
    seeds.push(pair,(random()+phase)%1,random())
    sizes.push(random(),random())
  }
  const drops=new T.BufferGeometry()
  drops.setAttribute('position',new T.Float32BufferAttribute(seeds,3))
  drops.setAttribute('uv',new T.Float32BufferAttribute(sizes,2))
  drops.boundingSphere=new T.Sphere(new T.Vector3(-6,0,0),25)
  const spray=new T.Points(drops,material(mistVertex,mistFragment))
  spray.name='Bow and propeller spray'
  spray.renderOrder=2
  root.add(ribbon,spray)
  const r={}
  return (s,boat,time,level,dist,angle)=>{
    uniforms.quality.value=level
    uniforms.clockTime.value=time
    uniforms.drive.value=boat.speed/cruise
    spray.visible=dist<784&&level>0
    if(spray.visible){
      spray.position.set(boat.x,0,boat.z)
      spray.rotation.y=angle
      drops.setDrawRange(0,level>=3?432:level===2?248:120)
    }
    ribbon.visible=dist<2580
    if(!ribbon.visible)return
    for(let i=0;i<rows;i++){
      const at=i*cols
      lane.sample(s+(14.8-uv[2*at])*ratio,r)
      if(i===rows/2)foam.boundingSphere.center.set(r.x,0,r.z)
      for(let j=at;j<at+cols;j++){
        const lateral=uv[2*j+1]*(.5+.5*ratio)
        vertices.setXYZ(j,r.x-r.dz*lateral,0,r.z+r.dx*lateral)
      }
    }
    vertices.needsUpdate=true
  }
}

export function ferry(root,route,data,U) {
  const lane=navigation()
  function vessel(short){
    const hull=catamaran(data,route,U,short)
    hull.layers.enable(4)
    root.add(hull)
    const lag=short?205:0
    const emit=effects(root,U,lane,short?26/29.6:1,short ? .317 : 0)
    const boat={}
    return (time,level,eye)=>{
      const s=lane.station(time+lag)
      lane.sample(s,boat)
      const d=Number.isFinite(eye?.x)&&Number.isFinite(eye?.z)?
        Math.hypot(eye.x-boat.x,eye.z-boat.z):0
      const angle=-Math.atan2(boat.dz,boat.dx),roll=.066*boat.bend*boat.speed*boat.speed
      const a=(time+lag)*1.82,b=(time+lag)*3.27
      hull.position.set(boat.x,.061*Math.sin(a)+.033*Math.cos(b),boat.z)
      hull.rotation.set(roll+.014*Math.sin(a*.73),angle,.004+.005*Math.sin(b),'YZX')
      emit(s,boat,time,level,d,angle)
    }
  }
  const large=vessel(false),small=vessel(true)
  return (time,level,station,cam)=>{
    const eye=cam?.position||cam
    large(time,level,eye)
    small(time,level,eye)
  }
}
