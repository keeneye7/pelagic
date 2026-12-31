// SPDX-License-Identifier: MIT
import {clamp} from '../route.js'
import {isYuna,studies,studyKeys} from '../openStudio/look.js'
import {studioLook} from '../wardrobe.js'
import {KoreaRide,expedition,preferences,setParty,lineup,bikes} from './journey.js'
import {sceneStart} from './scenes.js'
import {legacyTicket} from './bookmark.js'
import {cataloguePose,fitCommuter,visit,seekApproach} from './approach.js'
import {stageId} from './course.js'
import {persona,castRoles} from './people/identity.js'
import {swapPerson} from './people/layout.js'
import {framePlace} from './places/guide.js'
import {Gallery} from './gallery.js'
import {stopAt} from './traverse.js'
import {readSky} from '../weather.js'
import {cursorText,roadMap} from './maps.js'
import {mast,list,mountStage,departure,bookmarkDrawer,initialSpec,landmarkSpec} from './deck.js'
import {roleStrip,tools,profileInput,wardrobeKeys} from './castEditor.js'
import {chooser,stageTitle,locationName} from './locale.js'

const tabs=['scenes','routes','seoul','people']
const nudge=(key,raw)=>Math.floor(clamp(Number(raw)||0,0,key==='seed'?99999:5))
export class Hub{
  constructor(session,callbacks){
    this.session=session
    this.g=session.g
    this.index=session.index
    Object.assign(this,callbacks)
    this.cancel=new AbortController()
    this.generation=0
    this.fold=0
    this.national=true
    this.compare=this.portrait=this.fitting=this.marks=false
    this.tab=tabs.includes(callbacks.tab)?callbacks.tab:'scenes'
    this.plan=expedition(this.active?.korea)
    if(this.active?.korea){
      this.spec={id:this.active.mode,start:this.active.s,watts:this.demo,here:true}
    }else if(callbacks.draft){
      const {spec,plan,through,templateCast}=callbacks.draft
      this.plan=expedition(plan)
      this.spec={...spec}
      this.through=through
      this.templateCast=templateCast
      if(this.tab==='scenes'&&!spec.scene)this.tab='routes'
    }else{
      const fit=this.g.hero.profile
      if(isYuna(fit))this.plan.profiles[-1]=preferences(fit)
      this.scene(callbacks.initialScene??'01')
      if(this.tab==='routes')this.course('cross')
    }
    const query=callbacks.query
    this.weather=readSky(query?.get('weather'),this.active?.skyMode??callbacks.draft?.weather??this.opts?.weather??0)
    if(query){
      const id=query.get('korea')
      if(id==='seongsu')this.southBank()
      else if(id==='cross')this.tour(query.get('stop'))
      else if(this.index.groups.has(id)){this.tab='routes';this.course(id)}
      else if(this.index.stages.has(id)){this.tab='routes';this.stageById(id)}
      else if(id==='seoul'||id==='people'||id==='routes')this.tab=id
      const next=visit(this.spec,this.plan,this.index,query)
      if(next!==this.spec){
        this.spec=next
        this.tab='scenes'
      }else if(!this.active?.korea&&this.tab==='people'&&fitCommuter(this.plan,query)){
        this.fitting=true
        this.fold=2
      }
    }
    if(this.tab==='seoul')this.selectPlace()
    this.selectPilot()
    if(!this.active?.korea&&query&&this.tab==='people')Object.assign(this,cataloguePose(query))
  }
  get t(){return chooser(this.ko)}
  get stage(){return this.index.stages.get(this.spec.id)}
  get group(){return this.index.groups.get(this.stage.group)}
  $(selector){return this.host.querySelector(selector)}
  selectPilot(){
    this.role=this.plan.pilot.role
    this.actorId=this.plan.pilot.id
  }
  scene(n){
    const chosen=sceneStart(n,this.index)
    const {profiles,seed,view,density,film}=this.plan
    this.plan={...chosen.config,profiles,seed,view,density:chosen.config.cast?Math.max(1,density):density,film}
    const landmark={'02':'east','03':'gold','05':'tower','06':'oct'}[chosen.scene]
    if(landmark)chosen.site=this.index.landmarks.find(l=>l.type===landmark)
    this.spec=chosen
    this.templateCast=true
    this.selectPilot()
  }
  southBank(){
    // A longer lead-in than the ten ordinary bridge bookmarks. Keep saved
    // wardrobe edits, the seed, rider preferences and trainer mode intact.
    const {profiles,seed,density,film}=this.plan
    this.tab='scenes'
    this.plan=expedition({profiles,seed,density,film})
    this.spec=seekApproach({id:'kr-river-01',watts:180},this.plan,'seongsu')
    this.spec.start=Math.round(this.spec.passage.station-111)
    this.spec.feature=true
    this.templateCast=false
    this.selectPilot()
  }
  selectPlace(){
    if(this.spec.site)return
    const id=this.stage.group
    const sites=this.index.landmarks.filter(l=>l.group===id)
    const near=sites.sort((a,b)=>Math.abs(a.s-this.spec.start)-Math.abs(b.s-this.spec.start))[0]
    this.place(near??this.index.landmarks.find(l=>l.type==='gwang'))
  }
  releaseTemplate(){
    // A five-person vignette is local to its scene. Do not leave an
    // entire long-distance route empty when the five have ridden away.
    if(this.templateCast)this.plan.cast=null
    this.templateCast=false
  }
  place(site){
    this.releaseTemplate()
    this.spec=landmarkSpec(site)
    this.plan.view=0
  }
  tour(stop=null){
    this.through=true
    this.tab='scenes'
    const point=typeof stop==='string'&&/^\d{1,2}$/.test(stop)?stopAt(this.index,+stop):null
    this.highlights=!!point
    this.stageById(point?.id??stageId('cross'))
    if(point)Object.assign(this.spec,point)
    this.national=true
  }
  stageById(id){
    if(this.index.stages.get(id)?.group!=='cross')this.through=false
    this.releaseTemplate()
    this.spec=initialSpec(this.index,id,this.spec)
    this.national=false
  }
  course(id){this.stageById(stageId(id));this.national=true}
  setTab(key){
    if(!tabs.includes(key))return
    if(key==='scenes'||key==='seoul')this.through=false
    this.tab=key
    this.marks=false
    if(key==='scenes'&&!this.spec.scene&&!this.spec.passage)this.scene('01')
    if(key==='seoul')this.selectPlace()
    if(key==='routes'&&this.spec.site){
      this.spec={id:this.spec.id,start:this.spec.start,watts:this.spec.watts}
      this.national=false
    }
    this.refresh(true)
  }
  mount(){
    const {host,g}=this
    const label=this.t('Pelagic Korea','펠라직 코리아')
    host.innerHTML=`<section class="kr-hub" role="dialog" aria-modal="true" aria-label="${label}">
      <header></header><div class="kr-body">
        <aside class="kr-list"></aside><div class="kr-right">
          <div class="kr-display"></div><div class="kr-footer"></div></div>
      </div><div class="kr-mark-layer"></div><div class="kr-toast" role="status" aria-live="polite"></div></section>`
    this.root=this.$('.kr-hub')
    this.left=this.$('.kr-list')
    this.right=this.$('.kr-display')
    this.foot=this.$('.kr-footer')
    const handle=(event,fn)=>this.root.addEventListener(event,fn,{signal:this.cancel.signal})
    handle('click',e=>{
      const key=e.target.closest('[data-kr]')?.dataset.kr
      if(key&&!this.busy){
        e.preventDefault()
        this.action(key).catch(e=>this.error(e))
      }
    })
    handle('change',e=>this.change(e.target))
    handle('input',e=>{
      const el=e.target
      if(el.type!=='range')return
      if(el.dataset.pick==='start'){this.pickStart(el.valueAsNumber);return}
      const label=el.parentNode.querySelector('output')
      if(label)label.textContent=el.value
    })
    let drag
    handle('pointerdown',e=>{
      if(!this.gallery||e.target!==g.canvas)return
      drag={id:e.pointerId,x:e.clientX}
      g.canvas.setPointerCapture(e.pointerId)
    })
    handle('pointermove',e=>{
      if(!this.gallery||e.pointerId!==drag?.id)return
      this.gallery.orbit((e.clientX-drag.x)*.014)
      drag.x=e.clientX
    })
    handle('pointerup',()=>drag=null)
    handle('pointercancel',()=>drag=null)
    const canvas=g.canvas
    this.anchor=document.createComment('Pelagic viewport')
    canvas.before(this.anchor)
    this.refresh(true)
    this.session.marks.load().then(saved=>{
      if(!this.closed){this.saved=saved;if(this.marks)this.drawer()}
    }).catch(()=>this.noStorage=true)
    this.$('[data-kr="tab/'+this.tab+'"]').focus({preventScroll:true})
    this.observer=new ResizeObserver(entries=>{
      if(entries.some(e=>e.contentRect.width&&e.contentRect.height))this.resize()
    })
    this.observer.observe(this.right)
  }
  close(){
    this.closed=true
    this.generation++
    this.cancel.abort()
    this.observer?.disconnect()
    this.gallery?.dispose()
    clearTimeout(this.timer)
    this.anchor.replaceWith(this.g.canvas)
    this.host.replaceChildren()
    this.g.resize()
  }
  updateList(reset=false){
    const scroll=this.left.scrollTop
    const inner=this.$('.kr-portraits')?.scrollTop??0
    const across=this.$('.kr-portraits')?.scrollLeft??0
    const fields=this.$('.kr-form')?.scrollTop??0
    const details=this.$('.kr-form details')?.open
    const field=document.activeElement?.dataset.pick
    const key=document.activeElement?.dataset.kr
    this.left.innerHTML=list(this)
    this.left.scrollTop=reset?0:scroll
    const pics=this.$('.kr-portraits'),form=this.$('.kr-form')
    if(pics&&form){
      pics.scrollTop=reset?0:inner
      pics.scrollLeft=reset?0:across
      if(details&&form.querySelector('details'))form.querySelector('details').open=true
      form.scrollTop=reset?0:fields
    }
    if(pics)this.revealSelection()
    else if(reset)this.left.querySelector('.kr-row[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
    if(field||key){
      for(const el of this.left.querySelectorAll('[data-pick],[data-kr]')){
        if((field&&el.dataset.pick===field)||(key&&el.dataset.kr===key)){
          el.focus({preventScroll:true})
          break
        }
      }
    }
  }
  refresh(reset=false){
    this.generation++
    const people=this.tab==='people'
    this.root.dataset.tab=this.tab
    this.$('header').innerHTML=mast(this)
    this.updateList(reset)
    if(this.gallery&&!people){this.gallery.dispose();this.gallery=null}
    const again=this.bundle?.route.mode===this.spec.id&&!people&&this.tab!=='routes'?this.bundle.route:null
    this.preview=null
    this.bundle=null
    this.map=null
    this.g.korea.keep(this.active?.route,this.active?.incoming,again)
    if(reset)this.$('.kr-right').scrollTop=0
    if(people&&!this.gallery){
      this.gallery=new Gallery(this.g,this.g.reduced)
      if(this.fitting)this.gallery.angle=3.42
      else if(this.portrait)this.gallery.angle=.29
      else if(this.compare)this.gallery.angle=1.24
    }
    this.right.innerHTML=mountStage(this)
    this.footer()
    const win=this.$('.kr-window')
    if(this.tab==='routes'){
      this.mapFrame()
    }else{
      win.prepend(this.g.canvas)
      this.g.resize()
      if(people)this.person()
      else this.previewFrame()
    }
  }
  footer(){
    this.foot.innerHTML=departure(this)
    this.$('[data-kr="go"]').disabled=this.busy===true
  }
  revealSelection(){
    // Resizing from a grid to a horizontal strip can hide a named rider.
    // Scroll only the strip, keeping form edits and page position intact.
    const strip=this.$('.kr-portraits'),card=strip?.querySelector('[aria-pressed=true]')
    if(!card)return
    const box=strip.getBoundingClientRect(),r=card.getBoundingClientRect()
    if(strip.scrollWidth>strip.clientWidth&&(r.left<box.left||r.right>box.right))
      strip.scrollLeft+=r.left+r.width/2-box.left-box.width/2
    if(strip.scrollHeight>strip.clientHeight&&(r.top<box.top||r.bottom>box.bottom))
      strip.scrollTop+=r.top+r.height/2-box.top-box.height/2
  }
  resize(){
    if(this.closed||!this.right.clientWidth||!this.right.clientHeight)return
    if(this.tab==='routes')return this.mapFrame()
    if(!this.g.canvas.clientWidth||!this.g.canvas.clientHeight)return
    this.g.resize()
    if(this.gallery){
      this.gallery.dirty=true
      this.revealSelection()
    }else if(this.bundle)this.drawRoad()
  }
  mapFrame(){
    const map=this.$('.kr-map')
    if(!map?.clientWidth||!map.clientHeight)return
    this.map=roadMap(this.index,this.stage,this.national,map.clientWidth,map.clientHeight,this.ko)
    map.innerHTML=this.map.svg
    this.cursor()
  }
  pickStart(n){
    this.spec={id:this.stage.id,start:clamp(n,0,this.stage.routeLength-1),watts:this.spec.watts}
    this.cursor()
  }
  cursor(){
    if(!this.map)return
    const s=this.spec.start,at=cursorText(this.stage,s,this.ko)
    this.$('.kr-needle').setAttribute('transform','translate('+this.elev.x(s)+' 0)')
    this.$('.kr-map-marker').setAttribute('transform','translate('+this.map.xy(at.xy)+')')
    this.$('[data-readout]').textContent=at.value
    this.$('[data-gps]').textContent=at.note
    this.$('.kr-start').setAttribute('aria-valuetext',at.value)
    const passage=this.$('[data-pick="passage"]')
    if(passage)passage.value=this.spec.passage?.key??''
  }
  async previewFrame(){
    const token=++this.generation
    try{
      const bundle=await this.session.store.load(this.spec.id)
      if(token!==this.generation)return
      this.bundle=bundle
      this.g.korea.prepare(bundle)
      this.drawRoad()
    }catch(e){
      if(token!==this.generation)return
      const box=this.$('.kr-wait')
      if(box){
        box.innerHTML=`<button type="button" data-kr="retry">${this.t('Retry','다시 시도')}</button>`
        box.hidden=false
      }
      this.error(e)
    }
  }
  drawRoad(){
    const {g,spec,plan,bundle:{route}}=this
    if(spec.site){
      spec.focus=route.landmarks.find(l=>l.name===spec.site.name)
      if(!spec.focus)throw Error('Missing landmark')
      spec.start=framePlace(route,spec.focus,{aspect:g.cam.aspect}).s
    }
    const ride=this.preview=new KoreaRide(route,{start:spec.start,config:plan,reference:this.opts.reference})
    ride.focus=spec.focus
    ride.skyMode=this.weather
    ride.watts=spec.watts
    ride.rpm=76
    g.render(ride,0,true)
    const holder=this.$('.kr-wait')
    holder.hidden=true
    this.$('[data-location]').textContent=(this.through?String(this.stage.n).padStart(2,'0')+' / 27 · ':'')+(spec.passage?
      locationName(spec.passage,this.ko)+this.t(' · South bank',' · 남단'):
      spec.site?locationName(spec.site,this.ko):stageTitle(this.stage,this.ko))
  }
  person(){
    const {actorId:id,role,gallery,compare,portrait,fitting}=this
    if(!gallery)return
    gallery.show(role,id,this.plan.profiles[id],compare,portrait,fitting)
    this.$('.kr-roles').outerHTML=roleStrip(this)
    this.$('.kr-tool-wrap').innerHTML=tools(this)
    gallery.frame(performance.now())
    this.footer()
  }
  applySelection(){
    const {plan,role,actorId:id}=this
    Object.assign(plan,lineup(plan,id,role))
  }
  change(el){
    if(!el.dataset.pick||this.busy)return
    const [key,k]=el.dataset.pick.split('/')
    const {plan,actorId:id}=this
    if(key==='stage'){this.stageById(el.value);this.refresh();return}
    if(key==='passage'){
      this.spec=seekApproach(this.spec,plan,el.value)
      this.national=false
      this.refresh()
      return
    }
    if(key==='start'){this.pickStart(el.valueAsNumber);return}
    if(key==='weather'){
      this.weather=+el.value
      if(this.bundle)this.drawRoad()
      return
    }
    if(key==='view'||key==='density'||key==='film'){
      if(key==='density'&&plan.cast){
        this.templateCast=false
        plan.cast.only=el.value==='4'
        plan.density=plan.cast.only?Math.max(plan.density,1):Number(el.value)
      }else plan[key]=key==='film'?el.value==='true':+el.value
      if(this.bundle)this.drawRoad()
      this.footer()
      return
    }
    if(key==='edit'){
      const next=plan.profiles[id]??={}
      next[k]=profileInput(k,el.value)
      if(k==='walkStyle')delete next.walkSpeed
      plan.profiles[id]=preferences(next)
    }
    if(['swap','seed','only'].includes(key)){
      if(!bikes.includes(this.role))return
      this.applySelection()
      this.templateCast=false
    }
    if(key==='swap')swapPerson(plan.cast.ids,+k,+el.value)
    if(key==='only'){
      plan.cast.only=el.value==='true'
      if(plan.cast.only)plan.density=Math.max(plan.density,1)
    }
    if(key==='seed'){
      plan.seed=nudge(key,el.value)
      if(plan.cast)setParty(plan,undefined,plan.cast.only)
    }
    this.updateList()
    this.person()
  }
  drawer(){
    this.$('header').innerHTML=mast(this)
    this.$('.kr-body').inert=this.marks
    this.$('.kr-mark-layer').innerHTML=this.marks?bookmarkDrawer(this):''
    if(this.marks)this.$('.kr-drawer button')?.focus({preventScroll:true})
    else this.$('.kr-mark-toggle')?.focus({preventScroll:true})
  }
  say(text){
    const toast=this.$('.kr-toast')
    if(!toast)return
    clearTimeout(this.timer)
    toast.textContent=text
    this.timer=setTimeout(()=>toast.textContent='',4200)
  }
  error(e){
    console.error(e)
    if(this.closed)return
    this.busy=false
    this.footer()
    this.say(this.t('Could not open the ride. Try again.','주행을 열 수 없습니다. 다시 시도해 주세요.'))
  }
  async start(spec=this.spec,home=false){
    if(this.busy||this.closed)return
    this.busy=true
    const token=++this.generation
    this.$('[data-kr="go"]').disabled=true
    if(this.tab==='people'&&!spec.bookmark&&!spec.legacy)this.applySelection()
    if(spec.site&&!spec.focus){
      const {route}=await this.session.store.load(spec.id)
      if(token!==this.generation)return
      spec.focus=route.landmarks.find(s=>s.name===spec.site.name)
      spec.start=framePlace(route,spec.focus,{aspect:this.g.cam.aspect}).s
    }
    const next=await this.session.make(spec,spec.legacy?spec.config:this.plan,this.opts,this.active)
    if(token!==this.generation)return
    if(!next.changes)this.g.korea.prepare(next.bundle)
    if(!spec.bookmark&&!spec.legacy)next.ride.skyMode=this.weather
    if(home&&this.stageHome&&!this.active&&!spec.bookmark&&!spec.legacy){
      this.stageHome(next,{spec:{...spec},through:this.through,templateCast:this.templateCast})
      return
    }
    this.depart(next)
  }
  async action(key){
    const [a,id]=key.split('/')
    const {t,plan,actorId:who}=this
    switch(a){
      case 'close':return this.dismiss()
      case 'language':
        this.ko=!this.ko
        this.language(this.ko?'ko':'en')
        this.refresh()
        this.drawer()
        return
      case 'marks':
        this.marks=!this.marks
        this.asking=null
        this.drawer()
        if(this.noStorage)this.say(t('This device blocked local saving.','이 기기에서 로컬 저장이 차단되었습니다.'))
        return
      case 'save':
        if(!this.active?.korea)return
        try{
          this.saved=await this.session.save(this.active,this.demo,this.opts)
          if(this.closed)return
          this.drawer()
          this.say(t('Saved on this device','이 기기에 주행을 저장했습니다'))
        }catch{this.say(t('Local storage unavailable','이 기기에서 저장 공간을 사용할 수 없습니다'))}
        return
      case 'restore':case 'import':{
        const code=this.$('[data-ticket]')?.value
        const spec=a==='import'?legacyTicket(code,this.index):
          this.saved&&{id:this.saved.stage,bookmark:this.saved}
        if(!spec)return this.say(t('Check the code and checksum','코드와 검증 숫자를 확인해 주세요'))
        if(this.active?.ticks>0&&this.asking!==a){
          this.asking=a
          this.drawer()
          if(code){
            this.$('.kr-drawer details').open=true
            this.$('[data-ticket]').value=code
          }
          return this.say(t('The unsaved ride will be replaced. Press again to open.','저장하지 않은 주행을 대체합니다. 한 번 더 눌러 여세요.'))
        }
        return this.start(spec)
      }
      case 'tour':
        this.tour()
        return this.refresh(true)
      case 'index':
        this.highlights=id==='spots'
        return this.updateList(true)
      case 'spot':
        this.tour(id)
        break
      case 'tab':return this.setTab(id)
      case 'scene':this.scene(id);break
      case 'seongsu':this.southBank();break
      case 'stage':this.stageById(id);break
      case 'course':this.course(id);break
      case 'scale':this.national=id==='all';break
      case 'place':this.place(this.index.landmarks[+id]);break
      case 'underpass':{
        const spec=seekApproach(this.spec,plan,id)
        if(spec===this.spec)return
        this.tab='scenes'
        this.spec=spec
        break
      }
      case 'inspect':
        this.tab='scenes'
        this.spec={...this.spec,scene:null}
        break
      case 'retry':return this.previewFrame()
      case 'person':
        this.actorId=+id
        if(+id===-1&&!bikes.includes(this.role))this.role='road'
        this.updateList()
        return this.person()
      case 'role':
        if(!castRoles.includes(id))return
        this.role=id
        this.compare=false
        this.updateList()
        return this.person()
      case 'fold':
        this.fold=+id
        this.updateList()
        this.$('.kr-form').scrollTop=0
        return
      case 'animation':
        this.gallery.running=!this.gallery.running
        this.gallery.last=performance.now()
        return this.person()
      case 'orbit':this.gallery.orbit(Math.PI/4);return
      case 'compare':
        this.compare=!this.compare
        this.gallery.angle=this.compare?1.24:1
        this.fitting=this.portrait=false
        return this.person()
      case 'fitting':
        this.fitting=!this.fitting
        this.compare=this.portrait=false
        this.gallery.angle=this.fitting?3.42:1
        return this.person()
      case 'portrait':
        this.portrait=!this.portrait
        this.fitting=this.compare=false
        this.gallery.angle=this.portrait?.29:1
        return this.person()
      case 'fabric':{
        if(who!==-1||!studies[id]?.hair)return
        const next=plan.profiles[who]??={}
        const current=persona('road',who,next).fit
        const fit=studioLook(current,id)
        for(const k of studyKeys)delete next[k]
        for(const k of [...wardrobeKeys,'face','model','build'])next[k]=fit[k]
        next.clothes='sport'
        this.updateList()
        return this.person()
      }
      case 'reset-person':delete plan.profiles[who];this.updateList();return this.person()
      case 'shuffle':
        if(!bikes.includes(this.role))return
        this.applySelection()
        this.templateCast=false
        if(plan.cast)plan.seed=(plan.seed+1)%100000
        setParty(plan,undefined,plan.cast?.only??false)
        this.updateList();this.footer();return
      case 'clear-cast':
        plan.cast=plan.guest=null
        this.updateList();this.footer();return
      case 'place-selection':
        this.applySelection()
        this.say(t('Selection applied','현재 배치에 적용했습니다'))
        this.tab='scenes'
        break
      case 'stage-home':if(this.stageHome&&!this.active)return this.start(this.spec,true);return
      case 'go':return this.start()
      default:return
    }
    this.refresh(a==='stage'||a==='place-selection')
  }
}
