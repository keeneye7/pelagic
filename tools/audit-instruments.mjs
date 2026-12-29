// Import inside the Vite player. The isolated frames borrow the real styles
// and controls but never initialize a renderer, ride, or Bluetooth connection.
import {en,ko,menuHTML,hudHTML,btn} from '../src/ui.js'
import {hudTeam,togetherButton} from '../src/groupMenu.js'

export const sizes=[[320,568],[360,740],[375,812],[390,844],[412,915],[430,932],
  [568,320],[640,360],[667,375],[740,375],[812,375],[844,390],[932,430],[1024,512],
  [744,1133],[768,1024],[820,1180],[1024,768],[1133,744],[1194,834],[1280,720],[1536,960],[1720,1117]]
const rect=x=>x.getBoundingClientRect()
const visible=el=>el&&rect(el).width>0&&rect(el).height>0
const overlaps=(a,b)=>{
  const w=Math.min(a.right,b.right)-Math.max(a.left,b.left)
  const h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
  return w>1&&h>1
}
function inspect(doc,width,height,selectors,fail){
  const boxes=selectors.map(x=>doc.querySelector(x))
  for(const [i,el] of boxes.entries()){
    if(!visible(el))continue
    const a=rect(el)
    if(a.x<-.5||a.y<-.5||a.right>width+.5||a.bottom>height+.5)fail(selectors[i]+' clipped')
    for(let j=i+1;j<boxes.length;j++){
      if(visible(boxes[j])&&overlaps(a,rect(boxes[j])))fail(selectors[i]+' × '+selectors[j])
    }
  }
  for(const element of doc.querySelectorAll('button,.course-label,.signal,.below,#ahead-place')){
    if(!visible(element))continue
    if(element.scrollWidth-element.clientWidth>2)
      fail((element.dataset.action||element.className)+' overflow')
  }
}
function home(t,mode,paired){
  const tools=btn('sound',t.soundOn,'sound')+btn('fullscreen',t.full,'full')+btn('options',t.settings,'tuning')
  return menuHTML(t,mode,paired,tools,'',togetherButton({kind:'pair'},t===ko)+
    (mode===13?btn('tokyo','ThreeRT','','renderer-tag','ThreeRT'):''))
}
function panel(doc,t){
  const controls=['view','sun','nextLeg','sound','pause'].map(i=>btn(i,i,i)).join('')
  doc.body.innerHTML=hudHTML(t,false,controls,true,'tokyo')
  const el=id=>doc.getElementById(id)
  el('hud').classList.add('minimal')
  el('hud').querySelector('.gauges').insertAdjacentHTML('beforeend',hudTeam({formation:{config:{kind:'pair'}}},t===ko))
  el('team-hud').classList.add('single-file')
  el('hud').querySelector('.stage').insertAdjacentHTML('beforeend','<div id="ahead-place">204 m → '+(t===ko?'시라히게교':'Shirahige Bridge')+'</div>')
  el('profile').innerHTML='<svg width="151" height="36"></svg>'
  const fields={watts:'1122',rpm:'145',speed:'102.4',km:'100.99',watch:'1:25:15',grade:'−12.5%',alt:'2,110',
    source:t===ko?'시뮬레이터 · 높음 · ThreeRT':'Demo · High · ThreeRT',leg:t===ko?'스미다강 테라스':'Sumida terrace',
    'team-title':t===ko?'김산':'San Kim','team-count':'02','team-message':t===ko?'드래프트 3.5 m':'Draft 3.5 m'}
  for(const key in fields)el(key).textContent=fields[key]
}

export async function audit(rows=sizes){
  const frame=document.createElement('iframe')
  frame.style.cssText='position:absolute;top:0;left:0;pointer-events:none;opacity:0;border:0'
  document.body.append(frame)
  const d=frame.contentDocument
  try{
    for(const css of document.querySelectorAll('style'))d.head.appendChild(css.cloneNode(true))
    const failures=[]
    let count=0
    for(const [w,h] of rows){
      frame.width=String(w);frame.height=String(h)
      for(const t of [ko,en]){
        const lang=d.documentElement.lang=t===ko?'ko':'en'
        const run=(key,selectors)=>{
          count++
          inspect(d,w,h,selectors,issue=>failures.push([w,h,lang,key,issue]))
        }
        for(let i=0;i<t.modes.length;i++){
          d.body.innerHTML=home(t,i,i%2===0)
          if(i===0){d.body.getBoundingClientRect();await d.fonts.ready}
          run(i,['.wordmark','.utilities','.edition','h1','.launch p','.depart-buttons','.lead-links','.route-switcher','.help-links'])
        }
        panel(d,t)
        const swap=rect(d.querySelector('.swap-lead'))
        if(swap.width<44||swap.height<44)failures.push([w,h,lang,'hud','swap area below 44px'])
        const title=d.getElementById('team-title')
        if(title.scrollWidth>title.clientWidth+1)failures.push([w,h,lang,'hud','partner name clipped'])
        if(overlaps(swap,rect(title)))
          failures.push([w,h,lang,'hud','swap overlaps partner'])
        run('hud',['.gauges','#team-hud','.stage','#hud nav','.gradient','.pad','.phone','.bottom-left','.in-ride-credit'])
      }
    }
    return {count,failures}
  }finally{frame.remove()}
}
