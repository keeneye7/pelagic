// SPDX-License-Identifier: MIT
// Actual Korean Actor cells, including a fitting change with the same person,
// a street bike, under-seat steering, a walking wrap, and a filming spectator.
import {Group} from 'three'
import {Actor} from '../../src/korea/people/actor.js'

export const looks=[
  ['road',-1,{studioFabric:'marl',studioFullness:36,clothes:'sport',helmet:'vent'}],
  ['road',-1,{studioFabric:'satin',studioFullness:83,clothes:'sport',hair:'cascade'}],
  ['city',1,{clothes:'jacket',helmet:'urban'}],
  ['low',6,{clothes:'sport',helmet:'vent'}],
  ['walk',2,{clothes:'skirt',walkStyle:'tour'}],
  ['fan',3,{clothes:'casual',cheer:'video'}],
  ['city',-1,{studioFabric:'marl',clothes:'sport',helmet:'urban'}],
  ['walk',5,{clothes:'sport',walkStyle:'run'}],
  ...[['city',1,{}],['low',11,{height:183}],['road',-1,{}],
    ['walk',6,{height:150,walkStyle:'stroll'}],['fan',1,{height:205,cheer:'flag'}]
  ].map(([role,id,opts])=>[role,id,{...opts,clothes:'windbreaker',accessory:'sling',inseam:'midCut',
    jersey:'glacier',shorts:'graphite'}])
]
export const makeActor=()=>new Actor(new Group())
export function dressActor(actor,look,poses=null){
  actor.set(...look)
  const {suit,dynamics,fabric}=actor.rig
  const geometry=suit.mesh.geometry
  const {position,living,normal}=geometry.attributes
  const channels=dynamics?[position,normal,living]:[position,normal]
  if(poses){
    if(poses.trackGeometry(geometry)!==channels.length)throw Error('Incomplete garment registration')
    geometry.addEventListener('dispose',()=>poses.forgetGeometry(geometry))
  }
  return {actor,geometry,channels,position,normal,living,fabric,dynamic:!!dynamics,
    layer:position.array.pelagicPose.garment}
}
export function stepActor(actor,i){
  const phase=i===0?-.003:i===1?2*Math.PI-.003:i*Math.PI/4+.312
  const watts=i<3?175:i<6?333:470
  const speed=actor.person.fan?0:actor.person.walk?1.5:i*1.61
  return actor.update({time:1.25+i/60,phase,crank:phase,rpm:84,watts,speed})
}
