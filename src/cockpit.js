import * as T from 'three'
import {computer} from './barDisplay.js'
import {grip} from './barHands.js'
import {damp} from './route.js'
import {roadFrame,retireFrame,saddle} from './frames.js'

export class Cockpit{
  constructor(root,guide,light,profile){
    this.body=new T.Group();root.add(this.body)
    this.guide=guide
    this.saddle=saddle(this.body,true)
    this.refinish(profile)
    this.hands=[grip(this.body,-1,light),grip(this.body,1,light)]
    this.draw=computer(this.body,guide,light)
    this.pressure=0;this.refresh=-1;this.previous=-1;this.braking=false
  }
  refinish(profile){
    if(this.frame)retireFrame(this.frame)
    Object.assign(this,roadFrame(this.body,this.guide,profile))
  }
  update(state,r,first,time,detail=false,road=!!r.alpine){
    this.body.visible=road
    if(!this.body.visible){this.previous=-1;this.refresh=-1;return}
    for(const rim of this.wheels)rim.rotation.x=-state.wheel
    this.drive.update(state.crank)
    const dt=time-this.previous,brake=!!state.braking
    this.pressure=dt<0||dt>.5||this.previous===-1?+brake:damp(this.pressure,+brake,14,dt)
    for(const h of this.hands)h.squeeze(this.pressure,first||detail,!r.snow)
    if(!first)this.refresh=-1
    else if(time-this.refresh>.126||dt<=0||this.braking!==brake){
      this.refresh=time;this.draw?.(state,r)
    }
    this.previous=time;this.braking=brake
  }
}
