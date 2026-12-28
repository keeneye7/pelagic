import * as T from 'three'

// The rider's PCF shadow ends at tens of metres. Beyond it use the integrated
// footprint of each stand, including the light occluded under its roots. The
// footprint grid only follows the rider every 96 metres, in whole texels.
const vertex=`
attribute vec4 crown;
attribute vec3 shade;
uniform vec2 centre;
uniform vec3 lamp;
varying vec2 pos;
varying vec3 strength;
void main(){
  vec2 sun=normalize(lamp.xz);
  vec2 across=vec2(sun.y,-sun.x);
  float root=shade.x;
  float projected=crown.z*min(4.32,.748/max(.083,lamp.y));
  vec2 extent=mix(vec2(max(crown.w,1.32),crown.w+projected*.56),vec2(crown.w*1.46),root);
  vec2 axis=crown.xy-sun*projected*.569*(1.-root);
  vec2 q=axis+across*position.x*extent.x+sun*position.y*extent.y;
  pos=position.xy;
  strength=shade;
  gl_Position=vec4((q-centre)/288.,0.,1.);
}
`
const fragment=`
varying vec2 pos;
varying vec3 strength;
void main(){
  vec2 uv=pos;
  float r=dot(uv,uv);
  float broad=(1.-smoothstep(.13,.991,r))*.37+.63*exp(-4.*r);
  float root=exp(-51.*r);
  float glass=1.-smoothstep(.15,.91,r+.063*sin(16.*uv.y+9.*uv.x));
  gl_FragColor=vec4(strength.x*strength.y*(.671*broad+.48*root),
    (1.-strength.x)*strength.y*glass,strength.z*broad,0.);
}
`
export class Footprints{
  constructor(kit,art,own){
    this.U=kit.U
    this.centre=new T.Vector2(Infinity,Infinity)
    this.sun=new T.Vector3()
    this.scene=new T.Scene()
    this.camera=new T.Camera()
    const map=this.target=own(new T.WebGLRenderTarget(1152,1152,{depthBuffer:false}))
    const stamps=[],values=[]
    function stamp(x,z,h,r,k=.67){
      stamps.push(x,z,h,r,x,z,h,r)
      values.push(1,k,.371*k,0,k,0)
    }
    for(const mesh of kit.root.children){
      if(!mesh.isInstancedMesh||!mesh.count||!mesh.instanceColor||!mesh.material.map)continue
      const pine=mesh.material.map===art.fir
      if(!pine&&mesh.material.map!==art.canopy)continue
      const m=mesh.instanceMatrix.array
      for(let j=0;j<mesh.count;j++){
        const q=j*16,height=m[q+5]
        if(height<1.1)continue
        const size=Math.hypot(m[q],m[q+2])
        stamp(m[q+12],m[q+14],height,size*(pine?.244:.416),.756)
      }
    }
    for(const [x,z,h,r,strength] of kit.contacts||[])stamp(x,z,h,r,strength)
    const mat=new T.ShaderMaterial({uniforms:{centre:{value:this.centre},lamp:{value:this.sun}},
      transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,premultipliedAlpha:true,
      vertexShader:vertex,fragmentShader:fragment})
    const plane=own(new T.PlaneGeometry(2,2))
    const geo=own(new T.InstancedBufferGeometry())
    geo.index=plane.index;geo.attributes.position=plane.attributes.position
    geo.setAttribute('crown',new T.InstancedBufferAttribute(new Float32Array(stamps),4))
    geo.setAttribute('shade',new T.InstancedBufferAttribute(new Float32Array(values),3))
    geo.instanceCount=stamps.length/4
    const mesh=new T.Mesh(geo,own(mat))
    mesh.frustumCulled=false;this.scene.add(mesh)
    this.scene.background=new T.Color(0)
    const applied=new Set()
    kit.root.traverse(m=>{
      const mat=m.material
      if(!(m.geometry?.attributes.verge||m.geometry?.attributes.pavingAxis||mat?.userData?.underWoods)||applied.has(mat))return
      applied.add(mat)
      const before=mat.onBeforeCompile
      const key=mat.customProgramCacheKey()
      mat.customProgramCacheKey=()=>key+'/wood-cover'
      mat.onBeforeCompile=(s,ren)=>{
        before.call(mat,s,ren)
        s.uniforms.dapple={value:map.texture}
        s.uniforms.standOrigin={value:this.centre}
        const uniform='varying vec2 stemCoords;\n'
        s.vertexShader=uniform+s.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 stampP=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            stampP=instanceMatrix*stampP;
          #endif
          stemCoords=(modelMatrix*stampP).xz;
        `)
        s.fragmentShader=uniform+'uniform sampler2D dapple;uniform vec2 standOrigin;\n'+s.fragmentShader
          .replace('#include <opaque_fragment>',`
            float treeDist=distance(cameraPosition.xz,stemCoords);
            vec3 standShade=texture2D(dapple,.5+(stemCoords-standOrigin)/576.).rgb;
            standShade*=1.-smoothstep(142.,225.,treeDist);
            float farShade=.136+.864*smoothstep(17.,46.,treeDist);
            outgoingLight*=1.-vec3(.64,.61,.542)*standShade.r;
            outgoingLight*=1.-vec3(.693,.644,.583)*standShade.g*farShade;
            #include <opaque_fragment>
          `)
      }
    })
  }
  draw(g){
    const {x,z}=g.cam.position
    const sx=96*Math.round(x/96),sz=96*Math.round(z/96)
    if(this.centre.x===sx&&this.centre.y===sz&&this.sun.dot(this.U.sun.value)>.9992)return
    this.centre.set(sx,sz)
    this.sun.copy(this.U.sun.value)
    const previous=g.ren.getRenderTarget()
    try{
      g.ren.setRenderTarget(this.target)
      g.ren.render(this.scene,this.camera)
    }finally{g.ren.setRenderTarget(previous)}
  }
}
