// SPDX-License-Identifier: MIT
import {Color,Vector3} from 'three'
import {tones} from '../fit.js'
import {smooth,TAU} from '../route.js'

// The close road camera shares a sectioned silhouette with the shirt.
// Remove the shirt's panel seam, diagonal fold and colour creases on bare
// skin. Fit the actual rings so the bone, glove and grip stay registered.
export function armSurface(source,skin){
  const g=source.clone(),{position:p,color:c,uv}=g.attributes
  const tone=new Color(skin)
  const end=uv.count
  const duplicate=[]
  for(let j=0;j<end;){
    let k=j+1
    while(k<end&&uv.getX(k)>0)k++
    const n=k-j-1
    if(n<8||uv.getX(k-1)!==1){g.dispose();return null}
    const y=p.getY(j)
    const skinArea=smooth(-.079,.035,y)*(1-smooth(.816,.883,y))
    if(skinArea>0){
      let width=0,depth=0,bend=0
      for(let i=j;i<k-1;i++){
        const a=TAU*uv.getX(i)
        width+=p.getX(i)*Math.sin(a)
        depth+=p.getZ(i)*Math.cos(a)
        bend+=p.getZ(i)
      }
      width*=2/n
      depth*=2/n
      bend/=n
      const wrist=Math.exp(-(((y-.751)/.133)**2))
      const inside=.5+.5*Math.cos(5.3*y)
      for(let i=j;i<k;i++){
        const a=TAU*uv.getX(i)
        const wrap=Math.sin(a),back=Math.cos(a)
        const tendon=wrist*(.00042*Math.cos(5*a+.26*y)+.00033*Math.cos(3*a-.45*y))
        const soft=1-skinArea
        const warm=(.904+.022*inside-.025*wrap*wrap)*(1-.22*smooth(.77,.883,y))
        p.setXYZ(i,p.getX(i)*soft+skinArea*(width+tendon)*wrap,y,
          p.getZ(i)*soft+skinArea*(bend+(depth+tendon)*back))
        c.setXYZ(i,soft*c.getX(i)+skinArea*warm*tone.r,
          soft*c.getY(i)+skinArea*warm*tone.g*(.982-.023*wrist),
          soft*c.getZ(i)+skinArea*warm*tone.b*(.959-.03*wrist))
      }
    }
    duplicate.push([j,k-1])
    j=k
  }
  g.computeVertexNormals()
  const v=new Vector3(),u=new Vector3(),normal=g.attributes.normal
  for(const [a,b] of duplicate){
    v.fromBufferAttribute(normal,a).add(u.fromBufferAttribute(normal,b)).normalize()
    normal.setXYZ(a,v.x,v.y,v.z)
    normal.setXYZ(b,v.x,v.y,v.z)
  }
  g.computeBoundingSphere()
  return g
}

// Broaden the light-to-shadow transition on skin only. Take the
// directional light after shadowing, so a bridge beam still blocks it.
// Retain the specular contribution and the cuff's standard BRDF.
const scatter=`
  vec3 armNormalKr;
  float armMaskKr;
  void sunOnArm(const in IncidentLight incident,const in vec3 p,const in vec3 n,
      const in vec3 v,const in vec3 cc,const in PhysicalMaterial surface,inout ReflectedLight light){
    RE_Direct_Physical(incident,p,n,v,cc,surface,light);
    float broad=dot(armNormalKr,incident.direction);
    vec3 spread=vec3(.328,.231,.197);
    vec3 diffuse=.5*(broad+sqrt(vec3(broad*broad)+spread*spread))/(1.+.42*spread);
    vec3 delta=diffuse-max(0.,dot(n,incident.direction));
    light.directDiffuse+=armMaskKr*incident.color*BRDF_Lambert(surface.diffuseColor)*delta;
  }
  #undef RE_Direct
  #define RE_Direct sunOnArm
`
function roadSkin(base){
  const mat=base.clone()
  mat.customProgramCacheKey=()=> 'kr-forearm'
  mat.roughness=.612
  mat.onBeforeCompile=shader=>{
    base.onBeforeCompile(shader)
    // Cuff contact, irregular tanning and the change from diffuse skin
    // to ribbed fabric are in pattern space. The procedural atlas is shared.
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+scatter)
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\narmNormalKr=normal;')
      .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      armMaskKr=.879*exposed;
      float wristKr=smoothstep(.765,.888,armCoords.y);
      diffuseColor.rgb*=1.+.194*hair*exposed;
      float bandKr=smoothstep(.886,.897,armCoords.y)*(1.-smoothstep(.944,.971,armCoords.y));
      float widthKr=fwidth(armCoords.x);
      float seamKr=1.-smoothstep(.0024,.009,widthKr);
      float ribKr=.5+.5*cos(armCoords.x*389.5575+armCoords.y*12.);
      float tanKr=.68+.32*sin(3.*a+5.74*t+.24*cos(16.*t));
      float sheenKr=clamp(.49*pores+.32*small+.21*mottle,-.19,.19);
      roughnessFactor+=.043*tanKr+.009*wristKr-.204*exposed*sheenKr;
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.019,.997,.963),tanKr*exposed);
      diffuseColor.rgb*=1.-.306*wristKr*(1.-bandKr)+.28*seamKr*bandKr*ribKr;
    `)
  }
  return mat
}

// Install for a single Korea cockpit draw. Shadow, colour and depth get
// the same object; even a failed draw must restore the original kit.
export class CockpitArms{
  constructor(){this.bound=[]}
  bind(hero){
    if(!hero?.limbs||hero.layer)return
    const src=hero.limbs[0]?.forearm
    if(src?.material?.customProgramCacheKey?.()!=='road-skin')return
    const skin=tones[hero.profile.skin]
    if(!skin)return
    if(src.geometry!==this.source||skin!==this.skin){
      this.geometry?.dispose()
      this.source=src.geometry
      this.skin=skin
      this.geometry=armSurface(src.geometry,skin)
    }
    if(!this.geometry)return
    this.material??=roadSkin(src.material)
    this.base=src.material
    for(const {forearm:o} of hero.limbs){
      if(o.geometry!==this.source||o.material!==this.base)continue
      this.bound.push(o)
      o.geometry=this.geometry
      o.material=this.material
    }
  }
  restore(){
    for(const o of this.bound){
      o.geometry=this.source
      o.material=this.base
    }
    this.bound.length=0
  }
  dispose(){
    this.restore()
    this.geometry?.dispose()
    this.material?.dispose()
    this.geometry=this.material=this.source=this.base=null
  }
}
