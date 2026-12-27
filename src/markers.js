import * as T from 'three'
import {point} from './descent.js'
import {V,Foliage,paint} from './models.js'
import {abs,cos,sin,PI,min,clamp} from './route.js'

// Original roadside graphics, baked into a single texture atlas. The boards
// are cues for the game and do not claim to reproduce actual signage.
const atlasHeight=1152
function signs(){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=atlasHeight
  const g=canvas.getContext('2d')
  function rectangle(x,y,w,h,color,r=0){
    g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  function text(label,x,y,size,font='Arial'){
    g.font='bold '+size+'px '+font;g.fillStyle='white';g.textAlign='center'
    g.fillText(label,x,y)
  }
  const white='#f8f9ee',navy='#104881'
  for(let i=0;i<7;i++){
    const y=i*144
    rectangle(0,y,768,144,'#313b46')
    rectangle(3,y+3,762,138,white,10)
    rectangle(8,y+8,752,128,i===0?'#754c33':navy,7)
    const labels=['Col du Grand-St-Bernard','Bourg-St-Pierre','Lac des Toules','Tunnel du Grand-St-Bernard','Les Toules','Orsières','Val d’Entremont']
    const detail=['2 469 m     ·     SUISSE','VALAIS     /     21','BARRAGE     /     1 810 m','GALERIE      /      21','GALERIE      /      21','MARTIGNY      /      21','VALAIS      /      21']
    text(labels[i],384,y+70,47)
    text(detail[i],384,y+111,24)
    rectangle(778,y,232,140,white)
    rectangle(784,y+5,220,130,i===0?'#bc291e':'#1d8558')
    if(i===0){
      rectangle(841,y+54,110,32,white)
      rectangle(880,y+15,32,110,white)
    }else text(i%2?'SOS':'EXIT',896,y+94,64)
  }
  for(let i=0;i<2;i++){
    const y=144+i*231
    rectangle(776,y,244,226,'#5d5d5a')
    rectangle(779,y+3,238,220,white)
    g.save()
    g.translate(898,y+113);g.scale(i?-1:1,1)
    g.fillStyle='#11161c'
    g.beginPath();g.moveTo(-101,-110);g.lineTo(5,-110);g.lineTo(110,0)
    g.lineTo(5,110);g.lineTo(-101,110);g.lineTo(3,0);g.closePath();g.fill()
    g.restore()
    for(const x of [786,1009])for(const h of [10,215]){
      g.fillStyle='#797a76'
      g.beginPath();g.arc(x,y+h,2.75,0,2*PI);g.fill()
    }
  }
  for(let i=0;i<2;i++){
    const y=615+i*199
    rectangle(776,y,244,191,white)
    rectangle(782,y+5,232,181,i?'#0d7d4f':'#b92319')
    text(i?'SOS':'!',899,y+143,90)
  }
  // Temporary maintenance panel and blue route plate for the summit.
  rectangle(0,1024,335,125,'#e57118',3)
  g.fillStyle='#ecede1'
  g.beginPath();g.moveTo(13,1135);g.lineTo(63,1037);g.lineTo(113,1135);g.closePath();g.fill()
  g.strokeStyle='#ac2f21';g.lineWidth=7;g.stroke()
  g.fillStyle='#18181b';g.font='bold 53px Arial';g.fillText('!',63,1120)
  g.font='bold 34px Arial';g.fillText('TRAVAUX',222,1084)
  g.font='bold 24px Arial';g.fillText('200 m',219,1117)
  rectangle(343,1024,389,125,'#eeeee8',6)
  rectangle(347,1028,381,117,'#11468a',4)
  text('Bourg-St-Pierre',537,1080,38)
  text('Martigny',537,1121,31)
  const atlas=new T.CanvasTexture(canvas)
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=8
  return new T.MeshStandardMaterial({map:atlas,roughness:.49,metalness:.02,side:T.DoubleSide})
}
const landmarks=new Map([[27,0],[1974,1],[6030,2],[6484,3],[9132,4],[11907,1],[13659,6],[15552,5]])
const boardColor=paint(0xffffff)
export function signsAlong(parent,path,items,mats){
  const cards=new Foliage()
  function panel(r,off,h,w,t,u,v,uw,vh,rotation=0){
    let [x,y,z]=point(r,off,h)
    x-=r.dx*.142;z+=r.dn*.142
    const angle=-r.yaw+rotation
    const dx=cos(angle)*w*.5,dz=sin(angle)*w*.5
    const left=(u+1)/1024,right=(u+uw-1)/1024,bottom=1-(v+vh-1)/atlasHeight,top=1-(v+1)/atlasHeight
    const n=cards.add(x-dx,y,z-dz,left,bottom,boardColor)
    cards.add(x+dx,y,z+dz,right,bottom,boardColor)
    cards.add(x-dx,y+t,z-dz,left,top,boardColor)
    cards.add(x+dx,y+t,z+dz,right,top,boardColor)
    cards.quad(n,n+1,n+2,n+3)
  }
  const pole=(r,off,height,width=.07,color=0x81878d)=>{
    items.add('steel',r,off,(height-1)*.5,width,height+1,width,color)
  }
  for(let i=0;i+1<path.length;i++){
    const r=path[i],s=r.s
    if(landmarks.has(s)&&!r.gallery){
      const id=landmarks.get(s)
      const off=r.width+2.44
      for(const d of [-1.37,1.37])pole(r,off+d,2.3,.093)
      panel(r,off,1.64,4.17,.782,0,id*144,768,144)
      if(id===0)panel(r,off,2.476,1.2,.72,778,0,232,140)
    }
    if(r.gallery){
      if(s%180===0){
        panel(r,r.width+.13,1.83,.65,.55,776,814,244,191,-.32)
        items.add('structure',r,r.width+.38,1.17,.29,.72,.51,0xdc401c)
      }
      continue
    }
    if(s===109||s===1341){
      const edge=r.width+1.371
      for(const side of [-1,1]){
        const d=edge+side*.488
        pole(r,d,.873,.047,0x6d6c62)
        items.add('structure',r,d,-.324,.217,.226,.543,0x393631)
      }
      panel(r,edge,.389,1.372,.516,0,1024,335,125)
      if(s===109){
        pole(r,edge,2.604,.067)
        panel(r,edge,1.793,2.137,.708,343,1024,389,125)
      }
    }
    if(s%7===0&&abs(r.curvature)>.046){
      const right=r.curvature>0,side=right?-1:1
      const off=side*(r.width+.68)
      pole(r,off,1.588)
      items.add('steel',r,off,1.488,.871,.824,.043,0x676865,-side*.401)
      panel(r,off,1.074,.872,.828,776,right?144:375,244,226,side*.401)
    }
    if(s%63===0&&(s<431||s>819)){
      const side=s%126===0?1:-1,off=(r.width+.728)*side
      pole(r,off,2.31,.046,0xcb8230)
      for(let n=0;n<3;n++)items.add('structure',r,off,2.23-n*.267,.056,.123,.056,0x1b2531)
    }
  }
  if(!cards.pos.length)return
  mats.signs??=signs()
  const mesh=new T.Mesh(cards.build(false),mats.signs)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
}
