import * as T from 'three'
import {Model,V,paint} from './models.js'
import {rideHair,rideFringe,chignon} from './groom.js'
import {drops} from './jewellery.js'
import {shellGeometry,shellMaterial} from './helmetShell.js'
import {faceSteps} from './face.js'
import {assemble} from './assembly.js'
import {tints,kits,helmetStyle,cityShell} from './fit.js'
import {shieldPoint,shieldMaterial} from './shield.js'
import {PI,TAU,sin,cos} from './route.js'

const ink=0x151b25,carbon=0x293239
const surface=(roughness,metalness=0)=>new T.MeshStandardMaterial({vertexColors:true,roughness,metalness})
const nylon=surface(.68),shell=shellMaterial(),lens=shieldMaterial()
function add(parent,geometry,material){
  const mesh=new T.Mesh(geometry,material)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
}
function tube(m,points,width,col,n=14){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  m.put(new T.TubeGeometry(path,n,width,7),col,[0,0,0])
}
// Horizontal parameter runs left to right across the face. Vertical
// parameter runs from the jaw to the crown. Average the two seam normals.
function patch(nx,ny,shape,wrap=false,flip=false){
  const pos=[],rgb=[],ix=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const [p,c]=shape(i/nx,j/ny)
    pos.push(...p);rgb.push(c.r,c.g,c.b)
    if(j===ny||i===nx)continue
    const k=i+j*(nx+1),a=k+nx+1
    if(flip)ix.push(k,k+1,a,k+1,a+1,a)
    else ix.push(k,a,k+1,k+1,a,a+1)
  }
  const g=new T.BufferGeometry()
  g.setIndex(ix)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.computeVertexNormals()
  if(wrap){
    const n=g.attributes.normal
    for(let j=0;j<=ny;j++){
      const k=j*(nx+1),v=V().fromBufferAttribute(n,k).add(V().fromBufferAttribute(n,k+nx)).normalize()
      n.setXYZ(k,v.x,v.y,v.z);n.setXYZ(k+nx,v.x,v.y,v.z)
    }
  }
  return g
}
// Sample the lower half of the sculpt in a vertical fan. Each spoke
// follows a shallow curve under the chin and back towards the ear.
// A narrow radial maximum tolerates gaps in the vertex sampling.
export function chinFit(position){
  const line=[]
  for(let i=0;i<=9;i++){
    const a=1.31*i/9,u=sin(a),v=cos(a)
    const z=-.066+.046*(1-v)
    let r=.046
    for(let k=0;k<position.count;k++){
      const dz=position.getZ(k)-z
      if(Math.abs(dz)>.014)continue
      const x=Math.abs(position.getX(k)),y=-.04-position.getY(k)
      const t=x*v-y*u
      r=Math.max(r,x*u+y*v-45*(t*t+dz*dz))
    }
    const d=r+.0024
    line.push([d*u,-.04-d*v,z])
  }
  return line
}
// Flatten the cord against the face while retaining a rounded woven edge.
function webbing(m,points,side=0){
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  const steps=side?14:36
  const geo=new T.TubeGeometry(path,steps,1,8)
  const p=geo.attributes.position
  for(let i=0;i<=steps;i++){
    const a=path.getPointAt(i/steps)
    const normal=side?V(side,0,0):V(a.x,a.y+.04,0).normalize()
    const width=V().crossVectors(normal,geo.tangents[i]).normalize()
    normal.crossVectors(geo.tangents[i],width)
    for(let j=0;j<=8;j++){
      const angle=j*TAU/8
      const point=a.clone().addScaledVector(normal,.00152*cos(angle)).addScaledVector(width,.00566*sin(angle))
      p.setXYZ(i*9+j,point.x,point.y,point.z)
    }
  }
  geo.computeVertexNormals()
  m.put(geo,ink,[0,0,0])
}
function helmet(head,signal,base,hair,powder,trail,shield,city,face){
  const m=new Model()
  add(head,shellGeometry(signal,base,city,trail,powder),shell)
  m.ball([0,.049,.011],[.100,.024,.13],ink)
  // Use the neutral face before the neck seam or eyes move. The fitted
  // webbing is merged into the helmet and costs no extra frame updates.
  const strap=chinFit(face.geometry.attributes.position)
  const [x,y,z]=strap.at(-1)
  webbing(m,[...strap.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...strap])
  m.ball([0,-.004,.04],[.078,.074,.073],hair)
  for(const s of [-1,1]){
    const clip=[s*(x+.004),y,z]
    webbing(m,[[s*.09,.026,-.054],[s*.08,-.016,-.045],clip],s)
    webbing(m,[[s*.085,.024,.064],[s*.081,-.035,.032],clip],s)
    m.box(clip,[.006,.013,.014],carbon,[-.31,0,.31*s])
    m.box([s*(x+.007),y-.001,z],[.0015,.005,.008],signal,[-.31,0,.31*s])
    m.box([s*.102,.027,.001],[.006,.009,.05],signal,[-.13,0,0])
    m.ball([s*.047,.012,.116],[.02,.015,.016],carbon)
    m.ball([s*.047,.013,.128],[.012,.005,.005],signal)
  }
  m.box([0,.006,.122],[.051,.016,.018],carbon)
  m.box([0,.006,.132],[.035,.005,.004],signal)
  if(trail){
    m.ball([0,.057,-.112],[.109,.006,.063],base,[.132,0,0])
    m.ball([0,.053,-.113],[.108,.005,.064],ink,[.132,0,0])
  }
  add(head,m.build(),nylon)
  if(!shield&&!powder)return
  const seal=new Model()
  const visor=(u,v)=>shieldPoint(u,v,powder)
  const pigment=paint(powder?0xfa8a27:0x1488ac)
  add(head,patch(66,18,(u,v)=>[visor(u,v),pigment]),lens)
  for(const v of [0,1])tube(seal,Array.from({length:35},(_,i)=>visor(i/34,v)),v?.00364:powder?.0039:.0013,ink,34)
  for(const s of [-1,1]){
    const u=s<0?0:1
    tube(seal,[visor(u,0),visor(u,.5),visor(u,1)],.0042,ink,6)
    tube(seal,[visor(u,.68),[s*.089,.009,-.027],[s*.083,.009,.005],[s*.079,-.014,.031]],.0047,ink)
    const a=visor(.5+s*.037,0)
    tube(seal,[a,[s*.009,-.014,a[2]+.005],[s*.012,-.02,a[2]+.013]],.0021,carbon,8)
    seal.ball([s*.011,-.0205,a[2]+.016],[.0032,.0081,.0046],ink,[-.22,-s*.35,.29*s])
    seal.ball([s*.091,.006,-.036],[.003,.004,.012],signal)
    seal.box([s*.091,.007,-.025],[.0034,.0039,.016],carbon,[.063,s*.206,0])
    seal.cyl([s*.093,.007,-.027],.0021,.0021,.0038,signal,9,[0,0,PI/2])
  }
  add(head,seal.build(),nylon)
}

export function portrait(kit,torso,p,powder,trail,pack){
  return assemble(portraitSteps(kit,torso,p,powder,trail,pack))
}
export function* portraitSteps(kit,torso,p,powder,trail,pack){
  const head=new T.Group();kit.add(head)
  const hair=tints[p.tint],style=helmetStyle(p),[base,,signal]=kits[p.jersey]
  const facial=yield* faceSteps(head,p)
  yield
  const gear=new T.Group(),hairdo=new T.Group()
  head.add(gear,hairdo)
  head.userData.gear=gear;head.userData.hairdo=hairdo
  hairdo.visible=false
  facial.jewel=drops(head,facial.face,p)
  const urban=cityShell(p.outfit)
  helmet(gear,signal,base,hair,powder,trail,p.visor==='shade'||(p.visor==='autoLens'&&!urban),urban,facial.face)
  yield
  rideFringe(gear,p,style)
  yield
  if(style==='knot'){
    // Tuck the coil below the rear adjuster so it follows the skull.
    const wrap=new T.Group()
    wrap.position.set(0,-.011,.028);wrap.scale.setScalar(.88)
    gear.add(wrap)
    chignon(wrap,hair)
  }
  const moveHair=!['crop','knot','bob','swell'].includes(style)?rideHair(torso,head,style,hair,signal,powder,pack):null
  return {head,moveHair,hairdo,gear,facial}
}
