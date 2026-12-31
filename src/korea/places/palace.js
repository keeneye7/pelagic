// SPDX-License-Identifier: MIT
// Seoul palace details. One grid defines the eaves, dancheong and name
// tablets so the same details align in the ride and the exported scene.
import {parkBeds} from './borders.js'
import {hash} from '../../route.js'
const oxblood=0x8b3328,vermilion=0xb64a32,peacock=0x286350,turquoise=0x4b9486
const soot=0x293638,basalt=0x4c5661,cream=0xf2e4c0,gilt=0xdda753
const stone=0xc3baaa,edge=0xe1d8c9,border=0x9c9b93
const cuts=[0xccccbf,0xc6bfb2,0xd1cbbb,0xd6cebf,0xbfbab0,0xcac4b6,0xcac7c0]
const colours=[0xb9aea0,0xc6bcab,0xbab3a8,0xbdb6a5,0xb3ab9f]
const sides=[-1,1]
export const portalHeight=5.46

// Close staggered joints with a recessed darker core. Use the same stone
// courses on both sides of the opening, and slightly wider blocks at corners.
export function ashlar(b,left,right,h,d,seed){
  const width=right-left
  if(width<.05)return
  const courses=12,rise=h/courses
  b.box((left+right)/2,h*.5,0,width,h,d,0x99978e)
  for(let j=0;j<courses;j++){
    const step=1.59+.16*hash(seed+j)
    for(const side of sides){
      const near=side<0&&!b.coarse
      let x=left
      const z=side*(d*.5+.033)
      for(let i=0;x<right-.009;i++){
        const span=near?step*(i===0&&j%2?.546:.904+hash(i*465+j)*.159):width
        const rest=right-x
        const w=rest-span<.44?rest:span
        const k=Math.floor(hash(i*873+j*36+seed)*cuts.length)
        b.box(x+w*.5,rise*(j+.5),z,w-.019,rise-.017,.104+hash(k*21)*.026,cuts[k])
        x+=w
      }
    }
  }
}
export function doors(b,x,r,spring,centre){
  const open=centre?.98:.39
  // Two leaves on offset hinges. The centre arch leaves the long view
  // towards Heungnyemun clear, including the small threshold at each end.
  for(const side of sides){
    const n=b.coarse?3:8,width=(r-.065)/n
    b.push(x+side*(r-.035),0,-1.85,-side*open)
    for(let i=0;i<n;i++){
      const u=(i+.5)*width
      const top=spring+Math.sqrt(Math.max(0,r*r-(r-u)**2))*.91
      b.box(-side*u,(top+.31)*.5,0,width-.012,top-.31,.182,i%2?vermilion:oxblood)
    }
    b.box(-side*r*.5,spring*.54,-.106,r-.07,.183,.044,soot)
    for(const y of [1.03,spring-.33]){
      b.box(-side*r*.5,y,-.127,r-.051,.161,.067,soot)
      if(!b.coarse)for(let j=0;j<5;j++)
        b.shape('pole',-side*(.16+j*.212)*r,y,-.183,.089,.049,.089,gilt,0,Math.PI*.5)
    }
    if(!b.coarse)b.shape('hoop',-side*(r-.376),2.38,-.197,.193,.427,.182,gilt,0,Math.PI*.5)
    b.pop()
  }
}

function guardian(b,x,z,side){
  b.push(x,.27,z,Math.PI+side*.097)
  b.box(0,.378,0,1.78,.778,2.53,stone)
  b.box(0,.871,0,1.916,.224,2.68,edge)
  b.oval(0,1.72,0,1.582,1.568,2.064,stone)
  for(const t of sides){
    b.oval(t*.458,1.352,.377,.58,.838,1.22,edge)
    b.oval(t*.458,1.062,1.01,.607,.213,.726,stone)
    for(let j=0;j<3;j++)b.shape('pebble',t*.59,1.859+j*.073,.094+j*.292,.458,.425,.49,border)
  }
  b.oval(0,2.489,.561,1.406,1.243,1.196,edge)
  b.oval(0,2.378,1.068,1.12,.661,.83,stone)
  b.oval(0,2.49,1.468,.593,.256,.142,border)
  b.oval(0,2.211,1.482,.608,.073,.052,soot)
  for(const t of sides){
    b.oval(t*.377,2.701,1.061,.144,.135,.155,basalt)
    b.oval(t*.597,2.944,.47,.331,.436,.371,stone)
    b.line([t*.243,2.807,1.092],[t*.55,2.937,.98],.081,border,'pole')
  }
  b.pop()
}

// The excavated footprint is 29.7 m across and 48.7 m deep. The central
// path is 7 m wide. Balusters are decimated independently in the distant LOD.
export function woldae(b){
  const length=48.7,w=29.7
  const end=-7.02-length
  const c=end+length*.5
  b.box(0,-.508,c,w+.524,1.21,length,stone)
  b.box(0,.266,c+1.69,w,.497,length-3.38,edge)
  b.box(0,.536,c+1.69,7,.079,length-3.38,0xd0c0a8)
  for(let i=0;i<7;i++)for(const s of [-1,0,1]){
    const span=s?10.41:7
    b.box(s*9.131,.042+i*.073,end+.261+i*.471,span,.094,.495,i%2?edge:stone)
  }
  for(const side of sides){
    for(let mark=0;mark<2;mark++){
      const x=side*(mark?14.35:3.74)
      for(const y of [.612,1.51])b.box(x,y,c+.249,.239,.157,length-.5,edge)
      const count=b.coarse?9:21
      for(let j=0;j<=count;j++){
        const z=end+.37+(length-.93)*j/count
        b.box(x,1.034,z,.28,.948,.28,stone)
        b.box(x,1.537,z,.39,.185,.39,edge)
        if(!b.coarse)b.shape('pebble',x,1.737,z,.329,.35,.329,edge)
      }
    }
    guardian(b,side*4.71,end+.55,side)
    b.box(side*14.88,.406,c+1.47,.272,.281,length-2.94,border)
  }
}

export function battlements(b,ww,d,y){
  for(const side of sides){
    b.box(0,y-.31,side*(d*.5+.98),ww+.2,.31,.801,stone)
    const n=22
    for(let j=0;j<n;j++){
      const x=ww*((j+.5)/n-.5),z=side*(d*.5+.88)
      b.box(x,y+.62,z,ww/n-.087,.977,.558,edge)
      b.box(x,y+1.15,z,ww/n+.059,.202,.733,basalt)
      for(const a of [-.578,.578])b.box(x+a,y+.68,z+side*.287,.207,.287,.036,soot)
    }
  }
}

// A low white ridge and dark curved tiles remain readable at riding
// distance. Geometric motifs follow the same height field as paint.tiled.
export function crown(b,w,d,y,h,tier){
  const ridge=y+h
  b.box(0,ridge+.209,0,w*.527,.339,.421,cream)
  b.box(0,ridge+.473,0,w*.538,.239,.538,basalt)
  for(const side of sides){
    b.shape('taper',side*w*.268,ridge+.597,0,.621,.831,.453,basalt,0,0,-side*.42)
    for(const end of sides){
      let p=[side*.251*w,ridge+.23,0]
      for(let i=1;i<=8;i++){
        const t=i/8
        const q=[side*w*(.251+.25*t),y+h*((1-t)**1.49+.121*t**3)+.212,end*d*.5*t]
        b.line(p,q,.219,cream,'pole')
        b.line([p[0],p[1]+.123,p[2]],[q[0],q[1]+.123,q[2]],.216,basalt,'pole')
        if(i>=5&&!b.coarse){
          b.shape('pebble',q[0],q[1]+.337,q[2],.339,.501,.428,soot)
          b.line([q[0],q[1]+.343,q[2]],[q[0]+side*.145,q[1]+.69,q[2]],.18,basalt,'pole')
        }
        p=q
      }
      // Suspended corner bell and a folded metal wind fin.
      const x=side*w*.472,z=end*d*.456
      b.line([x,y+.23,z],[x,y-.353,z],.04,soot,'pole')
      b.shape('taper',x,y-.471,z,.341,.286,.341,gilt)
      b.shape('leaf',x,y-.744,z,.217,.363,.114,peacock)
    }
    const bays=tier?32:36
    for(let j=0;j<bays;j++){
      const t=(j+.5)/bays-.5,x=t*w*.949,z=side*d*.476
      const base=y+h*(.105*(t*2)**4+.025)
      b.box(x,base-.301,z,w*.963/bays,.256,.351,peacock)
      b.box(x,base-.477,z,w*.963/bays,.114,.269,vermilion)
      if(!b.coarse){
        b.box(x,base-.263,z+side*.186,.218,.199,.089,turquoise,0,0,.785)
        b.shape('pole',x,base-.263,z+side*.231,.111,.091,.111,gilt,0,Math.PI*.5)
      }
    }
  }
}

export function litGallery(b,level,h,d,w,top){
  for(const face of sides){
    const z=face*d*.5
    const span=w/5
    b.box(0,level+.419,z,w+.5,.298,.478,oxblood)
    for(let i=0;i<5;i++){
      const x=span*(i-2)
      b.box(x,level+h*.697,z,span-.23,.338,.614,peacock)
      b.box(x,level+h*.643,z+face*.196,span-.24,.101,.361,cream)
      b.box(x,level+h*.594,z+face*.183,span-.24,.208,.298,oxblood)
      for(let j=-2;j<=2;j++){
        const px=x+j*span*.168
        b.box(px,level+h*.728,z+face*.298,.461,h*.162,.884,vermilion)
        b.box(px,level+h*.786,z+face*.492,.694,.141,.883,turquoise)
        if(!b.coarse){
          b.box(px,level+h*.714,z+face*.751,.234,.241,.064,peacock,0,0,.786)
          b.shape('pole',px,level+h*.714,z+face*.796,.106,.043,.106,cream,0,Math.PI*.5)
        }
      }
      if(!top){
        b.box(x,level+1.16,z,span,.157,.147,oxblood)
        for(let j=0;j<9;j++)b.box(x+span*(j-4)/9,level+.839,z,.093,.607,.094,vermilion)
      }
    }
    if(!top)for(const i of [-2,-1,1,2]){
      const x=i*span
      b.shape('taper',x,level+2.19,z+.53*face,.712,.89,.712,0xdd4930)
      for(const y of [1.71,2.68])b.shape('pole',x,level+y,z+.53*face,.492,.122,.492,gilt)
      b.line([x,level+2.71,z+.53*face],[x,level+3.259,z+.53*face],.047,soot,'pole')
    }
  }
}

export function forecourt(b,item){
  const {xy:[x,n],base,angle}=item
  b.root(x,base,-n,angle)
  // These bounds keep the side walk open on the east of the plaza.
  b.box(10,-2.276,-17,61,4.397,165,0xb2aa9e)
  b.box(0,-2.098,62,97,3.952,107,0xc7bca8)
  for(let i=0;i<24;i++){
    const z=-97+i*3.62
    b.box(9.81,-.069,z,60.39,.027,.136,border)
  }
  for(let i=0;i<17;i++){
    b.box(-19.28+i*3.49,-.043,-52.39,.108,.027,91.51,0xcec9be)
  }
  for(const {x,z,width} of parkBeds){
    b.box(x,.043,z,width,.39,16.161,stone)
    b.box(x,.282,z,width-.289,.174,15.828,0x746b52)
  }
  // A low return with tile coping frames the approach without extending
  // an invented wall through the map's east-side carriageway.
  for(const side of sides)for(let i=0;i<3;i++){
    const x=side*(39+i*7),z=-2.09
    b.box(x,2.27,z,7.07,4.58,.712,colours[(i+3)%5])
    b.box(x,4.67,z,7.081,.381,1.043,soot)
    b.box(x,4.913,z,7.096,.119,.49,cream)
  }
}
