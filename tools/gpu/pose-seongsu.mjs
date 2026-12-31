// SPDX-License-Identifier: MIT
// Replay the route, wardrobe, pose and ride settings used in the Seongsu
// experiment without starting a renderer or attaching a trainer.
import {Group} from 'three'
import {Cyclist} from '../../src/rider.js'
import {lighting} from '../../src/atmosphere.js'
import {loadRiders} from '../../src/riderData.js'
import {KoreaRide} from '../../src/korea/journey.js'
import {persona,portraitFit} from '../../src/korea/people/index.js'
import {StageStore,loadIndex} from '../../src/korea/course.js'

export const seongsu=[[7576,1.25],[7614.6,5.11],[7654,9.05]]
export async function routeRider(){
  const [{route}]=await Promise.all([
    loadIndex().then(index=>new StageStore(index).load('kr-river-01')),loadRiders()
  ])
  return function makeRider(){
    const plan={pilot:{id:-1,role:'road'},seed:7,density:0,view:1,film:true,cast:null}
    const ride=new KoreaRide(route,{start:seongsu[0][0],config:plan})
    const profile=portraitFit(persona('road',-1))
    const hero=new Cyclist(new Group(),false,lighting(),profile,ride.r)
    hero.reduced=true
    hero.close=true
    const hair=hero.moveHair.strands
    const {position,living}=hero.suit.mesh.geometry.attributes
    const channels=[hair.position,hair.tangent,hair.normal,position,living]
    function step(i){
      const [s,t]=seongsu[i]
      ride.seek(s)
      ride.focus=null
      ride.time=t
      ride.ticks=Math.round(t*120)
      ride.speed=10
      ride.watts=180
      ride.rpm=84
      ride.crank=(1.02+(t-1.25)*2*Math.PI*ride.rpm/60)%(2*Math.PI)
      ride.wheel=t*ride.speed/.352
      ride.skyMode=0
      hero.pose(ride.r,ride,t,0,false,false)
      if(hero.moveHair.strands!==hair||hero.suit.mesh.geometry.attributes.position!==position)
        throw Error('Pelagic Seongsu fixture changed its riding kit')
    }
    function dispose(){
      for(const kit of hero.kits.values())kit.dispose()
      hero.trail.dispose()
    }
    return {channels,step,dispose}
  }
}
