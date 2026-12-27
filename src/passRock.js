import * as T from 'three'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {V} from './models.js'
import {sin,cos,abs,clamp,max,min,mix,floor,noise,rng,smooth,hash} from './route.js'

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
  const geo=new T.OctahedronGeometry(1,Math.max(0,detail-1))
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
    p.multiplyScalar((abs(p.x)**3.67+abs(p.y)**3.67+abs(p.z)**3.67)**(-1/3.67))
    for(const [normal,d] of planes)p.addScaledVector(normal,-max(0,p.dot(normal)-d))
    const {x,y,z}=p
    const ripple=.063*cos(12*y+.67*x-1.84*z)
    p.x+=.19*y+.069*sin(6*z+8*x+seed)+ripple
    p.y+=-.26*x+.127*z+.073*cos(5*x-4*z)-ripple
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
    shader.uniforms.slab={value:art.slab}
    shader.uniforms.slabN={value:art.slabN}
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
    shader.fragmentShader='uniform float snow;uniform sampler2D grit,fault,solar,slab,slabN;varying vec3 stoneP,stoneN;varying float shade;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec3 n=normalize(stoneN);
        // Preserve a sharp break between adjacent slabs but keep the
        // silhouettes of the smaller chips smooth at a distance.
        vec3 flatFace=normalize(cross(dFdx(stoneP),dFdy(stoneP)));
        n=faceforward(n,-flatFace,n);
        n=normalize(mix(n,flatFace,.196+.448*smoothstep(.057,.284,1.-abs(dot(flatFace,n)))));
        vec3 weights=pow(abs(n),vec3(5.));
        weights/=max(.001,dot(weights,vec3(1.)));
        vec3 p=stoneP;
        p.y+=.287*p.z-.139*p.x;
        vec2 bedding=vec2(p.x-.583*p.z,p.y);
        vec3 fold=texture2D(fault,bedding*vec2(.047,.072)).rgb;
        vec3 a=p*vec3(.108,.162,.137);
        a+=.049*sin(.37*p.yzx+.08*p)+.012*fold;
        // Matched colour and normal samples keep the relief of weathered
        // fractures coherent as the camera moves across the cut.
        vec3 raw=texture2D(slab,a.zy).rgb*weights.x
             +texture2D(slab,a.xz).rgb*weights.y+texture2D(slab,a.xy).rgb*weights.z;
        vec2 rockX=texture2D(slabN,a.zy).rg*2.-1.;
        vec2 rockY=texture2D(slabN,a.xz).rg*2.-1.;
        vec2 rockZ=texture2D(slabN,a.xy).rg*2.-1.;
        vec3 wear=vec3(.0,rockX.y,rockX.x)*weights.x
             +vec3(rockY.x,.0,rockY.y)*weights.y+vec3(rockZ,.0)*weights.z;
        vec3 skin=texture2D(map,bedding*vec2(.214,.328)+.073*fold.rg).rgb;
        vec3 seam=texture2D(fault,bedding*vec2(.037,.161)+.011*raw.rg).rgb;
        float crack=texture2D(grit,bedding*.491+.023*raw.gb).g;
        vec3 chip=texture2D(grit,p.xz*.29+p.y*.41+.072*seam.rg).rgb;
        float sampleLight=dot(raw,vec3(.291,.563,.146));
        float l=dot(skin,vec3(.29,.56,.15));
        float upper=smoothstep(91.,419.,stoneP.y);
        float oxide=smoothstep(.082,.273,seam.g+.234*skin.r)*upper;
        float slope=smoothstep(-.51,.297,n.x+.41*n.z);
        float amber=upper*(.183+.656*slope);
        float polish=smoothstep(.059,.321,.69*l+.43*crack+.29*seam.g);
        float flake=smoothstep(.117,.396,chip.r+.348*fold.r);
        float mineral=.011+sampleLight*(.75+.29*polish)+.39*(l-.227)+.107*(crack-.163);
        vec3 fleck=mix(vec3(.821,.878,.968),vec3(1.057,.968,.843),.282+.48*upper+.223*oxide);
        vec3 stone=mix(fleck*max(.065,mineral),raw,.116+.173*oxide);
        stone=mix(stone,vec3(.141,.127,.101)+chip*.463,.081+.239*flake);
        float vein=smoothstep(.019,.189,sampleLight+.058*(flake-.34));
        float bottom=smoothstep(.438,.98,shade);
        float damp=smoothstep(.086,.363,fold.r+.492*seam.r+.243*chip.g+.147*n.y);
        float moss=smoothstep(.181,.741,n.y+.538*damp-.647*flake-.37*vein+.733*(1.-bottom));
        stone*=mix(vec3(.734,.752,.726),vec3(1.12,1.063,.98),bottom);
        stone=mix(stone,vec3(.153,.132,.063)*(.56+chip+crack),moss*.793);
        stone*=shade*(.383+.596*vein)*(.807+.153*polish+.279*seam.g);
        #ifdef USE_INSTANCING
          stone*=1.-.366*smoothstep(23.,111.,length(vViewPosition));
        #endif
        float cap=smoothstep(.163,.682,n.y+.517*crack+.39*l-.079+.238*wear.y);
        vec3 frost=vec3(.827,.924,1.11)*(.726+.346*l+.213*crack);
        float blanket=snow*cap;
        diffuseColor.rgb=mix(diffuseColor.rgb*stone,frost,blanket);
        vec2 world=(stoneP.xz*vec2(1.,-1.)+vec2(4000.,2000.))/vec2(10000.,16000.);
        float sky=texture2D(solar,world).r;
        float ridge=.21*crack+.42*l+seam.g*.261+.191*sampleLight;
      `)
      .replace('#include <normal_fragment_maps>',`
        vec3 facing=normalize(n+wear*mix(1.21,.317,blanket));
        normal=normalize(mat3(viewMatrix)*facing);
        vec3 u=dFdx(-vViewPosition),v=dFdy(-vViewPosition);
        vec3 east=cross(v,normal),north=cross(normal,u);
        float area=dot(u,east);
        vec3 relief=sign(area)*(east*dFdx(ridge)+north*dFdy(ridge));
        vec3 bump=mix(.116,.019,blanket)*relief/max(.000001,abs(area));
        if(snow<1.)bump*=mix(inversesqrt(1.+2.43*dot(bump,bump)),1.,snow);
        normal=normalize(normal-bump);
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=sky*.957;
        vec3 bounce=mix(vec3(1.186,1.033,.768),vec3(.694,.842,.983),snow);
        float faceLight=clamp(dot(n,normalize(vec3(-1.,.97,-.5))),0.,1.);
        float capstone=smoothstep(338.,426.,stoneP.y);
        float skylight=(.032+.218*upper+.289*amber+.274*capstone)*(1.-.8*faceLight)+.043*sky;
        skylight*=clamp(.957+.301*facing.y+.229*wear.y,.451,1.286);
        reflectedLight.indirectDiffuse*=.683+.261*bottom+.188*facing.y;
        reflectedLight.indirectDiffuse+=bounce*diffuseColor.rgb*skylight*shade*mix(.72,1.,snow);
      `)
  }
  return mat
}

const levels=[0,.108,.186,.264,.318,.382,.429,.506,.578,.621,.682,.783,.836,.917,.973,1,1,.873,.523,.118]
const retreat=[0,.0,.0,.0,.0,.0,.0,.0,.0,.0,.0,.0,.0,.0,.0,.0,.76,1.94,3.29,4.66]

// Follow the sampled shoulder instead of lifting the DEM at the road.
// Interleaved ribs and recessed ledges give oblique views true parallax.
export function roadCuts(survey,material,parent,sets){
  const {rows}=survey,count=levels.length
  for(const side of [-1,1])for(let start=0;start<rows.length-1;start+=128){
    const pos=[],uv=[],ix=[]
    let last=-1
    for(let s=start;s<min(rows.length,start+129);s++){
      const r=rows[s],rise=survey.grade(s,side)
      const shoulder=side<0?max(
        smooth(102.,186.,s)*(1.-smooth(407.,451.,s)),
        smooth(428.,464.,s)*(1.-smooth(686.,708.,s))
      ):smooth(758.,779.,s)*(1.-smooth(847.,873.,s))
      if(r.gallery||rise+.714*shoulder<1.76){last=-1;continue}
      const summit=smooth(132.,426.,r.y)
      const mass=noise(.054*s+side*24.4,191)
      const extent=smooth(2.14,5.58,rise+summit*.491+shoulder*1.77)
      const exposure=smooth(.13,.847,mass+.45*extent-.112)
      const crest=side<0?smooth(614.,653.,s)*(1.-smooth(689.,714.,s)):0
      const inset=side<0?smooth(458.,484.,s)*(1.-smooth(519.,549.,s)):0
      const height=extent*min(14.,rise*(.438+.535*exposure+.263*shoulder)+.517)*(1.-.439*crest-.233*inset)
      if(height<.164){last=-1;continue}
      // Broad setbacks track the slope. Split planes cross several
      // courses and dip along the road to avoid a regular stair profile.
      const base=r.width+1.496+1.54*(1.-extent)+.72*(1.-exposure)-1.917*shoulder
      const ledge=clamp(height*.25,.511,1.32)
      const row=pos.length/3
      let clear=true
      for(let k=0;k<count;k++){
        const v=levels[k]
        const depth=(height+1.35)*v-1.35
        const plane=depth+.22*s+1.78*noise(.12*s+.084*depth,768)
        const strata=floor(plane*.717)
        const crack=floor(.299*s+.093*depth+.436*noise(s*.1,361))
        const plate=hash(crack*31+strata*1223)-.5
        const upright=hash(307*crack)-.5
        const split=hash(strata*13)-.5
        const bed=noise(s*.21+depth*.33,817)-.5
        const grit=noise(s*.879+depth*1.73,347)-.5
        const long=.29*bed+.47*plate+.232*grit+.28*upright
        const facet=.911*plate+.913*bed+.578*split+.238*grit+.473*upright
        const offset=base+(facet+.677)*ledge+max(0,depth)*.277+retreat[k]
        const distance=max(r.width+1.681-1.391*shoulder,offset)+.086*crest
        const off=distance*side
        const x=r.x+off*r.dn+long*r.dx
        const z=r.z+off*r.dx-long*r.dn
        const h=depth+(.293*split+.506*bed+.31*grit+.256*plate)*ledge
        if(survey.room(x,z)<1.511-1.389*shoulder)clear=false
        pos.push(x,r.y+h,z)
        const cavity=clamp(.936-.309*facet+.091*grit,.514,1.09)
        uv.push((.612+.419*smooth(-.221,1.316,h))*cavity,v)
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
    const mesh=new T.Mesh(toCreasedNormals(g,.882),material),sphere=g.boundingSphere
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


// World-locked two-channel contact map. Red holds the toes of the rocks,
// green the projected crowns and huts beyond the moving shadow frustum.
// Every refresh advances by a whole number of texels. Keep the fade inside
// the 384 m half span minus the 89 m travel and the shadow filter radius.
const resolution=1152,span=768,snap=144,scale=resolution/span
export class RockContact {
  constructor(sets,villages){
    this.rocks=sets.filter(({mesh})=>mesh.name==='Pass outcrop'||mesh.name==='Pass scree')
    this.canopy=sets.filter(({mesh})=>mesh.name==='Pass near'||mesh.name==='Pass trees')
    this.lodges=villages.blocks
    this.centre=new T.Vector2(Infinity,Infinity)
    this.data=new Uint8Array(resolution*resolution*2)
    const map=this.map=new T.DataTexture(this.data,resolution,resolution,T.RGFormat)
    map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter
    map.generateMipmaps=true
    this.origin=new T.Vector3(0,0,1/span)
  }
  update(camera){
    if(abs(camera.position.x-this.centre.x)<89&&abs(camera.position.z-this.centre.y)<89)return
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
            const j=2*(v*resolution+u)
            this.data[j]=max(this.data[j],power*f*f)
          }
        }
      }
    }
    // Project a tapered crown along the sun direction. The terrain
    // renderer crossfades to actual branch shadows before passing a tree.
    for(const {mesh,sphere} of this.canopy){
      const margin=span*.5+sphere.radius+40
      if(abs(sphere.center.x-cx)>margin||abs(sphere.center.z-cz)>margin)continue
      const a=mesh.instanceMatrix.array
      for(let i=0;i<mesh.count;i++){
        const k=i*16,x=a[k+12]-loX,z=a[k+14]-loZ
        if(x< -36||x>span+8||z< -24||z>span+8)continue
        const width=Math.hypot(a[k],a[k+1],a[k+2])
        const height=Math.hypot(a[k+4],a[k+5],a[k+6])
        this.spot(x,z,width*.229+.45,218)
        for(let j=1;j<6;j++){
          const t=.196*j
          this.spot(x+height*t,z+height*.5*t,width*(.286-.192*t)+.58,221-72*t)
        }
      }
    }
    for(const {batch} of this.lodges){
      const a=batch.instanceMatrix.array
      for(let i=0;i<batch.count;i++){
        const k=i*16,x=a[k+12]-loX,z=a[k+14]-loZ
        if(x< -32||x>span+30||z< -22||z>span+30)continue
        const width=Math.hypot(a[k],a[k+1],a[k+2])
        this.spot(x,z,width*11.84,234)
        this.spot(x+a[k+5]*7.2,z+a[k+5]*3.6,width*9.61,217)
      }
    }
    this.map.needsUpdate=true
  }
  spot(x,z,width,power){
    const ox=x*scale-.5,oz=z*scale-.5,r=width*scale
    const y0=max(0,Math.ceil(oz-r)),y1=min(resolution-1,floor(oz+r))
    const x0=max(0,Math.ceil(ox-r)),x1=min(resolution-1,floor(ox+r))
    const f=1./(r*r)
    for(let y=y0;y<=y1;y++){
      const h=1.-(y-oz)**2*f
      for(let u=x0;u<=x1;u++){
        const p=h-(u-ox)**2*f
        if(p<=0)continue
        const i=2*(y*resolution+u)+1
        this.data[i]=max(this.data[i],power*min(1.,p*1.55))
      }
    }
  }
}
