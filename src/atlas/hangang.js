// SPDX-License-Identifier: MIT
// Original park furnishings. These clusters evoke facilities along the
// Hangang; they are not survey coordinates or a directory of services.
import {sampleBanks} from './banksSample.js'

const sides = [-1, 1], tau = Math.PI * 2
const wood = [0x956448, 0x9d7152, 0xa57756, 0xa47350, 0x996947, 0xb27d56]
const dark = 0x323f41, zinc = 0x819192, steel = 0x506063, cream = 0xe4dcc9
const stone = 0xb1a99a, chalk = 0xe6dcbc, light = 0xffd493, rubber = 0x303235
const lake = 0x257577, teal = 0x318989, rust = 0xb66140, orange = 0xe5783f
const metal = 'metal'
const lerp = (a,b,u) => a+(b-a)*u

// Local x follows the path; positive y faces back towards the cycleway.
function frame(kit, origin, angle, side) {
  const c = Math.cos(angle), s = Math.sin(angle)
  const p = (x,y,z) => [origin[0] + c*x + s*y*side, origin[1] + s*x - c*y*side, origin[2]+z]
  p.child = (x,y,z=0,turn=0) => frame(kit, p(x,y,z), angle - side*turn, side)
  p.box = (x,y,z,w,d,h,color,kind='stone') => kit.box(p(x,y,z),[w,d,h],color,angle,kind)
  p.beam = (a,b,w,d,color,kind=metal) => kit.beam(p(...a),p(...b),w,d,color,kind)
  p.tube = (a,b,r,color,n=7,top=r,kind=metal) => kit.tube(p(...a),p(...b),r,color,n,top,kind)
  p.pole = (x,y,a,b,r,color,top=r) => p.tube([x,y,a],[x,y,b],r,color,7,top)
  p.face = (a,b,c,d,color,kind='stone') => kit.face(p(...a),p(...b),p(...c),d ? p(...d) : null,color,kind)
  p.text = (text,x,y,z,w,h,bg,fg=cream) => kit.label(text,p(x,y,z),[s*side,-c*side],w,h,fg,bg)
  return p
}

// Store occupied rectangles in a small spatial index for the host's
// vegetation and pedestrian passes. Paths use one rectangle per segment.
function lots(kit) {
  const {ground, clear, sample} = sampleBanks(kit)
  const cells = new Map()
  const key = (x,n) => x*65536+n
  const cell = x => Math.floor(x/20)
  function occupied(x,n,pad=0) {
    const list = cells.get(key(cell(x),cell(n)))
    if (!list) return false
    for (const q of list) {
      const dx = q.x - x, dn = q.n - n
      if (Math.abs(dx*q.c + dn*q.s) <= q.u+pad && Math.abs(dx*q.s - dn*q.c) <= q.v+pad) return true
    }
    return false
  }
  function reserve(x,n,angle,u,v) {
    const q = {x,n,c:Math.cos(angle),s:Math.sin(angle),u,v}
    const reach = Math.hypot(u,v)+4
    for (let i = cell(x-reach); i <= cell(x+reach); i++) {
      for (let j = cell(n-reach); j <= cell(n+reach); j++) {
        const id = key(i,j), list = cells.get(id)
        if (list) list.push(q)
        else cells.set(id,[q])
      }
    }
  }
  function fit(s,l,u,v,options) {
    const {margin=1.1,relief=.49,turn=0,leads=0} = options
    const extent = u + leads
    const span = Math.hypot(extent,v) + 1.1
    if (s < span || s > kit.route.length-span || (s+span > 749 && s-span < 1763) ||
      (s+span > 7170 && s-span < 7469)) return
    for (const b of kit.data.bridges) {
      if (!b.lowerDeck && b.crossesAt && Math.abs(s-b.crossesAt) < span+b.width*.5+19) return
    }
    const a = kit.at(s-2), b = kit.at(s+2), origin = kit.at(s,l)
    const angle = Math.atan2(b[1]-a[1],b[0]-a[0]) + turn
    const p = frame(kit,origin,angle,l < 0 ? 1 : -1)
    let lo = Infinity, hi = -Infinity
    const X = Math.ceil(2*extent/1.34), Y = Math.ceil(2*v/1.34)
    for (let i = 0; i <= X; ++i) {
      for (let j = 0; j <= Y; ++j) {
        const [x,n] = p(extent*(2*i/X-1),v*(2*j/Y-1),0)
        const q = sample(x,n)
        // Exclude the public lane, its furniture, the bankside edge and
        // all tree trunks, with extra headroom for roofs under a canopy.
        if (!q || q[1] < (l < 0 ? 3.19 : 4.85) || q[1] > 68.3 || q[2] < 1.84 ||
          !clear(x,n,margin+.87) || occupied(x,n,.82)) return
        if (Math.abs(extent*(2*i/X-1)) <= u+.56) {
          lo = Math.min(lo,q[0])
          hi = Math.max(hi,q[0])
          if (hi-lo > relief) return
        }
      }
    }
    origin[2] = hi + .048
    p.floor = (x,y) => {
      const a = p(x,y,0)
      return ground(a[0],a[1])-origin[2]
    }
    p.skirt = lo - hi - .177
    p.u = u
    p.v = v
    reserve(origin[0],origin[1],angle,extent,v)
    return p
  }
  function place(s,l,w,d,build,options={}) {
    const {search=25} = options
    for (let i=0; i<=search; i+=2.5) {
      for (const dir of i ? sides : [1]) {
        for (const drift of [0,1.2,-.97,2.84,4.52]) {
          const p = fit(s+dir*i,l+drift*Math.sign(l),w*.5,d*.5,options)
          if (p) {
            build(p)
            return
          }
        }
      }
    }
  }
  return {ground,clear,occupied,reserve,place}
}

// A low plinth with a cut corner, joints and a ramp resting on the actual
// embankment. Keep the edge lighting sparse in twilight.
function terrace(p, deck=false, leads=0) {
  const u = p.u, v = p.v, bevel = Math.min(u*.27,v*.32,.56)
  const plan = [[-u+bevel,-v],[u-bevel,-v],[u,-v+bevel],[u,v-bevel],
    [u-bevel,v],[-u+bevel,v],[-u,v-bevel],[-u,-v+bevel]]
  for (let i=0; i<8; i++) {
    const a = plan[i], b = plan[(i+1)%8]
    p.face([...a,0],[...b,0],[0,0,0],null,deck ? 0x99785b : 0xb5ad9f)
    p.face([...a,0],[...b,0],[...b,p.skirt],[...a,p.skirt],deck ? 0x70563e : 0x928d85)
    p.beam([...a,.009],[...b,.009],.102,.029,deck ? 0xb68b62 : 0xd0c6b5,'stone')
  }
  const pitch = deck ? .235 : 1.085
  for (let i=1; i<2*(u-bevel)/pitch; i++) {
    const x = -u+bevel+i*pitch
    const w = deck ? .017 : .022
    p.face([x,-v,.007],[x+w,-v,.007],[x+w,v,.007],[x,v,.007],i%3 ? 0x766757 : 0x867767)
  }
  if (!deck) for (let y=-v+.91; y<v-.5; y+=.98) {
    p.face([-u,y,.009],[u,y,.009],[u,y+.021,.009],[-u,y+.021,.009],0x978d7f)
  }
  if (!leads) return
  const offset = v-1.58
  for (const r of sides) {
    const a = u*r, b = (u+leads)*r
    const end = Math.max(p.floor(b,offset+.91), p.floor(b,offset-.91)) + .025
    const point = (f,y,h=0) => [lerp(a,b,f),offset+y,end*f+h]
    p.face(point(0,-.91),point(0,.91),point(1,.91),point(1,-.91),0xb4ab9c)
    for (const side of [-.91,.91]) {
      p.face(point(0,side),point(1,side),point(1,side,-.22),point(0,side,p.skirt),0x968c7d)
      if (side > 0) continue
      p.beam(point(0,side,.83),point(1,side,.83),.052,.057,zinc)
      for (const t of [0,.5,1]) p.beam(point(t,side,-.02),point(t,side,.83),.066,.066,dark)
    }
    for (const t of [.085,.136,.188]) {
      p.face(point(t,-.87,.008),point(t,.87,.008),point(t+.024,.87,.008),point(t+.024,-.87,.008),0xd8b66a)
    }
  }
}

function lantern(p, h=.81) {
  p.box(0,0,h*.42-.034,.169,.169,h*.88+.07,dark,metal)
  p.box(0,0,h*.92,.14,.14,.126,light,'light')
  p.box(0,0,h+.021,.197,.197,.046,steel,metal)
}

function seat(p, length=2.18, back=true) {
  for (const x of [-.37*length,.37*length]) {
    p.box(x,0,.19,.135,.49,.38,steel,metal)
    p.box(x,0,.053,.255,.53,.086,dark)
    if (back) p.beam([x,.185,.26],[x,.285,.857],.082,.069,dark)
  }
  for (let i=0; i<5; ++i) p.box(0,-.228+i*.114,.425,length,.101,.069,wood[i])
  if (back) for (let i=0; i<3; ++i) p.box(0,.16+i*.019,.59+i*.114,length,.068,.097,wood[i+1])
}

function sign(p, text, w, color=lake) {
  const back = w*.5-.215
  for (const x of [-back,back]) {
    p.box(x,0,.771,.109,.154,1.73,dark,metal)
    p.box(x,0,.174,.207,.235,.37,zinc,metal)
  }
  p.box(0,0,1.665,w,.184,.726,color,metal)
  p.text(text,0,.109,1.678,w-.084,.642,color)
  p.box(0,0,2.065,w+.113,.295,.101,steel,metal)
  p.box(0,.116,2.005,w-.16,.041,.038,light,'light')
  p.box(0,0,1.213,w,.11,.108,wood[2])
}

function marker(p, text) {
  terrace(p)
  const board = p.child(0,0,0,.59)
  sign(board,text,3.32,0x2a6062)
  lantern(p.child(-p.u+.62,p.v-.52),.62)
  p.box(.82,-.68,.212,1.64,.585,.403,0x9e998d)
}


// Steel step-through rentals with mudguards, reflector, basket and kickstand.
function wheel(p, x, y, z, r, tread, hub) {
  const pt = (i,R,dy=0) => [x+R*Math.cos(i),y+dy,z+R*Math.sin(i)]
  const count = r>.28 ? 18 : 12
  const w = r>.28 ? .044 : .026
  for (let i=0; i<count; i++) {
    const a = tau*i/count, b = a+tau/count
    p.face(pt(a,r),pt(b,r),pt(b,r-w),pt(a,r-w),tread,'dark')
    p.face(pt(a,r,-w*.54),pt(b,r,-w*.54),pt(b,r,w*.54),pt(a,r,w*.54),tread,'dark')
    if (i%2===0) p.face(pt(a,r-w),pt(a+.021,r-w),pt(a+.014,.019),pt(a-.03,.019),hub,metal)
  }
  p.tube([x,y-.063,z],[x,y+.063,z],.037,hub,6)
}

function bicycle(p, color, basket=true) {
  const axle = .341
  const rear = [-.534,0,axle], front = [.542,0,axle]
  for (const x of [rear[0],front[0]]) wheel(p,x,0,axle,.329,rubber,0xb5c4bf)
  const crank = [-.029,0,.31], saddle = [-.164,0,.884], fork = [.388,0,.86]
  for (const [a,b,w] of [
    [rear,crank,.032],[rear,[-.133,0,.764],.029],[crank,saddle,.048],
    [[-.117,0,.603],[.216,0,.573],.042],[[.216,0,.573],fork,.048],
    [crank,[.303,0,.684],.058],[front,fork,.04]
  ]) p.beam(a,b,w,w,color)
  p.tube([-.027,-.067,.311],[-.027,.067,.311],.101,zinc,7)
  p.beam([-.54,-.068,.355],[.027,-.068,.355],.03,.068,0xbec8c0)
  p.beam([-.085,.07,.255],[-.181,.203,.012],.018,.019,dark)
  p.box(-.181,0,.92,.262,.163,.074,rubber,'dark')
  p.beam(fork,[.34,0,1.07],.037,.04,zinc)
  p.box(.34,0,1.081,.042,.61,.042,steel,metal)
  for (const r of sides) p.beam([.34,.229*r,1.08],[.232,.312*r,1.069],.05,.048,rubber)
  p.box(-.514,0,.766,.399,.171,.053,zinc,metal)
  p.box(-.724,0,.753,.034,.098,.051,0xae4235,metal)
  for (let i=0; i<6; i++) {
    const f = u => [-.534+.372*Math.cos(u),.01,axle+.372*Math.sin(u)]
    p.beam(f(.51+i*.413),f(.51+(i+1)*.413),.065,.034,color)
  }
  if (!basket) return
  p.box(.613,0,.76,.258,.289,.031,steel,metal)
  p.beam([.578,0,.405],[.578,0,.761],.028,.025,zinc)
  for (let i=0; i<=2; i++) {
    const z = .77+i*.101, d=.142+.015*i
    for (const r of sides) {
      p.box(.613,r*d,z,d*1.73,.016,.022,steel,metal)
      p.box(.613+r*d*.83,0,z,.019,2*d,.022,steel,metal)
    }
  }
  for (const x of [-1,1]) for (const r of sides) {
    p.beam([.613+x*.117,r*.143,.769],[.613+x*.143,r*.17,.976],.02,.02,steel)
  }
}

function pump(p) {
  p.box(0,0,.11,.48,.39,.21,steel,metal)
  p.box(0,0,.69,.286,.247,1.041,teal,metal)
  p.box(0,0,1.26,.322,.289,.24,cream,metal)
  p.box(0,.149,1.269,.196,.024,.097,dark,'glass')
  p.box(0,0,1.421,.372,.326,.082,orange)
  p.box(-.39,.083,.061,.37,.26,.085,dark,metal)
  p.pole(-.383,.078,.073,.628,.052,zinc)
  p.pole(-.383,.078,.617,.89,.022,steel)
  p.box(-.383,.078,.891,.285,.059,.052,rubber)
  for (let i=0; i<8; i++) {
    const pt = j => [.14+.317*Math.sin(j*Math.PI/8),.097,1.22-.116*j]
    p.beam(pt(i),pt(i+1),.029,.029,rubber,'dark')
  }
}

function rental(p, large) {
  terrace(p,true,3.8)
  const length = p.u-.63, y = -1.24
  p.box(0,y,.126,length*2,.32,.245,steel,metal)
  const n = large ? 9 : 6
  for (let i=0; i<n; i++) {
    const x = lerp(-length+.63,length-.65,i/(n-1))
    const dock = p.child(x,y)
    dock.box(0,0,.48,.227,.241,.74,0x7e8c89,metal)
    dock.box(0,0,.88,.253,.264,.11,i%3===0 ? orange : teal)
    dock.box(0,.136,.804,.111,.026,.049,light,'light')
    if (i===2 || (i===7 && large)) continue
    bicycle(p.child(x+.168,y+.919,0,1.356+.043*(i%3)),
      [0x6bc0ab,0xcbd7ca,0x70a8b7,0xd4cfac][i%4],i%3!==1)
  }
  if (large) {
    // The Ichon return stands are open to the sky, leaving an unbroken
    // view over the cycle baskets towards Nodeul and the gold tower.
    const stand = p.child(-length+.187,.327,0,1.421)
    stand.box(0,0,.68,.864,.391,1.327,steel,metal)
    stand.box(0,.04,1.341,1.269,.589,.17,lake,metal)
    stand.box(0,.194,.941,.691,.077,.348,dark,'glass')
    stand.box(0,.233,.693,.336,.041,.071,light,'light')
    stand.text('자전거 대여',0,.349,1.337,1.22,.218,lake)
    pump(p.child(length-.329,1.421))
    return
  }
  for (const x of [-length,0,length]) {
    p.box(x,-1.78,1.42,.128,.168,2.86,dark,metal)
    p.beam([x,-1.78,1.7],[x,.33,2.56],.144,.14,zinc)
    p.beam([x,-2.4,2.72],[x,1.06,2.47],.131,.118,steel)
  }
  // A folded barrel roof and a small illuminated fascia.
  const roof = i => [-2.44+i*.45,2.73+.296*Math.sin(i*Math.PI/8)-.023*i]
  for (let i=0; i<8; i++) {
    const [u,z]=roof(i), [v,h]=roof(i+1)
    p.face([-length-.2,u,z],[length+.2,u,z],[length+.2,v,h],[-length-.2,v,h], i%2 ? 0xabccc5 : 0x9ebbb7,metal)
    if (i%2===0) p.box(0,u,z,length*2+.48,.065,.088,steel,metal)
  }
  p.box(0,1.146,2.505,length*2+.51,.132,.209,lake)
  p.box(0,1.121,2.391,length*2+.48,.075,.039,light,'light')
  p.box(-length,1.15,1.224,.117,.133,2.54,dark,metal)
  const plaque = p.child(-length+.105,1.093,0,Math.PI*.49)
  plaque.box(0,0,2.681,2.63,.116,.602,lake)
  plaque.text('자전거 대여',0,.079,2.681,2.57,.56,lake)
  pump(p.child(length-.31,1.39))
}

function parkShop(p) {
  terrace(p,false,4.1)
  const bay = p.child(-1.57,-1.399)
  bay.box(0,0,.36,7.27,2.85,.7,0x958d7e)
  bay.box(0,-1.33,1.83,7.25,.18,2.97,0x447576)
  for (const x of [-3.51,3.51]) {
    bay.box(x,0,1.86,.213,2.79,2.92,0xad825d)
    for (let i=0;i<6;i++) bay.box(x*1.034,-1.135+i*.45,1.77,.098,.074,2.81,wood[i])
  }
  // Glass drinks coolers, an open counter and the park's noodle station.
  for (let i=0; i<3; i++) {
    const x = i*.947-2.921
    bay.box(x,.81,1.663,.907,.875,1.93,0x55706f)
    bay.box(x,1.255,1.73,.84,.035,1.571,0x526d76,'glass')
    for (let j=0; j<4; j++) {
      const z = 1.144+j*.364
      bay.box(x,1.28,z,.853,.038,.026,0xc3dcd6,'light')
      for (let m=0;m<5;m++) {
        const col = [cream,0x9bb6a3,0x956044,0xaf883c,0x9cbac6][(j+i+m*m)%5]
        bay.box(x-.28+m*.143,1.282,z+.103,.088,.034,.157,col)
      }
    }
    bay.box(x,1.276,2.692,.933,.055,.123,0xffe8c6,'light')
  }
  bay.box(1.41,1.161,.63,3.88,.68,1.23,0xb37a55)
  bay.box(1.41,1.232,1.275,4.04,.926,.091,0xd9d2c0)
  bay.box(1.46,-.96,1.632,3.51,.399,1.884,0x4c605f,metal)
  for (let i=0;i<3;i++) {
    bay.box(1.27,-.654,1.053+i*.49,3.72,.26,.065,wood[i])
    bay.box(1.27,-.518,1.112+i*.49,3.65,.037,.034,light,'light')
  }
  for (let i=0;i<3;i++) {
    const x = 1.51+i*.696
    bay.box(x,1.126,1.627,.558,.362,.631,zinc,metal)
    bay.box(x,1.33,1.729,.48,.104,.276,dark,'glass')
    bay.box(x,1.438,1.38,.53,.473,.124,steel,metal)
    bay.tube([x,1.46,1.44],[x,1.46,1.562],.097,cream,9,.157,'stone')
  }
  bay.box(0,.687,3.267,7.886,4.74,.239,0x2e6061,metal)
  bay.box(0,.704,3.41,8.013,4.848,.102,0xbec2ad,metal)
  for (const x of [-3.51,-.589,3.51]) {
    bay.box(x,1.376,1.771,.104,.134,3.1,dark,metal)
    bay.beam([x,1.38,2.46],[x,2.86,3.145],.098,.128,steel)
  }
  bay.box(0,2.94,2.947,7.86,.225,.479,0x215e62,metal)
  bay.box(0,2.786,2.683,7.61,.127,.055,light,'light')
  bay.text('한강매점',.022,3.078,2.952,1.98,.418,0x215e62)
  const end = bay.child(-3.956,.31,0,Math.PI/2)
  end.box(0,0,2.962,2.44,.111,.53,0x24575a)
  end.text('라면  ·  음료',0,.072,2.948,2.39,.472,0x24575a)
  for (let i=0;i<3;i++) {
    const x = 2.35+i*.921
    p.box(x,1.621,.238,.38,.388,.445,0x984634)
    p.box(x,1.621,.479,.454,.452,.064,0xc77456)
  }
  p.box(3.26,1.12,.845,2.82,.61,.115,cream)
  for (const x of [2.07,4.51]) p.box(x,1.12,.41,.135,.516,.813,dark)
  parasol(p.child(3.611,-.918),rust,1.66)
}

function parasol(p,color,r) {
  p.pole(0,0,-.09,2.636,.044,steel)
  p.pole(0,0,.01,.129,.322,dark)
  const point = a => [r*Math.cos(a),r*Math.sin(a),1.994]
  for (let i=0;i<10;i++) {
    const a = point(i*tau/10), b = point((i+1)*tau/10)
    const m = [(a[0]+b[0])*.52,(a[1]+b[1])*.52,1.93]
    const cloth = i%5===0 ? cream : color
    p.face([0,0,2.62],a,m,null,cloth)
    p.face([0,0,2.62],m,b,null,cloth)
    p.beam([0,0,2.577],a,.033,.037,steel)
  }
}

function foldingChair(p,fabric) {
  for (const x of [-.304,.304]) {
    p.beam([x,-.283,-.071],[x,.357,.744],.042,.046,steel)
    p.beam([x,.311,-.071],[x,-.29,.408],.042,.046,steel)
    p.beam([x,.22,.457],[x,.418,.962],.039,.043,steel)
  }
  p.face([-.31,-.292,.407],[.31,-.292,.407],[.31,.233,.354],[-.31,.233,.354],fabric)
  p.face([-.31,.233,.354],[.31,.233,.354],[.31,.419,.966],[-.31,.419,.966],fabric)
  p.beam([-.31,.425,.973],[.31,.425,.973],.049,.054,cream)
}

function picnic(p,color) {
  const base = (x,y,h=.022) => [x,y,p.floor(x,y)+h]
  for (let i=0;i<8;i++) {
    const l = -1.667+i*.404
    p.face(base(l,-.97),base(l+.41,-.97),base(l+.41,1.062),base(l,1.062),i%2 ? 0xbb9070 : 0xd6b78e)
  }
  const table=p.child(0,0,p.floor(.164,-.259)+.021)
  for (let i=0;i<3;i++) {
    table.box(.164,-.371+i*.115,.337,1.118,.103,.044,wood[i])
  }
  for (const x of [-.277,.554]) table.box(x,-.259,.129,.072,.283,.386,zinc,metal)
  for (const x of [-.14,.412]) table.pole(x,-.22,.358,.496,.052,cream,.06)
  const cooler=p.child(1.273,-.4,p.floor(1.273,-.4)+.011)
  cooler.box(0,0,.174,.502,.366,.401,0x69858a)
  cooler.box(0,0,.396,.538,.392,.061,cream)
  const cx=-1.157, cy=.321
  foldingChair(p.child(cx,cy,p.floor(cx,cy),-.987),color)
  foldingChair(p.child(.16,.721,p.floor(.16,.721),.192),0xd1b88a)
  // Open-front sun shelter, two bent fibreglass poles, no closed cabin.
  const t = p.child(-3.212,.084,p.floor(-3.212,.084),-.14)
  const hoop = (a,f) => [Math.cos(a)*(1.219-.128*f),-.84+f*1.65,
    Math.sin(a)*(1.231+.24*f)-.054]
  for (let i=0;i<10;i++) {
    const a = i*Math.PI/10, b = (i+1)*Math.PI/10
    t.face(hoop(a,0),hoop(b,0),hoop(b,1),hoop(a,1),i%5===1 ? cream : color)
    t.face(hoop(a,0),hoop(b,0),[0,-.84,-.061],null,0x77736c)
    for (const f of [0,1]) t.beam(hoop(a,f),hoop(b,f),.041,.041,dark)
  }
  t.box(0,0,-.037,2.326,1.739,.166,0x6b6d5c)
  t.box(-.614,.166,.138,.572,.527,.223,0xbc7450)
}

function timberShade(p,high) {
  terrace(p,true,3.65)
  const w = p.u-1.168, height = high ? 3.011 : 2.732
  const cover = (u,v) => [u,v-.548,height + .057*v*v + .135*Math.sin(u*.82+v*.44)-.108]
  for (const x of [-w,0,w]) {
    const rib = v => {
      const q = cover(x,v)
      q[2] -= .133
      return q
    }
    const h = rib(-.794)[2]
    p.box(x,-1.342,h*.5,.182,.241,h,dark,metal)
    for (let j=-2;j<2;j++) p.beam(rib(j),rib(j+1),.158,.144,steel)
    p.beam([x,-1.329,1.465],rib(1.52),.166,.159,steel)
    p.beam([x,-1.33,1.742],rib(-1.803),.151,.132,steel)
    p.box(x,-1.348,.2,.357,.407,.371,stone)
  }
  // The slat ends follow the roof wave; clear slots let the sun through.
  const n = Math.ceil((2*w+1.44)/.337)
  for (let i=0;i<=n;i++) {
    const x = lerp(-w-.709,w+.709,i/n)
    for (let j=-2;j<2;j++) {
      p.beam(cover(x,j),cover(x,j+1),.229,.149,wood[(i+2)%wood.length],'stone')
    }
    if (i===0) continue
    const dx = (2*w+1.418)/n
    for (const v of [-1.737,.987]) {
      const a=cover(x-dx,v), b=cover(x,v)
      a[2]-=.139; b[2]-=.139
      p.beam(a,b,.117,.167,steel)
      if (v>0 && i%5!==1) {
        a[2]-=.109; b[2]-=.109
        p.beam(a,b,.069,.042,light,'light')
      }
    }
  }
  for (const d of sides) {
    seat(p.child((w*.5)*d,-.09),w-.33)
    lantern(p.child((w+.62)*d,2.165),.665)
  }
  for (let i=1;i<5;i++) {
    p.box(0,-1.432,.589+i*.372,2*w,.116,.125,wood[i])
  }
}

function pavilion(p) {
  terrace(p,false,4.22)
  const count=8, rad=3.42, pole=rad*.712
  const color=0x536165, trim=0x406f67
  function pt(i,r,z) { return [r*Math.cos(i*tau/count),r*Math.sin(i*tau/count),z] }
  for (let i=0;i<count;i++) {
    const A=pt(i,pole,0), B=pt(i+1,pole,0)
    p.pole(A[0],A[1],.015,.187,.236,stone)
    p.pole(A[0],A[1],.16,2.42,.137,0x884a37,.122)
    p.pole(A[0],A[1],2.29,2.47,.203,trim,.241)
    p.beam(pt(i,pole,2.416),pt(i+1,pole,2.416),.189,.196,trim)
    p.beam(pt(i,pole,2.187),pt(i,rad,2.728),.164,.168,0x895038)
    if (i%4!==1) {
      const dx=B[0]-A[0], dy=B[1]-A[1]
      seat(p.child((A[0]+B[0])*.448,(A[1]+B[1])*.448,0,Math.atan2(dy,dx)),1.503,false)
    }
    // Broad charcoal eaves and the slight lift at each corner.
    const eave = (u,v) => {
      const w = v*rad
      const x=lerp(Math.cos(i*tau/count),Math.cos((i+1)*tau/count),u)
      const y=lerp(Math.sin(i*tau/count),Math.sin((i+1)*tau/count),u)
      return [x*w,y*w,2.65 + 1.423*(1-v)**1.71 + .185*(2*u-1)**2*v]
    }
    for (let j=0;j<6;j++) {
      const u=j/6, v=(j+1)/6
      const a=eave(u,1), b=eave(v,1)
      p.face(a,b,eave(v,.61),eave(u,.61),color)
      p.face(eave(u,.61),eave(v,.61),[0,0,4.073],null,color)
      p.beam(a,eave(u,.61),.072,.081,0x657173)
      p.beam(eave(u,.61),[0,0,4.078],.068,.071,0x657173)
      p.beam(a,b,.125,.167,trim)
      p.beam([a[0],a[1],a[2]-.137],[b[0],b[1],b[2]-.137],.072,.071,0xbb8254)
    }
  }
  p.pole(0,0,4.05,4.39,.224,color,.053)
  p.pole(0,0,2.314,3.81,.031,dark)
  p.tube([0,0,2.118],[0,0,2.557],.213,light,8,.257,'light')
}

function recline(p) {
  terrace(p,true,2.71)
  for (const s of [-1.58,0,1.58]) {
    const pt = (x,i) => [s+x,-1.41+i*.154,.326+.565*Math.max(0,i-8)/6+.082*Math.sin(i*.367)]
    for (let i=0;i<15;i++) p.box(s,pt(0,i)[1],pt(0,i)[2],1.173,.138,.082,wood[(i+1)%6])
    for (const x of [-.411,.411]) {
      for (const i of [1,7,13]) p.beam(pt(x,i),[s+x,pt(0,i)[1],0],.083,.077,dark)
      for (let i=0;i<14;i+=2) p.beam(pt(x,i),pt(x,i+2),.09,.089,steel)
    }
  }
  lantern(p.child(-2.816,1.484),.59)
}

function keepSafe(p) {
  p.box(0,0,.817,.102,.117,1.782,steel,metal)
  p.box(0,0,.012,.347,.326,.284,stone)
  p.box(0,0,1.783,.852,.14,.19,0x9c4c33)
  p.box(0,.077,1.776,.596,.045,.053,cream)
  const pt = (a,r,y=.093) => [r*Math.cos(a),y,1.183+Math.sin(a)*r]
  for (let i=0;i<24;i++) {
    const a=i*tau/24, b=a+tau/24, color=i%6<=1?cream:orange
    p.beam(pt(a,.333),pt(b,.333),.134,.137,color,'stone')
    p.beam(pt(a,.409),pt(b,.409),.026,.022,cream)
  }
  p.box(.413,0,.773,.178,.165,.55,0xab5036)
  p.beam([.311,.104,1.163],[.394,.071,.913],.039,.052,cream)
}

function stop(p,variant) {
  terrace(p,variant%2===0)
  if (variant===0) {
    seat(p.child(-.759,-.382),2.722,false)
    pump(p.child(1.403,.14,0,.443))
  } else if (variant===1) {
    const drink = p.child(-1.362,-.059)
    drink.pole(0,0,0,.91,.192,zinc)
    drink.pole(0,0,.822,.984,.213,zinc,.387)
    drink.pole(0,0,.983,1.021,.383,steel)
    drink.pole(0,-.185,.98,1.222,.045,zinc)
    drink.beam([0,-.185,1.213],[0,.042,1.172],.058,.061,zinc)
    for (let i=0;i<9;i++) drink.box(-.276+i*.068,.361,.026,.034,.421,.024,dark)
    seat(p.child(.714,-.206),1.94)
  } else {
    seat(p.child(-.84,-.206),2.072)
    for (let i=0;i<3;i++) {
      const c = p.child(.631+.455*i,.068)
      c.box(0,0,.433,.436,.487,.819,0x828989,metal)
      c.box(0,.25,.682,.338,.041,.197,dark)
      c.box(0,0,.864,.457,.538,.111,[lake,0x53798b,0xc69e54][i],metal)
      for (let j=-2;j<3;j++) c.box(j*.086,.251,.324,.055,.038,.494,wood[j+2])
    }
  }
}

function exercise(p) {
  terrace(p,false,2.79)
  const enamel = 0xd3983d
  // A paired mobiliser, a pair of rotating waist disks, and an air walker.
  const wheelSet=p.child(-3.48,-.62)
  wheelSet.pole(0,0,.01,1.935,.093,lake)
  wheelSet.pole(0,0,.024,.167,.214,steel)
  wheelSet.box(0,0,1.309,1.385,.12,.184,teal,metal)
  for (const r of sides) {
    wheel(wheelSet,.621*r,.141,1.347,.529,enamel,steel)
    wheelSet.tube([.607*r,0,1.332],[.607*r,.185,1.332],.081,steel,7)
    wheelSet.tube([.812*r,.137,1.811],[.812*r,.297,1.811],.042,dark,6)
  }
  const mover=p.child(0,-.481)
  mover.pole(0,0,0,1.47,.112,teal)
  mover.box(0,0,1.354,1.286,.121,.11,lake,metal)
  for (const r of sides) {
    mover.box(.574*r,0,.118,1.18,.151,.147,steel,metal)
    mover.pole(.828*r,0,.101,.274,.321,teal)
    mover.pole(.828*r,0,.271,.328,.394,enamel)
    mover.pole(.828*r,0,.328,.352,.315,steel)
    mover.box(.584*r,0,1.369,.106,.678,.103,dark)
    const x=3.323+.619*r
    p.pole(x,-.515,0,1.275,.084,lake)
    p.beam([x,-.515,1.16],[x,-.966,1.332],.072,.079,enamel)
    p.beam([x,-.524,1.179],[x-.24*r,-.4+.229*r,.293],.081,.092,teal)
    p.box(x-.36*r,-.4+.229*r,.253,.334,.623,.082,steel,metal)
    p.box(x-.36*r,-.4+.229*r,.304,.289,.552,.049,rubber,metal)
  }
  p.box(3.323,-.975,1.327,1.313,.092,.084,enamel,metal)
}

function court(p) {
  terrace(p,false,6.4)
  const green = 0x527c72, clay = 0xab6652
  const rect=(x,y,w,d,z,c)=>p.face([x-w/2,y-d/2,z],[x+w/2,y-d/2,z],
    [x+w/2,y+d/2,z],[x-w/2,y+d/2,z],c)
  rect(0,0,16.55,14.05,.023,green)
  rect(0,-3.816,4.972,5.8,.034,clay)
  for (const r of sides) {
    rect(7.5*r,0,.075,13.51,.044,cream)
    rect(0,6.739*r,15,.078,.044,cream)
    rect(2.49*r,-3.816,.076,5.82,.044,cream)
  }
  rect(0,-.922,5.04,.077,.046,cream)
  const arc = (x,y,r,from,to) => {
    const pt=(t,radius)=>[x+radius*Math.cos(t),y+radius*Math.sin(t),.047]
    for (let i=0;i<36;i++) {
      const a=lerp(from,to,i/36), b=lerp(from,to,(i+1)/36)
      p.face(pt(a,r),pt(b,r),pt(b,r+.077),pt(a,r+.077),cream)
    }
  }
  arc(0,-.929,1.805,0,tau)
  arc(0,-5.198,6.723,-.211,Math.PI+.211)
  arc(0,6.72,1.794,Math.PI,tau)
  p.box(0,-7.131,1.149,.376,.431,2.28,lake,metal)
  p.beam([0,-7.131,2.11],[0,-5.687,3.376],.183,.178,steel)
  p.box(0,-5.645,3.474,1.83,.163,1.114,0xd8d5c2)
  p.box(0,-5.548,3.504,1.633,.021,.94,0x69878d,'glass')
  p.box(0,-5.527,3.318,.645,.022,.503,cream)
  p.box(0,-5.509,3.318,.581,.021,.411,0x6b8085)
  const pt = (i,r=.23,z=3.052) => [Math.cos(i*tau/12)*r,-5.23+r*Math.sin(i*tau/12),z]
  p.box(0,-5.481,3.047,.167,.179,.07,orange,metal)
  for (let i=0;i<12;i++) {
    p.beam(pt(i),pt(i+1),.042,.041,orange)
    p.beam(pt(i),pt(i+1,.134,2.656),.018,.017,cream)
  }
  for (let i=-4;i<=4;i++) {
    p.pole(i*2,-7.97,0,3.217,.051,lake)
    for (let j=0;j<3;j++) p.box(i*2,-7.97,.45+j*1.043,.085,.08,.25,zinc,metal)
  }
  for (let i=0;i<4;i++) p.box(0,-7.97,.139+i,16,.066,.056,lake,metal)
  for (let i=-42;i<42;i++) {
    const x=i*.19
    p.face([x,-7.97,.12],[x+.016,-7.97,.12],[x+.016,-7.97,3.17],[x,-7.97,3.17],steel,metal)
  }
  for (let i=0;i<3;i++) {
    p.box(-8.33-.49*i,0,.22+i*.212,.52,7.637,.43+.408*i,0x98928a)
    p.box(-8.33-.49*i,0,.458+i*.424,.51,7.654,.062,wood[i])
  }
}

function skate(p) {
  terrace(p,false,5.94)
  for (const r of sides) {
    const ramp = p.child(5.03*r,-1.157,0,r<0?Math.PI:0)
    const point = (i,y) => {
      const f=i/11
      return [f*3.066,y,.067+1.69*f*f*f]
    }
    for (let i=0;i<11;i++) {
      ramp.face(point(i,-2.74),point(i,2.74),point(i+1,2.74),point(i+1,-2.74),0xa4ada7)
      for (const d of [-2.74,2.74]) {
        ramp.face(point(i,d),point(i+1,d),[point(i+1,d)[0],d,.025],[point(i,d)[0],d,.025],lake)
      }
    }
    ramp.box(3.661,0,.878,1.194,5.485,1.752,0x818c8a)
    ramp.box(3.088,0,1.757,.147,5.55,.151,rust,metal)
    ramp.box(4.222,0,2.695,.093,5.47,.084,steel,metal)
    for (let j=-2;j<=2;j++) ramp.pole(4.222,1.338*j,1.7,2.71,.041,steel)
  }
  for (let i=0;i<5;i++) p.box(-2.807+i*.456,2.436,.074+i*.072,.464,2.316,.149+i*.144,0xa19789)
  p.box(1.373,2.438,.362,4.322,2.312,.721,0x948f84)
  p.beam([-2.99,1.289,.617],[-.837,1.289,1.213],.069,.067,rust)
  for (const x of [-2.989,-.838]) p.pole(x,1.289,.096,x<-1?.622:1.213,.037,steel)
  p.box(0,-1.174,.548,5.21,.128,.081,lake,metal)
  for (const x of [-2.419,0,2.419]) p.pole(x,-1.174,.039,.548,.036,steel)
}

function rowing(p) {
  terrace(p,true)
  for (const x of [-1.73,1.73]) {
    p.box(x,-.35,.741,.112,.121,1.462,steel,metal)
    p.box(x,-.35,.075,.162,2.432,.134,dark,metal)
    for (const z of [.41,1.011]) p.box(x,-.35,z,.11,2.303,.083,steel,metal)
  }
  for (const r of sides) {
    for (let j=0;j<2;j++) {
      const z=.475+j*.601, hue=[0xc78836,0x3f7e8a,0xad5740,cream][(j+(r===1?0:1))]
      // Inverted training shells in a double-sided dry rack.
      const shell = (i,u) => {
        const t=i/12*2-1, f=Math.sqrt(Math.max(.003,1-t*t))
        return [t*(3.26-.238*j),-.35+r*.68+.365*u*f,z+.086*t*t+.263*f*(1-u*u)]
      }
      for (let i=0;i<12;i++) {
        for (let v=-1;v<1;v+=.5) {
          p.face(shell(i,v),shell(i+1,v),shell(i+1,v+.5),shell(i,v+.5),hue)
        }
        for (const d of sides) p.beam(shell(i,d),shell(i+1,d),.044,.043,cream)
      }
    }
  }
  for (let j=0; j<4; ++j) {
    const x=-4.782+j*.31
    p.beam([x,-1.164,.414],[x,.866,1.062],.043,.047,zinc)
    p.beam([x,.866,1.062],[x,1.278,1.194],.21,.049,j%2?orange:cream)
  }
  for (const y of [-1,.83]) {
    const h = y<0 ? .437 : 1.012
    p.box(-4.319,y,h,1.27,.078,.066,steel,metal)
    for (const x of [-4.816,-3.817]) p.pole(x,y,.032,h,.049,steel)
  }
}

function look(p) {
  p.pole(0,0,.024,.16,.265,dark)
  p.pole(0,0,.126,1.388,.081,zinc)
  p.box(0,0,1.376,.334,.227,.271,dark,metal)
  for (const r of sides) {
    p.tube([r*.083,.146,1.427],[r*.083,-.267,1.537],.063,steel,8,.091)
    p.tube([r*.083,-.255,1.535],[r*.083,-.286,1.542],.078,0x526b75,8,.078,'glass')
    p.box(r*.21,.034,1.311,.101,.32,.084,wood[1])
  }
}

function lookout(p,screen) {
  terrace(p,true,2.746)
  if (screen) {
    const y=-1.707
    // Slotted timber screen, interrupted at sitting and standing eye levels.
    for (let i=0; i<57; ++i) {
      const x=(i-28)*.134
      const a = Math.abs(x+1.366)<1.01, b = Math.abs(x-1.633)<.918
      const space = a || b, gap=a ? 1.236 : .736, h=1.934+.166*Math.cos(x)
      p.box(x,y,(space?gap:h)*.5,.097,.081,space?gap:h,wood[(i+2)%6])
      if (space && h>gap+.4) p.box(x,y,(gap+.4+h)*.5,.097,.081,h-gap-.4,wood[i%6])
    }
    for (const x of [-3.762,-.185,3.762]) p.box(x,y+.076,.897,.084,.081,1.829,dark,metal)
    for (const z of [.317,1.702]) p.box(0,y+.079,z,7.62,.068,.089,steel,metal)
    p.box(-1.35,y+.063,1.231,2.231,.368,.071,wood[0])
    p.box(1.64,y+.063,.719,1.921,.368,.071,wood[1])
    look(p.child(-1.4,-1.113,0,-.093))
    seat(p.child(1.56,-.871),1.976,false)
    const plate=p.child(-3.135,.817,0,.698)
    plate.box(0,0,.88,1.621,.094,.401,0x3a5756)
    plate.text('밤섬     Bamseom',0,.058,.88,1.56,.342,0x3a5756)
    for (const x of [-.601,.601]) plate.pole(x,0,.01,.798,.038,dark)
  } else {
    look(p.child(-1.572,-1.187,0,-.569))
    seat(p.child(.824,-.537),2.235,false)
    for (const x of [-2.647,2.647]) lantern(p.child(x,.964),.642)
  }
}

function picnicTable(p) {
  terrace(p)
  for (const r of sides) {
    p.beam([r*.874,-.513,.016],[r*.874,.24,.721],.094,.095,steel)
    p.beam([r*.874,.513,.016],[r*.874,-.24,.721],.094,.095,steel)
    p.box(r*.874,0,.341,.12,1.884,.091,dark,metal)
    for (let j=0;j<3;j++) p.box(0,r*(.65+.109*j),.434,2.299,.101,.077,wood[1+j])
  }
  for (let i=-3; i<=3; i++) p.box(0,i*.114,.747,2.341,.104,.072,wood[3+i%3])
  parasol(p,teal,1.619)
}

function landing(p) {
  terrace(p,false,3.86)
  // Shallow tiers face away from the path across the flood terrace.
  for (let j=0;j<3;j++) {
    const h=.223*(j+1), w=2*(p.u-.616)
    const y=-1.921+j*.996
    p.box(0,y,h*.5,w,1.014,h,0xa7a49a)
    p.box(0,y-.452,h-.078,w+.04,.126,.148,0xc9c4b6)
    for (const r of sides) {
      const x=(w*.239)*r
      if (j===0 && r===1) continue
      for (let i=0;i<4;i++) p.box(x,y-.218+i*.092,h+.038,3.575,.081,.057,wood[i])
    }
  }
  for (const r of sides) lantern(p.child(r*(p.u-.603),.694))
}

function rack(p,seed) {
  terrace(p)
  for (let i=0;i<5;i++) {
    const x=(i-2)*.918
    for (const r of sides) p.pole(x,.44*r,0,.758,.034,steel)
    p.box(x,0,.751,.065,.88,.067,zinc,metal)
    if ((i+seed)%3===0) bicycle(p.child(x+.165,0,0,(seed%2 ? -1 : 1)*Math.PI*.498),
      [0xca7653,0x668674,0xb3c5c0,0x436880][(seed+i)%4],false)
  }
}

// Walks are discontinuous where the levee narrows. Each slab has two
// grades across it, so the footpath follows the sampled bank, not the lane.
function promenade(kit,sites,a,b,kind) {
  const step=2.4, width=kind===2?1.67:1.851
  let start=null
  const panels=[]
  for (let s=a; s<=b; s+=step) {
    const l=4.574+.136*Math.sin(s*.046)+.067*Math.cos(s*.12)
    const edge=[]
    for (const off of [-1,0,1]) {
      const [x,n]=kit.at(s,-l+off*width/2)
      const h=sites.ground(x,n)
      if (h==null || !sites.clear(x,n,1.13) || sites.occupied(x,n,.23)) break
      edge.push([x,n,h+.047])
    }
    if (edge.length<3) { start=null; continue }
    if (start) {
      const u=start[1], v=edge[1]
      const x=(u[0]+v[0])/2, y=(u[1]+v[1])/2
      const angle=Math.atan2(v[1]-u[1],v[0]-u[0])
      if (sites.clear(x,y,1.52)) panels.push({s,x,y,angle,q:start,r:edge})
    }
    start=edge
  }
  let last=-10, streak=0, previous=null
  const endcap = q => {
    const down = ([e,n,z]) => [e,n,z-.083]
    for (let i=0; i<2; ++i) kit.face(q[i],q[i+1],down(q[i+1]),down(q[i]),stone)
  }
  for (let i=0;i<panels.length;i++) {
    const {s,x,y,angle,q,r}=panels[i]
    if (s-last>step+.01) streak=0
    last=s; streak++
    if (streak<4 && !(panels[i+3]?.s<s+step*3+.01)) continue
    if (previous!==q) {
      if (previous) endcap(previous)
      endcap(q)
    }
    previous=r
    const color=kind===0 ? 0xc5b49c : kind===1 ? 0x969890 : 0xae9477
    kit.footpath?.(q[1],r[1])
    sites.reserve(x,y,angle,step/2+.05,width/2+.11)
    for (let j=0;j<2;j++) kit.face(q[j],q[j+1],r[j+1],r[j],color)
    const rim=kind===2 ? wood[1] : stone
    for (const j of [0,2]) {
      const down=([e,n,h])=>[e,n,h-.093]
      const inner=points=>points[j].map((v,k)=>lerp(v,points[1][k],.093)+(k===2?.014:0))
      kit.face(q[j],r[j],down(r[j]),down(q[j]),rim)
      kit.face(q[j],r[j],inner(r),inner(q),rim)
    }
    const n=kind===2 ? 8 : i%2
    for (let j=0; j<n; j++) {
      const t=j/n
      const point=(i,f)=>q[i].map((a,k)=>lerp(a,r[i][k],f)+(k===2?.018:0))
      kit.face(point(0,t),point(2,t),point(2,t+.008),point(0,t+.008),0x887461)
    }
  }
  if (previous) endcap(previous)
}

export function riverside(kit) {
  const sites = lots(kit), at = sites.place
  const name = (s,text) => at(s,-6.48,5.37,3.53,p=>marker(p,text),{margin:2.06})
  const hire = (s,large) => at(s,-9.728,large?12.76:9.53,6.84,p=>rental(p,large),
    {leads:3.8,margin:2.49,search:43})
  const rest = (s,l,n) => at(s,l,5.089,2.7,p=>stop(p,n))
  const shade = (s,tall) => at(s,-9.726,tall?12.69:9.52,6.314,p=>timberShade(p,tall),
    {leads:3.65,margin:3.34,search:31})
  const shop = (s,l) => at(s,l,12.24,7.762,parkShop,{leads:4.1,margin:3.46,relief:.651})
  const gym = s => at(s,-9.173,11.83,5.711,exercise,{leads:2.79,margin:1.91})
  const mat = (s,l,c) => at(s,-l,10.18,3.978,p=>picnic(p,c),{relief:.238,turn:-.097,margin:1.67})
  const relax = (s,l=-8.564) => at(s,l,6.78,5.39,recline,{leads:2.71})
  const steps = s => at(s,-9.991,12.761,6.53,landing,{leads:3.86})
  const bikes = (s,l=-6.882) => at(s,l,5.65,3.126,p=>rack(p,Math.floor(s/13)))
  const table = (s,l=-8.7) => at(s,l,5.02,4.302,picnicTable,{margin:2.5})
  const view = (s,birds=false) => at(s,-8.42,birds?8.94:6.332,5.246,
    p=>lookout(p,birds),{leads:2.746,margin:1.58})

  // Banpo. Leave the river view ahead of the first Sevit bend open.
  name(19,'반포한강공원')
  hire(87,false)
  mat(137,9.048,0xb98151)
  mat(192,8.975,0x71958e)
  table(264)
  steps(316)
  rest(385,6.57,1)
  shop(468,-16.227)
  table(492)
  mat(553,20.282,0x648d89)
  mat(577,10.022,0xc2ab77)
  rest(621,-6.04,0)
  shade(686,false)

  // North bank up to Dongjak. Lower furniture at the first narrow inlet.
  name(1811,'이촌한강공원')
  rest(1863,6.54,0)
  mat(1920,13.47,0x879373)
  relax(1980)
  rest(2164,-5.815,1)
  view(2266)
  gym(2351)
  table(2437)
  steps(2568)
  mat(2636,8.93,0xbc714c)
  bikes(2690)
  shade(2750,false)

  // Ichon sports grounds. Start with a clear sightline between the
  // bridge and the first shelter, then group the courts and boat racks.
  rest(2974,-6.572,2)
  at(3097,-6.173,5.353,3.55,p=>marker(p,'이촌쉼터'),{margin:1.9})
  shade(3118,true)
  bikes(3151)
  gym(3216)
  at(3317,-16.846,20.878,17.249,court,{margin:3.18,search:52,relief:.94,leads:6.4})
  rest(3404,-6.205,1)
  at(3453,-12.24,21.266,10.511,skate,{margin:2.24,relief:.73,leads:5.94})
  rest(3517,-5.944,2)
  steps(3605)
  table(3707,-17.42)
  rest(3773,6.363,0)
  at(3842,-10.699,11.433,5.589,rowing,{margin:2.155})
  hire(3917,true)

  // Indirect views of Parc.1, Nodeul and the gold tower. Nothing high
  // against the river between the rowing club and the railway.
  rest(4015,-6.495,0)
  view(4136)
  relax(4242)
  rest(4323,6.561,1)
  steps(4399)
  bikes(4521)
  relax(4621)
  view(4706)
  steps(4819)
  rest(4884,-5.941,2)
  relax(5084)
  rest(5177,6.501,0)
  mat(5242,12.781,0xb08354)
  bikes(5387)

  // Return to the lawns beyond the plate girders, then the narrower
  // promenade at Wonhyo and the birdwatching deck opposite Bamseom.
  rest(5611,-6.755,1)
  shop(5728,-16.42)
  table(5751)
  mat(5813,16.273,0x597c74)
  at(5946,-11.541,10.741,8.718,pavilion,{leads:4.22,margin:3.55,relief:.78})
  steps(6084)
  view(6210)
  bikes(6290)
  rest(6503,-6.343,2)
  shade(6591,false)
  relax(6738)
  rest(6846,-6.046,0)
  view(6968)
  rest(7040,6.52,1)
  rest(7551,-5.804,0)
  relax(7721)
  view(7811)
  view(7932,true)
  rest(8054,-5.521,1)
  rest(8182,-6.394,2)
  bikes(8258)
  view(8384)
  rest(8534,6.727,0)

  for (const s of [51,227,2082,2228,2491,4112,4462,4855,4936,5126,6031,6150,6676,6904,7502,7764,8120,8432]) {
    at(s,s%3 ? -6.888 : -9.43,1.439,1.363,p=>keepSafe(p.child(0,0,p.floor(0,0),.739)),{margin:.723})
  }
  for (const [a,b,kind] of [[42,248,0],[278,385,1],[433,702,0],[1789,2023,1],[2314,2534,1],
    [2551,2775,0],[3050,3488,1],[3518,3951,0],[4318,4494,2],[4567,4857,0],[5660,5902,0],
    [6033,6253,2],[6545,6755,1],[6888,7038,0],[7691,7889,0],[7922,8202,2],[8298,8418,0]]) {
    promenade(kit,sites,a,b,kind)
  }
  return sites.occupied
}
