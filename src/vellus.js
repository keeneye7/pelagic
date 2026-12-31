import * as T from 'three'
import {rng,smooth} from './route.js'
import {browGuide,browMaterial} from './brows.js'
import {portraitSurface} from './portraitSurface.js'
import {headForm,tints} from './fit.js'
import {timing} from './portraitMotion.js'

// Sparse, deterministic surface sampling for the portrait lens. The visible
// scatter is strongest along the silhouette, including just beyond the edge
// of the mesh. Do not scatter points over holes, exposed eyeballs or lips.
export function samplesFor(geometry,seed,eyebrows=null){
  const {position,normal,cosmetics}=geometry.attributes
  const indices=geometry.index.array
  const changes=geometry.morphAttributes.position||[]
  const noise=rng(18327+seed*4099)
  const roots=[],angles=[],traits=[],offsets=[[],[],[]]
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone(),p=a.clone()
  const triangle=new T.Triangle(a,b,c)
  for(let l=0;l<indices.length;l+=3){
    const i=indices[l],j=indices[l+1],k=indices[l+2]
    if(eyebrows&&(position.getY(i)<0||Math.abs(position.getX(i))>.068))continue
    if(position.getZ(i)>-.014||position.getY(i)>(eyebrows?.076:.061)||position.getY(i)<-.119)continue
    if(cosmetics.getX(i)!==0||cosmetics.getY(i)!==0)continue
    a.fromBufferAttribute(position,i);b.fromBufferAttribute(position,j);c.fromBufferAttribute(position,k)
    triangle.getMidpoint(p)
    const x=Math.abs(p.x),y=p.y
    const chin=smooth(-.077,-.089,y)*smooth(-.116,-.103,y)
    const cheek=smooth(.021,.046,x)*smooth(-.007,-.021,y)*smooth(-.099,-.073,y)
    const temple=smooth(.044,.062,x)*smooth(-.058,-.016,y)*smooth(.056,.031,y)
    const fore=smooth(.019,.036,y)*smooth(.057,.047,y)
    const mask=eyebrows?1:Math.min(1,cheek+temple+chin+.37*fore)
    if(!mask)continue
    const number=Math.floor(triangle.getArea()*(eyebrows?2180000:578000)*mask+noise())
    for(let q=0;q<number;q++){
      const u=Math.sqrt(noise()),v=noise(),wa=1-u,wb=u*(1-v),wc=u*v
      const sample=(data,ix,size=3)=>data[size*i+ix]*wa+data[size*j+ix]*wb+data[size*k+ix]*wc
      p.copy(a).multiplyScalar(wa).addScaledVector(b,wb).addScaledVector(c,wc)
      n.set(sample(normal.array,0),sample(normal.array,1),sample(normal.array,2)).normalize()
      if(n.z>.62||n.y>.78||n.lengthSq()<.9)continue
      if(eyebrows){
        if(n.z>-.36)continue
        const row=browGuide(eyebrows,p,sample,geometry.attributes.uv,cosmetics,noise)
        if(!row)continue
        traits.push(...row)
      }else{
        const length=(.00042+noise()**1.48*.00148)*(1.+.24*temple-.216*fore)
        traits.push(length,.36+noise()*.67,noise()-.5,.38+.57*noise())
      }
      roots.push(p.x,p.y,p.z)
      angles.push(n.x,n.y,n.z)
      for(let h=0;h<3;h++){
        const d=changes[h]?.array
        if(d)offsets[h].push(sample(d,0),sample(d,1),sample(d,2))
        else offsets[h].push(0,0,0)
      }
    }
  }
  const geo=new T.InstancedBufferGeometry()
  const instance=(name,data,n=3)=>geo.setAttribute(name,new T.InstancedBufferAttribute(Float32Array.from(data),n))
  const points=[],triangles=[],segments=eyebrows?4:1
  for(let i=0;i<=segments;i++){
    points.push(-1,i/segments,0,1,i/segments,0)
    const j=i*2
    if(i)triangles.push(j-2,j-1,j,j-1,j+1,j)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setIndex(triangles)
  instance('anchorPoint',roots)
  instance('follicleNormal',angles)
  instance('trait',traits,4)
  offsets.forEach((field,i)=>instance('movement'+i,field))
  geo.instanceCount=roots.length/3
  return geo
}

// One analytic pixel footprint per fibre. Preserve the destination alpha,
// which carries the light field used by the skin transfer pass.
function scattering(){
  const uniforms={
    height:{value:1},light:{value:new T.Vector3()},kick:{value:new T.Vector3()},load:{value:new T.Vector3()}
  }
  return new T.ShaderMaterial({uniforms,transparent:true,side:T.DoubleSide,forceSinglePass:true,
    blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,
    vertexShader:`
      uniform float height;
      uniform vec3 load,light,kick;
      attribute vec3 anchorPoint,follicleNormal,movement0,movement1,movement2;
      attribute vec4 trait;
      varying vec2 fibre;
      varying float coverage;
      void main(){
        vec3 p=anchorPoint+load.x*movement0+load.y*movement1+load.z*movement2;
        vec3 n=follicleNormal;
        vec3 comb=vec3(.34*sign(p.x)+trait.z,-.8,.29+.73*trait.z);
        vec3 axis=normalize(comb-n*dot(n,comb)+n*trait.y);
        vec4 start=modelViewMatrix*vec4(p,1.);
        vec3 ray=normalize(-start.xyz);
        vec3 normalEye=normalize(normalMatrix*n);
        float contour=dot(normalEye,ray);
        float grazing=1.-smoothstep(.0,.34,abs(contour));
        vec3 worldRay=normalize(cameraPosition-(modelMatrix*vec4(p,1.)).xyz);
        vec3 worldNormal=normalize(mat3(modelMatrix)*n);
        float sun=max(0.,dot(worldNormal,light))*max(.16,-dot(worldRay,light));
        float rim=max(0.,dot(worldNormal,kick))*max(.17,-dot(worldRay,kick));
        float glimmer=.16+sun*1.71+rim;
        vec3 combEye=mat3(modelViewMatrix)*(axis*trait.x);
        vec2 dir=combEye.xy-ray.xy*combEye.z/ray.z;
        float span=length(dir);
        float scale=height*.5*projectionMatrix[1][1]/max(.02,-start.z);
        float spread=max(.000014,.72/scale);
        vec2 side=vec2(dir.y,-dir.x)/max(span,.000001);
        start.xyz+=combEye*position.y;
        start.xy+=side*position.x*spread;
        gl_Position=projectionMatrix*start;
        fibre=position.xy;
        coverage=trait.w*glimmer*grazing*smoothstep(-.17,-.02,contour)
          *smoothstep(.32,1.68,span*scale)*min(.47,.000061/spread);
      }
    `,
    fragmentShader:`
      varying vec2 fibre;
      varying float coverage;
      void main(){
        float taper=smoothstep(.0,.062,fibre.y)*(1.-smoothstep(.112,1.,fibre.y));
        float strength=coverage*(1.-abs(fibre.x))*taper;
        gl_FragColor=vec4(1.29,1.131,.927,min(.37,strength));
      }
    `})
}

export class PortraitDown {
  place(hero,lights,height){
    const {face}=hero.facial
    const shape=headForm.map(k=>hero.profile[k]??0).join('/')
    if(face!==this.face||shape!==this.shape){
      this.high?.geometry.dispose()
      // First light must not decide which triangles get split or where
      // individual hairs grow. sync() applies the real pose before drawing.
      const build=()=>portraitSurface(face.geometry)
      this.high=hero.facial.atRest?hero.facial.atRest(build):build()
      const geometry=samplesFor(this.high.geometry,timing(hero.profile))
      this.mesh?.geometry.dispose()
      const material=this.mesh?.material||scattering()
      this.mesh=new T.Mesh(geometry,material)
      this.mesh.name='Portrait · vellus'
      this.mesh.frustumCulled=false
      this.mesh.renderOrder=4
      this.brows?.geometry.dispose()
      const hairs=samplesFor(this.high.geometry,timing(hero.profile),hero.profile)
      this.brows=new T.Mesh(hairs,this.brows?.material||browMaterial(material.uniforms))
      this.brows.name='Portrait · brows'
      this.brows.frustumCulled=false
      this.brows.renderOrder=5
      this.mesh.add(this.brows)
      this.face=face;this.shape=shape
    }
    this.high.sync()
    this.brows.material.uniforms.rootTone.value.setHex(tints[hero.profile.tint])
    const {load,light,kick,height:h}=this.mesh.material.uniforms
    const m=face.morphTargetInfluences
    load.value.set(m?.[0]||0,m?.[1]||0,m?.[2]||0)
    light.value.subVectors(lights[0].position,lights[0].target.position).normalize()
    kick.value.subVectors(lights[1].position,lights[1].target.position).normalize()
    h.value=height
    face.add(this.mesh)
    return this.mesh
  }
  dispose(){
    this.mesh?.geometry.dispose()
    this.mesh?.material.dispose()
    this.brows?.geometry.dispose()
    this.brows?.material.dispose()
    this.high?.geometry.dispose()
    this.high=this.brows=this.mesh=this.face=null
  }
}
