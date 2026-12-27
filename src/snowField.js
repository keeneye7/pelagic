import * as T from 'three'
import {traceShader} from './traces.js'
import {clamp,mix,abs,floor,min,max,smooth} from './route.js'

// The render mesh and the contact patch use the same heightfield. Coordinates
// are kept near the local LV95 origin, without accumulating frame drift.
export class SnowField {
  constructor(data){
    const view=new DataView(data)
    this.x0=view.getInt32(8,true);this.z0=view.getInt32(12,true)
    this.nx=view.getInt32(0,true);this.nz=view.getInt32(4,true)
    if(this.nx!==38||this.nz!==46)throw Error('Bad relief bounds')
    this.tiles=[]
    let offset=16
    for(let x=0;x<this.nx;x++)for(let z=0;z<this.nz;z++){
      const n=view.getUint16(offset,true)
      if(n<8||n>128||n&(n-1))throw Error('Bad relief block')
      const y=new Uint16Array(data,offset+2,(n+1)**2)
      this.tiles.push({x:this.x0+x*256,z:this.z0+z*256,n,y})
      offset+=2+y.byteLength
    }
    this.trees=new Int16Array(data,offset+4,view.getUint32(offset,true)*3)
  }
  at(x,z){
    const i=floor((x-this.x0)/256),j=floor((z-this.z0)/256)
    const t=this.tiles[this.nz*i+j]
    if(!t)return -1500
    const a=(x-t.x)*t.n/256,b=(z-t.z)*t.n/256
    const u=floor(a),v=floor(b),k=u*(t.n+1)+v
    const dx=a-u,dz=b-v,y=t.y
    // Barycentric interpolation on the same triangle that covers this point.
    return (dx+dz<1?y[k]*(1.-dx-dz)+y[k+1]*dz+y[k+t.n+1]*dx:
      y[k+t.n+2]*(dx+dz-1.)+y[k+1]*(1.-dx)+y[k+t.n+1]*(1.-dz))/24-1600
  }
  build(root,material){
    const buckets=new Map()
    for(const t of this.tiles){
      const key=floor(t.x/1024)+'/'+floor(t.z/1024)
      if(!buckets.has(key))buckets.set(key,[])
      buckets.get(key).push(t)
    }
    this.meshes=[]
    for(const tiles of buckets.values()){
      const count=tiles.reduce((n,t)=>n+t.y.length,0)
      const geo=new T.BufferGeometry()
      const pos=new Float32Array(count*3)
      const triangles=tiles.reduce((n,t)=>n+t.n*t.n,0)
      const ix=count>65535?new Uint32Array(triangles*6):new Uint16Array(triangles*6)
      let i=0,k=0
      for(const t of tiles){
        const m=t.n+1,d=256/t.n
        for(let u=0;u<m;u++)for(let v=0;v<m;v++){
          pos[3*i]=t.x+u*d;pos[3*i+1]=t.y[u*m+v]/24-1600;pos[3*i+2]=t.z+v*d
          if(u<t.n&&v<t.n){
            ix[k++]=i;ix[k++]=i+1;ix[k++]=i+m
            ix[k++]=i+m;ix[k++]=i+1;ix[k++]=i+m+1
          }
          i++
        }
      }
      geo.setIndex(new T.BufferAttribute(ix,1));geo.setAttribute('position',new T.BufferAttribute(pos,3))
      geo.computeVertexNormals();geo.computeBoundingSphere()
      const mesh=new T.Mesh(geo,material)
      mesh.receiveShadow=true
      root.add(mesh);this.meshes.push(mesh)
    }
  }
  range(cam){
    for(const o of this.meshes){
      const b=o.geometry.boundingSphere
      o.visible=b.center.distanceToSquared(cam.position)<(4650+b.radius)**2
    }
  }
}

// An inverse lookup from east coordinate to the current line and arc
// distance. Float filtering is done explicitly for mobile WebGL2 devices.
export function trackMap(arc){
  const values=new Float32Array(4096*4)
  let i=0
  for(let j=4095;j>=0;j--){
    const z=j-512
    while(i<arc.size-1&&arc.xyz[3*(i+1)+2]>z)i++
    const f=clamp((z-arc.xyz[3*i+2])/(arc.xyz[3*i+5]-arc.xyz[3*i+2]))
    values[j*4]=mix(arc.xyz[i*3],arc.xyz[i*3+3],f)
    values[j*4+1]=arc.start+i+f
    values[j*4+2]=Math.cos(mix(arc.yaw[i],arc.yaw[i+1],f))
    values[j*4+3]=mix(arc.turn[i],arc.turn[i+1],f)
  }
  const m=new T.DataTexture(values,4096,1,T.RGBAFormat,T.FloatType)
  m.needsUpdate=true
  return m
}

const surface=`
  vec3 worldP=snowPoint;
  vec2 st=worldP.xz;
  vec2 geoUV=(st.yx+vec2(7200.,5000.))/vec2(12000.,10000.);
  vec3 coeff=texture2D(silva,geoUV).rgb;
  float dist=length(worldP-cameraPosition);
  float viewNear=1.-smoothstep(15.,79.,dist);
  float closeFade=1.-smoothstep(7.,31.,dist);
  vec2 ns=(coeff.yz*255.-128.)/125.;
  vec3 nBaked=normalize(vec3(ns.x,sqrt(max(.006,1.-dot(ns,ns))),ns.y));
  vec3 n=mix(nBaked,normalize(landNormal),viewNear*.912);
  vec2 drift=texture2D(snowBump,st*.014).rg-.5;
  vec3 bulk=texture2D(granite,st*.013+drift*.091).rgb;
  float shape=texture2D(granite,st*.043+bulk.xy*.15).r;
  float crust=texture2D(granite,st*.00115).g;
  float wind=texture2D(ice,vec2(st.x*.034,st.y*.018)+bulk.yx*.276).g;
  vec3 detail=texture2D(snowBump,st*.212+drift*.124).xyz*2.-1.;
  vec3 crystals=texture2D(snowBump,st.yx*1.242).xyz*2.-1.;
  float frost=texture2D(ice,st*.92).r;
  vec2 dents=(detail.xy*.208+crystals.yx*.166)*viewNear;
  vec3 brown=texture2D(granite,vec2(st.x*.081+st.y*.03,worldP.y*.086)).rgb;
  float slope=1.-n.y;
  float shale=smoothstep(.248,.49,slope+.23*(.32-bulk.g)+.239*(.247-shape)+.19*drift.y);
  shale*=1.-viewNear;
  float rock=mix(.76,.093+.42*shape+.32*bulk.b+.085*brown.r,shale);
  float wood=smoothstep(.07,.812,coeff.x*1.12+.12*drift.x);
  wood*=.43+.57*smoothstep(24.,440.,dist);
  float shadow=1.-wood*clamp(.83+.19*drift.y-.25*shape,0.,1.);
  vec2 floorUV=(st+vec2(2048.,1024.))/4096.;
  float grounded=texture2D(footing,floorUV).r;
  shadow*=1.-.671*grounded;
  float weathering=.856+.114*crust+.116*bulk.g+.085*wind+.096*shape;
  float textureFine=1.+viewNear*(.18*(frost-.54)+.161*(wind-.56)+.106*detail.r+.076*drift.y);
  float trailTone=1.;
  // Layer wind-packed snow, choppy ridges, and finer ripples. Preserve
  // crests in soft light where a diffuse response alone would wash out.
  float sastrugi=texture2D(granite,st*.217+drift*.217).g;
  vec2 flake=(texture2D(snowBump,st*.059+bulk.gb*.223).xy-.5)*2.;
  float rough=smoothstep(.09,.45,shape+.11*drift.x);
  float pocket=smoothstep(.03,.39,sastrugi-.16*detail.x);
  trailTone*=1.-(.258-.16*wind)*rough*viewNear*(.78+.51*flake.x);
  trailTone+=viewNear*(.156*(sastrugi-.24)+.135*(pocket-.56)+.048*flake.y);
  // Raised, irregular snow on the outside of old ski tracks. A fresh, deeper
  // trench is cut only as far as the front rider has actually travelled.
  if(dist<118.){
    float col=clamp(st.y+512.,0.,4094.999);
    int j=int(col);
    vec4 ref=mix(texelFetch(track,ivec2(j,0),0),texelFetch(track,ivec2(j+1,0),0),fract(col));
    float off=(st.x-ref.x)*ref.z;
    float s=ref.y;
    vec2 old=vec2(off-3.7*sin(.062*s+1.7*sin(.019*s))-3.7,
                  off-5.4*sin(.052*s+.716*sin(.031*s))+.8);
    old+=.094*drift+.12*detail.xy+.21*flake;
    float pairs=min(abs(abs(old.x)-.245),abs(abs(old.y)-.245));
    float mottle=smoothstep(-.61,.187,sin(.027*s)-.27);
    float rut=(1.-smoothstep(.028,.135,pairs))*mix(.16,.53,mottle);
    float oldRim=1.-smoothstep(.011,.065,abs(pairs-.162));
    float fading=1.-smoothstep(54.,115.,dist);
    trailTone+=(-.307*rut+.061*oldRim)*fading;
    // Wide powder turns compress the soft layer. Side lobes catch the
    // sky around a track and persist through several short turns.
    vec2 line=vec2(off+1.45+3.86*sin(.0601*s+.46*sin(.019*s)),
                   off-2.81-2.82*cos(.049*s+.31*cos(.029*s)));
    line+=.084*detail.xy+.113*flake;
    vec2 fresnel=smoothstep(vec2(.01),vec2(.37),abs(line));
    vec2 crestShape=1.-smoothstep(vec2(.047),vec2(.29),abs(abs(line)-.49));
    vec2 compacted=(1.-fresnel)*(.92+.21*pocket);
    vec2 age=.13+.87*smoothstep(vec2(-.7),vec2(.89),sin(.022*s+vec2(1.6,4.6)));
    trailTone+=dot(age,-.176*compacted+.121*crestShape)*fading;
    dents.x+=dot(age,sign(line)*(.37*compacted+.14*crestShape))*viewNear;
    if(dist<34.){
      vec4 trail=contactAt(s-station.x);
      vec2 delta=off-trail.rb+drift*.117+.11*detail.xy+flake*.087;
      vec2 cut=trail.ga*(vec2(1.)-smoothstep(vec2(-.53),vec2(.16),s-station));
      vec2 halfWidth=vec2(.125,.157)+.099*abs(crystals.xy)+abs(ref.w)*1.55;
      vec2 edge=abs(delta)-halfWidth;
      vec2 trough=1.-smoothstep(vec2(-.113),vec2(.068),edge);
      vec2 crest=1.-smoothstep(vec2(.006),vec2(.127),abs(edge-.106));
      vec2 sunward=sign(delta)*exp(-abs(edge)*8.);
      trailTone+=dot(cut,-.241*trough+.195*crest+.118*sunward)*closeFade;
      dents.x+=dot(sunward,cut)*.29*closeFade;
      trailTone+=.019*dot(cut,trough);
    }
  }
  n=normalize(n+vec3(dents.x,0.,dents.y));
  vec3 iceTone=mix(vec3(.839,.909,1.036),vec3(.857,.934,1.09),storm);
  float occl=clamp(1.+.485*(n.y-.849)+.156*n.x+.128*n.z,.66,1.09);
  diffuseColor.rgb=iceTone*weathering*textureFine*rock*shadow*trailTone*occl;
`

export function snowMaterial(art,light,uniforms){
  const mat=new T.MeshStandardMaterial({roughness:.882,metalness:0})
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms,{silva:{value:art.silva},granite:{value:art.rock},
      ice:{value:art.ice},snowBump:{value:art.frost},storm:light.storm})
    const shared='varying vec3 snowPoint,landNormal;\n'
    shader.vertexShader=shared+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsnowPoint=position;landNormal=normal;')
    shader.fragmentShader=shared+traceShader+`uniform sampler2D silva,ice,granite,snowBump,track,footing;
      uniform float storm; uniform vec2 station,lane;
    `+shader.fragmentShader.replace('#include <map_fragment>',surface)
      .replace('#include <normal_fragment_maps>','normal=normalize(mat3(viewMatrix)*n);')
  }
  mat.customProgramCacheKey=()=> 'verbier-snow'
  return mat
}
