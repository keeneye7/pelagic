import * as T from 'three'
import {Powder} from './powderLine.js'
import {SnowField,trackMap,snowMaterial} from './snowField.js'
import {GroundContact} from './traces.js'
import {Valley} from './valley.js'
import {environment} from './atmosphere.js'
import {TrailParticles} from './trailSpray.js'
import {rng,max,min,mix,sin,cos,smooth,damp,clamp} from './route.js'

import {asset as root} from './assets.js'
async function texture(name,linear=false,atlas=false){
  const map=await new T.TextureLoader().loadAsync(root(name))
  if(!linear)map.colorSpace=T.SRGBColorSpace
  if(atlas)map.flipY=false
  else map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=atlas?2:6
  return map
}
async function bytes(file){
  const res=await fetch(root('verbier/'+file))
  if(!res.ok)throw Error('Powder '+file+' '+res.status)
  const data=await res.arrayBuffer()
  const h=new Uint8Array(data,0,2)
  if(h[0]===31&&h[1]===139){
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }
  return data
}

export async function loadPowder(group,art,light){
  const [arcs,terrain,silva,ice,frost]=await Promise.all([
    bytes('arcs.bin'),bytes('valley.bin'),texture('verbier/silva.jpg',true,true),
    texture('art/snow_02_Diffuse.jpg'),texture('art/snow_02_nor_gl.jpg',true)])
  const field=new SnowField(terrain)
  const route=new Powder(arcs,(x,z)=>field.at(x,z))
  return new PowderWorld(group,route,field,{...art,silva,ice,frost},light)
}

function snowfall(light){
  const geo=new T.BufferGeometry()
  const points=new Float32Array(18900),random=rng(48)
  for(let i=0;i<points.length;i++)points[i]=random()
  geo.setAttribute('position',new T.BufferAttribute(points,3))
  const mat=new T.ShaderMaterial({
    uniforms:{storm:light.storm,now:light.now,height:{value:1024}},
    depthWrite:false,transparent:true,
    vertexShader:`
      uniform float now,storm,height;
      varying float alpha;
      varying vec2 flutter;
      void main(){
        float gust=sin(now*.8+position.y*14.);
        float fall=1.19+1.37*position.z;
        vec3 p=position*42.+vec3(now*.766+.38*gust,-fall*now,.32*now+.5*gust);
        p=mod(p-cameraPosition+21.,42.)-21.;
        vec4 mv=viewMatrix*vec4(cameraPosition+p,1.);
        gl_Position=projectionMatrix*mv;
        float dist=length(p);
        float b=.011+.052*position.x*position.z;
        gl_PointSize=clamp(height*projectionMatrix[1][1]*b/max(.25,-mv.z),1.,33.);
        alpha=storm*(1.-smoothstep(9.,20.,dist))*smoothstep(.3,1.46,dist)*(.28+.36*position.x);
        flutter=vec2(gust*.32,.72+.24*position.x);
      }`,
    fragmentShader:`
      varying float alpha;
      varying vec2 flutter;
      void main(){
        vec2 v=gl_PointCoord-.5;
        v.x=(v.x+flutter.x*v.y)*1.76;v.y*=flutter.y;
        gl_FragColor=vec4(.812,.865,.94,alpha*(1.-smoothstep(.093,.51,length(v))));
      }`
  })
  const obj=new T.Points(geo,mat)
  obj.frustumCulled=false;obj.renderOrder=46
  obj.onBeforeRender=renderer=>{mat.uniforms.height.value=renderer.domElement.height}
  return obj
}
const origin={x:0,y:0,z:0}
const v=(...a)=>new T.Vector3(...a)
const at=(r,side,h)=>v(r.x+r.dn*side,r.y+side*r.bank+h,r.z+r.dx*side)

class PowderWorld {
  constructor(group,route,field,art,light){
    this.route=route;this.field=field;this.storm=1.
    this.track=route.arcs.map(trackMap)
    this.contacts=new GroundContact()
    this.uniforms={...this.contacts.uniforms,track:{value:this.track[0]},station:{value:new T.Vector2()},lane:{value:new T.Vector2()}}
    this.valley=new Valley(group,field,art,light,route)
    this.uniforms.footing={value:this.valley.contact.texture}
    field.build(group,snowMaterial(art,light,this.uniforms))
    field.powder(group,art,light,this.uniforms)
    this.spray=new TrailParticles(group,{value:1},light,{depth:1.26,field,crust:art.frost})
    group.add(snowfall(light))
  }
  cyclist(bike,state,r,time,first){
    const offset=state.lane
    const yaw=r.yaw,bank=clamp(.46*Math.atan(r.bank),-.233,.233)
    const frame={...r,yaw,bank}
    const x=r.x+offset*r.dn,z=r.z+offset*r.dx
    frame.y=this.field.at(x,z)-offset*bank-.076
    return this.pose(bike,state,frame,time,first,z)
  }
  pose(bike,state,frame,time,first,z){
    const root=bike.pose(frame,{...state,lean:.82*state.lean},time,0,first)
    root.position.z=z
    return root
  }
  render(engine,ride,dt,menu){
    const {s,r,speed,lane,guide,route}=ride
    const {hero,friend,clock:time,light,cam,reduced}=engine
    const first=engine.pov===1&&!menu,drone=engine.pov===2||menu
    const g=route.sample(guide.s)
    const front=this.cyclist(hero,ride,r,time,first)
    friend.root.visible=engine.companion!==false&&guide.s-s>1.1&&g.line===r.line
    this.cyclist(friend,guide,g,time,false)
    this.storm=!dt||menu?+route.storm:damp(this.storm,+route.storm,2.1,dt)
    const fast=smooth(1,22,speed),motion=reduced?.105:1.
    const roll=motion*clamp((ride.lean+r.bank*.25),-.67,.67)
    const shock=(.018*sin(.84*s)+.009*sin(2.03*s)+.025*sin(.4*s))*fast*motion
    const peek=d=>route.sample(s+clamp(d,-r.progress,r.remaining-.006))
    const look=peek(4.62+speed*.205)
    if(first){
      cam.position.set(.017*sin(ride.crank)*motion,1.426+shock*.69,.079)
        .applyQuaternion(front.quaternion).add(front.position)
      const angle=mix(r.yaw,look.yaw,.49)-ride.steer*.013
      const pitch=mix(r.pitch,look.pitch,.39)-.116+shock*.131
      cam.rotation.set(pitch,angle,roll*.321,'YXZ')
      cam.fov=(cam.aspect>1.26?62.7:68.3)+9.6*fast*motion
    }else{
      const distance=drone?3.42:4.41+fast*.57
      const back=peek(-distance)
      const offset=drone?(menu?(cam.aspect<1?-.91:-1.64):1.87*cos(time*.375)):-roll*.76
      const height=drone?1.58+.119*sin(time*.53):2.21+.29*fast+shock
      cam.position.copy(at(back,lane+offset,height))
      if(r.progress<distance){
        const scale=cos(r.pitch)
        cam.position.addScaledVector(v(r.dx*scale,r.dy,-r.dn*scale),r.progress-distance)
      }
      cam.position.y=max(cam.position.y,this.field.at(cam.position.x,cam.position.z)+.93)
      const sight=at(r,lane+(menu?-.93:0),drone?1.046:1.45)
      if(!menu)sight.lerp(at(look,lane*.41,drone?1.42:1.96),drone?.086:.23)
      cam.lookAt(sight)
      cam.rotateZ(roll*(drone?.099:.237))
      cam.fov=drone?(cam.aspect<1?56:44):60+fast*motion*10.6
    }
    engine.compose(menu)
    // Arc-length stays monotonic through the lift, but snow in the next
    // drainage has a fresh contact history.
    if(this.lastLine!==r.line){
      this.contacts.last.fill(null)
      this.lastLine=r.line
    }
    this.contacts.update(ride)
    const U=this.uniforms
    U.track.value=this.track[r.line]
    U.station.value.set(r.p,friend.root.visible?g.p:-100.)
    U.lane.value.set(lane,guide.lane)
    this.field.range(cam)
    this.valley.update(cam,engine.optics.main.samples)
    this.spray.update(ride,origin,cam,time,dt,menu,friend.root.visible)
    const fade=menu?0:ride.lift
    environment(light,engine.sun,engine.sky,engine.scene,cam,{...r,storm:this.storm,liftFade:fade},time,0,1.)
    engine.optics.render(speed,0,!reduced)
  }
}
