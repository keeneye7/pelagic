// Brooklyn waterfront. East, north, height in metres. On the bridges the
// local x axis points toward Manhattan and local y points to the rider's right.
const TAU = Math.PI * 2
const lerp = (a,b,t) => a+(b-a)*t
const clamp = (x,a,b) => Math.max(a,Math.min(b,x))
const mix = (a,b,t) => a.map((v,i)=>lerp(v,b[i],t))
const offset = (p,x,y,z) => [p[0]+x,p[1]+y,p[2]+z]
const iron = 0x425965, steel = 0x698ca1, sky = 0x87a8b7, joint = 0x345165
const deep = 0x2e3b43, shale = 0x646e70, sand = 0xc2b6a6, limestone = 0xd2c7b6
const amber = 0xffc478, pearl = 0xffe5bd, road = 0x60666a
const both = [-1,1]

// A common frame for the two road spans, buildings and articulated train.
function frame(kit, centre, angle=0, hand=1) {
  const c=Math.cos(angle), s=Math.sin(angle)
  const point=([x,y,z])=>[centre[0]+c*x-hand*s*y,centre[1]+s*x+hand*c*y,z+(centre[2]||0)]
  const box=(p,size,col,kind='stone',yaw=0)=>kit.box(point(p),size,col,angle+hand*yaw,kind)
  const beam=(a,b,w,h,col,kind='metal')=>kit.beam(point(a),point(b),w,h,col,kind)
  const tube=(a,b,r,col,n=8,r2=r,kind='metal')=>kit.tube(point(a),point(b),r,col,n,r2,kind)
  const face=(a,b,c,d,col,kind='stone')=>kit.face(point(a),point(b),point(c),d&&point(d),col,kind)
  const wall=(a,b,c,d,col,options)=>kit.facade(point(a),point(b),point(c),point(d),col,options)
  // Flat web, tension rod or edge stripe. Use two planes for fine wires
  // that must read from both the deck and the waterfront.
  function strip(a,b,off,col,kind='metal') {
    const u=off.map(q=>q/2)
    face(offset(a,-u[0],-u[1],-u[2]),offset(b,-u[0],-u[1],-u[2]),
      offset(b,...u),offset(a,...u),col,kind)
  }
  function wire(a,b,w,col,kind='metal') {
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2], h=Math.hypot(dx,dy)
    if(h<.01) {
      strip(a,b,[w,0,0],col,kind);strip(a,b,[0,w,0],col,kind)
    } else {
      const k=w/Math.hypot(h,dz)
      strip(a,b,[-w*dy/h,w*dx/h,0],col,kind)
      strip(a,b,[-k*dx*dz/h,-k*dy*dz/h,h*k],col,kind)
    }
  }
  return {point,box,beam,tube,wall,face,strip,wire,angle}
}

function profile(samples) {
  return s=>{
    let l=0,r=samples.length-1
    while(l+1<r) {
      const i=(l+r)>>1
      if(samples[i][0]<=s)l=i
      else r=i
    }
    const [a,low]=samples[l],[b,high]=samples[r]
    return lerp(low,high,(s-a)/(b-a))
  }
}

function span(kit,b) {
  const [a,z]=b.axis,dx=z[0]-a[0],dy=z[1]-a[1]
  const angle=Math.atan2(dy,dx),length=Math.hypot(dx,dy)
  const project=p=>((p[0]-a[0])*dx+(p[1]-a[1])*dy)/length
  const towers=b.towers.map(project),deck=profile(b.deck)
  const upper=b.upperDeck&&profile(b.upperDeck)
  return {...frame(kit,a,angle,-1),length,towers,deck,upper,top:b.towerHeight}
}

function ranges(a,b,count,fn) {
  for(let i=0;i<count;i++)fn(lerp(a,b,i/count),lerp(a,b,(i+1)/count),i)
}

// Thin steel decking. Splitting into panels keeps material transitions and
// shadows attached to the measured vertical curve, including the long ramps.
function girder(f,a,b,lo,hi,u,v,depth,top,side,base) {
  f.face([a,lo,u],[a,hi,u],[b,hi,v],[b,lo,v],top,'dark')
  for(const y of [lo,hi])
    f.face([a,y,u],[b,y,v],[b,y,v-depth],[a,y,u-depth],side,'metal')
  f.face([a,lo,u-depth],[a,hi,u-depth],[b,hi,v-depth],[b,lo,v-depth],base,'metal')
}

function manhattanDeck(f) {
  const {deck,upper,length,beam,box,face,wire,strip}=f
  const lanes=[-13.65,-4.35,4.15,11.55]
  const n=184
  ranges(0,length,n,(a,b,i)=>{
    const m=(a+b)/2, x=deck(a),z=deck(b),u=upper(a),v=upper(b)
    girder(f,a,b,-16.9,12.04,x,z,1.2,road,iron,deep)
    for (const [lo,hi] of [[-14.55,-4.1],[3.92,12.42]]) {
      girder(f,a,b,lo,hi,u,v,.87,road,steel,joint)
      for(const y of [lo+.22,hi-.22])
        strip([a,y,u+.32],[b,y,v+.32],[0,0,.65],0x929795)
      strip([a,(lo+hi)/2,u+.05], [m,(lo+hi)/2,(u+v)/2+.05],[0,.145,0],0xe2dfcd,'stone')
    }
    for(const y of [-2.74,2.74])
      strip([a,y,x+.04],[b,y,z+.04],[0,.12,0],sand,'stone')
    // Tracks on the lower level. The elevated cycleway attaches on the NE.
    for(const y of [-11.4,-7.54,5.97,9.55]){
      strip([a,y,x+.045],[b,y,z+.045],[0,2.65,0],0x373735,'dark')
      for(const edge of both) {
        const t=y+edge*.735
        strip([a,t,x+.17],[b,t,z+.17],[0,.106,0],0xb5aea0)
      }
    }
    const transfer=i%2===0
    if(transfer)beam([a,-15.3,x-1.37],[a,12.07,x-1.37],.42,.64,iron)
    for(const y of lanes){
      const outer=y===11.55
      const left=[a,y,x+.2],right=[b,y,z+.2],top=[a,y,u-.61],end=[b,y,v-.61]
      // Warren truss. The nearest flange and gusset plates carry the detail.
      const low=transfer?left:right,high=transfer?end:top
      if(outer) {
        beam(top,end,.54,.48,steel)
        beam(left,right,.54,.72,steel)
        beam(low,high,.34,.46,iron)
        beam(left,top,.39,.43,steel)
        const dx=high[0]-low[0],dz=high[2]-low[2],scale=.45/Math.hypot(dx,dz)
        for(const sign of both) {
          const shift=[dz*scale*sign/2,.175,-dx*scale*sign/2]
          strip(offset(low,...shift),offset(high,...shift),[0,.18,0],sky)
        }
        strip([a,y+.28,x+.48],[b,y+.28,z+.48],[0,0,.092],sky)
        strip([a,y+.22,x+.22],[a,y+.22,u-.42],[.085,0,0],sky)
        for(const [h,dir] of [[x+.04,1],[u-.04,-1]]) {
          const o=y+.245,q=.34*dir
          face([a-1.12,o,h+q],[a+1.12,o,h+q],[a+.27,o,h+q*4.1],[a-.27,o,h+q*4.1],transfer?steel:0x638396,'metal')
          // A row of rivet heads, kept flat to avoid dense tiny cylinders.
          for(const e of both)strip([a+e*.204,o+.012,h+2*q],[a+e*.204,o+.012,h+2*q+.086],[.086,0,0],0xa4b8bc)
        }
        if(i%3===0){
          const h=u-.65
          box([a,y+.29,h],[.44,.31,.21],deep,'metal')
          box([a,y+.46,h-.056],[.32,.091,.12],pearl,'light')
        }
      } else {
        wire(top,end,.55,steel)
        wire(left,right,.6,iron)
        wire(low,high,.41,steel)
        wire(left,top,.38,steel)
      }
    }
    if(i%5===2){
      const y=-15.45
      beam([a,y,x+.24],[a,y,u+5.5],.14,.14,iron)
      beam([a,y,u+5.5],[a,y+3.25,u+6.24],.13,.14,shale)
      box([a,y+3.3,u+6.15],[.4,1.05,.16],pearl,'light')
    }
  })
  // Lateral floor beams and braces over Plymouth Street. There is a second
  // underpass near Jay Street where the ground path approaches the ramp.
  for(const [a,b] of [[485,590],[80,222]]) {
    ranges(a,b,12,(s,t,i)=>{
      const h=deck(s)-1.27
      beam([s,-16.76,h],[s,11.75,h],.34,.54,joint)
      for(const y of [-14,-6,2,10]){
        beam([s,y,h-.16],[t,y,deck(t)-1.43],.43,.81,iron)
        if(y<10)wire([s,y,h-.46],[t,y+8,deck(t)-1.77],.21,steel)
      }
      if(i%3===1)box([s,0,h-.43],[.29,1.8,.1],amber,'light')
    })
  }
}


// Above the river the four Manhattan Bridge columns are open built-up girders.
// Near the path, separate running chords, diagonals and brackets catch the sun.
function steelTower(f,s) {
  const {box,beam,wire,tube,strip,face,top}=f
  const y0=f.deck(s),columns=[-13.65,-4.35,4.15,10.9]
  const cap=top-2.4
  const block=(z,w,d,h,col)=>box([s,-.55,z],[w,d,h],col)
  block(1.3,19,41.5,6.3,0x777267)
  block(5.0,16,39.4,2.25,0x9a9386)
  block(6.35,16.7,40.3,.56,0xb0ac9e)
  for(const c of columns){
    const side=c<0?-1:1
    const leg=c+side*.12
    const wide=c===10.9?1.04:1.24
    // Shoes, projecting collars and cable saddles.
    box([s,c,7.22],[6.1,4.2,1.45],iron,'metal')
    box([s,c,8.2],[5.65,3.8,.66],sky,'metal')
    for(const k of both)for(const j of both)
      box([s+1.77*j,c+k*wide,(8.44+cap)/2],[.48,.43,cap-8.44],steel,'metal')
    const bays=19
    ranges(8.47,cap,bays,(a,b,i)=>{
      for(const e of both){
        const x=s+1.80*e, y=c+e*(wide+.09), col=i%3?joint:iron
        const A=[x,c-wide,a], B=[x,c+wide,b], C=[x,c+wide,a], D=[x,c-wide,b]
        wire(A,B,.23,col)
        strip(C,D,[0,.29,0],steel)
        strip(A,C,[0,0,.27],sky)
        // Slender open-web sides with a second diagonal in the outer column.
        const p=[s-1.74,y,a],q=[s+1.74,y,a]
        strip(p,q,[0,0,.39],steel)
        wire(i%2?p:q,[s+(i%2?1:-1)*1.74,y,b],.29,steel)
        if(c===10.9)wire(i%2?q:p,[s+(i%2?-1:1)*1.74,y,b],.21,sky)
      }
      if(i%4===1)box([s,leg,a+.13],[4.3,2*wide+.58,.46],iron,'metal')
    })
    // Offset at the cycleway keeps the lower collar inside the truss.
    for(const h of [y0-2.47,y0+7.48,cap-7.4,cap-1.3]){
      box([s,c,h],[4.9,wide*2+1.01,.69],joint,'metal')
      box([s,c,h+.37],[5.2,wide*2+1.25,.16],sky,'metal')
    }
    box([s,c,cap],[5.6,3.92,1.14],steel,'metal')
    box([s,c,cap+.62],[6.56,4.36,.27],sky,'metal')
    box([s,c,cap+1.09],[4.42,3.16,.72],deep,'metal')
    for(const e of both){
      const x=s+e*2.08
      tube([x,c,cap+.77],[x,c,cap+1.31],.51,sky,7,.27)
      tube([x,c,cap+1.27],[x,c,cap+1.83],.30,steel,7,.53)
      tube([x,c,cap+1.83],[x,c,cap+2.25],.53,sky,7,.21)
      tube([x,c,cap+2.25],[x,c,cap+2.86],.17,iron,6,.03)
      // Twin projecting scroll brackets and a circular rosette.
      for(const t of both){
        const arc=i=>[x+1.10*e*(1-Math.cos(i*1.5)),c+t*1.3,cap-.46-2.76*(1-Math.sin(i*1.5))]
        ranges(0,1,4,(a,b)=>strip(arc(a),arc(b),[0,.31,0],sky))
      }
      tube([x,c,cap-.04],[x+e*.83,c,cap-.04],.39,joint,10)
      tube([x+e*.83,c,cap-.04],[x+e*1.04,c,cap-.04],.24,sand,8)
    }
  }
  for(let j=0;j<3;j++){
    const l=columns[j],r=columns[j+1],mid=(l+r)/2,sw=(r-l)/2-1
    const crown=cap-6.52
    for(const e of both) {
      const x=s+e*1.72
      // Two lattice spandrels and open arches beneath the upper transverse girder.
      for(const z of [cap-1.9,crown,y0+14.25,y0+9.9,y0-1.1,y0-6.0]){
        beam([x,l,z],[x,r,z],.46,.83,steel)
        strip([x+.3*e,l,z+.38],[x+.3*e,r,z+.38],[0,0,.117],sky)
      }
      ranges(l,r,5,(a,b,i)=>{
        for(const h of [cap-6.34,y0+10.1,y0-5.93])
          wire([x,a,h+(i%2)*4.16],[x,b,h+(1-i%2)*4.16],.27,steel)
      })
      for(const h of [crown-.41,y0+9.47]){
        const arc=i=>[x,mid-sw*Math.cos(i),h-(1-Math.sin(i))*3.22]
        ranges(0,Math.PI,10,(a,b,i)=>{
          const p=arc(a),q=arc(b)
          beam(p,q,.35,.45,steel)
          if(i>0&&i<9&&i!==5&&i!==4)strip(p,[x,p[1],h],[0,.18,0],sky)
        })
      }
      // Diagonal braces below the road and colour contrast in the lower portal.
      wire([x,l,8.84],[x,r,y0-5.97],.48,iron)
      wire([x,r,8.84],[x,l,y0-5.97],.48,steel)
      if(j!==1){
        for(const [a,b] of [[y0+14.53,(y0+14.53+crown-5)/2],[(y0+14.53+crown-5)/2,crown-5]]){
          wire([x,l,a],[x,r,b],.27,steel)
          wire([x,r,a],[x,l,b],.27,steel)
        }
      }
    }
    for(const h of [y0-.82,cap-1.9])
      face([s-1.72,l,h],[s+1.72,l,h],[s+1.72,r,h],[s-1.72,r,h],joint,'metal')
  }
  for(const t of [-13.65,10.9]){
    box([s,t,top+.38],[.35,.35,.55],0xff6444,'light')
    box([s,t,cap-7.35],[.84,3.91,.22],0xe5c393,'light')
  }
}

// The real cycleway passes above a return loop and then alongside the rails.
// Keep the approach piers out of both the lower streets and the flyover loop.
function manhattanSupports(f) {
  const {deck,box,beam,wire,face}=f
  for(const [a,b,n] of [[8,401,10],[1429,f.length-17,12]]){
    for(let j=0;j<=n;j++){
      const s=lerp(a,b,j/n)
      if(s>35&&s<227)continue
      const top=deck(s)-1.47
      box([s,-1.75,top-.72],[2.79,31,1.6],shale)
      for(const y of [-13.5,-1.6,10.2]){
        box([s,y,top/2-1.5],[2.5,2.22,top+1.32],0x767976)
        box([s,y,top-3.1],[3.32,3.48,1.1],0x888781)
        for(const e of both)
          beam([s,y,top-6],[s,y+e*3.25,top-1.2],1.55,.88,shale)
      }
    }
  }
  for(const s of [450,1374]){
    const h=deck(s)-2.02,half=17.95
    box([s,-.2,h/2-1.7],[half*2,43,h+3.4],0x958f83)
    for(const e of both){
      const x=s+half*e
      box([x,-.2,h-4],[.72,44,.76],0xb6ab97)
      for(let i=-4;i<=4;i++){
        const t=i*4.4
        box([x+.08*e,t,h-10.47],[.14,2.64,6.2],0x5f6665,'dark')
        box([x+.25*e,t,h-13.7],[.66,3.1,.27],limestone)
        for(let j=0;j<4;j++){
          const y=t-1.29+.86*j
          wire([x+.17*e,y,h-13.56],[x+.17*e,y,h-7.34],.12,shale)
        }
      }
      for(let i=0;i<7;i++)box([s+6*(i-3),21.3*e-.2,h/2],[1.8,.96,h],0xb2aa9c)
      for(let i=1;i<9;i++){
        const z=i*h/9
        face([x+.02*e,-20,z],[x+.02*e,20,z],[x+.02*e,20,z+.117],[x+.02*e,-20,z+.117],0x80766b)
      }
    }
    box([s,-.2,h-.84],[36.7,45,1.25],sand)
    box([s,-.2,h-.08],[37.34,45.6,.48],limestone)
  }
}

// Four independent main cables. Parabolic main-span sag and tangent side
// spans give a readable silhouette at long range without a dense tube mesh.
function suspension(f,brooklyn=false) {
  const {deck,towers:[left,right],wire,beam,tube}=f
  const ys=brooklyn?[-13.63,-1.86,1.86,13.63]:[-13.65,-4.35,4.15,10.9]
  const high=f.top-(brooklyn?4.8:1.24), paint=brooklyn?0x766656:0x84a0ad
  const endpoints=brooklyn?[left-283.5,right+283.5]:[450,1374]
  const low=deck((left+right)*.5)+(brooklyn?2.5:9.35)
  for(const y of ys) {
    const near=y===10.9
    for(const [a,b,n,side] of [[endpoints[0],left,30,-1],[left,right,56,0],[right,endpoints[1],30,1]]){
      const anchor=deck(side<0?a:b)+.4
      const curve=t=>{
        const u=side===1?1-t:t
        return [lerp(a,b,t),y,side?lerp(anchor,high,.24*u+.76*u*u):lerp(low,high,(2*t-1)**2)]
      }
      ranges(0,1,n,(t,v,i)=>{
        const p=curve(t),q=curve(v)
        if(near)tube(p,q,.285,paint,6)
        else beam(p,q,brooklyn?.49:.56,brooklyn?.49:.56,paint)
        const [s,,h]=p
        const bottom=deck(s)+.3
        if(i===0||h<bottom+.42)return
        const rod=brooklyn?0x8e7967:0x869aa1
        wire(p,[s,y,bottom],brooklyn?.096:.11,rod)
        if(near){
          wire([s+.31,y,h],[s+.31,y,bottom],.086,0x7e949f)
          beam(offset(p,-.23,0,0),offset(p,.46,0,0),.68,.7,iron)
          for(const hh of [bottom+.36,bottom+2.8]){
            if(h>hh+.2)beam([s,y,hh],[s+.31,y,hh],.23,.22,steel)
          }
        } else if(i%4===1)wire(offset(p,0,0,.09),offset(p,0,0,-.53),.67,brooklyn?0xb29a79:joint)
      })
    }
    if(brooklyn) {
      // Diagonal fan stays distinguish the stone bridge from its neighbour.
      for(const s of [left,right])for(const e of both){
        for(let j=0;j<15;j++){
          const x=s+e*(16+9.42*j)
          wire([s+e*4.2,y,high-4.15],[x,y,deck(x)+.64],.113,0x978067)
        }
      }
    }
  }
}


// Limestone and granite ashlar. Recessed mortar is the underlying stone solid.
const granite=[0xc5b99f,0xc8bba5,0xc1b49e,0xcbbda8,0xcebfac,0xbeb099,0xc1b6a5]
function ashlar(f,a,b,h,rows,cols) {
  const {face}=f
  for(let row=0;row<rows;row++){
    const odd=row%2*.5,low=h*row/rows,high=h*(row+1)/rows-.038
    for(let j=0;j<cols+odd;j++) {
      const l=clamp((j-odd+.008)/cols,0,1)
      const r=clamp((j+1-odd-.008)/cols,0,1)
      const p=mix(a,b,l),q=mix(a,b,r)
      const col=granite[(row*13+j*23+row*j*5+Math.floor(row/2))%granite.length]
      face(offset(p,0,0,low),offset(q,0,0,low),offset(q,0,0,high),offset(p,0,0,high),col)
    }
  }
}

// The pointed openings are through holes, not a dark mark on a rectangular
// wall. Each half is a sixty-degree arc sprung from the opposite impost.
function stoneArch(f,s,y,spring,r,depth,head) {
  const {face,strip}=f
  for(const e of both){
    const point=(x,t,bump=0)=>[s+x,y+e*((2*r+bump)*Math.cos(t)-r),spring+(2*r+bump)*Math.sin(t)]
    ranges(0,Math.PI/3,13,(a,b,i)=>{
      const x=depth/2
      face(point(-x,a),point(x,a),point(x,b),point(-x,b),i%2?0x9c9485:0x978f80)
      for(const side of both){
        const p=side*x,q=p+.105*side
        const p0=point(p,a),p1=point(p,b)
        face(p0,p1,[s+p,p1[1],head],[s+p,p0[1],head],granite[3])
        for(const [l,h,t] of [[0,.36,.22],[.38,1.27,.14],[1.29,1.49,.25]]){
          const k=p+side*t
          face(point(k,a,l),point(k,b-.002,l),point(k,b-.002,h),point(k,a,h),
            h<1||l>1.2?limestone:granite[(i+2)%granite.length])
        }
        strip(point(q,a,.22),point(q,b,.22),[.47,0,0],0x968973,'stone')
        // Narrow, recessed uplighting under the archivolt.
        strip(point(p-.22*side,a,.025),point(p-.22*side,b,.025),[.16,0,0],amber,'light')
      }
    })
  }
}

function harbourFlag(f,x,y,z) {
  f.tube([x,y,z],[x,y,z+8.4],.095,shale,6,.06)
  const fold=(i,j)=>[x+.06+1.09*i,y+Math.sin(i*1.37+j*.037)*.46,z+8.14-j*.211-.12*i+.13*Math.sin(i*2.1)]
  for(let i=0;i<5;i++)for(let j=0;j<13;j++) {
    const col=i<2&&j<7?0x345172:j%2?0xe9e3dc:0xb34242
    f.face(fold(i,j),fold(i+1,j),fold(i+1,j+1),fold(i,j+1),col)
  }
}

function graniteTower(f,s) {
  const {box,beam,face,deck,top}=f
  const h=deck(s), crown=top-6.55, spring=h+26.44
  const shaft=(z,w,d,h,color)=>box([s,0,z],[w,d,h],color)
  shaft(1,21,43.8,6.4,0x6b665b)
  shaft(4.8,20.42,43.34,1.68,0x8c857a)
  shaft(5.89,20.46,43.78,.56,sand)
  shaft((h+6.1)/2,17.9,39.55,h-6.1,0x928b7e)
  for(const side of both){
    ashlar(f,[s+8.97*side,-19.78,6.2],[s+8.97*side,19.78,6.2],h-6.2,23,12)
    ashlar(f,[s-8.94,19.8*side,6.2],[s+8.94,19.8*side,6.2],h-6.2,23,6)
    for(const end of both){
      box([s+side*8.56,end*19.43,(h+6)/2],[1.19,1.24,h-6],sand)
    }
  }
  shaft(h-1.02,18.68,40.17,.75,0x9c9280)
  shaft(h-.47,19.01,40.59,.38,limestone)
  const r=5.19,centre=7.81,outer=18.32
  for(const [l,t] of [[-outer,-centre-r],[-centre+r,centre-r],[centre+r,outer]]){
    const mid=(l+t)/2
    box([s,mid,(h+crown)/2-.15],[15.7,t-l,crown-h+.3],0xa69b87)
    for(const side of both){
      ashlar(f,[s+7.88*side,l,h],[s+7.88*side,t,h],crown-h,30,2)
      const y=side<0?l-.02:t+.02
      ashlar(f,[s-7.86,y,h],[s+7.86,y,h],Math.abs(y)>18?crown-h:spring-h,Math.abs(y)>18?30:20,5)
      for(const [i,m] of [[l,1],[t,-1]]){
        box([s+side*7.91,i+.24*m,(h+spring)/2],[.34,.48,spring-h],limestone)
        box([s+side*7.93,i+m*.95,(h+spring)/2],[.23,.88,spring-h],granite[1])
      }
    }
    box([s,mid,spring-.31],[16.27,t-l+.28,.62],sand)
    box([s,mid,spring-.65],[16.62,t-l+.49,.16],limestone)
    box([s,mid,h+.43],[16.5,t-l+.52,.9],0xa3937e)
  }
  for(const e of both)stoneArch(f,s,e*centre,spring,r,15.76,crown)
  shaft(crown+.67,16.18,36.84,1.4,sand)
  shaft(crown+1.62,16.7,37.25,.62,limestone)
  shaft(crown+2.13,16.42,37.05,.53,0x857a69)
  shaft(top-2.33,16.32,36.81,4.15,0xb6aa92)
  shaft(top-.36,17.23,37.46,.73,limestone)
  for(const e of both){
    for(let i=-8;i<=8;i++)
      box([s+8.34*e,i*2.15,top-1.25],[.53,1.31,.87],sand)
    for(const y of [-13.7,-1.86,1.86,13.7]){
      const x=s+8.1*e
      box([x,y,top-4.65],[.64,2.23,1.96],0x4f453b,'dark')
      box([x+.23*e,y,top-3.54],[.86,2.77,.38],limestone)
    }
    for(const y of [-16.88,16.88]){
      box([s+7.53*e,y,top+.33],[2.19,2.16,1.2],sand)
      box([s+7.53*e,y,top+1.04],[2.57,2.58,.27],limestone)
    }
    for(const y of [-15.67,0,15.67]){
      const x=s+8.74*e
      face([x,y-1.35,top-5.3],[x,y+1.35,top-5.3],[x,y,top-2.7],null,0x9f917d)
      beam([x,y-1.35,top-5.31],[x,y,top-2.72],.18,.2,limestone)
      beam([x,y+1.35,top-5.31],[x,y,top-2.72],.18,.2,limestone)
    }
  }
  harbourFlag(f,s,0,top-.12)
}

const bronze=0x806b58, warmSteel=0xaa9277
function brooklynDeck(f) {
  const {deck,length,strip,wire,beam,face,box}=f
  // Raised promenade and timber planking between the two carriageways.
  ranges(0,length,173,(a,b,i)=>{
    const h=deck(a),k=deck(b),m=(a+b)/2
    girder(f,a,b,-13.35,13.35,h,k,1.38,road,bronze,0x594e45)
    const split=Math.min(...f.towers.map(s=>Math.abs(m-s)))
    const platforms=split<22?[-4.65,4.65]:[0]
    for(const centre of platforms){
      const r=centre?1.36:2.29
      girder(f,a,b,centre-r,centre+r,h+4.42,k+4.42,.34,0xb49e7c,warmSteel,bronze)
      for(const side of both){
        const y=centre+r*side
        strip([a,y,h+5.42],[b,y,k+5.42],[0,0,.16],bronze)
        strip([a,y,h+4.39],[a,y,h+5.44],[.19,0,0],bronze)
      }
    }
    if(split>22&&split<34) {
      face([a,-5.98,h+4.39],[a,5.98,h+4.39],[b,5.98,k+4.39],[b,-5.98,k+4.39],0xac9677)
    }
    if(i%2===1)beam([a,-13.6,h-1.6],[a,13.6,h-1.6],.49,.77,bronze)
    for(const side of both){
      for(const offset of [2.23,13.18]){
        const y=side*offset
        const p=[a,y,h+.32],q=[b,y,k+.32],u=[a,y,h+4.46],v=[b,y,k+4.46]
        wire(p,q,.47,bronze)
        wire(u,v,.42,warmSteel)
        wire(p,u,.29,bronze)
        if(offset>3) {
          wire([m,y,(h+k)/2+.32],[m,y,(h+k)/2+4.46],.21,warmSteel)
          wire(i%2?p:u,[m,y,(h+k)/2+(i%2?4.46:.32)],.23,bronze)
          wire(i%2?q:v,[m,y,(h+k)/2+(i%2?4.46:.32)],.23,bronze)
          strip([a,y,h+4.67],[b,y,k+4.67],[0,0,.16],sand)
          if(i%3===0)box([a,y,h+4.95],[.31,.36,.5],pearl,'light')
        }else wire(i%2?p:q,i%2?v:u,.23,warmSteel)
      }
      for(const y of [5.3,8.55]){
        strip([a,y*side,h+.05],[m,y*side,(h+k)/2+.05],[0,.145,0],sand,'stone')
      }
    }
  })
  // Cross bracing and lamps in the undercroft over Front Street.
  ranges(269,425,18,(s,t,i)=>{
    const z=deck(s)-1.48,q=deck(t)-1.48
    beam([s,-13.67,z],[s,13.67,z],.49,.82,0x705f4f)
    for(let y=-12;y<=12;y+=4){
      beam([s,y,z],[t,y,q],.38,.69,bronze)
      if(y<12)wire([s,y,z-.42],[t,y+4,q-.42],.24,warmSteel)
    }
    if(i%3===1)box([s,0,z-.58],[.31,2.26,.12],amber,'light')
  })
}

function stoneApproach(f) {
  const {deck,length,box,face,beam}=f
  const cut=[f.towers[0]-283.5,f.towers[1]+283.5]
  for(const [a,b] of [[7,cut[0]-26],[cut[1]+26,length-4]]) {
    // Springing piers and semicircular barrel vaults in the approach.
    const n=Math.ceil((b-a)/29)
    ranges(a,b,n,(x,y,i)=>{
      const h=deck(x)-1.56,k=deck(y)-1.56
      const r=(y-x-3.85)/2, mid=(x+y)/2
      const spring=Math.max(4,Math.min(h,k)-r-1.85)
      box([x,0,h/2-1.3],[3.88,26.3,h+2.6],0xb1a690)
      for(const side of both){
        box([x,side*13.33,spring/2],[4.31,.84,spring],sand)
        box([x,side*13.34,spring-.44],[4.68,1.27,.87],limestone)
      }
      ranges(0,Math.PI,10,(l,t,j)=>{
        const at=(angle,off,d=0)=>[mid+(r+d)*Math.cos(angle),off,spring+(r+d)*Math.sin(angle)]
        face(at(l,-13.15),at(t,-13.15),at(t,13.15),at(l,13.15),0x756957)
        for(const side of both){
          const p=at(l,side*13.15),q=at(t,side*13.15)
          const high=v=>[v[0],v[1],lerp(h,k,(v[0]-x)/(y-x))+.29]
          face(p,q,high(q),high(p),granite[i%7])
          const z=side*13.36
          face(at(l,z),at(t,z),at(t,z,.81),at(l,z,.81),granite[j%7])
        }
      })
    })
  }
  for(const s of cut) {
    const h=deck(s)-1.77
    box([s,0,h/2-1.66],[52,36.2,h+3.32],0xa59a88)
    box([s,0,h-1.55],[53.4,37.6,1.98],sand)
    box([s,0,h-.69],[54.16,38.25,.37],limestone)
    for(const e of both){
      ashlar(f,[s+26.03*e,-18.1,0],[s+26.03*e,18.1,0],h-2.51,14,11)
      for(let i=-4;i<=4;i++)box([s+6*i,18.1*e,h/2-1.65],[2.28,1.28,h-1.66],sand)
      for(let i=-2;i<=2;i++){
        const x=s+26.15*e,y=i*7.2
        box([x,y,h-9.45],[.32,3.56,7.82],0x645d50,'dark')
        beam([x,y,h-13.47],[x,y,h-5.5],.46,.41,bronze)
        box([x,y,h-5.42],[1.06,4.2,.41],limestone)
        box([x,y,h-13.55],[1.06,4.1,.46],sand)
      }
    }
  }
}


// Two short articulated sections can follow the vertical profile on a single
// moving transform per pair. A closed approach gallery hides each turnaround.
function bridgeRail(kit,f) {
  const {box,beam,face,deck,upper,wire,length,point,angle}=f
  for(const e of both) {
    const a=e>0?length-154:0,b=a+154
    ranges(a,b,8,(x,y)=>{
      const u=deck(x),v=deck(y)
      for(const t of [4.35,11.44]) {
        face([x,t,u],[y,t,v],[y,t,v+4.66],[x,t,u+4.66],0x505958,'dark')
        beam([x,t,u+.13],[x,t,u+4.78],.39,.33,steel)
      }
      face([x,4.35,u+4.61],[x,11.44,u+4.61],[y,11.44,v+4.61],[y,4.35,v+4.61],iron,'metal')
    })
  }
  // A cantilever ties the offset bikeway to the lower truss. Begin above
  // the rising leg of the return ramp, beyond its overlapping plan point.
  ranges(69,length-21,178,(a,b,i)=>{
    const z=deck(a),w=deck(b)
    face([a,11.88,z-.67],[a,17.4,z-.67],[b,17.4,w-.67],[b,11.88,w-.67],0x626b6f,'dark')
    for(const t of [12.55,14.68,17.42])
      f.strip([a,t,z-.77],[b,t,w-.77],[0,0,.43],iron)
    beam([a,11.2,z-1.03],[a,17.68,z-1.03],.27,.54,steel)
    wire([a,10.41,z-2.45],[a,16.67,z-1.15],.31,iron)
    if(i%2===0)beam([a,10.41,z-2.45],[a,10.41,z-.56],.43,.41,joint)
    ranges(a,b,7,(s,t,j)=>{
      f.strip([s,12.03,deck(s)-.63],[s,16.83,deck(s)-.63],[j===0?.21:.073,0,0],0x848686)
    })
  })
  // Tight repetition along the lower sill is visible over the cyclist's
  // inside shoulder. The metal shields leave views through to the local train.
  ranges(45,length-22,105,(a,b,i)=>{
    const h=deck(a),k=deck(b)
    for(const [z,col] of [[.62,0x91a0a2],[.84,0x505454],[1.5,0x495050]])
      wire([a,11.94,h+z],[b,11.94,k+z],.094,col)
    for(const y of [7,10.85]){
      beam([a,y,upper(a)-1.02],[b,y,upper(b)-1.02],.29,.35,joint)
    }
    ranges(a,b,5,(s,t)=>{
      const z=deck(s)
      f.strip([s,11.95,z+.42],[s,11.95,z+1.62],[.128,0,0],shale)
      f.strip([s,8.24,z+.121],[s,10.92,z+.121],[.25,0,0],0x5d5754,'dark')
    })
    if(i%2===0){
      box([a,12.04,h+1.11],[.8,.1,.45],0x605d52)
      box([a,12.105,h+1.1],[.65,.046,.15],amber,'light')
    }
  })
  for(let section=0;section<2;section++)kit.mover(k=>{
    const g=frame(k,[0,0])
    for(let car=0;car<2;car++) {
      const m=(car-.5)*18.04
      const end=(x,y0,y1,z0,z1,col,kind)=>g.face([x,y0,z0],[x,y1,z0],[x,y1,z1],[x,y0,z1],col,kind)
      g.box([m,0,1.97],[17.68,2.92,2.97],0x909da2,'metal')
      g.box([m,0,3.5],[17.45,2.72,.21],0xb0b7b6,'metal')
      g.box([m,0,.53],[17.7,2.72,.62],0x353d3e,'dark')
      for(const e of both){
        const side=e*1.48
        const panel=(x,w,low,h,col,kind='metal',depth=0)=>{
          const y=side+e*depth
          g.face([m+x-w/2,y,low],[m+x+w/2,y,low],[m+x+w/2,y,low+h],[m+x-w/2,y,low+h],col,kind)
        }
        panel(0,17.62,1.8,1.31,0x242f36,'dark')
        for(const h of [.97,1.14,1.23,1.32,1.41,1.5,3.18])
          panel(0,17.61,h,.048,0xbac4c7)
        for(let i=-3;i<=3;i++){
          const x=i*2.31
          if(i%2){
            panel(x,1.54,.69,2.48,0x3a444e,'dark',.021)
            for(const t of both){
              panel(x+t*.37,.71,.78,2.31,0xa7b0b2,'metal',.028)
              panel(x+t*.37,.48,1.93,1.04,0x3b4b57,'glass',.031)
            }
          }else{
            for(const t of both){
              panel(x+t*.605,1.14,1.92,1.05,0x43535f,'glass',.034)
              panel(x+t*.605,.98,2.86,.052,pearl,'light',.041)
            }
          }
        }
        g.box([m+5.48*e,0,3.7],[1.98,1.95,.29],shale,'metal')
        g.box([m+5.48*e,0,.46],[2.74,2.9,.73],0x282f32,'dark')
        const head=m+e*8.88
        end(head,-1.38,1.38,1.24,3.27,0x253845,'dark')
        for(const t of both){
          const x=head+e*.04
          end(x,t*.92-.31,t*.92+.31,1.85,3.05,0x66808b,'glass')
          if(car===section&&section===(e<0?0:1))
            g.tube([x,t*1.08,1.19],[x+e*.09,t*1.08,1.19],.143,e<0?pearl:0xff523c,8,.13,'light')
        }
      }
    }
  },t=>{
    const s=length+25-((t*17.64+702)%(length+420))+section*36.08
    // A shared rail height at each coupler keeps the two pairs aligned
    // through changes in grade. The galleries hide the end-of-line reset.
    const front=deck(s-18.04),back=deck(s+18.04)
    const h=s<73||s>length-73?-84:(front+back)/2
    return [...point([clamp(s,0,length),9.55,h]),angle,Math.atan2(back-front,36.08)]
  })
}

const rect=(w,d,x=0,y=0)=>[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]]
const ring=(n,r,phase=0)=>Array.from({length:n},(_,i)=>[Math.cos(i*TAU/n+phase)*r,Math.sin(i*TAU/n+phase)*r])
function roof(g,polygon,h,color) {
  for(let i=1;i<polygon.length-1;i++)
    g.face([...polygon[0],h],[...polygon[i],h],[...polygon[i+1],h],null,color,'metal')
}

function tower(g,shape,bottom,top,col,style=0,floor=3.8,bay=2.08,upper=shape) {
  const tint=Array.isArray(col)?col:[col]
  for(let i=0;i<shape.length;i++) {
    const j=(i+1)%shape.length
    const a=[...shape[i],bottom],b=[...shape[j],bottom],c=[...upper[j],top],d=[...upper[i],top]
    if(style===-1)g.face(a,b,c,d,tint[i%tint.length],'metal')
    else g.wall(a,b,c,d,tint[i%tint.length],{style,floor,bay,offsetZ:0})
  }
  roof(g,upper,top,0x686e71)
}

function ribs(g,shape,bottom,top,n,w,col,kind='metal') {
  for(let i=0;i<shape.length;i++) {
    const a=shape[i],b=shape[(i+1)%shape.length]
    for(let j=0;j<n;j++) {
      const p=mix(a,b,j/n)
      g.box([...p,(top+bottom)/2],[w,w,top-bottom],col,kind)
    }
  }
}

function belt(g,poly,z,w,h,col,kind='metal'){
  for(let i=0;i<poly.length;i++)g.beam([...poly[i],z],[...poly[(i+1)%poly.length],z],w,h,col,kind)
}

function beacon(g,x,y,z,r=.27) {
  g.box([x,y,z],[r*2,r*2,r*2],0xff5540,'light')
}

// Eight triangular glazing planes, a vented podium and a revolving change
// of plan between the lower and upper squares hold the harbour silhouette.
function freedom(g,h) {
  const bottom=rect(62.2,62.2)
  const crown=[[0,-28.4],[28.4,0],[0,28.4],[-28.4,0]]
  tower(g,bottom,-2,57,0x8a9697,1,4.2,1.24)
  ribs(g,bottom,.1,56,19,.32,0xb7c6ca)
  for(const z of [12,16,53,56.5])belt(g,bottom,z,.83,.74,0xbbc6cb)
  const colors=[0x8ca8b4,0x7597aa,0x9fb7c1,0x89abb9,0x7996a2,0x96acb7,0x88abba,0x8cb2c2]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    const a=[...bottom[i],57],b=[...bottom[j],57],c=[...crown[i],410],d=[...crown[j],410]
    const opt={style:0,floor:3.97,bay:1.64,offsetZ:0}
    g.wall(a,b,c,c,colors[i*2],opt)
    g.wall(b,b,d,c,colors[i*2+1],opt)
    for(const [p,q] of [[a,c],[b,c]]){
      g.beam(p,q,.97,.91,0xd1dddd)
      g.wire(offset(p,0,0,.35),offset(q,0,0,.35),.37,0xf8f5d6,'light')
    }
    for(const z of [104.63,201.48,205.46,367.54,371.51,387.4,403.27]){
      const t=(z-57)/353
      const pa=mix(a,c,t),pb=mix(b,c,t),pc=mix(b,d,t)
      g.beam(pa,pb,.49,.86,0x80919d)
      g.beam(pb,pc,.49,.86,0x708795)
    }
  }
  roof(g,crown,410,0x8e999b)
  belt(g,crown,409.84,.93,.9,0xf5ecd2,'light')
  g.tube([0,0,410],[0,0,426.5],12.2,0x65747b,12,9.6)
  for(const z of [414,420,426])g.tube([0,0,z],[0,0,z+1.21],15.92,0xc9d1d1,16)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    g.wire([Math.cos(a)*15.7,Math.sin(a)*15.7,410],[0,0,485],.42,0xb4c4c6)
  }
  const height=[415,446,482,505,524,h]
  for(let j=1;j<height.length;j++)
    g.tube([0,0,height[j-1]],[0,0,height[j]],3.04-.44*j,j%2?0xbcc7c8:0x869096,8,2.6-.44*j)
  for(let i=0;i<10;i++)g.tube([0,0,431+i*9.11],[0,0,432+i*9.11],3.11-.14*i,0x9fa9ab,8)
  beacon(g,0,0,h,.72)
}

function tradeCenter(g,three) {
  const darkGlass=0x78939e
  if(three) {
    tower(g,rect(84,59),-2,75,0x718fa2,0,4.1,1.73)
    tower(g,rect(68,50),75,233,0x96b2bc)
    tower(g,rect(54,43),233,324.3,0x8fa9b5)
    for(const [w,d,a,b,n] of [[84,59,1,75,2],[68,50,75,233,5],[54,43,233,324,3]]) {
      ribs(g,rect(w,d),a,b,4,.81,0xbcccd0)
      for(const x of [-w*.5-.28,w*.5+.28]) {
        ranges(a,b,n,(lo,hi)=>{
          g.beam([x,-d*.46,lo],[x,d*.46,hi],1.17,1.03,0xd3dde0)
          g.beam([x,d*.46,lo],[x,-d*.46,hi],1.17,1.03,0xd3dde0)
        })
      }
      belt(g,rect(w,d),b,.64,1.15,0xbdcacc)
    }
  }else{
    const base=[[-40,-30],[34,-30],[43,30],[-40,30]]
    const head=[[-39,-29],[34,-29],[-39,30]]
    tower(g,base,-2,187,[0x7f9eab,0x90abb6,0x8099ae,darkGlass])
    tower(g,head,187,298.2,[0x7d9ba9,0xa2b9bf,darkGlass])
    ribs(g,head,187,298.2,1,.96,0xc1cdd0)
    for(const h of [185,187])belt(g,base,h,.67,.88,0x698391)
    belt(g,head,298.13,.68,.55,0xb0c8cf)
  }
}


// Stepped plate sizes and different tower tops survive the long view better
// than extra windows. Measured heights and geographic centres come from OTI.
function setbacks(g,levels,col,style=1,fluting=5) {
  let low=-2
  for(const [high,w,d,x=0,y=0] of levels) {
    const plan=rect(w,d,x,y)
    tower(g,plan,low,high,col,style,3.78,2.68)
    ribs(g,plan,low,high,fluting,.54,style===0?0xaeb6ba:0xd5cbb8,'stone')
    belt(g,plan,high-.5,.95,1.15,style===0?0x9aabb5:0xb8a88c)
    low=high
  }
}

function empire(g,h) {
  setbacks(g,[[37,131,55],[68,112,51],[93,81,46],[256,59,38],[283,51,32],[315,39,26]],0xccc4b2,1,9)
  for(const [w,d,z] of [[59,38,254],[51,32,281],[39,26,313]])
    belt(g,rect(w,d),z,.88,1.46,pearl,'light')
  for(const side of both)for(const x of [-14,0,14]){
    g.box([x,side*19.5,174],[3.49,1.4,162],0xdcd3be)
    g.box([x,side*19.6,257.5],[2.02,1.3,5.1],limestone)
  }
  g.box([0,0,317.5],[34,23,5],sand)
  const count=12
  for(const [a,b,lo,hi,col] of [[319,335,13.7,8.6,sand],[335,361,8.6,7.8,0xc3bda9],
    [361,368,8.2,7.9,0x71838c],[368,380,7.6,3,0xb4ad9f]]) {
    g.tube([0,0,a],[0,0,b],lo,col,count,hi)
    for(let i=0;i<count;i++){
      const t=TAU*i/count
      g.beam([lo*Math.cos(t),lo*Math.sin(t),a],[hi*Math.cos(t),hi*Math.sin(t),b],.67,.72,pearl,'light')
    }
  }
  for(const [a,b,r,d] of [[380,406,2.36,1.9],[406,427,1.85,1.23],[427,h,1.2,.46]])
    g.tube([0,0,a],[0,0,b],r,0xbabcb5,8,d)
  for(let i=0;i<4;i++){
    const t=TAU*i/4
    const p=[3.23*Math.cos(t),3.23*Math.sin(t)]
    g.beam([...p,382],[...p,409],.65,.66,0xa49d94)
    g.beam([...p,404],[0,0,417],.41,.46,0xbfbdb8)
  }
  beacon(g,0,0,h,.52)
}

function chrysler(g,h) {
  setbacks(g,[[51,59,55],[91,48,47],[181,36,33],[223,30,29]],0xc5c0af)
  for(let i=0;i<7;i++){
    const z=222+i*8.8,r=15.2-i*1.73,plan=rect(2*r,2*r)
    tower(g,plan,z,z+10.27,0xcdceca,-1,3,2,rect(1.84*r,1.84*r))
    // Receding silver fan crowns with dark triangular openings.
    for(let j=0;j<4;j++){
      const edge=plan[j],other=plan[(j+1)%4]
      const point=(t,q)=>[...mix(edge,other,t),z+q]
      for(let k=0;k<6;k++){
        const a=k/6,b=(k+1)/6,lo=2+6*Math.sin(a*Math.PI),hi=2+6*Math.sin(b*Math.PI)
        g.face(point(a,lo+.15),point(b,hi+.15),point((a+b)/2,1.2),null,0x44525b,'glass')
        g.beam(point(a,lo+.32),point(b,hi+.32),.52,.46,pearl,'light')
      }
    }
  }
  g.tube([0,0,283],[0,0,h+4],5.34,limestone,8,1.45)
  g.tube([0,0,h+4],[0,0,318.8],1.4,0xccc8ba,7,.15)
}

function gothicOffice(g,h,woolworth) {
  const color=woolworth?0xd0c7ae:0xb7b2a5
  const roofCol=woolworth?0x6b9787:0x45776f
  const spire=h-(woolworth?36:46)
  const sizes=woolworth?[[79,54,42],[98,43,34],[178,27,27],[spire,24,24]]:
    [[51,54,47],[84,49,41],[114,39,35],[175,32,29],[spire,28,27]]
  setbacks(g,sizes,color,1,6)
  const r=woolworth?12.5:14.7
  tower(g,rect(2*r,2*r),spire,spire+8,color,1,6,2.1,rect(1.71*r,1.71*r))
  for(let i=0;i<4;i++){
    const shape=rect(r*1.85,r*1.85),a=shape[i],b=shape[(i+1)%4]
    const peak=[0,0,h-.63]
    g.face([...a,spire+7.8],[...b,spire+7.8],peak,null,roofCol,'metal')
    for(let j=0;j<6;j++)g.wire([...mix(a,b,j/6),spire+7.82],peak,.36,0x9bb49d)
    g.tube([...a,spire-12],[...a,spire+10],1.46,color,6,1.36)
    g.tube([...a,spire+10],[...a,spire+16.63],1.39,roofCol,6,.16)
    g.beam([...a,spire+7.77],[...b,spire+7.77],.67,.66,pearl,'light')
  }
  if(!woolworth) {
    g.tube([0,0,h-1],[0,0,h+28],.79,0xa39784,6,.28)
    g.tube([0,0,h-7],[0,0,h-2],2,0xc0b293,7,1)
  }
}

function allGlass(g,h,id) {
  if(id==='chase-plaza'){
    const p=rect(85,32)
    tower(g,p,-2,h,0xa1acac,0,3.76,1.83)
    ribs(g,p,0,h,8,.6,0xd6d5ce)
    for(const z of [35,88,138,197,242])belt(g,p,z,.58,2.21,0x818f98)
  }else if(id==='brooklyn-tower'){
    tower(g,rect(75,43),-2,39,0xa4907d,1,4,2)
    for(const [a,b,r] of [[39,71,30],[71,260,23.2],[260,296,22.14],[296,h,18]]){
      const p=ring(6,r,TAU/12)
      tower(g,p,a,b,[0x58534e,0x5a554e,0x746453],0,3.3,1.29)
      ribs(g,p,a,b,5,.78,0x977e60)
      for(const z of [a+1,a+3,b-.64])belt(g,p,z,.63,.87,0x907456)
    }
    for(const [x,y] of ring(6,17.96,TAU/12))
      g.beam([x,y,h-12],[x,y,h+7],1.36,1.53,0xb99c7c)
  }else{
    const a=rect(62,59),b=rect(42,42),c=rect(25,25,-7,-7)
    tower(g,a,-2,255,0x8ca5b2,0,4.3,2.27,b)
    tower(g,b,255,327,0x83a2b2,0,4.3,2.27,c)
    tower(g,c,327,375,0x8faebc,0,4.3,2.27,rect(14,13,-12,-12))
    g.tube([-12,-12,374],[-12,-12,h],1.7,0xbbbdba,8,.52)
    beacon(g,-12,-12,h,.61)
  }
}

// Offset glass bars form the very tall foreground landmark immediately to
// the right of the bike path, behind the Manhattan-side tower.
function eastGlass(g,h) {
  const p=[[-32.7,-1.16],[-6.2,-1.16],[-6.2,-17.18],[32.7,-17.18],
           [32.7,1.14],[6.2,1.14],[6.2,17.18],[-32.7,17.18]]
  for(let j=0;j<p.length;j++){
    const a=p[j],b=p[(j+1)%p.length]
    const width=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(width/1.68)
    const nx=(b[1]-a[1])/width,ny=(a[0]-b[0])/width
    const at=(u,z,d=0)=>[lerp(a[0],b[0],u)+nx*d,lerp(a[1],b[1],u)+ny*d,z]
    const col=[0x7294ab,0x8aa5b1,0x7399a9,0x9cb5bc,0x7d9ca9,0x81969c,0x6f91a6,0xa3bcc1][j]
    const story=(h-10)/78
    g.wall(at(0,10),at(1,10),at(1,h),at(0,h),col,{bay:width/n,floor:story,style:0})
    g.wall(at(0,-2),at(1,-2),at(1,10),at(0,10),0x6d7a80,{bay:2.51,floor:5,style:1})
    for(let k=0;k<n;k++){
      const thick=k%4===0
      g.beam(at(k/n,10,.17),at(k/n,h+.65,.17),thick?.205:.082,thick?.34:.19,thick?0xaebdc0:0x6b8996)
    }
    for(let t=0;t<=78;t++){
      const z=10+t*story,band=t%13===0
      if(band){
        g.beam(at(0,z,.19),at(1,z,.19),.36,.47,0xb5bec0)
        g.strip(at(0,z+.54,.09),at(1,z+.54,.09),[0,0,.48],0x425869)
      }else g.strip(at(0,z,.09),at(1,z,.09),[0,0,.14],0x809498)
    }
    g.beam(at(0,h+.45,.04),at(1,h+.45,.04),.63,.56,pearl,'light')
    g.beam(at(0,10,-.02),at(0,h+.82,-.02),.72,.72,0xb1c1c4)
  }
  for(const e of both){
    g.box([e*13.3,-e*8.11,h-.22],[38.8,18.25,.38],shale)
    g.box([e*13,-e*8.1,h+.8],[17,10,1.78],0x84959c)
    for(let j=0;j<4;j++)g.box([e*13+j*3.8-5,-e*8,h+2.09],[3.1,6.2,.85],0x68767b,'metal')
  }
  beacon(g,32,-16,h+1,.23)
}


// The old coffee warehouses have thick piers between loading doors, warm
// lintels, a stepped cornice and modern rooftop setbacks. No shop logos.
function stores(g) {
  const {box,beam,wall,face,strip}=g
  const colors=[0xab6d4e,0xa6654c,0xa06952,0xb57354,0x995e49,0xa76146,0xa16750]
  function side(a,b,count,h,col,close) {
    const width=Math.hypot(b[0]-a[0],b[1]-a[1])
    const n=[(b[1]-a[1])/width,(a[0]-b[0])/width]
    const at=(t,z,d=0)=>[lerp(a[0],b[0],t)+d*n[0],lerp(a[1],b[1],t)+d*n[1],z]
    const lintel=(x,y,z,w,d,c,k='stone')=>beam(at(x,z,d),at(y,z,d),w*.86,w,c,k)
    wall(at(0,4.42),at(1,4.42),at(1,h),at(0,h),col,{style:2,bay:width/count,floor:(h-4.42)/4})
    face(at(0,-1.8),at(1,-1.8),at(1,4.42),at(0,4.42),col)
    for(const z of [4.47,h-.81,h-.33,h+.14])
      lintel(0,1,z,z===h+.14?.3:.18,.18,z===h+.14?0x796d61:0xbc8366)
    for(let j=0;j<=count;j++){
      const t=j/count,edge=j===0||j===count
      const height=edge?h+.4:4.35
      beam(at(t,-.65,.21),at(t,height,.21),edge?.69:.48,edge?.69:.51,col,'stone')
      if(edge)lintel(t-.023,t+.023,height,.43,.24,sand)
      if(edge||j===count)continue
      if(close&&j%2===0){
        beam(at(t,4.41,.05),at(t,h-.4,.05),.32,.23,0xb77c63,'stone')
        for(let k=0;k<4;k++){
          const z=6.23+k*(h-4.42)/4
          beam(at(t-.009,z-.17,.21),at(t+.009,z+.17,.21),.08,.08,deep)
          beam(at(t+.009,z-.17,.21),at(t-.009,z+.17,.21),.08,.08,deep)
        }
      }
    }
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,r=.31/count
      face(at(t-r,-.74,.03),at(t+r,-.74,.03),at(t+r,2.8,.03),at(t-r,2.8,.03),0x29343b,'glass')
      for(const e of both){
        beam(at(t+e*r,-.52,.16),at(t+e*r,2.78,.16),.26,.24,0x845444,'stone')
        for(let k=0;k<4;k++){
          const z=4.42+k*(h-4.42)/4
          const left=at(t-.302/count,z+.5,.04),right=at(t+.302/count,z+.5,.04)
          if(e===1)strip(left,right,[0,0,.18],0xa77d62,'stone')
          if(close&&j%3===1){
            const b=t+e*.345/count
            face(at(b-.06/count,z+.74,.14),at(b+.06/count,z+.74,.14),
              at(b+.06/count,z+2.67,.14),at(b-.06/count,z+2.67,.14),0x525657,'metal')
          }
        }
      }
      const arch=a=>at(t-r*Math.cos(a),2.79+.79*Math.sin(a),.07)
      const bump=a=>at(t-r*1.23*Math.cos(a),2.79+1.13*Math.sin(a),.19)
      ranges(0,Math.PI,7,(lo,hi,k)=>{
        face(at(t,2.79,.07),arch(lo),arch(hi),null,0x2c353a,'glass')
        face(arch(lo),arch(hi),bump(hi),bump(lo),k===3?0xc7ab90:0x935945)
      })
      strip(at(t,.06,.14),at(t,3.58,.14),[n[1]*.097,-n[0]*.097,0],deep)
      strip(at(t-r,2.66,.14),at(t+r,2.66,.14),[0,0,.11],shale)
      strip(at(t-r*.74,2.4,.123),at(t+r*.74,2.4,.123),[0,0,.076],pearl,'light')
      if(close&&j%3!==1){
        const l=t-.42/count,u=t+.42/count
        face(at(l,3.84,.32),at(u,3.84,.32),at(u,3.06,1.68),at(l,3.06,1.68),0x314945,'dark')
        face(at(l,3.06,1.68),at(u,3.06,1.68),at(u,2.84,1.68),at(l,2.84,1.68),0x23383a,'dark')
      }
    }
  }
  for(let j=0;j<7;j++){
    const x=j<5?-65+j*21:40+(j-5)*17, end=x+(j<5?21:17)
    const y=j<5?-30.2:-12.6,back=27.0,h=18.12+(j%3)*.33
    const col=colors[j]
    side([x,y],[end,y],5,h,col,true)
    side([end,back],[x,back],5,h,col,false)
    if(!j)side([x,back],[x,y],14,h,col,false)
    if(j===4)side([end,y],[end,-12.6],4,h,col,true)
    if(j===6)side([end,y],[end,back],10,h,col,true)
    if(j<6){
      // Only the higher party wall needs a closing face above the next roof.
      const adjacent=18.12+((j+1)%3)*.33
      const lo=Math.min(h,adjacent)-.13,hi=Math.max(h,adjacent)
      const front=j===4?-12.6:y
      face([end,front,lo],[end,back,lo],[end,back,hi],[end,front,hi],col)
    }
    box([(x+end)/2,(y+back)/2,h-.25],[end-x,back-y,.49],0x6d635c)
    if(j%3!==1){
      const p=rect(end-x-3,back-y-14,(x+end)/2,(y+back)/2+1.5)
      tower(g,p,h-.16,h+3.38,0x75888a,0,3.47,1.52)
      belt(g,p,h+3.4,.16,.23,iron)
    }else{
      for(const e of both)box([(x+end)/2+4*e,back-11,h+.76],[3.16,6.3,1.48],shale,'metal')
    }
  }
}

// Pier 2 is a retained open shed. Keep views of the river between the
// painted columns and carry the white roof on twin rows of triangulated webs.
function pierTwo(g) {
  const {face,beam,box,wire,strip}=g
  const eave=7.46,peak=10.14,paint=0x80939b
  box([0,0,-.62],[160.87,88.8,1.31],0xb9b5a7)
  for(const row of both) {
    const cy=22*row
    for(let j=0;j<=12;j++){
      const x=lerp(-80,80,j/12)
      for(const e of both){
        const y=cy+22*e
        if(y!==0||row<0){
          box([x,y,eave*.5],[.47,.49,eave],paint,'metal')
          box([x,y,.6],[.67,.69,1.2],0x9f9a90)
          box([x,y,eave-.27],[.94,1.15,.38],iron,'metal')
        }
        beam([x,y,eave],[x,cy,peak],.22,.35,0xb1b8b6)
        beam([x,y,eave-.12],[x,cy,eave-.12],.2,.24,paint)
        ranges(0,1,7,(a,b,i)=>{
          wire([x,lerp(y,cy,a),i%2?lerp(eave,peak,a):eave-.12],
            [x,lerp(y,cy,b),i%2?eave-.12:lerp(eave,peak,b)],.13,iron)
        })
        if(j%3===0)beam([x,y,eave-2.41],[x,y-e*3.46,eave-.12],.18,.19,steel)
        if(j===12)continue
        const nx=x+160/12
        for(const [a,b] of [[0,.63],[.63,.75],[.75,1]]){
          const p=(i,t)=>[i,lerp(y,cy,t),lerp(eave,peak,t)+.22]
          face(p(x,a),p(nx,a),p(nx,b),p(x,b),a===.63?0x8eacb3:j%4?0xbfc5bf:0xb0b6b4,a===.63?'glass':'metal')
        }
        if(y!==0||row<0)beam([x,y,eave+.11],[nx,y,eave+.11],.34,.45,limestone)
        for(let k=0;k<5;k++){
          const t=lerp(x,nx,k/5)
          wire([t,y,eave+.25],[t,cy,peak+.25],.073,0x98a3a5)
        }
      }
      if(j%2===1)box([x,cy,eave-.66],[.22,3.57,.1],pearl,'light')
    }
    for(let j=0;j<5;j++){
      const x=lerp(-63,63,j/4)
      const court=rect(27,15.3,x,cy)
      box([x,cy,.091],[28.5,17.45,.075],row>0?0x607d88:0x6d8e86)
      for(let k=0;k<4;k++)wire([...court[k],.16],[...court[(k+1)%4],.16],.117,limestone)
      strip([x,cy-7.65,.161],[x,cy+7.65,.161],[.104,0,0],limestone)
      ranges(0,TAU,16,(a,b)=>wire([x+1.9*Math.cos(a),cy+1.9*Math.sin(a),.17],
        [x+1.9*Math.cos(b),cy+1.9*Math.sin(b),.17],.113,limestone))
      if(row>0){
        for(const e of both) {
          const xx=x+e*13.9
          beam([xx,cy,.15],[xx,cy,3.22],.123,.123,deep)
          beam([xx,cy,3.18],[xx-e*1.5,cy,3.18],.11,.13,deep)
          box([xx-e*1.48,cy,3.58],[.089,1.75,1.05],limestone)
          ranges(0,TAU,8,(u,v)=>wire([xx-e*1.8+.255*Math.cos(u),cy+.255*Math.sin(u),3.11],
            [xx-e*1.8+.255*Math.cos(v),cy+.255*Math.sin(v),3.11],.047,0xbd5542))
        }
      }
    }
  }
}

const bearings={
  'forty-wall':-38.1,'woolworth':-31.1,'chase-plaza':-40.5,
  'empire-state':-29,'chrysler':-29,'one-vanderbilt':-29.1,
  'one-wtc':-29.3,'three-wtc':-26.5,'four-wtc':-29.4,
  'brooklyn-tower':56.5,'empire-stores':-2.46,'pier-two':-24.2,
  'one-manhattan-square':-48.4
}

function landmark(kit,m) {
  const bearing=bearings[m.id]
  if(bearing===undefined)return
  kit.exclude(m.building)
  const g=frame(kit,[...m.xy,kit.ground(m.building)],bearing*TAU/360)
  switch(m.id) {
    case 'one-wtc':return freedom(g,m.height)
    case 'three-wtc':case 'four-wtc':return tradeCenter(g,m.id==='three-wtc')
    case 'forty-wall':case 'woolworth':return gothicOffice(g,m.height,m.id==='woolworth')
    case 'empire-state':return empire(g,m.height)
    case 'chrysler':return chrysler(g,m.height)
    case 'one-manhattan-square':return eastGlass(g,m.height)
    case 'empire-stores':return stores(g)
    case 'pier-two':return pierTwo(g)
    default:return allGlass(g,m.height,m.id)
  }
}

// Canal Street. Match the surveyed corner of the arch, independently of the
// order of the footprint table. Rebuild its vault and two curving colonnades
// instead of extruding the whole archway into a solid wall.
function canalArch(kit,f) {
  const {box,beam,face,tube}=f
  const [east,north]=f.point([1917.2,-11.3,0])
  const index=kit.data.buildings.findIndex(([h,ring])=>Math.abs(h-21.6)<.5&&
    ring.some(([x,y])=>Math.hypot(x-east,y-north)<2))
  if(index<0)return
  kit.exclude(index)
  const x=1921.4,y=.47,z=kit.ground(index),spring=z+6.7,r=5.49,edge=4.18
  const bone=0xe5dfd2,granite=0xd4d1c5,shade=0xb3ac9f
  // Seat the arch and abutments at both ends of the bridge.
  const end=f.length
  box([-10,-1.5,f.deck(0)/2-.3],[20.2,29,f.deck(0)+.53],shale)
  box([(end+1958)/2,.1,z/2-1],[1958.2-end,26.41,z+1.88],shade)
  girder(f,end,1958,-11.4,11.4,f.deck(end),z,.52,road,shale,deep)
  // Retaining piers and a stepped stone apron carry the terminal columns.
  for(const side of both) {
    for(const [s,v] of [[1924,14.04],[1952.2,25.27]])
      box([s,y+side*v,z/2-1.3],[4.57,4.39,z-2.34],0x88847d)
    const c=y+side*(r+11.82)/2
    box([x,c,z+6.4],[2*edge,11.82-r,16.98],granite)
    box([x,c,z+1],[9.27,6.71,2.16],shade)
    box([x,c,spring],[8.98,6.66,.36],bone)
    for(const e of both) {
      const u=x+edge*e,front=u+.54*e
      box([u,c,z+2.52],[1.24,4.36,5.18],limestone)
      box([u+e*.63,c,z+1.79],[.14,1.74,3.51],deep,'dark')
      for(const j of both)
        beam([front,c+j*2.19,z+4.18],[front,c,z+5.2],.61,.25,bone,'stone')
      face([front,c-1.86,z+5.39],[front,c+1.86,z+5.39],
        [front,c+1.03,z+14.58],[front,c-1.03,z+14.58],bone)
      for(let k=1;k<18;k++)box([u,c,z+.81*k],[.105,6.31,.047],shade)
    }
  }
  // Semicircular barrel vault with recessed coffers and radial voussoirs.
  const arc=(t,u,h=r)=>[x+u,y+h*Math.cos(t),spring+h*Math.sin(t)]
  ranges(0,Math.PI,21,(a,b,i)=>{
    face(arc(a,-edge),arc(a,edge),arc(b,edge),arc(b,-edge),shade)
    for(let j=-2;j<=2;j++)face(arc(a+.02,j*1.49-.56,r-.02),arc(a+.02,j*1.49+.56,r-.02),
      arc(b-.02,j*1.49+.56,r-.02),arc(b-.02,j*1.49-.56,r-.02),0x958e83)
    for(const e of both){
      const u=e*edge,A=arc(a,u),B=arc(b,u)
      face(A,B,[B[0],B[1],z+14.89],[A[0],A[1],z+14.89],granite)
      const v=u+.18*e,h=i===10?r+1.64:r+.81
      face(arc(a,v),arc(b,v),arc(b,v,h),arc(a,v,h),i%2?limestone:bone)
    }
  })
  for(const [h,w,d,t,col] of [[15.3,8.45,23.7,.93,sand],[16.7,8.61,23.5,2.04,granite],
    [17.9,9.53,24.7,.41,bone],[19.65,8.15,23,3.18,granite],
    [20.2,8.53,23.44,.25,sand],[21.35,8.97,23.65,.52,bone]])
    box([x,y,z+h],[w,d,t],col)
  for(const e of both){
    for(let j=-16;j<=16;j++)box([x+4.39*e,y+j*.704,z+17.48],[.45,.36,.47],bone)
    // Six Tuscan columns per wing. Local tangent follows the elliptical plaza.
    const wing=(t,h=0,dy=0)=>[1924+28.2*t,y+e*(14.04+11.24*Math.sin(t*1.54)+dy),z+h]
    ranges(0,1,7,(a,b,i)=>{
      const inner=t=>[1924+28.2*t,y+e*12,z-.09]
      const toe=(t,h)=>wing(t,h,2.14)
      face(inner(a),inner(b),toe(b,-.12),toe(a,-.12),shade)
      face(toe(a,-.12),toe(b,-.12),toe(b,-z),toe(a,-z),0x89867d)
      if(i===6)face(inner(b),toe(b,-.12),toe(b,-z),offset(inner(b),0,0,-z+.09),0x89867d)
      for(const [h,w,d,col] of [[-1.75,3.02,4.62,shade],[10,3.05,1.03,granite],
        [10.61,3.64,.27,bone],[11.03,2.81,.66,granite],[11.48,3.12,.27,bone]])
        beam(wing(a-.008,h),wing(b+.008,h),w,d,col,'stone')
      if(!i)return
      tube(wing(a,.26,-.76),wing(a,9.7,-.76),.78,granite,10,.64,'stone')
      tube(wing(a,8.91,-.76),wing(a,9.42,-.76),.71,bone,10,.91,'stone')
      const yaw=e*Math.atan(.614*Math.cos(a*1.54))
      box(wing(a,1.06,-.76),[1.86,1.85,1.13],limestone,'stone',yaw)
      box(wing(a,5.1,.86),[1.8,1.65,9.36],sand,'stone',yaw)
      box(wing(a,9.48,-.76),[1.84,1.78,.36],bone,'stone',yaw)
    })
    for(const t of [0,1]){
      box(wing(t,3.52),[4.36,4.16,15.8],granite)
      box(wing(t,11.43),[4.64,4.47,.49],bone)
    }
  }
}

export function buildCity(kit) {
  for(const bridge of kit.data.bridges) {
    const f=span(kit,bridge)
    if(bridge.id==='brooklyn') {
      brooklynDeck(f)
      stoneApproach(f)
      f.towers.forEach(s=>graniteTower(f,s))
      suspension(f,true)
    } else if(bridge.id==='manhattan') {
      manhattanDeck(f)
      manhattanSupports(f)
      f.towers.forEach(s=>steelTower(f,s))
      suspension(f)
      bridgeRail(kit,f)
      canalArch(kit,f)
    }
  }
  for(const building of kit.data.landmarks)landmark(kit,building)
}

export {eastRiver} from './eastRiver.js'
