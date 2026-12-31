import {detailChoice} from './graphics.js'
// Populated by the web entrance only. Native players and direct links
// retain the regular game controller, including their startup sequence.
export const entrance={}
export const routeOrder=[2,13,12,10,11,6,3,14,15,0,1,4,5,7,8,9]
export const routesByGroup={
  all:routeOrder,city:[13,12,11],mountain:[6,14,15,5,7,8,9],sky:[2,3,0,1,4,10]
}
export function wantsMenu(url){
  const {searchParams:q,hash}=new URL(url)
  if(q.get('home')==='1'&&['webgl','webgl2','webgpu'].includes(q.get('renderer')))q.delete('renderer')
  return !hash&&[...q.keys()].every(k=>['lang','theme','home','software'].includes(k)||k.startsWith('utm_'))
}
export function entrySettings(data,lang,reduced){
  const stored=data&&typeof data==='object'?data:{}
  return {
    language:['ko','en'].includes(lang)?lang:stored.language==='ko'?'ko':'en',
    quality:Number.isInteger(stored.quality)&&stored.quality>=0&&stored.quality<=4?stored.quality:4,
    detail:detailChoice(stored.detail),
    relight:stored.relight!==false,reduced:typeof stored.reduced==='boolean'?stored.reduced:reduced,
    sound:stored.sound!==false
  }
}
export function firstWorld(intent,i){
  // The workshop and the Korea chooser don't need Atlas terrain or the
  // seven-leg touring bundle. Keep the requested route in the menu.
  return ['go','preview','team','routes','device'].includes(intent)?i:0
}
