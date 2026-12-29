import * as T from 'three'
import {Kit,SOFT,HIDE,HOOD,CARBON,METAL,PRINT} from './barKit.js'
import {shellMaterial,GRIP} from './kitSurface.js'
import {handSet,pivot,cuff} from './kitHands.js'
import {Model,V} from './models.js'
import {TAU,clamp,smooth,sin,cos,damp} from './route.js'

const black=0x13191f,rubber=0x242c32,composite=0x27343e,steel=0x465158
const bolt=0x9fa8a8,brass=0xb5864a,flare=0xd7552a,line=0xdadfdc
const height=1042,fore=-477
const center=powder=>powder?393:316

// A short turned part. Axis points out of the face visible to the rider.
// Radial bevels, the flat face and its socket share one indexed surface.
function turned(kit,p,axis,rows,color,kind=METAL,n=16){
  const up=V(...axis).normalize()
  const U=V().crossVectors(up,Math.abs(up.y)<.8?V(0,1,0):V(1,0,0)).normalize()
  const W=V().crossVectors(up,U)
  kit.patch(rows.length-1,n,kind,color,(u,v,i)=>{
    const [d,r,c=color]=rows[i],a=TAU*v
    const q=V(...p).addScaledVector(up,d).addScaledVector(U,r*cos(a)).addScaledVector(W,r*sin(a))
    return [q,d,r*a,1,c]
  },false,true)
}
const up=[0,1,0],cross=[1,0,0]
function hex(kit,p,size=1){
  turned(kit,p,up,[[-1.3,5.8*size],[.37,5.72*size],[.72,5.01*size],[.76,3.6*size],[.47,3.28*size]],bolt,METAL,14)
  turned(kit,p,up,[[.69,3.87*size],[.43,2.46*size],[.362,.025]],black,SOFT,6)
}

function clampRing(kit,x,r,length,color,kind=METAL){
  const l=.5*length
  turned(kit,[x,0,0],cross,[[-l,r-3],[-l+.6,r-1],[-l+1.38,r],[l-1.43,r],[l-.61,r-.87],[l,r-4]],color,kind,24)
}
function master(kit,sign){
  // Hydraulic reservoir, bleed screw, brake pivot, shift paddle, adjuster.
  clampRing(kit,-127,16.95,13.2,steel)
  clampRing(kit,-86,15.69,10.76,black)
  const body=kit.loft([
    [16,-109,-2,8,8],[13,-107,-1,17,11],[4,-106,-1,21,16],
    [-6,-106,-2,22,17],[-19,-107,-3,21,16],[-29,-108,-5,19,15],
    [-38,-108,-6,17,13],[-45,-109,-7,14,11],[-52,-111,-8,11,9],
    [-57,-112,-9,7,6],[-59,-112,-9,.01,.01]
  ],composite,METAL,22)
  turned(kit,pivot,up,[[-12,6],[-10,8],[10,8],[13,7],[14,3]],steel,METAL,16)
  if(!kit.low){
    kit.panel(body,1.9,5.31,.341,.66,1.21,black,SOFT,9,13)
    kit.panel(body,3.17,3.43,.382,.562,1.98,steel,METAL,2,9)
    kit.panel(body,3.59,3.81,.382,.497,1.98,brass,METAL,2,8)
    hex(kit,[-101,7,-42],.97);hex(kit,[-121,11,-12],.664)
    turned(kit,[-129,1,13],[0,.22,.98],[[-5,4.66],[1,5.1],[5,4.68],[5.44,.1]],black,METAL)
    kit.tube([[-82,-13,2],[-78,-25,8],[-65,-33,12]],4.86,steel,METAL,9,10)
    kit.tube([[-78,-32,12],[-69,-33,13],[-57,-31,17],[-51,-29,19]],
      t=>7.92*(1.-smooth(.8,1.,t)),rubber,GRIP,9,12,.64)
    if(sign>0){
      kit.tube([[-86,1,-9],[-84,-4,9],[-77,-11,21],[-69,-13,22]],4.86,black,HOOD,10,9)
      kit.tube([[-84,-7,18],[-76,-9,24],[-68,-11,26]],2.32,steel,SOFT,7)
    }
  }
}

function cables(kit,c,sign){
  // Stagger the hydraulic loops in depth and leave a clear path to the LCD.
  // The short control cable follows the bar into an internal grommet.
  const stagger=sign>0?0:19
  const hose=[[-115,-8,-46],[-127,-11,-65],[-152,-16,-92-stagger],
    [-.62*c,-21,-124-stagger],[-.8*c,-33,-143-stagger],
    [-c+18,-51,-136-stagger],[-c-33,-92,-84-stagger],[-c-43,-124,-26],
    [-c-49,-141,11],[-c-45,-148,34],[-c-44,-152,39]]
  kit.tube(hose,2.76,0x20252b,HIDE,46,9)
  if(kit.low)return
  kit.tube(hose.slice(0,2),5.35,steel,METAL,6,12)
  kit.tube([hose[1],[-135,-12,-74-stagger*.34]],4.118,black,HOOD,6)
  kit.tube([[-124,-10,-61],[-126,-11,-64]],5.687,brass,METAL,3,12)
  const cable=[[-88,-9,-9],[-123,-21,-41],[-147,-27,-48],
    [-.68*c,-39,-51],[-.74*c,-48,-38],[-.78*c,-47,-25]]
  kit.tube(cable,1.93,black,SOFT,33,8)
  kit.tube(cable.slice(-2),3.07,rubber,HOOD,5)
  kit.tube([cable.at(-1),[-.78*c,-43,-23]],5.38,black,HOOD,4,7)
}
function riser(kit,c,sign){
  const length=c-148
  const point=(x,v,extra=0)=>{
    const u=smooth(17,length,x),a=v*TAU
    const d=1.-smooth(34,length,x)
    const r=11.1+6.4*d+extra
    return V(x-c,-37*(1.-u)+r*cos(a),-30*(1.-u)+r*sin(a))
  }
  kit.patch(kit.low?17:55,25,CARBON,composite,(u,v)=>{
    const x=(c+68)*u
    return [point(x,v),x,v*88]
  },false,true)
  // The grip follows a 22.2 mm bar end. A thin, flared outside lip
  // supports the little finger. The bilateral lock rings remain visible.
  turned(kit,[0,0,0],cross,[[-72,13],[-70,16],[-64,16.93],[-57,15.94],[-38,15.12],
    [-14,15.74],[6,16.12],[24,16.2],[46,16.48],[57,16.73],[62,18.5],[68,18.3],[69,12]],rubber,GRIP,28)
  clampRing(kit,-70,18.4,9.7,steel)
  clampRing(kit,68,18.17,7.31,black,HOOD)
  turned(kit,[71,0,0],cross,[[0,15],[1,14],[1.19,1]],black,SOFT,20)
  if(kit.low)return
  hex(kit,[-70,18,0],.67)
  const lineAt=(x,w,color,kind=PRINT,arc=.56,offset=0)=>{
    kit.patch(2,14,kind,color,(u,v)=>{
      const q=point(x+u*w,arc*(v-.5)+offset,.424)
      return [q,x+u*w,v*arc*106]
    })
  }
  lineAt(35,4,black)
  lineAt(41,1,brass,METAL)
  lineAt(43,1.24,steel)
  for(let i=0;i<8;i++)lineAt(48+i*3.7,.81,i===3?line:0xa5b1bc,PRINT,i%3===0?.109:.061,.089)
  lineAt(length-6,1.71,steel)
  lineAt(length-3.31,1,0x9aacae)
  const start=85,end=Math.min(160,length-13)
  if(sign>0){
    for(const x of [start+5,start+23,end-18])lineAt(x,1,0x909aa3,PRINT,.051,.045)
    lineAt(start,2.9,0xaa492b,PRINT,.087,.045)
    lineAt(start+11,end-start-25,0x5b646a,PRINT,.011,.021)
  }
  else for(let i=0;i<3;i++){
    const x=112+i*6.51
    kit.patch(3,10,PRINT,i===2?flare:0x818b91,(u,v)=>{
      const q=point(x+u*3.41+7.68*v,.123-.17*v,.491)
      return [q,q.x,q.y]
    },true)
  }
}

function stem(kit,c){
  // The faceplate wraps round the centre of the bar; the stem cap and
  // headset are concentric with the steering axis.
  const clamp=[21-c,-37,-30]
  turned(kit,clamp,cross,[[-12,18],[-11,22],[-8,24],[8,24],[11,22],[12,18]],steel,METAL,22)
  for(const z of [-46,-14]){
    turned(kit,[19-c,-37,z],up,[[-12,9],[9,10],[16,8],[17,2]],composite,METAL,14)
    if(!kit.low)hex(kit,[19-c,-19.62,z])
  }
  if(kit.low)return
  kit.tube([[12-c,-36,-17],[14-c,-44,2],[14-c,-53,39],[12-c,-61,67]],14.821,composite,CARBON,12,15)
  kit.tube([[9-c,-45,-41],[8-c,-32,-62],[12-c,-26,-75]],8.81,black,HOOD,9,10)
}
function half(powder,sign,low){
  const kit=new Kit(low),c=center(powder)
  riser(kit,c,sign);stem(kit,c);master(kit,sign);cables(kit,c,sign)
  const shadow=[[-106,-3,-16,18],[-94,-7,-37,11],[-127,0,0,16],
    [11,21,8,34],[-29,23,6,22],[-44,-12,8,15],[-59,11,0,14],
    [-c,-25,-63,49],[-c+28,-34,-26,25]]
  return kit.geometry(shadow)
}
function cap(low){
  const kit=new Kit(low)
  const axis=[0,.952,.305],top=[0,979,-409]
  turned(kit,top,axis,[[-48,24],[-41,29],[-34,31],[11,31],[13,30],
    [15,27],[16,23],[17,22],[18,.1]],composite,METAL,34)
  if(!low){
    turned(kit,top,axis,[[14,29],[15,29],[16,28],[17,26]],brass,METAL,33)
    turned(kit,top,axis,[[16,24],[18,24],[19,20],[19.5,8],[20,5]],black,CARBON,32)
    hex(kit,[0,999,-402],1.17)
  }
  return kit.geometry()
}

// Fine stitches and hardware are well below a shadow-map texel. Keep
// their combined shape and steering motion in a single small depth mesh.
function silhouette(powder){
  const m=new Model(),c=center(powder)*.001
  for(const s of [-1,1]){
    const p=[(c-.148)*s,1.042,-.477]
    m.line([0,1.005,-.507],p,.018,.013,black,6)
    m.line(p,[(c+.069)*s,1.042,-.477],.014,.017,black,6)
    m.ball([s*c,1.068,-.456],[.052,.035,.078],black)
    m.line([s*(c-.113),1.034,-.503],[s*(c-.044),1.032,-.531],.013,.009,black)
  }
  return m.build()
}
const cache=[]
function parts(powder,first){
  const n=2*(+first)+(+powder),low=!first
  return cache[n]??={...handSet(low),cap:cap(low),shade:first?silhouette(powder):null,
    bar:[half(powder,-1,low),half(powder,1,low)]}
}
const material=new T.MeshStandardMaterial({roughness:.593,vertexColors:true,side:T.DoubleSide})
const axle=V(0,.975,-.410),axis=V(0,.952,.305).normalize()
const carpal=V(...cuff).multiplyScalar(.001)
const group=parent=>{const g=new T.Group();parent.add(g);return g}
function part(root,geometry,name){
  const mesh=new T.Mesh(geometry,material)
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
  root.add(mesh)
  return mesh
}
export class TrailBars {
  constructor(parent,guide,light,shadowOnly){
    this.steer=group(parent);this.steer.position.copy(axle)
    this.front=group(this.steer);this.front.position.copy(axle).negate()
    this.pressure=0;this.previous=-1
    if(!guide)this.fabric=shellMaterial(light)
    const initial=parts(false,false)
    this.cap=part(this.front,initial.cap,'Headset')
    if(!guide){
      this.shade=part(this.front,initial.cap,'Bar shadow')
      this.shade.material=shadowOnly
    }
    this.grips=[-1,1].map((side,i)=>{
      const body=group(this.front)
      body.scale.x=side
      const grip=part(body,initial.bar[i],'Riser, hoses and controls')
      const blade=part(body,initial.blade,'Hydraulic brake lever')
      const glove=part(body,initial.glove,'Glove')
      return {body,grip,blade,glove,side}
    })
    this.unsteer=new T.Quaternion()
  }
  equip(powder,first){
    if(this.powder===powder&&this.first===first)return
    const which=parts(powder,first),surface=first?this.fabric:material
    this.powder=powder;this.first=first
    this.cap.geometry=which.cap;this.cap.material=surface
    this.cap.castShadow=!first
    if(this.shade){
      this.shade.visible=first
      if(first)this.shade.geometry=which.shade
    }
    for(const [i,{body,grip,blade,glove,side}] of this.grips.entries()){
      body.position.set(side*center(powder)*.001,height*.001,fore*.001)
      grip.geometry=which.bar[i];grip.material=surface
      blade.geometry=which.blade;blade.material=surface
      glove.geometry=which.glove;glove.material=surface
      grip.castShadow=blade.castShadow=glove.castShadow=!first
      glove.updateMorphTargets()
    }
  }
  update(state,r,time,first,road=!!r.alpine){
    if(road){this.previous=-1;return}
    const powder=!!r.powder
    this.equip(powder,first)
    const dt=time-this.previous,amount=+!!state.braking
    const seek=Math.abs(this.station-r.s)>24
    this.pressure=this.previous<0||seek||dt<0||dt>.4?amount:damp(this.pressure,amount,16,dt)
    this.previous=time;this.station=r.s
    // The bars, contacts, LCD, fork and ski share the steering axis.
    const yaw=clamp(-1.124*r.curvature-.023*(state.steer||0),-.165,.165)
    this.steer.quaternion.setFromAxisAngle(axis,yaw*smooth(0,3,state.speed)*(1-.89*r.surf))
    this.unsteer.copy(this.steer.quaternion).invert()
    if(first)this.fabric.userData.load.set(r.surf,powder?.513:r.snow?.227:0,r.extreme&&!r.snow?.213:0)
  }
  wrist(side,balance,reach){
    const {body,glove,blade}=this.grips[side<0?0:1]
    const at=carpal.clone().multiply(body.scale).add(body.position)
      .sub(axle).applyQuaternion(this.steer.quaternion).add(axle)
    glove.morphTargetInfluences[0]=this.pressure*(1-balance)
    if(!this.first)glove.morphTargetInfluences[1]=balance
    blade.morphTargetInfluences[0]=this.pressure*(1-balance)
    glove.rotation.set(-.32*balance,-1.03*balance,.33*balance,'YXZ')
    glove.position.setScalar(0)
    if(balance){
      const offset=reach.sub(at).multiplyScalar(balance)
      at.add(offset)
      offset.applyQuaternion(this.unsteer).multiply(body.scale)
      glove.position.copy(carpal).applyQuaternion(glove.quaternion).negate().add(carpal).add(offset)
    }
    return at
  }
}
