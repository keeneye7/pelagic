import {copyStudy} from './openStudio/look.js'
// Dimensions in metres. These numbers describe the avatar and its contact
// points. They never enter the power, drag or trainer-control calculations.
export const riderKey='pelagic.rider.v1'
export const minHeight=150,maxHeight=205
// Unitless offsets from the chosen build or identity, in [-100, 100].
// Shape keys stay flat so cards can transfer either set independently.
export const bodyForm=['shoulders','arms','waist','hips','thighs','calves']
export const headForm=['cheeks','jaw','nose','smile']
export const formKeys=[...bodyForm,...headForm]
export const irises={nativeIris:null,coffee:0x61372a,amberEye:0x9b6735,hazelEye:0x6d7850,slateEye:0x57768c}
export const neutralForm=Object.freeze({iris:'nativeIris',...Object.fromEntries(formKeys.map(k=>[k,0]))})
export const defaults=Object.freeze({
  ...neutralForm,
  model:'male',height:178,face:'one',build:'race',skin:'honey',hair:'signature',fringe:'part',tint:'umber',helmetHair:'sameHair',
  jewel:'plain',visor:'autoLens',outfit:'raceKit',snowWear:'warmShell',jersey:'lagoon',shorts:'matching',inseam:'autoLength',footwear:'dial',bike:'aero',mtb:'linkage',pavement:'roadPaved',paint:'flare'
})
export const tones={lily:0xf1d1cb,porcelain:0xffd6b8,rose:0xe9c4b1,sand:0xebb08c,honey:0xcf8d66,umber:0xaa6846,cocoa:0x80482e,ebony:0x532f23}
export const tints={espresso:0x3f3335,ink:0x24202a,umber:0x563328,copper:0xb85a30,gold:0xe8bf8d,silver:0xe2dfdc}
// Jersey, side panel, signal and lettering. The same accents continue
// onto the helmet, sleeve cuffs, leg grippers and weatherproof shells.
export const kits={
  onyx:[0x29242d,0x19161e,0xbcb5b7,0xfff9f4],
  mist:[0x9b9ba8,0x858695,0xe4e3df,0x293242],
  lagoon:[0x0c888b,0x104253,0xbffa59,0xfff7e6],
  ember:[0xf45326,0x992d24,0xffdc72,0xfff3db],
  glacier:[0xeef5f4,0xafc6d0,0x148785,0x142938],
  azalea:[0xc83465,0x782446,0xffb996,0xfff2e7],
  iris:[0x7769d9,0x382b77,0x9bffef,0xf8f4ff],
  solar:[0xf9be2b,0xd9791c,0x362e35,0x282133],
  midnight:[0x26394c,0x141f2d,0xf96534,0xfff7e8],
  eclipse:[0x243454,0x111726,0x7ee8ff,0xf1f5ff],
  tide:[0x087c86,0x10263b,0x84f8de,0xfcfbef],
  coral:[0xed5941,0x621d38,0xffba70,0xfff9e6]
}
// The default follows the selected top. Independent dyes remain available
// when the cut or jersey changes.
export const shortDyes={matching:0x243544,graphite:0x252630,merlot:0x6e2342,marine:0x254b77,
  pine:0x175449,violet:0x503876,stone:0x766c64}
export const hemlines={shortCut:-.193,midCut:-.249,bibCut:-.338}
export const hem=p=>hemlines[p.inseam]??(p.outfit==='contour'?-.217:p.outfit==='hardtop'?-.197:p.outfit==='duo'?-.221:p.outfit==='tank'?-.195:p.outfit==='noir'?-.17:-.338)
// Frame base, highlight, secondary finish.
export const paints={
  flare:[0xfc4c26,0xffab43,0x391e20],reef:[0x00b7ac,0x91ffe5,0x143537],
  pearl:[0xe2e9ed,0xffffff,0x22313e],titanium:[0xb19676,0xffe6b1,0x28232d],
  cobalt:[0x376ae3,0x9ac6ff,0xeef7ff],orchid:[0xb35bc7,0xfdbfea,0xfff3e9],
  carbon:[0x20242e,0x647180,0xe0eee7]
}
export const choices={
  iris:Object.keys(irises),
  model:['male','female'],face:['one','two','three','four','five','six'],build:['climb','race','sprint','sculpt'],hair:['signature','crop','tail','braid','knot','bob','long','half','twins','sideTail','wave','cascade','swell'],
  helmetHair:['sameHair','tie','plait','bun'],fringe:['part','swept','slick'],skin:Object.keys(tones),tint:Object.keys(tints),jersey:Object.keys(kits),
  jewel:['plain','drop','golden'],visor:['autoLens','clearView','shade'],
  snowWear:['warmShell','sameKit'],outfit:['raceKit','duo','tank','contour','hardtop','noir'],shorts:Object.keys(shortDyes),inseam:['autoLength',...Object.keys(hemlines)],
  footwear:['dial','lace','strap'],bike:['aero','summit','gravel','arch'],mtb:['hardtail','linkage','coil'],pavement:['roadPaved','mtbPaved'],paint:Object.keys(paints)
}
// Resolve a cold-weather layer without changing the rider card. The
// original cut and jewellery return on the first warm segment.
export function layersFor(p,terrain){
  if(terrain==='powder'||terrain==='thermal'||terrain==='snowTrail'){
    if(p.snowWear==='sameKit')return {layer:0,fit:p}
    return {layer:2,fit:{...p,outfit:'raceKit',jewel:'plain'}}
  }
  return {layer:terrain==='trail'&&p.outfit==='raceKit'?1:0,fit:p}
}
// These are suggestions. A look never changes stature, physique, model,
// skin tone or the bike when tried from inside the studio.
export function styling(model,outfit){
  const female=model==='female'
  const base={jewel:'plain',shorts:'matching',inseam:'autoLength',outfit,tint:'ink',fringe:'part',hair:'signature'}
  if(outfit==='hardtop'||outfit==='contour')return {...base,jersey:'onyx',face:'five',hair:female?'wave':'crop',tint:'espresso',fringe:'swept'}
  if(outfit==='noir')return {...base,jewel:female?'drop':'plain',jersey:'onyx',face:'five',hair:female?'wave':'crop',tint:'espresso',fringe:'swept'}
  if(outfit==='tank')return {...base,jersey:'mist',face:'four',hair:female?'knot':'crop',fringe:'slick'}
  if(outfit==='duo')return {...base,jersey:'iris',face:'one'}
  return {...base,outfit:'raceKit',jersey:'midnight',face:'two',hair:female?'braid':'crop',tint:'umber'}
}
export function profile(raw){
  const p={...defaults}
  for(const [key,allowed] of Object.entries(choices))if(allowed.includes(raw?.[key]))p[key]=raw[key]
  for(const key of formKeys)if(Number.isFinite(raw?.[key]))p[key]=Math.round(Math.max(-100,Math.min(100,raw[key])))||0
  if(Number.isFinite(raw?.height))p.height=Math.min(maxHeight,Math.max(minHeight,Math.round(raw.height)))
  copyStudy(p,raw)
  return p
}
// Studio, snow and transforming routes explicitly select their chassis.
// A paved road can use either family, independent of its world axes.
export const cityShell=outfit=>['noir','hardtop','contour'].includes(outfit)
export const usesRoadBike=(sample,p)=>sample.paved?p?.pavement!=='mtbPaved':!!sample.alpine
export function storedRider(){
  try{
    const raw=JSON.parse(localStorage.getItem(riderKey))
    if(raw&&typeof raw==='object'&&!Array.isArray(raw))return profile(raw)
  }catch{}
  return null
}
export function readRider(initial){
  return storedRider()??profile(initial)
}
export function saveRider(p){
  try{localStorage.setItem(riderKey,JSON.stringify(profile(p)));return true}
  catch{return false}
}
export const haircut=p=>p.hair==='signature'?(p.model==='female'?'tail':'crop'):p.hair
// Keep the off-bike cut as the source. Short cuts ignore the stored tie
// until the rider chooses long hair again.
export const canTie=p=>!['crop','bob','swell'].includes(haircut(p))
export function helmetStyle(p){
  const style=haircut(p)
  if(!canTie(p))return style
  if(p.helmetHair==='tie')return ['wave','cascade'].includes(style)?'cascade':'tail'
  if(p.helmetHair==='plait')return 'braid'
  if(p.helmetHair==='bun')return 'knot'
  return style
}
export const cssColor=c=>'#'+c.toString(16).padStart(6,'0')
export function dimensions(p){
  const female=p.model==='female',size=p.height/178-1
  const sculpt=p.build==='sculpt'
  const power=p.build==='climb'?-1:p.build==='sprint'?1:0
  const long=1+size*1.085+(female?.016:0)
  const girth=1+size*.61
  const chest=1+size*.89-(female?.027:0)
  const arm=(1+size*.96)*(female?.976:1)
  const lift=.79*(long-1)
  return {
    female,power,long,chest,girth,sculpt,
    head:(female?.961:1)*(sculpt?.974:1)*(1+size*.32),
    thigh:.436*long,shin:.443*long,humerus:.323*arm,radius:.293*arm,
    shoulder:(female?.154:.196)*(1+.036*power)*girth,
    socket:(female?.093:.082)*girth,
    armWidth:(female?.842:1.027)*(sculpt?.951:1)*(1+.085*power)*girth,
    quad:(female?.989:1.033)*(sculpt?.965:1)*(1+.07*power)*girth,
    calf:(female?.894:1.038)*(sculpt?.929:1)*(1+.049*power)*girth,
    shoe:1+size*.61-(female?.064:0)-(sculpt?.033:0),
    lift,setback:.19*lift-(female?.011:0)
  }
}

// Place the cleat exactly at the pedal spindle even when the ankle rolls.
export function pedal(crank,side,shoe,rise=0,arm=.17){
  const phase=crank+(side>0?Math.PI:0)
  // Raise the heel during the loaded part of a standing stroke.
  // Recompute the complete ankle offset about the locked cleat.
  const pitch=.11*Math.cos(phase)-.063-rise*(.139-.097*Math.sin(phase-.32))
  const s=Math.sin(pitch),c=Math.cos(pitch)
  return {
    phase,pitch,x:side*.116,
    y:.321+arm*Math.sin(phase)+shoe*(.075*c-.069*s),
    z:.094+arm*Math.cos(phase)+shoe*(.075*s+.069*c)
  }
}
// Constrain the hip to the intersection of two leg-reach spheres. Soften
// the last centimetres to keep a loaded knee moving through bottom centre.
export function limitHip(hip,ankles,fit){
  let height=Infinity
  for(const a of ankles){
    const dx=hip.x+Math.sign(a.x)*fit.socket-a.x,dz=hip.z-a.z
    const reach=(fit.thigh+fit.shin)*.976
    height=Math.min(height,a.y+Math.sqrt(Math.max(0,reach*reach-dx*dx-dz*dz)))
  }
  const blend=Math.max(0,.038-Math.abs(height-hip.y))
  return Math.min(height,hip.y)-blend*blend/.152
}

// A reaching shoulder blade translates around the rib cage. Ease into
// protraction before the two arm bones line up, including when the bike
// banks underneath a taller rider. The hand stays on the grip.
export function reachBar(shoulder,wrist,fit){
  const dx=wrist.x-shoulder.x,dy=wrist.y-shoulder.y,dz=wrist.z-shoulder.z
  const distance=Math.hypot(dx,dy,dz)
  const max=.976*(fit.humerus+fit.radius)
  const span=.024
  if(distance<=max-span)return shoulder
  const edge=Math.max(0,span-Math.abs(distance-max))
  const move=(Math.max(0,distance-max)+edge*edge/(4*span))/distance
  shoulder.x+=move*dx
  shoulder.y+=move*dy
  shoulder.z+=move*dz
  return shoulder
}
