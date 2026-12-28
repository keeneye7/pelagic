// Only trusted project data is interpolated in this page. Query parameters
// are compared with the allowlist of published route and chapter IDs.
const $=id=>document.getElementById(id)
const data=JSON.parse($('archive').textContent)
$('archive').remove()
const {courses,plates}=data,query=new URLSearchParams(location.search)
const names={
  nyc:['New York','뉴욕'],tokyo:['Tokyo','도쿄'],zion:['Zion','자이언'],
  yosemite:['Yosemite','요세미티'],seoul:['Seoul','서울']
}
const copy={
  nyc:['Ride past the Brooklyn piers, around the red-brick bends of DUMBO and up beside the subway on Manhattan Bridge.','브루클린 부두를 지나 덤보의 붉은 벽돌길을 돕니다. 맨해튼교에서는 지하철이 바로 옆을 달립니다.'],
  tokyo:['Look across the Sumida as the train comes through Asakusa. A canopy of cherry trees follows the tracks.','아사쿠사를 지나는 전철 너머로 스미다강이 보입니다. 철교를 지나면 벚나무가 길 위로 드리웁니다.'],
  zion:['Follow the Virgin River past rust-coloured cliffs. The canyon narrows until just a strip of sky remains.','버진강을 따라 붉은 절벽 사이로 들어갑니다. 협곡이 좁아지면서 하늘도 가느다란 띠가 됩니다.'],
  yosemite:['Climb through pine shade, then cross the Merced to look back at the granite walls. This route loops without a fade.','소나무 그늘을 오르고 머세드강을 건너 화강암 벽을 돌아봅니다. 끝에서 화면 전환 없이 다음 바퀴로 이어집니다.'],
  seoul:['Slip below Banpo Bridge, follow the arc of the fountain and turn west into the last light on the Hangang.','반포대교 아래로 들어가 분수의 곡선을 따라갑니다. 북단에서 서쪽으로 꺾으면 노을이 깔린 한강이 펼쳐집니다.']
}
let lang=Number(query.get('lang')==='ko')
let idx=courses.findIndex(r=>r.id===query.get('route'))
if(idx<0)idx=4
let cut=/^[1-5]$/.test(query.get('scene'))?Number(query.get('scene'))-1:idx===4?1:0
const groups=['preview','study','1.0'].map(ref=>plates.filter(p=>p.reference===ref))
let era=Math.max(0,groups.findIndex(rows=>rows.some(p=>p.id===query.get('plate'))))
let pair=Math.max(0,groups[era].findIndex(p=>p.id===query.get('plate')))
let place,routeImage,profile
const T=(en,ko)=>lang?ko:en
const pad=n=>('0'+n).slice(-2)
const time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))+(t%1?'.5':'')
const km=s=>(s/1000).toFixed(2)+' km'
const percent=(a,b)=>(100-100*b/a).toFixed(1)+'%'
const movie=$('movie')
// Generate optional, selectable titles from the exact cut list. Text tracks
// also work on file URLs without fetching a sidecar from another origin.
const cc=$('captions')
const tracks=[]
function setTitles(i){
  for(const [k,t] of tracks.entries())t.mode=k===i?'showing':'disabled'
  cc.setAttribute('aria-pressed',i>=0)
}
if(movie.addTextTrack&&window.VTTCue){
  for(const [i,label] of ['English','한국어'].entries()){
    const track=movie.addTextTrack('subtitles',label,i?'ko':'en')
    for(const r of courses)for(const c of r.chapters){
      track.addCue(new VTTCue(c.start,c.end,names[r.id][i]+' · '+c.title[i]))
    }
    track.mode='disabled'
    tracks.push(track)
  }
  cc.hidden=false
  const active=()=>tracks.some(t=>t.mode==='showing')
  movie.textTracks.addEventListener('change',()=>cc.setAttribute('aria-pressed',active()))
  cc.onclick=()=>setTitles(active()?-1:lang)
}
const list=(box,items,action)=>{
  const root=$(box)
  root.replaceChildren(...items.map(([name,html],i)=>{
    const b=document.createElement('button')
    b.type='button'
    b.setAttribute('aria-label',name)
    b.title=name
    b.innerHTML=html
    b.addEventListener('click',()=>action(i))
    return b
  }))
}
const pressed=(id,n)=>[...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n?'true':'false'))
const poly=(points,project)=>'M'+points.map(p=>project(p).map(n=>n.toFixed(2)).join(',')).join('L')
const span=(path,k)=>[Math.min(...path.map(p=>p[k])),Math.max(...path.map(p=>p[k]))]
function geography(route){
  const {path,length}=route
  const [west,east]=span(path,1),[south,north]=span(path,2),[valley,peak]=span(path,3)
  const scale=Math.min(308/(east-west),123/(north-south))
  routeImage=p=>[173+(p[1]-(east+west)/2)*scale,75-(p[2]-(north+south)/2)*scale]
  profile=p=>[360*p[0]/length,49-43*(p[3]-valley)/Math.max(1,peak-valley)]
  const line=poly(path,routeImage)
  const stations=route.chapters.map((c,i)=>{
    const [x,y]=routeImage(c.point)
    return '<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="#0b2028" stroke="#faf9f3" stroke-width="1.4"/>'
  })
  $('map').innerHTML=`<path d="M0 37H360M0 75H360M0 113H360M90 0V151M180 0V151M270 0V151" stroke="#dee4df" stroke-dasharray="3 5"/>
    <path d="${line}" fill="none" stroke="#699790" stroke-width="3"/>
    ${stations.join('')}<g fill="#3c5657"><path d="M343 14L348 29L343 26L338 29Z"/><text x="343" y="43" text-anchor="middle">N</text></g>
    <g id="pin"><circle r="12" fill="#ff794c55"/><circle r="6" fill="#e95527" stroke="#fcfbf3" stroke-width="2"/></g>`
  const hills=poly(path,profile)
  $('hills').innerHTML=`<path d="${hills}L360 58H0Z" fill="#d4e9df"/><path d="${hills}" stroke="#40776f" fill="none" stroke-width="1.8"/>
    <g id="cursor"><path stroke="#14383c" d="M0 0V58" stroke-dasharray="2 2"/><circle r="5" fill="#e95527" cy="0" stroke="#fff" stroke-width="1.6"/></g>`
  $('station').max=length
  $('map').setAttribute('aria-label',names[route.id][lang]+T(' course, north up',' 경로, 위쪽이 북쪽'))
}
function position(p){
  place=p
  const r=courses[idx],s=p[0]
  const [x,y]=routeImage(p),[u,v]=profile(p)
  $('pin').setAttribute('transform','translate('+x+' '+y+')')
  $('cursor').setAttribute('transform','translate('+u+' 0)')
  $('cursor').querySelector('circle').setAttribute('cy',v)
  const urban=['seoul','nyc','tokyo'].includes(r.id)
  $('station').value=Math.round(s)
  $('progress').textContent=km(s)
  $('incline').textContent=T('Grade ','경사 ')+(p[4]>0?'+':'')+p[4].toFixed(1)+'%'
  $('elevation').textContent=(urban?T('Above river ','강 수면 기준 '):T('Elevation ','지형 고도 '))+p[3].toFixed(1)+' m'
  const stop=r.stops.findLast(q=>q[0]<=s)||r.stops[0]
  $('part').textContent=stop[1+lang]
  $('station').setAttribute('aria-valuetext',['part','progress','elevation','incline'].map(k=>$(k).textContent).join(', '))
}
$('station').oninput=e=>{
  const r=courses[idx],v=+e.target.value,f=(r.path.length-1)*v/r.length
  const n=Math.min(Math.floor(f),r.path.length-2)
  position(r.path[n].map((x,i)=>x+(r.path[n+1][i]-x)*(f-n)))
}
function course(){
  const r=courses[idx]
  pressed('routes',idx)
  $('city').textContent=names[r.id][lang]
  $('km').textContent=km(r.length)
  $('courseCopy').textContent=copy[r.id][lang]
  geography(r)
  list('shots',r.chapters.map(c=>[time(c.start)+' '+c.title[lang],
    '<img src="'+c.image+'" alt=""><span>'+c.title[lang]+'</span>']),j=>choose(idx,j))
}
function highlight(){
  const r=courses[idx],c=r.chapters[cut]
  pressed('shots',cut)
  $('caption').textContent=c.title[lang]
  $('still').src=c.image
  $('stamp').textContent=time(c.start)+' / 02:00'
  $('poster').setAttribute('aria-label',T('Play from ','여기서 재생 · ')+c.title[lang])
  $('movie').setAttribute('aria-label',T('Pelagic game film','펠라직 주행 영상'))
  $('start').href='./Pelagic.html?route='+r.id+'&scene='+(cut+1)+'&lang='+(lang?'ko':'en')
  $('start').setAttribute('aria-label',T('Ride from ','여기서 출발 · ')+c.title[lang])
  position(c.point)
}
function choose(n,j,playing=false){
  if(!playing){movie.pause();movie.inert=true;$('poster').hidden=false}
  if(idx!==n){idx=n;course()}
  cut=j
  highlight()
}
function missing(){
  movie.inert=true
  $('poster').hidden=false
  $('missing').hidden=false
}
function play(){
  movie.inert=false
  $('poster').hidden=true
  if(movie.error){missing();return}
  const c=courses[idx].chapters[cut]
  try{
    // On an exact shared boundary Chrome can keep the previous cue active
    // after seeking. Land 5 ms inside the same first frame at 60 fps.
    movie.currentTime=c.start + (c.start ? 0.005 : 0)
    movie.play().catch(e=>{if(e.name!=='AbortError')missing()})
  }catch{missing()}
}
$('play').onclick=()=>{
  choose(0,0)
  $('movie').scrollIntoView({block:'center'})
  play()
}
$('poster').onclick=play
movie.addEventListener('timeupdate',()=>{
  if(!$('poster').hidden)return
  const t=movie.currentTime
  const n=courses.findIndex(r=>r.chapters.at(-1).end>t)
  if(n<0)return
  const j=courses[n].chapters.findIndex(c=>c.end>t)
  if(j!==cut||n!==idx)choose(n,j,true)
})
movie.addEventListener('ended',()=>choose(idx,cut))
function selectGroup(n,selection=0){
  era=n
  pressed('eras',n)
  list('pairs',groups[n].map(p=>[p.label[lang],p.label[lang]]),compare)
  compare(selection)
}
function compare(i){
  pair=i
  const p=groups[era][i]
  pressed('pairs',i)
  $('plateName').textContent=p.label[lang]
  $('plateText').textContent=p.text[lang]
  $('old').textContent=$('eras').children[era].textContent
  for(const k of ['before','after']){
    $(k).src=p[k]
    $(k).alt=p.label[lang]+' · '+$(k==='before'?'old':'next').textContent
  }
  split()
}
function split(){
  const n=+$('slider').value
  $('split').style.setProperty('--pos',n+'%')
  $('slider').setAttribute('aria-valuetext',$('old').textContent+' '+n+'%, '+$('next').textContent+' '+(100-n)+'%')
  $('old').style.opacity=n<14?'0':'1'
  $('next').style.opacity=n>86?'0':'1'
}
$('slider').oninput=split
// Browse the local notes without fetching any external scripts or images.
const sourceType=href=>{
  const host=new URL(href).hostname
  return host==='x.com'?1:host==='github.com'?2:host.endsWith('reddit.com')?3:4
}
let sourceKind=0,expanded=false
const titles=[['All','전체'],['X','X'],['GitHub','GitHub'],['Reddit','Reddit'],['Other sources','기타 자료']]
function reading(){
  const term=$('find').value.toLowerCase().trim()
  const filtered=data.references.filter(r=>{
    if(sourceKind&&!r.links.some(href=>sourceType(href)===sourceKind))return false
    const haystack=[...r.title,...r.note,...r.links].join(' ').toLowerCase()
    return term.split(/\s+/).every(w=>haystack.includes(w))
  })
  pressed('kinds',sourceKind)
  const rows=expanded?filtered:filtered.slice(0,4)
  $('found').textContent=T(rows.length+' of '+filtered.length,filtered.length+'건 중 '+rows.length+'건')
  const entry=r=>{
    const add=(parent,type,text='')=>{
      const el=document.createElement(type)
      el.textContent=text
      parent.append(el)
      return el
    }
    const box=document.createElement('article')
    const top=add(box,'div')
    add(top,'h4',r.title[lang])
    add(top,'small',r.kind==='seen'?T('Direct observation','직접 관찰'):
      r.kind==='author'?T('Creator or community','제작자·이용자 설명'):T('Documentation','원문 자료'))
    add(box,'p',r.note[lang])
    const links=add(box,'div')
    for(const [i,href] of r.links.entries()){
      const label=new URL(href).hostname.replace(/^www\./,'')
      const name=i&&label===new URL(r.links[0]).hostname?T('Related link','관련 자료'):label
      const a=add(links,'a',name+' ↗')
      a.href=href;a.target='_blank';a.rel='noopener noreferrer'
      a.setAttribute('aria-label',r.title[lang]+' · '+name)
    }
    return box
  }
  const all=$('references')
  all.replaceChildren(...rows.map(entry))
  if(!rows.length){
    const p=document.createElement('p')
    p.textContent=T('No matching entries. Try another word or select All.','검색 결과가 없습니다. 다른 단어를 입력하거나 전체를 선택해 보세요.')
    all.append(p)
  }
  const more=$('expand')
  more.hidden=filtered.length<=4
  more.setAttribute('aria-expanded',expanded)
  more.textContent=expanded?T('Show fewer','접기'):T('Show all '+filtered.length,filtered.length+'건 모두 보기')
}
$('expand').onclick=()=>{
  expanded=!expanded
  reading()
  if(!expanded)$('reading').scrollIntoView({block:'start'})
}
$('find').oninput=()=>{expanded=false;reading()}
function readingLanguage(){
  $('find').placeholder=T('Search sources or places','장면·출처 검색')
  $('find').setAttribute('aria-label',$('find').placeholder)
  $('kinds').setAttribute('aria-label',T('Filter by source','출처별로 찾기'))
  list('kinds',titles.map(t=>[t[lang],t[lang]]),i=>{sourceKind=i;expanded=false;reading()})
  reading()
}

const sample=$('sample')
const studyNames={...names,bernard:['Grand St Bernard','그랑 생베르나르'],winter:['Alpine winter','한겨울의 알프스'],
    powder:['Verbier powder','베르비에 파우더'],surf:['Glass breaker','청록빛 파도'],voyage:['Endless voyage','끝없는 여정']}
let take=Math.max(0,data.detail.findIndex(p=>p.id===query.get('sample')))
let angle=query.get('ppd')==='38'?1:0
function label(p,i){
  return pad(i+1)+' · '+studyNames[p.route][lang]+' / '+p.s.toLocaleString(lang?'ko-KR':'en-US')+' m'
}
function showSample(){
  const frame=data.detail[take]
  sample.selectedIndex=take
  const [a,b]=frame.errors[angle]
  const change=(x,y)=>(y>x?'+':'−')+Math.abs(100*y/x-100).toFixed(2)+'%'
  $('delta').textContent=a.toFixed(5)+' → '+b.toFixed(5)+' ('+change(a,b)+')'
  $('delta').dataset.worse=String(b>a)
  const scores=data.detail.map(f=>f.errors[angle])
  const improved=scores.filter(([x,y])=>x>y).length
  const mean=i=>scores.reduce((n,r)=>n+r[i],0)/scores.length
  const delta=change(mean(0),mean(1))
  $('series').textContent=T('Of 18 views reserved for testing, '+improved+' had lower error. Mean error changed by '+delta+'.',
    '모델 선택에서 제외한 18곳 중 '+improved+'곳에서 오차가 줄었습니다. 전체 평균 오차 변화는 '+delta+'입니다.')
  for(const [i,img] of [...$('windows').querySelectorAll('img')].entries()){
    img.src=frame.images[i]
    img.alt=label(frame,take)+' · '+img.closest('figure').querySelector('figcaption').textContent
  }
  $('finder').style.left=frame.x/19.2+'%'
  $('finder').style.top=frame.y/10.8+'%'
  pressed('angles',angle)
}
$('backOne').onclick=()=>{take=(take+data.detail.length-1)%data.detail.length;showSample()}
$('nextOne').onclick=()=>{take=(take+1)%data.detail.length;showSample()}
sample.onchange=()=>{take=sample.selectedIndex;showSample()}
function detailLanguage(){
  $('backOne').setAttribute('aria-label',T('Previous sample','이전 표본'))
  $('nextOne').setAttribute('aria-label',T('Next sample','다음 표본'))
  sample.setAttribute('aria-label',T('Test view and starting station','검사 화면과 시작 위치'))
  sample.replaceChildren(...data.detail.map((v,i)=>new Option(label(v,i),v.id)))
  $('angles').setAttribute('aria-label',T('Pixels per degree','시야 1도당 픽셀 수'))
  list('angles',['67 PPD','38 PPD'].map(t=>[t,t]),i=>{angle=i;showSample()})
  showSample()
}

function liveReport(){
  const columns=[T('Course','코스'),T('Samples','측정 횟수'),T('Same physics step','같은 물리 단계'),T('Repeated position','표시 위치 반복')]
  const table=document.createElement('table')
  table.createCaption().textContent=T('Live demo with the dashboard on · 24 s per ride','계기판을 켠 체험 주행 · 코스당 24초')
  const head=table.createTHead().insertRow()
  for(const label of columns){
    const th=document.createElement('th')
    th.scope='col';th.textContent=label;head.append(th)
  }
  const body=table.createTBody()
  const integer=v=>v.toLocaleString(lang?'ko-KR':'en-US')
  for(const r of data.live){
    const tr=body.insertRow()
    const title=document.createElement('th')
    title.scope='row'
    title.textContent=names[r.route][lang]
    tr.append(title)
    for(const k of ['eligible','unchangedTick','duplicateS'])tr.insertCell().textContent=integer(r.motion[k])
  }
  $('motionRows').replaceChildren(table)
  const slow=data.live.reduce((n,v)=>n+v.above25ms,0)
  $('motionCopy').textContent=T('We checked the position sent to the renderer on an M5 Max in Chrome with simulated 156 W and Auto quality at 1080p. We excluded startup and disabled audio. Browser callbacks still exceeded 25 ms on '+slow+' occasions. This test cannot see what the monitor displayed.',
    'M5 Max의 Chrome에서 1080p 자동 화질과 가상 출력 156W로 렌더러에 전달되는 위치를 비교했습니다. 소리와 시작 직후를 제외했습니다. 브라우저가 다음 화면을 요청하기까지 25ms 넘게 걸린 경우도 '+slow+'번 있었습니다. 모니터에 실제 표시된 화면은 측정하지 않았습니다.')
}

function language(){
  const prev=place
  document.documentElement.lang=lang?'ko':'en'
  document.title=T('Pelagic / Horizon · Field notes','펠라직 / Horizon · 제작 노트')
  document.querySelectorAll('[data-ko]').forEach(el=>{
    el.dataset.en??=el.textContent
    el.textContent=el.dataset[lang?'ko':'en']
  })
  $('lang').textContent=T('한국어','English')
  $('lang').lang=lang?'en':'ko'
  cc.title=T('Scene titles','장면 자막')
  cc.setAttribute('aria-label',cc.title)
  if(tracks.some(t=>t.mode==='showing'))setTitles(lang)
  $('backdrop').alt=T('A cyclist on the Hangang at sunset','해 질 녘 한강을 달리는 라이더')
  for(const [key,en,ko] of [
    ['routes','Courses','코스'],['shots','Scene starts','장면별 출발점'],['station','Inspect profile','높이 그래프 살펴보기'],
    ['eras','Compare from','비교할 버전'],['pairs','Comparison views','비교할 장면'],['slider','Earlier render on the left, current on the right','왼쪽은 이전 버전, 오른쪽은 현재 버전']
  ])$(key).setAttribute('aria-label',T(en,ko))
  list('routes',courses.map((r,i)=>[names[r.id][lang]+' '+km(r.length),'<small>'+pad(i+1)+'</small>'+names[r.id][lang]]),n=>choose(n,0))
  list('eras',[T('First preview','첫 프리뷰'),T('Early studies','개발 초기'),T('Release 1.0','공개판 1.0')].map(t=>[t,t]),n=>selectGroup(n))
  course();highlight();selectGroup(era,pair);readingLanguage();detailLanguage();liveReport()
  if(prev)position(prev)
  const {light,full,motion}=data
  $('results').innerHTML=[
    [T('Occlusion','가림 오차'),percent(light.sparse.ao_rmse,light.network.ao_rmse),
      T('30 views across the five routes. We compared a 16-probe estimate with a 224-probe reference.','다섯 코스의 30개 장면에서 광선 표본 16개로 추정한 값과 224개로 계산한 기준값을 대조했습니다.')],
    [T('Image detail','화면 복원 오차'),percent(full.msaa,full.resolved),
      T('64 frames at 1080p against a 4K reference at the same time and camera position.','1080p로 그린 64프레임을 같은 시각과 같은 카메라에서 그린 4K 화면과 비교했습니다.')],
    [T('Change in motion','연속 프레임 오차'),percent(motion.msaaChange,motion.resolvedChange),
      T('480 frames at 704 × 396. We measured how differences from the reference changed between frames.','704 × 396의 480프레임에서 연속된 두 화면 사이의 명암 변화가 기준과 얼마나 달랐는지 측정했습니다.')]
  ].map(([k,v,text])=>'<div class="score"><strong>−'+v+'</strong><span>'+k+'</span><p>'+text+'</p></div>').join('')
}
$('version').textContent='v'+data.version
$('backdrop').src=data.cover
$('license').textContent=data.credits
$('lang').onclick=()=>{
  lang=1-lang
  language()
  const url=new URL(location.href)
  url.searchParams.set('lang',lang?'ko':'en')
  try{history.replaceState(null,'',url)}catch{}
}
language()
