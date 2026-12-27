import {shopSign} from './coastV1Street.js'
import {V} from './models.js'
import {PI,TAU,hash,cos,sin} from './route.js'
import {Works,finish as M} from './coastV1Kit.js'

const sides=[-1,1],pitch=2.87
const limestone=0xe6d9c1,slate=0x998c7b,iron=0x373b38,clay=0xb45d3e,glass=0x344041
// Width, depth, storeys, roof, lime, joinery, awning, upper balcony.
const houses=[
  [6.64,5.42,2,0,0xf2e5d3,0x28746e,0x35666a,0],
  [7.56,5.42,3,1,0xe2a070,0x364f49,0xa6462d,1],
  [5.20,5.46,2,2,0xdbc9ad,0x305875,0,0],
  [7.43,5.62,3,2,0xf8e7bb,0x237785,0,1],
  [6.52,5.43,2,1,0xc8856f,0x44574d,0,0],
  [7.71,5.67,2,0,0xf5e7db,0x6e6154,0x486050,1],
  [5.62,5.46,3,0,0xe1bb73,0x475044,0,0],
  [7.50,5.83,3,1,0xd9e0d6,0x365e74,0x467481,0],
  [6.41,5.76,2,2,0xedcb95,0x6c4643,0,1],
  [7.21,5.42,3,0,0xe2c9b9,0x36716a,0,1]
]
export const houseCount=houses.length

// Door threshold on the outer tread. Its local X coordinate depends
// on both how wide the frontage is and which bay opens onto the street.
export function threshold(kind){
  const [w,z]=houses[kind],cols=w<6?2:3
  const door=kind%3===1?0:1
  return V(-w*.5+w*(door+.5)/cols,.132,z*.5+.987)
}

function orient(m,from,d,w,z){
  // Build each wall in its local frame. A positive depth faces outside.
  for(let i=from;i<m.pos.length;i+=3){
    const u=m.pos[i],v=m.pos[i+2]
    m.pos[i]=[u,w+v,-u,-w-v][d]
    m.pos[i+2]=[z+v,-u,-z-v,u][d]
  }
}
function pot(m,x,y,z,k){
  m.box(x,y,z,1.076,.201,.267,clay,M.tile)
  m.box(x,y+.102,z,1.174,.079,.326,0xcc744c,M.paint)
  // Clusters of trailing foliage. Flowers are accents in the canopy,
  // not repeated solids sitting on the sill.
  const flower=[0x9e3544,0xc53451,0xe7c9ae,0xb74035][k&3]
  for(let j=0;j<25;j++){
    const u=x-.536+hash(k+32*j)*1.063,h=y+.178+.12*hash(k+197*j)
    const v=z+.078+hash(k+191+j)*.182
    const base=V(u,h,v),side=V(.052+.066*hash(k+32*j+7),0,.025)
    const tip=V(u+.066*sin(k+j),h-.278*hash(j*14+81+k),v+.144)
    const green=[0x375129,0x738144,0x23451d,0x526324][j&3]
    m.triangle(base.clone().sub(side),base.clone().add(side),tip,green,M.leaf)
    if(j%3)continue
    m.triangle(base.clone().add(V(-.078,.024,.044)),base.clone().add(V(.067,.077,.036)),base.clone().add(V(.016,-.071,.072)),flower,M.leaf)
  }
}

function balcony(m,y,width){
  const w=width*.487
  m.box(0,y-.104,.441,w*2+.15,.159,1.128,slate,M.stone)
  m.box(0,y-.02,.464,w*2+.204,.114,1.137,limestone,M.trim)
  for(const t of [.163,.769,.942])m.box(0,y+t,.936,w*2,.037,.062,iron,M.steel)
  const n=Math.ceil(w*2/.176)
  for(let j=1;j<n;j++){
    const x=(2*j/n-1)*w
    m.box(x,y+.533,.931,.024,.783,.025,iron,M.steel)
    if(j%4===0)m.box(x,y+.542,.929,.041,.79,.057,iron,M.steel)
  }
  for(const d of sides){
    m.box(d*w,y+.497,.933,.064,.967,.067,iron,M.steel)
    m.box(d*w,y+.936,.443,.044,.049,.973,iron,M.steel)
    m.box(d*w,y+.153,.443,.044,.049,.973,iron,M.steel)
    for(let i=1;i<5;i++)m.box(d*w,y+.538,.188*i,.024,.796,.024,iron,M.steel)
    m.beam(V(d*w*.861,y-.668,.037),V(d*w*.861,y-.164,.785),.176,.216,slate,M.stone)
  }
}

function canopy(m,w,tone,kind){
  const width=w*.458,tint=kind===5?M.canvas:M.awning
  const point=(x,k)=>V(x,2.979-.294*k-.254*k*k,.097+1.421*k)
  m.box(0,2.993,.069,width*2+.19,.134,.261,0x9d9484,M.steel)
  for(let j=0;j<5;j++){
    const a=j*.2,b=a+.2
    m.quad(point(-width,a),point(width,a),point(-width,b),point(width,b),tone,tint,
      .821+.13*a,0,a*1.513,width*2,.303)
  }
  const n=Math.round(width*4)
  for(let i=0;i<n;i++){
    const u=2*width*i/n,part=2*width/n
    const at=(t,h)=>V(u-width+t*part,2.433-h,1.518)
    m.quad(at(0,0),at(1,0),at(0,.164),at(1,.164),tone,tint,.884,u,0,part,.164)
    m.quad(at(0,.164),at(1,.164),at(.137,.229),at(.863,.229),tone,tint,.941,u,.164,part,.065)
  }
  for(const d of sides){
    const x=d*(width-.104)
    m.beam(V(x,1.922,.064),V(x,2.436,1.513),.034,.061,iron,M.steel)
    m.beam(V(x,2.956,.092),V(x,2.425,1.513),.054,.046,slate,M.steel)
  }
  m.box(0,2.418,1.449,2*width,.034,.053,iron,M.steel)
}

// A glazing bead is pressed into its rebate. Only its face and two
// returns are exposed. Skip the permanently buried back and end caps.
function moulding(m,x,y,z,w,h,depth,tone,shade=1){
  const p=(i,j,k)=>V(x+i*w*.5,y+j*h*.5,z+k*depth*.5)
  m.quad(p(-1,-1,1),p(1,-1,1),p(-1,1,1),p(1,1,1),tone,M.paint,shade)
  for(const t of sides){
    if(h>w)m.quad(p(t,-1,-1),p(t,-1,1),p(t,1,-1),p(t,1,1),tone,M.paint,shade*.81)
    else m.quad(p(-1,t,-1),p(-1,t,1),p(1,t,-1),p(1,t,1),tone,M.paint,shade*.81)
  }
}

function opening(m,x,y,w,h,s,kind,d,bay,f,joinery,detail){
  const left=x-w*.5,right=x+w*.5,base=y-h*.5,top=y+h*.5
  const door=s==='door',shop=s==='shop',tall=h>1.71
  const shade=.59+.23*hash(kind*427+bay*73+d*317+f*103)
  const back=detail?-.168:-.069
  const front=(x,y)=>V(x,y,0),inset=(x,y)=>V(x,y,back)
  // Actual recessed reveals on all four sides. No dark rectangle painted
  // over the outside wall, including in a glancing camera view.
  for(const u of [left,right])
    m.quad(front(u,base),inset(u,base),front(u,top),inset(u,top),limestone,M.trim,shade)
  for(const v of [base,top])
    m.quad(front(left,v),front(right,v),inset(left,v),inset(right,v),limestone,M.trim,shade*.783)
  m.quad(inset(left,base),inset(right,base),inset(left,top),inset(right,top),
    door?joinery:glass,door?M.paint:M.glass,1,door?0:4*(d*23+f*7+bay),0,1,1)
  if(!detail){
    if(!door)m.box(x,base,.061,w+.194,.099,.207,limestone,M.trim)
    return
  }
  if(!shop)m.box(x,top+.063,.026,w+.298,.121,.151,limestone,M.trim)
  m.box(x,base-.038,.052,w+.261,.094,.297,limestone,M.trim)
  if(door){
    for(const i of [-1,1])for(const j of [-1,1]){
      m.box(x+i*.217*w,y+j*h*.222,back+.023,w*.357,h*.392,.027,joinery,M.paint,.733)
      m.box(x+i*.217*w,y+j*h*.222,back+.046,w*.295,h*.348,.022,joinery,M.paint,1.19)
    }
    m.box(x+w*.32,y,back+.101,.047,.239,.099,0xbb8a5a,M.steel)
    m.box(x,base-.123,.334,w+.402,.127,.751,slate,M.stone)
    m.box(x,base-.246,.612,w+.759,.142,1.104,slate,M.stone)
    return
  }
  const wood=shop?joinery:kind%3?0xbeb59f:0xd8d4bf
  moulding(m,x,y,back+.024,.054,h,.055,wood)
  moulding(m,x,y+h*.166,back+.039,w,.046,.058,wood)
  for(const d of sides)moulding(m,x+d*(w*.5-.031),y,back+.047,.073,h,.094,wood,.923)
  if(shop)return
  const chance=hash(kind*49+d*317+bay*73+f*17+21)
  const shut=chance<.134&&!tall
  if(chance>.913)return
  for(const side of sides){
    const angle=shut?PI:.094+.291*hash(kind*301+side*89+d*23+bay+f*17)
    const wing=(a,b=0)=>V(x+side*(w*.5+a*cos(angle)),y+b,.092+a*sin(angle))
    const outer=w*.48
    m.beam(wing(0),wing(outer),.049,h+.041,joinery,M.shutter)
    for(const sign of sides)m.beam(wing(0,sign*h*.479),wing(outer,sign*h*.479),.071,.088,joinery,M.paint,1.08,0)
    const edge=wing(outer*.943)
    moulding(m,edge.x,y,edge.z,.051,h,.067,joinery,.827)
  }
}

function facade(m,width,h,levels,d,kind,lime,joinery,shade,deck,near){
  const side=d%2,front=d===0,detail=near&&d!==2
  const cols=side||width<6?2:3,bay=width/cols
  let facadeLeft=0,storey=0
  const wall=(x0,x1,y0,y1,value=1)=>{
    if(x1-x0<.001||y1-y0<.001)return
    m.quad(V(x0,y0,0),V(x1,y0,0),V(x0,y1,0),V(x1,y1,0),
      lime,M.facade,value,(x0-facadeLeft)/bay,y0-storey,(x1-x0)/bay,y1-y0)
  }
  for(let f=0;f<levels;f++){
    const floor=.248+f*pitch,upper=floor+pitch
    const gallery=front&&f===1&&deck&&near
    for(let col=0;col<cols;col++){
      const left=-width*.5+col*bay,right=left+bay
      facadeLeft=left;storey=floor
      const x=left+bay*.5
      const door=!f&&front&&col===(kind%3===1?0:1)
      const shop=!f&&!door&&front&&shade&&near
      const french=gallery||front&&f===1&&(kind===4||kind===7)
      const sill=door?.061:shop?.29:french?.127:.696
      const bottom=floor+sill,top=floor+(door?2.32:shop?2.423:french?2.311:2.207)
      const w=door?1.121:shop?bay*.816:french?1.094:side?.89:1.036
      const x0=x-w*.5,x1=x+w*.5
      const band=f===levels-1?.247:.004
      wall(left,x0,floor,upper-band)
      wall(x1,right,floor,upper-band)
      wall(x0,x1,floor,bottom)
      wall(x0,x1,top,upper-band,.933)
      wall(left,right,upper-band,upper,f===levels-1?.744:1)
      opening(m,x,.5*(bottom+top),w,top-bottom,door?'door':shop?'shop':'window',
        kind,d,col,f,joinery,detail)
      if(!detail||!front||f!==1)continue
      if(french&&!gallery){
        m.box(x,bottom+.891,.256,w+.209,.046,.057,iron,M.steel)
        m.box(x,bottom+.019,.178,w+.297,.103,.356,slate,M.stone)
        for(let j=-4;j<=4;j++)m.box(x+j*.152,bottom+.455,.257,.024,.889,.026,iron,M.steel)
      }
      if((kind+col)%3!==0&&kind!==7)pot(m,x,bottom+(gallery?.615:-.146),gallery?.974:.174,kind*113+col*7)
    }
    if(gallery)balcony(m,floor,width)
  }
  if(front&&shade&&near){
    canopy(m,width,shade,kind)
    shopSign(m,-width*.5+.154,0,6+kind%2)
  }
  if(detail){
    if(kind%3===1||kind===8){
      for(const side of sides){
        const e=side*(width*.5-.134)
        m.box(e,h*.5+.086,.024,.313,h-.086,.063,limestone,M.stone)
      }
      for(let floor=1;floor<levels;floor++)m.box(0,floor*pitch+.21,.026,width+.08,.139,.141,limestone,M.trim)
    }
    const x=width*.5-.216
    m.rod(V(x,.061,.096),V(x,h-.401,.096),.061,0x876f5d,M.steel,7)
    m.rod(V(x,h-.402,.096),V(x,h+.036,.337),.061,0x876f5d,M.steel,7)
    for(let f=0;f<levels;f++)m.box(x,f*pitch+1.628,.064,.163,.054,.208,iron,M.steel)
  }
}

function roof(m,w,z,h,style,kind,lime,near){
  const tile=[0xa95938,0xac4f36,0xb96238,0x974a34,0xb96840][kind%5]
  m.box(0,h+.015,0,2*w+.346,.199,2*z+.338,limestone,M.trim)
  if(style===0){
    for(const d of sides){
      m.box(0,h+.32,d*z,2*w,.464,.178,lime,M.wall)
      m.box(d*w,h+.32,0,.18,.464,2*z+.172,lime,M.wall)
      m.box(0,h+.57,d*z,2*w+.179,.079,.268,slate,M.slate)
      m.box(d*w,h+.57,0,.268,.079,2*z+.268,slate,M.slate)
    }
    m.box(-1.054,h+.979,-.687,2.778,1.746,2.319,lime,M.wall)
    m.box(-1.054,h+1.913,-.687,3.062,.172,2.551,limestone,M.trim)
    if(near){
      m.box(-1.451,h+.977,.497,.806,1.623,.103,0x535756,M.shutter)
      for(const d of sides)m.rod(V(-1.064+d*1.24,h+2.003,-.67),V(-1.064+d*1.24,h+2.861,-.67),.023,iron,M.steel,5)
      m.beam(V(-2.323,h+2.826,-.684),V(.216,h+2.826,-.684),.039,.047,iron,M.steel)
    }
  }else{
    const hip=style===2
    const col=w+.292,depth=z+.331,peak=hip?w*.49:col
    const ridge=d=>V(d*peak,h+1.403,0)
    for(const d of sides){
      const eave=side=>V(side*col,h+.065,d*depth)
      m.quad(eave(-1),eave(1),ridge(-1),ridge(1),tile,M.tile)
      if(hip)m.triangle(V(d*col,h+.065,-depth),V(d*col,h+.065,depth),ridge(d),tile,M.tile)
      else m.triangle(V(d*w,h+.08,-z-.221),V(d*w,h+.08,z+.221),V(d*w,h+1.389,0),lime,M.wall,.811)
      m.box(0,h+.023,d*depth,2*col,.116,.109,0x70503d,M.steel)
      if(near&&hip){
        for(const u of sides)m.rod(eave(u),ridge(u),.081,tile,M.tile,6,1.168)
      }
    }
    m.rod(ridge(-1),ridge(1),.125,tile,M.tile,8,1.128)
  }
  const x=w*.616
  m.box(x,h+.942,-1.303,.736,1.741,.714,lime,M.wall)
  m.box(x,h+1.877,-1.303,.901,.126,.886,slate,M.trim)
  if(!near)return
  for(const t of sides)m.rod(V(x+.191*t,h+1.931,-1.303),V(x+.191*t,h+2.358,-1.303),.154,tile,M.tile,7,1,.118)
  if(kind%3!==1)return
  const pole=(y,t=0)=>V(x+.259,h+y,-1.781+t)
  m.rod(pole(1.491),pole(3.932),.029,iron,M.steel,5)
  m.beam(pole(3.776,-.791),pole(3.776,.791),.023,.038,iron,M.steel)
  for(let i=-2;i<3;i++){
    const p=pole(3.786,i*.362)
    m.box(p.x,p.y,p.z,.932-.116*i,.027,.024,iron,M.steel)
  }
}

export function villa(kind,near=true){
  const m=new Works()
  const [w,z,levels,style,lime,joinery,shade,deck]=houses[kind]
  const h=levels*pitch+.248
  m.box(0,-5.876,0,w+.269,11.957,z+.256,slate,M.stone)
  m.box(0,.168,0,w+.43,.159,z+.504,limestone,M.trim)
  for(let d=0;d<4;d++){
    const start=m.pos.length
    facade(m,d%2?z:w,h,levels,d,kind,lime,joinery,shade,deck,near)
    orient(m,start,d,w*.5,z*.5)
  }
  roof(m,w*.5,z*.5,h,style,kind,lime,near)
  return m.build()
}

function clockFace(m){
  const y=8.944,blue=0x224c57
  const dial=(t,r,z)=>V(r*sin(t),y+r*cos(t),z)
  for(let j=0;j<48;j++){
    const a=j*TAU/48,b=(j+1)*TAU/48
    m.triangle(V(0,y,.146),dial(a,1.174,.146),dial(b,1.174,.146),limestone,M.trim)
    m.quad(dial(a,1.132,.161),dial(b,1.132,.161),dial(a,1.322,.137),dial(b,1.322,.137),blue,M.paint)
    m.quad(dial(a,1.322,.137),dial(b,1.322,.137),dial(a,1.322,-.011),dial(b,1.322,-.011),slate,M.stone)
    if(j%4===0)m.beam(dial(a,.891,.18),dial(a,1.05,.18),.081,.069,iron,M.paint)
  }
  for(const [t,r] of [[-.961,.83],[1.171,.662]]){
    m.beam(dial(t,-.093,.21),dial(t,r,.21),.083,.113,iron,M.steel)
  }
}

export function bellTower(){
  const m=new Works(),lime=0xede1c9
  m.box(0,-4.251,0,5.163,9.254,5.163,slate,M.stone)
  m.box(0,5.791,0,4.438,11.203,4.438,lime,M.wall)
  for(const y of [.469,6.71,10.997,15.33]){
    m.box(0,y-.155,0,4.811,.223,4.811,slate,M.slate)
    m.box(0,y,0,5.032,.194,5.032,limestone,M.trim)
  }
  for(let d=0;d<4;d++){
    const first=m.pos.length
    clockFace(m)
    for(const side of sides){
      m.box(side*1.931,5.563,.038,.367,10.852,.184,limestone,M.trim)
      m.box(side*.419,3.821,.057,.114,2.682,.206,slate,M.stone)
      m.box(side*1.716,13.146,-.156,1.021,4.019,.627,lime,M.wall)
      m.box(side*1.471,13.231,.234,.468,4.061,.247,limestone,M.trim)
      m.box(side*1.541,13.017,.158,.858,.191,.647,slate,M.slate)
    }
    m.box(0,3.832,.037,.771,2.482,.078,0x324844,M.shutter)
    m.box(0,2.558,.153,1.133,.187,.435,limestone,M.trim)
    for(let j=0;j<16;j++){
      const at=(k,r,z)=>V(cos(k*PI/16)*r,13.12+sin(k*PI/16)*r,z)
      const a=at(j,1.24,.027),b=at(j+1,1.24,.027)
      m.quad(a,b,V(a.x,15.231,a.z),V(b.x,15.231,b.z),lime,M.wall)
      m.quad(a,b,at(j,1.24,-.457),at(j+1,1.24,-.457),slate,M.trim,.592)
      m.quad(at(j,1.24,.224),at(j+1,1.24,.224),at(j,1.444,.237),at(j+1,1.444,.237),limestone,M.stone)
    }
    orient(m,first,d,2.224,2.224)
  }
  m.rod(V(0,12.188,0),V(0,13.544,0),.873,0x906938,M.steel,16,1,.565)
  m.rod(V(0,12.005,0),V(0,12.201,0),1.057,0xb69258,M.steel,16,1,.871)
  m.rod(V(0,13.416,0),V(0,15.217,0),.121,iron,M.steel,6)
  m.rod(V(0,15.321,0),V(0,16.488,0),2.13,lime,M.trim,20,1,2.013)
  for(let j=0;j<32;j++){
    const point=(k,l)=>{
      const theta=k*TAU/32,a=l*PI/16,r=2.103*cos(a)
      return V(r*cos(theta),16.386+2.364*sin(a),r*sin(theta))
    }
    for(let f=0;f<7;f++){
      m.quad(point(j,f),point(j+1,f),point(j,f+1),point(j+1,f+1),
        0x2e6c81,M.tile,.949+.128*hash(j+177))
    }
    m.triangle(point(j,7),point(j+1,7),point(0,8),0x2e6c81,M.tile)
    if(j%4===0)for(let k=0;k<8;k++)m.rod(point(j,k),point(j,k+1),.049,0x987d57,M.steel,5)
  }
  m.rod(V(0,18.641,0),V(0,19.72,0),.128,0xa78c53,M.steel,9,1,.043)
  return m.build()
}
