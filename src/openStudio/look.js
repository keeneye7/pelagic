// Open Studio 3 material studies. Keep these optional on v1 rider cards.
export const studies=Object.freeze({
  marl:{hair:'knot',fringe:'slick',jersey:'mist',fullness:75,support:44,round:true,lag:.041},
  satin:{hair:'cascade',fringe:'swept',jersey:'mist',fullness:90,support:40,round:true,lag:.029},
  drape:{hair:'cascade',fringe:'swept',jersey:'onyx',fullness:76,support:44,round:false,lag:.059},
  fitted:{fullness:75,support:50,round:false,lag:.012}
})
export const studyKeys=['studioFabric','studioFullness','studioSupport','studioRound','studioDynamic']
export const studioRig=p=>p.model==='female'&&p.face==='five'&&p.build==='sculpt'

export function copyStudy(p,raw){
  if(!studioRig(p)||p.outfit!=='contour'||typeof raw?.studioFabric!=='string'||!Object.hasOwn(studies,raw.studioFabric))return
  p.studioFabric=raw.studioFabric
  for(const k of ['studioFullness','studioSupport']){
    if(Number.isFinite(raw[k])&&raw[k]>=0&&raw[k]<=100)p[k]=raw[k]
  }
  for(const k of ['studioRound','studioDynamic'])if(typeof raw[k]==='boolean')p[k]=raw[k]
}

export function isYuna(p){
  // Recognise the existing card independently of clothing and team colours.
  return studioRig(p)&&
    (Object.hasOwn(studies,p.studioFabric)||(p.cheeks===18&&p.jaw===12&&p.nose===12&&p.smile===41))
}

export function studyFor(p){
  if(!isYuna(p))return null
  // Preserve the original neckline on existing cards. Only the Contour
  // pattern has a corresponding studio textile.
  if(p.outfit!=='contour'||!Object.hasOwn(studies,p.studioFabric))return studies.drape
  const base=studies[p.studioFabric]
  return {...base,fullness:p.studioFullness??base.fullness,support:p.studioSupport??base.support,
    round:p.studioRound??base.round,dynamic:p.studioDynamic??true}
}
