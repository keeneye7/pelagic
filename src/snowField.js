import * as T from 'three'
import {sprayShadow} from './trailSpray.js'
import {traceShader} from './traces.js'
import {surveyUV,surveyAir} from './snowV1Light.js'
import {surveyGrid,surveyShift,chooseGrid,surveyVertex} from './snowV1Lod.js'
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
      const key=t.n>=64?t:floor(t.x/1024)+'/'+floor(t.z/1024)
      if(!buckets.has(key))buckets.set(key,[])
      buckets.get(key).push(t)
    }
    this.meshes=[]
    for(const tiles of buckets.values()){
      const count=tiles.reduce((n,t)=>n+t.y.length,0)
      const geo=new T.BufferGeometry()
      const pos=new Float32Array(count*3)
      const triangles=tiles.reduce((n,t)=>n+t.n*t.n,0)
      const zones=tiles[0].n>=64?surveyGrid(tiles[0].n):null
      const ix=zones?null:(count>65535?new Uint32Array(triangles*6):new Uint16Array(triangles*6))
      let i=0,k=0
      for(const t of tiles){
        t.geo=geo;t.first=i
        const m=t.n+1,d=256/t.n
        for(let u=0;u<m;u++)for(let v=0;v<m;v++){
          pos[3*i]=t.x+u*d;pos[3*i+1]=t.y[u*m+v]/24-1600;pos[3*i+2]=t.z+v*d
          if(!zones&&u<t.n&&v<t.n){
            ix[k++]=i;ix[k++]=i+1;ix[k++]=i+m
            ix[k++]=i+m;ix[k++]=i+1;ix[k++]=i+m+1
          }
          i++
        }
      }
      geo.setIndex(zones?zones[0].index:new T.BufferAttribute(ix,1))
      geo.setAttribute('position',new T.BufferAttribute(pos,3))
      geo.setAttribute('meshShift',zones?surveyShift(tiles[0],zones):new T.BufferAttribute(new Int16Array(3*count),3))
      geo.computeVertexNormals();geo.computeBoundingSphere()
      const mesh=new T.Mesh(geo,material)
      mesh.receiveShadow=true
      if(zones)mesh.userData.survey={x:tiles[0].x,z:tiles[0].z,zones}
      root.add(mesh);this.meshes.push(mesh)
    }
  }
  // The 2 m survey keeps the full mountain cheap. Densify only the
  // powder immediately under the camera. This lattice stays fixed to the
  // measured grid as it advances, at 24 subdivisions per terrain edge.
  powder(root,art,light,uniforms){
    const centre=new T.Vector2(Infinity,Infinity)
    const grid=new T.DataTexture(new Float32Array(9*9*4),9,9,T.RGBAFormat,T.FloatType)
    uniforms.snowGrid={value:grid};uniforms.snowCentre={value:centre}
    const plane=new T.PlaneGeometry(16,16,192,192).rotateX(-Math.PI*.5)
    const mesh=new T.Mesh(plane,snowMaterial(art,light,uniforms,true))
    mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.renderOrder=-2
    root.add(mesh)
    this.patch={mesh,centre,grid}
  }
  updateGrid(camera){
    const {mesh,centre,grid}=this.patch
    const a=2*Math.round(camera.position.x*.5),b=2*Math.round(camera.position.z*.5)-4
    if(centre.x===a&&centre.y===b)return
    centre.set(a,b)
    const data=grid.image.data
    for(let i=0;i<9;i++)for(let j=0;j<9;j++){
      const x=a-8+2*i,z=b-8+2*j
      const tile=this.tiles[floor((x-this.x0)/256)*this.nz+floor((z-this.z0)/256)]
      if(!tile||tile.n!==128){mesh.visible=false;return}
      const k=((x-tile.x)*(tile.n+1)+z-tile.z)*.5,index=(i+9*j)*4
      const normal=tile.geo.attributes.normal.array,q=3*(tile.first+k)
      data[index]=normal[q];data[index+1]=normal[q+1];data[index+2]=normal[q+2]
      data[index+3]=tile.y[k]/24-1600
    }
    grid.needsUpdate=true;mesh.visible=true
  }
  range(cam){
    if(this.patch)this.updateGrid(cam)
    for(const o of this.meshes){
      // Far tiles have only 8 x 8 cells. Keep the entire skyline in
      // the frustum instead of revealing vertical edges at a cutoff.
      if(o.userData.survey)chooseGrid(o,cam)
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
    // A lateral contact can cross either endpoint in z before its centre
    // does. Extend only the endpoint tangent by the width of the piste.
    const f=clamp((z-arc.xyz[3*i+2])/(arc.xyz[3*i+5]-arc.xyz[3*i+2]),-5,6)
    const a=clamp(f)
    values[j*4]=mix(arc.xyz[i*3],arc.xyz[i*3+3],f)
    values[j*4+1]=arc.start+i+f
    values[j*4+2]=Math.cos(mix(arc.yaw[i],arc.yaw[i+1],a))
    values[j*4+3]=mix(arc.turn[i],arc.turn[i+1],a)
  }
  const m=new T.DataTexture(values,4096,1,T.RGBAFormat,T.FloatType)
  m.needsUpdate=true
  return m
}

// Project a displaced tyre back onto the local tangent. The second-order
// term corrects the shorter distance on the inside of a carved turn. Use
// exactly the same coordinates for the mesh displacement and shading.
const projection=`
  float invSlope=min((q.y-p.y)*ref.z,-.02);
  float skew=clamp(1.+invSlope*ref.w*off,.53,1.68);
  float ds=clamp(off*(q.x-p.x)*invSlope/skew,-8.,8.);
  s+=ds;
  off+=.5*ref.w*ds*ds/invSlope;
`
const powderVertex=`
  vec2 local=position.xz;
  vec2 grid=local*.5+4.;
  ivec2 ij=ivec2(clamp(floor(grid),vec2(0.),vec2(7.)));
  vec2 f=grid-vec2(ij);
  vec4 a=texelFetch(snowGrid,ij,0);
  vec4 b=texelFetch(snowGrid,ij+ivec2(0,1),0);
  vec4 c=texelFetch(snowGrid,ij+ivec2(1,0),0);
  vec4 d=texelFetch(snowGrid,ij+ivec2(1,1),0);
  // Same two triangles and interpolated normals as the source DEM.
  vec4 raw=f.x+f.y<1.?a*(1.-f.x-f.y)+b*f.y+c*f.x:
    d*(f.x+f.y-1.)+b*(1.-f.x)+c*(1.-f.y);
  vec2 st=local+snowCentre;
  vec2 clip=abs(st-cameraPosition.xz+vec2(.0,4.));
  float blend=1.-smoothstep(4.4,6.96,max(clip.x,clip.y));
  float col=clamp(st.y+512.,0.,4094.999);
  int j=int(col);
  vec4 p=texelFetch(track,ivec2(j,0),0),q=texelFetch(track,ivec2(j+1,0),0);
  vec4 ref=mix(p,q,fract(col));
  float off=(st.x-ref.x)*ref.z;
  float s=ref.y;
  ${projection}
  vec4 path=contactAt(s-station.x);
  vec2 load=path.ga*(1.-smoothstep(vec2(-.66),vec2(.31),s-station));
  // Round off the narrow trough and push the displaced snow into two
  // uneven ridges. Overlapping passes compress only once.
  vec2 churn=textureLod(snowBump,st*.267,5.).xy-.5;
  vec2 wind=textureLod(snowBump,st*.053,2.8).yx-.5;
  // Seed clumps at fixed survey coordinates, never in camera space.
  vec3 grain=fract(floor(st.xyx*12.+.5)*vec3(.1031,.103,.0973));
  grain+=dot(grain,grain.yzx+33.33);
  vec2 chunks=fract((grain.xx+grain.yz)*grain.zy)-.5;
  vec2 trackSide=off-path.rb+.121*churn+.15*wind+.037*chunks;
  vec2 edge=abs(trackSide)-vec2(.117,.146)-abs(ref.w)*1.15;
  vec2 side=sign(trackSide);
  vec2 steering=path.rb-contactAt(s-station.x-.65).rb;
  vec2 pressure=.78-.38*side*clamp(29.*ref.w+steering*2.63,-1.,1.);
  vec2 cut=clamp((edge+.113)/.196,0.,1.);
  vec2 rim=clamp((abs(edge-.109)-.009)/.168,0.,1.);
  vec2 peak=load*pressure*clamp(.082+.23*churn.y-.13*wind+.074*chunks.yx,.035,.139);
  vec2 valley=load*clamp(.071+.069*churn+.042*wind.x+.015*chunks,.052,.086);
  vec2 lift=peak*(1.-smoothstep(vec2(0.),vec2(1.),rim));
  vec2 depth=valley*(1.-smoothstep(vec2(0.),vec2(1.),cut));
  vec3 eroded=textureLod(windRelief,st*.09765,2.83).rgb-.5;
  vec2 scallop=textureLod(windRelief,st.yx*.29,3.73).xy-.5;
  float rimHeight=max(lift.x,lift.y);
  float packed=max(depth.x,depth.y);
  float exposed=1.-smoothstep(.003,.077,packed);
  float height=.086+.064*wind.x+.034*churn.x+rimHeight-packed;
  height+=exposed*(.116*eroded.z+.033*scallop.x);
  float top=raw.w+blend*max(.003,height)-.003*(1.-blend);
  vec3 transformed=vec3(st.x,top,st.y);
  vec2 gradient=6.*(valley*cut*(1.-cut)/.196-peak*rim*(1.-rim)*sign(edge-.109)/.168);
  float slope=clamp(dot(gradient,side)*.45,-.47,.47);
  vec3 across=vec3(1.,.0,p.x-q.x)*ref.z;
  snowPoint=transformed;landNormal=normalize(raw.xyz-across*slope*blend);
`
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
  float shale=smoothstep(.221,.476,slope+.28*(.31-bulk.g)+.267*(.258-shape)+.18*drift.y);
  shale*=1.-viewNear;
  float rock=mix(.79,.054+.358*shape+.25*bulk.b+.174*brown.r,shale);
  float wood=smoothstep(.07,.812,coeff.x*1.12+.12*drift.x);
  wood*=.43+.57*smoothstep(24.,440.,dist);
  float shadow=1.-wood*clamp(.83+.19*drift.y-.25*shape,0.,1.);
  // Separate overcast contact, cast silhouettes, tracks in the village
  // and snow cover below the houses. Do not tint the snow under a roof
  // with the tree survey colour.
  vec4 foothold=texture2D(footing,localUV(st));
  vec4 skyLight=texture2D(reliefLight,skyUV(st));
  shadow=mix(shadow,1.,foothold.a*.93);
  shadow*=1.-.602*foothold.r;
  float valleyLane=foothold.b*(.74+.32*wind);
  shadow*=1.-.27*valleyLane;
  float highSun=skyLight.r*(1.-.789*foothold.g);
  float overcast=mix(.626,1.16,skyLight.g)*mix(.728,1.197,skyLight.b);
  float dapple=mix(.73,1.095,broadLight);
  float distant=smoothstep(55.,693.,dist);
  shadow*=mix(1.,overcast,.353+.57*distant);
  shadow*=mix(1.,dapple,.683-.06*storm);
  float weathering=.856+.114*crust+.116*bulk.g+.085*wind+.096*shape;
  float textureFine=1.+viewNear*(.18*(frost-.54)+.161*(wind-.56)+.106*detail.r+.076*drift.y);
  // Wind-formed ridges at 1 cm spacing and a coarser layer turned
  // across the slope. The derivatives and height are filtered together.
  vec3 packedFine=texture2D(windRelief,st*.09765).rgb-.5;
  vec3 cornice=texture2D(windRelief,st.yx*.0213+bulk.xy*.097).rgb-.5;
  float exposure=.6+.57*skyLight.a+.34*shape;
  float cover=1.-smoothstep(76.,227.,dist);
  vec2 facets=packedFine.rg*(.592+.19*exposure)+cornice.gr*.326*exposure;
  dents+=facets*cover;
  float driftHeight=(packedFine.b*viewNear+.916*cornice.b)*cover;
  float freshet=dot(facets,vec2(-.94,-.519))*cover;
  float trailTone=1.+.183*driftHeight+.195*freshet*storm;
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
    vec4 p=texelFetch(track,ivec2(j,0),0),q=texelFetch(track,ivec2(j+1,0),0);
    vec4 ref=mix(p,q,fract(col));
    float off=(st.x-ref.x)*ref.z;
    float s=ref.y;
    vec2 old=vec2(off-3.7*sin(.062*s+1.7*sin(.019*s))-3.7,
                  off-5.4*sin(.052*s+.716*sin(.031*s))+.8);
    old+=.094*drift+.091*detail.xy+.178*flake+.06*packedFine.rg;
    vec2 split=vec2(.225,.218)+.043*sin(s*vec2(.172,.14)+vec2(.48,4.17));
    float pairs=min(abs(abs(old.x)-split.x),abs(abs(old.y)-split.y));
    float mottle=smoothstep(-.61,.187,sin(.027*s)-.27);
    float aa=min(.132,length(fwidth(st))*.34);
    float rut=(1.-smoothstep(.031,.137+aa,pairs))*mix(.18,.579,mottle);
    float oldRim=1.-smoothstep(.011,.061+aa*.63,abs(pairs-.162));
    float fading=1.-smoothstep(54.,115.,dist);
    trailTone+=(-.338*rut+.088*oldRim)*fading*(1.-.61*smoothstep(.03,.131,aa));
    // Wide powder turns compress the soft layer. Side lobes catch the
    // sky around a track and persist through several short turns.
    vec2 line=vec2(off+1.45+3.86*sin(.0601*s+.46*sin(.019*s)),
                   off-2.81-2.82*cos(.049*s+.31*cos(.029*s)));
    line+=.084*detail.xy+.113*flake;
    vec2 fresnel=smoothstep(vec2(.01),vec2(.37),abs(line));
    vec2 crestShape=1.-smoothstep(vec2(.047),vec2(.29),abs(abs(line)-.49));
    vec2 compacted=(1.-fresnel)*(.92+.21*pocket);
    vec2 age=.13+.87*smoothstep(vec2(-.7),vec2(.89),sin(.022*s+vec2(1.6,4.6))+.134*flake);
    vec2 across=2.*smoothstep(vec2(-.14),vec2(.14),line)-1.;
    vec2 heel=across*crestShape;
    trailTone+=dot(age,-.201*compacted+.096*crestShape+.103*heel)*fading;
    // A partial, swept edge collects jagged bits of older snow.
    trailTone+=viewNear*dot(age,crestShape)*(.142*packedFine.g+.158*cornice.b);
    dents.x+=dot(age,across*(.301*compacted+.14*crestShape))*viewNear;
    if(dist<34.){
      // A lateral offset also moves the rider along the z-axis. Project
      // back onto the slope before reading quarter-metre contact history.
      ${projection}
      vec4 trail=contactAt(s-station.x);
      vec2 along=s-station;
      vec2 under=1.-smoothstep(vec2(.048),vec2(1.),along*along*.661+(off-lane)*(off-lane)*3.19);
      shadow*=1.-max(under.x,under.y)*.239;
      shadow*=1.-powderShade(st)*(1.-.27*storm);
      vec2 delta=off-trail.rb+drift*.117+.105*detail.xy+flake*.095;
      vec2 cut=trail.ga*(vec2(1.)-smoothstep(vec2(-.53),vec2(.16),s-station));
      vec2 halfWidth=vec2(.111,.138)+.08*abs(crystals.xy)+abs(ref.w)*1.21;
      vec2 edge=abs(delta)-halfWidth;
      vec2 trough=1.-smoothstep(vec2(-.113),vec2(.068),edge);
      vec2 crest=1.-smoothstep(vec2(.006),vec2(.127),abs(edge-.106));
      vec2 sunward=(2.*smoothstep(vec2(-.071),vec2(.071),delta)-1.)*exp(-abs(edge)*8.);
      // Crossed trenches compress once. The cut remains blue-grey under
      // diffuse skylight while the displaced crystals catch both rims.
      vec2 groove=cut*trough,bead=cut*crest;
      float compressed=max(groove.x,groove.y);
      float churned=max(bead.x,bead.y);
      trailTone+=(-.215*compressed+(.172+.158*packedFine.r)*churned+.101*dot(cut,sunward))*closeFade;
      dents-=facets*compressed*.64;
      dents+=vec2(1.,p.x-q.x)*ref.z*dot(sunward,cut)*.124*closeFade;
      // Leave faint staggered tread blocks in the compressed base. Drop
      // the relief before it can flicker below the sampling interval.
      vec2 tread=s*10.9+abs(delta)*5.2;
      vec2 visible=1.-smoothstep(vec2(.128),vec2(.371),fwidth(tread));
      vec2 pressed=visible*cut*(1.-smoothstep(vec2(.039),vec2(.081),abs(delta)));
      vec2 prints=pressed*(smoothstep(vec2(-.181),vec2(.48),cos(tread*6.2832))-.41);
      trailTone-=(.083+.079*pocket)*dot(prints,vec2(1.));
    }
  }
  n=normalize(n+vec3(dents.x,0.,dents.y));
  vec3 iceTone=mix(vec3(.867,.921,1.023),vec3(.895,.948,1.043),storm);
  float occl=clamp(1.+.485*(n.y-.849)+.156*n.x+.128*n.z,.66,1.09);
  diffuseColor.rgb=iceTone*weathering*textureFine*rock*shadow*max(.25,trailTone)*occl;
`

export function snowMaterial(art,light,uniforms,patch=false){
  const mat=new T.MeshStandardMaterial({roughness:.882,metalness:0})
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms,{silva:{value:art.silva},granite:{value:art.rock},
      ice:{value:art.ice},snowBump:{value:art.frost},storm:light.storm,
      reliefLight:{value:art.reliefLight},windRelief:{value:art.sastrugi},windClock:light.now})
    const shared='varying vec3 snowPoint,landNormal; varying float broadLight;\n'+surveyUV
    const prefix=patch?traceShader+`uniform sampler2D snowGrid,track,snowBump,windRelief;
      uniform vec2 station,snowCentre;
    `:'attribute vec3 meshShift;\n'
    shader.vertexShader=shared+'uniform float windClock;\n'+prefix+shader.vertexShader.replace('#include <begin_vertex>',
      (patch?powderVertex:surveyVertex)+
      '\nbroadLight=cloudLight(snowPoint,windClock);')
    shader.fragmentShader=shared+traceShader+sprayShadow+`uniform sampler2D silva,ice,granite,snowBump,track,footing,windRelief,reliefLight;
      uniform float storm; uniform vec2 station,lane;
    `+shader.fragmentShader.replace('#include <map_fragment>',surface)
      .replace('#include <normal_fragment_maps>','normal=normalize(mat3(viewMatrix)*n);')
      .replace('#include <fog_fragment>',`
        #include <fog_fragment>
        #ifdef USE_FOG
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(4060.,6570.,dist));
        #endif
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float direct=highSun*mix(.712,1.121,broadLight);
        reflectedLight.directDiffuse*=mix(.087,1.,direct);
        reflectedLight.directSpecular*=direct*.651;
        reflectedLight.indirectDiffuse*=.767+.262*skyLight.g-.125*foothold.g;
        reflectedLight.indirectDiffuse*=mix(vec3(1.201,1.138,1.027),vec3(1.),storm);
      `)
    if(!patch)surveyAir(shader,light,'snowPoint')
  }
  mat.customProgramCacheKey=()=>patch?'verbier-powder':'verbier-snow'
  return mat
}
