import {hash} from '../route.js'

// Rooftop fixtures are visual estimates. Keep their full base inside an
// inscribed disc, including irregular lots with a centroid in a courtyard.
function clearance(outline,x,y){
  let inside=false,min=Infinity
  for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const [u,v]=outline[j],[a,b]=outline[i]
    const dx=a-u,dy=b-v
    if((v>y)!==(b>y)&&x<u+dx*(y-v)/dy)inside=!inside
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
    min=Math.min(min,(x-u-t*dx)**2+(y-v-t*dy)**2)
  }
  return inside?Math.sqrt(min)-.23:-1
}

export function rooftop(kit,i,x,y,top,angle){
  const {id,buildings}=kit.data
  const [h,ring]=buildings[i]
  const ny=id==='nyc',jp=id==='tokyo'
  if(h<(jp?19:28))return
  const q=hash(i+1827)
  if(q>(h>=100?.88:ny?.44:jp?.39:.27))return
  const d=clearance(ring,x,y)
  if(d<2.38)return
  const a=hash(i+12721),b=hash(i+64131)
  const c=Math.cos(angle),s=Math.sin(angle)
  const p=(u,v,z)=>[x+u*c-v*s,y+u*s+v*c,top+z]
  function box(u,v,from,w,l,t,col){
    kit.box(p(u,v,from+t*.5),[w,l,t],col,angle,'metal')
  }
  const zinc=a>.46?0x848983:0xa7a4a0
  const dark=b>.55?0x454948:0x5b6264
  if(ny&&h<115&&a>.725){
    // A gravity tank, conical cover and a dark support frame.
    const r=Math.min(d*.84,1.58+.78*b),z=.72+1.09*b
    for(const sign of [-1,1])box(sign*r*.61,0,0,.24,r*1.19,z,dark)
    kit.tube(p(0,0,z),p(0,0,z+2.32*r),r,b>.44?0x85634c:0x634c3b,8,r,'dark')
    kit.tube(p(0,0,z+2.32*r),p(0,0,z+2.87*r),r*1.11,dark,8,0)
  }else{
    // The screen hides cooling equipment below the vented upper bank.
    const w=Math.min(d*1.58,7+h*(jp?.114:.079)),l=w*(.431+.207*b)
    const t=Math.min(8.84,1.61+h*(.012+.027*a))
    box(0,0,0,w,l,t,zinc)
    box(0,0,t,w*.979,l*.97,Math.max(.44,t*.273),dark)
    const cap=t+Math.max(.44,t*.273)
    box(w*.144,0,cap,w*(.249+.341*a),l*.746,1.04+b*1.78,zinc)
    if(a>.58&&d>3.2){
      const rise=2.39+Math.min(h*.071,12)*b
      kit.tube(p(-w*.361,0,cap),p(-w*.361,0,cap+rise),.142,dark,4,.063)
    }
  }
}
