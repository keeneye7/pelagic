import * as T from 'three'
import {rng,hash,floor,smooth,max,abs,clamp,cos,sin,mix,TAU} from './route.js'
import {fir} from './forest.js'
import {Hamlets} from './cabins.js'
import {surveyUV,crownDepth,cloudPath,inCloud} from './snowV1Light.js'
import {SnowLedges} from './snowV1Ledges.js'
import {winterYards} from './snowV1Village.js'

// An individual forked bough uses the same wind and coverage as its parent
// crown. Forest colour falls off by layer, so the trees merge into the
// aerial survey canopy without a hard line as visibility changes.
function boughs(art,light){
  return new T.ShaderMaterial({
    uniforms:{map:{value:art.fir},storm:light.storm,now:light.now,sun:light.sun,reliefLight:{value:art.reliefLight},msaa:{value:1}},
    side:T.DoubleSide,vertexColors:true,alphaToCoverage:true,
    vertexShader:`
      varying vec2 tex;
      varying vec4 shade;
      varying float farTree;
      varying float range;
      uniform float now;
      uniform vec3 sun;
      uniform sampler2D reliefLight;
      varying vec3 woodLight;
      ${surveyUV}
      ${cloudPath}
      varying float airDepth;
      void main(){
        vec3 base=instanceMatrix[3].xyz;
        float seed=fract(base.x*.721+base.z*.263);
        tex=uv;
        if(tex.x<.21)tex.x+=.2*floor(seed*4.);
        vec3 local=(instanceMatrix*vec4(position,1.)).xyz;
        float sizeY=length(instanceMatrix[1].xyz);
        float h=clamp((local.y-base.y)/sizeY,0.,1.);
        float wind=sin(now*1.73+.140*base.x+.23*base.z);
        local.x+=(.026*wind+.013*sin(now*4.11+local.z))*(h*h)*sizeY*.30;
        vec3 direction=normalize(mat3(instanceMatrix)*normal);
        float key=max(0.,dot(direction,sun));
        float twig=step(.8,uv.x);
        vec3 aperture=textureLod(reliefLight,skyUV(base.xz),0.).rgb;
        float cloud=cloudLight(base,now);
        float drift=.5+.5*sin(.048*base.x+.062*base.z+wind*.017);
        float ao=mix(.32,1.,h)*mix(.716,1.113,seed);
        float sunlit=key*mix(.63,1.13,cloud)*aperture.r;
        woodLight=vec3(aperture.g*.67+.33*aperture.b,cloud,drift);
        shade=vec4(ao,sunlit,twig,seed);
        vec4 eye=viewMatrix*vec4(local,1.);
        range=length(eye.xyz);
        airDepth=valleyPath(local,cameraPosition,now);
        farTree=smoothstep(366.,977.,range);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 tex;
      varying vec4 shade;
      varying float farTree;
      varying float range;
      uniform sampler2D map;
      uniform float storm,msaa;
      ${inCloud}
      varying float airDepth;
      varying vec3 woodLight;
      void main(){
        vec4 m=texture2D(map,tex);
        // Dissolve the close branch cards before their instance group
        // changes LOD. MSAA resolves fractional coverage on thin needles.
        float threshold=.295+farTree*.681+shade.z*.83*smoothstep(29.,54.,range);
        float margin=clamp(fwidth(m.a)*.68,.023,.225)*msaa;
        float coverage=smoothstep(threshold-margin-.001,threshold+margin+.001,m.a);
        if(coverage<.084)discard;
        // The texture stores premultiplied snow density. Restore part of
        // the lost light on thin branch tips and allow canopy variation.
        float detail=mix(1.,inversesqrt(max(.36,m.a)),.39);
        float b=m.r*detail;
        float deposit=.587*shade.w+.413*woodLight.z;
        float ice=m.g*detail*1.15+.255*deposit+.041*storm;
        float snow=smoothstep(.437,.852,ice)*(.153+.823*shade.x+.068*storm);
        vec3 leaves=mix(vec3(.016,.032,.035),vec3(.077,.049,.036),m.b);
        vec3 pine=leaves*(.314+b*b*1.17);
        vec3 drift=vec3(.424,.507,.634)*(.326+b*.71);
        vec3 coat=mix(pine,drift,snow);
        vec3 overcast=coat*(.412+.397*shade.x+.216*shade.y+.078*shade.z);
        vec3 clear=coat*vec3(.78,.902,1.16)*(.61+.31*shade.x)+
          mix(pine,vec3(1.21,1.095,.997)*(.49+b*.63),snow)*shade.y;
        vec3 c=mix(clear,overcast,storm);
        c*=mix(.55,1.18,woodLight.x)*mix(.842,1.117,woodLight.y);
        c+=vec3(.013,.019,.024)*shade.x*(.42+.82*woodLight.z);
        // Let distant crowns join the survey canopy before culling.
        c=mix(c,vec3(.075,.096,.137),farTree*.527);
        vec3 fog=mix(vec3(.682,.84,1.08),vec3(.216,.24,.302),storm);
        float f=1.-exp(-range*range*mix(.00000007,.00000027,storm)-storm*range*.000088);
        c=groundCloud(c,airDepth,storm);
        gl_FragColor=vec4(mix(c,fog,f),coverage);
      }`
  })
}

// The canopy survey captures the large-scale forest pattern. Paint a
// separate contact field under the actual instances to ground each trunk
// and to darken the footings beneath the eaves in both lighting conditions.
function contactField(field){
  // R = soft footing, G = tapered projected shadow, B = packed village
  // lanes, A = clearings around buildings. All four share the same extent.
  const n=1536,k=n/4096,data=new Uint8Array(n*n*4)
  function patch(x,z,size,strength,channel=0){
    const u=(x+2048)*k-.5,v=(z+1280)*k-.5,r=size*k
    if(u<r||u>=n-r||v<r||v>=n-r)return
    for(let i=Math.ceil(v-r);i<=v+r;i++)for(let j=Math.ceil(u-r);j<=u+r;j++){
      const t=1-((i-v)**2+(j-u)**2)/(r*r)
      if(t>0){
        const ix=(i*n+j)*4+channel
        data[ix]=max(data[ix],t*t*strength)
      }
    }
  }
  function cast(x,z,y,height,radius,roof=false){
    // Estimate the receiver slope along the projected light ray so the
    // shadow of a tree shortens on uphill snow, even beyond the PCF map.
    const run=clamp(height/(.73+clamp((field.at(x+10,z+5)-y)*.1,-.428,1.)),1,57)
    const count=Math.ceil(run/(roof?5.2:2.79))
    for(let j=0;j<=count;j++){
      const t=j/count
      const penumbra=roof?radius:radius*(1.-.63*t)+1.6
      patch(x+t*run,z+.5*t*run,penumbra,(roof?251:237)*(1.-.28*t*t),1)
    }
  }
  const texture=new T.DataTexture(data,n,n,T.RGBAFormat)
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter;texture.needsUpdate=true
  return {patch,cast,texture}
}
const cell=(a,b)=>a*4096+b
function village(root,field,route,contact,art,light){
  // A spatial index protects every line, including the other descents when
  // viewed from above. Preserve a corridor wider than the permitted steering.
  const street=new Map(),homes=new Set(),rows=[]
  const post=(x,z)=>cell(floor(x/44),floor(z/44))
  for(const {xyz} of route.arcs){
    for(let k=0;k<xyz.length;k+=12){
      const x=xyz[k],z=xyz[k+2],id=post(x,z)
      if(!street.has(id))street.set(id,[])
      street.get(id).push([x,z])
    }
  }
  function onPath(x,z,radius=44){
    const id=post(x,z),n=Math.ceil(radius/44)
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
      const line=street.get(id+cell(i,j))
      if(line?.some(([a,b])=>(a-x)**2+(b-z)**2<radius*radius))return true
    }
    return false
  }
  // Respect the upper forest canopy. In dense woods an isolated
  // rooftop can otherwise stick out above the distant tree LOD.
  const canopy=new Map()
  for(let i=0;i<field.trees.length;i+=3){
    const id=post(field.trees[i]*.1,field.trees[i+1]*.1)
    canopy.set(id,(canopy.get(id)||0)+1)
  }
  const rnd=rng(78531)
  function house(x,z,angle,k,up){
    const y=field.at(x,z)
    if(y> -128&&canopy.get(post(x,z))>14)return
    if(onPath(x,z)||abs(field.at(x+10*k,z)-y)>6.14*k||abs(field.at(x,z+10*k)-y)>6.24*k)return
    // Reject sites where the downhill masonry would be suspended or the
    // uphill roof buried in the slope. The clearance is in survey metres.
    for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
      const dx=(7*i*cos(angle)+8*j*sin(angle))*k
      const dz=(-7*i*sin(angle)+8*j*cos(angle))*k
      const dy=field.at(x+dx,z+dz)-y
      if(dy< -7.3*up||dy>5.55*up)return
    }
    const size=Math.ceil(10.24*k/5),a=floor(x/5),b=floor(z/5)
    for(let i=-size;i<=size;i++)for(let j=-size;j<=size;j++){
      if(homes.has(cell(a+i,b+j)))return
    }
    for(let i=-size;i<=size;i++)for(let j=-size;j<=size;j++)homes.add(cell(a+i,b+j))
    let kind=floor(rnd()*4)
    if(kind===2&&rows.some(row=>row.kind===kind&&(x-row.x)**2+(z-row.z)**2<49**2))kind=hash(x+z)>.5?0:3
    const sizeY=kind===2?.821*up:up
    rows.push({x,y,z,kind,angle,width:k,height:sizeY,depth:k*(.83+.36*rnd())})
  }
  for(let i=-34;i<=39;i++)for(let j=-30;j<=29;j++){
    const x=i*28+16*(rnd()-.5),z=j*36-570+42*sin(i*.18)+12*(rnd()-.5)
    const y=field.at(x,z)
    const town=Math.hypot((x-170)*.79,z+617)
    const road=sin(.057*x+.828*sin(.0087*z))+.711*cos(.061*z-.019*x)
    if(y<-695||y>-132||road<-.92||town>1040||z>332||rnd()>.881-.284*clamp(town/873))continue
    const k=.764+.63*rnd()
    house(x,z,.24*sin(i*.17)-.125+.31*(rnd()-.5),k,k*(.772+.593*rnd()))
  }
  // Several small settlements follow the contours above the town.
  // Keep roofs broken up by strips of the original conifer cover.
  const hill=[[44,920,6,3,-.28],[317,758,5,3,.46],[-237,644,5,4,.16],
              [-75,517,3,4,-.28],[612,1350,3,2,.61],[-471,1320,4,3,-.67],
              [182,1490,3,1,.48],[64,1190,2,2,-.415],[-512,812,3,1,.29]]
  for(const [cx,cz,n,m,angle] of hill){
    for(let i=-n;i<=n;i++)for(let j=-m;j<=m;j++){
      if((i/n)**2+(j/m)**2>1.24||rnd()<.242)continue
      const dx=(i+.35*rnd())*32,dz=(j+.27*rnd())*38+18*sin(.41*i)
      const x=cx+dx*cos(angle)+dz*sin(angle),z=cz-dx*sin(angle)+dz*cos(angle)
      const k=.654+.501*rnd()
      house(x,z,angle+.38*(rnd()-.5),k,k*(.741+.416*rnd()))
    }
  }
  // Snowbound terraces leave broad, partly covered lanes, well away
  // from all playable lines. Keep the original village's loose grid.
  for(let j=-4;j<=6;j++)for(let x=-791;x<1091;x+=2){
    const z=j*108-557+42*sin(.18*x/28)+7*sin(.0082*x+j)
    if(Math.hypot((x-170)*.79,z+617)>903||onPath(x,z))continue
    contact.patch(x,z,9.6,222,2)
    contact.patch(x,z,24,205,3)
  }
  for(const {x,y,z,width:k,height:h} of rows){
    contact.patch(x,z,21.6*k,245)
    contact.patch(x,z,38.4*k,255,3)
    contact.cast(x,z,y,h*9.85,17*k,true)
  }
  const town=new Hamlets(root,{value:1},rows,{art,light})
  town.onPath=onPath
  town.inside=(x,z)=>homes.has(cell(floor(x/5),floor(z/5)))
  town.yards=winterYards(root,field,town,rows,contact,art,light)
  return town
}

export class Valley {
  constructor(root,field,art,light,route){
    const trees=field.trees,map=new Map(),stand=144
    const blades=boughs(art,light),planes=fir(),full=fir(true),p=new T.Object3D()
    this.groups=[]
    const depth=crownDepth(art.fir,light,true)
    blades.map=art.fir
    this.contact=contactField(field)
    this.town=village(root,field,route,this.contact,art,light)
    const random=rng(91984)
    for(let i=0;i<trees.length;i+=3){
      const x=trees[i]*.1,z=trees[i+1]*.1,y=field.at(x,z)
      if((y< -448&&z<108)||this.town.inside(x,z))continue
      const id=floor(x/stand)*100+floor(z/stand)
      if(!map.has(id))map.set(id,[])
      const growth=.475+.62*(1.-smooth(-322,384,y))
      const size=(9.5+random()**.744*18.73)*growth*(.689+.39*trees[i+2]/255)
      this.contact.patch(x+size*.046,z+size*.022,2.3+size*.43,206)
      this.contact.cast(x,z,y,size*.91,size*.313)
      p.position.set(x,y-.05*size-.36,z)
      p.rotation.set((random()-.5)*.091,random()*TAU,(random()-.5)*.134)
      const width=size*(.766+.586*random())
      p.scale.set(width,size,width);p.updateMatrix()
      map.get(id).push(p.matrix.clone())
    }
    // Exposed edges of a forest are seldom a vertical wall. Plant a
    // broken skirt of small wind-bent trees over the first few metres.
    const edge=rng(14987)
    for(const curve of route.arcs){
      const points=curve.xyz
      for(let k=0;k<curve.size;k+=3){
        const xc=points[k*3],zc=points[k*3+2],yc=points[k*3+1]
        const side=edge()>.5?1:-1
        const band=.4*cos(.049*xc+.111*zc)+.6*sin(.067*xc-.027*zc)
        if(yc>355||edge()>.159+band*.432)continue
        const off=9.55+edge()**1.2*24
        const x0=xc+off*side*cos(curve.yaw[k]),z0=zc-off*side*sin(curve.yaw[k])
        const count=2+floor(edge()*4)
        for(let i=0;i<count;i++){
          const x=x0+11.*(edge()-.5),z=z0+13.*(edge()-.5)
          if(this.town.onPath(x,z,8.)||this.town.inside(x,z))continue
          const y=field.at(x,z)
          const height=(1.74+edge()**1.66*6.17)*(.65+.406*smooth(301,51,y))
          const radius=height*(.84+edge()*.71)
          p.position.set(x,y-.138*height-.22,z)
          p.rotation.set((edge()-.5)*.14,edge()*TAU,(edge()-.5)*.205)
          p.scale.set(radius,height,radius);p.updateMatrix()
          const id=floor(x/stand)*100+floor(z/stand)
          if(!map.has(id))map.set(id,[])
          map.get(id).push(p.matrix.clone())
          this.contact.patch(x,z,1.9+height*.5,153)
          this.contact.cast(x,z,y,height*.865,radius*.364)
        }
      }
    }
    for(const [place,size] of this.town.yards.trees){
      const {x,y,z}=place,id=floor(x/stand)*100+floor(z/stand)
      const width=size*(.818+.427*edge())
      p.position.set(x,y-.109*size,z)
      p.rotation.set(.031*edge(),edge()*TAU,.087*(edge()-.5))
      p.scale.set(width,size,width);p.updateMatrix()
      if(!map.has(id))map.set(id,[])
      map.get(id).push(p.matrix.clone())
      this.contact.patch(x,z,2.1+size*.427,171)
      this.contact.cast(x,z,y,size*.886,width*.314)
    }
    this.town.yards.trees.length=0
    for(const items of map.values()){
      const m=new T.InstancedMesh(planes,blades,items.length)
      items.forEach((matrix,i)=>m.setMatrixAt(i,matrix))
      m.computeBoundingSphere()
      m.receiveShadow=false;m.customDepthMaterial=depth
      m.visible=false
      root.add(m);this.groups.push(m)
    }
    this.ledges=new SnowLedges(root,field,route,this.contact,this.town,art,light)
    this.planes=planes;this.full=full;this.msaa=blades.uniforms.msaa
  }
  update(camera,samples,level=3){
    this.msaa.value=+(samples>0)
    this.town.update(camera);this.town.yards.update(camera)
    this.ledges.update(camera)
    for(const m of this.groups){
      const b=m.boundingSphere
      const d=b.center.distanceTo(camera.position)-b.radius
      m.visible=d<942
      if(m.visible){
        m.geometry=d<58?this.full:this.planes
        m.castShadow=d<67&&level>0
      }
    }
  }
}
