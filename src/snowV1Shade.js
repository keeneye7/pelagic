import * as T from 'three'
import {floor,mod} from './route.js'

// Keep distant ground shadows after the moving 68 m rider shadow map
// has passed them. This static light-space map advances once per 90 m
// block. The sun projection is snapped to a global texel grid so two
// successive windows sample identical rays across the shared region.
export class ParkSun{
  constructor(art,light){
    this.camera=new T.OrthographicCamera(-212,212,212,-212,2,812)
    this.axis=new T.Vector3(-1,.73,-.5).normalize()
    this.camera.position.copy(this.axis)
    this.camera.lookAt(0,0,0);this.camera.updateMatrixWorld()
    this.grid=[
      new T.Vector3().setFromMatrixColumn(this.camera.matrixWorld,0),
      new T.Vector3().setFromMatrixColumn(this.camera.matrixWorld,1)
    ]
    this.depth=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false})
    this.crown=new T.MeshDepthMaterial({map:art.fir,alphaTest:.453,side:T.DoubleSide,colorWrite:false})
    this.crown.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec2 loc=instanceMatrix[3].xz;
        if(vMapUv.x<.21)vMapUv.x+=.2*floor(fract(loc.x*.7321+loc.y*.2183)*4.);
      `)
    }
    this.uniforms={
      parkMatrix:{value:new T.Matrix4()},ridgeDepth:{value:null},
      skyOrigin:{value:new T.Vector3()},parkNow:light.now,
      parkStep:{value:1/1024}
    }
    this.scene=new T.Scene()
    this.scene.matrixWorldAutoUpdate=false
  }
  bake(engine,route,origin,groups){
    const side=[512,768,1024,1280][engine.level],id=floor(origin.s/90)
    if(this.last===id&&this.target?.width===side)return
    if(!this.target||this.target.width!==side){
      this.target?.dispose()
      const depth=new T.DepthTexture(side,side,T.UnsignedIntType)
      depth.minFilter=depth.magFilter=T.LinearFilter
      depth.compareFunction=T.LessEqualCompare
      this.target=new T.WebGLRenderTarget(side,side,{depthTexture:depth,generateMipmaps:false})
      this.uniforms.ridgeDepth.value=depth
      this.uniforms.parkStep.value=1/side
    }
    const p=route.sample(origin.s+66)
    const centre=new T.Vector3(p.x,p.y,p.z)
    const cell=424/side
    for(const dir of this.grid){
      const d=centre.dot(dir)
      centre.addScaledVector(dir,Math.round(d/cell)*cell-d)
    }
    centre.sub(origin)
    const {camera,scene}=this,renderer=engine.ren
    camera.position.copy(centre).addScaledVector(this.axis,402)
    camera.updateMatrixWorld()
    this.uniforms.parkMatrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    this.uniforms.skyOrigin.value.set(mod(origin.x+origin.y/.73,6000),mod(origin.z+.5*origin.y/.73,6000),mod(origin.y,4096))

    // Borrow only world matrices and immutable geometry for this pass.
    // No scene reparenting or duplicate instance buffers are necessary.
    const prev=renderer.getRenderTarget(),clear=renderer.autoClear
    const branches=[]
    try{
      for(const [key,{group}] of groups){
        if(key<id-2||key>id+5)continue
        group.updateMatrixWorld(true)
        for(const object of group.children){
          if(!object.visible||!object.isMesh)continue
          const role=object.userData.solar
          if(role==='fir')branches.push(object)
          else if(role==='rock'||role==='slope')scene.children.push(object)
        }
      }
      renderer.setRenderTarget(this.target)
      renderer.autoClear=true
      scene.overrideMaterial=this.depth
      renderer.render(scene,camera)
      renderer.autoClear=false
      scene.children.length=0
      scene.children.push(...branches)
      scene.overrideMaterial=this.crown
      renderer.render(scene,camera)
      this.last=id
    }finally{
      scene.children.length=0
      scene.overrideMaterial=null
      renderer.autoClear=clear
      renderer.setRenderTarget(prev)
    }
  }
}

const lightVertex=`
  uniform mat4 parkMatrix;
  uniform vec3 skyOrigin;
  uniform float parkNow;
  varying vec4 parkRay;
  // Wave numbers are integers over a 6 km wrap. A floating origin change
  // does not move the broad cloud shadows even after a long ride.
  float parkCloud(vec3 p){
    vec2 anchor=p.xz+p.y*vec2(1.369863,.684932)+skyOrigin.xy;
    vec2 q=(anchor+parkNow*vec2(-4.236,1.47))*.001047197551;
    float level=sin(dot(q,vec2(15.,8.)))+.88*cos(dot(q,vec2(-7.,18.)))+
      .65*sin(dot(q,vec2(29.,-24.)))+.386*cos(dot(q,vec2(-44.,-23.)));
    return smoothstep(-1.323,1.453,level);
  }
`
const lightFragment=`
  varying vec4 parkRay;
  uniform highp sampler2DShadow ridgeDepth;
  uniform float parkStep;
  float parkShelter(){
    vec2 box=abs(parkRay.xy-.5);
    float activeSun=1.-smoothstep(.404,.494,max(box.x,box.y));
    // Ignore near coplanar terrain. The high-resolution moving rider
    // map still supplies contact and fine branches under the lens.
    vec3 p=parkRay.xyz;
    p.z-=.000526+min(.0034,.251*fwidth(p.z));
    float t=texture(ridgeDepth,p+vec3(.59,.33,.0)*parkStep);
    t+=texture(ridgeDepth,p+vec3(-.515,.363,.0)*parkStep);
    t+=texture(ridgeDepth,p+vec3(.0,-.569,.0)*parkStep);
    return (1.-.333333*t)*activeSun;
  }
`

export function parkLight(shader,sun){
  Object.assign(shader.uniforms,sun.uniforms)
  shader.vertexShader=lightVertex+shader.vertexShader.replace('#include <project_vertex>',`
    vec4 meadow=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      meadow=instanceMatrix*meadow;
    #endif
    meadow=modelMatrix*meadow;
    parkRay=vec4((parkMatrix*meadow).xyz*.5+.5,parkCloud(meadow.xyz));
    #include <project_vertex>
  `)
  shader.fragmentShader=lightFragment+shader.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    float shadeW=parkShelter();
    float sunW=mix(.617,1.114,parkRay.w);
    float directW=sunW*(1.-.919*shadeW);
    reflectedLight.directDiffuse*=directW;
    reflectedLight.directSpecular*=directW;
    reflectedLight.indirectDiffuse*=mix(.884,1.061,parkRay.w)*(1.-.105*shadeW);
  `)
}
