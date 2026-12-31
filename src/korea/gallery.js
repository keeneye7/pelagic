// SPDX-License-Identifier: MIT
import * as T from 'three'
import {Actor} from './people/actor.js'
import {studioLights} from '../showroom.js'
import {studioExposure} from '../openStudio/lightResponse.js'
import {catalogueLight} from './portraitLight.js'
import {sweepShadow} from '../studioFloor.js'
import {PortraitPrint,supportsSkin} from './print.js'
import {bikes} from './journey.js'
import {clamp} from '../route.js'

const TAU=2*Math.PI
function floor(){
  const geom=new T.PlaneGeometry(65,65)
  geom.rotateX(-Math.PI/2)
  const material=new T.ShaderMaterial({
    uniforms:{walking:{value:false}},
    vertexShader:`varying vec2 xz;
      void main(){ xz=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 xz;
      uniform bool walking;
      void main(){
        vec2 p=xz*(walking?vec2(2.7,2.9):vec2(2.5,.88));
        float d=length(xz);
        float fade=smoothstep(1.5,6.1,d);
        float ring=1.-smoothstep(.002,.009,abs(d-1.28));
        vec3 c=mix(vec3(.29,.39,.405),vec3(.13,.198,.23),fade);
        c+=ring*.14;
        c*=1.-.54*exp(-dot(p,p)*1.87);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geom,material)
  mesh.position.y=-.012
  return mesh
}

// Render the actual three rigs into one context. The scissor and tone
// settings belong to this preview and must not leak into the live compositor.
export class Gallery{
  constructor(g,reduced=false){
    this.g=g
    const scene=this.scene=new T.Scene()
    this.cam=new T.PerspectiveCamera(26,1,.08,24)
    this.angle=1
    this.time=1.78
    this.running=!reduced
    this.actors=[]
    this.dirty=true
    this.lights=studioLights(scene)
    this.lights[0].shadow.mapSize.setScalar(g.level>1?1024:768)
    scene.background=new T.Color(.119,.18,.199)
    this.floor=floor()
    this.sweep=new T.Mesh(new T.PlaneGeometry(14,14),sweepShadow())
    this.sweep.receiveShadow=true
    this.sweep.rotation.x=-Math.PI/2
    this.sweep.position.y=-.009
    scene.add(this.floor,this.sweep)
  }
  show(role,id,custom,compare=false,portrait=false,fitting=false){
    this.compare=compare
    this.portrait=portrait&&!compare
    this.fitting=fitting&&!this.portrait&&!compare
    const roles=compare?bikes:[role]
    this.floor.visible=this.sweep.visible=!this.portrait
    this.lights[0].castShadow=this.g.level>0&&(!this.compare||this.g.level>1)
    while(this.actors.length>roles.length)this.actors.pop().dispose()
    roles.forEach((r,i)=>{
      const actor=this.actors[i]??=new Actor(this.scene,this.g.light)
      actor.set(r,id,this.portrait?{...custom,helmet:'none',visor:'clearView',accessory:'none'}:custom)
    })
    this.dirty=true
  }
  orbit(dx){
    this.angle=((this.angle+dx)%TAU+TAU)%TAU
    this.dirty=true
  }
  frame(now){
    if(document.hidden&&!this.dirty)return
    const diff=this.last===undefined?0:now-this.last
    if(!this.dirty&&(!this.running||diff<(this.compare&&this.g.level<2?50:32)))return
    this.last=now
    if(this.running)this.time+=clamp(diff,0,80)/1000
    this.dirty=false
    const {scene,cam,actors,g}=this,ren=g.ren
    const size=ren.getSize(new T.Vector2())
    const scale=size.y/Math.max(1,g.canvas.clientHeight)
    const vw=ren.getViewport(new T.Vector4()),scissor=ren.getScissor(new T.Vector4())
    const target=ren.getRenderTarget(),test=ren.getScissorTest()
    const {toneMapping,toneMappingExposure,autoClear}=ren
    try{
      ren.toneMapping=T.NeutralToneMapping
      ren.toneMappingExposure=1.02
      ren.info.reset()
      ren.autoClear=true
      ren.setRenderTarget(null)
      ren.setScissorTest(true)
      const n=actors.length
      const film=supportsSkin(ren)&&g.level>0
      this.floor.visible=!this.portrait&&!film
      this.sweep.visible=!this.portrait
      const cols=size.x/size.y>=1.16?n:1
      const rows=n/cols
      for(let i=0;i<n;i++){
        const actor=actors[i]
        actors.forEach(a=>a.root.visible=a===actor)
        const col=i%cols,row=rows-1-Math.floor(i/cols)
        const x=Math.round(size.x*col/cols),y=Math.round(size.y*row/rows)
        const width=Math.round(size.x*(col+1)/cols)-x,height=Math.round(size.y*(row+1)/rows)-y
        ren.setViewport(x,y,width,height)
        ren.setScissor(x,y,width,height)
        const pose=actor.update({time:this.time})
        const {foot,low,fit,city}=actor.person
        this.floor.material.uniforms.walking.value=foot
        const angle=(!this.portrait&&this.angle===.29)?1.15:this.angle,pitch=this.portrait?.022:.128
        cam.aspect=width/height
        const upright=fit.height*.01*(foot?.51:low?.345:city?.485:.448)
        const centre=this.portrait?actor.eyes():new T.Vector3(0,this.compare?fit.height*.00472:
          actor.person.fan?upright+.23:upright,0)
        if(this.portrait)centre.y-=.026
        // Follow the actual animated jersey, even on a recumbent or a
        // standing stroke. Leave helmets, hair and accessories in place.
        const inspect=this.fitting&&!!actor.rig
        if(inspect)actor.rig.torso.localToWorld(centre.set(0,.306,0))
        cam.fov=this.portrait?19:26
        if(low&&!this.portrait&&!inspect)centre.z=.064
        const minWidth=this.compare?2.46:foot?1.15:low?2.64:2.28
        // Off-axis framing keeps both wheels, hair and helmet inside the
        // visible part of the frame without tilting the camera at the feet.
        const strip=(size.y/scale<295?43:61)*scale
        const pad=row===0?Math.min(strip,height*.34):0
        const title=this.compare&&cols>1?Math.min(height*.19,38*scale):0
        const visible=height-title-pad
        const span=this.portrait?Math.max(.380*height/visible,.314/cam.aspect):Math.max(
          (this.compare?fit.height*.01234:upright*2.31+(actor.person.fan?.79:low?.62:.126))*height/visible,
          minWidth/cam.aspect)
        const frame=inspect?Math.max(.779*height/visible,.832/cam.aspect)*fit.height/172:span
        const distance=frame/(2*Math.tan(Math.PI*cam.fov/360))
        cam.position.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),-Math.cos(angle)*Math.cos(pitch))
          .multiplyScalar(distance).add(centre)
        cam.lookAt(centre)
        cam.setViewOffset(width,height,0,(pad-title)*.5,width,height)
        catalogueLight(this.lights,this.portrait,centre)
        actor.rig?.facial?.adapt?.(studioExposure(this.lights[0],this.lights[3]),
          !this.running||g.reduced||diff>450,'gallery')
        if(film&&actor.rig){
          this.print??=new PortraitPrint(cam,ren,g.level>1)
          this.print.render(ren,this,actor,Math.floor(size.x/cols),Math.floor(size.y/rows))
        }else ren.render(scene,cam)
      }
    }finally{
      ren.setRenderTarget(target)
      ren.setViewport(vw)
      ren.setScissor(scissor)
      ren.setScissorTest(test)
      Object.assign(ren,{toneMapping,toneMappingExposure,autoClear})
    }
  }
  dispose(){
    this.actors.forEach(a=>a.dispose())
    this.actors.length=0
    this.print?.dispose()
    this.lights[0].shadow.dispose()
    this.sweep.geometry.dispose()
    this.sweep.material.dispose()
    this.scene.clear()
    this.floor.material.dispose()
    this.floor.geometry.dispose()
  }
}
