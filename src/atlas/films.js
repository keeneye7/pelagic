// Each route has its own short playable trailer. Keep it on the same
// resident map on low-memory devices. The full film uses this exact list.
import {shot} from '../takes.js'

function reel(route,rows){
  const shots=rows.map(([s,pov,seconds,speed,t,friend,watts,,,light=0])=>({
    ...shot(route,s,pov,seconds,speed,watts,t,friend),light
  }))
  return {shots,titles:rows.map(row=>row.slice(7,9))}
}
export const films={
  nyc:reel('nyc',[
    [1384,2,5,11,2.4,false,174,'이스트강의 아침','East River light'],
    [2315,1,5,13,3.1,true,205,'브루클린교로','Approaching Brooklyn Bridge'],
    [3279,0,4,11,7.6,false,172,'덤보의 벽돌 창고','DUMBO warehouses'],
    [4705,1,4.5,10,24,true,186,'지하철과 나란히','Beside the subway'],
    [4817,2,5.5,12,1.8,false,183,'맨해튼으로','Into Manhattan']
  ]),
  tokyo:reel('tokyo',[
    [931,2,5,11,1.6,false,176,'강 위의 스카이트리','Skytree over the river'],
    [1889,1,4.5,12,4.8,true,169,'아즈마교 아래로','Under Azuma Bridge'],
    [2141,2,5,10,67,false,179,'철교 위의 전철','Asakusa crossing'],
    [2422,1,5,12,3.7,false,169,'흩날리는 꽃잎','Falling petals'],
    [3211,0,4.5,11,1.8,true,172,'벚나무 길','Blossom avenue',1]
  ]),
  zion:reel('zion',[
    [767,2,5,15,2.9,false,142,'버진강의 물굽이','A bend in the Virgin River'],
    [2556,1,6,17,1.4,true,190,'사암 협곡','Sandstone corridor'],
    [3375,0,4,15,2.7,false,179,'협곡 안쪽의 길','The inner road'],
    [7252,2,5,16,4.2,false,191,'바람이 깎은 바위','Wind-carved rock'],
    [9149,1,4,15,2.1,false,172,'협곡을 나서며','Beyond the narrows']
  ]),
  yosemite:reel('yosemite',[
    [1464,1,4.5,15,1.9,true,181,'브라이덜베일 크리크','Bridalveil Creek'],
    [4583,2,5,13,3.3,false,188,'화강암 성벽','Granite walls'],
    [5356,2,4.5,14,1.6,false,152,'계곡을 내려다보며','The valley opens'],
    [12401,0,4,15,3.9,true,163,'강 위를 건너','River crossing'],
    [18688,1,6,15,1.9,false,201,'머세드강의 굽이','The Merced bends']
  ]),
  seoul:reel('seoul',[
    [1098,1,5,12,3.6,true,186,'잠수교 진입','Under Banpo Bridge'],
    [1361,2,5,11,3.7,false,192,'달빛무지개분수','Moonlight Rainbow Fountain'],
    [4799,0,4.5,13,1.9,false,175,'노을빛 한강','Golden hour'],
    [5705,2,4.5,12,4.6,false,166,'여의도 전망','Yeouido skyline'],
    [8040,2,5,12,2.6,true,177,'해 질 녘 강변','Last light on the Hangang']
  ])
}
export const atlasFilm=Object.values(films).flatMap(reel=>reel.shots)

// Allow a chapter in the field notes to open its exact station. Only
// these authored views are addressable. No speed, power or device state
// is restored, and the rider still starts from the home screen.
export function filmStart(query){
  const route=query.get('route'),choice=query.get('scene')
  if(!Object.hasOwn(films,route)||!(/^[1-9][0-9]?$/.test(choice)))return null
  const index=Number(choice)-1
  const shot=films[route].shots[index]
  if(!shot)return null
  return {mode:route,index,s:shot.s,pov:shot.pov,light:shot.light??0,clock:shot.t}
}
