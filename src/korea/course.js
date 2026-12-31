// SPDX-License-Identifier: MIT
import {AtlasRoute} from '../atlas/route.js'
import {clamp} from '../route.js'
import {asset} from '../assets.js'
import {stageSpans} from './places/station.js'

// The catalogue is a closed set, never a file name supplied by a URL or a save.
export const regions={
  seoul:['city','river','seoulwest','bugak','namsan'],
  through:['cross'],
  rivers:['bukhan','geum','yeongsan','seomjin','ocheon'],
  coast:['jeju','gangwon','gyeongbuk'],
  passes:['daegwal','misi','hangye','jungmi']
}
export const courses=Object.values(regions).flat()
export const stageId=(group,n=1)=>'kr-'+group+'-'+String(n).padStart(2,'0')
export const credit='© OpenStreetMap contributors · ODbL'
export function seoulFile(group,id){
  if(regions.seoul.includes(group))return group
  if(id==='kr-cross-02'||id==='kr-cross-03')return id
  return null
}
export function createIndex(data){
  const groups=new Map(),stages=new Map()
  for(const id of courses){
    const group=data.groups.find(row=>row.id===id)
    if(!group?.stages?.length)throw Error('Missing course '+id)
    let offset=0
    for(const [i,stage] of group.stages.entries()){
      if(stage.id!==stageId(id,i+1)||stage.group!==id||!Number.isFinite(stage.gameLength)||stage.gameLength<1)
        throw Error('Invalid Korea stage '+stage.id)
      stages.set(stage.id,{...stage,n:i+1,offset,next:group.stages[i+1]?.id??null})
      offset+=stage.gameLength
    }
    groups.set(id,group)
  }
  if(stages.size!==87||data.landmarks?.length!==32)throw Error('Incomplete Korea catalogue')
  return {...data,groups,stages}
}
export class KoreaRoute extends AtlasRoute{
  constructor(doc,group,special=null){
    const info=doc.info
    if(!info||!courses.includes(info.group)||info.group!==group?.id||
        doc.id!==stageId(info.group,info.n)||group.stages[info.n-1]?.id!==doc.id||
        doc.loop||doc.park||doc.path?.length!==doc.pathElevation?.length||
        !doc.path?.every(([x,y],i)=>Number.isFinite(x+y+doc.pathElevation[i])))
      throw Error('Invalid Korea geometry')
    super(doc,[0])
    this.korea=true
    this.info=info
    this.group=group
    this.origin=doc.origin
    this.next=group.stages[info.n]?.id??null
    this.landmarks=[...special?.landmarks??[]].sort((a,b)=>a.s-b.s)
    this.spans=stageSpans(doc,group)
    this.offset=group.stages.slice(0,info.n-1).reduce((sum,leg)=>sum+leg.gameLength,0)
    this.credit=credit
    // Cover is an optical cue only. It never becomes a simulated grade.
    this.canopy=new Uint8Array(this.length+1)
    for(const [kind,a,b] of this.spans)if(kind==='tunnel')
      for(let i=Math.max(0,Math.floor(a));i<=Math.min(Math.ceil(b),this.length);i++)
        this.canopy[i]=Math.round(255*clamp(Math.min(i-a,b-i)/6))
  }
  station(s){return clamp(s,0,this.length)}
  widthAt(){return 2.06}
  sample(s,full=true){
    // On an open stage even a look-ahead beyond the finish stays at its
    // own end. A forwardStep never measures a chord back to the start.
    const r=super.sample(s,full,true)
    const i=Math.floor(r.p)
    r.cover=r.bore=(this.canopy[i]??0)/255
    if(this.walkAt) r.walkHeight=this.walkAt(r.p)
    return r
  }
  get progressOffset(){return this.offset}
  remaining(s){
    if(!this.next&&s>=this.length)return 0
    return Math.max(0,this.group.gameLength-this.offset-this.station(s)*this.info.gameLength/this.length)
  }
  ahead(s){
    const point=this.landmarks.find(site=>site.s>s+5)
    return {distance:Math.max(0,Math.round((point?.s??this.length)-s)),site:point}
  }
}

async function readJSON(path){
  const response=await fetch(asset('korea/db/'+path+'.json'))
  if(!response.ok)throw Error('Cannot load Korea '+path+' ('+response.status+')')
  return response.json()
}
export async function loadIndex(read=readJSON){
  return createIndex(await read('index'))
}
// Keep at most the active, preview and approaching legs in memory. The
// index contains only map/profile previews, not 87 one-metre axes.
export class StageStore{
  constructor(index,read=readJSON){
    this.index=index
    this.read=read
    this.stages=new Map()
    this.groups=new Map()
  }
  group(id){
    if(!this.groups.has(id)){
      this.groups.set(id,this.read('groups/'+id).catch(e=>{this.groups.delete(id);throw e}))
    }
    return this.groups.get(id)
  }
  async load(id){
    const meta=this.index.stages.get(id)
    if(!meta)throw RangeError('Unknown Korea stage')
    const before=this.stages.get(id)
    if(before){this.stages.delete(id);this.stages.set(id,before);return before}
    const key=seoulFile(meta.group,id)
    const pending=Promise.all([this.read('stages/'+id),this.group(meta.group),
      key?this.read('seoul/'+key):null,this.read('terrain/'+id)]).then(([doc,group,special,terrain])=>{
        if(doc.id!==id||group.id!==meta.group||terrain.grid?.length!==terrain.width*terrain.height)
          throw Error('Mismatched Korea stage resources')
        const route=new KoreaRoute(doc,group,special)
        return {doc,group,special,terrain,route}
      })
    this.stages.set(id,pending)
    while(this.stages.size>3)this.stages.delete(this.stages.keys().next().value)
    try{return await pending}
    catch(e){if(this.stages.get(id)===pending)this.stages.delete(id);throw e}
  }
}
