#!/usr/bin/env node
// Local distribution audit. Does not visit game links, request Bluetooth,
// open other sites or change system volume. Uses an isolated Nabitab tab.
import {execFileSync} from 'node:child_process'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
import {parseArgs} from 'node:util'

const {values}=parseArgs({options:{port:{type:'string',default:'4941'}}})
const port=Number(values.port)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Use --port with a local field notes server')
const base='http://127.0.0.1:'+port
const response=await fetch(base+'/',{redirect:'error'})
if(!response.ok||!(await response.text()).includes('<title>Pelagic / Horizon · Field notes</title>'))
  throw Error('Start tools/notebook/serve-horizon.mjs first')
const cli=process.env.NABITAB_BIN||resolve(homedir(),'.nabitab','nabitab')
const run=(...args)=>execFileSync(cli,['--space','pelagic-notes-'+process.pid,...args],{
  encoding:'utf8',timeout:40000,maxBuffer:2<<20
}).trim()
const cdp=(key,value)=>run('cdp','Emulation.'+key,JSON.stringify(value))
const execute=fn=>JSON.parse(run('eval','('+fn.toString()+')()'))

async function audit(){
  const by=id=>document.getElementById(id),problems=[],dims=innerWidth,bitmaps=new Set(),urls=new Set(),firstLang=document.documentElement.lang
  const check=(ok,label)=>{if(!ok)problems.push(label)}
  await document.fonts.ready
  check(by('routes').children.length===5,'routes')
  check(by('eras').children.length===3,'comparisons')
  const comparisons=new Set(),counts=[],windows=new Set()
  check(by('results').children.length===3&&!/NaN/.test(by('results').innerText),'reports')
  const captions=by('captions'),movie=by('movie')
  captions.click()
  const track=[...movie.textTracks].find(t=>t.mode==='showing')
  check(track?.language===firstLang&&track?.cues?.length===25,'text tracks')
  check(track?.cues?.[0]?.startTime===0&&track?.cues?.[24]?.endTime===120,'timestamps')
  for(let l=0;l<2;l++){
    const lang=document.documentElement.lang
    check([...movie.textTracks].find(t=>t.mode==='showing')?.language===lang,'title language')
    for(let i=0;i<5;i++){
      by('routes').children[i].click()
      const id=['nyc','tokyo','zion','yosemite','seoul'][i]
      if(dims<=735){
        const cell=by('routes').children[i]
        check(cell.offsetHeight<60&&cell.scrollWidth<=cell.clientWidth+1,'mobile name '+id)
        check(by('start').getBoundingClientRect().top<by('map').getBoundingClientRect().top,'mobile launch position')
      }
      for(let j=0;j<5;j++){
        by('shots').children[j].click()
        const link=new URL(by('start').href)
        check(link.pathname==='/Pelagic.html'&&link.searchParams.get('lang')===lang&&link.searchParams.get('route')===id&&+link.searchParams.get('scene')===j+1, 'scene '+i+' '+j)
        urls.add(link.href)
        const t=[...movie.textTracks].find(t=>t.mode==='showing')
        const cue=t?.cues?.[5*i+j]
        check(cue?.text===by('city').innerText+' · '+by('caption').innerText,'title text '+lang+' '+i+' '+j)
        if(l===0&&dims>900)await by('still').decode()
        bitmaps.add(by('still').src)
        check(!by('poster').hidden&&by('movie').paused,'poster')
        check(document.documentElement.scrollWidth===dims,'width '+i)
        check(!by('caption').innerText.includes('undefined'),'name')
        const stat=by('station')
        for(const per of [0,.34,.7,1]){
          stat.value=per*Number(stat.max); stat.dispatchEvent(new Event('input'))
          check(!/undefined|NaN/.test(by('part').innerText+by('pin').getAttribute('transform')+by('elevation').textContent+by('incline').textContent),'numeric')
          check(by('start').href===link.href,'path changed')
        }
      }
    }
    for(const [index,count] of [5,6,4].entries()){
      by('eras').children[index].click()
      check(by('pairs').children.length===count,'comparison group '+index)
      for(const p of by('pairs').children){
        p.click()
        check(by('before').src!==by('after').src,'missing comparison')
        comparisons.add(by('before').src)
        check(document.documentElement.scrollWidth===dims,'comparison width')
        if(l===0&&dims>900)await Promise.all([by('before').decode(),by('after').decode()])
        for(const value of ['0','25','100','52']){
          const c=by('slider')
          c.value=value
          c.dispatchEvent(new Event('input'))
          check(by('split').style.getPropertyValue('--pos')===value+'%','divider')
        }
      }
    }
    check(comparisons.size===15,'comparisons')
    by('timing').open=true
    const rowsOfMotion=[...by('motionRows').querySelectorAll('tbody tr')]
    check(rowsOfMotion.length===5&&rowsOfMotion.every(tr=>tr.cells[3].textContent==='0'),'motion positions')
    check(document.documentElement.scrollWidth===dims,'motion width')
    by('timing').open=false
    const pick=by('sample'),angles=by('angles').children
    check(pick.options.length===18&&angles.length===2,'detail controls')
    for(let n=0;n<18;n++){
      pick.selectedIndex=n
      pick.dispatchEvent(new Event('change'))
      const views=[...by('windows').querySelectorAll('img')]
      check(views.length===4,'locator and details')
      for(const [i,img] of views.entries()){
        if(!l&&dims>900)await img.decode()
        if(!l&&dims>900)check(img.naturalWidth===(i?192:384)&&img.naturalHeight===(i?108:216),'sample size')
        if(i>0)windows.add(img.src)
      }
      check(document.documentElement.scrollWidth===dims,'detail width')
      for(const [k,p] of ['2.68%','2.71%'].entries()){
        angles[k].click()
        check(by('series').textContent.includes(p)&&by('delta').dataset.worse===String(n===16&&!k),'measured difference')
      }
    }
    check(windows.size===54,'lossless crops')
    by('nextOne').click()
    check(pick.selectedIndex===0,'first sample')
    by('backOne').click()
    check(pick.selectedIndex===17,'last sample')
    angles[0].click()
    const search=by('find'),filters=by('kinds').children,rows=by('references')
    const query=text=>{search.value=text;search.dispatchEvent(new Event('input'))}
    const total=()=>rows.querySelectorAll('article').length
    check(filters.length===5,'source filters')
    for(const [k,host] of ['','x.com','github.com','reddit.com','other'].entries()){
      filters[k].click()
      if(!by('expand').hidden)by('expand').click()
      check(total()>0&&document.documentElement.scrollWidth===dims,'list width '+host)
      if(!k)check(total()===51,'source count')
      if(l===0)counts.push(total())
      for(const card of rows.querySelectorAll('article')){
        const links=[...card.querySelectorAll('a')]
        check(links.every(a=>a.protocol==='https:'&&a.relList.contains('noopener')),'link protocol')
        if(k>0&&k<4)check(links.some(a=>a.hostname.endsWith(host)),'filter '+host)
      }
    }
    filters[0].click()
    query(lang==='en'?'Yosemite':'요세미티')
    check(total()>0,'find local results')
    query('unmatched-sample-2796')
    check(total()===0&&by('expand').hidden,'empty state')
    query('')
    check(total()===4,'restore list')
    by('lang').click()
  }
  captions.click()
  check([...movie.textTracks].every(t=>t.mode==='disabled'),'subtitle toggle')
  return JSON.stringify({dims,firstLang,lang:document.documentElement.lang,comparisons:comparisons.size,windows:windows.size,sourceCounts:counts,bitmaps:bitmaps.size,urls:urls.size,errors:problems.length,problems:problems.slice(0,3)})
}

async function seek(){
  const by=id=>document.getElementById(id)
  const movie=by('movie')
  movie.muted=true
  by('routes').children[4].click()
  by('shots').children[1].click()
  by('captions').click()
  by('poster').click()
  const playing=async measure=>{
    const until=performance.now()+9000
    while(movie.paused||movie.seeking||movie.readyState<2||!measure()){
      if(movie.error||performance.now()>until)throw Error('Film failed at '+movie.currentTime)
      await new Promise(r=>setTimeout(r,50))
    }
    const t=[...movie.textTracks].find(t=>t.mode==='showing')
    const link=new URL(by('start').href)
    return {route:link.searchParams.get('route'),scene:+link.searchParams.get('scene'),
      cues:t?.activeCues?.length,active:t?.activeCues?.[0]?.text,display:by('city').innerText+' · '+by('caption').innerText}
  }
  const first=await playing(()=>movie.currentTime>=101.1)
  movie.currentTime=71.55
  const next=await playing(()=>movie.currentTime>=72.1&&by('start').href.includes('route=yosemite'))
  movie.pause()
  return JSON.stringify({first,next,duration:movie.duration,resolution:[movie.videoWidth,movie.videoHeight]})
}

// Check the visible cues, not just the data used to create each track.
// A seek to a shared time can leave two adjacent cues visible in Chrome.
async function chapterEntries(){
  const by=id=>document.getElementById(id),movie=by('movie')
  const lang=document.documentElement.lang
  const track=[...movie.textTracks].find(t=>t.mode==='showing')
  const cues=[...(track?.cues||[])]
  if(track?.language!==lang||cues.length!==25)throw Error('Subtitle language '+lang)
  const problems=[]
  for(const [i,cue] of cues.entries()){
    by('routes').children[Math.floor(i/5)].click()
    by('shots').children[i%5].click()
    by('poster').click()
    const until=performance.now()+4000
    while(movie.paused||movie.seeking||movie.readyState<2||movie.currentTime<cue.startTime+.1){
      if(movie.error||performance.now()>until)throw Error('Playback failed at '+cue.startTime)
      await new Promise(r=>setTimeout(r,25))
    }
    const title=by('city').innerText+' · '+by('caption').innerText
    const active=[...track.activeCues].map(c=>c.text)
    if(movie.currentTime>=cue.endTime||title!==cue.text||active.length!==1||active[0]!==title)
      problems.push({chapter:i+1,title,active})
    movie.pause()
  }
  by('lang').click()
  return JSON.stringify({lang,entries:cues.length,problems})
}

const checks=[]
let passed=false
try{
  run('task','start','제작 노트의 두 언어, 코스 지도, 자막과 장면 이동 확인')
  run('go',base+'/')
  run('wait','js=document.querySelectorAll("#routes button").length===5','--timeout','15000')
  if(run('eval','location.origin')!==base)throw Error('Wrong page')
  cdp('setFocusEmulationEnabled',{enabled:true})
  try{
    for(const [width,height] of [[1536,912],[1024,720],[810,1080],[390,844],[320,700]]){
      cdp('setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
      run('wait','js=innerWidth==='+width,'--timeout','5000')
      const row=execute(audit)
      checks.push({width,height,...row})
      console.error(width,JSON.stringify(row))
    }
    const film=execute(seek)
    const {first,next}=film
    film.chapters=[execute(chapterEntries),execute(chapterEntries)]
    passed=checks.every(r=>r.firstLang==='en'&&r.lang==='en'&&r.width===r.dims&&r.urls===50&&r.bitmaps===25&&!r.errors)&&
      film.duration===120&&film.resolution.join(',')==='1920,1080'&&
      first.route==='seoul'&&first.scene===2&&next.route==='yosemite'&&next.scene===1&&
      [first,next].every(r=>r.cues===1&&r.active&&r.active===r.display)&&
      film.chapters.every((row,i)=>row.lang===(i?'ko':'en')&&row.entries===25&&!row.problems.length)
    console.log(JSON.stringify({passed,checks,film},null,2))
    if(!passed)process.exitCode=1
  }finally{
    cdp('clearDeviceMetricsOverride',{})
    cdp('setFocusEmulationEnabled',{enabled:false})
  }
}finally{
  try{run('task','done',passed?'장면 링크와 자막 전환을 확인했습니다.':'노트 점검을 마쳤습니다.')}finally{run('release')}
}
