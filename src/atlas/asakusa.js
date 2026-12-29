// SPDX-License-Identifier: MIT
// Hand-placed riverside details on the west bank of the Sumida.
// The lots and waterline come from the map. The businesses, boats, lighting
// and terrace arrangements are original scenery for the festival ride.
import {springPaving} from './hanami.js'
import {sampleBanks} from './banksSample.js'

const pair = [-1, 1]
const tau = 2 * Math.PI
const charcoal = 0x352e29, soot = 0x282729, steel = 0x625f5c, brass = 0xb89259
const cedar = 0x905f3d, oak = 0xb08354, ash = 0xc3b59c, snow = 0xe4dfd1
const lacquer = 0x623a2b, iron = 0x4b5150, claret = 0x963127
const paper = 0xffca85, red = 0xcb3a22, jade = 0x386355, indigo = 0x26405a
const light = 'light', stone = 'stone', metal = 'metal', dark = 'dark'
const mix = (a, b, f) => a + (b - a) * f
const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0])

// Local x follows the street or the surveyed facade. Local y faces the river.
function frame(k, [e, n, h], yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const p = (x, y, z = 0) => [e + c*x + s*y, n + s*x - c*y, h + z]
  const box = (x, y, z, w, l, d, col, kind = stone) =>
    k.box(p(x, y, z), [w, l, d], col, yaw, kind)
  const face = (a, b, d, f, col, kind) =>
    k.face(p(...a), p(...b), p(...d), f && p(...f), col, kind)
  const beam = (a, b, w, d, col, kind) => k.beam(p(...a), p(...b), w, d, col, kind)
  const tube = (a, b, r, col, sides, top, kind) => k.tube(p(...a), p(...b), r, col, sides, top, kind)
  const pane = (x, y, z, w, d, col, kind) =>
    face([x-w/2,y,z], [x+w/2,y,z], [x+w/2,y,z+d], [x-w/2,y,z+d], col, kind)
  return {k, p, c, s, yaw, box, face, beam, tube, pane}
}

// Keep the footprints in a small spatial index for grass and pedestrians.
function footprints() {
  const grid = new Map()
  const cell = x => Math.floor(x / 16)
  function mark(f, x, y, w, d) {
    const [e, n] = f.p(x,y), a = w/2, b = d/2
    const rec = {e, n, a, b, c:f.c, s:f.s}
    const u = a*Math.abs(f.c) + b*Math.abs(f.s), v = a*Math.abs(f.s) + b*Math.abs(f.c)
    for (let i = cell(e-u); i <= cell(e+u); i++) {
      for (let j = cell(n-v); j <= cell(n+v); j++) {
        const key = i*65536 + j
        if (!grid.has(key)) grid.set(key, [])
        grid.get(key).push(rec)
      }
    }
  }
  function occupied(e, n, pad = 0) {
    for (let i = cell(e-pad); i <= cell(e+pad); i++) {
      for (let j = cell(n-pad); j <= cell(n+pad); j++) {
        const spots = grid.get(i*65536 + j)
        if (!spots) continue
        for (const q of spots) {
          const x = e-q.e, y = n-q.n
          if (Math.abs(x*q.c+y*q.s) <= q.a+pad && Math.abs(x*q.s-y*q.c) <= q.b+pad) return true
        }
      }
    }
    return false
  }
  return {mark, occupied}
}

// Paper bellies flare between two dark necks. A thin dyed band catches
// low-angle light through the blossom canopy.
function lantern(k, [e, n, h], scale, cream = false, spring = false) {
  const r = .187 * scale
  const ring = (w, z) => Array.from({length:7}, (_, i) =>
    [e+r*w*Math.cos(i*tau/7), n+r*w*Math.sin(i*tau/7), h+r*z])
  const shade = cream ? 0xde9454 : spring ? 0xaf2632 : 0xb82a1c
  const lit = cream ? 0xefac67 : spring ? 0xec6673 : 0xe74522
  let lower = ring(.54, -1.52)
  const folds = spring ? [[.55,-1.22,soot],[.83,-1.06,shade],
    [.99,-.76,lit],[1,-.67,shade],[1,-.61,snow],[1,.54,lit],
    [1,.61,snow],[.99,.73,shade],[.83,1.02,lit],[.56,1.13,shade],[.56,1.48,soot]]
    : [[.54,-1.19,soot],[.94,-.81,shade],[1,.58,lit],
      [.97,.68,shade],[.56,1.14,lit],[.56,1.48,soot]]
  for (const [w, z, col] of folds) {
    const upper = ring(w,z)
    for (let i = 0; i < 7; i++) {
      const j = (i+1)%7
      k.face(lower[i],lower[j],upper[j],upper[i],col,col === soot ? dark : light)
    }
    lower = upper
  }
  k.face(lower[0],lower[1],lower[2],lower[3],soot,dark)
  k.face(lower[0],lower[3],lower[4],lower[5],soot,dark)
  k.face(lower[0],lower[5],lower[6],null,soot,dark)
}

// Curated PLATEAU lot and CCW edge indices. Each added front is narrower
// than its support wall. Blank entries have no business on the ground floor.
const fronts = [
  [1173,2,1], [679,1,3,'和 紙'], [866,8], [948,0,4], [845,1],
  [888,4,2,'焙 煎'], [1517,3,3], [1385,1,1,'そ ば'],
  [819,4,4], [970,4,2], [1035,4], [1162,10],
  [1280,5,1], [932,1], [1113,3,2], [986,5,3,'陶 器'],
  [1556,1], [1373,4,4], [887,5,1], [2210,3,4],
  [3250,0], [2027,1,3], [3257,1,4], [1986,23], [2970,7,2,'珈 琲'],
  [2816,0,1,'甘 味'], [2417,4,4], [2074,1],
  [2614,1], [2460,1,3], [2352,1,2], [3351,3,4], [2758,2,1],
  [2732,4], [1947,1,3], [2673,1,4], [2876,3],
  [2227,3,2], [2183,1], [2690,6,4], [2790,1,3],
  [2660,3,1,'御 食 事'], [2893,3], [2938,0,4], [3287,1,2], [2308,3],
  [4313,0,1], [3600,1,4], [3618,3], [3568,1,2],
  [3701,3,1,'おでん'], [3521,6,3,'扇 子'], [3876,1,4], [4054,1,2],
  [3938,1], [3714,1,1], [3695,0,2], [5046,3,2,'茶 屋'],
  [5813,7], [7157,9,1], [6666,12], [6843,2,4], [5637,8],
  [5868,9,2], [7233,2], [6252,1], [6665,4,2], [8098,1,4],
  [7416,0], [7366,5], [7366,7], [7533,1,3], [7480,1,1], [7531,3,4]
]

function apartments(f, w, top, start, seed) {
  const {k,p,box,pane,beam} = f
  const tone = [0xb7aa98,0x998b7d,0xccc5b6,0xb7b6b2,0xd5bba3][seed%5]
  const floors = Math.round((top-start) / 3.13)
  if (floors < 1) return
  const rise = (top-start) / floors
  const n = Math.min(floors, 11)
  const a = w/2
  const rail = seed%2 ? 0x767471 : 0x584e45
  const bays = Math.max(1, Math.round(w/4.35))
  const step = w / bays, z1 = start+n*rise
  k.facade(p(-a,.085,start),p(a,.085,start),p(a,.085,z1),p(-a,.085,z1),
    0x867d72,{style:3,bay:step/2,floor:rise})
  for (let i = 0; i <= bays; i++) {
    const x = i*step-a
    const deep = i === 0 || i === bays || (i+seed)%3 === 0
    box(x,deep?.571:.29,(start+z1)/2,.162,deep?1.16:.65,z1-start,tone)
  }
  const canopy = seed%4
  for (let j = 0; j < n; j++) {
    const z = start+j*rise
    box(0,.594,z,w+.243,1.236,.209,tone)
    pane(0,1.217,z-.091,w+.241,.064,0x68615a)
    if (canopy === 0) {
      box(0,1.119,z+.564,w,.168,1.015,tone)
      pane(0,1.207,z+.117,w,.107,0x847d71)
    } else {
      const glass = canopy === 2 || (seed+j)%7 === 0
      const col = glass ? ((seed+j)%2 ? 0x617477 : 0x465a61) : tone
      pane(0,1.102,z+.133,w,.848,col,glass?'glass':stone)
      box(0,1.116,z+1.088,w+.104,.067,.062,rail,metal)
      for (let i = 0; i < 2*bays; i++) {
        const x = (i+.5)*step/2-a
        pane(x,1.116,z+.089,.045,1.021,rail,metal)
      }
    }
    if (j > 4 || (seed+j)%3 !== 1) continue
    const x = ((seed+j)%bays+.35)*step-a
    box(x,.403,z+rise-.49,.873,.546,.586,0xafa99c,metal)
    for (let i = 0; i < 5; i++) pane(x,.68,z+rise-.693+.087*i,.742,.047,iron,metal)
    beam([x+.36,.258,z+rise-.49],[x+.76,.17,z+rise-.21],.058,.052,steel)
  }
  box(0,.588,z1-.09,w+.29,1.39,.192,ash)
  box(a+.15,.191,(z1+start)/2,.116,.103,z1-start,rail,metal)
}

// A short broken line of eaves, aprons, split noren and display cases. Most
// details face out along the water. Projecting signs also face the rider.
function storefront(f, w, type, sign, seed) {
  const {k,p,c,s,box,beam,tube,pane,face} = f
  const a = w/2, dining = type === 1, cafe = type === 2
  const wood = dining ? lacquer : cafe ? charcoal : 0x73543b
  const fabric = dining ? [indigo,0x863326,0x514239][seed%3] :
    cafe ? [jade,0x3a515a,0x992e27,0xb59d72][seed%4] : [0xa3654b,0x766a40,0x37445b][seed%3]
  const count = Math.max(3, Math.round(w/1.44)), step = (w-.16)/count
  const door = seed%2 ? 1 : count-2
  const dx = step*(door+.5)-a+.08
  const warm = cafe ? 0x775639 : 0x855738
  box(0,.134,1.655,w,.315,3.31,wood,dark)
  pane(0,.30,.106,w-.2,2.464,cafe?0x31464a:0x221d1b,'glass')
  for (let i = 0; i <= count; i++) {
    const x = step*i-a+.08
    box(x,.358,1.315,.097,.162,2.63,wood)
    if (i === count) break
    const u = x+step*.5
    if (i === door) {
      pane(u,.316,.094,step-.147,2.03,0x2c2521)
      box(u+.38*step,.388,.958,.04,.055,.422,brass,metal)
      box(u,.37,.111,step-.075,.11,.134,oak)
      continue
    }
    pane(u,.327,1.77,step-.172,.459,(i+seed)%4 ? warm : 0x644936,light)
    pane(u,.331,.39,step-.093,.588,!cafe && (i+seed)%3 ? 0x7e5534:0x4e473f)
    if (!cafe) {
      for (let j = -2; j <= 2; j++) pane(u+j*step/6,.349,.19,.04,2.298,wood)
    } else {
      box(u,.593,.93,step-.13,.557,.09,cedar)
      box(u+.111,.592,1.062,.177,.151,.181,ash)
      pane(u,.348,.117,step-.118,.527,charcoal)
    }
  }
  for (const z of [.356,1.715,2.221,2.517]) box(0,.375,z,w,.134,.067,wood)
  box(0,.48,2.512,w+.14,.897,.16,wood)
  box(0,.697,2.405,w-.17,.048,.042,paper,light)
  if (cafe) {
    // A shallow scalloped sunshade on cantilever frames.
    const panels = Math.ceil(w/.731)
    for (let i = 0; i < panels; i++) {
      const x = w*i/panels-a, y = x+w/panels
      const col = seed%3 === 1 && i%2 ? 0xd9caa6 : fabric
      face([x,.24,3.187],[y,.24,3.187],[y,1.475,2.753],[x,1.475,2.753],col)
      face([x,1.475,2.753],[y,1.475,2.753],[y,1.487,2.591],[x,1.487,2.591],col)
      face([x,1.487,2.591],[y,1.487,2.591],[(x+y)/2,1.49,2.522],null,col)
    }
    for (const x of [.16-a,0,a-.16]) beam([x,.29,2.28],[x,1.457,2.735],.046,.045,steel)
  } else {
    // Eave tiles, ridge cap, warm paper light behind the split curtains.
    beam([0,.167,3.154],[0,1.32,2.761],w+.237,.106,0x494647,stone)
    const tiles = Math.ceil(w/.16)
    for (let i = 0; i <= tiles; i++) {
      const x = (w+.158)*i/tiles-a-.079
      face([x-.038,1.34,2.679],[x+.038,1.34,2.679],[x+.023,1.326,2.806],[x-.023,1.326,2.806],steel)
    }
    box(0,1.299,2.622,w+.217,.152,.134,wood)
    const span = step*2.14, panels = dining ? 5 : 3
    beam([dx-span*.56,.709,2.298],[dx+span*.56,.709,2.298],.056,.042,oak)
    for (let i = 0; i < panels; i++) {
      const x = dx+span*(i/panels-.5)+.012, y = x+span/panels-.024
      const drop = 1.658+.041*Math.sin(i+seed)
      const fold = .73+.052*Math.cos(i*2.3+seed)
      face([x,.727,2.301],[y,.727,2.301],[y+.029,fold,drop+.028],[x+.004,fold,drop],fabric)
      face([x+.004,fold,drop],[y+.029,fold,drop+.028],[y+.027,fold,drop-.009],[x+.005,fold,drop-.037],ash)
    }
    for (const e of pair) {
      const x = e*(a-.37)
      beam([x,1.002,2.581],[x,1.002,2.318],.017,.017,soot)
      lantern(k,p(x,1.002,2.051),1.05,!dining)
    }
  }
  if (sign) {
    const x = -.216-a
    beam([x,.416,2.705],[x+.519,.416,2.705],.098,.141,wood,stone)
    box(x,.972,2.996,.143,1.642,.659,fabric)
    k.label(sign,p(x-.079,.972,2.996),[-c,-s],1.581,.62,snow,fabric)
    box(x,1.589,3.365,.07,.267,.09,paper,light)
    box(x,.422,2.754,.138,.23,.704,wood)
  }
  // Timber display case and several hand-thrown bowls.
  if (type === 3 || dining) {
    const x = (seed%2 ? .46 : -.46)*a
    const len = Math.min(2.7,w*.376)
    box(x,.704,.413,len,.632,.793,wood)
    box(x,.738,.844,len+.12,.68,.082,oak)
    for (let i = 0; i < 5; i++) {
      const u = x+len*(i-2)/5.16, h = .992+.055*((i+seed)%3)
      const col = [0xb5b9a6,0x766350,0xd8ccc2,0x436070][(i+seed)%4]
      tube([u,.816,.884],[u,.816,h],.069,col,6,.109,stone)
      tube([u,.816,h],[u,.816,h+.006],.096,charcoal,6,.096,dark)
    }
  }
}

function shutters(f,w,seed) {
  const {box,pane} = f
  const a = w/2
  const col = seed%3 ? 0x9e9a88 : 0x888e8d
  box(0,.161,1.67,w,.368,3.34,col)
  const doors = Math.ceil(w/4.49)
  for (let i = 0; i < doors; i++) {
    const x = (i+.5)*w/doors-a, width = w/doors-.313
    pane(x,.351,.023,width,2.657,seed%2?0x89837c:0xb3af9d,metal)
    for (let j = 1; j <= 18; j++) pane(x,.36,.138*j,width,.023,steel,metal)
    box(x,.432,2.805,width+.16,.382,.347,col)
    box(x,.434,2.589,width*.33,.096,.054,paper,light)
    box(x,.543,.132,width+.035,.687,.131,col)
  }
  box(0,.504,3.12,w+.147,1.079,.092,seed%2?indigo:jade,metal)
}

function shops(k, {ground, clear}, mark) {
  for (const [id,edge,type,sign] of fronts) {
    const [height, ring] = k.data.buildings[id]
    const a = ring[edge], b = ring[(edge+1)%ring.length]
    const out = angle(a,b)
    const limit = id === 5868 ? 8.37 : type && type !== 4 ? 11.98 : 14
    const w = Math.min(limit, Math.hypot(b[0]-a[0],b[1]-a[1])-1.12)
    const origin = [(a[0]+b[0])/2,(a[1]+b[1])/2,0]
    const local = frame(k,origin,out)
    const points = [-.5,0,.5].map(t=>local.p(t*w,.381))
    if (points.some(([x,y])=>!clear(x,y,1))) continue
    const grade = points.map(([x,y])=>ground(x,y))
    if (grade.includes(null)) continue
    const base = Math.max(...grade)+.088
    origin[2] = base
    const f = frame(k,origin,out), width = type ? 1.46 : .5
    const foot = base-Math.min(...grade)+.73
    f.box(0,width*.47,-foot/2,w+.202,width,foot,0x8a8479)
    if (type) {
      f.box(0,1.529,-foot*.52-.099,w+.181,.427,foot-.151,0x999084)
      f.pane(0,1.748,-.237,w+.156,.05,0x67615c)
      if (type === 4) shutters(f,w,id)
      else storefront(f,w,type,sign,id)
    }
    mark(f,0,width*.52,w+.4,type?2.237:1.04)
    apartments(f,w,k.ground(id)+height-base,type?3.501:.16,id)
  }
}

// Sections omitted at the tracks, abutments, village fronts and groves.
// A broad flight breaks the view of each floodwall. Seat steps have a
// shallower profile and no separate upper railing.
export const terraces = [
  [292,329], [392,434,1], [584,653], [681,714,1], [812,887], [901,935,1],
  [1119,1163], [1237,1262], [1399,1457,1], [1707,1757], [1884,1900,1],
  [1973,2029,1], [2129,2186], [2246,2273,1], [2371,2428,1],
  [2594,2644,1], [2670,2719], [2760,2796,1], [2832,2889,1],
  [3114,3152,1], [3176,3237], [3299,3330,1],
  [3507,3546], [3587,3622,1], [3673,3738], [3748,3776,1],
  [3901,3978], [4102,4122,1], [4133,4157], [4246,4291,1], [4355,4412]
]

function local(k, station, y, z) {
  const anchor = k.at(station,y)
  anchor[2] = z
  return frame(k,anchor,angle(k.at(station-1.1),k.at(station+1.1)))
}
function promenade(k, {ground}, mark) {
  for (const [from,to,seats] of terraces) {
    const n = Math.max(3, Math.round((to-from)/4.95)), step = (to-from)/n
    const gap = Math.floor(n*(.31+.13*(from%4)))
    const offset = seats || from === 2129 ? -5.142 : -4.87
    const tone = [0x978f82,0xaaa194,0x948f84,0xb4a99b][from%4]
    const depth = seats ? 2.83 : 3.68
    function plane(st) {
      const f = local(k,st,offset,0)
      const low = ground(...f.p(0,0)), back = ground(...f.p(0,-depth))
      if (low == null || back == null) return null
      const high = Math.max(low+.724,back+(seats?.283:.604))
      const p = (d,h) => f.p(0,-d,mix(low,high,h))
      const lip = (d,z) => f.p(0,-d,high+z)
      return {f,p,lip,low,high}
    }
    const rows = Array.from({length:n+1}, (_, i)=>plane(from+i*step))
    if (rows.includes(null)) continue
    for (let i = 0; i < n; i++) {
      const a = rows[i], b = rows[i+1]
      const stairs = i === gap
      const at = local(k,from+(i+.5)*step,offset,0)
      mark(at,0,-depth*.5,step+.31,depth+.38)
      const face = (d,z,e,q,col) => k.face(a.p(d,z),b.p(d,z),b.p(e,q),a.p(e,q),col)
      const finish = (r,d,z,e,q) => k.face(r.p(d,-.34),r.p(d,z),r.p(e,q),r.p(e,-.34),tone)
      if (stairs || seats) {
        const count = seats && !stairs ? 3 : 6
        const tread = depth*.81/count
        for (let j = 0; j < count; j++) {
          const d = j*tread, e = j === count-1 ? depth : d+tread
          const h = (j+1)/count
          face(d,j?j/count:-.28,d,h, j%2 ? 0x81786c : 0x897f70)
          face(d,h,e,h,j%2?tone:0xb9b2a4)
          face(d-.005,h-.051,d-.005,h-.018,j%2?0x655e50:0x6d665e)
          const edge = stairs && seats ? Math.ceil(h*3)/3 : h
          if ((seats && stairs) || i === 0) finish(a,d,edge,e,edge)
          if ((seats && stairs) || i === n-1) finish(b,d,edge,e,edge)
          if (count === 3 && (i+from)%3 !== 0) {
            k.beam(a.f.p(.102,-d-.284,mix(a.low,a.high,h)+.046),
              b.f.p(-.102,-d-.284,mix(b.low,b.high,h)+.046),.387,.082,j%2?cedar:oak,stone)
          }
        }
        if (!seats) for (const r of [a,b]) {
          const lip = r.lip(.087,.817)
          const foot = r.f.p(0,.094,r.low+1.027)
          const top = r.lip(depth*.81,.817)
          k.beam(r.p(0,-.075),foot,.056,.062,steel)
          k.beam(foot,top,.063,.064,steel)
          k.beam(top,r.lip(depth*.81,-.108),.053,.067,steel)
          k.beam(lip,top,.046,.053,iron)
        }
      } else {
        face(0,-.34,0,.922,(i+from)%3?tone:0x989387)
        face(0,.922,0,1,0x786b58)
        face(0,1,depth,1,0xbeb6a5)
        k.beam(a.lip(.086,.004),b.lip(.086,.004),.366,.108,0xc7bcab,stone)
        // Horizontal seam in the granite and a recessed rain drain.
        face(-.006,.373,-.006,.404,0x807469)
        const h = (a.low+b.low)*.5
        at.pane(0,.032,h+.081,.34,.168,0x504d47,dark)
        k.beam(a.p(0,-.12),a.lip(0,0),.062,.031,0x756b5d,stone)
        if (i === 0 || i === gap+1) finish(a,0,1,depth,1)
        if (i === n-1 || i === gap-1) finish(b,0,1,depth,1)
        if (i === 0 || i === gap+1) k.beam(a.lip(.087,-.02),a.lip(.087,.817),.09,.076,iron)
        k.beam(b.lip(.087,-.02),b.lip(.087,.817),.09,.076,iron)
        if (from === 3176 && (i === 0 || i > gap)) {
          paperLights(k,a,b,i,i === 0 || i === gap+1)
          if (i === gap+4) {
            // A park name plaque strapped to the terrace railing.
            const m = local(k,from+(i+.5)*step,-4.87,(a.high+b.high)*.5)
            for (const e of pair) m.box(.74*e,-.069,.456,.072,.118,.349,iron,metal)
            m.box(0,0,.459,1.82,.077,.491,lacquer)
            k.label('隅 田 公 園',m.p(0,.048,.459),[m.s,-m.c],1.747,.421,snow,indigo)
          }
        }
        for (const h of [.323,.565,.817]) {
          const thick = h>.75 ? .069 : .036
          k.beam(a.lip(.087,h),b.lip(.087,h),thick,thick,iron)
        }
      }
      k.face(a.lip(depth,.001),b.lip(depth,.001),b.p(depth,-.23),a.p(depth,-.23),tone)
    }
  }
}

// Festival lights hang on the existing terrace, above the lower walkway.
// The stair opening stays clear and both ends of each strand are tied off.
function paperLights(k,a,b,i,start) {
  const left = a.lip(.18,2.071+.093*Math.sin(i*2))
  const right = b.lip(.18,2.071+.093*Math.sin(i*2+2))
  if (start) k.beam(a.lip(.18,.04),left,.052,.053,cedar,stone)
  k.beam(b.lip(.18,.04),right,.052,.053,cedar,stone)
  let prev = left
  for (let j = 1;j<=3;j++) {
    const t = j/3
    const p = left.map((v,u)=>mix(v,right[u],t)-(u===2 ? .81*t*(1-t) : 0))
    k.beam(prev,p,.025,.028,0x81552f)
    if (j!==3) {
      const [e,n,z] = p,h = j===1 ? .077 : .153
      k.beam(p,[e,n,z-h],.022,.023,0x7b5123)
      lantern(k,[e,n,z-.226-h],.841,(i+j)%3===0,true)
    }
    prev = p
  }
}

// A moored blossom-viewing yakatabune, outboard of the riverwalk.
function flowerBoat(k,bank) {
  const edge = local(k,2163,38,0)
  const f = frame(k,edge.p(0,0),edge.yaw-.36)
  for (let x = -11; x <= 11; x += .5) {
    if (pair.some(e=>bank.ground(...f.p(x,3*e)) != null)) return
  }
  houseboat(f)
  ringFloat(f,-8.83,-1.47,1.76,.323,true)
  for (const side of pair) {
    const x = side*5.53
    f.tube([x,-2.79,-.21],[x,-2.79,1.11],.157,iron,8,.157)
    f.tube([x,-2.79,1.11],[x,-2.79,1.24],.161,ash,8,.158)
    for (const e of pair) f.beam([x,-2.79,.938],[x+e*1.365,-1.987,.96],.031,.03,ash)
  }
}

// Low timber seating paired with planted tubs on the water side. Leave a
// continuous clear strip between the benches and the cycleway handrail.
function riverSeats(k,bank,mark) {
  for (const s of [2135,2147,2164,2183,2190,3217,3238,3246]) {
    const side = s%2 ? 1 : -1
    const point = k.at(s,5.72)
    const z = bank.ground(...point)
    if (z==null) continue
    const f = local(k,s,5.72,z)
    if (!bank.clear(...point.slice(0,2),2.67)) continue
    const level = (x,y) => {
      const h = bank.ground(...f.p(x,y))
      return h != null && Math.abs(h-z) < .072
    }
    if (!pair.every(e=>pair.every(d=>level(e*2.14,d*.35)))) continue
    mark(f,.36*side,0,3.68,.92)
    for (const e of pair) {
      f.box(e,0,.166,.211,.483,.479,iron,metal)
      f.box(e,0,.354,.166,.645,.081,charcoal)
    }
    for (let j = 0;j<5;j++)
      f.box(0,(j-2)*.131,.437,2.562,.122,.082,[oak,cedar,0xa1774f][(s+j)%3])
    const x = 1.711*side
    f.box(x,0,.206,.712,.647,.572,0x87523b)
    f.box(x,0,.416,.716,.651,.048,soot)
    f.box(x,0,.49,.623,.578,.033,charcoal)
    for (let j = 0;j<59;j++) {
      const a = j*2.3999+s,d = .323*Math.sqrt((j+.5)/59)
      const u = Math.cos(a),v = Math.sin(a)
      const px = x+d*u,y = d*v,h = .731+.096*u+.101*Math.sin(j*1.831)-d*.179
      const col = [0x66963c,0x366736,0x2c512d,0x91aa55][j%4]
      f.face([px-.03*v,y+.03*u,.503],[px+.048*v,y-.048*u,.502],
        [px+.146*u,y+.146*v,h],null,col)
      if (j%3 === 0) {
        const c = [0xffcf41,0xefeadc,0xdc6ec1,0xa56aac][(s+j)%4]
        const rx = px+.146*u, ry = y+.146*v
        const rim = t => [rx+.047*Math.cos(t),ry+.047*Math.sin(t),h+.043+.014*Math.cos(t+a)]
        for (let i = 0; i < 5; i++)
          f.face([rx,ry,h],rim(a+i*tau/5),rim(a+(i+1)*tau/5),null,c)
      }
    }
  }
}

function festival(k, {ground}, mark) {
  // Small sag between individual bamboo poles, entirely on the land side.
  // The intervals leave the river-facing cafes open to the path.
  for (const [start,end] of [[1965,2054],[2110,2184],[2250,2295],[2368,2447],
    [2452,2510],[2577,2663],[2857,2928],[3089,3154]]) {
    const n = Math.round((end-start)/10.88)
    let last
    for (let i = 0; i <= n; i++) {
      const station = mix(start,end,i/n)
      const f = local(k,station,-4.643-.081*Math.sin(station*.123),0)
      const pt = f.p(0,0), z = ground(...pt), top = z+3.976+.16*Math.sin(i*2+start)
      f.tube([0,0,z-.147],[0,0,top+.157],.071,0x7b6141,5,.041,stone)
      f.box(0,0,z+.207,.169,.155,.418,0x716b5e)
      f.box(0,0,top,.22,.109,.082,soot)
      mark(f,0,0,.214,.221)
      const next = f.p(0,0,top)
      if (last) {
        const count = start%2 ? 3 : 2
        const knot = t => [mix(last[0],next[0],t),mix(last[1],next[1],t),
          mix(last[2],next[2],t)-2.42*t*(1-t)]
        let a = last
        for (let j = 1; j <= count+1; j++) {
          const b = knot(j/(count+1))
          k.beam(a,b,.018,.024,charcoal)
          if (j <= count) {
            const [e,n,h] = b
            k.beam(b,[e,n,h-.114],.019,.018,soot)
            lantern(k,[e,n,h-.363],1.044,(j+i+start)%5 === 0)
          }
          a = b
        }
      }
      last = next
    }
  }
}

// Two neighbourhood docks and the landing downstream of Kototoi Bridge.
// The gap to the planks is set from actual triangles under the gangway.
function ringFloat(f, x, y, z, r, life) {
  function knot(i) {
    const a = tau*i/12
    return [x+r*Math.cos(a),y,z+r*Math.sin(a)]
  }
  for (let i = 0; i < 12; i++)
    f.beam(knot(i),knot(i+1),r*.386,r*.423,life ? (i%3?0xe45321:snow) : 0x232426,dark)
}

function hull(f, trim, small) {
  const {face,beam,box} = f
  const span = small ? 3.48 : 10.47, beamWidth = small ? 1.16 : 2.1
  const lines = [[-.973,.76],[-.86,1],[.47,1],[.767,.835],[.976,.357],[1,.061]]
  const outline = (size,z) => {
    const edge = lines.map(([x,t])=>[x*span*size,t*size*beamWidth,z+Math.max(0,x-.57)*.418])
    return edge.concat(edge.slice().reverse().map(([x,y,h])=>[x,-y,h]))
  }
  const h = small ? .53 : .938
  let last = outline(.943,-.277)
  for (const [size,z,col] of [[.972,.095,iron],[1,h-.108,trim],[1,h,snow]]) {
    const next = outline(size,z)
    for (let i = 0; i < next.length; i++) {
      const j = (i+1)%next.length
      face(last[i],last[j],next[j],next[i],col,metal)
    }
    last = next
  }
  for (let i = 0; i < lines.length-1; i++) {
    const j = last.length-i-1
    face(last[i],last[i+1],last[j-1],last[j],0xaa9168)
    for (const u of [i,j-1]) beam(last[u],last[u+1],.068,.067,soot)
  }
  for (const e of pair) {
    const r = beamWidth*e
    for (const x of [-.66*span,.331*span]) {
      beam([x,r,h],[x,r*1.09,h-.25],.048,.032,iron)
      box(x,r*1.063,h-.373,.227,.23,.363,0xe3dac3)
    }
  }
}

// Keep the moving vessel and the moored one at the same waterline.
export function vessel(kit,short) {
  const deck = frame(kit,[0,0,0],0)
  if(short) launch(deck)
  else houseboat(deck)
}

function houseboat(f) {
  const {k,p,box,face,pane,beam,tube} = f
  const white = 0xe5dfcd
  hull(f,0x893f32,false)
  box(-.56,0,1.675,14.55,3.706,1.513,white)
  box(-.56,0,2.261,14.66,3.728,.433,lacquer)
  for (const e of pair) {
    const y = e*1.897
    box(-.56,y,1.163,14.67,.111,.229,cedar)
    box(-.56,y,2.372,14.723,.11,.13,oak)
    for (let j = 0; j < 13; j++) {
      const x = -7.133+1.09*j
      pane(x,y,1.277,1.023,1.019,0x314046,'glass')
      pane(x,y+e*.012,1.948,.969,.288,j%5===2?0x684a32:0x956338,light)
      box(x-.502,y,1.772,.051,.036,1.123,lacquer)
      box(x,y,1.747,.041,.038,.86,cedar)
      if (j%2 === 0) {
        beam([x,y*1.1,2.66],[x,y*1.106,2.357],.022,.024,charcoal)
        lantern(k,p(x,y*1.106,2.225),.582,j%4===0)
      }
    }
    face([-8.075,e*2.212,2.534],[6.953,e*2.212,2.534],[6.871,0,2.857],[-8.017,0,2.857],0x3f5157,metal)
    box(-.56,e*2.183,2.527,15.047,.121,.125,0x592820)
    for (let i = 0; i < 19; i++) {
      const x = -7.932+i*.816
      beam([x,0,2.864],[x,e*2.172,2.552],.052,.044,0x617074)
    }
    for (const x of [7.123,8.43]) {
      beam([x,e*1.212,.957],[x,e*1.212,1.501],.044,.05,white)
    }
    beam([7.123,e*1.212,1.501],[8.43,e*1.212,1.501],.058,.048,white)
  }
  box(-.56,0,2.888,15.021,.18,.098,0x57636b)
  box(-8.86,0,1.69,1.878,2.802,1.482,white)
  box(-8.93,0,2.251,1.929,2.848,.694,0x33424b,'glass')
  box(-8.97,0,2.657,2.147,3.148,.141,white)
  for (const y of [-1.39,0,1.39]) box(-9.914,y,2.172,.068,.072,.853,white)
  tube([-8.57,.03,2.71],[-8.57,.03,3.33],.047,iron,6,.027)
  tube([-8.57,.03,3.328],[-8.57,.03,3.384],.067,paper,6,.079,light)
}

function launch(f) {
  const {box,beam,tube} = f
  hull(f,indigo,true)
  box(-.48,0,.593,4.579,1.703,.223,0x595e5b)
  for (const x of [-2.132,-1.145,.065]) box(x,0,.717,.341,1.793,.124,ash)
  box(.853,0,.88,.741,1.393,.399,snow)
  box(.864,0,1.237,.637,1.413,.421,0x39525b,'glass')
  box(-3.453,0,.596,.354,.557,.728,steel)
  for (const e of pair) {
    beam([1.493,e*.912,.518],[1.493,e*.912,.961],.038,.039,iron)
    beam([1.493,e*.912,.961],[2.751,e*.553,1.074],.034,.031,iron)
    tube([-2.453,e*.921,.535],[-2.432,e*.91,1.73],.026,steel)
    tube([.854,e*.912,.532],[.632,e*.913,1.728],.031,steel)
  }
  box(-.891,0,1.746,3.365,2.019,.087,jade)
  box(-1.72,.49,1.055,.477,.401,.427,0xd17831)
}

function landing(k, {ground}, mark, station, kind) {
  const long = kind === 1, short = kind === 2
  const shore = local(k,station,0,0)
  const len = short ? 12.63 : long ? 30 : 23.65
  const width = short ? 2.166 : long ? 4.475 : 2.586
  const half = len/2
  function edge(x) {
    let a = 3.44, b = 27
    for (let j = 0; j < 12; j++) {
      const m = (a+b)*.5
      if (ground(...shore.p(x,m)) == null) b = m
      else a = m
    }
    return a
  }
  let front = 0, start = Infinity, high = 0
  for (let x = -half; x <= half; x += .41) front = Math.max(front,edge(x))
  for (let x = -1.28; x <= 1.31; x += .24) {
    const line = edge(x)
    start = Math.min(start,line-.681)
    high = Math.max(high,ground(...shore.p(x,line-.037))+.174)
  }
  front += .788
  start = Math.max(4.38,start)
  // Hinged ramp, painted kick rails and stanchions.
  const tint = long ? 0x537987 : short ? 0x757063 : 0x855032
  const toe = edge(0)+.118, foot = front+.63
  const slope = (y,d) => mix(high,.986,Math.max(0,(y-toe)/(foot-toe)))+d
  for (const [a,b] of [[start,toe],[toe,foot]]) {
    shore.beam([0,a,slope(a,-.124)],[0,b,slope(b,-.124)],2.268,.211,ash,stone)
    for (const e of pair) {
      for (const d of [.064,.532,.98]) shore.beam([e,a,slope(a,d)],[e,b,slope(b,d)],.056,.055,tint)
      shore.beam([e,a,slope(a,-.11)],[e,a,slope(a,1.02)],.079,.076,tint)
    }
  }
  for (const e of pair) shore.beam([e,foot,.938],[e,foot,2.011],.078,.089,tint)
  const f = frame(k,shore.p(0,front+width/2),shore.yaw)
  const {box,beam,tube} = f
  const r = width/2
  mark(shore,0,(foot+start)/2,2.46,foot-start+.24)
  mark(f,0,0,len+.42,width+.654)
  box(0,0,.451,len,width,.897,0x534c42)
  box(0,0,.867,len+.096,width+.116,.097,steel)
  for (let i = 0; i < 114; i++) {
    const x = mix(-half,half,(i+.5)/114)
    box(x,0,.937,len/114-.014,width,.081,long ? (i%3?0xc2b598:0xbfab87) : i%4?cedar:oak)
  }
  for (const e of pair) {
    const guide = e*(half-.878)
    for (const q of pair) {
      const y = q*(r+.079)
      tube([guide,y,-.783],[guide,y,2.727],.204,steel,9)
      tube([guide,y,2.009],[guide,y,2.351],.212,0xd49037,9)
      tube([guide,y,2.551],[guide,y,2.775],.232,ash,9,.236)
      tube([guide,y,2.775],[guide,y,2.852],.127,paper,7,.096,light)
    }
    for (let i = 0; i < 4; i++) {
      const x = e*mix(1.077,half-.24,i/3)
      beam([x,.23-r,.953],[x,.23-r,1.867],.047,.058,iron)
      if (i) ringFloat(f,x,r+.093,.631,.311,false)
    }
    for (const h of [1.482,1.845]) beam([e*1.077,.23-r,h],[e*(half-.24),.23-r,h],.047,.049,tint)
    ringFloat(f,e*half*.49,.116-r,1.527,.317,true)
    for (const x of [e*.392*half,e*.849*half]) {
      tube([x,r-.173,.926],[x,r-.173,1.189],.101,soot)
      box(x,r-.173,1.19,.47,.134,.073,soot,metal)
    }
  }
  if (long) {
    // Open waiting canopy, kept below a rider's sightline to the skyline.
    for (const e of pair) {
      for (const x of [-10.1,-5.2,4.1,9.1]) {
        beam([x,e*1.421,.904],[x,e*1.46,3.247],.074,.077,snow)
      }
      for (const x of [-7.65,6.6]) {
        beam([x,0,3.515],[x,e*1.84,3.214],6.474,.083,0xb4b6ad)
        beam([x-3.25,e*1.84,3.214],[x+3.25,e*1.84,3.214],.093,.133,tint)
        beam([x-3.08,e*1.321,3.214],[x+3.08,e*1.321,3.214],.076,.066,paper,light)
      }
    }
    for (let j = 0; j < 3; j++) {
      const x = 5+j*1.775
      box(x,-.575,1.232,1.565,.516,.544,ash)
      box(x,-.839,1.704,1.572,.06,.457,steel)
    }
    box(6.55,-1.421,1.512,4.959,.052,.263,tint)
  } else {
    const dist = r + (short ? 1.58 : 2.523)
    const mooring = frame(k,f.p(0,dist),f.yaw)
    if (short) launch(mooring)
    else houseboat(mooring)
    for (const e of pair) {
      beam([e*(short?2.428:8.97),dist-(short?.57:1.591),short?.591:.999],
        [e*.849*half,r-.165,1.097],.036,.033,ash)
    }
  }
}

// Outdoor tables and small temporary stalls sit on level cedar decks.
// A sloped skirt follows the grass below each deck.
function parasol(f, x, y, radius, color, alt) {
  const {tube,beam,face} = f
  tube([x,y,.012],[x,y,2.93],.034,ash,6,.028)
  tube([x,y,2.916],[x,y,2.986],.081,brass,7,.031)
  const rim = (i,r,h) => [x+Math.cos(i*tau/10)*r, y+Math.sin(i*tau/10)*r,h]
  for (let i = 0; i < 10; i++) {
    const a = rim(i,radius,2.334), b = rim(i+1,radius,2.334)
    const c = i%2 ? color : alt
    face([x,y,2.912],a,b,null,c)
    face(a,b,rim(i+1,radius,2.239),rim(i,radius,2.239),c)
    beam([x,y,2.836],a,.021,.025,ash)
  }
}
function table(f, x, y, urn, side) {
  const {box,tube} = f
  box(x,y,.071,.414,.422,.103,iron)
  box(x,y,.409,.067,.064,.737,iron,metal)
  box(x,y,.758,.833,.779,.073,oak)
  for (const e of pair) {
    const seat = x+e*.711
    for (const j of pair) {
      box(seat-e*.151,y+j*.157,.225,.037,.038,.451,iron,metal)
      box(seat+e*.181,y+j*.157,.411,.034,.041,.815,iron,metal)
    }
    box(seat,y,.448,.407,.403,.067,cedar)
    box(seat+e*.184,y,.748,.058,.41,.171,cedar)
  }
  if (urn) {
    tube([x+.24,y+.08,.792],[x+.24,y+.08,.926],.069,snow,6,.081)
    tube([x+.24,y+.08,.926],[x+.24,y+.08,.937],.069,0x362920,6,.069,dark)
    box(x-.081,y-.171,.806,.222,.138,.019,side ? jade : claret)
  }
}

function booth(f, x, col, bright) {
  const {k,p,box,pane,beam,face} = f
  const timber = bright ? 0xb58045 : 0x67432c
  const cloth = bright ? 0xe5cba1 : 0xdcccc1
  box(x,-.276,.164,3.231,1.794,.278,timber)
  box(x,-1.226,1.131,3.303,.103,2.234,col)
  box(x,.694,.522,3.241,.068,.889,timber)
  for (const i of pair) {
    const s = x+i*1.543
    for (const y of [-1.106,.728]) box(s,y,1.241,.122,.11,2.482,ash)
    box(s,-.634,1.134,.064,1.298,2.042,col)
    face([x-1.818,-.177,3.084],[x+1.818,-.177,3.084],[x+1.818,-.177+i*1.488,2.367],
      [x-1.818,-.177+i*1.488,2.367],cloth)
    face([s,-1.648,2.367],[s,1.322,2.367],[s,-.177,3.084],null,col)
    beam([s,-1.437,2.298],[s,-.177,3.033],.076,.064,cedar)
    beam([s,-.177,3.033],[s,1.161,2.327],.076,.064,cedar)
    beam([s,1.006,2.388],[s,1.006,1.984],.023,.023,iron)
    lantern(k,p(s,1.006,1.731),.972,!bright)
  }
  box(x,.782,.992,3.367,.622,.131,ash)
  box(x,.741,.31,3.357,.083,.105,oak)
  box(x,-.997,1.122,3.022,.496,.087,oak)
  box(x,.689,2.315,3.344,.219,.077,cedar)
  box(x,.689,2.241,2.81,.098,.081,paper,light)
  for (let i = 0; i < 7; i++) {
    const u = x+(i-3)*.516
    pane(u,1.27,2.052,.489,.334,col)
    pane(u,1.276,2.101,.463,.031,cloth)
    box(u*.916+x*.084,-.931,1.366,.307,.369,.394,i%2?lacquer:ash)
    pane(u*.916+x*.084,-.739,1.226,.199,.143,snow)
  }
  for (let j = -2; j <= 2; j++) {
    box(x+j*.474,.79,1.103,.451,.418,.094,lacquer)
    box(x+j*.474,.79,1.176,.392,.369,.073,j%2 ? 0xe2b877 : 0xaa633d)
  }
}
function patios(k, {ground}, mark) {
  for (const [station,shade,stall] of [[664,0x3e5b53,true],[1035,0xe0c78a],
    [2044,0x9c3624,true],[2097,0xded5bd],[2314,0x53694a],
    [2655,0x344556,true],[2735,0xaa3727],[2812,0xe1bd89,true]]) {
    const base = local(k,station,-7.234,0)
    const z = Math.max(...pair.flatMap(u=>pair.map(v=>ground(...base.p(5.191*u,1.793*v)))))+.073
    const f = local(k,station,-7.234,z)
    const {box,beam,face} = f
    box(0,0,-.487,10.354,3.573,.962,0x705443)
    box(0,1.842,-.257,10.406,.324,.199,cedar)
    box(0,2.084,-.418,10.408,.296,.191,0x8e7864)
    for (let i = 0; i < 24; i++) box(0,1.78-(i+.5)*3.56/24,.013,10.416,.141,.074,i%3?cedar:0x825830)
    mark(f,0,.218,10.518,4.121)
    for (let i = -3; i <= 3; i++) box(i*1.69,-1.69,.576,.078,.067,1.122,charcoal)
    for (const h of [.452,1.021]) box(0,-1.69,h,10.312,.082,.077,cedar)
    if (stall) booth(f,2.93,shade,station%3 !== 0)
    else {
      parasol(f,3.121,-.143,1.526,shade,shade===0x53694a?ash:snow)
      table(f,3.121,-.143,false)
    }
    if (!stall || station === 2044) parasol(f,-3.015,.067,1.486,snow,station%3?0xd5bc89:shade)
    table(f,-3.015,.067,station%2,1)
    table(f,stall?-.694:0,-.484,true,0)
    // A-frame menu on the approach, hand rails and white trim.
    beam([-4.656,.726,.043],[-4.814,.734,.987],.061,.076,oak)
    beam([-4.987,.722,.044],[-4.814,.734,.987],.061,.076,oak)
    face([-4.993,.388,.186],[-4.993,1.094,.186],[-4.83,1.094,.962],[-4.83,.388,.962],0x293731)
    for (let j = 0; j < 6; j++) {
      const x = -4.86-.021*j, y = .795+.067*(j%3), h = .841-.106*j
      face([x,.476,h],[x,y,h],[x,y,h+.021],[x,.476,h+.021],ash)
    }
  }
}

function vending(f, dx, col, seed) {
  const {box,pane} = f
  box(dx,0,.872,1.071,.732,1.831,col,metal)
  box(dx,.014,.076,1.117,.774,.147,iron)
  box(dx,.377,1.289,1.021,.069,.808,0x322d29)
  pane(dx,.419,1.014,.982,.616,0xc5bda6,light)
  for (let j = 0; j < 3; j++) {
    const z = 1.023+.201*j
    box(dx,.441,z,.999,.073,.052,iron)
    for (let i = 0; i < 9; i++) {
      const x = dx+.104*(i-4)
      const tint = [claret,0x44717e,jade,0xc78938,0x773d27,0x36436b][(i*5+j*4+seed)%6]
      pane(x,.437,z+.029,.073,.147,tint)
      pane(x,.441,z+.091,.065,.043,snow)
      pane(x,.481,z-.011,.046,.023,seed%2?0x88b0d0:0xf09a64,light)
    }
  }
  box(dx-.091,.386,.324,.679,.069,.203,soot)
  box(dx+.303,.419,.711,.178,.121,.263,steel)
  box(dx+.292,.481,.766,.134,.032,.06,0xa5cc9a,light)
  pane(dx-.127,.397,.594,.489,.136,0xe2d4bc)
}

function services(k, {ground}, mark) {
  for (const [station,count] of [[72,2],[358,1],[530,1],[961,2],[1528,1],[1859,2],
    [2304,1],[3343,1],[3855,2],[4027,1]]) {
    const y = -5.498
    const f = local(k,station,y,ground(...k.at(station,y))+.063)
    const {box} = f
    box(0,0,-.032,1.208*count+.241,.988,.181,0x82786d)
    for (let i = 0; i < count; i++) {
      const col = [0xb33b2b,0xd9d2bf,0x3d525b,0x5a7162][(i+station)%4]
      vending(f,(i-.5*(count-1))*1.116,col,station+i)
    }
    mark(f,0,0,1.208*count+.29,1.119)
  }
}

// Service drops above the narrow building line. Cable bends occur in
// world space so no ribbon ever depends on the camera or the field of view.
function wires(k, {ground}, mark) {
  const lines = [[33,57,81,101,122,137],[442,466,487,511,533,555,578],
    [1272,1294,1313,1336,1357,1374],[1474,1497,1519,1541,1563,1582,1593,1603,1625,1644],
    [1795,1815,1837,1856],[3797,3821,3846,3867,3888],[3986,4008,4031,4052,4075]]
  for (const group of lines) {
    let ends = null
    const h = 8.263+.23*(group[0]%7)
    for (const st of group) {
      const lane = -5.013
      const f = local(k,st,lane,ground(...k.at(st,lane)))
      const {p,box,tube} = f
      tube([0,0,-.24],[0,0,h+.39],.192,0x88877d,7,.113,stone)
      box(0,0,h,.139,.876,.127,iron)
      box(0,0,h-1.39,.11,.567,.117,steel)
      tube([0,0,.422],[0,0,.937],.201,iron,6,.197)
      for (const z of [.521,.785]) tube([0,0,z],[0,0,z+.083],.204,0xcc943d,6,.202)
      if (st%3 === 1) {
        tube([.259,0,h-1.103],[.259,0,h-.36],.236,0x6d7b75,7)
        box(.218,0,h-1.061,.482,.389,.091,iron)
        box(.235,0,h-.314,.547,.475,.071,steel)
      }
      for (const e of pair) box(0,e*.341,h+.126,.092,.118,.216,ash)
      const knots = [p(0,-.341,h+.217),p(0,.341,h+.217),p(0,0,h+.34),
        p(0,-.233,h-1.413),p(0,.248,h-1.427)]
      if (ends) {
        for (let j = 0; j < 5; j++) {
          const a = ends[j], b = knots[j]
          let prev = a
          const d = j > 2 ? .044 : .022
          for (let i = 1; i <= 3; i++) {
            const u = i/3, pos = a.map((q,t)=>mix(q,b[t],u))
            pos[2] -= u*(1-u)*(1.43+.233*j)
            k.beam(prev,pos,d,d,0x343536,dark)
            prev = pos
          }
        }
      }
      ends = knots
      mark(f,0,0,.436,.445)
    }
  }
}

// Small step-through bicycles parked by the terraces. Their racks, baskets,
// two stays and rims are separate silhouettes even at an oblique angle.
function cycle(f, color) {
  const {beam,box,face,tube} = f
  for (const e of pair) {
    const x = e*.549
    function rim(i,r,y) {
      const t = i*tau/20
      return [x+r*Math.cos(t),y,.332+r*Math.sin(t)]
    }
    for (let i = 0; i < 20; i++) {
      const a = rim(i,.335,.022), b = rim(i+1,.335,.022)
      const c = rim(i,.298,.022), d = rim(i+1,.298,.022)
      face(a,b,d,c,soot,dark)
      face(a,b,rim(i+1,.335,-.025),rim(i,.335,-.025),soot,dark)
      face(c,d,rim(i+1,.285,.021),rim(i,.285,.021),ash,metal)
      if (i%2 === 0) face([x,0,.333],c,rim(i+.1,.298,.022),null,steel,metal)
      if (i < 10) face(rim(i,.355,.044),rim(i+1,.355,.044),rim(i+1,.355,-.036),rim(i,.355,-.036),color,metal)
    }
    tube([x,-.079,.331],[x,.074,.331],.042,steel)
    beam([-.55,e*.034,.338],[-.159,0,.681],.027,.03,color)
    beam([-.55,e*.034,.338],[-.062,0,.319],.023,.029,color)
    beam([.55,e*.041,.338],[.342,0,.793],.032,.031,iron)
    beam([.311,0,.929],[.302,e*.268,1.012],.024,.023,iron)
    beam([.303,e*.261,1.013],[.15,e*.272,1.018],.031,.035,charcoal)
  }
  box(-.542,0,.719,.473,.144,.03,iron,metal)
  box(-.192,0,.899,.24,.151,.073,charcoal)
  beam([-.187,0,.871],[-.051,0,.323],.051,.049,color)
  beam([-.089,0,.378],[.377,0,.624],.046,.047,color)
  beam([-.098,0,.484],[.353,0,.753],.031,.032,color)
  beam([.42,0,.587],[.306,0,.937],.046,.042,color)
  beam([-.134,.066,.334],[-.241,.169,.014],.031,.028,iron)
  box(-.282,.061,.355,.571,.042,.134,color,metal)
  tube([-.061,.059,.327],[-.061,.115,.327],.112,steel,7)
  beam([.389,0,.684],[.614,0,.749],.025,.028,steel)
  for (const e of pair) {
    const y = e*.181
    beam([.481,y,.945],[.771,y,.945],.018,.02,iron)
    beam([.619+.139*e,-.18,.945],[.619+.139*e,.18,.945],.021,.02,iron)
    for (let j = 0; j <= 5; j++) {
      const x = .481+.055*j
      beam([x,y,.943],[.541+.034*j,y*.77,.744],.013,.014,iron)
    }
  }
  box(.623,0,.735,.288,.309,.028,iron)
}
function bicycles(k, {ground}, mark) {
  for (const [st,y,tint] of [[65,-5.63,jade],[246,-5.81,claret],[365,-5.32,ash],
    [672,-5.6,indigo],[673.5,-6.59,iron],[1075,-5.4,claret],[1535,-5.23,oak],
    [1792,-5.56,jade],[2054,-5.62,claret],[2742,-6.56,steel],[3883,-5.23,indigo]]) {
    const yaw = angle(k.at(st-.65),k.at(st+.65))+(st%3-1)*.165
    const q = k.at(st,y)
    q[2] = ground(...q)
    const f = frame(k,q,yaw)
    cycle(f,tint)
    mark(f,0,0,1.912,.686)
  }
}

export function riverside(kit) {
  springPaving(kit,terraces)
  const bank = sampleBanks(kit)
  const {mark,occupied} = footprints()
  shops(kit,bank,mark)
  promenade(kit,bank,mark)
  riverSeats(kit,bank,mark)
  flowerBoat(kit,bank)
  festival(kit,bank,mark)
  landing(kit,bank,mark,76,0)
  landing(kit,bank,mark,2324,1)
  landing(kit,bank,mark,3822,2)
  patios(kit,bank,mark)
  services(kit,bank,mark)
  wires(kit,bank,mark)
  bicycles(kit,bank,mark)
  // The paved strip between the lighting row and the terraced steps.
  let prior
  for(let s=1;s<kit.route.length;s+=1){
    const [e,n]=kit.at(s,-4.27),v=bank.sample(e,n)
    if(!v||v[1]<3.95||v[2]<.81||Math.abs(v[0]-kit.route.y(s))>.4||
       kit.data.bridges.some(b=>Math.abs(s-b.station)<b.width*.54+2)){
      prior=null;continue
    }
    const q=[e,n,v[0]]
    if(prior)kit.footpath?.(prior,q)
    prior=q
  }
  return occupied
}
