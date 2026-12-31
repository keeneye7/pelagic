import {profile,defaults,styling,choices,haircut,minHeight,maxHeight,bodyForm,headForm,formKeys,neutralForm} from './fit.js'
import {expressions} from './portraitMotion.js'
import {validSpin} from './pedalMotion.js'
import {studies,isYuna,studyKeys} from './openStudio/look.js'

export function studioLook(current,fabric){
  if(!Object.hasOwn(studies,fabric)||!studies[fabric].hair)throw Error('Unknown studio fabric')
  const {hair,fringe,jersey}=studies[fabric]
  const rider={...(isYuna(current)?current:starterByName('Yuna').fit)}
  for(const k of studyKeys)delete rider[k]
  const frame=Object.fromEntries(transfer.bike.map(k=>[k,current[k]]))
  return profile({...rider,...frame,snowWear:current.snowWear,hair,fringe,jersey,
    outfit:'contour',shorts:'matching',studioFabric:fabric})
}

// getRandomValues also works on a loopback dev server without a TLS proxy.
export const recordId=prefix=>prefix+'_'+Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
export const lightRigs=['soft','side','rim']
export const shelfKey='pelagic.wardrobe.v1'
export const transfer={
  proportions:bodyForm,features:[...headForm,'iris'],
  hair:['hair','fringe','tint','helmetHair'],outfit:['outfit','jersey','shorts','inseam','jewel','snowWear'],
  shoe:['footwear'],pose:[],bike:['bike','mtb','pavement','paint']
}
const finite=(x,min,max,fallback)=>Number.isFinite(x)?Math.max(min,Math.min(max,x)):fallback
export function take(raw={}){
  const spin=raw?.spin
  const riding=['road','trail','powder'].includes(raw?.scene)
  const cad=raw?.cadence
  return {
    ...raw?.scene==='portrait'&&expressions.includes(raw.expression)&&raw.expression!=='rest'?{expression:raw.expression}:{},
    ...lightRigs.includes(raw?.rig)&&raw.rig!=='soft'?{rig:raw.rig}:{},
    ...Number.isInteger(raw?.azimuth)&&raw.azimuth!==0&&Math.abs(raw.azimuth)<=180?{azimuth:raw.azimuth}:{},
    ...riding&&validSpin(spin)?{spin:{crank:spin.crank,wheel:spin.wheel,rpm:spin.rpm,speed:spin.speed,loadWatts:spin.loadWatts}}:{},
    ...riding&&Number.isInteger(cad)&&cad>=0&&cad<=150?{cadence:cad}:{},
    scene:['stand','warm','portrait','road','trail','powder'].includes(raw?.scene)?raw.scene:'stand',
    time:finite(raw?.time,0,1e8,.39),angle:finite(raw?.angle,-2*Math.PI,2*Math.PI,2.8),
    pitch:finite(raw?.pitch,raw?.scene==='portrait'?-.34:-.031,.66,.051),watts:Math.round(finite(raw?.watts,0,500,149)),
    daylight:raw?.daylight===true
  }
}
export function captureTake(room){
  return take({scene:room.portrait?'portrait':room.standing?room.exercise?'warm':'stand':room.kind,
    expression:room.expression,rig:room.rig,azimuth:room.azimuth,angle:room.angle%(Math.PI*2),pitch:room.pitch,time:room.time,daylight:room.daylight,watts:room.state.watts,spin:room.spin,cadence:room.cadence})
}
export function applyTake(room,raw,pause=true){
  const t=take(raw)
  if(pause)room.moving=false
  room.standing=['stand','warm','portrait'].includes(t.scene)
  room.exercise=t.scene==='warm';room.portrait=t.scene==='portrait'
  room.expression=t.expression??'rest'
  room.kind=room.standing?'road':t.scene
  room.detail=room.bikeOnly=false;room.zoom=0
  room.time=t.time;room.goal=room.angle=t.angle;room.pitch=t.pitch
  room.state.watts=t.watts
  room.cadence=t.cadence??null;room.spin=t.spin??null
  room.rig=t.rig??'soft';room.azimuth=t.azimuth??0
  room.light(t.daylight)
}
export function mergeLook(current,source,part){
  const next=profile(current),p=profile(source)
  if(part==='full')return p
  if(!Object.hasOwn(transfer,part))return next
  for(const k of transfer[part])next[k]=p[k]
  if(part==='hair')next.hair=haircut(p)
  if(part==='outfit')for(const k of studyKeys)next[k]=p[k]
  return profile(next)
}
export const shortName=str=>typeof str==='string'?Array.from(str.normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,32).join(''):''
export function recipe(name,person,pose){
  return {format:'pelagic-rider',version:1,name:shortName(name)||'Pelagic',fit:profile(person),pose:take(pose)}
}
export function openRecipe(raw){
  if(!raw||raw.format!=='pelagic-rider'||raw.version!==1||!shortName(raw.name))throw Error('Not a rider')
  // Accept 15-, 17- and 18-field cards by filling only the later additions.
  // Explicit invalid values must still fail like every other field.
  const who={...neutralForm,snowWear:defaults.snowWear,pavement:defaults.pavement,mtb:defaults.mtb,jewel:defaults.jewel,visor:defaults.visor,helmetHair:defaults.helmetHair,...raw.fit}
  for(const key of formKeys)if(!Number.isInteger(who[key])||Math.abs(who[key])>100)throw Error('Invalid shape')
  if(!Number.isInteger(who?.height)||who.height<minHeight||who.height>maxHeight)throw Error('Invalid height')
  for(const [k,values] of Object.entries(choices))if(!values.includes(who[k]))throw Error('Unknown option')
  if(studyKeys.some(k=>Object.hasOwn(who,k))){
    const parsed=profile(who)
    for(const k of studyKeys)if(Object.hasOwn(who,k)&&(!Object.hasOwn(parsed,k)||parsed[k]!==who[k]))throw Error('Invalid studio setting')
  }
  const expected=take(raw.pose)
  if(Object.hasOwn(raw.pose??{},'expression')&&raw.pose.expression!==(expected.expression??'rest'))throw Error('Invalid expression')
  if(Object.hasOwn(raw.pose??{},'rig')&&!lightRigs.includes(raw.pose.rig))throw Error('Invalid light')
  if(Object.hasOwn(raw.pose??{},'azimuth')&&raw.pose.azimuth!==(expected.azimuth??0))throw Error('Invalid light angle')
  for(const key of ['spin','cadence'])if(Object.hasOwn(raw.pose??{},key)&&!Object.hasOwn(expected,key))
    throw Error('Invalid pedal state')
  for(const [key,value] of Object.entries(expected))
    if(key!=='spin'&&raw.pose?.[key]!==value)throw Error('Invalid pose')
  return recipe(raw.name,who,expected)
}
const thumbnail=value=>typeof value==='string'&&value.length<=220000&&/^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(value)?value:''
function read(){
  const json=localStorage.getItem(shelfKey)
  if(json===null)return []
  const version=JSON.parse(json)
  if(version?.v!==1||!Array.isArray(version.entries))throw Error('Unknown library')
  return version.entries.map(e=>{
    if(!/^char_[A-Za-z0-9_-]{1,88}$/.test(e.id)||!Number.isFinite(Date.parse(e.createdAt)))throw Error('Bad record')
    const thumb=thumbnail(e.thumb),strip=thumbnail(e.strip)
    return {...openRecipe(e),id:e.id,createdAt:e.createdAt,thumb,strip}
  })
}
export function readShelf(){try{return read()}catch{return null}}
function commit(entries){
  localStorage.setItem(shelfKey,JSON.stringify({v:1,entries}))
  return read()
}
export function storeCard(draft,thumb='',strip=''){
  const saved=read()
  thumb=thumbnail(thumb);strip=thumbnail(strip)
  const id=recordId('char')
  const record={...openRecipe(draft),id,thumb,strip,createdAt:new Date().toISOString()}
  try{return commit([record,...saved])}
  catch(e){
    if(e?.name!=='QuotaExceededError'||!(thumb||strip))throw e
    return commit([{...record,thumb:'',strip:''},...saved])
  }
}
export function forgetCard(id){
  const saved=read()
  return commit(saved.filter(p=>p.id!==id))
}

export const featured=[
  ['Mina','미나',{model:'female',height:168,skin:'rose',...styling('female','tank'),paint:'pearl'}],
  ['Iris','아이리스',{model:'female',height:171,skin:'sand',...styling('female','duo'),paint:'orchid',footwear:'lace'}],
  ['Jin','진',{model:'male',height:181,skin:'honey',...styling('male','raceKit'),paint:'titanium',footwear:'strap',bike:'summit'}],
  ['Nora','노라',{model:'female',height:175,skin:'cocoa',face:'three',hair:'braid',fringe:'swept',tint:'umber',jersey:'glacier',paint:'reef',outfit:'duo',shorts:'pine',bike:'gravel'}],
  ['Yuna','유나',{model:'female',height:168,
    shoulders:22,arms:21,waist:-16,hips:22,thighs:32,calves:31,cheeks:18,nose:12,jaw:12,smile:41,iris:'coffee',
    skin:'lily',build:'sculpt',...styling('female','contour'),paint:'titanium',footwear:'lace'}],
  ['San Kim','김산',{model:'male',height:183,build:'sprint',face:'six',hair:'swell',fringe:'part',tint:'ink',skin:'sand',iris:'coffee',
    shoulders:42,arms:29,waist:-35,hips:-9,thighs:24,calves:17,cheeks:7,jaw:14,smile:21,
    jersey:'eclipse',outfit:'raceKit',visor:'clearView',bike:'aero',paint:'pearl',footwear:'dial'}]
]
const starters=[
  {scene:'stand',angle:2.76,time:.56},
  {scene:'warm',angle:2.26,time:1.125,daylight:true},
  {scene:'road',angle:1.29,time:.18,pitch:.132,watts:335},
  {scene:'portrait',angle:2.58,time:.29,daylight:true},
  {scene:'portrait',angle:3.45,pitch:.117,time:.28,daylight:true},
  {scene:'portrait',angle:2.83,pitch:.05,time:.47,daylight:true}
]
// Keep preview links independent of UI language and card ordering.
export function starterByName(raw){
  const key=raw?.trim().toLowerCase()
  if(!key)return
  const index=featured.findIndex(([name,local])=>
    name.toLowerCase()===key||local===key||name.split(' ')[0].toLowerCase()===key)
  if(index>=0)return catalog(false)[index]
}
export function catalog(korean){
  return featured.map(([name,local,data],i)=>({
    ...recipe(korean?local:name,data,starters[i]),sample:true,
    id:'sample-'+i,thumb:'rider/portrait-'+i+'.webp',strip:'rider/closet-'+i+'.webp'
  }))
}
