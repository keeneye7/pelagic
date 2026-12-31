// SPDX-License-Identifier: MIT
import {smooth,mix} from '../../route.js'
import {waterSide,built} from './roadside.js'
import {pavementWeight} from './seongsu.js'

// Six properties in linear space. These are art directions for sections
// of the existing game map, not inferred vegetation surveys.
function climate(bed,patina,wood,bank,glow,veil){
  return Object.freeze({bed,patina,wood,bank,glow,veil})
}
export const environments=Object.freeze({
  canal:climate(.42,.41,.39,.08,.18,.42),
  han:climate(.34,.33,.39,.04,.09,.24),
  city:climate(.46,.61,.27,.01,.13,.18),
  reservoir:climate(.68,.55,.79,.53,.61,.61),
  valley:climate(.72,.65,.8,.49,.69,.63),
  orchard:climate(.71,.63,.59,.32,.53,.58),
  pass:climate(.94,.91,.98,1,1,1),
  foothill:climate(.81,.76,.79,.77,.84,.81),
  levee:climate(.55,.47,.42,.12,.37,.46),
  marsh:climate(.56,.42,.52,.17,.41,.51),
  estuary:climate(.44,.42,.32,.08,.22,.57),
  coast:climate(.66,.66,.35,.31,.55,.38),
  basalt:climate(.81,.71,.32,.28,.48,.32),
  park:climate(.64,.51,.79,.38,.57,.48)
})
export const crossLandscape=Object.freeze([
  null,'canal','han','han','reservoir','reservoir','reservoir',
  'valley','levee','levee','valley','valley','orchard','pass','pass',
  'orchard','marsh','levee','levee','levee','marsh','marsh','foothill',
  'foothill','foothill','marsh','marsh','estuary'
])
const regions={
  city:'city',river:'han',seoulwest:'han',bugak:'park',namsan:'park',
  bukhan:'reservoir',geum:'levee',yeongsan:'marsh',seomjin:'valley',ocheon:'orchard',
  jeju:'basalt',gangwon:'coast',gyeongbuk:'coast',daegwal:'pass',misi:'pass',
  hangye:'pass',jungmi:'foothill'
}
export function landscapeName(region,n){
  return region==='cross'?crossLandscape[n]:regions[region]
}

// The crest sits on a file boundary. Both faces see the same sunlight,
// even though their local station values jump from 17631 m back to 0 m.
export function saddleWeight(route,s){
  if(route.mode==='kr-cross-13')return smooth(route.length-6150,route.length-3350,s)
  if(route.mode==='kr-cross-14')return 1-smooth(3640,5740,s)
  return 0
}
export function landProfile(ctx){
  const {region,doc,route}=ctx
  const name=landscapeName(region,doc.info.n)
  const params=environments[name]
  if(!params||!ctx.art?.wayside)return null
  const ihwa=region==='cross'&&name==='pass'
  // Prevent an alpine look spilling down into Mungyeong and its station.
  const settle=ihwa?(s=>1-saddleWeight(route,s)):()=>0
  const daylight=s=>mix(params.glow,.52,settle(s))*(1-pavementWeight(route,s))
  return {name,...params,ihwa,settle,daylight}
}

// Border material depends on the mapped *side* of the road. On a causeway
// or at a tunnel both sides return zero. No projected leaves over water.
export function soilAmount(land,tag,walk){
  if(walk||waterSide(tag)||built(tag))return 0
  if(tag==='rock'||tag==='sand')return .08
  if(tag==='forest')return .67+.33*land.wood
  if(tag==='park')return .37
  if(tag==='farm')return .19
  return land.name==='pass'?.48:land.wood*.41
}
export function roadMix(ctx,r,row,span){
  const {land,route}=ctx
  const reserved=pavementWeight(route,r.s)
  const bed=mix(land.bed,.64,land.settle(r.s))*(1-reserved)
  const strength=span?0:(1-reserved)*(1-.64*land.settle(r.s))
  return [bed,strength*soilAmount(land,row.left,row.walk&1),
    strength*soilAmount(land,row.right,row.walk&2),
    strength*saddleWeight(route,r.s)]
}
