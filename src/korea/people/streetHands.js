// SPDX-License-Identifier: MIT
import {
  CatmullRomCurve3,Color,DynamicDrawUsage,Euler,MeshStandardMaterial,Vector3,
  Quaternion,BufferGeometry,Float32BufferAttribute
} from 'three'
import {surfaces} from '../../riderData.js'
import {sprite} from './shape.js'

const vec=(...p)=>new Vector3(...p)
const material=new MeshStandardMaterial({vertexColors:true,roughness:.625})
const {sin,cos,PI,abs,max}=Math
const cityTilt=new Quaternion().setFromEuler(new Euler(-.045,-.395,.078,'YXZ'))
const lowTilt=new Quaternion().setFromEuler(new Euler(-.258,0,-PI*.5))
const proportions=a=>Math.min(1.088,Math.max(.94,a.fit.height/178))
// A hand is local to the wrist. Axis X runs from index to little finger,
// Y is dorsal and the bar passes through the origin. Turn this frame for
// under-seat controls, then mirror the complete hand and handle together.
export function gripFrame(a,side){
  const scale=proportions(a)
  const tilt=a.city?cityTilt:lowTilt
  const centre=(a.city?vec(.012,-.023,-.072):vec(-.019,.001,-.075)).multiplyScalar(scale)
  const wrist=centre.clone().negate().applyQuaternion(tilt.clone().invert()).multiplyScalar(1000)
  const at=(x,y,z)=>{
    const p=vec(x,y,z).multiplyScalar(.001).applyQuaternion(tilt).add(centre)
    p.x*=side
    return p
  }
  return {at,wrist,scale,tilt}
}

// Only the small boundary ring is shared by the relaxed GNM fingers and
// the cycling body. Identify it by membership, not a fixed vertex offset.
let cuffs
export function wristRims(){
  if(cuffs)return cuffs
  const tri=surfaces['kit.tri'],n=surfaces['ride.count'][0]
  const body=new Set(tri.subarray(0,n))
  const hidden=new Set(tri.subarray(n))
  const rings=[[],[]]
  for(const i of hidden){
    if(!body.has(i))continue
    const side=Number(surfaces['female.surface'][i*3]>0)
    rings[side].push(i)
  }
  if(rings.some(r=>r.length<16||r.length>128))throw Error('Invalid GNM wrist loops')
  return cuffs=rings
}
function skinColour(a){
  const skin=new Color(a.palette.skin)
  return a.gear.clothes==='sport'?skin.multiplyScalar(.944):skin
}
const back=new Color(0x293343),suede=new Color(0x141c24),tape=new Color(0x506071)

// Dynamic surface between a skinned wrist and an anchored set of
// metacarpals. The fixed fingers and flowing cuff remain one draw call.
export function streetHand(root,suit,a,side){
  const {at,wrist,scale,tilt}=gripFrame(a,side)
  const mirrored=side<0,city=a.city,skin=skinColour(a)
  const indices=[],positions=[],colors=[]
  const rim=wristRims()[Number(side>0)],n=rim.length
  const vertex=(p,c,light=1)=>{
    positions.push(p.x,p.y,p.z)
    colors.push(c.r*light,c.g*light,c.b*light)
  }
  const link=(x,y,z)=>mirrored?indices.push(x,z,y):indices.push(x,y,z)
  const stitch=(start,count)=>{
    for(let j=0;j<count;j++){
      const p=start+j,r=start+(j+1)%count
      link(p,p-count,r);link(r,p-count,r-count)
    }
  }
  // Loft the carpal arch. Tendons carry a shallow relief between the
  // knuckles and wrist with a softer hypothenar pad on the outer edge.
  const rows=[
    [0,20,22],[.11,22,22],[.23,26,21],[.33,30,20],[.45,34,19],[.54,36,18],
    [.63,38,17],[.7,39,16.5],[.78,40,15],[.86,40,14],[.93,39,13],[.982,38,11],[1,36,8]
  ]
  const vertices=rows.length*n
  for(const [i,[t,width,height]] of rows.entries()){
    const start=positions.length/3
    for(let j=0;j<n;j++){
      const theta=2*PI*j/n
      const x=sin(theta),y=cos(theta),dorsal=max(0,y)
      const ridge=cos((x*2.05+.5)*2*PI)
      const shade=1-.134*(1-dorsal)-.05*abs(x)
      const X=wrist.x*(1-t)+x*width*scale-4*sin(PI*t)
      const Y=wrist.y*(1-t)+t*29+4.4*sin(t*PI)+height*scale*y+
        dorsal**3*(1.28*ridge+.8*sin(PI*t))*Math.min(1,1.8*t)
      const Z=wrist.z*(1-t)-t*13+5*x*x*t+3*x*t
      const col=city?skin.clone().multiplyScalar(1-.055*t):
        t<.23?suede:t<.33?tape:y>-.05?back:suede
      if(city&&t>.62){col.g*=1-.075*dorsal*t;col.b*=1-.048*dorsal*t}
      vertex(at(X,Y,Z),col,shade)
    }
    if(i)stitch(start,n)
  }

  // A parallel transported ring follows the bent phalanges. Vary the
  // width, pad height and pigmentation independently along the joints.
  const digit=(rows,thumb=false)=>{
    const points=rows.map(([x,y,z])=>vec(x,y,z))
    const curve=new CatmullRomCurve3(points)
    const steps=(points.length-1)*3,radial=12
    const axis=thumb?vec(.1,.75,.66):vec(1,0,0)
    for(let i=0;i<=steps;i++){
      const t=i/steps,u=i/3,k=Math.min(rows.length-2,Math.floor(u))
      const center=curve.getPoint(t),dir=curve.getTangent(t)
      axis.addScaledVector(dir,-dir.dot(axis)).normalize()
      const d=vec().crossVectors(dir,axis).normalize()
      const radius=(rows[k][3]+(rows[k+1][3]-rows[k][3])*(u-k))*scale
      const start=positions.length/3
      for(let j=0;j<radial;j++){
        const th=j*2*PI/radial
        const p=center.clone().addScaledVector(axis,radius*cos(th)).addScaledVector(d,radius*.92*sin(th))
        const along=t>.35&&!city?.04:0
        const light=.91+.081*max(0,p.y/40)-.108*(1-abs(sin(th)))**2
        const col=city||t>.372?skin.clone().multiplyScalar(.96+along):t>.306?tape:back
        if(city||t>.372){
          const fold=abs(t-.34)<.019||abs(t-.66)<.024
          col.g*=fold?.795:.91
          col.b*=fold?.788:.94
        }
        vertex(at(p.x,p.y,p.z),col,light)
      }
      if(i)stitch(start,radial)
    }
  }
  for(let j=0;j<4;j++){
    const x=(j-1.5)*18.6*scale,dx=(j-1.5)*1.38
    const l=[.995,1.05,1,.895][j],thick=[10.4,10.4,9.8,8.9][j]
    const tip=3.58*l,rows=[[x,28,6,thick],[x+dx,29,-9,thick+.5]]
    for(let i=0;i<7;i++){
      const t=i/6,angle=.79+(tip-.79)*t
      const radius=26.2+(j===0?3.7:1.4)*sin(t*PI)
      rows.push([x+dx*(1-t),cos(angle)*radius,-sin(angle)*radius,thick*(1-.158*t)])
    }
    const end=rows.at(-1)
    rows.push([x,end[1]+2,end[2]+5,thick*.61],[x,end[1]+3,end[2]+7,.4])
    digit(rows)
  }
  digit([[-13,19,36,15],[-24,14,31,15],[-34,7,26,14],[-40,-5,25,13],
    [-43,-15,20,12],[-42,-22,9,11],[-39,-26,-1,10],[-35,-27,-8,7],[-31,-26,-12,.4]],true)

  const geometry=new BufferGeometry()
  geometry.setIndex(indices)
  const pos=new Float32BufferAttribute(positions,3).setUsage(DynamicDrawUsage)
  const dye=new Float32BufferAttribute(colors,3)
  geometry.setAttribute('position',pos)
  geometry.setAttribute('color',dye)
  geometry.computeVertexNormals()
  const mesh=sprite(root,geometry,'Grip_'+(side>0?'R':'L'),material)
  // The initial bound includes the forearm ring's complete excursion.
  geometry.computeBoundingSphere()
  geometry.boundingSphere.radius+=.055
  const normal=geometry.attributes.normal,source=suit.geometry.attributes.color
  const tmp=vec(),tmp2=vec(),inv=tilt.clone().invert()
  let order
  function pose(hand){
    mesh.position.copy(hand)
    if(!order){
      // Sort the posed ring once in local bar coordinates. Skinning
      // preserves its order when the elbow moves during breathing.
      const polar=rim.map(id=>{
        suit.getVertexPosition(id,tmp).sub(hand)
        tmp.x*=side
        tmp.applyQuaternion(inv)
        const t=Math.atan2(tmp.x,tmp.y)/(PI*2)
        return {id,t:t<-.5/n?t+1:t}
      })
      polar.sort((a,b)=>a.t-b.t)
      order=polar.map(p=>p.id)
      for(let j=0;j<n;j++){
        if(source)dye.setXYZ(j,source.getX(order[j]),source.getY(order[j]),source.getZ(order[j]))
      }
      dye.needsUpdate=true
    }
    for(let j=0;j<n;j++){
      suit.getVertexPosition(order[j],tmp).sub(hand)
      tmp2.fromBufferAttribute(pos,2*n+j)
      pos.setXYZ(j,tmp.x,tmp.y,tmp.z)
      tmp.lerp(tmp2,.517)
      pos.setXYZ(n+j,tmp.x,tmp.y,tmp.z)
      tmp.fromBufferAttribute(pos,j)
      tmp.addScaledVector(tmp2,-.15).normalize()
      normal.setXYZ(j,tmp.x,tmp.y,tmp.z)
    }
    pos.clearUpdateRanges()
    pos.addUpdateRange(0,6*n)
    pos.needsUpdate=normal.needsUpdate=true
  }
  return {mesh,pose,vertices}
}
