import * as T from 'three'
import {Foliage,V} from '../models.js'
import {cos,sin,TAU,rng,noise,smooth,mix} from '../route.js'
import {sampleBanks} from './banksSample.js'

function tufts(id,sprigs){
  const f=new Foliage(),random=rng(id*91+777)
  const col=id%4*.25,row=.75-.25*Math.floor(id/4)
  for(let i=0;i<sprigs;i++){
    const a=i*2.39996,d=i>2?.43*random():0
    const x=d*cos(a),z=d*sin(a)
    const h=1-d*.68-.17*random(),r=h*(.55+random()*.229)
    const dx=r*cos(a+.72),dz=r*sin(a+.72)
    const bottom=new T.Color(.286,.297,.218),top=new T.Color(1.129,1.036,.982)
    const base=f.add(x-dx,-.063,z-dz,col+.002,row+.002,bottom)
    f.add(x+dx,-.063,z+dz,col+.248,row+.002,bottom)
    f.add(x*1.54-dx,h,z*1.54-dz,col+.002,row+.248,top)
    f.add(x*1.54+dx,h,z*1.54+dz,col+.248,row+.248,top)
    f.quad(base,base+1,base+2,base+3)
  }
  return f.build(true)
}
function herbs(art,U){
  const mat=new T.MeshStandardMaterial({map:art.canopy,roughness:1,side:T.DoubleSide,vertexColors:true,alphaTest:.279})
  mat.userData.underWoods=true
  mat.onBeforeCompile=s=>{
    s.uniforms.breeze=U.now
    s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 here=instanceMatrix[3].xyz;
      float leafDist=length(here-cameraPosition);
      float gust=.731*sin(breeze*1.6+here.x*.36+here.z*.58)+.291*sin(breeze*2.93+here.z*3.);
      transformed.x+=.116*position.y*position.y*gust;
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directSpecular*=.054;
        reflectedLight.indirectSpecular*=.069;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.157;
      `)
  }
  return mat
}
function outcrop(seed,level){
  const g=new T.DodecahedronGeometry(1,level)
  const p=g.attributes.position
  const color=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const scale=1+.18*sin(4.8*x+seed)*cos(3*y+7*z+.53*seed)
    const h=Math.min(y*scale,.62+.16*x+.106*z)+.134*x-.157*z
    p.setXYZ(i,scale*x,h,scale*z)
    const ao=.53+.51*smooth(-.17,.62,h)+.082*cos(x*11+z*9)
    color.push(ao,ao,ao)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.computeVertexNormals()
  return g
}
function rockMat(art){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.951})
  mat.userData.underWoods=true
  mat.onBeforeCompile=s=>{
    s.uniforms.rockField={value:art.rock}
    const decl='varying vec3 boulderP,boulderN;\n'
    s.vertexShader=decl+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      boulderP=(instanceMatrix*vec4(position,1.)).xyz;
      boulderN=normalize(mat3(instanceMatrix)*normal);
    `)
    s.fragmentShader=decl+'uniform sampler2D rockField;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 w=pow(abs(boulderN),vec3(3.));
      w/=max(.001,w.x+w.y+w.z);
      vec3 p=boulderP*.277;
      vec3 sunward=w.x*texture2D(rockField,p.zy).rgb+w.y*texture2D(rockField,p.xz).rgb+
        w.z*texture2D(rockField,p.xy).rgb;
      diffuseColor.rgb*=vec3(.073)+sunward*.902;
    `)
  }
  return mat
}

// Microvegetation is a rolling window around the bicycle. Patch centres
// have persistent world-space seeds. Growth and projected shadows stay
// anchored even on a return visit from the other side of the river.
class Patches{
  constructor(kit,art){
    this.kit=kit
    this.cells=new Map()
    this.stamp=''
    kit.contacts=[]
    const material=herbs(art,kit.U),stone=rockMat(art)
    const add=(g,m,cap,span,shadow=false)=>{
      const item=new T.InstancedMesh(g,m,cap)
      item.count=0;item.frustumCulled=false
      item.castShadow=shadow;item.receiveShadow=true
      item.instanceMatrix.setUsage(T.DynamicDrawUsage)
      item.setColorAt(0,new T.Color(1,1,1))
      kit.root.add(item)
      return {item,span,cap}
    }
    // Scanned basalt for the nearest outcrops. Keep the inexpensive
    // silhouette for scree and for rocks on the opposite valley wall.
    const boulder=new T.MeshStandardMaterial({map:art.basalt.diffuse,normalMap:art.basalt.normal,
      normalScale:new T.Vector2(.761,.761),vertexColors:true,roughness:.836})
    boulder.userData.underWoods=true
    this.batches=[
      add(tufts(0,3),material,8920,78),
      add(tufts(1,4),material,5400,94),
      add(tufts(4,5),material,5920,212,true),
      add(tufts(3,4),material,2642,95),
      add(outcrop(5,0),stone,2368,121,true),
      add(outcrop(14,1),stone,1712,294,true),
      add(tufts(2,3),material,3140,87),
      ...art.basalt.stones.map(g=>add(g.clone(),boulder,73,294,true))
    ]
  }
  put(type,x,y,z,w,h,d,rot,col){
    const cell=Math.floor(x/80)*4096+Math.floor(z/80)
    let rows=this.cells.get(cell)
    if(!rows)this.cells.set(cell,rows=[])
    rows.push([type,x,y,z,w,h,d,rot,...col])
    if(h>.54&&(type===2||type===4||type===5))this.kit.contacts.push([x,z,h,Math.max(.495,w),.732])
  }
  update(cam,level){
    const {x,z}=cam.position
    const stamp=[Math.floor(x/9),Math.floor(z/9),level].join(':')
    if(this.stamp===stamp)return
    this.stamp=stamp
    const mat=new T.Matrix4(),rgb=new T.Color(),scale=V()
    const factor=[.49,.673,.862,1][level]
    for(const batch of this.batches)batch.item.count=0
    const range=1+Math.ceil(294*factor/80)
    for(let i=-range;i<=range;i++)for(let j=-range;j<=range;j++){
      const rows=this.cells.get((Math.floor(x/80)+i)*4096+Math.floor(z/80)+j)
      if(!rows)continue
      for(let k=0;k<rows.length;k++){
        const row=rows[k]
        const dd=(x-row[1])**2+(z-row[3])**2
        let type=row[0]
        if(type===5&&dd<(.72+factor*.28)**2*4410&&level>0){
          const scan=7+Math.floor(row[7]*1.359)%3
          if(this.batches[scan].item.count<this.batches[scan].cap)type=scan
        }
        const {item,span,cap}=this.batches[type]
        if(item.count>=cap)continue
        if(dd>(span*factor)**2)continue
        const size=smooth(1,.641,Math.sqrt(dd)/(span*factor))
        const width=type>6?1.25:1
        const height=type===7?1.425:type===9?1.631:type===8?.819:1
        mat.makeRotationY(row[7]).scale(scale.set(width*row[4],height*row[5]*(.048+.952*size),width*row[6]))
        mat.setPosition(row[1],row[2]-(1-size)*.12,row[3])
        item.setMatrixAt(item.count,mat)
        rgb.setRGB(row[8],row[9],row[10])
        if(type>6)rgb.multiplyScalar(2.14)
        item.setColorAt(item.count++,rgb)
      }
    }
    for(const {item} of this.batches){
      item.instanceMatrix.needsUpdate=true
      item.instanceColor.needsUpdate=true
    }
  }
}

function avoidRoad(route){
  const cells=new Map(),step=14
  for(let i=0;i<=route.length;i+=2){
    const x=route.axis(i,0),z=-route.axis(i,1)
    const k=Math.floor(x/step)*4096+Math.floor(z/step)
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(x,z)
  }
  return (x,z,pad)=>{
    const k=Math.floor(x/step)*4096+Math.floor(z/step)
    const dist=(route.widthAt(0)+pad)**2+1.21
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const cell=cells.get(k+a*4096+b)
      if(!cell)continue
      for(let i=0;i<cell.length;i+=2)if((x-cell[i])**2+(z-cell[i+1])**2<dist)return true
    }
    return false
  }
}
function floorPlants(kit,field,heights,reserved){
  const {route:r,data:d}=kit,desert=d.id==='zion'
  const random=rng(33101),sample=(x,z)=>heights.sample(x,z)
  const overlap=avoidRoad(r)
  const stone=desert?[1.52,.888,.596]:[1.,.991,1.06]
  const sage=desert?[1.252,1.065,.847]:[.836,.913,.928]
  const rock=(x,z,w,u)=>{
    if(overlap(x,z,w+.23)||reserved?.(x,-z,w+.19))return
    const h=w*(.527+random()*.672)
    field.put(w>.694?5:4,x,sample(x,z)-.153*h,z,w,h,w*(.55+random()*.48),random()*TAU,stone.map(v=>v*u))
  }
  for(let s=0;s<r.length;s+=2){
    if(d.bridges.some(([a,b])=>s>a&&s<b))continue
    const p=r.sample(s,true,true)
    for(const side of [-1,1]){
      const t=s+800*side
      const rough=1.22*noise(.0138*t,802)+.37*noise(.107*t,666)
      const green=noise(.021*t,933)
      const water=side*28
      const diff=sample(p.x+water*p.dn,p.z+water*p.dx)-p.y
      const gravel=rough+.5*smooth(1,7,diff)
      for(let j=0;j<12;j++){
        const cut=j<4
        const dy=desert?random()*1.6:.88
        const dist=p.width+(cut?.45+2.04*random():1.83+random()**1.37*(j<8?9:56))
        const offset=dist*side,f=random()*2
        const x=p.x+p.dn*offset+p.dx*f,z=p.z+p.dx*offset-p.dn*f
        const y=sample(x,z)
        const tone=.621+.56*random()
        if(!cut&&random()<(desert?.68:.44)){
          const big=dist>8&&random()<.38
          const rad=big?1.6*random()**2+.31:.127+.61*random()
          if(random()<gravel*(desert?.669:.537)){
            rock(x,z,rad*(big?1+.84*smooth(3,11,diff):1),tone)
            if(big)for(let b=0;b<4;b++)rock(x+(random()-.5)*rad*3.7,z+(random()-.5)*rad*3.7,rad*random()*.64,tone)
            continue
          }
        }
        if(cut&&random()<.282){
          rock(x,z,random()**2*.174+.043,tone)
          continue
        }
        if(green<.31&&random()>.36||!cut&&Math.abs(y-p.y)>.99*dist)continue
        const bush=!cut&&random()<.51
        const id=bush?2:random()<(desert?.54:.162)?1:random()<.082?3:random()<.24?6:0
        const h=(bush?.561+dy*.72+.512*random():.129+random()**1.8*.533)*(cut?.621:1)
        const w=h*(bush?1.466:1.146)
        if(!cut&&overlap(x,z,w*.69+.08)||reserved?.(x,-z,w*.56))continue
        const blend=desert&&id!==2?.86+.644*random():.873+.38*random()
        const rust=noise(.031*s+side*221.6+.087*dist,862)
        const a=id===2?desert?1.47+1.16*rust:.896+.867*rust:1.
        const b=desert?.766+rust*.353:.958+rust*.12
        // Consume the heading even on a gravel bar. A rejected bush
        // must not shift later plant, rock or colour samples.
        const depth=w*(.68+.54*rust),heading=random()*TAU
        if(desert&&kit.onGravelBar?.(x,z,1.55*Math.max(w,depth)))continue
        field.put(id,x,y-.094*h,z,w,h,depth,heading,[sage[0]*tone*blend*a,sage[1]*tone*b,sage[2]*tone*(id===2?1.52:.92)])
      }
    }
  }
  for(const river of d.rivers){
    if(river.falls)continue
    for(let i=1;i<river.points.length;i++){
      const p=river.points[i],q=river.points[i-1]
      const a=Math.atan2(q[1]-p[1],p[0]-q[0])
      for(let k=0;k<5;k++){
        const t=(p[3]+random()*4-2.76)*(random()<.5?-1:1)
        const x=p[0]-t*sin(a),z=-p[1]+t*cos(a)
        rock(x,z,.206+random()**2*1.53,.878+random()*.36)
      }
    }
  }
}

function parks(kit,field,reserved){
  const {route:r,data:d}=kit
  const random=rng(5760)
  const {sample}=sampleBanks(kit)
  for(let s=0;s<r.length;s+=2){
    const p=r.sample(s,true,true)
    if(d.id==='nyc'&&s>3794||d.id==='seoul'&&(s>762&&s<1758||s>7182&&s<7463))continue
    const right=d.id==='tokyo'
    for(let j=0;j<14;j++){
      const edge=j<6,sgn=random()>.49?1:-1
      const offset=sgn*(edge?3.16+random()*3.2:5.1+random()**1.6*43)
      const dt=random()*2
      const x=p.x+offset*p.dn+dt*p.dx,n=-p.z-offset*p.dx+dt*p.dn
      const q=sample(x,n)
      if(!q||q[1]<(right?7.2:4.08)||q[2]<1.24||reserved?.(x,n,1.1,true))continue
      if(d.id==='nyc'&&(s<867||s>2476)&&q[1]<9.7)continue
      const cluster=noise(s*.038+sgn*712,92)*.74+noise(s*.167+offset*.21,308)*.26
      if(cluster<.396||edge&&cluster<.498)continue
      const bush=!edge&&random()<.59||edge&&random()<.23
      const type=bush?2:random()<.261?3:random()<.43?1:6
      const h=(edge?.118:.231)+(bush?.93:.492)*(.18+.841*random())
      const w=h*(bush?1.92:1.17)
      const tone=.736+.497*random()
      field.put(type,x,q[0]-.067*h,-n,w,h,w,random()*TAU,[tone*.931,tone,tone*.853])
    }
  }
}
export function understory(kit,art,heights,reserved){
  const field=new Patches(kit,art)
  if(heights)floorPlants(kit,field,heights,reserved)
  else parks(kit,field,reserved)
  return field
}
