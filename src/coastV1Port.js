import {hash,mod,max,smooth,noise,PI} from './route.js'
import {V} from './models.js'
import {coastX} from './tropic.js'
import {Works,finish as M} from './coastV1Kit.js'

// One instanced group of attached houses for the other side of a bay.
// A roof silhouette is still visible several hundred metres away, while
// the windows become a filtered pattern instead of individual meshes.
export function harbourBlock(){
  const m=new Works()
  const stone=0xd8cdc1,tile=0xb96948
  m.box(-1.28,-1.686,0,8.18,20.39,6.111,0xffecd5,M.port)
  m.box(-1.28,8.507,0,8.47,.283,6.394,stone,M.trim)
  const left=-5.688,right=3.122
  const peak=x=>V(x,9.988,0)
  for(const d of [-1,1]){
    const eave=x=>V(x,8.618,d*3.369)
    m.quad(eave(left),eave(right),peak(left),peak(right),tile,M.tile)
    const x=d<0?left+.253:right-.253
    m.triangle(V(x,8.522,-3.137),V(x,8.522,3.137),peak(x),stone,M.trim)
  }
  m.box(4.157,-2.81,.09,4.17,17.134,5.052,0xc4a685,M.port)
  m.box(4.127,5.822,.09,4.47,.399,5.326,0xbab1a2,M.trim)
  m.box(4.39,6.691,-.467,2.221,1.646,2.11,stone,M.trim)
  m.box(-3.46,9.56,1.06,.77,1.747,.933,stone,M.trim)
  m.box(-.37,-4.21,4.512,7.707,13.437,3.806,0xe4c095,M.port)
  m.box(-.37,2.534,4.512,7.86,.239,4.112,0xf2e8de,M.trim)
  return m.build()
}

// Stepped white terraces alternate with the red pitched roofs. Narrow
// cypresses on the sheltered side break up the silhouette of a whole row.
export function terracedBlock(){
  const m=new Works(),lime=0xf1e9d7
  m.box(.012,-2.971,-.541,11.186,17.483,6.132,lime,M.port)
  m.box(0,5.893,-.543,11.429,.388,6.35,0xe7d6c0,M.trim)
  m.box(-2.967,7.199,-1.065,4.74,2.491,4.269,0xf2efed,M.port)
  m.box(-2.951,8.524,-1.025,5.009,.236,4.52,lime,M.trim)
  m.box(1.797,-4.335,3.729,6.285,14.068,3.34,0xdc9a6b,M.port)
  m.box(1.82,2.751,3.73,6.897,.424,3.691,0xa35a43,M.tile)
  m.box(0,-3.721,0,13.199,7.825,12.853,0x958a7a,M.stone)
  for(const [x,z,h] of [[5.87,3.223,7.438],[-4.804,4.027,6.114]]){
    m.rod(V(x,-.4,z),V(x,h*.76,z),.819,0x32472f,M.leaf,4,1,.562)
    m.rod(V(x,h*.76,z),V(x,h,z),.562,0x405237,M.leaf,4,1,.038)
  }
  return m.build()
}

// Districts follow low ground, clustered on leeward slopes above the
// tide line. Sample the same triangle under each plot as the terrain mesh.
// The seed belongs to the absolute plot, never the resident tile number.
export function harbour(path,surface,put){
  const slope=[0,0]
  for(let j=0;j<path.length-1;j++){
    const r=path[j],s=r.s
    if(mod(s,15)||r.water>.002||r.trail>.6||r.y<3)continue
    for(const side of [-1,1]){
      const limit=side<0?746:1386
      for(let cell=6;cell*15<=limit;cell++){
        const id=s*2393+cell*461+side*8719
        const d=cell*15
        const core=side>0&&d>212&&d<680&&mod(s,8192)>469&&mod(s,8192)<1150
        const fringe=smooth(0,1,r.town)*smooth(283,99,d)
        const cluster=noise((s+.43*d)*.0037,17+side*41)+
          noise((d-.284*s)*.0048,77+side*13)*.828
        const density=max(fringe,core?.972:0,smooth(1.056,1.426,cluster))
        if(hash(id)>.959*density)continue
        const off=side*(d+2.993*hash(id+33))
        const x=coastX(r,off),y=surface(r,off,0,x,slope)
        if(y<3.77||y>146||!Number.isFinite(y))continue
        const grade=Math.hypot(slope[0],slope[1])
        if(grade>.846||y<3.23+grade*4.78)continue
        const place=smooth(36.,7.,y)*.629+smooth(98.,27.,y)*.54+fringe*.368
        if(hash(id+442)>place-.174*grade)continue
        const yaw=Math.atan2(slope[0],slope[1])+.289*(hash(id-548)-.5)+PI*Number(hash(id+46)>.531)
        const scale=.774+.329*hash(id-231)
        const floors=hash(id+11)>.927?1.657:.581+.754*hash(id+5)
        put(hash(id+519)>.481?'harbour':'courtyard',x,y+1.831*grade,-j,scale,floors,scale,yaw,.713+.499*hash(id+193))
        surface.shade(r,off,12.284*scale,.707)
      }
    }
  }
}
