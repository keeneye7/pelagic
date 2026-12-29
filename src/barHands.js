import * as T from 'three'
import {dropWrist,hoodWrist} from './roadPose.js'
import {V} from './models.js'
import {sin,cos,TAU,PI,min,smooth,mix,abs} from './route.js'
import {Kit,fingerFinish,glovePanels,install,SOFT,MESH,HIDE,HOOD,CARBON,WRAP,METAL,SEAM,PRINT} from './barKit.js'

const black=0x11161a,graphite=0x242b31,leather=0x1d2227,satin=0x30383f
const web=0x31373d,hem=0x11171a,thread=0x6e7779,silver=0x9ca7af,white=0xe5edeb,signal=0xff5022

function piping(kit,at,side,r=.74,color=hem,kind=HIDE,count=13){
  const points=Array.from({length:count},(_,i)=>at(i/(count-1),side).toArray())
  kit.tube(points,r,color,kind,count,5)
}

const contact=[
  [235,1019,-553,26],[230,1022,-577,24],[225,1028,-594,17],
  [191,1012,-551,16],[185,1003,-564,14],[185,993,-576,13],
  [212,1038,-602,12],[215,1041,-615,12],[222,1038,-631,11],
  [240,1029,-596,12],[245,1028,-612,12],[248,1022,-627,11],
  [223,991,-577,19],[218,994,-610,21],[216,999,-623,21],
  [208,1025,-643,20],[203,1030,-657,19],[202,1041,-669,15],
  [194,996,-524,17],[216,989,-546,17],[223,980,-574,17],
  [232,942,-613,17],[239,908,-613,17],[5,1020,-513,30]
]

function palm(kit){
  // Match the end of the forearm at (239, 1014, -503). The across-palm
  // slope and finger stagger increase from the carpal joint to the knuckles.
  const surface=kit.loft([
    [-472,249,1007,30,27,-.08],[-476,247,1008,44,44,-.11],
    [-480,246,1009,45.5,44.5,-.14],[-488,244,1011,44,43,-.16],
    [-498,241,1013,42,40,-.18],[-504,239,1015,40,37,-.2],
    [-510,238,1016,39,33,-.22],[-517,237,1019,37,29,-.24,1],
    [-525,236,1021,39,29,-.247,2],[-536,235,1022,42,28,-.286,3],
    [-546,235,1022,43,27,-.308,5],[-557,234,1022,45,26,-.317,7],
    [-567,233,1022,46,25,-.397,9],[-576,233,1022,46,24,-.434,11],
    [-585,232,1022,46,22,-.471,13],[-592,231,1022,45,20,-.483,14],
    [-600,230,1020,41,17,-.519,15],[-606,230,1019,34,14,-.58,15],
    [-611,229,1016,24,11,-.624,11],[-615,229,1016,12,7,-.67,5],
    [-617,229,1015,.23,.21,-.7]
  ],leather,HIDE,36,{tone:(i,v)=>.6+.42*smooth(.158,.459,.5-abs(v-.5))})
  if(kit.low)return glovePanels(kit,surface)
  // Overlapping textile and leather panels follow the dorsal surface.
  const back=kit.panel(surface,6.42,14.47,t=>.354-.049*sin(t*PI),t=>.677+.029*sin(t*PI),.624,web,MESH,17,20)
  for(const side of [0,1]){
    piping(kit,back,side,1.06)
    piping(kit,back,side?.974:.026,.5,thread,SEAM)
  }
  const thumb=kit.panel(surface,7.25,14.62,t=>.198+.022*t,t=>.329-.045*sin(PI*t),.774,graphite,HIDE,13,8)
  piping(kit,thumb,1,.81)
  for(let i=0;i<4;i++){
    const x=.343+i*.097
    // Four segmented protectors, with flexible mesh between them.
    const pad=kit.panel(surface,12.48+abs(i-1.48)*.5,16.19-i*.077,
      t=>x+.007-.018*sin(PI*t),t=>x+.059+.014*sin(PI*t),1.352,graphite,HIDE,7,7)
    piping(kit,pad,0,.684,hem)
    piping(kit,pad,1,.684,hem)
    for(const n of [0,1]){
      kit.panel(surface,13.79+n*.47+abs(i-1.47)*.25,13.972+n*.47+abs(i-1.47)*.25,
        x+.004,x+.061,1.97,n?satin:0x47515a,SOFT,2,6)
    }
  }
  // Reinforced cuff, pull tab and a small two-colour reflective transfer.
  const strap=kit.panel(surface,1.22,5.98,.213,.737,1.248,black,HOOD,9,20)
  for(const v of [0,1])piping(kit,strap,v,.85)
  kit.panel(surface,2.14,5.12,t=>.323+.017*t,t=>.511+.018*t,2.11,satin,HIDE,5,10)
  for(let i=0;i<3;i++){
    const x=.423+i*.032
    kit.panel(surface,2.75,4.45+i*.19,t=>x+.024*t,t=>x+.014+.024*t,2.73,i===2?signal:white,PRINT,4,3)
  }
  const flap=kit.panel(surface,5.23,6.21,.54,.668,1.74,satin,HIDE,2,6)
  piping(kit,flap,.956,.913,signal,PRINT,5)
  // Subtle raised seams pick up light even in a gallery.
  for(const col of [.436,.531,.623]){
    const seam=kit.panel(surface,7.48,12.98,t=>col+.022*(1.-t),t=>col+.024*(1.-t)+.006,.93,0x262b30,HIDE,11,2)
    piping(kit,seam,1,.48,0x626b71,SEAM)
  }
}

function digits(pressure,low,drop){
  const kit=new Kit(low)
  const p=pressure
  // Extend the thumb down the *inside* of the hood. The index and middle
  // fingers reach over the blade. Ring and little finger encircle the drop.
  const joints=drop?dropContacts(pressure):[
    [[219,1022,-524],[207,1020,-538],[196,1016,-553],[189,1008,-566],
      [187,996,-576],[190,985,-584],[199,976,-588],[208,974,-588],[218,974,-583]],
    [[214,1033+4*p,-579+2*p],[213,1042+5*p,-594+3*p],[215,1044+6*p,-613+3*p],
      [222,1038+5*p,-631+3*p],[225,1031+3*p,-649+3*p],[222,1024,-667+2*p],
      [212,1016,-677+1.7*p],[200,1014,-674+1.7*p],[195,1014,-664+p]],
    [[236,1026+4*p,-575+2*p],[239,1034+5*p,-592+3*p],[245,1032+6*p,-611+3*p],
      [248,1024+5*p,-627+4*p],[246,1004+3*p,-646+6*p],[238,989,-666+6*p],
      [226,984,-678+7*p],[213,983,-675+7*p],[207,984,-667+7*p]],
    [[252,1011,-564],[256,1013,-577],[261,1008,-591],
      [262,993,-603],[255,979,-606],[245,966,-605],[233,959,-599],[222,961,-595]],
    [[255,1002,-550],[262,994,-563],[266,981,-570],
      [263,970,-575],[253,960,-575],[241,958,-570],[231,961,-566]]
  ]
  for(let i=0;i<joints.length;i++){
    const pts=joints[i],r=[15.48,11.92,11.36,10.61,9.79][i]
    const diameter=t=>{
      const bump=.074*cos(5.98*PI*t+.96)-.036*cos(11.5*PI*t)
      return r*(1.+bump+.176*(1.-smooth(.08,.543,t))-.116*t)*Math.sqrt(1.-smooth(.897,1.001,t)**2)
    }
    const at=kit.tube(pts,diameter,i===0?graphite:leather,HIDE,28,14,i===0?.955:.94,fingerFinish)
    if(low)continue
    const seam=i===0?V(-.8,.77,.09):V(.68,.9,-.06)
    const edge=Array.from({length:16},(_,j)=>at(j+3,seam))
    kit.tube(edge,.737,black,HIDE,16,5)
    if(i<3){
      const stitch=i===0?V(-.57,.98,.1):V(.47,.96,-.1)
      kit.tube(Array.from({length:13},(_,j)=>at(j+4,stitch)),.495,0x626a70,SEAM,13,5)
    }
  }
  return kit.geometry(drop?dropShadow:contact)
}

function wrappedBar(kit){
  const path=new T.CatmullRomCurve3([
    [0,1002,-514],[51,1004,-518],[117,1013,-533],[161,1016,-540],
    [197,996,-524],[219,989,-546],[223,980,-574],[226,966,-597],
    [232,942,-613],[239,908,-613],[247,871,-585],[253,852,-537],[256,846,-456]
  ].map(p=>V(...p)))
  const length=path.getLength(),n=118
  const axis=V(0,1,0),rows=[]
  for(let i=0;i<=n;i++){
    const t=i/n,fwd=path.getTangentAt(t)
    axis.addScaledVector(fwd,-axis.dot(fwd)).normalize()
    rows.push([path.getPointAt(t),axis.clone(),V().crossVectors(fwd,axis)])
  }
  // Spiral laps sit over the aero-section carbon bar and the curved drops.
  for(const [start,end,kind,tint] of [[0,124,CARBON,satin],[124,131,SOFT,black],[131,length,WRAP,graphite]]){
    const count=Math.ceil((end-start)/(kit.low?9.5:kind===WRAP?4.2:5.6))
    kit.patch(count,14,kind,tint,(u,v)=>{
      const d=mix(start,end,u),t=d/length
      const f=t*n,i=min(n-1,Math.floor(f))
      const [a,b,c]=rows[i],[e,g,h]=rows[i+1],w=f-i
      const p=a.clone().lerp(e,w)
      const circular=smooth(124,212,d)
      const overlap=1.-smooth(0,.186,((d+v*16.65)%16.65)/16.65)
      const r=kind===WRAP?1.41-.731*overlap:kind===SOFT?1.21:0
      const high=mix(10.28,15.46,circular)+r
      const wide=mix(23.72,15.46,circular)+r
      p.addScaledVector(b.clone().lerp(g,w),high*cos(TAU*v))
      p.addScaledVector(c.clone().lerp(h,w),wide*sin(TAU*v))
      return [p,d,v*106]
    },false,true)
  }
  if(kit.low)return
  for(const [x,col,r] of [[34,black,1.58],[37,silver,.516]]){
    const band=Array.from({length:17},(_,i)=>[x,1003+10.799*cos(TAU*i/16),-517+23.862*sin(TAU*i/16)])
    kit.tube(band,r,col,METAL,20,6)
  }
  kit.tube([[256,846,-461],[256,846,-454],[256,846,-450]],t=>17.35*(1.-smooth(.71,1.0,t)),black,SOFT,7,14)
}

function hoods(kit){
  // Curved brake hood with a flat thumb shelf and a tapered, fluted nose.
  const nose=kit.loft([
    [-551,223,986,15,16,-.11],[-564,223,990,20,17,-.12],
    [-578,223,991,21,18,-.13],[-592,222,992,21,21,-.14],
    [-610,218,994,21,22,-.176],[-623,216,999,20,24,-.19],
    [-634,212,1008,20,29,-.207],[-641,208,1015,19,32,-.19],
    [-648,205,1022,19,34,-.139],[-657,203,1029,18,30,-.123],
    [-667,202,1037,17,23,-.11],[-673,202,1041,16,18,-.09],
    [-678,202,1043,12,12,-.07],[-681,202,1043,.08,.08]
  ],black,HOOD,24)
  if(kit.low)return
  kit.panel(nose,7.42,10.92,.222,.581,.84,graphite,SOFT,9,15)
  for(let i=0;i<4;i++){
    const base=7.51+i*.698
    kit.panel(nose,base,base+.147,.316,.543,1.39,i===3?0x828990:0x373c41,HOOD,2,8)
  }
  kit.tube([[192,1041,-645],[191,1044,-649],[190,1047,-653]],.961,silver,METAL,6,6)
  kit.tube([[227,1021,-644],[231,1021,-644]],4.54,silver,METAL,3,9)
  kit.tube([[230,1021,-644],[232,1021,-644]],2.46,black,SOFT,2,6)
}

function hose(kit,side){
  const reach=side>0?0:17
  const path=[[114,999,-522],[135,978,-562],[146,956,-622-reach],
    [126,934,-677-reach],[74,917,-711-reach],[-6,883,-682-reach],
    [-34,842,-593],[9,814,-468],[12,805,-437]]
  kit.tube(path,2.54,0x171c21,HIDE,48,8)
  if(kit.low)return
  kit.tube([[11,809,-451],[12,805,-437]],4.12,black,HOOD,4,8)
  kit.tube([path[0],[122,991,-539]],3.91,black,HOOD,4,8)
  kit.tube([[121,992,-537],[123,990,-541]],4.26,0x90999f,METAL,2,7)
}

function blade(low){
  const kit=new Kit(low)
  kit.tube([[0,3,2],[3,-14,-9],[11,-39,-11],[20,-76,-6],[30,-116,3],[36,-145,11],[36,-153,10]],
    t=>(9.72-2.12*sin(PI*t))*(1.-smooth(.967,1.,t)),graphite,CARBON,26,12,.831)
  if(!low)kit.tube([[-5,-2,-4],[-2,-19,-13],[8,-61,-12],[19,-98,-8],[26,-122,-3]],1.21,silver,METAL,17,6)
  kit.tube([[9,-53,-4],[11,-68,1],[28,-107,16],[31,-112,15]],4.71,black,SOFT,15,8)
  return kit.geometry()
}

function controls(low,drop){
  const bars=[-1,1].map(sign=>{
    const kit=new Kit(low)
    wrappedBar(kit);hoods(kit)
    if(!drop)hose(kit,sign)
    const start=kit.finish.length
    palm(kit)
    if(drop)turnGlove(kit,start)
    const geo=kit.geometry(drop?dropShadow:contact)
    if(!low){
      // Tension the back of the glove at the metacarpals. Leave the wrist
      // and the heel of the palm on the hood as the lever travels inward.
      const target=geo.attributes.position.clone()
      for(let i=start;i<target.count;i++){
        const x=target.getX(i),y=target.getY(i),z=target.getZ(i)
        const pull=drop?smooth(.576,.644,-z)*smooth(.908,.961,y):smooth(.527,.598,-z)*smooth(1.006,1.033,y)*(1.-smooth(.245,.271,x))
        target.setXYZ(i,x-.00142*pull,y+.00486*pull,z+.0037*pull)
      }
      geo.morphAttributes.position=[target]
      geo.morphAttributes.normal=[geo.attributes.normal]
    }
    return geo
  })
  const rest=digits(0,low,drop),bent=digits(1,low,drop)
  for(const key of ['position','normal'])rest.morphAttributes[key]=[bent.getAttribute(key)]
  return {bars,fingers:rest,lever:blade(low)}
}

let close,far,lowGrip,highGrip
const bareBars=[]
export function grip(parent,side,light){
  close??=controls(false)
  far??=controls(true)
  const group=new T.Group(),index=side<0?0:1
  group.scale.x=side;parent.add(group)
  const hood=install(group,far.bars[index],'Hood, tape and glove',light)
  const fingers=install(group,far.fingers,'Fingers',light)
  const handle=install(group,far.lever,'Brake lever',light)
  handle.position.set(.211,1.021,-.657)
  return {bare(){
    if(!bareBars[index]){
      const kit=new Kit(true)
      wrappedBar(kit);hoods(kit);hose(kit,side)
      bareBars[index]=kit.geometry()
    }
    hood.geometry=bareBars[index]
    fingers.visible=false
  },squeeze(amount,first,drop){
    fingers.visible=true
    const detail=drop?(first?(highGrip??=controls(false,true)):(lowGrip??=controls(true,true))):first?close:far
    hood.geometry=detail.bars[index]
    fingers.geometry=detail.fingers
    handle.geometry=detail.lever
    if(first){
      if(!hood.morphTargetInfluences)hood.updateMorphTargets()
      hood.morphTargetInfluences[0]=amount
    }
    fingers.morphTargetInfluences[0]=amount
    handle.rotation.x=-.182*amount
  }}
}

// The palms turn inwards on the lower bend. Reuse the stitched pattern,
// with a separate set of finger joint centres wrapped around the drops.
const dropShadow=[
  ...contact.slice(13),[258,913,-594,27],[237,909,-599,17],[232,944,-609,19],
  [245,882,-592,20],[266,951,-601,12],[255,926,-644,12],[247,926,-662,11],
  [272,913,-601,19],[282,919,-567,15],[258,885,-571,14]
]
function turnGlove(kit,start){
  const c=cos(-1.28),s=sin(-1.28)
  for(let i=start;i<kit.finish.length;i++){
    const j=i*3
    const x=kit.p[j]-hoodWrist[0],y=kit.p[j+1]-hoodWrist[1],z=kit.p[j+2]-hoodWrist[2]
    kit.p[j]=dropWrist[0]+c*x-s*y+.084*z
    kit.p[j+1]=dropWrist[1]+s*x+c*y-.033*z
    kit.p[j+2]=dropWrist[2]+z
  }
}
function dropContacts(p){
  return [
    [[255,937,-545],[247,943,-551],[233,954,-561],[219,958,-575],
      [211,956,-592],[204,943,-607],[204,925,-609],[211,917,-608]],
    [[269,936,-598],[264,947,-613],[259,950,-628+5*p],[257,946,-647+10*p],
      [253,942,-662+14*p],[244,939,-678+15*p],[231,938,-684+15*p],
      [217,938,-681+15*p],[214,939,-673+15*p]],
    [[269,918,-593],[271,923,-614],[266,924,-634+8*p],[264,920,-651+12*p],
      [262,918,-667+18*p],[255,915,-678+19*p],[241,913,-681+19*p],
      [229,913,-679+19*p],[225,914,-671+19*p]],
    [[259,899,-582],[268,901,-599],[268,898,-613],[260,894,-628],
      [245,891,-635],[230,888,-634],[219,884,-623],[218,881,-610]],
    [[251,881,-566],[259,879,-577],[262,875,-590],[255,871,-602],
      [242,870,-607],[231,871,-601],[224,872,-590],[224,874,-578]]
  ]
}
