// A class shares section names and time. No player or trainer object enters
// this module. Absolute wall clocks never travel between the participants.
import {record,pilots,bounded} from './roomWire.js'

export const programmes={
  spin:[['roll',60],['settle',60],['flow',90],['float',30],['flow',60],['easy',60]],
  hills:[['roll',120],['settle',60],['rise',90],['float',60],['rise',90],['float',60],['rise',90],['easy',150]],
  relay:[['roll',180],['settle',90],...Array.from({length:5},()=>[['flow',90],['float',60]]).flat(),['easy',180]]
}
export const blocks=Object.keys(programmes)
export const actions=['start','hold','resume','next','finish','reset']
export const calls=['smooth','breathe','together','good']
export const replies=['ready','steady','ease','thanks']
export const swatches=['lagoon','sunset','iris','glacier']
export const minutes=id=>programmes[id].reduce((n,[,s])=>n+s,0)/60
export const caption={
  spin:['Easy spin','가볍게 돌리기'],hills:['Rolling hills','언덕 리듬'],relay:['Tempo intervals','템포 인터벌'],
  roll:['Warm up','몸풀기'],settle:['Find your rhythm','리듬 찾기'],flow:['Steady tempo','템포 유지'],
  rise:['Climbing rhythm','등판 리듬'],float:['Recover','회복'],easy:['Cool down','마무리'],
  start:['Start class','수업 시작'],hold:['Hold','잠시 멈춤'],resume:['Continue','계속하기'],
  next:['Next block','다음 구간'],finish:['End class','수업 종료'],reset:['Reset class','수업 초기화'],
  smooth:['Smooth circles','부드럽게 돌려요'],breathe:['Relax your shoulders','어깨에 힘 빼요'],
  together:['Stay together','함께 가요'],good:['Great work','잘하고 있어요'],
  ready:['Ready','준비됐어요'],steady:['All good','좋아요'],ease:['Ease up','조금 천천히'],thanks:['Thanks','고마워요'],
  lobby:['Waiting for coach','강사 대기 중'],held:['On hold','수업 멈춤'],away:['Coach offline','강사 연결 끊김'],
  done:['Class complete','수업 완료']
}
export const wording=(key,ko)=>caption[key]?.[Number(!!ko)]??''
export const formatTime=ms=>{
  const s=Math.ceil(Math.max(0,ms)/1000)
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
export const validLabel=v=>typeof v==='string'&&v.length<=32&&v===v.trim()&&
  (!v||/^[\p{L}\p{N}][\p{L}\p{N}\p{M} .&'()_-]*$/u.test(v))
export const validIdentity=v=>record(v,'coach','brand','swatch')&&validLabel(v.coach)&&validLabel(v.brand)&&
  (v.coach!==''||v.brand==='')&&swatches.includes(v.swatch)
export const validLesson=m=>record(m,'op','leader','identity','online','programme','index','state','left','cue','ttl','counts','reply')&&
  m.op==='lesson'&&pilots.includes(m.leader)&&validIdentity(m.identity)&&typeof m.online==='boolean'&&
  blocks.includes(m.programme)&&Number.isInteger(m.index)&&m.index>=0&&m.index<programmes[m.programme].length&&
  ['lobby','running','held','done'].includes(m.state)&&(m.online||m.state!=='running')&&
  Number.isInteger(m.left)&&bounded(m.left,0,programmes[m.programme][m.index][1]*1000)&&
  (!m.cue?m.cue==='':calls.includes(m.cue))&&Number.isInteger(m.ttl)&&bounded(m.ttl,0,8000)&&
  (m.reply===''||replies.includes(m.reply))&&Array.isArray(m.counts)&&m.counts.length===replies.length&&
  m.counts.every(n=>Number.isInteger(n)&&bounded(n,0,pilots.length-1))&&m.counts.reduce((a,b)=>a+b,0)<pilots.length

export const moves=state=>({
  lobby:['start'],running:['hold','next','finish'],held:['resume','next','finish'],done:['reset']
})[state]??[]

export class ClassClock{
  constructor(programme){
    if(!blocks.includes(programme))throw Error('Unknown class')
    this.programme=programme
    this.parts=programmes[programme]
    this.reset()
  }
  reset(){
    this.index=0
    this.state='lobby'
    this.elapsed=0
    this.at=0
  }
  get duration(){return this.parts[this.index][1]*1000}
  get left(){return Math.max(0,this.duration-this.elapsed)}
  advance(now){
    if(this.state!=='running')return false
    this.elapsed+=Math.max(0,now-this.at)
    this.at=Math.max(this.at,now)
    let changed=false
    while(this.elapsed>=this.duration){
      changed=true
      if(this.index+1>=this.parts.length){
        this.state='done'
        this.elapsed=this.duration
        break
      }
      this.elapsed-=this.duration
      this.index++
    }
    return changed
  }
  command(action,now){
    this.advance(now)
    if(!moves(this.state).includes(action))return false
    this.at=now
    if(action==='start'||action==='resume')this.state='running'
    else if(action==='hold')this.state='held'
    else if(action==='reset')this.reset()
    else if(action==='finish'||this.index+1===this.parts.length){
      this.elapsed=this.duration
      this.state='done'
    }else{
      this.index++
      this.elapsed=0
    }
    return true
  }
}

// The screen interpolates the last server tick, never driving the physics.
// A stalled connection cannot invent a subsequent block or a new cue.
export function lessonReadout(message,now){
  const {programme,index,state,online,left,cue,ttl,at}=message
  const elapsed=Math.max(0,now-at)
  const remaining=state==='running'?Math.max(0,left-elapsed):left
  const stages=programmes[programme]
  const [key,seconds]=stages[index]
  const stale=elapsed>6500
  const title=!online||stale?'away':cue&&ttl>elapsed?cue:state==='running'?key:state
  return {title,remaining,stale,index,total:stages.length,progress:Math.max(0,1-remaining/(seconds*1000))}
}
