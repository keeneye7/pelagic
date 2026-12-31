// Keep the HUD at panel resolution. Only the scene changes size. A severe
// miss spends two steps, isolated long frames (resume / first compilation)
// do not count as evidence of sustained load.
const levels=[
  {scale:.35,cloud:3.23,steps:29,shade:1024,light:.32,water:2,lod:4,aniso:2},
  {scale:.385,cloud:3.26,steps:31,shade:1152,light:.33,water:1,lod:4,aniso:2},
  {scale:.415,cloud:3.3,steps:34,shade:1280,light:.34,water:1,lod:3,aniso:3}
]
const profiles=levels.map(s=>[0,1].map(resolve=>({...s,aa:0,wave:true,detail:0,shadowRate:2,mirrorRate:2,samples:13,resolve})))
const warmProfiles=profiles[0].map(p=>({...p,shade:896,light:.3,steps:26,shadowRate:3,mirrorRate:3,aniso:2}))
export const endurance=levels[0].scale
export const displayModes=(ko,flow)=>{
  const names=ko?['끄기','화질','균형','성능']:['Off','Quality','Balanced','Performance']
  if(flow)names.push(ko?'장거리':'Endurance')
  return names
}
export const balanced={scale:.56,cloud:2.86,steps:39,shade:1536,light:.42,aa:0,resolve:1,water:1,aniso:5}
export const quality={scale:.7,aa:4}
export class Pacing{
  constructor(){this.thermal=0;this.tier=1;this.cooldown=0;this.delay=12;this.restart()}
  pressure(value){
    const was=this.profile(false)
    this.thermal=value
    const last=this.tier
    this.tier=Math.min(last,this.ceiling)
    this.cooldown=Math.max(this.cooldown,30)
    this.restart()
    return this.tier!==last||was!==this.profile(false)
  }
  get ceiling(){return this.thermal>=1?0:2}
  get scale(){return levels[this.tier].scale}
  profile(wet,steady=false){return (this.thermal?warmProfiles:profiles[steady?0:this.tier])[Number(!!wet)]}
  restart(){
    this.warm=.64;this.clean=0
    this.clear()
  }
  clear(){this.frames=0;this.late=0;this.time=0}
  sample(dt){
    if(!Number.isFinite(dt)||dt<=0)return false
    if(dt>.19){this.restart();return false}
    this.cooldown=Math.max(0,this.cooldown-dt)
    if(this.warm>0){this.warm-=dt;return false}
    this.time+=dt;this.frames++
    if(dt>.025)this.late++
    if(this.time<1.45)return false
    const fps=this.frames/this.time,late=this.late
    this.clear()
    if(fps<58.65||late>=2){
      this.clean=0
      if(this.tier===0)return false
      this.tier=Math.max(0,this.tier-(fps<51?2:1))
      if(this.trial)this.delay=Math.min(120,this.delay*2)
      this.cooldown=this.delay
      this.trial=false
      this.restart()
      return true
    }
    this.clean=fps>59.4&&!late?this.clean+1:0
    if(this.clean>=5)this.trial=false
    if(this.clean>=8&&this.tier<this.ceiling&&this.cooldown<=0){
      this.tier++
      this.restart()
      this.trial=true
      return true
    }
    return false
  }
}

export function displayLine(report,ko,summary=false){
  if(!report||!Number.isInteger(report.heat)||report.heat<0||report.heat>3)return ''
  const heat=(ko?['정상','주의','심각','위험']:['Nominal','Fair','Serious','Critical'])[report.heat]
  const fps=Number.isFinite(report.fps)&&report.fps>0&&report.fps<300?
    (ko?'평균 ':'Average ')+report.fps.toFixed(1)+' fps · ':''
  const distinct=fps&&Number.isFinite(report.rendered)&&report.rendered>0&&report.rendered<=report.fps
  const pace=distinct?(ko?'표시 ':'Display ')+report.fps.toFixed(1)+
    (ko?' · 렌더링 ':' · Rendered ')+report.rendered.toFixed(1)+' fps · ':fps
  const trend=fps&&[report.first,report.recent].every(n=>Number.isFinite(n)&&n>0&&n<300)?
    (ko?'\n첫 1분 ':'\nFirst minute ')+report.first.toFixed(1)+(ko?' → 최근 1분 ':' → Last minute ')+report.recent.toFixed(1)+' fps':''
  const {longestMS,over50}=report
  const gaps=summary&&fps&&Number.isSafeInteger(over50)&&over50>=0&&Number.isSafeInteger(longestMS)&&longestMS>0?
    (ko?'\n50ms 초과 '+over50+'회 · 최장 '+longestMS+'ms':'\nOver 50 ms × '+over50+' · Longest '+longestMS+' ms'):''
  return pace+(ko?'최고 발열 단계 ':'Peak thermal state ')+heat+trend+gaps
}
