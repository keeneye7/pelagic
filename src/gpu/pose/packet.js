// SPDX-License-Identifier: MIT
// Offsets are f32 words in the shader and bytes in the public vertex views.
// A small table in the fixed packet avoids recompiling for every haircut,
// bib length, set of panel sizes or distribution of affected body vertices.
const fields=[
  'count','positions','axes','normals','moves','living',
  'bind','axis','restNormal','centres','mapping','sections','rest',
  'base','bodyNormal','panels','ids','maps','modes','uv','samples','mixes',
  'skin','glide','radial','tension',
  'foldCount','foldIds','foldTable','foldMotion'
]
const slot=Object.fromEntries(fields.map((name,i)=>[name,i]))
export const addressTable=fields.map((name,i)=>'const A_'+name+':u32='+i+'u;').join('\n')
const pad=(n,a)=>Math.ceil(n/a)*a
const dynamics=['skin','glide','radial','tension']
const staticHair=['bind','axis','restNormal','centres','mapping','sections','rest']
const staticBody=['ids','maps','modes','uv','samples','mixes']
const requireValue=(test,tag)=>{if(!test)throw Error('Invalid Pelagic pose '+tag)}

class Packet{
  constructor(source,count,alignment){
    this.source=source
    this.revision=source.revision??0
    this.count=count
    this.steps=source.strands?['knots','strands']:
      !source.garment?['clothes']:source.garment.dynamic?['clothes','folds']:['folds']
    this.header=new Float32Array(fields.length)
    this.header[slot.count]=count
    this.parts=[]
    this.length=this.header.length
    this.vertices=[]
    this.outputBytes=0
    const arrays=source.garment?.arrays??source.arrays
    const names=source.strands?['positions','axes','normals']:
      !source.garment?['positions','living']:source.garment.dynamic?
        ['positions','living','normals']:['positions','normals']
    requireValue(arrays.length===names.length&&count>0,'channel count')
    for(const [i,name] of names.entries()){
      const a=arrays[i],stride=name==='living'?16:12
      const size=a.byteLength,offset=pad(this.outputBytes,alignment)
      requireValue(a instanceof Float32Array&&size>0&&size%stride===0,'vertex layout')
      this.vertices.push({offset,size,stride,format:stride===16?'float32x4':'float32x3'})
      this.header[slot[name]]=offset/4
      this.outputBytes=offset+size
    }
    if(source.strands){
      // The last part of the same GPU buffer is scratch space. It is never
      // exposed as vertex data or copied back to the JavaScript geometry.
      this.header[slot.moves]=this.outputBytes/4
      this.outputBytes+=count*12
    }
  }
  field(name,values){
    this.header[slot[name]]=this.length
    this.length+=values.length
    this.parts.push(values)
  }
  finish(n){
    // All indices in this format are exact nonnegative binary32 integers.
    requireValue(Math.max(this.length,this.outputBytes/4,n)<2**24,'packet extent')
    this.fixed=new Float32Array(this.length)
    this.fixed.set(this.header)
    let offset=this.header.length
    for(const values of this.parts){
      this.fixed.set(values,offset)
      offset+=values.length
    }
    this.parts=null
    this.motion=new Float32Array(n)
    return this
  }
}

export function hairPacket(source,alignment){
  const h=source.strands,count=h.mapping.length/3
  const packet=new Packet(source,count,alignment)
  for(const key of staticHair)packet.field(key,h[key])
  const n=h.bind.length
  requireValue(source.arrays.every(a=>a.length===n)&&h.axis.length===n&&h.restNormal.length===n&&
    h.q.length===h.rest.length&&h.q.length%3===0&&h.centres.length===3*count&&
    h.sections.length===2*count,'hair dimensions')
  // A swept lock includes a duplicate seam. Enforce disjoint writes and
  // full coverage, including this last seam vertex in each section.
  let next=0
  for(let k=0;k<count;k++){
    const a=h.mapping[3*k],b=h.mapping[3*k+1]
    requireValue(next===h.sections[2*k]&&h.sections[2*k+1]>0,'section')
    requireValue(a<0||k>0&&Number.isInteger(a)&&Number.isInteger(b)&&
      b>=a&&3*b<h.q.length&&(a===b||k+1<count),'guide mapping')
    next+=h.sections[2*k+1]+1
  }
  requireValue(next*3===n,'seam')
  packet.matches=()=>packet.revision===(source.revision??0)&&
    packet.fixedRefs.every((v,i)=>h[staticHair[i]]===v)&&packet.motion.length===3+h.q.length
  packet.fixedRefs=staticHair.map(key=>h[key])
  packet.sample=delta=>{
    const a=packet.motion
    a[0]=delta.x;a[1]=delta.y;a[2]=delta.z
    a.set(h.q,3)
  }
  return packet.finish(3+h.q.length)
}

// Mark each crease vertex that the clothes dispatch will overwrite. Other
// vertices must start from the fixed position every time, so isolated folds
// do not accumulate between frames. Both index lists are strictly ordered.
function folds(packet,size,patch){
  const {garment,arrays}=packet.source
  const {indices,table}=garment
  const n=indices.length,vertices=arrays[0].length/3
  requireValue(n>0&&table.length===48*n&&garment.arrays.at(-1).length===vertices*3,'folds')
  const codes=new Uint32Array(n)
  let cursor=0,last=-1
  for(let j=0;j<n;j++){
    const i=indices[j]
    requireValue(i>last&&i<vertices&&i<2**23,'fold index')
    last=i
    if(patch)while(cursor<patch.ids.length&&patch.ids[cursor]<i)cursor++
    codes[j]=2*i+Number(patch?.ids[cursor]===i)
  }
  packet.header[slot.foldCount]=packet.foldCount=n
  packet.header[slot.foldMotion]=packet.foldMotion=size
  packet.normalSource=packet.header[slot.bodyNormal]*4
  packet.field('foldIds',codes)
  packet.field('foldTable',table)
  return packet.finish(size+4)
}

export function streetPacket(source,alignment){
  const {indices,arrays}=source.garment
  const packet=new Packet(source,indices.length,alignment)
  packet.field('base',arrays[0])
  packet.bodySource=packet.header[slot.base]*4
  packet.field('bodyNormal',arrays[1])
  packet.matches=()=>packet.revision===(source.revision??0)
  return folds(packet,0)
}

export function bodyPacket(source,rest,normal,patch,panels,d,alignment){
  const n=patch.ids.length,packet=new Packet(source,n,alignment)
  const [point,living]=source.arrays,vertices=point.length/3
  requireValue(rest.length===point.length&&normal.length===point.length&&living.length===vertices*4,
    'cloth channels')
  requireValue(patch.maps.length===4*n&&patch.modes.length===13*n&&patch.uv.length===2*n&&
    patch.samples.length===7*n&&patch.mixes.length===7*n,'cloth dimensions')
  let size=2
  for(const key of dynamics){
    packet.header[slot[key]]=size
    size+=d[key].length
  }
  const table=[]
  for(const panel of panels){
    const {count,columns,lift,slip,strain}=panel
    requireValue(columns>1&&count>=2*columns&&lift.length===count&&slip.length===count&&
      strain.length===count,'cloth panel')
    table.push(size,columns,count)
    size+=3*count
  }
  let last=-1
  const profileSize=Math.min(d.radial.length,d.glide.length)
  for(let j=0;j<n;j++){
    const i=patch.ids[j]
    requireValue(i>last&&i<vertices,'cloth index')
    last=i
    for(let k=7*j;k<7*j+7;k++)
      requireValue(patch.samples[k]+1<profileSize,'tissue profile')
    const a=4*j,panel=panels[patch.maps[a+1]]
    requireValue(panel&&patch.maps[a]+7<=d.skin.length&&patch.maps[a]+7<=d.tension.length&&
      Math.max(patch.maps[a+2],patch.maps[a+3])+panel.columns<panel.count,'cloth grid')
  }
  packet.field('base',rest)
  packet.bodySource=packet.header[slot.base]*4
  packet.field('bodyNormal',normal)
  packet.field('panels',table)
  for(const key of staticBody)packet.field(key,patch[key])
  const sizes=dynamics.map(key=>d[key].length)
  const refs=staticBody.map(key=>patch[key])
  packet.matches=(r,m,p,groups,state)=>r===rest&&m===normal&&p===patch&&
    packet.revision===(source.revision??0)&&refs.every((v,i)=>p[staticBody[i]]===v)&&
    dynamics.every((key,i)=>sizes[i]===state[key].length)&&groups.length===panels.length&&
    groups.every((v,i)=>v.columns===table[3*i+1]&&v.count===table[3*i+2])
  packet.sample=(groups,state)=>{
    const a=packet.motion
    a[0]=state.rise;a[1]=state.breath
    for(const key of dynamics)a.set(state[key],packet.header[slot[key]])
    for(let i=0;i<groups.length;i++){
      const panel=groups[i],start=table[3*i]
      a.set(panel.lift,start)
      a.set(panel.slip,start+panel.count)
      a.set(panel.strain,start+2*panel.count)
    }
  }
  return source.garment?folds(packet,size,patch):packet.finish(size)
}
