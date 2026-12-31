import * as T from 'three'
import {sin,smooth,mix} from './route.js'
import {fibreMaterial} from './fibre.js'

// Only the long, loose studio haircut uses this path. The moving patch
// starts at a known vertex and shares its original positions, UVs and
// strand directions with the rest of the hair. The same vertex function
// feeds the colour and shadow cameras.
const drapeVertex=`
  uniform vec4 proportions;
  uniform vec4 swing;
  uniform mat4 fromChest;
  uniform int frontStart;

  vec3 collarLock(vec3 p){
    float k=smoothstep(.066,.236,-p.y);
    float current=-p.y*proportions.z/proportions.y;
    float t=smoothstep(.167,.354,current);
    float surface=.024+.127*t-.019*smoothstep(.356,.479,current);
    float lay=surface+.008-.045*smoothstep(.064,.138,p.x);
    float dz=-p.z+.32*swing.x*current-lay;
    float d=lay+.215*(dz+sqrt(dz*dz+.00018))+.0083*sin(57.*p.y+31.*p.x);
    float lane=.007*(1.-smoothstep(.204,.363,current));
    vec3 v=vec3((p.x-lane-.041*swing.x)*proportions.x,.713*proportions.y+p.y*proportions.z,
      -d*proportions.w-.007);
    return mix(p,(fromChest*vec4(v,1.)).xyz,k);
  }

  vec3 breeze(vec3 p){
    float reach=smoothstep(.033,.451,-p.y),taper=smoothstep(.058,.287,-p.y);
    float outer=smoothstep(-.045,.079,p.z),upright=1.-outer;
    vec3 fold=vec3(-.017*taper*upright,.084*reach*outer-.019*reach*upright,
      (.165*reach+.012*taper)*outer-.037*upright*taper);
    float wave=reach*(1.+.24*sin(p.x*47.));
    return fold*swing.x+vec3(wave*swing.y+p.z*taper*swing.w,0.,
      taper*((outer-.48)*1.58*swing.z-p.x*swing.w));
  }
`

// The detailed unhelmeted Korea riders share one cut across a deep road
// tuck, the laid-back seat and a standing pose. Move the long locks to
// the shoulder frame before the nape reaches the jersey, preserving the
// side-to-side curl and the separation of layers along its depth.
const backVertex=`
  uniform int rearEnd;
  vec3 freeLock(vec3 p){
    float weight=swing.x*smoothstep(.095,.238,-p.y)*(1.-smoothstep(.255,.383,-p.y));
    return collarLock(p)+weight*vec3(.009,-.026,-.041);
  }
  vec3 backLock(vec3 p){
    float side=smoothstep(.033,.103,abs(p.x));
    float tuck=smoothstep(.773,1.014,swing.x),lean=min(.86,swing.x);
    float fall=(1.-smoothstep(.128,.26,-p.y))*lean;
    float k=smoothstep(.013+.034*side*(1.-.8*tuck),.128+.021*side-.028*tuck,-p.y);
    float reach=smoothstep(.094,.487,-p.y);
    float excess=p.z-.086;
    float blades=.018*smoothstep(.107,.204,-p.y)*(1.-smoothstep(.325,.49,-p.y));
    float gap=.124+blades*(1.-.72*smoothstep(.49,.86,lean))-.032*smoothstep(.103,.168,abs(p.x))-.037*(1.-smoothstep(.055,.195,-p.y))
      +.221*(excess+sqrt(excess*excess+.00031));
    float dx=reach*((1.+.24*sin(p.x*47.))*swing.y+p.z*swing.w);
    float dz=reach*(.007*swing.x+.48*swing.z-p.x*swing.w);
    vec3 v=vec3((p.x+dx)*proportions.x,(.698-.104*lean)*proportions.y+
      (.87*p.y-.154*(p.z-.126)-.049*side*fall)*proportions.z,(gap+dz)*proportions.w);
    return mix(p+breeze(p),(fromChest*vec4(v,1.)).xyz,k);
  }
`

function fitShader(material,uniforms,colour){
  const back=!!uniforms.rearEnd
  const setup=material.onBeforeCompile
  material.customProgramCacheKey=()=>'loose-hair-'+(colour?'fibre':'shadow')+(back?'-back-1':'-1')
  material.onBeforeCompile=(s,renderer)=>{
    setup.call(material,s,renderer)
    Object.assign(s.uniforms,uniforms)
    const behind=back?`
      if(gl_VertexID<rearEnd && position.y<-.013 && proportions.w>0.){
        transformed=backLock(position);
        ${colour?`
          vec3 dt=tangentHair*.0027;
          vec3 along=backLock(position+dt)-backLock(position-dt);
          flow=normalMatrix*(along*inversesqrt(max(1.e-10,dot(along,along))));
        `:''}
      }else `:''
    const front=back?'freeLock':'collarLock'
    s.vertexShader=drapeVertex+(back?backVertex:'')+s.vertexShader.replace('#include <morphtarget_vertex>',`
      if(gl_VertexID>=frontStart && position.y<-.06 && proportions.w>0.){
        transformed=${front}(position);
        ${colour?`
          vec3 dt=tangentHair*.0027;
          vec3 along=${front}(position+dt)-${front}(position-dt);
          flow=normalMatrix*(along*inversesqrt(max(1.e-10,dot(along,along))));
        `:''}
      }
      ${behind}transformed+=breeze(position);
    `)
  }
  return material
}

// Only the front guides of the loose cut need a contact estimate. Sample
// the dressed front panel in bind space once, before generating ribbons.
// The ends below the band stay free. No per-frame queries or new uniforms.
export function fitFrontLocks(guides,{position:p,index}){
  const triangles=[]
  for(let i=0;i<index.length;i+=3){
    const a=3*index[i]
    if(p[a+2]>-.04||p[a+1]<.25||p[a+1]>.51||Math.abs(p[a])>.16)continue
    triangles.push(a,3*index[i+1],3*index[i+2])
  }
  function front(x,y){
    let depth=0
    for(let i=0;i<triangles.length;i+=3){
      const a=triangles[i],dx=x-p[a],dy=y-p[a+1]
      if(Math.abs(dx)>.04||Math.abs(dy)>.04)continue
      const b=triangles[i+1],c=triangles[i+2]
      const bx=p[b]-p[a],by=p[b+1]-p[a+1],cx=p[c]-p[a],cy=p[c+1]-p[a+1]
      const det=bx*cy-by*cx
      if(Math.abs(det)<1e-10)continue
      const u=(dx*cy-dy*cx)/det,v=(dy*bx-dx*by)/det
      if(u>=0&&v>=0&&u+v<=1)depth=Math.max(depth,-(1-u-v)*p[a+2]-u*p[b+2]-v*p[c+2])
    }
    return depth
  }
  for(const {points} of guides)for(const point of points){
    const [x,y,z]=point,drop=-y
    const blend=smooth(.223,.270,drop)*(1-smooth(.365,.417,drop))
    if(!blend)continue
    const lane=.007*(1-smooth(.204,.363,drop))
    const panel=front((x-lane)/.964,.713-drop)
    if(!panel)continue
    // Invert collarLock at neutral height. Close most of its 7 mm
    // clearance over the convex front, leaving the curl free at both ends.
    const lay=restingDepth(x,drop)
    const seat=.007*smooth(.317,.338,drop)*(1-smooth(.353,.39,drop))-.004*blend*(1-smooth(.277,.305,drop))
    const d=Math.max(.004,(panel-seat-lay-.0083*sin(57*y+31*x))/.43)
    const target=-(lay+d-.000045/d)
    point[2]+=blend*.84*Math.max(-.048,Math.min(.048,target-z))
  }
}
function restingDepth(x,drop){
  const surface=.024+.127*smooth(.167,.354,drop)-.019*smooth(.356,.479,drop)
  return surface+.008-.045*smooth(.064,.138,x)
}

export function drape(mesh,edge,rearEnd=0){
  const proportions=new T.Vector4(1,1,1,0),swing=new T.Vector4(0,0,0,0)
  const fromChest=new T.Matrix4(),inv=new T.Matrix4()
  const fields={proportions:{value:proportions},swing:{value:swing},fromChest:{value:fromChest},frontStart:{value:edge}}
  if(rearEnd)fields.rearEnd={value:rearEnd}
  const colour=fitShader(fibreMaterial(),fields,true)
  const shadow=fitShader(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),fields,false)
  mesh.name='Shoulder waves'
  mesh.material=colour
  mesh.customDepthMaterial=shadow
  mesh.frustumCulled=false
  mesh.geometry.addEventListener('dispose',()=>{colour.dispose();shadow.dispose()})

  // Preserve Three's deformed-position query for camera measurements and
  // surface tests without maintaining five full-size displacement arrays.
  mesh.getVertexPosition=(i,out)=>{
    out.fromBufferAttribute(mesh.geometry.attributes.position,i)
    const {x,y,z}=out,{x:girth,y:chest,z:head,w:depth}=proportions
    if(i>=edge&&y<-.06&&depth){
      const k=smooth(.066,.236,-y),current=-y*head/chest
      const lay=restingDepth(x,current)
      const dz=-z+.32*swing.x*current-lay
      const d=lay+.215*(dz+Math.sqrt(dz*dz+.00018))+.0083*sin(57*y+31*x)
      const lane=.007*(1.-smooth(.204,.363,current))
      out.set((x-lane-.041*swing.x)*girth,.713*chest+y*head,-d*depth-.007).applyMatrix4(fromChest)
      out.set(mix(x,out.x,k),mix(y,out.y,k),mix(z,out.z,k))
      if(rearEnd){
        const weight=swing.x*smooth(.095,.238,-y)*(1-smooth(.255,.383,-y))
        out.x+=.009*weight;out.y-=.026*weight;out.z-=.041*weight
      }
    }
    const reach=smooth(.033,.451,-y),taper=smooth(.058,.287,-y)
    const outer=smooth(-.045,.079,z),upright=1-outer
    out.x+=-.017*taper*upright*swing.x+reach*(1+.24*sin(x*47))*swing.y+z*taper*swing.w
    out.y+=(.084*reach*outer-.019*reach*upright)*swing.x
    out.z+=((.165*reach+.012*taper)*outer-.037*upright*taper)*swing.x+taper*((outer-.48)*1.58*swing.z-x*swing.w)
    if(rearEnd&&i<rearEnd&&y<-.013&&depth){
      const tuck=smooth(.773,1.014,swing.x),lean=Math.min(.86,swing.x)
      const side=smooth(.033,.103,Math.abs(x)),fall=(1-smooth(.128,.26,-y))*lean
      const k=smooth(.013+.034*side*(1-.8*tuck),.128+.021*side-.028*tuck,-y)
      const reach=smooth(.094,.487,-y),excess=z-.086
      const blades=.018*smooth(.107,.204,-y)*(1-smooth(.325,.49,-y))
      const gap=.124+blades*(1-.72*smooth(.49,.86,lean))-.032*smooth(.103,.168,Math.abs(x))-.037*(1-smooth(.055,.195,-y))
        +.221*(excess+Math.sqrt(excess*excess+.00031))
      const dx=reach*((1+.24*sin(x*47))*swing.y+z*swing.w)
      const dz=reach*(.007*swing.x+.48*swing.z-x*swing.w)
      const bx=out.x,by=out.y,bz=out.z
      out.set((x+dx)*girth,(.698-.104*lean)*chest+(.87*y-.154*(z-.126)-.049*side*fall)*head,(gap+dz)*depth).applyMatrix4(fromChest)
      out.set(mix(bx,out.x,k),mix(by,out.y,k),mix(bz,out.z,k))
    }
    return out
  }
  return (time,bend,head,torso,fit)=>{
    swing.set(bend,.009*sin(1.84*time)+.003*sin(3.74*time)+bend*.017*sin(1.48*time),
      .004*sin(2.74*time+.54)+bend*.007*sin(2.31*time),-.031*sin(1.34*time))
    if(!fit){proportions.w=0;return}
    proportions.set(fit.girth,fit.chest,fit.head,fit.girth*(fit.female?1:1.24))
    inv.compose(head.position,head.quaternion,head.scale).invert()
    fromChest.makeRotationFromQuaternion(torso.quaternion).setPosition(torso.position).premultiply(inv)
  }
}
