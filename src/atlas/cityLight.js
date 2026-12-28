import * as T from 'three'

// The rider's moving shadow covers 68 m, but the west bank can be a
// kilometre away. Reproject a second, sun-aligned depth field for blocks,
// bridges and pavement. Quantise in light space to avoid skiing shadows.
const lightEval=`
uniform mat4 districtVP;
uniform sampler2D districtZ;
uniform float districtTexel;
varying vec3 cityAt;
float lightAt(vec2 st,float d){
  return smoothstep(-.000118,.000061,texture2D(districtZ,st).x-d);
}
float skyGap(){
  vec3 ground=(districtVP*vec4(cityAt,1.)).xyz*.5+.5;
  vec2 origin=ground.xy;
  float margin=max(abs(origin.x-.5),abs(origin.y-.5));
  if(margin>.496)return 1.;
  float z=ground.z-(.048/512.)-.000146-clamp(fwidth(ground.z)*.39,.0,.00179);
  vec2 s=origin/districtTexel-.5;
  vec2 uv=(floor(s)+.5)*districtTexel;
  vec2 f=fract(s);
  float x0=lightAt(uv,z);
  float x1=lightAt(uv+vec2(districtTexel,0.),z);
  float x2=lightAt(uv+vec2(0.,districtTexel),z);
  float x3=lightAt(uv+districtTexel,z);
  float visible=mix(mix(x0,x1,f.x),mix(x2,x3,f.x),f.y);
  return mix(visible,1.,smoothstep(.383,.49,margin));
}
`
const shade=`
  float directGap=skyGap();
  reflectedLight.directDiffuse*=.116+.884*directGap;
  reflectedLight.directSpecular*=.154+.846*directGap;
  reflectedLight.indirectDiffuse*=.741+.259*directGap;
  reflectedLight.indirectSpecular*=.691+.309*directGap;
`
export class CityLight{
  constructor(kit,own){
    const {root,material}=kit
    this.camera=new T.OrthographicCamera(-1920,1920,1260,-1260,5,10800)
    this.camera.layers.set(5)
    // Layer five only contains architecture. Looking down on the same
    // blocks gives a height field for off-screen glazing reflections.
    this.top=new T.OrthographicCamera(-768,768,768,-768,1,769)
    this.top.layers.set(5)
    this.top.up.set(0,0,-1)
    this.roofs=own(new T.WebGLRenderTarget(4,4,{depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}))
    material.defines={...material.defines,REFLECT_BLOCKS:1}
    this.bias=new T.Matrix4()
    this.sun=new T.Vector3()
    this.centre=new T.Vector3(Infinity,0,Infinity)
    this.step={value:1/2048}
    this.target=own(new T.WebGLRenderTarget(4,4,{depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}))
    this.override=own(new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false,depthWrite:true}))
    const done=new Set()
    root.traverse(m=>{
      const mat=m.material
      if(!mat||done.has(mat))return
      if(mat!==material&&!m.geometry.attributes.pavingAxis&&!m.geometry.attributes.verge&&
        !mat.userData?.underWoods&&!m.isInstancedMesh)return
      if(!mat.isMeshStandardMaterial)return
      done.add(mat)
      const previous=mat.onBeforeCompile
      const key=mat.customProgramCacheKey()
      mat.customProgramCacheKey=()=>key+'/district'
      mat.onBeforeCompile=(s,renderer)=>{
        previous.call(mat,s,renderer)
        s.uniforms.districtVP={value:this.bias}
        s.uniforms.districtZ={value:this.target.depthTexture}
        s.uniforms.districtTexel=this.step
        if(mat===material){
          s.uniforms.roofline={value:this.roofs.depthTexture}
          s.uniforms.blockCentre={value:this.centre}
        }
        s.vertexShader='varying vec3 cityAt;\n'+s.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 districtVertex=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            districtVertex=instanceMatrix*districtVertex;
          #endif
          cityAt=(modelMatrix*districtVertex).xyz;
        `)
        s.fragmentShader=lightEval+s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+shade)
      }
    })
  }
  draw(g){
    const {ren,scene,cam,light,level}=g
    const n=level>=2?3072:1536
    const sun=light.sun.value
    const x=Math.round(cam.position.x/192)*192,z=Math.round(cam.position.z/192)*192
    if(this.centre.x===x&&this.centre.z===z&&this.sun.dot(sun)>.99974&&this.target.width===n)return
    const newCell=this.centre.x!==x||this.centre.z!==z||this.target.width!==n
    this.target.setSize(n,n);this.step.value=1/n
    this.sun.copy(sun)
    this.centre.set(x,0,z)
    const camera=this.camera
    camera.position.copy(this.centre).addScaledVector(sun,5000)
    camera.lookAt(this.centre)
    camera.updateMatrixWorld()
    // Stable texel-centred coordinates as the camera advances by one cell.
    const {elements:b}=camera.matrixWorldInverse
    const dx=3840/n,dy=2520/n
    b[12]=Math.round(b[12]/dx)*dx;b[13]=Math.round(b[13]/dy)*dy
    camera.matrixWorld.copy(camera.matrixWorldInverse).invert()
    camera.matrixAutoUpdate=false;camera.matrixWorldAutoUpdate=false
    camera.matrix.copy(camera.matrixWorld)
    this.bias.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const previous=ren.getRenderTarget()
    const override=scene.overrideMaterial,auto=ren.shadowMap.autoUpdate
    try{
      ren.shadowMap.autoUpdate=false
      scene.overrideMaterial=this.override
      if(newCell){
        const count=level>=2?1536:768
        this.roofs.setSize(count,count)
        this.top.position.set(x,769,z)
        this.top.lookAt(this.centre)
        ren.setRenderTarget(this.roofs)
        ren.render(scene,this.top)
      }
      ren.setRenderTarget(this.target)
      ren.render(scene,camera)
    }finally{
      scene.overrideMaterial=override
      ren.shadowMap.autoUpdate=auto
      ren.setRenderTarget(previous)
      camera.matrixAutoUpdate=true;camera.matrixWorldAutoUpdate=true
    }
  }
}
