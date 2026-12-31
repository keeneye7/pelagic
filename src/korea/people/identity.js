// The 24 Pelagic club cards are the source of truth. A rider's build, skin,
// face and hair never depend on a route, a job or the order of the crowd.
import {club} from '../../formation.js'
import {studies} from '../../openStudio/look.js'
import {profile,cityShell,choices,formKeys,tones,tints,kits,paints,shortDyes,haircut} from '../../fit.js'
import {starterByName} from '../../wardrobe.js'

export const castRoles=Object.freeze(['road','city','low','walk','fan'])
export const members=Object.freeze(club().map(m=>Object.freeze({...m,
  name:Object.freeze([...m.name]),fit:Object.freeze(m.fit)
})))
export const yuna=Object.freeze({id:-1,rider:'yuna',name:Object.freeze(['Yuna','유나']),
  fit:Object.freeze(starterByName('Yuna').fit),phase:0,tempo:84,strength:1,role:'tempo'})
// One shared outfit swatch for the south-bank commuter, the catalogue
// link and the six fixed-camera checks. Only equipment, never identity.
export const riverWear=Object.freeze({jersey:'glacier',shorts:'graphite',inseam:'midCut',
  accessory:'sling',clothes:'windbreaker'})
export const longSleeve=outfit=>outfit==='jacket'||outfit==='windbreaker'
export const peopleChoices=Object.freeze({
  ...choices,studioFabric:Object.keys(studies),studioRound:[true,false],studioDynamic:[true,false],
  age:[20,30,40,50,60,70],accessory:['none','bag','cap','watch','sling'],
  helmet:['vent','urban','none','kitHelmet'],posture:['balanced','relaxed','race','dance'],
  walkStyle:['stroll','commute','run','tour','photo'],
  cheer:['wave','clap','both','flag','photo','video'],
  behavior:['calm','social','spirited'],clothes:['casual','sport','jacket','skirt','windbreaker']
})
export const peopleRanges=Object.freeze({height:[150,205],weight:[45,125],cadence:[40,125],
  walkSpeed:[.6,3.6],studioFullness:[0,100],studioSupport:[0,100],
  ...Object.fromEntries(formKeys.map(k=>[k,[-100,100]]))})
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
// Same integer mixer as the original Korea study. No global RNG state.
export function random(i){
  let x=Math.imul(i+374761393,0x5bd1e995)>>>0
  x=Math.imul(x^(x>>>13),0x5bd1e995)>>>0
  return ((x^(x>>>15))>>>0)/4294967296
}
export const validId=id=>Number.isInteger(id)&&id>=0&&id<members.length
// Club-specific neutral lower faces. Keys follow the stable id in formation,
// not the order in which someone joins a ride. Both halves share six GNM
// presets per model. The original cheeks, smile and expressions remain live.
// [jaw, nose], in the same [-100,100] units as the editor.
const features=[
  [-32,22],[57,-25],[21,-48],[-44,28],[41,37],[38,57],
  [-24,-44],[-38,19],[27,-34],[62,16],[-41,25],[-13,-53],
  [36,-39],[-26,42],[-28,34],[59,-29],[-25,-23],[-33,-25],
  [39,26],[51,-37],[-33,47],[-39,-29],[34,-34],[54,28]
]
// A zero slider means this member's own face. Both end stops keep their
// full effect. Do not write these offsets back to a bookmark or club card.
function centred(value,neutral){
  return Math.round(value+neutral*(1-Math.abs(value)*.01))
}
export function portraitFit({fit,id}){
  if(id===-1)return fit
  const [jaw,nose]=features[id]
  return {...fit,jaw:centred(fit.jaw,jaw),nose:centred(fit.nose,nose)}
}
// A profile imported from the general studio can prefer an MTB on
// paved roads. In Korea the selected role chooses the bike. An explicit
// helmet, posture or accessory belongs to the individual Actor rig.
export function raceProfile(a,saved){
  const p=portraitFit(a)
  if(a.role!=='road'||a.gear.clothes!=='sport'||a.gear.accessory!=='none'||
    p.studioDynamic===false||a.options.age>30||saved?.age||
    a.motion.posture!=='balanced'||saved?.posture)return null
  const native=cityShell(p.outfit)?'kitHelmet':'vent'
  if(a.gear.helmet!==native)return null
  return {...p,pavement:'roadPaved'}
}
const cache=new Map(),custom=new Map()
const behaviorFor={climber:'social',sprinter:'spirited',tempo:'social',diesel:'calm'}
const casualColors=[0xe36b49,0xa2c5b2,0x5662a1,0x3c6894,0xe8ac48,0xc34b63,0xe0d6c1,0x267d78]
const denim=[0x304357,0x614943,0x595669,0x262c3c,0x345672,0x8b7250]
export function persona(role='road',id=-1,overrides=null){
  if(!castRoles.includes(role)||!(id===-1||validId(id)))throw RangeError('Unknown Pelagic role or club member')
  const key=role+id
  if(!overrides&&cache.has(key))return cache.get(key)
  if(overrides&&custom.has(key)){
    const {raw,value}=custom.get(key)
    const keys=Object.keys(overrides)
    if(keys.length===raw.length&&keys.every((k,j)=>raw[j][0]===k&&raw[j][1]===overrides[k]))return value
  }
  const member=id===-1?yuna:members[id],base=member.fit,slot=id===-1?24:id
  const walk=role==='walk',fan=role==='fan',city=role==='city',low=role==='low'
  const foot=walk||fan,casual=foot||city,build=base.build
  const regularWeight=clamp(Math.round((base.height/100)**2*
    (build==='sprint'?24.4:build==='climb'?20.4:base.model==='male'?22.2:21.1)),45,125)
  const style=peopleChoices.walkStyle[slot%5]
  const pleats=foot&&id>=0&&base.model==='female'&&(slot%8===2||slot%6===0)&&(fan||style!=='run')
  const options={
    ...base,weight:regularWeight,age:id<0?20:[20,30,40,50,60,30,20,40,70,50,20,30][slot%12],
    accessory:casual&&!low?['none','bag','watch',foot?'cap':'none'][slot%4]:'none',
    helmet:foot?'none':city?'urban':id===-1&&role==='road'?'kitHelmet':'vent',
    posture:role==='road'&&member.role==='sprinter'?'race':city?'relaxed':'balanced',
    cadence:Math.round(member.tempo*(city?.705:low?.91:1)),
    walkSpeed:{stroll:1.13,commute:1.59,run:2.9,tour:1.02,photo:1.01}[style],
    walkStyle:style,cheer:peopleChoices.cheer[slot%6],
    behavior:behaviorFor[member.role],clothes:pleats?'skirt':casual?(slot%3===1?'jacket':'casual'):'sport'
  }
  if(overrides&&typeof overrides==='object'){
    for(const [k,arr] of Object.entries(peopleChoices))if(Object.hasOwn(overrides,k)&&arr.includes(overrides[k]))options[k]=overrides[k]
    for(const [k,range] of Object.entries(peopleRanges)){
      if(!Object.hasOwn(overrides,k)||!Number.isFinite(overrides[k]))continue
      const n=k==='walkSpeed'?100:1
      options[k]=Math.round(n*clamp(overrides[k],...range))/n
    }
    if(peopleChoices.walkStyle.includes(overrides.walkStyle)&&!Number.isFinite(overrides.walkSpeed)){
      options.walkSpeed={stroll:1.13,commute:1.59,run:2.9,tour:1.02,photo:1.01}[options.walkStyle]
    }
  }
  // Weight is an artistic offset from the named rider. Keep editable offsets
  // in options, so serialising twice cannot accumulate sculpt adjustments.
  const delta=options.weight-regularWeight
  const fit=profile({...options,waist:options.waist+delta*2.5,hips:options.hips+delta*1.42,
    thighs:options.thighs+delta*1.3,calves:options.calves+delta*.72,arms:options.arms+delta*.96})
  if(fit.studioFabric&&overrides?.clothes==null)options.clothes='sport'
  const identity={id,rider:member.rider,name:member.name,age:options.age,weight:options.weight}
  for(const k of ['model','height','build','face','skin','iris','hair','tint','fringe',...formKeys])identity[k]=fit[k]
  const clothing=options.clothes
  const [main,panel,accent]=kits[fit.jersey]
  const palette={
    skin:tones[fit.skin],hair:tints[fit.tint],top:clothing==='sport'||fit.jersey!==base.jersey?
      main:casualColors[(slot+Math.floor(slot/8)*3+(walk?2:city?6:1))%8],
    trim:fit.shorts!=='matching'?shortDyes[fit.shorts]:clothing==='sport'?panel:denim[slot%6],
    accent,frame:city?0x42c99c:paints[fit.paint][0],stripe:paints[fit.paint][1]
  }
  const motion={phase:member.phase,cadence:options.cadence,walkSpeed:options.walkSpeed,walkStyle:options.walkStyle,
    posture:options.posture,cheer:options.cheer,behavior:options.behavior}
  // The studio's dark shell has uncovered eyes on Auto. It is distinct
  // from the public bike's mint urban shell and the racing shield.
  const helmet=options.helmet==='kitHelmet'&&!cityShell(fit.outfit)?'vent':options.helmet
  const gear={helmet,visor:options.visor,accessory:options.accessory,
    clothes:clothing,hair:haircut(fit),bike:foot?null:role==='road'?fit.bike:role}
  const a=Object.freeze({id,role,name:member.name,member,foot,city,low,walk,fan,
    options:Object.freeze(options),identity:Object.freeze(identity),fit:Object.freeze(fit),
    palette:Object.freeze(palette),gear:Object.freeze(gear),motion:Object.freeze(motion)})
  if(!overrides)cache.set(key,a)
  else custom.set(key,{raw:Object.entries(overrides),value:a})
  return a
}
