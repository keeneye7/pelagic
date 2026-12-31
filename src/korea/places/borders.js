// SPDX-License-Identifier: MIT
import * as T from 'three'
import {Foliage} from '../../models.js'
import {hash,rng,TAU} from '../../route.js'
import {at} from './station.js'

// Planters remain in the opaque stone pass. The same centres feed the alpha
// cutout batch, including the oblique rows on the east side of the square.
export const parkBeds=[]
for(const side of [-1,1])for(let i=0;i<3;i++){
  const x=side*(side<0?17.71:19.94),z=-27.81-i*22.333
  parkBeds.push({x,z,width:side<0?2.88:4.614,seed:side*212+i*144})
}
export const avenue=s=>s>1918&&s<2100&&s%8===0

// One shared stone coping with a dark soil recess. Root centres and
// shrub borders are independently scaled instances of the same profile.
export function treeWell(){
  const mesh=new Foliage(),tone=new T.Color()
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]]
  const profile=[
    [.651,-.275,0x827868],[.651,.119,0x938677],[.666,.135,0xb0a799],
    [.666,.187,0xc1b9ac],[.644,.212,0xd3c9ba],[.553,.212,0xbeb5ab],
    [.535,.193,0x847e72],[.535,.142,0x493d2c]
  ]
  for(let k=1;k<profile.length;k++){
    const a=profile[k-1],b=profile[k]
    const i=mesh.pos.length/3
    for(const layer of [a,b]){
      const [extent,h,colour]=layer
      for(const [x,z] of corners)mesh.add(x*extent,h,z*extent,0,0,tone.setHex(colour))
    }
    for(let j=0;j<4;j++){
      const u=i+j,v=i+(j+1)%4
      mesh.quad(u,v,u+4,v+4)
    }
  }
  const k=mesh.pos.length/3
  for(const [x,z] of corners)mesh.add(x*.535,.142,z*.535,0,0,tone.setHex(0x493825))
  mesh.quad(k,k+1,k+3,k+2)
  return mesh.build(false)
}

// Four small patches of flowering shrubs. Render the stems and petal centres
// once in linear perspective and reuse their alpha outlines, including shadows.
export function flowerSheet(){
  if(typeof document==='undefined')return null
  const size=256
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size*2
  const g=canvas.getContext('2d'),random=rng(16716)
  const leaf=['#526638','#697738','#587044','#3e603e','#87a24d','#98a64f']
  const shades=[
    ['#bc2949','#c3475d','#f4778d','#f69799'],
    ['#f1c3b8','#e5887f','#ffd7b4','#fb8e62'],
    ['#e4d6b3','#ffffff','#f1e7d1','#f5b6b6'],
    ['#d3376c','#d85d86','#ef7695','#ec878a']
  ]
  function disc(x,y,w,h,angle,fill){
    g.fillStyle=fill
    g.beginPath()
    g.ellipse(x,y,w,h,angle,0,TAU)
    g.fill()
  }
  for(let j=0;j<4;j++){
    g.save()
    g.translate(j%2*size,Math.floor(j/2)*size)
    // Draw the more distant stems first, then occlude them with the
    // lower front leaves. Keep each group inside its own mip border.
    for(let k=0;k<121;k++){
      const px=26+random()*204,depth=k/121
      const py=26+31*(px/112-1.1)**2+random()*42+101*depth
      const x=70+random()*116
      g.lineWidth=1.6+random()*1.91
      g.strokeStyle=['#3b5530','#596936','#4f7832'][k%3]
      g.beginPath();g.moveTo(x,257);g.lineTo(px,py);g.stroke()
      for(let i=0;i<8;i++){
        const q=random()
        const dx=px+(x-px)*q,dy=py+(254-py)*q
        const angle=(i%2?1:-1)*(.28+random()*1.14)
        disc(dx,dy,6+random()*11,3+random()*6,angle,leaf[Math.floor(random()*leaf.length)])
      }
      if(random()<.259)continue
      const sz=4.86+random()*9.24
      for(let i=0;i<6;i++){
        const a=i*TAU/6+depth*3
        disc(px+Math.sin(a)*sz*.45,py+Math.cos(a)*sz*.46,
          sz*.516,sz*.612,-a,shades[j][Math.floor(random()*4)])
      }
      disc(px,py,sz*.24,sz*.224,0,'#f7bb5c')
      disc(px+1,py-1,sz*.109,sz*.124,0,'#f4da92')
    }
    g.clearRect(0,252,256,4)
    g.restore()
  }
  const sheet=new T.CanvasTexture(canvas)
  sheet.colorSpace=T.SRGBColorSpace
  sheet.anisotropy=2
  return sheet
}

const m=new T.Matrix4(),v=new T.Vector3(),tint=new T.Color()
export function fillBeds(ctx,stands,s,high){
  const centre=ctx.route.sample(s,true)
  function plant(x0,y,z0,yaw,width,length,seed){
    const d=Math.hypot(x0-centre.x,z0-centre.z)
    if(d>(high?226:169))return
    const step=high&&d<87?.547:.841
    const rows=Math.ceil(width/step),cols=Math.ceil(length/step)
    const c=Math.cos(yaw),si=Math.sin(yaw)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const k=seed+i*151+j*767
      const dx=width*((j+.371+hash(k+84)*.254)/rows-.5)
      const dz=length*((i+.331+hash(k+72)*.341)/cols-.5)
      const x=x0+c*dx+si*dz,z=z0+c*dz-si*dx
      const scale=step*(1.42+hash(k+61)*.35)
      const h=.438+hash(k+97)*.214
      const light=.853+hash(k+24)*.248
      const patch=Math.floor(hash(seed+77*Math.floor(i/4))*4)
      const style=hash(k+17)<.221?(patch+1)%4:patch
      m.makeRotationY(hash(k+351)*TAU).scale(v.set(scale,h,scale)).setPosition(x,y,z)
      stands[style].put(m,tint.setRGB(light,light*.974,light*.916))
    }
  }
  for(let i=1920;i<2100;i+=8)if(avenue(i)){
    const r=ctx.route.sample(i,true)
    plant(...at(r,-8.48,.368),r.yaw,1.393,4.399,i*34)
  }
  const gate=ctx.special?.landmarks.find(row=>row.type==='gwang')
  if(!gate)return
  const c=Math.cos(gate.angle),si=Math.sin(gate.angle)
  for(const {x,z,width,seed} of parkBeds){
    plant(gate.xy[0]+c*x+si*z,gate.base+.332,-gate.xy[1]+c*z-si*x,
      gate.angle,width-.392,15.623,seed)
  }
}
