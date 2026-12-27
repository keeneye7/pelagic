import * as T from 'three'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {V} from './models.js'
import {sin,cos,abs,clamp,max,min,mix,floor,noise,rng,smooth} from './route.js'

// Use the actual vertices rendered by the LOD mesh to identify which
// shoulder is uphill. A 2-D lookup catches nearby legs of the hairpins.
const pitch=16
const cell=(x,z)=>x*4096+z
export class PassSurvey{
  constructor(tiles,route){
    this.bins=new Map()
    this.rows=Array.from({length:route.length+1},(_,s)=>{
      const r=route.sample(s,true,true)
      const key=cell(floor(r.x/pitch),floor(r.z/pitch))
      if(!this.bins.has(key))this.bins.set(key,[])
      this.bins.get(key).push(r)
      return r
    })
    const n=this.rows.length
    const height=new Float32Array(n*2),mass=new Float32Array(n*2)
    for(const tile of tiles){
      const {position,attributesLand}=tile.geometry.attributes
      for(let j=0;j<position.count;j++){
        const dist=attributesLand.getY(j)
        if(dist<6||dist>16)continue
        const x=position.getX(j),z=position.getZ(j)
        const r=this.nearest(x,z)
        if(!r)continue
        const lateral=(x-r.x)*r.dn+(z-r.z)*r.dx
        const weight=max(0,1.-.24*abs(abs(lateral)-11))
        const i=r.s*2+(lateral>0?1:0)
        height[i]+=weight*(position.getY(j)-r.y)
        mass[i]+=weight
      }
    }
    this.sides=new Float32Array(n*2)
    for(let i=0;i<2*n;i++){
      let sum=0,w=0
      for(let j=-5;j<=5;j++){
        const k=i+2*j
        if(k<0||k>=2*n)continue
        const value=6-abs(j)
        sum+=height[k]*value
        w+=mass[k]*value
      }
      this.sides[i]=w?sum/w:0
    }
  }
  // Signed elevation difference (metres) at the 11 m contour of the road.
  grade(station,side){
    const i=clamp(Math.round(station),0,this.rows.length-1)
    return this.sides[2*i+(side>0?1:0)]
  }
  nearest(x,z){
    const ix=floor(x/pitch),iz=floor(z/pitch)
    let d=pitch*pitch,hit=null
    for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){
      const rows=this.bins.get(cell(i,j))
      if(!rows)continue
      for(let k=0;k<rows.length;k++){
        const r=rows[k],a=r.x-x,b=r.z-z
        const squared=a*a+b*b
        if(squared<d){hit=r;d=squared}
      }
    }
    return hit
  }
  room(x,z){
    const nearest=this.nearest(x,z)
    if(!nearest)return pitch-4.4
    const reserve=nearest.gallery?2.13:0
    return Math.hypot(x-nearest.x,z-nearest.z)-nearest.width-reserve-.08
  }
}

// A sloping roof, planar breaks and sharp edges on loose rock. Render
// weathering in world space so nearby blocks can share fault directions.
export function fragment(seed,detail){
  const geo=new T.BoxGeometry(2,2,2,detail,detail,detail)
  const pos=geo.attributes.position,random=rng(seed)
  const planes=[]
  for(const a of [-1,1]){
    planes.push([V(a,.22,-.72).normalize(),.783+random()*.29])
    planes.push([V(a,.59,.62).normalize(),.861+random()*.21])
    planes.push([V(-.72,.92,a*.55).normalize(),.859+random()*.26])
    planes.push([V(a,-.58,.44).normalize(),.82+random()*.19])
  }
  for(let i=0;i<pos.count;i++){
    const p=V().fromBufferAttribute(pos,i)
    for(const [normal,d] of planes)p.addScaledVector(normal,-max(0,p.dot(normal)-d))
    const {x,y,z}=p
    const ripple=.044*cos(12*y+.67*x-1.84*z)
    p.x+=.19*y+.069*sin(6*z+8*x+seed)+ripple
    p.y+=-.186*x+.13*z+.073*cos(5*x-4*z)-ripple
    p.z+=-.172*y+.071*sin(9*y-5*z+seed)+ripple
    pos.setXYZ(i,p.x,p.y,p.z)
  }
  return toCreasedNormals(geo,.57)
}

export function cragMaterial(art,season){
  const mat=new T.MeshStandardMaterial({map:art.crag,roughness:.856,side:T.DoubleSide})
  mat.customProgramCacheKey=()=>'pass-bedrock'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.snow=season
    shader.uniforms.grit={value:art.gravel}
    shader.uniforms.fault={value:art.rock}
    shader.uniforms.solar={value:art.solar}
    shader.vertexShader='varying vec3 stoneP,stoneN;varying float shade;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        stoneP=(instanceMatrix*vec4(position,1.)).xyz;
        mat3 basis=mat3(instanceMatrix);
        vec3 corr=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        stoneN=normalize(basis*(normal/corr));
        shade=.487+.632*smoothstep(-.647,.526,position.y);
      #else
        stoneP=position;stoneN=normal;shade=uv.x;
      #endif
    `)
    shader.fragmentShader='uniform float snow;uniform sampler2D grit,fault,solar;varying vec3 stoneP,stoneN;varying float shade;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 n=normalize(stoneN);
        vec3 weights=pow(abs(n),vec3(4.));
        weights/=dot(weights,vec3(1.));
        vec3 p=stoneP;
        p.y+=.287*p.z-.139*p.x;
        vec2 bedding=vec2(p.x-.583*p.z,p.y);
        vec3 fold=texture2D(fault,bedding*.047).rgb;
        vec3 a=p*vec3(.157,.264,.17)+.143*fold;
        vec3 granite=texture2D(map,a.zy).rgb*weights.x
                   +texture2D(map,a.xz).rgb*weights.y+texture2D(map,a.xy).rgb*weights.z;
        vec3 seam=texture2D(fault,bedding*vec2(.047,.154)+granite.gb*.037).rgb;
        float crack=texture2D(grit,bedding*.38+.192*granite.gb).g;
        float l=dot(granite,vec3(.291,.563,.146));
        float mica=smoothstep(.11,.416,crack+.544*seam.g);
        float upper=smoothstep(157.,461.,stoneP.y);
        float oxide=smoothstep(.081,.319,seam.g+.146*granite.r)*upper;
        float slope=smoothstep(-.782,.207,n.x+.41*n.z);
        float amber=upper*(.091+.83*slope);
        vec3 stone=mix(vec3(l*.883,l*.908,l*.946),granite,.043+.563*oxide);
        stone*=mix(vec3(1.),vec3(1.357,1.133,.779),amber);
        stone*=(.448+mica*.263+seam.r*1.143+.339*l)*shade;
        #ifdef USE_INSTANCING
          stone*=1.-.526*smoothstep(26.,137.,length(vViewPosition));
        #endif
        // Reduce bleached flecks on the cut and let weathered ledges
        // gather the same olive and iron tones as the flanking slope.
        if(snow<1.){
          vec3 chips=texture2D(grit,vec2(bedding.x*.161,bedding.y*.437)+.168*fold.rg).rgb;
          float vein=smoothstep(.051,.187,.61*chips.g+.45*seam.r+.35*crack);
          float polish=smoothstep(.14,.427,l+.48*crack);
          float soil=smoothstep(.33,.926,n.y+.54*seam.g)*smoothstep(.124,.316,chips.g);
          vec3 grey=vec3(.21,.213,.222)+.126*chips.rgb;
          vec3 tan=vec3(.289,.245,.197);
          vec3 slate=mix(grey,tan,upper*(.47+.47*oxide));
          slate*=clamp(.469+.556*polish+.196*vein+.58*(l-.248),.31,1.391);
          slate=mix(slate,vec3(.115,.125,.042),soil*.491);
          #ifdef USE_INSTANCING
            slate*=1.-.389*smoothstep(26.,147.,length(vViewPosition));
          #endif
          stone=mix(stone,slate*shade,(.391+.233*smoothstep(8.,91.,length(vViewPosition)))*(1.-snow));
        }
        float cap=smoothstep(.238,.621,n.y+.517*crack+.39*l-.09);
        vec3 frost=vec3(.827,.924,1.11)*(.726+.346*l+.213*crack);
        float blanket=snow*cap;
        diffuseColor.rgb=mix(diffuseColor.rgb*stone,frost,blanket);
        vec2 world=(stoneP.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
        float sky=texture2D(solar,world).r;
        float ridge=.17*crack+.817*l+seam.g*.431;
      `)
      .replace('#include <normal_fragment_maps>',`
        vec3 u=dFdx(-vViewPosition),v=dFdy(-vViewPosition);
        vec3 east=cross(v,normal),north=cross(normal,u);
        float area=dot(u,east);
        vec3 relief=sign(area)*(east*dFdx(ridge)+north*dFdy(ridge));
        vec3 bump=mix(.145,.023,blanket)*relief/max(.000001,abs(area));
        if(snow<1.)bump*=mix(inversesqrt(1.+2.43*dot(bump,bump)),1.,snow);
        normal=normalize(normal-bump);
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=sky*.957;
        vec3 bounce=mix(vec3(1.186,1.033,.768),vec3(.694,.842,.983),snow);
        float faceLight=clamp(dot(n,normalize(vec3(-1.,.97,-.5))),0.,1.);
        float skylight=(.032+.168*upper+.291*amber)*(1.-.8*faceLight)+.051*sky;
        reflectedLight.indirectDiffuse+=bounce*diffuseColor.rgb*skylight*shade*mix(.72,1.,snow);
      `)
  }
  return mat
}

const levels=[0,.12,.168,.302,.339,.411,.45,.617,.678,.76,.811,.97,1,1.016,.904,.392]
const joints=[0,.02,.37,.37,-.06,.024,.51,.36,.87,.72,1.22,1.185,1.85,2.84,3.51,6.12]

// Follow the sampled shoulder instead of lifting the DEM at the road.
// Interleaved ribs and recessed ledges give oblique views true parallax.
export function roadCuts(survey,material,parent,sets){
  const {rows}=survey,count=levels.length
  for(const side of [-1,1])for(let start=0;start<rows.length-1;start+=128){
    const pos=[],uv=[],ix=[]
    let last=-1
    for(let s=start;s<min(rows.length,start+129);s++){
      const r=rows[s],rise=survey.grade(s,side)
      if(r.gallery||rise<1.76){last=-1;continue}
      const redness=smooth(132.,426.,r.y)
      const band=noise(.033*s+side*24.4,191)
      const extent=smooth(2.03,6.37,rise+redness*1.22)
      const exposure=smooth(.23,.719,band+.55*extent-.2)
      const high=min(18.,rise*(.584+.581*exposure)+1.128)
      const height=extent*high*(.387+.657*exposure)
      if(height<.144){last=-1;continue}
      const base=r.width+1.79+(.69+.414*noise(s*.34))*(1.-extent)+.878*(1.-exposure)
      const step=clamp(height*.185,.53,1.61)
      const row=pos.length/3
      let clear=true
      for(let k=0;k<count;k++){
        const v=levels[k]
        const plane=noise(s*.158+1.379*v,347)
        const split=noise(s*.43-v*1.46,868)-.5
        const grit=noise(s*1.45+v*11.27,688)-.5
        const long=.34*plane+.87*split+.331*grit
        const block=noise(floor(.247*s+v*1.43),1741)
        const relief=.583*noise(.268*s+1.39*v,912)+.532*split+.284*grit+.838*block
        const off=max(r.width+1.72,base+(relief+.284*v+joints[k])*step)*side
        const x=r.x+off*r.dn+long*r.dx
        const z=r.z+off*r.dx-long*r.dn
        const h=(height+1.68)*v-1.68+(.874*split+.41*grit)*step
        if(survey.room(x,z)<1.58)clear=false
        pos.push(x,r.y+h,z)
        const undercut=k===2||k===6||k===10?.687:1
        uv.push((.628+.318*smooth(-.431,1.856,h))*(.766+.344*plane+.116*grit)*undercut,v)
      }
      if(!clear){last=-1;continue}
      if(last!==-1){
        for(let k=1;k<count;k++){
          const a=last+k-1,b=row+k-1
          if(side<0)ix.push(a,b,a+1,b,b+1,a+1)
          else ix.push(a,a+1,b,b,a+1,b+1)
        }
      }
      last=row
    }
    if(!ix.length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
    const mesh=new T.Mesh(g,material),sphere=g.boundingSphere
    mesh.receiveShadow=true;mesh.name='Pass rock cut'
    sets.push({mesh,sphere,range:(844+sphere.radius)**2,shadow:(102+sphere.radius)**2})
    parent.add(mesh)
  }
}

// Approximate the visible sky over every part of the valley using a coarse
// grid of the loaded survey. Eight horizon sweeps darken sheltered bowls
// without an extra texture download or a per-frame terrain pass.
export function shelter(tiles){
  const w=157,h=251,n=w*h
  const floorY=new Float32Array(n),count=new Uint16Array(n)
  const shade=new Float32Array(n)
  const east=x=>(x+4000)/64,north=z=>(2000-z)/64
  for(const {geometry} of tiles){
    const p=geometry.attributes.position
    for(let j=0;j<p.count;j++){
      const i=floor(east(p.getX(j)))+floor(north(p.getZ(j)))*w
      count[i]++
      floorY[i]+=p.getY(j)
    }
  }
  for(let i=0;i<n;i++)floorY[i]/=max(1,count[i])
  const bearings=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const index=y*w+x
    let sky=0
    for(const [dx,dy] of bearings){
      const step=dx*dy?90.51:64
      let slope=0
      for(let k=1;k<=32;k*=2){
        const u=x+dx*k,v=y+dy*k
        if(u<0||v<0||u>=w||v>=h)break
        slope=max(slope,(floorY[u+v*w]-floorY[index])/(k*step))
      }
      sky+=1/(1+slope*slope)
    }
    shade[index]=clamp(1.-(1.-sky*.125)*1.86,.27,1.)
  }
  for(const {geometry} of tiles){
    const {position:p,attributesLand:land}=geometry.attributes
    for(let j=0;j<p.count;j++){
      const u=clamp(east(p.getX(j))-.5,0,w-1.001)
      const v=clamp(north(p.getZ(j))-.5,0,h-1.001)
      const x=floor(u),y=floor(v),k=y*w+x
      land.setZ(j,mix(mix(shade[k],shade[k+1],u-x),mix(shade[k+w],shade[k+w+1],u-x),v-y))
    }
  }
}


// A small, world-aligned footprint map ties loose scree to steep ground
// beyond the moving shadow frustum. Every refresh moves an integral number
// of texels, with the outer 64 m masked before a refresh can become visible.
const resolution=768,span=512,snap=112,scale=resolution/span
export class RockContact {
  constructor(sets){
    this.rocks=sets.filter(({mesh})=>mesh.name==='Pass outcrop'||mesh.name==='Pass scree')
    this.centre=new T.Vector2(Infinity,Infinity)
    this.data=new Uint8Array(resolution*resolution)
    const map=this.map=new T.DataTexture(this.data,resolution,resolution,T.RedFormat)
    map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter
    map.generateMipmaps=true
    this.origin=new T.Vector3(0,0,1/span)
  }
  update(camera){
    if(abs(camera.position.x-this.centre.x)<67&&abs(camera.position.z-this.centre.y)<67)return
    const cx=snap*Math.round(camera.position.x/snap)
    const cz=snap*Math.round(camera.position.z/snap)
    this.centre.set(cx,cz)
    const loX=cx-span*.5,loZ=cz-span*.5
    this.origin.set(loX,loZ,1/span)
    this.data.fill(0)
    for(const {mesh,sphere} of this.rocks){
      const r=span*.5+sphere.radius+14
      if(abs(sphere.center.x-cx)>r||abs(sphere.center.z-cz)>r)continue
      const a=mesh.instanceMatrix.array
      for(let i=0;i<mesh.count;i++){
        const k=i*16
        const x=a[k+12]-loX,z=a[k+14]-loZ
        if(x< -12||x>span+12||z< -12||z>span+12)continue
        const width=Math.hypot(a[k],a[k+1],a[k+2])
        const depth=Math.hypot(a[k+8],a[k+9],a[k+10])
        const height=Math.hypot(a[k+4],a[k+5],a[k+6])
        const radius=(width+depth)*.5
        if(radius<.38)continue
        // The summit sun is west-northwest. Weight the downslope shadow
        // behind a rock more strongly than the contact on the lit side.
        const ox=(x+.29*height)*scale-.5,oz=(z+.145*height)*scale-.5
        const spread=(radius*1.62+.33*height+.27)*scale
        const base=spread**-2,power=clamp(radius*.43+.35)*239
        const x0=max(0,Math.ceil(ox-spread)),x1=min(resolution-1,floor(ox+spread))
        const z0=max(0,Math.ceil(oz-spread)),z1=min(resolution-1,floor(oz+spread))
        for(let v=z0;v<=z1;v++){
          const spanY=(oz-v)**2
          for(let u=x0;u<=x1;u++){
            const f=1-((ox-u)**2+spanY)*base
            if(f<=0)continue
            const j=v*resolution+u
            this.data[j]=max(this.data[j],power*f*f)
          }
        }
      }
    }
    this.map.needsUpdate=true
  }
}
