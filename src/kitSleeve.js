import * as T from 'three'
import {Kit,SOFT,MESH,HIDE,HOOD,WRAP,SEAM,PRINT} from './barKit.js'
import {V} from './models.js'
import {PI,TAU,sin,cos,smooth,mix} from './route.js'

const ink=0x141a20,elastic=0x20272e,web=0x394553,trim=0x5a6771
const folds=[
  // position, diagonal, phase, width and compressed height in millimetres
  [.013,.104,-1.7,.027,4.3],[.112,.032,1.1,.031,4.68],
  [.206,.076,.6,.039,3.65],[.331,.112,-.23,.052,2.92],
  [.53,.121,-.72,.042,3.21],[.609,.069,1.01,.023,2.73],
  [.713,.049,2.43,.026,2.98],[.763,.041,-.15,.019,3.4],
  [.817,.032,.79,.016,4.67],[.878,.01,.96,.015,3.91]
]
const profile=[
  [-.101,11],[-.088,35],[-.064,49],[-.035,56],[.036,61],
  [.13,64.5],[.209,63],[.316,60],[.453,56],[.564,52.8],[.696,49.3],
  [.759,47.8],[.812,46.9],[.858,45.6],[.894,44.3],[.903,45.2],
  [.909,44.4],[.914,41.1],[.917,35.1],[.942,33.5],[.987,28],[.998,6]
]
function radius(t){
  for(let i=1;i<profile.length;i++)if(t<=profile[i][0]){
    const [u,a]=profile[i-1],[v,b]=profile[i]
    return mix(a,b,(t-u)/(v-u))
  }
  return 6
}

function tailoring(low,powder,guide){
  const kit=new Kit(low)
  const color=powder?(guide?0x899a99:0x597786):guide?0x137c88:0xc14425
  const panel=powder?(guide?0x445762:0x30495c):guide?0x243936:0x273743
  const signal=powder?0xbfcfd4:guide?0x7bd6d4:0xe85c34
  const length=low?292:496
  function surface(t,v){
    const a=TAU*(v-.5),c=cos(a),s=sin(a)
    let r=radius(t)*(1+(powder?.216:.017)*(1.-smooth(.78,.911,t)))
    const loose=smooth(-.091,-.002,t)*(1.-smooth(.835,.906,t))
    let offset=1.22*sin(5*a+8*t)+.89*sin(3*a-12*t+.34*cos(5*a))
    for(const [center,diagonal,phase,width,depth] of folds){
      const d=(t-center-diagonal*sin(a+phase)-.009*sin(3*a+3*phase))/width
      if(Math.abs(d)>3.5)continue
      const h=.64+.36*cos(2*a-4*phase)
      offset+=depth*h*(Math.exp(-d*d)-.672*Math.exp(-((d+1.18)**2)))
    }
    r+=offset*loose*(powder?1.38:1)
    const bulge=1.8+2.37*sin(t*PI)
    const oval=1.+.035*cos(2*a+.76*t)
    return V(r*oval*s,1000*t,(r*c-bulge*loose)/oval)
  }
  const rows=[]
  for(let i=0;i<profile.length-1;i++){
    const t=profile[i][0],d=profile[i+1][0]-t
    const count=Math.ceil(d/(low?.051:.0122))
    for(let j=0;j<count;j++)rows.push(t+d*j/count)
  }
  rows.push(.998)
  const boundary=v=>.435+.106*cos(TAU*(v-.423))
  kit.patch(rows.length-1,44,WRAP,panel,(u,v,i)=>{
    const t=rows[i],p=surface(t,v)
    const yoke=smooth(-.09,.09,t)*(1.-smooth(.857,.926,t))
    const flank=1.-smooth(.193,.281,Math.abs(v-.5))
    const rt=.8+.19*yoke+.07*flank
    const pigment=t>.84?elastic:t<.09?panel:t<boundary(v)?color:panel
    return [p,324*v,t*length,rt,pigment,t>.84?HOOD:WRAP]
  },false,true)
  if(!low){
    const inlay=(...args)=>{
      const base=kit.finish.length
      const point=kit.panel(surface,...args)
      // Project along the bone. A horizontal projection would stretch
      // droplets into long lines on the sides of the jacket.
      for(let i=base;i<kit.finish.length;i++){
        kit.uv[2*i]=324*(.5+Math.atan2(kit.p[3*i],kit.p[3*i+2])/TAU)
        kit.uv[2*i+1]=length*kit.p[3*i+1]
      }
      return point
    }
    // A laminated panel follows the arm's outer seam. Its edge turns
    // toward the thumb at the wrist; the cloth is looser at the elbow.
    const seam=t=>.33+.042*sin(t*4.74+.85)
    const top=t=>.721-.041*cos(t*4.3)
    const rail=(start,end,edge,raise,color,kind,r)=>{
      const points=Array.from({length:36},(_,i)=>{
        const t=mix(start,end,i/35),p=surface(t,edge(t))
        const normal=V(p.x,0,p.z).normalize()
        return p.addScaledVector(normal,raise).toArray()
      })
      kit.tube(points,r,color,kind,48,5)
    }
    for(const edge of [seam,top]){
      rail(.03,.842,edge,.453,ink,HIDE,1.417)
      rail(.39,.842,t=>edge(t)+.011,.81,trim,SEAM,.795)
    }
    const turn=u=>.72-.028*sin(PI*u)
    const face=inlay(.523,.81,turn,u=>turn(u)+.108,1.27,color,WRAP,28,8)
    const paths=[0,1].map(j=>Array.from({length:16},(_,i)=>face(i/15,j).toArray()))
    for(const path of paths)kit.tube(path,.819,ink,SOFT,22,5)
    // Slender reflective piping is sewn into the outer seam. No emissive
    // strips, the sky and incident sun provide the glints.
    inlay(.546,.79,t=>turn(t)+.012,t=>turn(t)+.024,1.976,signal,PRINT,28,2)
    inlay(.768,.84,.409,.598,1.02,panel,MESH,12,14)
    const band=inlay(.837,.911,.13,.881,1.16,elastic,HOOD,9,28)
    for(const u of [.051,.87]){
      const path=Array.from({length:32},(_,i)=>band(u,i/31).toArray())
      kit.tube(path,.817,ink,HIDE,36,6)
    }
    const tab=inlay(.847,.902,t=>.314+.013*t,t=>.624-.031*t,2.135,web,HIDE,8,21)
    const strap=Array.from({length:9},(_,i)=>tab(i/8,.019).toArray())
    kit.tube(strap,1.533,ink,HOOD,10,5)
    inlay(.851,.899,.344,.366,2.99,signal,PRINT,6,3)
    for(let j=0;j<5;j++){
      const x=.423+j*.027
      inlay(.857,.89,t=>x+.012*t,t=>x+.026+.012*t,2.85,trim,SOFT,4,2)
    }
  }
  return kit.geometry()
}
const shapes=[]
const transform=new T.Matrix4(),right=V(),top=V(),axis=V()

// +Z on the pattern is the back of the forearm. Keeping that direction
// explicit avoids an axial spin when the guide reaches out to balance.
export function fitJacket(arm,start,end,side,guide,powder,first,material){
  const k=+first+2*(+powder)+4*(+guide)
  arm.geometry=shapes[k]??=tailoring(!first,powder,guide)
  arm.material=material
  axis.subVectors(end,start)
  arm.position.copy(start)
  arm.scale.set(side,axis.length(),1)
  axis.normalize()
  top.set(0,1,0).addScaledVector(axis,-axis.y)
  if(top.lengthSq()<.001)top.set(0,0,1)
  right.crossVectors(axis,top).normalize()
  top.crossVectors(right,axis)
  arm.quaternion.setFromRotationMatrix(transform.makeBasis(right,axis,top))
}
