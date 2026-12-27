import * as T from 'three'
import {clamp,cos,floor,max,min,rng,sin,smooth,TAU} from './route.js'
import {surveyUV,surveyAir} from './snowV1Light.js'

// A shelf of angular bedrock has an overhanging rim of deep powder. Build
// it as one closed surface. The skirt is long enough to seat the rock on
// the steep side of a surveyed triangle without a visible floating base.
function shelf(){
  const random=rng(371),points=[],triangles=[]
  const slices=10
  const bands=[[-2.2,.703],[-.398,1.027],[.221,.946],[.519,.811],[.658,.897],[.831,.771],[.986,.415],[1.05,.074]]
  const spokes=Array.from({length:slices},(_,i)=>{
    const angle=(i+random()*.39)*TAU/slices
    return [cos(angle),sin(angle),.848+.262*random(),random()-.5]
  })
  for(let i=0;i<bands.length;i++){
    const [y,wide]=bands[i]
    for(let j=0;j<slices;j++){
      const [dx,dz,base,cut]=spokes[j]
      const soft=smooth(.455,.903,y)
      const w=wide*base*(1.+(.14*random()-.068)*(1.-soft))
      const h=y+cut*.253*(1.-soft)+.089*dx+.054*dz
      points.push(dx*w+.119*h,h,dz*w-.14*h)
      if(i>0){
        const a=i*slices+j,b=i*slices+(j+1)%slices
        triangles.push(a-slices,a,b-slices,b-slices,a,b)
      }
    }
  }
  const cap=slices*(bands.length-1)
  for(let j=1;j<slices-1;j++)triangles.push(cap,cap+j+1,cap+j,0,j,j+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(triangles);g.computeVertexNormals()
  return g
}

function deposit(art,light){
  const m=new T.MeshStandardMaterial({map:art.rock,roughness:.936})
  m.customProgramCacheKey=()=>'verbier-ledge'
  m.onBeforeCompile=shader=>{
    shader.uniforms.reliefLight={value:art.reliefLight}
    shader.uniforms.sastrugi={value:art.sastrugi}
    shader.uniforms.windClock=light.now;shader.uniforms.storm=light.storm
    const vars='varying vec3 bed,top; varying vec3 crevice; varying float diffuseSky;\n'
    shader.vertexShader=vars+surveyUV+`
      uniform sampler2D reliefLight;
      uniform float windClock;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 base=instanceMatrix[3].xyz;
      float dist=distance(base,cameraPosition);
      transformed.y-=1.911*smoothstep(375.,677.,dist);
      bed=(instanceMatrix*vec4(transformed,1.)).xyz;
      top=position;
      vec3 horizon=textureLod(reliefLight,skyUV(base.xz),0.).rgb;
      crevice=instanceColor;
      diffuseSky=.44+.38*horizon.y+.083*horizon.x+.21*cloudLight(base,windClock);
    `)
    shader.fragmentShader=vars+`
      uniform sampler2D sastrugi;
      uniform float storm;
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 slopes=normalize(cross(dFdx(bed),dFdy(bed)));
      vec3 weights=slopes*slopes;
      vec3 pos=bed*vec3(.149,.224,.116);
      pos.y+=.165*pos.x+.227*pos.z;
      vec3 t=texture2D(map,pos.zy).rgb*weights.x+
             texture2D(map,pos.xz).rgb*weights.y+
             texture2D(map,pos.xy).rgb*weights.z;
      float mineral=dot(t,vec3(.261,.526,.213));
      vec3 grains=texture2D(sastrugi,bed.xz*.24+top.y*.036).rgb-.5;
      float basket=top.y-.066*top.x+.022*top.z;
      float bedHeight=basket+grains.b*.196+.22*mineral+.241*max(.0,slopes.y);
      float snow=smoothstep(.526,.794,bedHeight+crevice.g);
      float occlusion=mix(.27,1.,smoothstep(-.57,.61,basket));
      vec3 stone=mix(t,vec3(.808,.832,.904)*mineral,.646)*(.72+.59*crevice.x);
      stone*=1.-.374*smoothstep(.21,.55,basket);
      vec3 ice=vec3(.578,.64,.724)*(.87+.263*grains.z-.204*grains.x+.121*crevice.b);
      diffuseColor.rgb=mix(stone,ice,snow)*diffuseSky*occlusion;
    `).replace('#include <color_fragment>','')
      .replace('#include <normal_fragment_maps>',`
        vec3 exposed=mat3(viewMatrix)*slopes;
        vec3 powder=normal+mat3(viewMatrix)*vec3(grains.x*.426,.0,grains.y*.412);
        normal=normalize(mix(exposed,powder,.173+.827*snow));
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse+=vec3(.008,.012,.016)*snow*storm;
      `)
    surveyAir(shader,light,'bed')
  }
  return m
}

export class SnowLedges{
  constructor(root,field,route,contact,town,art,light){
    const shape=shelf(),mat=deposit(art,light),buckets=new Map()
    const random=rng(47212),pose=new T.Object3D()
    const add=(x,z,radius,tilt,deep)=>{
      const y=field.at(x,z)
      const width=radius*(.934+.192*random())
      const length=radius*(.66+.418*random())
      const height=radius*(.713+.672*random())
      if(town.onPath(x,z,7.2+1.76*max(width,length))||town.inside(x,z))return
      const dx=(field.at(x+radius,z)-field.at(x-radius,z))/(radius*2)
      const dz=(field.at(x,z+radius)-field.at(x,z-radius))/(radius*2)
      const tiltGround=Math.min(Math.hypot(dx,dz),1.71)
      const embed=min(.826,.532+.24*random()+.107*tiltGround)
      pose.position.set(x,y-embed*height,z)
      pose.rotation.set(.126*clamp(dz,-1,1),tilt,-.047+.107*clamp(dx,-1,1))
      pose.scale.set(width,height,length);pose.updateMatrix()
      const key=floor(x/178)*1024+floor(z/178)
      if(!buckets.has(key))buckets.set(key,[])
      const frosted=deep?.07+.173*random():-.581+.401*random()
      buckets.get(key).push([pose.matrix.clone(),new T.Color(random(),frosted,random())])
      contact.patch(x,z,2.01*radius+1.54,168)
      if(height>2)contact.cast(x,z,y,height*(1.-embed),radius*.83)
    }
    // Fractures recur along a local strike. Only the high-altitude
    // shoulders receive large outcrops, most of the lower run stays open.
    for(const a of route.arcs)for(let j=8;j<a.size;j+=9){
      const r=route.sample(a.start+j)
      const alpine=smooth(133,456,r.y)
      const mass=.5+.5*sin(.069*r.x-.019*r.z+1.49*cos(.029*r.x+.044*r.z))
      if(random()>.051+alpine*(.272+.569*mass))continue
      const side=random()<.5?-1:1
      const jump=8.31+random()**1.32*(23+71*alpine)
      const x=r.x+side*r.dn*jump,z=r.z+side*r.dx*jump
      const size=min((jump-6.)*.343,1.28+random()**1.41*(1.41+alpine*7.1))
      const angle=.8*sin(.02*x-.01*z)+.48
      const deep=jump<17||random()>.613*alpine
      const n=3+floor(6*random())
      for(let i=0;i<n;i++){
        const d=((i-2)*.581+random()-.5)*size
        const offset=(random()-.5)*size*2.83
        const width=size*(1.-.707*i/n)*(.368+.84*random())
        add(x+d*cos(angle)-offset*sin(angle),z+d*sin(angle)+offset*cos(angle),
          width,angle+.94*random(),deep&&random()>.182)
      }
    }
    this.meshes=[]
    for(const items of buckets.values()){
      const mesh=new T.InstancedMesh(shape,mat,items.length)
      items.forEach(([pose,shade],i)=>{mesh.setMatrixAt(i,pose);mesh.setColorAt(i,shade)})
      mesh.computeBoundingSphere();mesh.receiveShadow=true
      this.meshes.push(mesh);root.add(mesh)
    }
  }
  update(cam){
    for(const m of this.meshes){
      const b=m.boundingSphere,d=b.center.distanceTo(cam.position)-b.radius
      m.visible=d<684
      m.castShadow=d<72
    }
  }
}
