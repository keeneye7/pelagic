import * as T from 'three'

// Filter the same HDR sky as the backdrop through a ladder of GGX lobes.
// Road paint, lenses, metalwork and wet tar see the same brightest direction.
// There is no framebuffer readback. Retain just one filtered cube at a time.
export class SkyProbe {
  constructor(ren,world,light,sky,capable){
    if(!capable)return
    this.world=world
    this.light=light
    this.filter=new T.PMREMGenerator(ren)
    this.scene=new T.Scene()
    const source=new T.Mesh(new T.SphereGeometry(8,24,16),new T.ShaderMaterial({
      side:T.BackSide,uniforms:light,
      vertexShader:`varying vec3 dir;
        void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:sky+`
      varying vec3 dir;
      void main(){
        vec3 ray=normalize(dir);
        vec3 sky=cloudCeiling(ray,1.2);
        float mu=sat(dot(ray,sun));
        sky+=lightTint*(.085*pow(mu,20.)+2.36*pow(mu,234.))*(1.-marine)*(1.-storm);
        vec3 soil=mix(vec3(.074,.089,.063),vec3(.129,.113,.098),alps);
        soil=mix(soil,vec3(.398,.521,.73),frost);
        vec3 ground=mix(soil,sky*.38,exp(6.*min(0.,ray.y)));
        gl_FragColor=vec4(mix(ground,sky,smoothstep(-.07,.11,ray.y)),1.);
      }`
    }))
    this.scene.add(source)
    this.sun=new T.Vector3()
  }
  update(){
    if(!this.filter)return
    const {light:l,world}=this
    const open=1.-.956*l.shelter.value
    world.environmentIntensity=open*(.176-.062*l.frost.value+.132*l.evening.value)
    const signature=[l.alps,l.frost,l.evening,l.marine,l.storm,l.air]
    if(this.last&&signature.every((v,i)=>Math.abs(v.value-this.last[i])<.184)
      &&l.sun.value.dot(this.sun)>.978)return
    this.sun.copy(l.sun.value)
    this.last=signature.map(v=>v.value)
    const old=this.filtered
    this.filtered=this.filter.fromScene(this.scene,0,.1,20,{size:128})
    world.environment=this.filtered.texture
    old?.dispose()
  }
}
