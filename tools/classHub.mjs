import {randomBytes,timingSafeEqual} from 'node:crypto'
import {readFileSync,realpathSync,statSync} from 'node:fs'
import {sep} from 'node:path'
import {record,validCode} from '../src/roomWire.js'
import {ClassClock,actions,calls,replies,validIdentity} from '../src/lesson.js'

const blank=()=>({coach:'',brand:'',swatch:'lagoon'})
export const newKey=()=>randomBytes(16).toString('base64url')
const same=(a,b)=>validCode(a)&&validCode(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b))
export function instructors(list=[]){
  const seen=new Set()
  if(!Array.isArray(list)||list.length>256)throw Error('Expected a list of up to 256 instructors')
  const identities=list.map(row=>{
    if(!record(row,'key','coach','brand','swatch')||!validCode(row.key)||seen.has(row.key))
      throw Error('Check instructor fields, key length and duplicates')
    const {key,...display}=row
    if(!validIdentity(display)||!display.coach)throw Error('Check instructor name, host and colour')
    seen.add(key)
    return {key,display}
  })
  return key=>key===''?blank():identities.find(c=>same(c.key,key))?.display
}
export function readInstructors(file,root){
  if(!file)return []
  const name=realpathSync(file)
  if(root&&name.startsWith(realpathSync(root)+sep))throw Error('Keep the instructor list outside the served game')
  if(statSync(name).size>131072)throw Error('Instructor list exceeds 128 KiB')
  let data
  try{data=JSON.parse(readFileSync(name,'utf8'))}catch{throw Error('Cannot read instructor list')}
  instructors(data)
  return data
}

// The socket, not the character name, owns a class. During a brief
// outage only the original instructor may reclaim the reserved seat.
// No persistent roster, access key, sensor or exercise data is broadcast.
export class LiveClass{
  constructor(host,identity,programme,send){
    this.host=host;this.room=host.room;this.leader=host.rider
    this.identity=identity;this.send=send
    this.clock=new ClassClock(programme)
    this.grant=newKey()
    this.resetSignals()
    this.syncAt=0;this.expires=Infinity
  }
  resetSignals(){
    this.cue='';this.until=0
    this.votes=new Map()
  }
  members(){return this.room.members.values()}
  sendGrant(){
    this.send(this.host.ws,{op:'chair',grant:this.grant})
  }
  accepts(grant){return !this.host&&same(this.grant,grant)}
  rejoin(host){
    this.host=host;this.expires=Infinity
    this.grant=newKey()
    this.sendGrant()
  }
  notify(now){
    const c=this.clock
    const counts=replies.map(()=>0)
    for(const v of this.votes.values())counts[replies.indexOf(v)]++
    const ttl=Math.round(Math.max(0,this.until-now))
    const summary={op:'lesson',leader:this.leader,identity:this.identity,online:!!this.host,
      programme:c.programme,index:c.index,state:c.state,left:Math.round(c.left),cue:ttl?this.cue:'',ttl,counts}
    for(const m of this.members())this.send(m.ws,{...summary,reply:this.votes.get(m)||''})
    this.syncAt=now+2400
  }
  tick(now,force=false){
    if(now>=this.expires){this.close();return}
    const changed=this.clock.advance(now)
    if(changed)this.resetSignals()
    if(force||changed||now>=this.syncAt)this.notify(now)
  }
  receive(p,msg,now){
    if(!record(msg,'op','value')||msg.op!=='classAction')return false
    const v=msg.value
    if(this.clock.advance(now))this.resetSignals()
    if(p===this.host){
      if(v==='dismiss'){this.close();return true}
      if(actions.includes(v)){
        const before=this.clock.index
        if(this.clock.command(v,now)){
          this.cue='';this.until=0
          if(this.clock.index!==before||v==='start'||v==='finish'||v==='reset')this.resetSignals()
        }
      }else if(calls.includes(v)){
        if(now<(p.lastSignal??-Infinity)+750)return true
        p.lastSignal=now
        this.cue=v;this.until=now+8000
      }else return false
    }else{
      if(!replies.includes(v))return false
      if(!this.host||now<(p.lastSignal??-Infinity)+450)return true
      p.lastSignal=now
      this.votes.set(p,v)
    }
    this.notify(now)
    return true
  }
  left(p,now){
    this.votes.delete(p)
    this.clock.advance(now)
    if(p===this.host){
      this.host=null;this.expires=now+90000
      this.clock.command('hold',now)
      this.cue='';this.until=0
    }
    this.notify(now)
  }
  close(){
    for(const m of this.members())this.send(m.ws,{op:'dismissed'})
    this.grant='';this.host=null;this.votes.clear()
    delete this.room.lesson
  }
}
