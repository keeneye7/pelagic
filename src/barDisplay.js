import * as T from 'three'
import {mountScreen} from './instrument.js'
import {Kit,install,SOFT,CARBON,METAL,HOOD} from './barKit.js'
import {PI,TAU,sin,cos,max,min} from './route.js'
import {V} from './models.js'

const rubber=0x15191b,alloy=0x849298,slate=0x30373e,black=0x0f1317
const tilt=.32
const center=V(0,1044,-607),axis=V(1,0,0)
const local=(x,y,z)=>V(x*.732,y*.917,z*.675).applyAxisAngle(axis,tilt).add(center)

// Rounded housing with a rubber bumper, aluminium lip and glass gasket.
// Ring profile [height, half width, half length, corner radius].
function bezel(kit,rings,color,surface){
  kit.patch(rings.length-1,28,surface,color,(_,v,i,j)=>{
    const [y,w,h,r]=rings[i],corner=Math.floor((j%28)/7)
    const a=(corner+(j%7)/6)*PI*.5
    const x=(w-r)*(corner===1||corner===2?-1:1)+cos(a)*r
    const z=(h-r)*(corner>=2?-1:1)+sin(a)*r
    return [local(x,y,z),x,z]
  },true,true)
}

function disk(kit,x,y,z,top,bottom,height,color,n=16,kind=METAL){
  const profile=[[bottom,-height],[bottom,-.24*height],[top,0],[0,0]]
  kit.patch(3,n,kind,color,(_,v,i)=>{
    const [r,dy]=profile[i],dx=cos(TAU*v)*r,dz=sin(TAU*v)*r
    return [V(x+dx,y+dy,z+dz),dx,dz]
  },true,true)
}

function mount(kit){
  // Stem clamp and a quarter-turn out-front mount under the instrument.
  kit.loft([
    [-352,0,971,.1,.1],[-356,0,972,15,14],[-370,0,974,21,19],[-389,0,977,21,19],[-447,0,989,21,20],[-469,0,994,25,21],
    [-480,0,996,29,23],[-498,0,1002,33,23],[-516,0,1003,33,24],
    [-532,0,1001,30,23],[-543,0,999,23,16],[-551,0,999,16,10],
    [-583,0,1005,13,8],[-606,0,1009,18,8],[-622,0,1010,15,8],[-628,0,1010,.1,.1]
  ],slate,CARBON,20)
  for(const side of [-1,1]){
    for(const z of [-488,-520]){
      const x=side*21,y=z===-488?1021:1025
      disk(kit,x,y,z,5.9,6.7,14,0x1e242a,12)
      disk(kit,x,y+.7,z,4.6,5.2,2.3,alloy,12)
      disk(kit,x,y+.8,z,2.65,2.7,.31,black,6)
    }
  }
  disk(kit,0,1006,-370,22,23,17,black,22)
  disk(kit,0,1008,-370,18,19,3,slate,22)
  disk(kit,0,1010,-370,6,7,4,alloy,14)
  disk(kit,0,1010.2,-370,3.5,3.5,.5,black,6)
  disk(kit,0,1026,-610,19,21,16,black,20)
  disk(kit,0,1035,-610,22,21,13,slate,18)
  disk(kit,0,1028,-610,22,22,2,0x4c555e,18)
}

let hardware
function housing(){
  const kit=new Kit()
  mount(kit)
  bezel(kit,[[-13,0,0,0],[-13,40,65,8],[-11,44,68,10],[-5,47,71,13],[2,47,71,13]],slate,SOFT)
  bezel(kit,[[-2,47,71,13],[-1,48,72,14],[6,48,72,14],[9,47,71,13],[11,46,70,12]],rubber,HOOD)
  bezel(kit,[[10.5,46.3,70.3,12.2],[11.7,46.3,70.3,12.2],[12.7,45.1,69.1,11]],0x59616a,METAL)
  bezel(kit,[[12.63,45.2,69.2,11],[13.4,44,68,10],[13.4,40,62,6],[12.8,36,60,5],[12.8,0,0,0]],black,SOFT)
  for(const s of [-1,1]){
    for(const z of [-24,7,32]){
      const point=(x,d)=>local(x*s,2,z+d).toArray()
      const key=[point(44,-10),point(47,-8),point(48,0),point(47,8),point(44,10)]
      kit.tube(key,3.01,z===32&&s>0?0xf74215:alloy,METAL,8,8,.86)
    }
  }
  return kit.geometry()
}

function glass(){
  const w=.0412,h=.0642,r=.0066
  const path=new T.Shape()
  path.moveTo(-w+r,-h)
  path.lineTo(w-r,-h);path.quadraticCurveTo(w,-h,w,-h+r)
  path.lineTo(w,h-r);path.quadraticCurveTo(w,h,w-r,h)
  path.lineTo(-w+r,h);path.quadraticCurveTo(-w,h,-w,h-r)
  path.lineTo(-w,-h+r);path.quadraticCurveTo(-w,-h,-w+r,-h)
  const g=new T.ShapeGeometry(path,5),{position,uv}=g.attributes
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/(2*w),.5+position.getY(i)/(2*h))
  return g
}

export function computer(parent,guide,light){
  hardware??=housing()
  install(parent,hardware,'GPS, stem clamps and mount',light)
  if(guide)return
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=400
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const panel=new T.Mesh(glass(),mountScreen(light,map))
  panel.name='GPS screen';panel.visible=false
  panel.scale.set(.732,.675,1)
  panel.rotation.x=-PI*.5+tilt
  panel.position.copy(local(0,13.78,0)).multiplyScalar(.001)
  parent.add(panel)
  const sheen=ctx.createLinearGradient(0,0,58,289)
  sheen.addColorStop(0,'rgba(177,207,240,.093)')
  sheen.addColorStop(.57,'rgba(128,165,204,.026)')
  sheen.addColorStop(1,'rgba(92,135,167,0)')
  const label=(s,x,y,size,c,maxWidth)=>{
    ctx.font='bold '+size+'px Arial';ctx.fillStyle=c
    ctx.fillText(s,x,y,maxWidth)
  }
  ctx.textAlign='center';ctx.textBaseline='alphabetic'
  let last=''
  return (state,r)=>{
    const speed=Math.round(state.speed*3.6)
    const watts=Math.round(state.watts??state.power??0)
    const grade=Math.round((r.grade??100*Math.tan(r.pitch))*10)/10
    const key=[speed,watts,grade,!!state.braking].join('/')
    if(last===key||!Number.isFinite(speed))return
    panel.visible=true;last=key
    ctx.fillStyle='#101c24';ctx.fillRect(0,0,256,400)
    label('PELAGIC',76,33,27,'#d9e2e5',128)
    label('KM/H',202,33,22,'#a9c4cc',74)
    ctx.fillStyle='#1e323d';ctx.fillRect(0,46,256,146)
    label(speed,128,171,145,'#e3eceb',234)
    ctx.fillStyle='#344651';ctx.fillRect(0,192,256,9)
    ctx.fillStyle='#60efe4';ctx.fillRect(0,192,min(256,max(0,watts*.614)),9)
    label(watts,105,283,79,'#ced7d1',176)
    label('W',218,281,35,'#91cace',40)
    ctx.fillStyle='#495965';ctx.fillRect(17,302,222,2)
    label(grade.toFixed(1)+'%',128,372,62,state.braking?'#ff8a46':'#75e2fe',228)
    ctx.fillStyle=sheen;ctx.fillRect(0,0,256,400)
    map.needsUpdate=true
  }
}
