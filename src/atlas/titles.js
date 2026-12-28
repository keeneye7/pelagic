// These captions describe scenes in the virtual courses. Stations are not
// street directions and may differ from local names and access rules.
const names={
  nyc:[
    ['Brooklyn waterfront','브루클린 수변'],['The piers','선착장'],['Brooklyn Bridge','브루클린교'],
    ['Between the bridges','두 다리 사이'],['The ramp','진입로'],['Manhattan Bridge','맨해튼교'],['Manhattan approach','맨해튼 방면']
  ],
  seoul:[
    ['Banpo Hangang Park','반포한강공원'],['Jamsu Bridge','잠수교'],['Banpo fountain','반포대교 분수'],
    ['North bank','한강 북단'],['Dongjak Bridge','동작대교'],['Hangang Bridge','한강대교'],
    ['Rail crossing','한강철교'],['Yeouido skyline','여의도 스카이라인'],
    ['Wonhyo Bridge','원효대교'],['Mapo Bridge','마포대교']
  ],
  tokyo:[
    ['Sumida terrace','스미다강 테라스'],['Kuramae','구라마에'],['Umaya Bridge','우마야교'],
    ['Komagata','고마가타'],['Azuma Bridge','아즈마교'],['Tobu crossing','도부 철교'],
    ['Sumida Park','스미다 공원'],['Sakura Bridge','사쿠라교'],['Riverside walk','강변 산책로'],['Shirahige Bridge','시라히게교']
  ],
  zion:[
    ['Temple of Sinawava','시나와바 사원'],['The Organ','오르간 바위'],['Virgin River','버진강'],
    ['Red sandstone','붉은 사암'],['Canyon floor','협곡 바닥'],['The watchtower road','파수꾼 바윗길']
  ],
  yosemite:[
    ['Western bend','서쪽 굽이'],['Southside Drive','사우스사이드 드라이브'],['El Capitan','엘 캐피탄'],
    ['Granite walls','화강암 절벽'],['River meadow','강변 초원'],['Eastern valley','계곡 동편'],
    ['Northside Drive','노스사이드 드라이브'],['Along the Merced','머세드강을 따라']
  ]
}
export const locationTitle=(id,i,ko)=>names[id][i][+ko]
