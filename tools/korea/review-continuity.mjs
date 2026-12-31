// SPDX-License-Identifier: MIT
// One uncut pass, fixed-step sampling. No timers, GPU timestamps or
// assumptions about the duration of actual frames on a display.
import {strict as a} from 'node:assert'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {gzipSync,gunzipSync} from 'node:zlib'

const [prior,now,target]=process.argv.slice(2)
a.ok(prior&&now&&target,'Use <earlier run> <current run> <output folder>')
const file=async path=>JSON.parse(await readFile(path,'utf8'))
const digest=data=>createHash('sha256').update(data).digest('hex')
const round=(x,n=6)=>Number(x.toFixed(n))
const phase=['approach','under','crossing','ramp','river']
const q=(v,p)=>v[Math.max(0,Math.ceil(v.length*p)-1)]
const describe=(rows,key)=>{
  const list=rows.map(o=>o[key])
  const v=[...list].sort((a,b)=>a-b)
  const mean=round(v.reduce((s,n)=>s+n,0)/v.length)
  return {mean,min:v[0],median:q(v,.5),p95:q(v,.95),max:v.at(-1),peakM:rows[list.indexOf(v.at(-1))].d}
}
async function load(folder){
  const run=await file(join(folder,'run.json'))
  const data=await readFile(join(folder,'stream.json'))
  const rows=JSON.parse(data)
  a.equal(run.browser.adapter,'swiftshader')
  a.equal(run.renderer,'webgpu')
  a.equal(run.interval[0],-111)
  a.equal(run.interval[1],122)
  a.equal(run.summary.drawn,rows.length)
  a.equal(run.summary.steps,2*rows.length)
  a.equal(run.compute.pose.fallbacks,0)
  a.equal(run.summary.unmeasured,0)
  const shifts=run.summary.transitions
  a.deepEqual(shifts.map(x=>x.blocked),[true,false,true,false])
  const bounds=[run.interval[0],...shifts.map(x=>x.d),run.interval[1]]
  let prev=run.interval[0]
  for(const [i,s] of rows.entries()){
    a.equal(s.n,i+1)
    a.ok(s.d>prev&&Math.abs(s.d-prev-s.step)<2.1e-7,'Non-uniform advance at sample '+s.n)
    a.ok(s.gap>=0&&s.gap<20&&s.calls>0&&s.triangles>0)
    for(const k of ['ambient','direct','road'])a.ok(s[k]>=0&&s[k]<=1)
    prev=s.d
  }
  a.ok(prev>=122&&rows.at(-2).d<122)
  for(const row of run.checkpoints){
    for(const [key,value] of Object.entries(rows[row.n-1]))a.equal(row[key],value,'Incorrect stop '+row.at)
  }
  const cost=list=>({samples:list.length,calls:describe(list,'calls'),triangles:describe(list,'triangles'),
    visible:describe(list,'actors')})
  const phases=phase.map((name,i)=>{
    const part=rows.filter(o=>o.d>=bounds[i]&&(i===4||o.d<bounds[i+1]))
    return {name,start:bounds[i],end:bounds[i+1],...cost(part)}
  })
  a.equal(phases.reduce((s,p)=>s+p.samples,0),rows.length)
  // Keep full, unrounded pressure and lighting samples for independent
  // analysis. Round only the summary and the display coordinates.
  const archive=gzipSync(data,{level:9})
  a.ok(gunzipSync(archive).equals(data))
  return {run,rows,archive,summary:{sha256:digest(data),all:cost(rows),phases,
    analyticMM:describe(rows,'gap'),fov:describe(rows,'fov'),distanceStep:describe(rows,'step')}}
}
const before=await load(prior),after=await load(now)
for(const key of ['settings','spec','interval','renderer','station','browser'])
  a.deepEqual(before.run[key],after.run[key],'Not an aligned run. Check '+key)
const same=['n','d','step','crank','speed','fov','gap']
a.equal(before.rows.length,after.rows.length)
for(const [i,b] of after.rows.entries()){
  const a0=before.rows[i]
  for(const k of same)a.equal(a0[k],b[k],'Timeline divergence at '+i+' '+k)
}
const difference=(rows,key)=>Math.max(...rows.slice(1).map((r,i)=>Math.abs(r[key]-rows[i][key])))
const maxDelta=rows=>Object.fromEntries(['direct','ambient','fov'].map(k=>[k,round(difference(rows,k),7)]))
const ratio=key=>round(100*(after.summary.all[key].mean/before.summary.all[key].mean-1),4)
const summary={
  method:'Fixed sample density of two 120 Hz ticks. Render counters sum the Three.js scene and post passes. No GPU timing.',
  matched:same,interval:after.run.interval,frames:after.rows.length,
  meanDeltaPct:{calls:ratio('calls'),triangles:ratio('triangles')},
  prior:{...before.summary,maxDelta:maxDelta(before.rows)},now:{...after.summary,maxDelta:maxDelta(after.rows)}
}
await mkdir(target,{recursive:true})
for(const [name,source] of [['prior',before],['now',after]])
  await writeFile(join(target,name+'-samples.json.gz'),source.archive)
await writeFile(join(target,'continuity.json'),JSON.stringify(summary,null,2)+'\n')
console.log(JSON.stringify({frames:summary.frames,change:summary.meanDeltaPct,now:summary.now.all}))

// A single distance axis for all plots. Colour describes the canopy over
// the rider, not the brightness of the whole camera image.
const [start,end]=summary.interval
const X=98,R=986
const x=d=>round(X+(R-X)*(Math.min(end,d)-start)/(end-start),2)
const green='#006b5d',dark='#132e39',muted='#546877',orange='#b34a28',rule='#d3dedb'
const out=[`<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="598" viewBox="0 0 1040 598" role="img" aria-labelledby="title desc">
<title id="title">성수대교 남단 233m 연속 통과</title>
<desc id="desc">유나의 위치에 따른 햇빛 차폐율과 주위 밝기 반응, 두 버전의 그리기 명령과 삼각형 수를 비교한다. 본교와 램프가 가린 구간은 푸른 배경이다.</desc>
<rect width="1040" height="598" fill="#fbfcf9"/>
<g font-family="Apple SD Gothic Neo, Noto Sans KR, Malgun Gothic, sans-serif" fill="${dark}" style="font-variant-numeric:tabular-nums">`]
function text(x,y,label,{size=15,anchor='start',ink=dark,bold=0}={}){
  out.push(`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${ink}" font-weight="${bold?700:500}">${label}</text>`)
}
function line(x,y,w,h,stroke=rule,width=1){
  out.push(`<path d="M${x} ${y}l${w} ${h}" stroke="${stroke}" stroke-width="${width}"/>`)
}
text(34,41,'성수대교 남단 · 233m 연속 주행',{size:23,bold:1})
text(R,40,summary.frames.toLocaleString('en-US')+'개 화면   /   180 W   /   84 rpm',{anchor:'end',ink:muted})
for(const [i,t] of after.summary.phases.entries()){
  if(i!==1&&i!==3)continue
  const a=x(t.start),b=x(t.end)
  out.push(`<rect x="${a}" y="72" width="${round(b-a,2)}" height="449" fill="#e0edef"/>`)
  text((a+b)/2,91,i===1?'본교':'램프',{anchor:'middle',size:14,ink:muted})
}
for(const d of [-100,-75,-50,-25,0,25,50,75,100,120]){
  for(const y of [119,270,421])line(x(d),y,0,99,d===0?'#789599':rule)
  text(x(d),548,d===0?'0':d>0?'+'+d:String(d),{anchor:'middle',ink:muted})
}
function plot(y,label,a,b,lo,hi,step,display){
  text(X,y,label,{bold:1,size:17})
  const height=v=>round(y+119-(v-lo)*99/(hi-lo),2)
  for(let n=lo;n<=hi;n+=step){
    line(X,height(n),R-X,0)
    text(X-13,height(n)+5,display(n),{anchor:'end',ink:muted,size:14})
  }
  for(const [i,{data,key,legend}] of [a,b].entries()){
    const color=i===0?orange:green
    const left=R-87-111*i
    line(left,y-6,20,0,color,3)
    text(left+27,y,legend,{ink:color,bold:1,size:14})
    const points=data.map(row=>x(row.d)+','+height(row[key])).join(' ')
    out.push(`<polyline points="${points}" stroke="${color}" fill="none" stroke-width="${i?1.75:2.55}" stroke-linejoin="round"/>`)
  }
}
plot(99,'빛의 변화',{data:after.rows,key:'direct',legend:'주광 차폐'},
  {data:after.rows,key:'ambient',legend:'적응 계수'},0,1,.5,t=>100*t+'%')
for(const [y,key,label,min,unit,scale] of [[250,'calls','그리기 명령',120,25,1],
    [401,'triangles','삼각형 수',100,25,10000]]){
  const merged=[...before.rows,...after.rows]
  const first=Math.min(Math.floor(min/unit)*unit,unit*Math.floor(Math.min(...merged.map(o=>o[key]))/scale/unit))
  const high=unit*Math.ceil(Math.max(...merged.map(o=>o[key]))/scale/unit)
  plot(y,label,{data:before.rows,key,legend:'직전 판'},{data:after.rows,key,legend:'현재 판'},
    first*scale,high*scale,unit*scale,t=>scale===1?t:t/scale+'만')
}
text(X,579,'본교 중심에서 잰 거리 (m)',{ink:muted})
text(R,579,'소프트웨어 렌더링 · 화면당 명령 수는 실제 처리 시간과 다릅니다.',{anchor:'end',size:14,ink:muted})
out.push('</g></svg>')
await writeFile(join(target,'continuity.svg'),out.join('\n')+'\n')
