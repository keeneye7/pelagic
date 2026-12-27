import {Ride} from './ride.js'
import {Route} from './route.js'
import {marker} from './places.js'
import {tour,position,duration,setupTake,titles} from './takes.js'
import {btn,ko} from './ui.js'

const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')

// This view is intentionally separate from play and its device controller.
// Only the selected route, location, sky and camera may cross into a new ride.
export class Preview{
  constructor({g,aud,t,ui,course,done,budget,auto}){
    Object.assign(this,{g,aud,t,ui,course,done,budget,auto})
    this.paused=false
    this.hidden=false
    this.select(0)
  }
  select(i){
    this.index=(i+tour.length)%tour.length
    const {g,course,index}=this
    const clip=this.clip=tour[index]
    this.elapsed=position(index,0)
    this.ride=new Ride({mode:clip.route,route:course(clip.route),start:clip.s})
    setupTake(this.ride,g,clip)
    g.render(this.ride,0)
    const next=tour[index+1]
    // Only procedural worlds need streaming. Do not change the season of
    // the currently visible shared Swiss route while preparing a cut.
    if(!next||['bernard','winter','powder'].includes(next.route))g.preload?.(null)
    else g.preload?.(course(next.route)??new Route(next.route),next.s)
    this.drawControls()
    this.budget.restart()
  }
  drawControls(){
    const {ui,t,aud,index,paused}=this
    const names=titles.map(v=>v[Number(t!==ko)])
    const skip=btn('cutPrev',t.prevCut,'prev')
      +btn('cutPause',paused?t.previewResume:t.pause,paused?'play':'pause')
      +btn('cutNext',t.next,'next')
    const cuts=tour.map((c,i)=>`<button type="button" data-action="cut-${i}" title="${names[i]}" aria-label="${i+1}. ${names[i]}" class="${i===index?'active':i<index?'past':''}" aria-current="${i===index?'step':'false'}" style="--portion:${c.seconds}"><i></i></button>`)
    ui.innerHTML=`<section id="preview" class="${this.hidden?'invisible':''}">
      <nav>${btn('cutSound',aud.active?t.soundOff:t.soundOn,aud.active?'sound':'mute')+btn('fullscreen',t.full,'full')+btn('cutClose',t.close,'close')}</nav>
      <footer>
        <div class="cut-info"><small>${t.preview} · ${String(index+1).padStart(2,0)} / ${tour.length}</small><b>${names[index]}</b></div>
        <div class="cut-controls">${skip}</div>
        <div class="cut-pick"><time></time>${btn('cutPick',t.fromHere,'right','primary',t.fromHere)}</div>
        <div class="cuts">${cuts.join('')}</div>
      </footer>
      <span class="cut-credit">Derived from © swisstopo</span>
    </section>`
    this.bar=ui.querySelector('.cuts .active i')
    this.display=ui.querySelector('time')
    this.lastSecond=-1
    this.progress()
  }
  progress(){
    const {ride,clip}=this
    this.bar.style.transform='scaleX('+Math.min(1,ride.time/clip.seconds)+')'
    const s=Math.floor(this.elapsed+ride.time)
    if(s!==this.lastSecond){
      this.lastSecond=s
      this.display.textContent=stamp(s)+' / '+stamp(duration)
    }
  }
  hide(){
    this.hidden=!this.hidden
    this.ui.firstElementChild.classList.toggle('invisible',this.hidden)
  }
  pause(value){
    this.paused=value
    this.hidden=false
    if(value)this.aud.stop()
    else this.aud.unlock()
    this.drawControls()
  }
  action(id){
    if(id==='cutClose')return this.done(null)
    if(id==='cutPick'){
      const point=marker(this.ride,this.g.pov,this.g.clock)
      point.index=this.index
      return this.done(point)
    }
    this.hidden=false
    if(id==='cutPrev')this.select(this.index-1)
    if(id==='cutNext')this.select(this.index+1)
    if(id==='cutPause')this.pause(!this.paused)
    if(id==='cutSound'){
      this.aud.active=!this.aud.active
      if(this.aud.active&&!this.paused)this.aud.unlock()
      this.drawControls()
    }
    if(id==='cutCamera'){
      this.g.pov=(this.g.pov+1)%3
      this.g.render(this.ride,0)
      this.drawControls()
    }
    if(/^cut-\d+$/.test(id))this.select(Number(id.slice(4)))
  }
  key(e){
    if(e.repeat||((e.code==='Space'||e.code==='Enter')&&e.target.tagName==='BUTTON'))return
    if(e.code==='KeyH'){this.hide();return}
    const id=({Escape:'cutClose',ArrowLeft:'cutPrev',ArrowRight:'cutNext',KeyN:'cutNext',
      Space:'cutPause',KeyP:'cutPause',Enter:'cutPick',KeyM:'cutSound',KeyC:'cutCamera'})[e.code]
    if(id){e.preventDefault();this.action(id)}
  }
  tick(dt){
    if(this.paused)return
    const {ride,clip,g,aud}=this
    if(ride.time>=clip.seconds-1e-6){
      if(this.index===tour.length-1){this.done(null);return}
      this.select(this.index+1)
      return
    }
    dt=Math.min(dt,.1,clip.seconds-ride.time)
    ride.step(dt,{watts:clip.watts})
    for(const [name] of ride.events)aud.accent(name)
    ride.events.length=0
    aud.update(ride,g.clock+dt)
    g.render(ride,dt)
    this.progress()
    g.staging?.step(dt)
    if(this.auto&&this.budget.sample(dt)){g.level=this.budget.level;g.resize()}
  }
}
