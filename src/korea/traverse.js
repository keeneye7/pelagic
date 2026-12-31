// SPDX-License-Identifier: MIT
// Visual stops on the existing edited centreline (metres, not video time).
// A stop chooses an approach, never workout parameters or resistance.
import {stageId} from './course.js'

export const sections=[
  [1,'Ara Waterway','아라자전거길'],
  [2,'Han River','한강'],
  [5,'South Han River','남한강'],
  [12,'Saejae','새재'],
  [13,'Ihwaryeong Pass','이화령'],
  [15,'Sangju to Daegu','낙동강 상류'],
  [21,'Daegu to Busan','낙동강 하류']
]
export const passages=[
  [1,0,'West lock · start','아라서해갑문 출발'],
  [3,7511,'Beneath Seongsu','성수대교 남단'],
  [5,-62,'Neungnae Station','능내역과 빨간 인증부스'],
  [6,6310,'Old railway tunnels','남한강 폐철도 터널'],
  [8,11930,'Yeoju weir crossing','여주보 횡단'],
  [10,2018,'Riverside blooms','남한강 강변 꽃길'],
  [13,-1110,'Climb to the pass','이화령 마지막 오르막'],
  [14,0,'The summit tunnel','이화령 정상 터널'],
  [18,4710,'Nakdong levee','낙동강 둑길'],
  [20,26146,'Gangjeong Goryeong Weir','강정고령보와 강변'],
  [21,2120,'Daegu cycleway','대구의 유도 차로'],
  [23,24724,'Climb to Bakjin','박진고개 오르막'],
  [27,-1000,'Last kilometre to Busan','낙동강하굿둑까지 1 km'],
  [27,-86,'Eulsukdo finish','을숙도 도착 광장']
].map(([n,m,en,ko])=>({n,m,en,ko,id:stageId('cross',n)}))

export function stopAt(index,k){
  const p=passages[k]
  const leg=index.stages.get(p?.id)
  if(!leg)return null
  const start=p.m>=0?p.m:leg.routeLength+p.m
  if(start<0||start>=leg.routeLength)return null
  return {id:p.id,start,point:k}
}
