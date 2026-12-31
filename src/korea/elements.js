// SPDX-License-Identifier: MIT
import {icon} from '../ui.js'
import {asset} from '../assets.js'
import {credit} from './course.js'
import {chooser,pick,views,levels} from './locale.js'

export const button=(key,name,svg='',cls='',active=null,title='')=>
  `<button type="button" data-kr="${key}" class="${cls}"${title?' title="'+title+'" aria-label="'+title+'"':''}${active===null?'':' aria-pressed="'+active+'"'}>${svg?icon(svg):''}${name}</button>`
export const picker=(key,label,pairs,value,cls='')=>`<label class="kr-pick ${cls}"><span>${label}</span>
  <select data-pick="${key}" aria-label="${label}">${pairs.map(([v,text])=>`<option value="${v}"${v===value?' selected':''}>${text}</option>`).join('')}</select></label>`
export const dial=(key,label,range,value,unit='',step=1)=>`<label class="kr-dial"><span>${label}</span><input type="range" aria-label="${label}" data-pick="${key}" min="${range[0]}" max="${range[1]}" value="${value}" step="${step}"><output>${value}</output><small>${unit}</small></label>`
export const credits=ko=>`<div class="kr-attribution"><a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">${credit}</a>
  <a target="_blank" rel="noopener" href="${asset('korea/db/CREDITS.txt')}">${ko?'지형 및 출처':'Terrain & sources'}</a></div>`
export function settings(plan,ko,weather=0){
  const int=arr=>arr.map((pair,i)=>[i,pick(ko,pair)])
  const t=chooser(ko),crowd=int(levels)
  if(plan.cast)crowd.push([4,t('Just five','다섯 명만')])
  const density=plan.cast?.only&&plan.density>0?4:plan.density
  return `<div class="kr-settings">${picker('view',t('Camera','시점'),int(views),plan.view)}
    ${picker('weather',t('Weather','날씨'),int([['Local','현지'],['Dusk','노을'],['Mist','안개'],['Clear','맑음'],['Rain','비']]),weather)}
    ${picker('density',t('Crowd','시민'),crowd,density)}
    ${picker('film',t('Color','색감'),[[true,t('Daylight','자연광')],[false,t('Original','기본')]],plan.film)}</div>`
}
