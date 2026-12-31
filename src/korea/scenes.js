// SPDX-License-Identifier: MIT
import {expedition} from './journey.js'

// The eleven camera stops and casts recovered from sample-rides.js. Distances
// below zero are measured back from the timing line, after axis resampling.
const source=[
  ['Five at Gwanghwamun','광화문에서 만나는 다섯 사람','kr-city-01',2062,180,null,[21,22,11,1,4],true],
  ['Cheers at Heunginjimun','흥인지문과 응원단','kr-city-01',5420,150,['city',0],[3,9,14,15,6],false],
  ['Yeouido on a city bike','여의도 63빌딩과 공공자전거','kr-seoulwest-01',10918,110,['city',18],[4,20,12,13,8],true],
  ['Recumbent ride in Jamsil','잠실의 리컴번트','kr-river-01',14030,170,['low',23],[5,6,14,10,11],true],
  ['Climb to N Seoul Tower','N서울타워 아래 오르막','kr-namsan-01',2940,230,['road',10],[11,1,8,2,7],false],
  ['The club at Bugak Pavilion','북악 팔각정과 동호회','kr-bugak-01',2467,220,null,[12,5,3,4,23],false],
  ['West Sea Lock departure','아라서해갑문 국토종주 출발','kr-cross-01',0,180,null,[0,1,2,3,4],false],
  ['Across the Han','국토종주 한강 구간','kr-cross-03',21340,140,['low',11],[18,14,9,17,6],true],
  ['The last climb to Ihwaryeong','이화령휴게소 직전 오르막','kr-cross-13',16700,220,['road',19],[20,12,10,7,18],false],
  ['The final kilometre to Busan','낙동강하굿둑까지 마지막 1km','kr-cross-27',-1000,150,null,[1,5,11,15,17],false],
  ['Yongduam, Jeju','제주 용두암 출발','kr-jeju-01',0,160,['city',16],[2,3,0,19,9],true]
]
export const scenes=source.map(([en,ko,id,s,watts,pilot,ids,only],i)=>({
  number:String(i+1).padStart(2,'0'),name:[en,ko],id,s,watts,
  pilot:pilot?{role:pilot[0],id:pilot[1]}:{role:'road',id:-1},cast:{ids,only}
}))
export function sceneStart(number,index){
  const scene=scenes.find(item=>item.number===String(number).padStart(2,'0'))
  if(!scene)throw RangeError('Unknown Korea scene')
  const {id,watts,s,pilot,cast}=scene
  const end=index.stages.get(id).routeLength
  return {id,watts,start:s<0?end+s:s,config:expedition({pilot,cast}),scene:scene.number}
}
