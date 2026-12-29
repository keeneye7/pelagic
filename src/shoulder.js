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

function fitShader(material,uniforms,colour){
  const setup=material.onBeforeCompile
  material.customProgramCacheKey=()=>'loose-hair-'+(colour?'fibre':'shadow')+'-1'
  material.onBeforeCompile=(s,renderer)=>{
    setup.call(material,s,renderer)
    Object.assign(s.uniforms,uniforms)
    s.vertexShader=drapeVertex+s.vertexShader.replace('#include <morphtarget_vertex>',`
      if(gl_VertexID>=frontStart && position.y<-.06 && proportions.w>0.){
        transformed=collarLock(position);
        ${colour?`
          vec3 dt=tangentHair*.0027;
          vec3 along=collarLock(position+dt)-collarLock(position-dt);
          flow=normalMatrix*(along*inversesqrt(max(1.e-10,dot(along,along))));
        `:''}
      }
      transformed+=breeze(position);
    `)
  }
  return material
}

export function drape(mesh,edge){
  const proportions=new T.Vector4(1,1,1,0),swing=new T.Vector4(0,0,0,0)
  const fromChest=new T.Matrix4(),inv=new T.Matrix4()
  const fields={proportions:{value:proportions},swing:{value:swing},fromChest:{value:fromChest},frontStart:{value:edge}}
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
      const surface=.024+.127*smooth(.167,.354,current)-.019*smooth(.356,.479,current)
      const lay=surface+.008-.045*smooth(.064,.138,x)
      const dz=-z+.32*swing.x*current-lay
      const d=lay+.215*(dz+Math.sqrt(dz*dz+.00018))+.0083*sin(57*y+31*x)
      const lane=.007*(1.-smooth(.204,.363,current))
      out.set((x-lane-.041*swing.x)*girth,.713*chest+y*head,-d*depth-.007).applyMatrix4(fromChest)
      out.set(mix(x,out.x,k),mix(y,out.y,k),mix(z,out.z,k))
    }
    const reach=smooth(.033,.451,-y),taper=smooth(.058,.287,-y)
    const outer=smooth(-.045,.079,z),upright=1-outer
    out.x+=-.017*taper*upright*swing.x+reach*(1+.24*sin(x*47))*swing.y+z*taper*swing.w
    out.y+=(.084*reach*outer-.019*reach*upright)*swing.x
    out.z+=((.165*reach+.012*taper)*outer-.037*upright*taper)*swing.x+taper*((outer-.48)*1.58*swing.z-x*swing.w)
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
