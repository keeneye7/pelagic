// SPDX-License-Identifier: MIT
import {pavementWeight} from './seongsu.js'
import {clamp,hash,mix,smooth} from '../../route.js'
import {Fronts} from './fronts.js'

// Retain the road's position, grade and width. Geographical categories
// choose the pavement construction, shoulder, nearby massing and vegetation.
export const covers=['open','sea','river','lake','forest','farm','park','homes','shops','industry','sand','rock']
const kinds=['street','cycleway','path','lane','local','highway']
const kerb={left:.145,right:.145},trail={left:.032,right:.032}
const blank=[0,Infinity,'street','open','open',3,0,'']
export const waterSide=tag=>tag==='sea'||tag==='river'||tag==='lake'
export const built=tag=>tag==='homes'||tag==='shops'||tag==='industry'
export const footLevel=(r,lane)=>r.walkHeight?.[lane<0?'left':'right']??.145
const coating=key=>/concrete|paving|sett|brick/.test(key)?1:/gravel|compacted|pebble/.test(key)?2:/ground|dirt|grass|sand|earth/.test(key)?3:0

// A tiny station lookup table replaces per-frame scans of a whole stage.
// Heights blend over the kerb ramp. Ordinary stations share immutable
// objects instead of allocating one result for every road sample.
export class Roadside{
  constructor(ctx){
    const {route,climb}=ctx
    this.info=ctx.pack.roadside
    const rows=this.info?.spans?.length?this.info.spans:[
      climb?[0,Infinity,'local','forest','forest',ctx.region==='namsan'?2:0,2,'asphalt']:blank
    ]
    this.rows=rows.map(([a,b,type,left,right,walk,lanes,surface])=>{
      const id=Math.max(0,kinds.indexOf(type))
      const kind=id+8*clamp(Math.round(lanes||0),0,6)
      return {a,b,type,left,right,walk,kind,surface:coating(surface),
        cover:[Math.max(0,covers.indexOf(left)),Math.max(0,covers.indexOf(right))]}
    })
    const length=this.n=route.length
    const index=this.cells=new Uint16Array(length+1)
    const mask=new Uint8Array(length+1)
    let j=0
    for(let s=0;s<=length;s++){
      while(j+1<rows.length&&s>=rows[j+1][0])j++
      index[s]=j;mask[s]=this.rows[j].walk
    }
    for(const [kind,a,b] of ctx.spans)if(kind==='bridge'||kind==='tunnel')
      mask.fill(3,Math.max(0,Math.floor(a)-3),Math.min(length+1,Math.ceil(b)+4))
    const pool=new Map([[0,trail],[63,kerb]])
    const flat={left:0,right:0}
    this.foot=new Array(length+1)
    for(let s=0;s<=length;s++){
      let left=0,right=0
      for(let z=-3;z<=3;z++){
        const flags=mask[clamp(s+z,0,length)]
        if(flags&1)left++
        if(flags&2)right++
      }
      const k=left+right*8
      if(!pool.has(k))pool.set(k,{
        left:mix(.032,.145,smooth(0,7,left)),right:mix(.032,.145,smooth(0,7,right))
      })
      const raised=1-pavementWeight(route,s)
      const height=pool.get(k)
      this.foot[s]=raised===0?flat:raised===1?height:{
        left:height.left*raised,right:height.right*raised
      }
    }
    this.walkAt=s=>{
      const p=clamp(s,0,length),i=Math.floor(p)
      const a=this.foot[i],b=this.foot[Math.min(i+1,length)]
      return a===b||p===i?a:{left:mix(a.left,b.left,p-i),right:mix(a.right,b.right,p-i)}
    }
  }
  read(s){return this.rows[this.cells[clamp(Math.round(s),0,this.n)]]}
  cover(s,lane){
    const row=this.read(s)
    return lane<0?row.left:row.right
  }
}

const roofTones=[0x3f687b,0x496678,0x994e40,0x7d8f8d,0x6d777a,0x497667]
const facade=[0xe0d4bd,0xc6bfaf,0xbeb4a8,0xc6d3d3,0xbdbab4,0xd6d1bc]
const stone=[0x4f5152,0x575657,0x464546,0x696560,0x555353]
const awnings=[0xb54637,0x177775,0xdb893f,0x405f69,0x587b66,0xb47b4b,0x456c90]
const panes=[0x466778,0x5a8796,0x476474,0x365366,0x234454]
const casing=0xe9e4d7
function terrace(b,w,d,h,tone,id,near){
  const rim=stone[id%stone.length]
  b.box(0,h+.132,0,w+.295,.267,d+.337,rim)
  if(near)for(const side of [-1,1]){
    b.trim(0,h+.371,side*(d*.5-.061),w,.364,.127,tone)
    b.trim(side*(w*.5-.061),h+.371,0,.127,.364,d,tone)
  }
  const width=Math.min(3.29,w*.411),depth=Math.min(d*.274,2.714)
  const x=(hash(id+859)>.5?1:-1)*w*.213,z=-d*.191
  b.box(x,h+1.186,z,width,1.881,depth,tone)
  b.box(x,h+2.159,z,width+.188,.147,depth+.27,rim)
  if(near&&hash(id+353)>.52)b.trim(x,h+1.379,z+depth*.5,width*.553,.571,.097,0x365361)
}
function bay(b,x,y,w,h,id,trim,balcony,entry,near){
  const glass=panes[Math.floor(hash(id+42)*panes.length)]
  const sill=y-h*.5
  if(near)b.trim(x,y,.054,w+.117,h+.104,.132,trim)
  b.pane(x,y,.128,w,h,.057,glass)
  if(!near)return
  if(hash(id+576)>.632)
    b.trim(x+w*.271,y+h*.127,.163,w*.341,h*.715,.022,0x8b9fa1)
  b.trim(x-.063*w,y,.161,.069,h,.058,trim)
  b.trim(x,y+h*.214,.156,w,.057,.041,trim)
  b.trim(x,sill-.044,.119,w+.213,.135,.398,casing)
  if(entry){
    const tone=awnings[Math.floor(hash(id+736)*awnings.length)]
    b.trim(x,y+h*.54,.412,w+.37,.173,.927,tone,0,.164)
    b.trim(x,y+h*.505,.843,w+.417,.183,.086,tone)
    b.trim(x,sill,.366,w+.348,.162,.862,0xaaa596)
    for(const t of [-1,1])b.trim(x+t*.086,y-.069,.226,.042,.398,.081,casing)
  }else if(balcony){
    b.trim(x,sill-.063,.359,w+.496,.159,.821,casing)
    b.trim(x,sill+.832,.711,w+.426,.07,.078,trim)
    for(const k of [-1,0,1])b.trim(x+k*(w*.5+.181),sill+.416,.711,.062,.831,.073,trim)
    b.trim(x,sill+.372,.69,w+.396,.57,.049,0x6a8993)
  }
}
function residence(b,w,d,h,id,jeju,near,middle,facing){
  const tint=facade[id%facade.length]
  const cap=roofTones[Math.floor(hash(id+31)*roofTones.length)]
  const rim=jeju?stone[id%stone.length]:cap
  const pitchRoof=hash(id+713)<(jeju?.213:.808)
  const floors=clamp(Math.round(h/3.21),1,3)
  const tall=h/floors
  b.box(0,h*.5,0,w,h,d,tint)
  if(near)b.trim(0,.377,0,w+.089,.751,d+.104,jeju?rim:0x979787)
  if(!pitchRoof){
    // Keep the stairwell at its own corner even in the distant model.
    terrace(b,w,d,h,tint,id,near)
  }else{
    const rise=Math.min(d*(.119+.089*hash(id+141)),2.841)
    const run=d*.5+.397,pitch=Math.atan2(rise,run)
    for(const side of [-1,1])
      b.box(0,h+rise*.5,side*run*.5,w+.891,.231,Math.hypot(run,rise)+.142,cap,0,side*pitch)
    for(let j=0;j<3;j++)b.box(0,h+rise*(j+.5)/3,0,w,rise*.34,d*(3-j)/3,tint)
    if(near)b.trim(0,h+rise+.132,0,w+.926,.131,.349,rim)
  }
  if(!middle)return
  for(let face=0;face<4;face++){
    const front=face===facing
    const width=face%2?d:w,depth=face%2?w:d
    const spacing=3.138+hash(id+face*31)*.781
    const bays=clamp(Math.floor(width/spacing),1,6)
    const step=width/bays
    const door=id%bays
    const trim=hash(id+512)>.532?casing:0x536776
    b.push(0,0,0,face*Math.PI*.5)
    b.push(0,0,depth*.5)
    if(front){
      b.pane(0,tall+.117,.158,width+.139,.227,.479,jeju?rim:cap)
      b.pane(-width*.44,h*.5,.063,.212,h,.23,rim)
      b.pane(width*.447,h*.5,.087,.093,h,.135,0x7b8283)
    }
    for(let f=0;f<floors;f++){
      const y=tall*(f+.532)
      for(let j=0;j<bays;j++){
        const x=width*((j+.5)/bays-.5),key=id+f*151+j*547+face*481
        const span=Math.min(3.567,step*(.494+.276*hash(id+face)))
        if(front){
          const entry=f===0&&j===door
          const balcony=f>0&&hash(id+j*379)>.596
          const height=entry?tall*.779:tall*(balcony?.631:.464)
          bay(b,x,entry?.165+height*.5:y,span,height,key,trim,balcony,entry,near)
        }else{
          b.pane(x,y,.052,span,tall*.471,.114,panes[key%panes.length])
          if(!near)continue
          b.trim(x,y,.122,.066,tall*.473,.071,trim)
          b.trim(x,y-.243*tall,.129,span+.143,.119,.283,casing)
        }
      }
    }
    b.pop();b.pop()
  }
}

// Local vernacular and roof shapes are procedural; surveyed footprints
// never move toward the camera. Deep foundations avoid floating houses on
// DEM cells spanning both the road embankment and a lower valley.
export class Village{
  constructor(root,ctx){
    this.ctx=ctx
    this.batch=new Fronts(root,ctx)
    this.items=[]
    const other=ctx.special?.buildings
    const existing=other?.length?new Set(other.map(row=>row[7])):null
    for(const row of ctx.pack.roadside?.buildings??[]){
      const [x,n,base,w,d,h,,id]=row
      if(existing?.has(id)||w<.3||h<.4||d<.3)continue
      if(ctx.index.nearest(x,-n,7.81+Math.hypot(w,d)*.5))continue
      const ground=ctx.terrain.surface(x,-n,null).h
      const floor=clamp(base,ground-.64,ground+1.081)
      // Select the road-facing wall once. Roof, door and balcony do not
      // migrate when turning around or approaching from a different camera.
      const r=ctx.index.nearest(x,-n,183)
      const q=r?ctx.route.sample(r.s,true):null
      const yaw=q?Math.atan2(q.x-x,q.z+n)-row[6]:0
      const facing=(Math.round(2*yaw/Math.PI)+8)%4
      this.items.push({x,z:-n,row,floor,facing})
    }
  }
  update(r,high){
    if(!this.items.length)return
    const page=Math.floor(r.s/37)
    const k=page+'|'+high
    if(k===this.key)return
    this.key=k
    const b=this.batch
    b.reset()
    const limit=high?581:338
    // Evaluate a fixed page centre rather than the first tick after a
    // cache miss. Allow for the full half-page, especially on lower tiers.
    const mid=this.ctx.route.sample(Math.min(this.ctx.route.length,page*37+18.5),true)
    const jeju=this.ctx.region==='jeju'
    for(const {x,z,row,floor,facing} of this.items){
      const d0=Math.hypot(mid.x-x,mid.z-z)-18.5
      if(d0>limit)continue
      const [,,,w,d,h,yaw,id]=row
      const radius=.5*Math.hypot(w,d)
      const detail=radius+(high?105:60),glass=radius+(high?224:145)
      b.address(x,floor,z,yaw,limit,detail,glass)
      b.box(0,-6.08,0,w,12.16,d,jeju?0x575750:0x9e978a)
      if(h<11&&w<41&&d<38){
        // A long facade reaches the rider well before its centre does.
        residence(b,w,d,h,id,jeju,d0<detail,d0<glass,facing)
      }else{
        b.shape('block',0,h*.5,0,w,h,d,facade[id%facade.length])
        b.box(0,h+.147,0,w+.317,.394,d+.255,0xd7cebd)
      }
    }
    b.finish()
  }
  dispose(){this.batch.dispose()}
}
