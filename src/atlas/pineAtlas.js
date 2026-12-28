// SPDX-License-Identifier: MIT
import * as T from 'three'
import {TAU,rng,cos,sin,clamp,mix} from '../route.js'

// A tree and its distant projections share one skeleton. Values are fractions
// of tree height, before horizontal spread and exposure are varied in a stand.
export function crown(id){
  const random=rng(8712+id*2157),open=id===0,old=id===2
  const base=[.399,.157,.303][id],levels=[17,23,19][id]
  const center=t=>[.004*sin(t*8+id)*t,t,.005*sin(t*6-id)*t]
  const bole=[-.086,.071,.16,.31,.47,.63,.77,.87,.94,.981].map(center)
  const arms=[]
  for(let i=-6;i<levels;i++){
    if(i<0&&random()<.31)continue
    const t=(i+.61*random())/levels,y=i<0?base*(1+i*.126):mix(base,.968,t)
    const a0=TAU*random(),n=i<0?1:2+Math.floor(random()*4.38)
    const radial=[.208,.206,.217][id]*Math.pow(1-clamp(t),old?.448:open?.376:.486)
    const gap=(.689+.375*random())*(open&&i===3?.393:old&&i===7?.347:1)
    for(let j=0;j<n;j++){
      const a=a0+TAU*(j+random()*.77)/n
      const dead=i<0||i>0&&i<levels*.35&&random()<.18
      const r=radial*gap*(dead?.084+.274*random():.626+.501*random())
      const dy=r*((open?.056:-.198)+(random()-.547)*.71+.31*Math.max(0,t))
      const az=a+.59*(random()-.5),p=center(y+random()*.019-.01)
      const q=[p[0]+cos(a)*r*.51,p[1]+.283*dy-r*.055,p[2]+sin(a)*r*.51]
      const tip=[q[0]+cos(az)*r*.49,p[1]+dy,q[2]+sin(az)*r*.49]
      arms.push({p,q,tip,r,az,dead,shade:.601+.439*random()})
    }
  }
  // A short upright leader softens the point where the woody stem ends.
  for(let i=0;i<5;i++){
    const t=i/5,az=2.4*i+id
    const p=center(.903+.058*t),q=center(.936+.042*t)
    const r=.042-.023*t
    const tip=[q[0]+r*.521*cos(az),.974+.043*t,q[2]+r*.521*sin(az)]
    arms.push({p,q,tip,r,az,dead:false,shade:.892})
  }
  return {bole,arms}
}

// R stores baked local irradiance, G distinguishes bark from needles, B
// approximates the outgoing spray direction. Two 256x512 views per crown,
// plus two horizontal fork textures stored sideways. No external assets.
export function pineAtlas(trees){
  const side=1024,rgba=new Uint8Array(side*side*4)
  const rand=rng(18099),n=()=>rand()+rand()+rand()-1.5
  let left,bottom
  function dot(x,y,r,tone,wood,edge){
    const lo=Math.max(2,Math.floor(x-r)),hi=Math.min(253,Math.ceil(x+r))
    const start=Math.max(2,Math.floor(y-r)),end=Math.min(509,Math.ceil(y+r))
    for(let j=start;j<=end;j++)for(let i=lo;i<=hi;i++){
      const dx=x-i,dy=y-j
      if(dx*dx+dy*dy>r*r)continue
      const k=4*((bottom+j)*side+left+i)
      rgba[k]=clamp(tone)*255
      rgba[k+1]=wood
      rgba[k+2]=clamp(edge)*255
      rgba[k+3]=255
    }
  }
  function stroke(x,y,u,v,r,w,tone,wood,edge){
    const m=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)))
    for(let k=0;k<=m;k++){
      const f=k/m
      dot(mix(x,u,f),mix(y,v,f),mix(r,w,f),tone,wood,edge)
    }
  }
  function upright(tree,az){
    const proj=p=>[128+(p[0]*cos(az)-p[2]*sin(az))*488,36+p[1]*461,p[0]*sin(az)+p[2]*cos(az)]
    function twig(p,q,r,w,tone){
      const [a,b]=proj(p),[x,y]=proj(q)
      stroke(a,b,x,y,r,w,tone,255,.5)
    }
    const arms=[...tree.arms].sort((a,b)=>proj(a.tip)[2]-proj(b.tip)[2])
    let trunk=false
    for(const {p,q,tip,r,dead,shade} of arms){
      const [u,v,z]=proj(tip)
      if(!trunk&&z>=0){
        for(let i=1;i<tree.bole.length;i++){
          const a=tree.bole[i-1],b=tree.bole[i]
          twig(a,b,5.15-4.31*a[1],5.15-4.31*b[1],.507+.16*b[1])
        }
        trunk=true
      }
      twig(p,q,.79+5*r,.78,.421)
      twig(q,tip,.77,.57,.537)
      if(dead)continue
      const [a,b]=proj(p),size=Math.pow(r,.762)*43
      const glow=shade*(.596+.235*p[1]+.941*z)
      for(let i=0;i<9;i++){
        const k=.281+.796*rand()
        const x=mix(a,u,k)+size*n()*.971,y=mix(b,v,k)+size*n()*.973
        const edge=.5+(x-128)*.006
        const c=glow*(.514+.446*rand())
        for(let j=0;j<31;j++){
          const dy=n(),px=x+size*n()*.896,py=y+size*dy*.707
          const sweep=rand(),dx=(u-a)*.071+size*n()*.693,ly=size*(-.21+.926*sweep)
          stroke(px,py,px+dx,py+ly,1.015,.509,c+.204*dy+n()*.18,0,edge+.242*n())
        }
      }
    }
  }
  function fan(id){
    // The base is (128, 0). Lateral branchlets sweep towards the tip.
    let ox=128,oy=5
    for(let i=0;i<28;i++){
      const t=(i+.21)/28,y=13+449*t,x=128+8*sin(6*t+id)
      stroke(ox,oy,x,y,4.6-3.6*t,4.4-3.6*t,.52,239,.5)
      ox=x;oy=y
      const sign=i%2?1:-1
      const l=(.233+.799*rand())*(.55+.45*Math.sin(3.79*t+.17))*(1.-.52*t)
      const xt=x+sign*(88+11*rand())*l,yt=y+81*l
      stroke(x,y,xt,yt,2.79-1.5*t,1.03,.45,219,.56)
      if(t<.064)continue
      const glow=(.492+.188*rand())*(.814+.304*t)
      for(let j=0;j<7;j++){
        const f=.04+rand()*.95,px=mix(x,xt,f),py=mix(y,yt,f)
        const a=sign*(rand()-.25)*2.34,d=10+rand()*(24-9*t)
        const u=px+d*sin(a),v=py+d*cos(a),c=glow+.218*n(),edge=.5+.38*sin(a)
        stroke(px,py,u,v,1.76,.96,c*.74,74,edge)
        for(let k=0;k<39;k++){
          const b=a+n()*2.19,r=5+11*rand(),h=.196+.79*rand()
          const xx=mix(px,u,h)+n()*4,yy=mix(py,v,h)+n()*4
          stroke(xx,yy,xx+r*sin(b),yy+r*cos(b),1.13,.596,c+n()*.203+.127*h,0,edge)
        }
      }
    }
  }
  for(let j=0;j<8;j++){
    left=j%4*256;bottom=j<4?0:512
    if(j<6)upright(trees[j>>1],j%2?.153:1.562)
    else fan(j%2)
  }
  const texture=new T.DataTexture(rgba,side,side)
  texture.generateMipmaps=true
  texture.anisotropy=2
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.needsUpdate=true
  return texture
}
