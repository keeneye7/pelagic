// One shot list for live preview and frame-by-frame export. Stations are
// local to each course. Initial velocities apply only to camera demonstrations.
export const shot=(route,s,pov,seconds,speed=16,watts=187,t=1.1,companion=true,hold=false)=>({route,s,pov,seconds,speed,watts,t,companion,hold})
export const powder=shot('powder',7178,1,8.5,14)
export const surf=shot('surf',765,2,6,15,164,1.75,false)
export const orbit=shot('surf',765,2,32,15,187,.2,false)
export const tide=shot('surf',765,2,9,0,0,1.,false,true)
export const coast=shot('voyage',99,0,5.5,17,186)
export const pass=[
  shot('bernard',490,1,5,17,201,2.81),
  shot('bernard',673,1,9.5,19,66,1.42),
  shot('bernard',3925,1,6,14,0,2.71),
  shot('bernard',6528,1,7,20,112,3.1),
  shot('bernard',7880,0,3.5,19,0,3.42)
]
export const water=[
  shot('voyage',10752,0,6,16,198,2.41,false),
  {...shot('surf',698,0,6,15,178,1.29,false),light:1},
  {...shot('surf',910,2,5.5,16,174,.91,false),light:2}
]
export const flight=[
  shot('voyage',16709,0,7.,18,234,2,false),
  shot('voyage',17321,0,6.,20,167,2.34),
  {...shot('voyage',19600,2,4.5,19,167,2.,false),light:3},
  shot('voyage',24563,0,6,21,214,2.4)
]
export const tour=[
  powder, ...pass,
  shot('winter',4660,0,3.,16,129),
  shot('freeride',448,0,4.5,17,183),
  shot('snowpark',1662,1,5.,19,182),
  coast,
  {...shot('voyage',707,1,4.5,14,165),light:1},
  ...water,{...orbit,seconds:17},...flight
]

// Each start marker points to an ordinary ride. No effort samples, speed,
// airtime, points, timing, device state or AI weights are kept from the take.
export function marker(ride,pov,clock){
  return {mode:ride.mode,s:ride.s,light:ride.skyMode,pov,clock}
}
export function atMarker(ride,place){
  if(!place||place.mode!==ride.mode)return ride
  ride.seek(place.s)
  ride.skyMode=place.light
  ride.startView=place.pov
  return ride
}

export const titles=[
  ['베르비에의 가루눈','Powder at Verbier'],
  ['그랑 생베르나르','Grand St Bernard'],
  ['돌기둥 헤어핀','Stone marker hairpin'],
  ['전나무 숲의 급회전','Fir forest switchback'],
  ['산골 마을에서 갤러리로','Village to gallery'],
  ['빛이 드는 회랑','Sunlit gallery'],
  ['한겨울의 알프스','Alpine winter'],
  ['능선 점프','Ridgeline jump'],
  ['글레이셔 파크','Glacier park'],
  ['화산섬 내리막','Volcanic descent'],
  ['노을빛 다리','Sunset bridge'],
  ['해안에서 바다로','Into the ocean'],
  ['노을 속 배럴','Sunset barrel'],
  ['해무 속 파도','Waves in the mist'],
  ['파도의 안쪽','Inside the wave'],
  ['수면 위 이륙','Ocean takeoff'],
  ['구름 사이로','Through the clouds'],
  ['하늘 위의 일몰','Above the clouds'],
  ['하늘 정원에 착륙','Landing on the ridge']
]
export const duration=tour.reduce((t,c)=>t+c.seconds,0)
export function position(index,time){
  const start=tour.slice(0,index).reduce((t,c)=>t+c.seconds,0)
  return start+Math.min(tour[index].seconds,Math.max(0,time))
}
export function setupTake(ride,g,clip){
  g.pov=clip.pov
  g.clock=clip.t
  g.companion=ride.companion=clip.companion
  ride.collect=g.effects.collect=false
  ride.assist=true
  ride.reference=165
  ride.speed=clip.speed
  ride.seek(clip.s)
  ride.skyMode=clip.light||0
  ride.watts=clip.watts
  ride.rpm=clip.watts?80:0
  ride.launched=clip.speed>0
  ride.guide.speed=clip.speed
  ride.crank=1.1
}
