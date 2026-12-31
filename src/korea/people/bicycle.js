import {DoubleSide,MeshStandardMaterial,PlaneGeometry,Float32BufferAttribute,Color} from 'three'
import {rig,TAU} from './motion.js'
import {gripFrame} from './streetHands.js'
import {pelagicRoad,streetWheel} from './chassis.js'
import {Shape,mount,sprite,frameMaterial,trimMaterial} from './shape.js'

const {sin,cos}=Math
const tyre=0x171c22,coal=0x383e48,rim=0x273342,chrome=0xb2c4ce,steel=0x738392,black=0x202633
const cream=0xf1f3e9,amber=0xffac30,red=0xe43c36
const plus=(v,x=0,y=0,z=0)=>[v.x+x,v.y+y,v.z+z]
const circle=(v,t,r,x=0)=>plus(v,x,cos(t)*r,-sin(t)*r)
function wheel(a,r){
  const b=new Shape(true),city=a.city
  const road=a.role==='road',arch=road&&a.fit.bike==='arch',gravel=road&&a.fit.bike==='gravel'
  const thick=city?.023:a.low?.018:gravel?.021:.015
  const inner=r-thick*2
  b.hoop([0,0,0],r-thick,thick,tyre)
  b.hoop([0,0,0],inner-.011,.013,city?0xc4ecdb:gravel?0x856646:rim)
  const deep=road&&(arch||a.fit.bike==='aero')
  if(deep)b.hoop([0,0,0],inner-.032,.014,coal)
  const count=arch?5:gravel?15:12
  const end=inner-(deep?.043:.02)
  for(let i=0;i<count;i++){
    const t=TAU*i/count,k=i%2?-1:1
    b.line([k*.025,.021*cos(t+k*.61),-.021*sin(t+k*.61)],[0,end*cos(t),-end*sin(t)],
      arch?.027:.0018,city?steel:arch?rim:0x505866,arch?.019:undefined,arch?7:3)
  }
  b.line([-.062,0,0],[.062,0,0],.022,rim,undefined,7)
  b.box([0,end-.02,0],[.014,.041,.012],chrome)
  if(city)b.box([0,end*.77,0],[.019,.043,.085],amber)
  else b.box([0,-inner+.011,0],[.028,.012,.065],a.palette.stripe)
  return b
}

function fork(b,a,g,crown){
  for(const s of [-1,1]){
    b.line(plus(g.front,s*.063),[s*.039,crown[1]-.045,crown[2]-.009],.012,a.palette.frame,.021)
    b.line([s*.039,crown[1]-.045,crown[2]-.009],crown,.022,a.palette.frame)
    if(!b.simple){
      b.oval(plus(g.front,.065*s),[.011,.023,.023],rim)
      b.oval(plus(g.front,.074*s),[.005,.013,.013],chrome)
    }
  }
}

// Wrist IK ends at the carpals. Centre the handle in the curled fingers
// using exactly the same basis as the player and studio close-up meshes.
function streetGrip(b,a,g,s,root){
  const {at}=gripFrame(a,s)
  const wrist=g.grip.clone()
  wrist.x*=s
  const P=(x,y=0,z=0)=>at(x,y,z).add(wrist).toArray()
  if(a.city){
    b.tube([root,P(-134,-17,18),P(-93,-6,1),P(-59)],.013,chrome,19,14)
  }else{
    b.tube([root,[.113*s,.294,root[2]],[.268*s,.292,g.grip.z+.033],
      P(103,0,41),P(75),P(45)],.014,steel,26,12)
  }
  b.line(P(-81),P(57),.0124,steel,undefined,18)
  b.line(P(-59),P(57),.0179,tyre,undefined,24)
  for(const x of [-57,-54,-51,-48,-45,41,44,47,50,53,56])
    b.line(P(x),P(x+1.55),.01865,coal,undefined,18)
  for(const x of [-61,57]){
    b.line(P(x),P(x+3.4),.0188,rim,undefined,22)
    b.line(P(x+.7),P(x+1.4),.019,steel,undefined,22)
  }
  b.oval(P(61),[.012,.012,.012],black)
  // Split clamp, lever pivot, cable adjuster and a rounded blade.
  b.line(P(-74),P(-62),.016,black,undefined,16)
  b.line(P(-72,0,-7),P(-68,-9,-39),.0103,coal,.0071)
  b.line(P(-69,-15,-38),P(-69,1,-38),.007,rim)
  b.line(P(-69,0,-38),P(-69,2,-38),.0043,chrome)
  b.tube([P(-68,-9,-37),P(-48,-20,-47),P(-17,-24,-54),P(19,-27,-51),P(36,-30,-54)],
    .0046,steel,24,10)
  b.oval(P(36,-30,-54),[.006,.005,.007],rim)
  b.line(P(-67,-12,-29),P(-99,-15,-22),.005,chrome)
  b.line(P(-76,-12,-27),P(-88,-14,-24),.007,black)
  if(a.city){
    b.tube([P(-98,-15,-22),P(-157,-83,-55),[0,root[1]-.192,root[2]-.162],
      [0,root[1]-.216,root[2]-.152]],.0025,tyre,24)
    if(s>0){
      b.line(P(-112,-8),P(-96,-5),.017,black)
      b.line(P(-106,-6),P(-107,21),.008,steel)
      b.oval(P(-107,19),[.0294,.006,.0294],coal)
      b.oval(P(-107,23),[.0285,.017,.0285],0xc89345,undefined,28)
      b.oval(P(-107,40),[.0051,.002,.0051],chrome)
      b.line(P(-107,18,20),P(-82,14,48),.003,steel)
      b.oval(P(-82,13,48),[.011,.005,.007],black)
    }
  }else b.tube([P(-98,-15,-22),P(-115,-30,39),P(84,-17,54),root],.0026,tyre,26)
}

function handle(b,g,a,stem){
  const {grip}=g
  b.line(stem,a.city?[0,grip.y-.037,grip.z+.067]:[0,1.002,-.514],.019,rim)
  if(a.city&&!b.simple){
    const at=(x,y,z)=>[x,grip.y-.037+y,grip.z+.067+z]
    b.oval(at(0,0,0),[.034,.023,.026],rim,undefined,24)
    b.box(at(0,.001,.009),[.044,.032,.031],coal,[-.35,0,0])
    b.box(at(0,.013,.017),[.037,.008,.021],rim,[-.35,0,0])
    for(const s of [-1,1])for(const t of [-1,1])
      b.oval(at(.014*s,.016+.0023*t,.017+.006*t),[.0036,.0034,.0039],chrome)
  }
  for(const s of [-1,1]){
    const p=plus(grip,(s-1)*grip.x)
    if(a.city&&!b.simple){
      streetGrip(b,a,g,s,[0,grip.y-.037,grip.z+.067])
    }else if(a.city){
      b.tube([[0,grip.y-.037,grip.z+.067],[s*.124,grip.y-.014,grip.z-.052],
        [s*.217,grip.y-.007,grip.z-.026],p,[s*.305,grip.y+.003,grip.z+.021]],.013,chrome)
      b.line([s*.199,grip.y-.006,grip.z-.024],[s*.31,grip.y+.003,grip.z+.023],.018,rim)
      b.line([s*.182,grip.y-.018,grip.z-.055],[s*.283,grip.y-.057,grip.z-.043],.006,steel)
    }else{
      // Match the original Pelagic wrist targets in a much cheaper outline.
      const high=a.motion.posture==='relaxed'
      const hood=high?p:[s*.215,1.006,-.536]
      b.tube([[0,1.002,-.514],[s*.154,1.012,-.536],hood],.016,rim)
      b.tube([hood,[s*.227,.974,-.593],[s*.242,.917,-.601],
        high?[s*.251,.866,-.553]:p,[s*.254,.848,-.454]],.017,tyre,9)
      b.oval([s*.219,1.019,-.581],[.021,.034,.042],black,[-.48,0,0])
      b.tube([[s*.219,1.021,-.614],[s*.224,.975,-.641],[s*.23,.912,-.657]],.006,steel)
      b.line([s*.229,.848,-.462],[s*.255,.848,-.454],.018,a.palette.accent)
    }
  }
}

function roadFrame(b,a,g){
  const {rear,front,bb,saddle}=g,{frame,stripe}=a.palette
  const head=[0,front.y+.375,front.z+.108],stem=[0,.906,front.z+.16]
  const post=[0,.782+(saddle.y-.95)*.23,saddle.z-.033]
  for(const s of [-1,1]){
    b.line(plus(rear,.064*s),[.036*s,post[1]-.075,post[2]],.011,frame,.014)
    b.line(plus(rear,.062*s),plus(bb,.041*s),.012,frame,.019)
  }
  b.line(bb.toArray(),post,.033,frame,.022)
  b.line(post,saddle.toArray(),.02,rim,.014)
  if(a.fit.bike==='arch'){
    for(const s of [-1,1])b.tube([[.016*s,post[1]-.092,post[2]],[.024*s,.785,.009],
      [.025*s,.846,-.189],[.014*s,stem[1]-.024,stem[2]]],.019,frame,10)
  }else{
    const narrow=a.fit.bike==='summit'
    b.line(post,[0,stem[1]-.038,stem[2]],narrow?.014:.022,frame,narrow?.017:.028)
  }
  const light=a.fit.bike==='summit'
  b.line(bb.toArray(),head,light?.024:.039,frame,light?.022:.035)
  if(a.fit.bike==='gravel'){
    b.box([0,.711,.021],[.074,.119,.235],0x5b564d,[.151,0,0])
    for(const s of [-1,1])b.box([s*.038,.726,.018],[.004,.026,.205],stripe,[.151,0,0])
  }
  b.line(head,stem,.037,frame,.028)
  b.line([0,stem[1]-.013,stem[2]],[0,stem[1]+.017,stem[2]],.026,tyre)
  b.oval(saddle.toArray(),[.078,.024,.137],tyre)
  b.oval(plus(saddle,0,-.003,-.079),[.038,.018,.096],rim)
  fork(b,a,g,head)
  handle(b,g,a,stem)
  const bottle=plus(bb,0,.128,-.079)
  b.line(bottle,plus(bb,0,.314,-.188),.035,cream)
  b.line(plus(bb,0,.29,-.174),plus(bb,0,.307,-.183),.036,stripe)
  b.line(plus(bb,0,.313,-.188),plus(bb,0,.338,-.203),.017,black)
  b.oval(plus(saddle,0,-.035,.099),[.042,.017,.016],red)
}

function basket(b,a,g){
  const tray=plus(g.front,0,.454,-.081)
  const [x,y,z]=tray
  const edge=b.simple?.007:.005
  const corners=(j,v)=>[j*(.14+.036*v),y+.17*v,z+.118*j]
  b.box(tray,[.281,.017,.223],black)
  for(const s of [-1,1]){
    b.line(plus(g.front,s*.056),[s*.095,y,z-.034],.008,chrome)
    b.line([0,y-.012,g.front.z+.091],[s*.097,y,z+.087],.011,steel)
    for(const v of [0,1]){
      const w=.14+.036*v
      b.line([-w,y+.17*v,z+.118*s],[w,y+.17*v,z+.118*s],edge,black)
      b.line([w*s,y+.17*v,z-.118],[w*s,y+.17*v,z+.118],edge,black)
    }
    for(let i=-3;i<=3;i++){
      b.line([i*.046,y,z+.118*s],[i*.058,y+.17,z+.118*s],.0035,rim,undefined,4)
      if(i%2===0)b.line([s*.14,y,z+.039*i],[s*.176,y+.17,z+.039*i],.0035,rim,undefined,4)
    }
    if(!b.simple){
      b.line(corners(s,0),corners(s,1),.005,black)
      b.line([s*.14,y,z-.118*s],[s*.176,y+.17,z-.118*s],.005,black)
    }
  }
  // A stitched carrier with a folded lip and canvas straps. Leave a dark,
  // recessed opening under the handles instead of a solid rectangular lid.
  const cloth=a.id%3===1?0xd59c5f:a.id%3===2?0xbac9d4:0xdfd6b8
  const seam=a.id%3===1?0xb06c40:0x837e71
  const canvas=new Shape(b.simple).loft([
    [.007,.101,.053,seam],[.027,.117,.066,cloth],[.121,.119,.069,cloth],
    [.166,.127,.061,cloth],[.176,.127,.058,seam],[.181,.125,.056,cloth]
  ],b.simple?8:24)
  b.put(canvas.geometry(),0xffffff,tray)
  b.oval([x,y+.163,z],[.121,.013,.057],0x645e53)
  if(!b.simple){
    for(const s of [-1,1]){
      b.tube([[-.067,y+.03,z+s*.055],[-.059,y+.156,z+s*.055],[-.046,y+.23,z+s*.031],
        [.046,y+.23,z+s*.031],[.059,y+.156,z+s*.055],[.067,y+.03,z+s*.055]],.0065,seam,23,6)
      b.box([0,y+.089,z+s*.068],[.077,.042,.006],0x9aaf97)
      b.line([-.032,y+.105,z+s*.072],[.026,y+.105,z+s*.072],.002,cream)
      b.line([-.032,y+.097,z+s*.072],[.018,y+.097,z+s*.072],.001,cream)
      b.line([-.16,y+.081,z+s*.118],[.16,y+.081,z+s*.118],.0028,black,undefined,5)
    }
    b.oval([.059,y+.163,z],[.031,.026,.031],a.palette.top)
    b.line([.063,y+.175,z],[.063,y+.196,z],.016,cream)
    b.line([.063,y+.192,z],[.063,y+.199,z],.018,a.palette.top)
  }
}

function chainGuard(b,a,g){
  const {bb,rear}=g
  const span=rear.z-bb.z,rise=rear.y-bb.y
  const c=a.palette.frame,dark=0x247864
  const rows=[[-.109,.005,.006,dark],[-.096,.016,.056,c],[-.059,.018,.092,c],
    [0,.019,.111,c],[.103,.017,.09,c,-.003],[span-.063,.014,.058,c,-rise],
    [span,.015,.059,c,-rise],[span+.033,.014,.048,c,-rise],[span+.061,.004,.007,dark,-rise]]
  const casework=new Shape(b.simple).loft(rows,b.simple?8:16)
  b.put(casework.geometry(),0xffffff,plus(bb,.051),[Math.PI/2,0,0])
  if(!b.simple){
    b.hoop(plus(bb,.072),.092,.003,cream,40,5)
    b.hoop(plus(bb,.074),.037,.003,dark,32,5)
    b.line(plus(bb,.07,.041,.091),plus(rear,.069,.017,-.023),.006,cream)
    b.line(plus(bb,.07,.027,.112),plus(rear,.069,.006,-.041),.0027,dark)
    for(const screw of [plus(bb,.073,.004,-.082),plus(bb,.073,-.04,.072),plus(rear,.073,.001,.023)])
      b.oval(screw,[.004,.005,.005],chrome)
  }
}

function cityFrame(b,a,g){
  const {front,rear,saddle,bb,grip}=g,{frame}=a.palette
  const stem=[0,grip.y-.112,front.z+.183],head=[0,.774,front.z+.099]
  const seat=[0,.718,saddle.z-.047]
  b.line(bb.toArray(),seat,.035,frame,.027)
  b.line(seat,saddle.toArray(),.018,chrome)
  b.oval(saddle.toArray(),[.107,.035,.142],tyre)
  b.line([0,.767,head[2]],stem,.026,frame,.02)
  const step=plus(bb,0,.074,-.141)
  b.tube([plus(bb),step,[0,.474,-.276],head],.043,frame)
  b.tube([plus(bb,0,.118,.037),[0,.477,-.117],[0,.564,-.266],[0,.848,head[2]+.02]],.022,cream)
  fork(b,a,g,head)
  handle(b,g,a,stem)
  basket(b,a,g)
  for(const axis of [front,rear]){
    const sweep=n=>Array.from({length:n},(_,j)=>circle(axis,-1.76+2.91*j/(n-1),axis.y+.03))
    const guard=sweep(b.simple?9:16)
    b.tube(guard,.024,cream,guard.length)
    if(!b.simple){
      const bead=guard.map(([x,y,z])=>[x+.021,y,z])
      b.tube(bead,.005,frame,bead.length)
    }
    for(const s of [-1,1])b.line(plus(axis,s*.058),circle(axis,-1.39,axis.y+.03,s*.027),.005,steel)
  }
  for(const s of [-1,1]){
    b.line(plus(rear,s*.071),[s*.034,seat[1],seat[2]],.012,frame)
    b.line(plus(rear,s*.071),plus(bb,s*.052),.016,frame)
    for(const p of [-.142,.16])b.line(plus(rear,s*.077),plus(rear,s*.08,.424,p),.009,steel)
    b.line(plus(rear,s*.081,.424,-.208),plus(rear,s*.081,.424,.2),.011,chrome)
  }
  for(let j=-2;j<=2;j++)b.line(plus(rear,-.082,.424,j*.096),plus(rear,.082,.424,j*.096),.009,chrome)
  b.oval(plus(rear,0,.374,.209),[.051,.027,.021],red)
  chainGuard(b,a,g)
  b.oval(plus(front,0,.405,-.195),[.04,.035,.036],cream)
}

function lowFrame(b,a,g){
  const {front,rear,hip,grip,bb,saddle,back}=g,{frame,stripe}=a.palette
  const pocket=plus(saddle,0,-.066,-.031),head=plus(front,0,.186,.098)
  const top=plus(hip,0,.533*cos(back)-.032,.533*sin(back)+.139)
  b.tube([pocket,[0,.332,-.227],head,plus(bb,0,-.165,-.083),plus(bb)],.036,frame)
  b.line(pocket,plus(bb),.024,stripe)
  fork(b,a,g,head)
  for(const s of [-1,1]){
    const rider=plus(hip,.116*s,-.068,.111)
    b.line(plus(rear,s*.064),[s*.062,pocket[1],pocket[2]],.016,frame)
    b.line(plus(rear,s*.065),[s*.138,top[1]-.081,top[2]-.036],.011,steel)
    b.line(rider,[s*.139,top[1],top[2]],.014,chrome)
    if(!b.simple){streetGrip(b,a,g,s,pocket);continue}
    const end=plus(grip,(s-1)*grip.x)
    b.tube([pocket,[.113*s,.294,pocket[2]],[s*.263,.325,grip.z+.047],end],.014,steel)
    b.line([end[0],end[1]-.048,end[2]+.013],[end[0],end[1]+.069,end[2]-.018],.018,tyre)
    b.line([end[0]+s*.017,end[1]-.035,end[2]-.047],[end[0]+s*.006,end[1]+.043,end[2]-.038],.006,chrome)
  }
  b.oval(plus(saddle),[.171,.044,.177],black)
  const from=plus(hip,0,-.042,.106)
  const centre=from.map((x,j)=>(x+top[j])*.5)
  const height=Math.hypot(top[1]-from[1],top[2]-from[2])
  const tilt=Math.atan2(top[2]-from[2],top[1]-from[1])
  b.box(centre,[.298,height,.047],rim,[tilt,0,0])
  for(let j=-4;j<=4;j++)b.box([0,centre[1]+.047*j*cos(tilt)+.013,
    centre[2]+.047*j*sin(tilt)-.026],[.274,.034,.013],0x35485b,[tilt,0,0])
  b.oval([0,top[1],top[2]],[.169,.055,.049],black,[tilt,0,0])
  b.line(plus(rear,-.061,.021,.016),[-.136,1.761,rear.z+.162],.005,cream)
  b.line([-.133,1.557,rear.z+.14],[-.136,1.766,rear.z+.162],.009,0xfd7438)
  if(b.simple){
    b.box([-.136,1.706,rear.z+.279],[.014,.121,.238],0xff622f,[.013,0,.01])
    b.box([-.136,1.706,rear.z+.359],[.016,.124,.025],cream)
  }else{
    for(const y of [1.651,1.756])b.oval([-.136,y,rear.z+.162],[.009,.006,.009],chrome)
  }
  b.oval(plus(rear,0,.202,.181),[.032,.023,.041],red)
}

const flagCloth=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.84})
function windFlag(root,g){
  const geo=new PlaneGeometry(.235,.121,15,4)
  const {position:p,uv}=geo.attributes
  const colors=[],orange=new Color(0xff622f),flash=new Color(cream)
  for(let i=0;i<p.count;i++){
    const dye=Math.abs(uv.getX(i)-.787)<.06?flash:orange
    colors.push(dye.r,dye.g,dye.b)
  }
  geo.setAttribute('color',new Float32BufferAttribute(colors,3))
  const cloth=sprite(root,geo,'Safety pennant',flagCloth)
  cloth.position.set(-.136,1.706,g.rear.z+.162)
  return state=>{
    const phase=state.time*6.8+state.travel*1.29
    const speed=Math.min(1,state.speed/7)
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),y=(uv.getY(i)-.5)*.121
      const lift=u*sin(phase-u*8+y*11)
      p.setXYZ(i,(.009+.025*speed)*lift,y*(1-.19*u)-.042*u*(1-speed)+.007*lift,.232*u)
    }
    p.needsUpdate=true
    geo.computeVertexNormals()
  }
}
function drivetrain(b,a,g){
  const {bb,rear}=g
  b.line(plus(bb,-.089),plus(bb,.089),.031,black)
  b.line(plus(rear,.039),plus(rear,.079),.077,steel,.034,b.simple?12:24)
  if(!a.city){
    for(const j of [-1,1]){
      const chain=[plus(bb,.078,.091*j)]
      if(a.low)chain.push([.078,.263+.046*j,.11])
      chain.push(plus(rear,.078,.064*j))
      if(a.low)b.tube(chain,.004,steel)
      else b.line(...chain,.004,steel)
    }
    b.line(plus(rear,.081,-.044),plus(rear,.081,-.129,.042),.011,rim)
  }
}

export function bicycle(root,a,simple=false,light=null){
  if(a.role==='road'&&!simple)return pelagicRoad(root,a,light)
  const g=rig(a),b=new Shape(simple)
  const bike=mount(root,'Cycle_'+a.role)
  if(a.city)cityFrame(b,a,g)
  else if(a.low)lowFrame(b,a,g)
  else roadFrame(b,a,g)
  drivetrain(b,a,g)
  const frame=b.add(bike,'Frame',frameMaterial)
  const flag=a.low&&!simple?windFlag(bike,g):null
  const front=simple?wheel(a,g.front.y).add(bike,'Front',trimMaterial):streetWheel(bike,a,g.front,true)
  const rear=simple?wheel(a,g.rear.y).add(bike,'Rear',trimMaterial):streetWheel(bike,a,g.rear,false)
  front.position.copy(g.front);rear.position.copy(g.rear)
  const c=new Shape(simple)
  c.hoop([.079,0,0],.087,.009,rim)
  for(let j=0;j<5;j++)c.line([.079,0,0],[.079,.085*sin(TAU*j/5),.085*cos(TAU*j/5)],.008,steel)
  const pedals=[]
  for(const s of [-1,1]){
    const p=[.086*s,0,-g.arm*s]
    c.line([.086*s,0,0],p,.015,rim,.012)
    c.line(p,[.122*s,0,-g.arm*s],.009,chrome)
    const pedal=new Shape(simple)
    pedal.box([0,-.007,0],[.087,.012,.066],black)
    if(a.city){
      // The flat sole is 9.823 mm shallower than the clip-in cleat.
      const deck=.009823*g.f.shoe
      pedal.box([0,.5*deck,0],[.092,deck,.069],rim)
      if(!simple)for(let j=-3;j<=3;j++)pedal.box([j*.013,deck,0],[.005,.002,.063],black)
    }
    pedal.box([0,-.01,.031],[.093,.015,.008],a.city?amber:steel)
    pedals.push(pedal.add(bike,'Pedal_'+(s<0?'L':'R'),frameMaterial))
  }
  const crank=c.add(bike,'Crank',frameMaterial)
  crank.position.copy(g.bb)
  function pose(p){
    flag?.(p)
    crank.rotation.x=-p.phase
    front.rotation.x=p.frontAngle;rear.rotation.x=p.rearAngle
    for(const [i,l] of p.legs.entries()){
      pedals[i].position.copy(l.pin)
      pedals[i].rotation.x=l.pitch
    }
  }
  return {bike,frame,front,rear,crank,pedals,pose}
}
