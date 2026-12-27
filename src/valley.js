import * as T from 'three'
import {rng,hash,floor,smooth,max,abs,clamp,cos,sin,mix,TAU} from './route.js'
import {fir} from './forest.js'
import {Hamlets} from './cabins.js'

// An individual forked bough uses the same wind and coverage as its parent
// crown. Forest colour falls off by layer, so the trees merge into the
// aerial survey canopy without a hard line as visibility changes.
function boughs(art,light){
  return new T.ShaderMaterial({
    uniforms:{map:{value:art.fir},storm:light.storm,now:light.now,sun:light.sun,msaa:{value:1}},
    side:T.DoubleSide,vertexColors:true,alphaToCoverage:true,
    vertexShader:`
      varying vec2 tex;
      varying vec4 shade;
      varying float farTree;
      varying float range;
      uniform float now;
      uniform vec3 sun;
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
        float ao=mix(.28,1.,h)*mix(.76,1.05,seed);
        shade=vec4(ao,key,twig,seed);
        vec4 eye=viewMatrix*vec4(local,1.);
        range=length(eye.xyz);
        farTree=smoothstep(310.,823.,range);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 tex;
      varying vec4 shade;
      varying float farTree;
      varying float range;
      uniform sampler2D map;
      uniform float storm,msaa;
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
        float ice=m.g*detail*1.18+shade.w*.124+.024*storm;
        float snow=smoothstep(.397,.878,ice)*(.254+.633*shade.x+.029*storm);
        vec3 leaves=mix(vec3(.016,.032,.035),vec3(.077,.049,.036),m.b);
        vec3 pine=leaves*(.314+b*b*1.17);
        vec3 drift=vec3(.424,.507,.634)*(.326+b*.71);
        vec3 coat=mix(pine,drift,snow);
        vec3 overcast=coat*(.297+.49*shade.x+.163*shade.y+.076*shade.z);
        vec3 clear=coat*vec3(.78,.902,1.16)*(.61+.31*shade.x)+
          mix(pine,vec3(1.21,1.095,.997)*(.49+b*.63),snow)*shade.y;
        vec3 c=mix(clear,overcast,storm);
        vec3 fog=mix(vec3(.682,.84,1.08),vec3(.216,.24,.302),storm);
        float f=1.-exp(-range*range*mix(.00000007,.00000027,storm)-storm*range*.000088);
        gl_FragColor=vec4(mix(c,fog,f),coverage);
      }`
  })
}

// The canopy survey captures the large-scale forest pattern. Paint a
// separate contact field under the actual instances to ground each trunk
// and to darken the footings beneath the eaves in both lighting conditions.
function contactField(){
  const n=2048, data=new Uint8Array(n*n)
  function patch(x,z,size,strength){
    const u=(x+2048)*.5-.5,v=(z+1024)*.5-.5,r=size*.5
    if(u<r||u>=n-r||v<r||v>=n-r)return
    for(let i=Math.ceil(v-r);i<=v+r;i++)for(let j=Math.ceil(u-r);j<=u+r;j++){
      const t=1-((i-v)**2+(j-u)**2)/(r*r)
      if(t>0){
        const k=i*n+j
        data[k]=max(data[k],t*t*strength)
      }
    }
  }
  const texture=new T.DataTexture(data,n,n,T.RedFormat)
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipMapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return {patch,texture}
}
const cell=(a,b)=>a*4096+b
function village(root,field,route,contact){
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
  function onPath(x,z){
    const id=post(x,z)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const line=street.get(id+cell(i,j))
      if(line?.some(([a,b])=>(a-x)**2+(b-z)**2<1936))return true
    }
    return false
  }
  const rnd=rng(78531)
  function house(x,z,angle,k,up){
    const y=field.at(x,z)
    if(onPath(x,z)||abs(field.at(x+10*k,z)-y)>6.14*k||abs(field.at(x,z+10*k)-y)>6.24*k)return
    const size=Math.ceil(10.24*k/5),a=floor(x/5),b=floor(z/5)
    for(let i=-size;i<=size;i++)for(let j=-size;j<=size;j++){
      if(homes.has(cell(a+i,b+j)))return
    }
    for(let i=-size;i<=size;i++)for(let j=-size;j<=size;j++)homes.add(cell(a+i,b+j))
    rows.push({x,y,z,kind:floor(rnd()*4),angle,width:k,height:up,depth:k*(.83+.36*rnd())})
  }
  for(let i=-34;i<=39;i++)for(let j=-30;j<=29;j++){
    const x=i*28+16*(rnd()-.5),z=j*36-570+42*sin(i*.18)+12*(rnd()-.5)
    const y=field.at(x,z)
    const town=Math.hypot((x-170)*.79,z+617)
    const road=sin(.057*x+.828*sin(.0087*z))+.711*cos(.061*z-.019*x)
    if(y<-695||y>-132||road<-.92||town>1040||z>332||rnd()>.881-.284*clamp(town/873))continue
    const k=.764+.63*rnd()
    house(x,z,.24*sin(i*.17)-.125+.31*(rnd()-.5),k,k*(.84+.81*rnd()))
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
      const k=.724+.66*rnd()
      house(x,z,angle+.38*(rnd()-.5),k,k*(.756+.623*rnd()))
    }
  }
  for(const {x,z,width:k} of rows)contact.patch(x,z,19.8*k,253)
  const town=new Hamlets(root,{value:1},rows)
  town.inside=(x,z)=>homes.has(cell(floor(x/5),floor(z/5)))
  return town
}

export class Valley {
  constructor(root,field,art,light,route){
    const trees=field.trees,map=new Map(),stand=144
    const blades=boughs(art,light),planes=fir(),full=fir(true),p=new T.Object3D()
    this.groups=[]
    this.contact=contactField()
    this.town=village(root,field,route,this.contact)
    const random=rng(91984)
    for(let i=0;i<trees.length;i+=3){
      const x=trees[i]*.1,z=trees[i+1]*.1,y=field.at(x,z)
      if((y< -448&&z<108)||this.town.inside(x,z))continue
      const id=floor(x/stand)*100+floor(z/stand)
      if(!map.has(id))map.set(id,[])
      const growth=.475+.62*(1.-smooth(-322,384,y))
      const size=(9.5+random()**.744*18.73)*growth*(.689+.39*trees[i+2]/255)
      this.contact.patch(x+size*.046,z+size*.022,2.3+size*.43,192)
      p.position.set(x,y-.05*size-.36,z)
      p.rotation.set((random()-.5)*.091,random()*TAU,(random()-.5)*.134)
      const width=size*(.766+.586*random())
      p.scale.set(width,size,width);p.updateMatrix()
      map.get(id).push(p.matrix.clone())
    }
    for(const items of map.values()){
      const m=new T.InstancedMesh(planes,blades,items.length)
      items.forEach((matrix,i)=>m.setMatrixAt(i,matrix))
      m.computeBoundingSphere()
      m.receiveShadow=false
      m.visible=false
      root.add(m);this.groups.push(m)
    }
    this.planes=planes;this.full=full;this.msaa=blades.uniforms.msaa
  }
  update(camera,samples){
    this.msaa.value=+(samples>0)
    this.town.update(camera)
    for(const m of this.groups){
      const b=m.boundingSphere
      const d=b.center.distanceTo(camera.position)-b.radius
      m.visible=d<772
      if(m.visible)m.geometry=d<58?this.full:this.planes
    }
  }
}
