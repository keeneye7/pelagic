// SPDX-License-Identifier: MIT
import {loadIndex,StageStore} from './course.js'
import {KoreaRide,expedition,anchorPeople} from './journey.js'
import {terrainArt} from '../landscape/pack.js'
import {KoreaWorld} from './world.js'
import {bookmarkStore,capture,restore} from './bookmark.js'
import {pick,views,locationName,courseName,stageTitle,km,serial} from './locale.js'
import {credits} from './elements.js'
import {Hub} from './hub.js'
import './hub.css'

export async function createSession(g){
  const [index]=await Promise.all([loadIndex(),g.wayside===false?null:terrainArt(g.art)])
  return new Session(g,index)
}

export class Session{
  constructor(g,index){
    this.g=g
    this.index=index
    this.store=new StageStore(index)
    this.marks=bookmarkStore()
  }
  open(options){
    this.g.korea??=new KoreaWorld(this.g)
    this.panel=new Hub(this,options)
    this.panel.mount()
  }
  close(){
    this.panel?.close()
    this.panel=null
    this.g.korea?.reset()
  }
  leave(){
    this.close()
    this.pending=null
    this.g.korea?.dispose()
    this.g.korea=null
  }
  async save(ride,watts,settings){
    const mark=capture(ride,watts,settings)
    await this.marks.save(mark)
    return mark
  }
  async make(spec,plan,opts,active){
    const bundle=await this.store.load(spec.id)
    const route=bundle.route
    const args={reference:opts.reference,assist:opts.assist,start:spec.start,config:plan}
    if(spec.bookmark)return {...restore(route,spec.bookmark),bundle,paused:true}
    const ride=new KoreaRide(route,args)
    if(spec.legacy){
      Object.assign(ride,spec.legacy)
      ride.time=ride.ticks/120
      anchorPeople(ride.korea,ride.s,ride.time)
      ride.mixed=true
    }else if(active){
      if(spec.here&&active.route.mode===spec.id){
        return {bundle,ride:active,changes:expedition(plan),demo:spec.watts}
      }
      ride.arriveFrom(active)
      ride.teamStats=active.formation??active.teamStats
    }
    ride.focus=spec.focus??null
    return {bundle,ride,demo:spec.watts,paused:!!spec.legacy,imported:!!spec.legacy}
  }
  accept({bundle,ride,changes}){
    const world=this.g.korea
    if(changes){
      if(JSON.stringify(expedition(ride.korea))!==JSON.stringify(changes)){
        const before=expedition(ride.korea)
        const same=['cast','guest','seed','pilot'].every(k=>JSON.stringify(before[k])===JSON.stringify(changes[k]))
        // A camera or colour change should not teleport the walkers.
        if(same)ride.korea={...changes,cast:ride.korea.cast,guest:ride.korea.guest}
        else ride.changeCast(changes)
      }
    }else{
      this.pending=null
      world.prepare(bundle)
    }
    world.keep(ride.route,ride.incoming)
    this.failure=null
  }
  prepare(ride,retry=false){
    const {route}=ride
    if(!route.next||ride.incoming||route.length-ride.s>535||this.pending)return
    if(this.failure===route&&!retry)return
    this.failure=null
    const world=this.g.korea
    const request=this.pending=this.store.load(route.next)
    return request.then(bundle=>{
      if(request!==this.pending||world!==this.g.korea||route!==ride.route)return
      world.prepare(bundle,true)
      ride.queue(bundle.route)
      world.keep(ride.route,ride.incoming,this.panel?.bundle?.route)
    }).catch(e=>{
      if(this.pending!==request)return
      console.error(e)
      this.failure=route
    }).finally(()=>{if(this.pending===request)this.pending=null})
  }
  crossed(ride){
    this.g.korea.keep(ride.route,ride.incoming)
    this.g.chest.last=-2
    this.failure=null
  }
  names(ko){return views.map(pair=>pick(ko,pair))}
  departure(ride,ko){
    const {group,info}=ride.route
    return {title:courseName(group,ko),label:(ko?'한국':'Korea')+' · '+serial(info.n)+' / '+serial(group.stages.length),
      subtitle:stageTitle(info,ko),cameras:this.names(ko),credits:credits(ko)}
  }
  title(ride,ko){
    const {group,info}=ride.route
    const n=group.stages.length
    return courseName(group,ko)+(n>1?' · '+serial(info.n)+' / '+serial(n):'')
  }
  next(ride,ko){
    const {site,distance}=ride.route.ahead(ride.s)
    const end=stageTitle(this.index.stages.get(ride.mode),ko).split(' → ').at(-1)
    return {name:site?locationName(site,ko):end,distance}
  }
  hud(hud,ko){
    hud.querySelector('.stage').insertAdjacentHTML('beforeend',`<div class="kr-progress"><i></i></div><div id="kr-metrics"></div>`)
    hud.insertAdjacentHTML('beforeend',credits(ko))
  }
  readings(hud,ride,ko){
    hud.querySelector('.kr-progress i').style.transform='scaleX('+ride.fraction+')'
    const remaining=km(Math.max(0,ride.route.remaining(ride.s)))
    const total=ride.route.group.stages.length>1?(ko?'전체 ':'Total ')+
      (ride.courseFraction*100).toFixed(1)+'% · ':''
    hud.querySelector('#kr-metrics').textContent=(ko?'구간 ':'Stage ')+(100*ride.fraction).toFixed(1)+
      '% · '+total+remaining+(ko?' 남음':' left')
  }
}
