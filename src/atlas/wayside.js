// SPDX-License-Identifier: MIT
// These are scenic placements in metres along the surveyed roads. The
// masonry draws on Zion’s Floor of the Valley Road, the split cedar on
// Yosemite's meadow fences. None of the fittings are navigation markers.
const places = {
  zion: {
    // [begin, end, side] with positive on the rider's right.
    walls: [
      [365,407,1], [794,852,1], [1218,1251,1], [1654,1704,1],
      [2026,2050,1], [3521,3587,1], [4123,4157,1], [7441,7475,1],
      [7671,7745,1], [8029,8073,1], [8518,8553,1], [9152,9182,1]
    ],
    fences: [
      [511,568,1], [4340,4385,-1], [4450,4497,-1], [4949,5008,1],
      [6336,6384,-1], [6892,6947,1], [8764,8837,1]
    ],
    stones: [[54,77,1], [2440,2478,1], [5472,5518,-1], [9760,9796,1]],
    boards: [[43,1,'Riverside Walk'], [4426,-1,'The Grotto']],
    markers: [1591,1619,2495,2524,2633,2754,3211,3256,3990,4045,
      7370,7402,7836,7888,8657,8690,9443,9476]
  },
  yosemite: {
    walls: [
      [365,404,-1], [2282,2316,-1], [2841,2897,-1], [16618,16648,-1],
      [19305,19356,-1], [19636,19668,-1]
    ],
    // Leave the trail and overlook approaches open between fence runs.
    fences: [
      [561,629,-1], [1736,1814,-1], [2057,2124,-1], [3747,3847,-1],
      [4088,4150,-1], [5480,5559,-1], [7264,7370,-1], [7799,7874,1],
      [8386,8468,1], [9341,9397,1], [9632,9741,1], [10636,10699,-1],
      [11202,11294,-1], [11998,12059,-1], [13730,13821,-1],
      [14914,14980,-1], [17076,17190,-1], [17331,17435,-1], [17594,17677,-1]
    ],
    stones: [
      [1587,1618,1], [4550,4595,-1], [6790,6819,-1], [11436,11479,-1],
      [12929,12961,1], [15645,15681,-1], [18136,18174,-1], [19876,19901,-1]
    ],
    boards: [[1487,1,'Bridalveil Fall'], [17315,-1,'El Capitan Meadow'], [19920,-1,'Valley View']],
    markers: [107,143,973,1013,2590,2624,3423,3459,6245,6287,
      8215,8241,9801,9824,9963,9997,12353,12392,12506,12539,
      14263,14312,16268,16304,18736,18777,20126,20163]
  }
}

const sandstone = [0xb97653,0xac6747,0xb77955,0xa8684b,0xbc8560,0xab6042,0xc38861]
const granite = [0x969089,0x928f85,0x837f79,0x908e88,0x9e9a90,0x817e76,0x94928e]
const cedar = [0x806346,0x82674d,0x907353,0x745b43,0x9b7d5e,0x7e6349,0x8c7058]
const fade = (c,f) => {
  const channel = v => Math.min(255,Math.round((v&255)*f))
  return channel(c>>16)<<16 | channel(c>>8)<<8 | channel(c)
}
function sequence(seed) {
  return () => ((seed = (1664525*seed+1013904223)>>>0)/4294967296)
}
const pick = (list,rnd) => list[Math.floor(rnd()*list.length)]
const lerp = (a,b,t) => a.map((x,j) => x+(b[j]-x)*t)

// Capsules on the EN plane, shared with the ground-cover scatter pass.
function footprints() {
  const cells = new Map()
  const key = (x,n) => x*65536+n
  const cell = x => Math.floor(x/10)
  function put(a,b,r) {
    const x = a[0], n = a[1], dx = b[0]-x, dn = b[1]-n
    const item = {x,n,dx,dn,r,inv:1/(dx*dx+dn*dn||1)}
    for (let i=cell(Math.min(x,b[0])-r); i<=cell(Math.max(x,b[0])+r); i++) {
      for (let j=cell(Math.min(n,b[1])-r); j<=cell(Math.max(n,b[1])+r); j++) {
        const id=key(i,j), row=cells.get(id)
        if (row) row.push(item)
        else cells.set(id,[item])
      }
    }
  }
  function hit(x,n,padding=0) {
    for (let i=cell(x-padding); i<=cell(x+padding); i++) {
      for (let j=cell(n-padding); j<=cell(n+padding); j++) {
        const row = cells.get(key(i,j))
        if (!row) continue
        for (const a of row) {
          const u = x-a.x, v = n-a.n
          const t = Math.min(1,Math.max(0,(u*a.dx+v*a.dn)*a.inv))
          if ((u-t*a.dx)**2+(v-t*a.dn)**2 <= (a.r+padding)**2) return true
        }
      }
    }
    return false
  }
  return {put,hit}
}

// Join two matching, convex cross-sections. Each facet gets its own normal.
function join(kit,a,b,colors,tip,split=null) {
  for (let i=0; i<a.length; i++) {
    const j = (i+1)%a.length
    if (split && !j) {
      // The exposed rock face breaks unevenly along a bedding plane.
      const {lo,hi,ridge} = split
      const m=lerp(a[i],a[j],lo), n=lerp(b[i],b[j],hi)
      const crown=lerp(m,n,.44)
      crown[0]+=ridge[0]; crown[1]+=ridge[1]
      kit.face(a[i],m,crown,b[i],colors[i],'dark')
      kit.face(b[i],crown,n,null,fade(colors[i],.972),'dark')
      kit.face(m,a[j],b[j],crown,fade(colors[i],.921),'dark')
      kit.face(crown,b[j],n,null,fade(colors[i],.898),'dark')
    } else kit.face(a[i],a[j],b[j],b[i],colors[i],'dark')
  }
  for (let i=2; i<a.length; i++) {
    kit.face(a[0],a[i],a[i-1],null,tip,'dark')
    kit.face(b[0],b[i-1],b[i],null,tip,'dark')
  }
}

export function wayside(kit,heights) {
  const {route,data} = kit, layout = places[data.id]
  const used = footprints(), trunks = footprints()
  if (!layout) return used.hit
  const desert = data.id==='zion'
  const palette = desert ? sandstone : granite
  const ground = p => heights.sample(p[0],-p[1])

  // Only the full stand carries every trunk. The smaller branch batches
  // will change position as the rider moves.
  for (const mesh of kit.root.children) {
    if (!mesh.isInstancedMesh || !mesh.instanceColor || mesh.renderOrder!==2) continue
    const m = mesh.instanceMatrix.array
    for (let i=0; i<mesh.count*16; i+=16) {
      const p = [m[i+12],-m[i+14]]
      trunks.put(p,p,Math.max(.37,.023*m[i+5]))
    }
  }

  function frame(s,side,extra) {
    const q = route.sample(s,true,true), l=side*(q.width+extra)
    const x = q.x+q.dn*l, n = -q.z-q.dx*l, h = q.y+q.bank*l
    function point(out,height,along=0) {
      return [x+q.dn*out*side+q.dx*along,n-q.dx*out*side+q.dn*along,h+height]
    }
    return {point,x,n,h,floor:heights.sample(x,-n)-h,dx:q.dx,dn:q.dn}
  }
  function deck(s,pad) {
    return data.bridges.some(([a,b]) => s>=a-pad && s<=b+pad)
  }

  function wall(start,end,side) {
    const rnd = sequence(start+349), grain=sequence(739+start)
    const edge = s => frame(s,side,1.06)
    const height = (desert ? .534 : .414)+.084*rnd()
    const mortar = desert ? 0x704331 : 0x504e49
    const beds = desert ? [0,.12,.48,.78,1] : [0,.22,.69,1]
    const rows = beds.length-1
    function course(s,i,p) {
      if (!i) return Math.min(ground(p.point(.34,0)),ground(p.point(-.34,0)))-p.h-.115
      const t = Math.min(1,(s-start)/2.4,(end-s)/2.4)
      const rise = .45+.55*t*t*(3-2*t)
      const f = beds[i]
      const ripple = .016*Math.sin(.89*s+i*1.6)+.009*Math.sin(2.13*s-.91*i)
      return -.101+(height+.101)*rise*f+ripple
    }
    // A recessed mortar core stays out of the sunlight in the open joints.
    const columns = Math.ceil((end-start)/1.25)
    let prev
    for (let i=0; i<=columns; i++) {
      const s = start+(end-start)*i/columns, p=edge(s)
      if (deck(s,8) || trunks.hit(p.x,p.n,.526)) return
    }
    for (let i=0; i<=columns; i++) {
      const s = start+(end-start)*i/columns, p=edge(s)
      const top = course(s,rows,p)-.075, foot = course(s,0,p)+.023
      const a = [p.point(-.212,foot),p.point(.212,foot),p.point(.212,top),p.point(-.212,top)]
      if (prev) {
        for (let j=1; j<4; j++) {
          const n=(j+1)%4
          kit.face(prev[j],prev[n],a[n],a[j],mortar,'dark')
        }
        used.put(lerp(prev[0],prev[1],.5),lerp(a[0],a[1],.5),.41)
      }
      prev = a
    }
    // Unequal beds, staggered headers, battered lower faces and chipped
    // edges keep the stonework readable as the road turns underneath it.
    for (let i=0; i<rows; i++) {
      const cap = i===rows-1
      let a = start
      while (a<end) {
        const b = a+(i===1 ? .45 : .66)+(cap ? .79 : .72)*rnd()
        const stop = end-b<.47 ? end : b
        const c = fade(pick(palette,rnd),(cap?1.097:.906+i*.031)*(.943+.125*rnd()))
        const depth = (.291+.035*rnd())-(cap ? -.025 : .015*i)
        function section(s,sign) {
          const p=edge(s)
          const lo=course(s,i,p)+.006, hi=course(s,i+1,p)-.005
          const cut=Math.min((hi-lo)*.29,.029+rnd()*.057)
          const outer=depth-.019*rnd(), lip=-depth+.036*rnd()
          const pt=(u,z) => p.point(u,z,sign*(.008+.013*rnd()))
          return [
            pt(lip,lo+cut*.56), pt(lip+cut*.72,lo), pt(outer,lo),
            pt(outer-.017,hi-.58*cut), pt(outer-cut,hi),
            pt(lip+cut,hi), pt(lip+.011,hi-cut)
          ]
        }
        const tone = [.78,.69,.91,.98,1.051,1.096,1]
        const q=edge(a), chip=side*(.012+.032*grain())
        const split = cap || grain()<.267 ? null : {
          lo:.27+.43*grain(), hi:.23+.54*grain(), ridge:[-q.dn*chip,q.dx*chip]
        }
        join(kit,section(a,1),section(stop,-1),tone.map(v=>fade(c,v)),fade(c,.89),split)
        a = stop
      }
    }
  }

  function fence(start,end,side) {
    const rnd = sequence(start+2131), grain=sequence(start+6391)
    const spans = Math.round((end-start)/(desert?2.78:3.04))
    const offset = 1.35+.18*rnd()
    let last
    for (let i=0; i<=spans; i++) {
      const s = start+(end-start)*i/spans
      const p = frame(s,side,offset+.064*Math.sin(.11*s)+.04*rnd())
      if (deck(s,8) || trunks.hit(p.x,p.n,.275)) {
        last=undefined
        continue
      }
      const color = fade(pick(cedar,rnd),desert?1.081:.895)
      const w = .08+.025*rnd(), h = .75+.102*rnd()
      const lean = .055*rnd()-.027, tilt = .053*rnd()-.026
      function face(u,v,t) {
        const shift = t>0?1:0
        return p.point(u*w+shift*lean,t+shift*(v*tilt-.018*u),v*w+.013*shift)
      }
      const shape = [[-1,-.79],[-.62,-1],[1,-.86],[.88,.972],[-.79,1],[-1,.57]]
      const bottom = shape.map(([u,v])=>face(u,v,p.floor-.133))
      const top = shape.map(([u,v])=>face(u,v,h))
      join(kit,bottom,top,[.89,.84,.88,.93,1.12,1].map(v=>fade(color,v)),fade(color,1.31))
      const rails = [.124+.037*rnd(),.549+.036*rnd()].map(z=>p.point(lean*z/h,z))
      if (last) {
        for (let k=0; k<2; k++) {
          const a = last.rails[k], b = rails[k]
          const c = fade(pick(cedar,rnd),desert?1.097:1.024)
          const u = (desert ? .066 : .058)+.011*rnd(), v = u*(.89+.31*rnd())
          function section(q,center,skew) {
            const check=.22-.76*grain()
            const cross = [[-1,-.53],[.31,-1],[1,-.27],[.84,.88],[-.86,1],
              [-.92,check+.214],[-.82,check+.042],[-1,check]]
            return cross.map(([x,y])=>[
              center[0]+side*q.dn*x*u, center[1]-side*q.dx*x*u,
              center[2]+v*(y+skew*x)
            ])
          }
          const head = section(last,a,.28*rnd()-.14), tail=section(p,b,.28*rnd()-.14)
          // The ends disappear into mortises. Omit their closed faces.
          const shades = [.62,.77,.87,1.22,1.054,.805,.976,.921]
          for (let j=0; j<head.length; j++) {
            const next=(j+1)%head.length
            kit.face(head[j],head[next],tail[next],tail[j],fade(c,shades[j]),'dark')
          }
        }
        used.put(last.rails[0],rails[0],.214)
      }
      if (i===0 || i===spans) {
        // Sink a short diagonal stay behind each end post.
        const sign = i===0?1:-1
        const foot = frame(s+1.621*sign,side,offset+.324)
        const low=foot.point(0,foot.floor-.074)
        const high=p.point(.068,.514)
        kit.beam(low,high,.105,.116,fade(color,.943),'dark')
        used.put(low,high,.188)
      }
      used.put(rails[0],rails[0],.25)
      last = {dx:p.dx,dn:p.dn,rails}
    }
  }

  // A line of set boulders leaves gaps for walkers at the pullouts.
  function stones(start,end,side) {
    const rnd=sequence(start+1601)
    for (let s=start; s<end; s+=1.995+1.16*rnd()) {
      const p=frame(s,side,1.52+.59*rnd())
      if (deck(s,7) || trunks.hit(p.x,p.n,.7)) continue
      const c=pick(palette,rnd), a=.357+.226*rnd(), b=.292+.143*rnd()
      const h=.332+.342*rnd(), n=desert?6:8
      const base=[], belt=[], top=[]
      const tilt=.226*rnd()-.113, crown=.34+.51*rnd()
      for (let i=0; i<n; i++) {
        const theta=2*Math.PI*(i+.194*rnd())/n, u=b*Math.cos(theta), v=a*Math.sin(theta)
        const foot=p.point(u,p.floor,v)
        foot[2]=ground(foot)-.172
        base.push(foot)
        belt.push(p.point(u+.076*Math.sin(theta*3.7),p.floor+h*(.35+.36*rnd()),v+.086*Math.sin(theta*2.1)))
        top.push(p.point(u*crown+tilt,p.floor+h+.053*rnd()+tilt*v,crown*v))
      }
      for (let i=0; i<n; i++) {
        const j=(i+1)%n
        kit.face(base[i],base[j],belt[j],belt[i],fade(c,.69+.161*rnd()),'dark')
        const shade=.891+.179*rnd()
        kit.face(belt[i],belt[j],top[j],null,fade(c,shade),'dark')
        kit.face(top[j],top[i],belt[i],null,fade(c,shade+.052),'dark')
        if (i>=2) kit.face(top[0],top[i-1],top[i],null,fade(c,1.113),'dark')
      }
      used.put(p.point(0,0,-a*.57),p.point(0,0,a*.57),b+.112)
    }
  }

  function marker(s,side) {
    const p=frame(s,side,.93)
    if (deck(s,10) || trunks.hit(p.x,p.n,.28)) return
    const wood=desert?0x805c44:0x6c6251
    const edge=desert?0xb18a69:0x9b9081
    const rim=side===1?0xe4dfc3:0xe6b66a
    const angle=Math.atan2(-p.dx,p.dn)
    const mid=(.643+p.floor)*.5
    kit.box(p.point(0,mid),[.113,.101,.90-p.floor],wood,angle,'dark')
    kit.box(p.point(0,.763),[.115,.103,.041],edge,angle,'dark')
    for (const v of [-1,1]) {
      const at=(x,z)=>p.point(x,z,v*.053)
      kit.face(at(-.048,.555),at(.048,.555),at(.048,.736),at(-.048,.736),0x443a32,'metal')
      const q=(x,z)=>p.point(x,z,v*.057)
      kit.face(q(-.037,.59),q(.037,.59),q(.037,.705),q(-.037,.705),rim,'stone')
    }
    used.put(p.point(0,0),p.point(0,0),.159)
  }

  // Turn each board slightly inwards. Its two posts reach the actual
  // triangle surface independently on the sloped shoulders.
  function board(s,side,text) {
    const p=frame(s,side,2.997)
    if (deck(s,12) || trunks.hit(p.x,p.n,1.85)) return
    const w = text.length>15?2.959:text.length>12?2.628:2.216
    const a = Math.atan2(-p.dx,p.dn)-side*.316, x=Math.cos(a), n=Math.sin(a)
    const at = (u,v,h) => [p.x+u*x+v*n,p.n+u*n-v*x,p.h+h]
    const box = (u,v,h,d,color,kind='dark') => kit.box(at(u,v,h),d,color,a,kind)
    const stain=desert?0x583723:0x49392a
    const lath=desert?0x985d38:0x75553b
    const face=1.202+p.floor
    for (const sign of [-1,1]) {
      const u=sign*(w*.5-.26), foot=ground(at(u,0,0))-p.h-.129
      box(u,-.101,(face+.266+foot)*.5,[.171,.187,face+.266-foot],lath)
      box(u,-.101,face+.268,[.185,.196,.039],0x926e4f)
      for (const offset of [-.172,.172]) {
        const nut=sign*(w*.5-.06)
        kit.tube(at(nut,.088,face+offset),at(nut,.109,face+offset),.023,0x806f5a,6)
      }
      box(u,-.101,foot+.155,[.205,.207,.17],0x51453e,'metal')
    }
    box(0,.039,face,[w,.109,.572],stain)
    box(0,.021,face+.306,[w+.099,.185,.074],lath)
    box(0,.033,face-.303,[w+.035,.15,.056],fade(lath,.824))
    for (let i=0; i<3; i++) {
      box(0,-.035,face+.177*(i-1),[w-.045,.039,.168],fade(lath,.76+.047*i))
    }
    kit.label(text,at(0,.101,face),[n,-x],w-.218,.423,0xf6ebca,stain)
    used.put(at(-w*.5,0,0),at(w*.5,0,0),.296)
  }

  function bench(s,side) {
    const p=frame(s,side,3.196)
    if (deck(s,10) || trunks.hit(p.x,p.n,1.48)) return
    const b=(u,h,v)=>p.point(u,p.floor+h,v)
    const angle=Math.atan2(p.dn,p.dx)
    for (const v of [-.659,.659]) {
      const bottom=ground(b(0,0,v))-p.h-p.floor-.092
      kit.box(b(0,(.313+bottom)*.5,v),[.232,.398,.313-bottom],palette[2],angle,'dark')
      kit.box(b(0,.352,v),[.131,.565,.119],0x533e2f,angle,'dark')
      kit.beam(b(.196,.254,v),b(.296,.947,v),.075,.082,0x5c4533,'dark')
    }
    for (let j=0;j<3;j++) {
      kit.box(b(j*.175-.175,.436,0),[1.864,.161,.063],cedar[j+1],angle,'dark')
    }
    for (let j=0;j<2;j++) {
      kit.box(b(.193+j*.022,.707+j*.165,0),[1.902,.064,.152],cedar[j+3],angle,'dark')
    }
    used.put(b(0,0,-.807),b(0,0,.807),.499)
  }

  for (const row of layout.walls) wall(...row)
  for (const row of layout.fences) fence(...row)
  for (const row of layout.stones) stones(...row)
  for (const row of layout.boards) board(...row)
  for (const s of layout.markers) {
    marker(s,-1)
    marker(s,1)
  }
  if (desert) {
    bench(51,1)
    bench(4433,-1)
  } else {
    bench(1496,1)
    bench(17308,-1)
  }
  return used.hit
}
