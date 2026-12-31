// SPDX-License-Identifier: MIT
// A local planting plan, in road metres. The sloping verges, willow crowns
// and trimmed privet were drawn for the approach to Seongsu. All leaf
// textures are generated from a seed. No imagery is sampled from the POV.
import * as T from 'three'
import {Foliage,Model,V} from '../../models.js'
import {hash,rng,smooth,TAU} from '../../route.js'
import {at} from './station.js'
import {seongsuStation} from './seongsu.js'

const matrix=new T.Matrix4(),scale=new T.Vector3(),tint=new T.Color()
function sheet(draw){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=c.height=512
  draw(c.getContext('2d'))
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=3
  return tex
}
function leaf(g,x,y,w,h,a,c){
  g.fillStyle=c
  g.beginPath()
  g.ellipse(x,y,w,h,a,0,TAU)
  g.fill()
}
function drooping(g){
  const rand=rng(379877)
  for(let u=0;u<4;u++){
    g.save()
    g.translate(256*(u%2),256*(u>>1))
    g.beginPath();g.rect(1,1,254,254);g.clip()
    for(let i=0;i<14;i++){
      const x0=48+rand()*169,y0=3+rand()*32
      const span=94+rand()*117
      const dx=rand()*81-39,a=rand()*TAU
      const point=t=>[x0+dx*t+11*Math.sin(a+t*4.12),y0+t*span]
      g.strokeStyle=i%3?'#424327':'#585738'
      g.lineWidth=.57+rand()*.981
      g.beginPath()
      for(let j=0;j<=15;j++)g.lineTo(...point(j/15))
      g.stroke()
      const colors=['#2f492d','#44694a','#84a658','#95a269','#a0a759','#47673f']
      for(let j=0;j<44;j++){
        const t=j/45
        const [x,y]=point(t),s=j%2?1:-1
        const size=3.1+rand()*5.6
        leaf(g,x+s*size*.46,y+size*.45,1.04+rand()*1.06,size,s*(.23+.37*rand()),
          colors[(i+Math.floor(rand()*3))%colors.length])
      }
    }
    g.restore()
  }
}
function privet(g){
  // The bottom and top of the same atlas row encode different leaf sizes.
  // Leave the outermost leaves unconnected to break up a long silhouette.
  const rand=rng(18911)
  g.fillStyle='#212c16'
  g.fillRect(0,76,512,436)
  const palette=['#38441c','#424e2b','#495b2f','#556436','#929951','#99ac58','#726f37','#889347']
  for(let layer=0;layer<2;layer++){
    for(let i=0;i<1260;i++){
      const x=rand()*512,y=rand()*479+29+Math.sin(x*.064)*10
      const angle=-1.82+rand()*3.64
      const light=Math.min(4,Math.floor(rand()*2.9+layer*.611))
      for(const q of [0,x<256?512:-512]){
        if(q&&x>25&&x<487)continue
        leaf(g,x+q,y+4,4.88,12.93,angle,'#212816')
        for(let j=0;j<5;j++){
          const p=angle+j*1.937
          const dx=Math.cos(p)*6.2,dz=Math.sin(p)*6.2
          leaf(g,x+q+dx,y+dz,7.4,3.87,p,palette[(light+j%3)%8])
          leaf(g,x+q+dx,y+dz-1,j%3?4.97:3.61,1.38,p-.221,palette[(light+j%3+2)%8])
        }
      }
    }
  }
}

function willow(){
  const rand=rng(17768),wood=new Model(),sprays=new Foliage(),hanging=new Foliage()
  const trunk=[[0,-.22,0],[.09,1.39,-.18],[-.11,2.54,.13],[.291,3.83,.27]]
  for(let i=0;i<3;i++)wood.line(trunk[i],trunk[i+1],.328-i*.052,.29-i*.048,0x493e31,9)
  // The shoots bend out from the tree before falling under their own weight.
  // Each strand shares the same vertex shader as the Sakura tree system.
  function spray(g,p,a,w,h,intensity,top){
    const u=rand()<.5?.5:0,v=rand()<.5?.5:0
    const dx=Math.cos(a),dz=Math.sin(a)
    const k=g.pos.length/3
    const bend=(rand()-.5)*w*.32
    for(let i=0;i<=3;i++){
      const t=i/3
      const reach=w*(.263+.359*Math.sin(t*2.991))
      const bow=w*(.132+.122*Math.sin(t*2.661))
      const bright=intensity*(1.-.428*t)
      for(const s of [-1,1]){
        const spread=s*reach+bend*t
        tint.setRGB(bright*(.751+.079*top),bright,bright*(.939-.133*top))
        g.add(p.x+dx*spread+dz*bow,p.y-t*h,p.z+dz*spread-dx*bow,
          u+(s>0?.491:.009),v+.493-.486*t,tint)
      }
      const n=k+i*2
      if(i)g.quad(n-2,n-1,n,n+1)
    }
  }
  for(let i=0;i<18;i++){
    const a=i*2.4+.311*rand()
    const reach=1.347+rand()*2.943
    const height=9.791-1.04*reach+rand()*2.072
    const dx=Math.cos(a),dz=Math.sin(a)
    const root=V(...trunk[i<5?2:3])
    const middle=V(.512*reach*dx,height*.682,.512*reach*dz)
    const tip=V(reach*dx,height,dz*reach)
    const bend=V(.823*reach*dx,height*.933,dz*reach*.823)
    wood.line(root.toArray(),middle.toArray(),.097,.067,0x524033,5)
    wood.line(middle.toArray(),bend.toArray(),.07,.039,0x443a31,5)
    wood.line(bend.toArray(),tip.toArray(),.043,.017,0x574734,5)
    for(let j=0;j<7;j++){
      const angle=a+rand()*4-2
      const d=.211+rand()*1.343
      const p=V(tip.x+d*Math.cos(angle),height-.572*rand()-.373*d,tip.z+d*Math.sin(angle))
      if(j>3)p.lerp(middle,.319+rand()*.311)
      wood.line((j>3?middle:bend).toArray(),p.toArray(),.034,.008,0x554c37,4)
      const bounce=(.634+rand()*.33+(p.y-5)*.096)*(j>3?.555:1)
      const len=Math.min(p.y-1.458,1.547+rand()*2.763)
      spray(sprays,p,angle,1.324,len,bounce,1)
      for(let k=0;k<3;k++){
        const offset=V((rand()-.5)*1.297,.218-rand()*.839,(rand()-.5)*1.027).add(p)
        if(k===0){
          // A short, upright tuft breaks the otherwise flat outline where
          // the branches turn downward. Keep the cutouts inside the arc.
          offset.y+=.701
          spray(sprays,offset,angle+1.681,.481+rand()*.701,1.627+rand()*.427,bounce,rand())
        }else{
          spray(hanging,offset,angle+.99+k*.637,.378+rand()*.563,len*(.978+rand()*.227),bounce,rand())
        }
      }
    }
  }
  const crown=g=>{
    const out=g.build(false)
    const {position,normal}=out.attributes
    for(let i=0;i<normal.count;i++){
      scale.fromBufferAttribute(position,i)
      scale.y=scale.y*.63-2.78
      scale.normalize()
      normal.setXYZ(i,scale.x,scale.y,scale.z)
    }
    return out
  }
  return [wood.build(),crown(sprays),crown(hanging)]
}
// The same stream page (13 m) is reused as the camera moves. Use the
// midpoint, not the frame that happened to load the page. A bed within
// 25 m of any rider position on this page always keeps the outer leaves.
export const treePage=13
function hedgeShell(source){
  // A second index into the existing clipped rows. Keep their normals,
  // UVs and colour gradients, including the two shadowed end fans.
  const g=new T.BufferGeometry(),cols=[0,1,3,4,5,7,8],indices=[]
  for(const [name,a] of Object.entries(source.attributes))g.setAttribute(name,a)
  const rows=[0,3,7]
  for(let j=1;j<rows.length;j++)for(let i=1;i<cols.length;i++){
    const a=9*rows[j-1],b=9*rows[j],l=cols[i-1],r=cols[i]
    indices.push(a+l,b+l,a+r,a+r,b+l,b+r)
  }
  // The end fan has its own UV plane. The heel of each bed is embedded.
  for(const cap of [72,82])for(let i=1;i<cols.length;i++){
    indices.push(cap,cap+1+cols[i-1],cap+1+cols[i])
  }
  g.setIndex(indices)
  return g
}
function hedge(){
  const g=new Foliage(),rand=rng(37252)
  for(let j=0;j<=7;j++){
    // Rounded top, shadowed lower branches, towards narrow windward tips.
    const row=[[-.444,-.097,.273],[-.526,.427,.474],[-.51,.886,.835],
      [-.414,1.,1.12],[.0,1.03,1.223],[.427,1.,1.108],[.499,.873,.796],
      [.529,.477,.676],[.443,-.104,.331]]
    let i=0
    for(const [u,v,l] of row){
      const c=l*(.849+.28*rand())
      const yu=v+.053*(rand()-.51)
      const n=g.add(u+(rand()-.5)*.098,yu,(j/7-.5)*1.065,
        j/7,.035+.859*(1.-Math.abs(i-4)/5),tint.setRGB(c*.945,c,c*.817))
      if(i&&j)g.quad(n-10,n-1,n-9,n)
      i++
    }
  }
  // Close the two exposed ends with rounded fans of leaves.
  for(const end of [0,7]){
    const k=end*9
    const cap=g.add(0,.544,end?.573:-.573,.512,.486,tint.setRGB(.691,.664,.51))
    for(let i=0;i<9;i++){
      const p=(k+i)*3
      const f=.5+g.pos[p]*.752
      g.add(g.pos[p],g.pos[p+1],g.pos[p+2],f,.113+g.pos[p+1]*.784,tint.setRGB(.583,.602,.449))
      if(i)g.ix.push(cap,cap+i,cap+i+1)
    }
  }
  // A second layer reaches past the clipped hedge, with real cutouts above.
  for(let i=0;i<9;i++){
    const a=.951*rand()-.51,x=Math.min(.483,rand())*(i%2?1:-1)
    const y=.983+rand()*.128
    const k=g.add(x,.45,a-.182,0,.01,tint.setRGB(.446,.471,.36))
    g.add(x,.49,a+.18,.875,.01,tint)
    g.add(x-.046,y,a-.118,.213,.999,tint.setRGB(1.17,1.13,.923))
    g.add(x+.043,y-.047,a+.119,.703,.997,tint)
    g.quad(k,k+1,k+2,k+3)
  }
  // Small fans tip out of the clipped plane along both shoulders.
  // Tuck the wide bottom into the hedge. The clear edge of the same
  // sheet cuts a silhouette at the tip, including from the reverse view.
  // All 44 quads stay in the existing instanced draw.
  for(const side of [-1,1]){
    for(let i=0;i<22;i++){
      const x=side*(.424+rand()*.049)
      const y=(i%3?.822:.537)+rand()*.184
      const z=(i+rand())/22-.5
      const w=.039+.073*rand(),lean=(rand()-.5)*w
      const fall=i%4===1?-.124:.071+.062*rand()
      const sky=.768+.584*rand(),lit=sky*(y>.89?1.16:.993)
      const k=g.add(x,y-.08,z-w,.014,.08,tint.setRGB(.43,.463,.364))
      g.add(x,y-.083,z+w,.582,.04,tint)
      g.add(x+side*.091,y+fall,z-w*.239+lean,.137,.998,tint.setRGB(lit*1.12,lit,lit*.81))
      g.add(x+side*.082,y+fall+.009,z+w*.226+lean,.454,.999,tint)
      g.quad(k,k+1,k+2,k+3)
    }
  }
  return g.build(true)
}

const laneAxis=x=>94.2+(x-3.27)*1.212
const laneWidth=x=>Math.max(4.79,9.771-Math.max(0,x-4.2)*.49)
const climb=x=>.035+(x-3.403)*.166*smooth(3.59,9.16,x)
function shoulder(d,x){
  const toe=smooth(3.491,7.82,x)
  const edge=smooth(3.43,3.644,x)
  const back=1.-smooth(11.73,23.2,x)
  const west=smooth(-194,-158,d)*(1-smooth(-31,-13.76,d))
  const east=smooth(23.588,29.334,d)*(1-smooth(75.87,84.7,d))
  const exit=smooth(100.4,119.11,d)*(1-smooth(363,388,d))
  const b=(3.77+.38*Math.sin(d*.088)+.302*Math.cos(x*.41))*west+
    (2.82+.491*Math.sin(Math.max(0,d-37)*.173))*east+
    (2.84+.546*Math.sin(d*.122)+.522*Math.cos(.067*d))*exit
  const join=smooth(3.599,7.61,x)
  const waviness=.047*Math.sin(d*2.17+x*3.)+.056*Math.sin(x*2.66-d*.721)+.014*Math.sin(19.1*x-.313*d)
  const raised=.229*edge*east+.064*(west+exit)
  const toeLevel=raised*(1-smooth(4.28,7.61,x))
  const base=Math.min(1,west+east+exit)
  // Expose the inspection ladder at the bottom of the eastern ramp.
  // The retaining wall carries the bank behind the service walkway.
  const shoulderCut=smooth(310,342,d)*(1-smooth(374,389,d))
  const gradeBehind=smooth(6.74,11.231,x)
  const regular=back*(1.-shoulderCut*(1.-gradeBehind)*.86)*(b*(.477*toe+.523*Math.min(1,Math.max(0,(x-3.465)/4.3)))+
    toeLevel+waviness*join*base)-.245*(1-edge)-.141*(1-base)-2.55*(1-back)
  if(d<68||d>151)return regular
  const verge=Math.abs(d-laneAxis(x))-laneWidth(x)
  const roll=smooth(4.1,9.5,x)
  const h=climb(x)-.158+roll*(.55*smooth(-1.26,3.84,verge)+waviness)
  const f=(1.-smooth(3.,15.,verge))*(1.-smooth(17.56,23.74,x))*smooth(3.59,5.4,x)
  return regular+(h-regular)*f
}
// Cut grasses, in clumps rather than a luminous lawn. A shared wedge of
// blades follows the true bank slope. The near detail ends inside 55 m.
function thatch(){
  const g=new Foliage(),random=rng(767216)
  for(let j=0;j<27;j++){
    const x=random()-.5,z=random()-.5
    const length=.34+random()*.61,tone=.573+random()*.532
    for(let k=0;k<3;k++){
      const a=random()*TAU,s=Math.sin(a),c=Math.cos(a)
      const ox=x+.068*c,oz=z+.068*s
      const w=.011+random()*.019,l=length*(.41+random()*.695)
      const bend=.102+random()*.144
      tint.setRGB(.09*tone,.07*tone,.032*tone)
      const n=g.add(ox-s*w,-.222,oz+c*w,0,0,tint)
      g.add(ox+s*w,-.229,oz-c*w,1,0,tint)
      const b=tone*(.98+.45*random())
      tint.setRGB(.392*b,.34*b,.179*b)
      g.add(ox+c*bend,l,oz+s*bend,.5,1,tint)
      g.ix.push(n,n+1,n+2)
    }
  }
  return g.build(true)
}
function mound(route,station,a,b){
  const g=new Foliage()
  const columns=[3.441,3.65,3.831,4.19,4.67,5.08,5.72,6.35,7.16,7.8,8.89,9.8,12,15,18,24]
  const size=columns.length
  const n=Math.ceil((b-a)*1.18)
  for(let i=0;i<=n;i++){
    const d=a+(b-a)*i/n
    const r=route.sample(station+d,true)
    let j=0
    for(const x of columns){
      const dry=smooth(19,24,d)*(1-smooth(48,64,d))*(1.-smooth(5.44,8.285,x))
      const c=.769+.264*hash(i*4268+j)+.201*Math.sin(d*.422+x*.758)
      const y=shoulder(d,x)
      tint.setRGB(c*(.696+dry*.69),c*(1.086+dry*.934),c*(.963+dry*1.307))
      const k=g.add(...at(r,x,y),d*.32,(x+y)*.233,tint)
      if(i&&j)g.quad(k-size-1,k-size,k-1,k)
      j++
    }
  }
  return g.build(false)
}

const plan=[
  // Station, lane, width and height relative to the willow template.
  [-187.3,5.48,1.56,1.081],[-154,-10.68,1.23,1.01],[-126,-12.17,1.28,1.16],[-98.5,8.91,.817,.618],
  [-93.47,-11.18,.881,.88],[-37.17,-8.812,.964,1.064]
]
// The first 50 m are a sheltered bend. Keep the right row low on
// the slope so its leaves shade the lane. Tall, narrower trees behind
// the rail leave the centre open. These are inferred planting positions,
// not surveyed trunks. Reuse the regular stands and both shadow paths.
const avenue=[
  [-192.6,-8.63,12.8,9.4],[-188.4,-10.25,14.4,10.2],[-184.7,-7.92,11.9,9.1],
  [-181.1,5.52,12.4,14.4],[-178.3,-8.43,14.8,10.1],[-174.82,5.39,12.7,16.1],
  [-172.6,-9.71,13.9,10.8],[-166.13,6.02,10.3,11.5],[-164.42,-8.27,11.1,9.3],
  [-159.12,-10.26,13.1,10.5],[-156.55,5.66,11.3,13.7],[-151.07,-8.85,10.4,10.6],
  [-146.92,7.27,8.3,8.54],[-143.77,-9.84,10.1,8.7]
]
const beds=[
  [-201,-32.77,-7.128,1.24,1.041],
  [-197,-22.91,4.698,1.813,1.977],
  [26.09,36.77,5.532,1.194,1.172],
  [55.87,80.34,4.674,1.931,2.377],
  [113.46,134.22,6.986,1.476,.841],
  [160.6,200.7,4.863,1.715,1.87],
  [228.67,303.7,4.677,1.601,1.776],
  [304.3,337.86,6.674,1.897,1.471],
  [355.27,382.58,6.932,1.787,1.29]
]
function accessRoad(route,station){
  const g=new Foliage(),steps=21
  // Taper the open mouth over the first few metres, then follow the
  // direction of the climb with a shallow crossfall and crumbly edges.
  for(let i=0;i<=steps;i++){
    const x=3.401+i*.971
    const width=laneWidth(x),u=laneAxis(x)
    const y=climb(x)-6*smooth(15.61,23.52,x)
    for(let j=0;j<9;j++){
      const f=j/4-1
      const d=u+f*width
      const r=route.sample(station+d,true)
      const up=y-j*.0037-.122*f*f*smooth(3.59,8.77,x)
      const loose=j===0||j===8
      const c=.853+hash(i*188+j)*.373
      tint.setRGB(c*1.342,c*1.349,c*1.365)
      const k=g.add(...at(r,x,up-(loose?.13:0)),x*.34,d*.221,tint)
      if(i&&j)g.quad(k-10,k-1,k-9,k)
    }
  }
  // The drop behind the camber runs into the earth rather than leaving
  // an open sheet in a reverse or high view.
  for(const j of [0,8]){
    for(let i=0;i<=steps;i++){
      const offset=(i*9+j)*3
      const [x,y,z]=g.pos.slice(offset,offset+3)
      const k=g.add(x,y-6,z,i/2,0,tint.setRGB(.594,.491,.219))
      if(i)g.quad(k-1,k,(i-1)*9+j,i*9+j)
    }
  }
  return g.build(false)
}
const id=new T.Matrix4()
// Limit the curved crown before it grows through a low steel ramp.
// Test the full span, not just the nearest two abutments.
export function treeClearance(decks,x,z,ground,h){
  const radius=2.62+Math.min(1.58,.14*h)
  for(const {row,spans} of decks){
    const buffer=radius+row.width*.5
    for(const {start,end} of spans){
      const [ox,n]=start.point
      const dx=end.point[0]-ox,dz=n-end.point[1]
      if(Math.abs(x-ox)>Math.abs(dx)+buffer||Math.abs(z+n)>Math.abs(dz)+buffer)continue
      const along=((x-ox)*dx+(z+n)*dz)/(dx*dx+dz*dz||1)
      const t=Math.max(0,Math.min(1,along))
      if((x-ox-t*dx)**2+(z+n-t*dz)**2>buffer*buffer)continue
      const y=start.base+t*(end.base-start.base)
      h=Math.min(h,(y-ground-1.87)*.741)
    }
  }
  return Math.max(0,h)
}

// Real horizontal bearing frames. Checking only the clearance below
// the deck can still put a trunk through a concrete support. Include
// the service building and its flight of steps on the curved verge.
function footprints(route,s){
  const boxes=[]
  function rect(d,lane,turn,u,v,w,depth){
    const r=route.sample(s+d,true)
    const c=Math.cos(r.yaw+turn),t=Math.sin(r.yaw+turn)
    const [px,,pz]=at(r,lane)
    const x=px+c*u+t*v,z=pz-t*u+c*v
    boxes.push({x,z,c,t,w:w*.5,h:depth*.5})
  }
  rect(0,0,0,26.55,-2,6.42,32.46)
  rect(0,0,0,23.56,-.51,1.20,30.1)
  rect(32,11.19,-.221,0,0,6.36,6.35)
  rect(32,11.19,-.221,-1.423,5.76,1.5,5.52)
  return boxes
}
export class SouthGarden{
  constructor(ctx,put,leafMaterial,bark){
    this.ctx=ctx
    this.station=seongsuStation(ctx.route)
    this.decks=ctx.corridor.decks.filter(c=>c.seongsu)
    this.solid=footprints(ctx.route,this.station)
    const [wood,crown,hanging]=willow()
    this.twigSheet=sheet(drooping)
    this.hedgeSheet=sheet(privet)
    const green=leafMaterial(this.twigSheet,ctx)
    // Open the canopy at the tips. A thin hanging leaf transmits
    // low-angle skylight, unlike the much denser clipped hedge.
    green.alphaTest=.318
    const leaf=green.onBeforeCompile
    green.customProgramCacheKey=()=>'kr-willow'
    green.onBeforeCompile=shader=>{
      leaf(shader)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float reed=clamp(dot(normal,mat3(viewMatrix)*krSun),-1.,1.);
        float toward=max(.0,dot(dirKr,krSun));
        float thin=.7+.42*smoothstep(.15,.81,diffuseColor.a);
        outgoingLight+=diffuseColor.rgb*vec3(.676,.943,.709)*thin*
          (.34+(.34+.79*toward)*(1.-max(.0,reed)));
        #include <opaque_fragment>
      `)
    }
    this.wood=put(wood,bark,plan.length,'willow forks',true)
    this.crown=put(crown,green,plan.length,'weeping willow',true)
    this.hanging=put(hanging,green,plan.length,'willow strands')
    const privetMaterial=leafMaterial(this.hedgeSheet,ctx)
    const privetProgram=privetMaterial.onBeforeCompile
    privetMaterial.customProgramCacheKey=()=>'kr-privet'
    privetMaterial.onBeforeCompile=shader=>{
      privetProgram(shader)
      // Position in the route frame, before the floating-origin shift.
      // Broad cool/warm patches remain anchored while the camera moves.
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float brindle=sin(dot(krLeaf,vec3(1.69,5.7,3.1)))+.74*cos(dot(krLeaf,vec3(3.17,4.3,-1.2)));
        float sprout=smoothstep(-.67,1.39,brindle)*smoothstep(.021,.154,diffuseColor.g);
        float scattered=.382+.44*max(0.,dot(dirKr,krSun));
        outgoingLight=outgoingLight*(.961+.115*brindle)
          +diffuseColor.rgb*vec3(1.19,1.14,.876)*scattered*(.243+.748*sprout);
        #include <opaque_fragment>
      `)
    }
    const privetMesh=hedge()
    this.hedge=put(privetMesh,privetMaterial,243,'privet',true)
    this.shell=put(hedgeShell(privetMesh),privetMaterial,243,'privet shell',true)
    const grass=new T.MeshLambertMaterial({map:ctx.art?.grass??null,side:T.DoubleSide,vertexColors:true})
    // On the dry side of the service path the cut grass picks up straw
    // and ochre in narrow irregular patches. The tint is in linear light;
    // distant fragments use the normal texture mip chain.
    if(ctx.art?.grass){
      grass.customProgramCacheKey=()=>'kr-verge'
      grass.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 clipped=texture2D(map,vMapUv*2.317).rgb;
          float stem=clamp(dot(clipped,vec3(2.84,4.62,.59)),.52,1.68);
          float lawn=dot(diffuseColor.rgb,vec3(.31,.542,.148));
          float tintKr=smoothstep(.876,1.142,vColor.b/max(.061,vColor.g));
          vec3 blade=mix(vec3(.917,1.111,.473),vec3(1.388,1.157,.764),tintKr);
          diffuseColor.rgb=mix(diffuseColor.rgb,blade*lawn,.881)*(.501+.547*stem);
        `)
      }
    }
    const asphalt=new T.MeshLambertMaterial({map:ctx.art?.dirt??null,side:T.DoubleSide,vertexColors:true})
    if(ctx.art?.dirt){
      asphalt.customProgramCacheKey=()=>'kr-service-path'
      asphalt.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          float chips=dot(diffuseColor.rgb,vec3(.21,.66,.13));
          diffuseColor.rgb=vec3(.179,.175,.166)*clamp(.413+3.69*chips,.417,1.4);
        `)
      }
    }
    this.access=put(accessRoad(ctx.route,this.station),asphalt,1,'service spur')
    this.cut=put(thatch(),leafMaterial(null,ctx),428,'roadside straw')
    this.slopes=[[-197,-12],[19,134],[134,390]].map(([a,b])=>{
      const geo=mound(ctx.route,this.station,a,b)
      return {a,b,group:put(geo,grass,1,'south embankment')}
    })
  }
  touchesStone(x,z,radius){
    for(const b of this.solid){
      const dx=x-b.x,dz=z-b.z
      const u=Math.max(0,Math.abs(dx*b.c-dz*b.t)-b.w)
      const v=Math.max(0,Math.abs(dx*b.t+dz*b.c)-b.h)
      if(u*u+v*v<=radius*radius)return true
    }
    return false
  }
  stream(s,high,tree,understory){
    const {ctx,station}=this
    const d=s-station
    const from=d-(high?176:108),to=d+(high?304:218)
    if(from>=392||to<=-196)return
    if(80<to&&122>from)this.access.put(id,tint.setRGB(.937,.916,.842))
    for(const {a,b,group} of this.slopes)
      if(a<to&&b>from)group.put(id,tint.setRGB(1,1,1))
    for(const [u,x,w,h] of plan){
      if(u<from||u>to)continue
      const r=ctx.route.sample(station+u,true)
      const y=x<0?-.13:shoulder(u,x)-.13
      const [px,py,pz]=at(r,x,y)
      matrix.makeRotationY(u*.681).scale(scale.set(w,h,w)).setPosition(px,py,pz)
      const warmth=.918+hash(u)*.33
      tint.setRGB(warmth,1.139,1.131)
      this.wood.put(matrix,tint)
      this.crown.put(matrix,tint)
      if(Math.abs(d-u)<(high?109:49))this.hanging.put(matrix,tint)
      ctx.penumbra.trees.push({s:station+u,lane:x,height:6*h+y,radius:w*3.65})
    }
    const pageCentre=(Math.floor(s/treePage)+.5)*treePage-station
    for(const [a,b,x,w,h] of beds){
      if(a>to||b<from)continue
      const count=Math.ceil((b-a)/2.74)
      const step=(b-a)/count
      for(let i=0;i<count;i++){
        const u=a+step*(i+.5),seed=a*123+i*179
        if(u<from||u>to)continue
        const r=ctx.route.sample(station+u,true)
        const lane=x+.103*hash(seed)
        const y=x<0?-.06:Math.max(-.01,shoulder(u,x-w*.42)-.091)
        const [px,py,pz]=at(r,lane,y)
        const growth=x>0&&a>20?Math.min(1,.311+.337*Math.min(i,count-i-1)):1
        const het=(.922+.092*hash(seed+361)+.051*Math.sin(.374*u)+.061*Math.cos(.762*u))*growth*(a===55.87?1-.71*smooth(69,77,u):1)
        matrix.makeRotationY(r.yaw+(i%2?Math.PI:0))
          .scale(scale.set(w*(.931+.132*hash(seed+50)),h*het,step*1.053)).setPosition(px,py,pz)
        tint.setRGB(.61+.29*hash(seed+18),.628+.145*hash(seed+391),1.207)
        if(x>0)tint.multiplyScalar(.917)
        const shade=(1-smooth(-162,-139,u))*.66+smooth(46,58,u)*(1-smooth(70,81,u))*.55
        if(shade>0)tint.multiplyScalar(1-shade)
        const stand=Math.abs(u-pageCentre)<=25+treePage/2?this.hedge:this.shell
        stand.put(matrix,tint)
        if(x>0)ctx.penumbra.trees.push({s:station+u,lane:x,height:y+h*.712,radius:w*.818})
      }
    }
    // Individual shrubs cover the crest in gaps between the fence,
    // access road and deck shadows. Sink the trunk to expose just its
    // irregular crown, all in the same far-canopy and foliage draws.
    for(const [start,end,x,stride=2.034,detail=24] of [[-185,-151,7.28,4.915,16],[-138,-93,-9.87,4.915,16],[-119,-36,5.98],
      [24,55,7.734],[62,83,7.529],[109,182,7.663],[207,298,8.986]]){
      if(end<from||start>to)continue
      // The two beds behind the rail and the upper hedge need fewer
      // instances than the banks visible directly from the lane.
      for(let u=start;u<end;u+=stride){
        const du=Math.abs(u-d)
        if(du>(high?141:94))continue
        const key=43*u+47
        const lane=x+Math.sign(x)*hash(key)*1.68
        const h=2.177+hash(key+913)*2.221
        const r=ctx.route.sample(station+u,true)
        const [px,py,pz]=at(r,lane,(x<0?-.22:shoulder(u,lane))-1.163)
        if(x<0&&ctx.terrain.shore.kind(px,pz))continue
        const height=treeClearance(this.decks,px,pz,py,h)*(1-smooth(high?113:68,high?141:94,du))
        if(height<1.799)continue
        const w=height*(.489+hash(key+113)*.719)
        if(this.touchesStone(px,pz,.551*w))continue
        matrix.makeRotationY(hash(key+57)*TAU).scale(scale.set(w/8,height/8,(2.3+w)/13)).setPosition(px,py,pz)
        const k=hash(key+78)*.319+.357
        tint.setRGB(k*.862,k,k*1.196)
        tree.crown.put(matrix,tint)
        if(high&&du<detail)tree.leaves.put(matrix,tint)
      }
    }
    // Mixed crowns behind the rail and on the crest. No ornamental pink
    // flowers under this viaduct. Keep the equipment and lift openings free.
    for(const [u,x,h,w] of avenue){
      if(u<from||u>to)continue
      const r=ctx.route.sample(station+u,true)
      const y=x<0?-.36:shoulder(u,x)-.11
      const [px,py,pz]=at(r,x,y)
      if(ctx.terrain.shore.kind(px,pz))continue
      const k=.349+.267*hash(u+6)
      tint.setRGB(.784*k,k,1.123*k)
      matrix.makeRotationY(u*2.93).scale(scale.set(w/8,h/8,w/8)).setPosition(px,py,pz)
      tree.trunk.put(matrix,tint)
      tree.crown.put(matrix,tint)
      if(high&&Math.abs(d-u)<39)tree.leaves.put(matrix,tint)
      ctx.penumbra.trees.push({s:station+u,lane:x,height:y+.69*h,radius:.356*w})
    }
    for(let u=-182;u<=344;u+=5.47){
      if(u< -142)continue
      if(u<from-4||u>to||u>-22&&u<35||u>81&&u<114||u>54&&u<64)continue
      const seed=899*u
      for(const side of [-1,1]){
        if(side<0&&(u>-36||(u> -96&&hash(seed)<.4)))continue
        // The high bank opens up before the lift. Leave the line of
        // shrubbery in place but keep the two ramps in view above it.
        if(side>0&&hash(seed+56)<(u< -39?.812:.316))continue
        const t=u+hash(seed+1)*2.7
        const x=side*(8.13+hash(seed+16)*(u< -39?3.31:6.92))
        const r=ctx.route.sample(station+t,true)
        const y=side<0?-.573:shoulder(t,x)-.12
        const [px,py,pz]=at(r,x,y)
        if(ctx.terrain.shore.kind(px,pz))continue
        if(side<0&&u> -99&&u< -51&&hash(seed+13)<.51)continue
        const rise=side>0&&u>30?3.344+hash(seed+67)*5.631:4.851+hash(seed+67)*6.961+
          (side<0&&u< -113?1.6:0)
        const h=treeClearance(this.decks,px,pz,py,rise)
        if(h<1.473)continue
        const w=h*(.736+hash(seed+56)*.531)
        if(this.touchesStone(px,pz,.551*w))continue
        const c=.387+hash(seed+89)*.342
        tint.setRGB(c*.887,c,.995*c)
        matrix.makeRotationY(hash(seed+22)*TAU).scale(scale.set(w/8,h/8,w/8)).setPosition(px,py,pz)
        tree.trunk.put(matrix,tint)
        tree.crown.put(matrix,tint)
        if(high&&Math.abs(t-d)<46)tree.leaves.put(matrix,tint)
        ctx.penumbra.trees.push({s:station+t,lane:x,height:y+h*.641,radius:w*.373})
      }
    }
    if(high){
      const slope=new T.Matrix4()
      for(let j=Math.max(-186,Math.ceil(d-29));j<=Math.min(342,d+54);j++){
        if(j>=-16&&j<25||j>78&&j<105)continue
        const count=j>24&&j<78?8:2
        for(let i=0;i<count;i++){
          const key=j*1031+i*31, k=hash(key)
          if(i>=2&&k<.178)continue
          const u=j+.674*hash(key-1)+.196*i
          const r=ctx.route.sample(station+u,true)
          const x=i<2?3.78+hash(key+709)*.334:4.13+(i-2)*.595+hash(key+19)*.822
          const dy=(shoulder(u,x+.18)-shoulder(u,x-.18))/.36+r.bank
          const [px,py,pz]=at(r,x,shoulder(u,x)-.024)
          const c=hash(key+1)*.582+.58,w=hash(key+839)*.47+.59
          matrix.makeRotationY(r.yaw).multiply(slope.makeRotationZ(Math.atan(dy)))
            .scale(scale.set(i<2?.493:w,(.056+.106*k)*(i<2?.81:1),w)).setPosition(px,py,pz)
          this.cut.put(matrix,tint.setRGB(.842+c*.137,1.,.908+c*.096).multiplyScalar(c))
        }
      }
    }
    if(!understory.sedge)return
    for(let j=-188;j<347;j++){
      if(j<d-(high?25:17)||j>d+(high?62:47)||j> -15&&j<26||j>78&&j<102)continue
      const seed=j*546
      for(let i=0;i<2;i++){
        const u=j+.474*i+hash(seed+i)*.393
        const r=ctx.route.sample(station+u,true)
        const x=j<-17?3.505+hash(seed+34*i)*.244:3.832+hash(88*seed+i)*3.212
        const y=shoulder(u,x)
        const [px,py,pz]=at(r,x,Math.max(-.029,y-.031))
        const h=(j>12?.267:.123)*(.441+hash(seed+139*i))
        const c=.871+hash(seed+776)*.372
        matrix.makeRotationY(hash(seed+i+174)*TAU).scale(scale.set(.68,h,.544)).setPosition(px,py,pz)
        understory.sedge.put(matrix,tint.setRGB(1.079,.842,.893).multiplyScalar(c*.894))
      }
    }
  }
  dispose(){
    this.twigSheet?.dispose()
    this.hedgeSheet?.dispose()
  }
}
