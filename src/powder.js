import * as T from 'three'
import {Powder} from './powderLine.js'
import {SnowField,trackMap,snowMaterial} from './snowField.js'
import {GroundContact} from './traces.js'
import {Valley} from './valley.js'
import {environment} from './atmosphere.js'
import {TrailParticles,sprayPrints} from './trailSpray.js'
import {snowMaps,skyExposure,exposureMap} from './snowV1Light.js'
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
import {binaryAsset} from './binary.js'
const bytes=file=>binaryAsset('verbier/'+file)

export async function loadPowder(group,art,light){
  const [arcs,terrain,silva,ice,frost,coating,prelit]=await Promise.all([
    bytes('arcs.bin'),bytes('valley.bin'),texture('verbier/silva.jpg',true,true),
    texture('art/snow_02_Diffuse.jpg'),texture('art/snow_02_nor_gl.jpg',true),snowMaps(),
    import.meta.env?.MODE==='ipad'?bytes('exposure.bin'):null])
  const field=new SnowField(terrain)
  const route=new Powder(arcs,(x,z)=>field.at(x,z))
  return new PowderWorld(group,route,field,{...art,silva,ice,frost,...coating,reliefLight:prelit?exposureMap(new Uint8Array(prelit),field):skyExposure(field)},light)
}

function snowfall(light){
  const geo=new T.BufferGeometry()
  const points=new Float32Array(18900),random=rng(48)
  for(let i=0;i<points.length;i++)points[i]=random()
  geo.setAttribute('position',new T.BufferAttribute(points,3))
  const mat=new T.ShaderMaterial({
    uniforms:{storm:light.storm,now:light.now,height:{value:1024},speed:{value:0},tangent:light.tangent},
    depthWrite:false,transparent:true,
    vertexShader:`
      uniform float now,storm,height,speed;
      uniform vec3 tangent;
      varying float alpha;
      varying vec3 flutter;
      void main(){
        float gust=sin(now*.8+position.y*14.);
        float fall=1.19+1.37*position.z;
        vec3 p=position*42.+vec3(now*.766+.38*gust,-fall*now,.32*now+.5*gust);
        p=mod(p-cameraPosition+21.,42.)-21.;
        vec4 mv=viewMatrix*vec4(cameraPosition+p,1.);
        gl_Position=projectionMatrix*mv;
        float dist=length(p);
        // Resolve the relative motion into the lens plane. Snow moving
        // past the helmet stretches outwards, even through a fast lean.
        vec3 wind=vec3(.766+gust*.26,-fall,.32)-tangent*speed;
        vec3 drift=mat3(viewMatrix)*wind;
        vec2 travel=drift.xy+mv.xy*drift.z/max(.2,-mv.z);
        float blur=min(.131,length(travel)*.0057);
        float size=.006+.024*position.x*position.z;
        float live=size+.69*blur;
        gl_PointSize=clamp(height*.5*projectionMatrix[1][1]*live/max(.25,-mv.z),1.,43.);
        alpha=storm*(1.-smoothstep(9.,20.,dist))*smoothstep(.4,1.63,dist);
        alpha*=(.341+.414*position.x)*sqrt(size/live);
        flutter=vec3(normalize(travel*vec2(1.,-1.)+vec2(.001,.021)),min(5.1,live/size));
      }`,
    fragmentShader:`
      varying float alpha;
      varying vec3 flutter;
      void main(){
        vec2 p=gl_PointCoord-.5;
        vec2 v=vec2(dot(p,flutter.xy),dot(p,vec2(-flutter.y,flutter.x))*flutter.z);
        gl_FragColor=vec4(.817,.881,.964,alpha*(1.-smoothstep(.071,.496,length(v))));
      }`
  })
  const obj=new T.Points(geo,mat)
  obj.frustumCulled=false;obj.renderOrder=46
  obj.onBeforeRender=renderer=>{mat.uniforms.height.value=renderer.domElement.height}
  return obj
}
// Sparse lee-side wisps. Each one follows a surveyed tangent plane on
// the exposed flank of the run. Wind keeps moving while the bike stops.
function spindrift(route,field,map,light){
  const random=rng(2846),points=[],shapes=[]
  for(const line of route.arcs){
    for(let i=4;i<line.size;i+=6){
      const r=route.sample(line.start+i)
      if(random()>.21+.76*smooth(-64,322,r.y))continue
      const side=(random()<.5?-1:1)*(3.87+random()**1.4*26)
      const x=r.x+side*r.dn,z=r.z+side*r.dx,y=field.at(x,z)
      const gx=(field.at(x+2,z)-field.at(x-2,z))*.25
      const gz=(field.at(x,z+2)-field.at(x,z-2))*.25
      const span=9.4+random()*17.4
      points.push(x,y+.117*span,z)
      shapes.push(gx,gz,random(),span)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('flurry',new T.Float32BufferAttribute(shapes,4))
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{snowMist:{value:map},now:light.now,storm:light.storm,height:{value:1}},
    vertexShader:`
      attribute vec4 flurry;
      uniform float now,height,storm;
      varying vec4 veil;
      varying vec2 flow;
      void main(){
        float phase=flurry.z;
        float loop=fract(phase+now*(.064+.031*phase));
        float gust=sin(3.14159265*loop);
        float span=flurry.w;
        vec2 shift=(loop-.5)*vec2(.58,-.17)*span;
        vec3 centre=position+vec3(shift.x,dot(flurry.xy,shift),shift.y);
        vec4 eye=viewMatrix*vec4(centre,1.);
        vec3 slope=mat3(viewMatrix)*vec3(-flurry.x,1.,-flurry.y);
        float d=length(eye.xyz);
        float t=gust*gust*smoothstep(14.,39.,d)*(1.-smoothstep(98.,211.,d));
        float density=t*(.46+.54*storm)*(.076+.126*phase);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(.5*height*projectionMatrix[1][1]*span/max(.5,-eye.z),2.,284.);
        if(density<.002)gl_Position=vec4(2.,2.,2.,1.);
        veil=vec4(slope.x,-slope.y,.117,density);
        flow=vec2(phase*6.2-loop*.38,loop*.17+phase);
      }`,
    fragmentShader:`
      uniform sampler2D snowMist;
      varying vec4 veil;
      varying vec2 flow;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float h=dot(veil.xy,p)+veil.z;
        vec3 fine=texture2D(snowMist,flow+vec2(p.x*.432,h*.586)).rgb;
        float roll=(fine.g-.43)*.087;
        float skirt=(1.-smoothstep(.154,.491,length(p)))*smoothstep(.061,.117,h);
        float edge=1.-smoothstep(.103,.279,h+roll);
        float plume=skirt*edge*(.27+.92*fine.r+.26*fine.b);
        gl_FragColor=vec4(.827,.908,1.056,veil.w*plume);
      }`
  })
  const obj=new T.Points(geo,mat)
  obj.frustumCulled=false;obj.renderOrder=37
  obj.onBeforeRender=renderer=>{mat.uniforms.height.value=renderer.domElement.height}
  return obj
}

const origin={x:0,y:0,z:0}
const v=(...a)=>new T.Vector3(...a)
const at=(r,side,h)=>v(r.x+r.dn*side,r.y+side*r.bank+h,r.z+r.dx*side)

class PowderWorld {
  constructor(group,route,field,art,light){
    this.route=route;this.field=field;this.storm=1.
    this.maps=[art.silva,art.reliefLight,art.ice,art.frost,art.sastrugi,art.plume]
    this.track=route.arcs.map(trackMap)
    this.contacts=new GroundContact()
    this.uniforms={...this.contacts.uniforms,track:{value:this.track[0]},station:{value:new T.Vector2()},lane:{value:new T.Vector2()}}
    this.valley=new Valley(group,field,art,light,route)
    this.uniforms.footing={value:this.valley.contact.texture}
    this.uniforms.sprayCentres=sprayPrints()
    field.build(group,snowMaterial(art,light,this.uniforms))
    field.powder(group,art,light,this.uniforms)
    this.spray=new TrailParticles(group,{value:1},light,{depth:1.26,field,
      crust:art.plume,sky:art.reliefLight,foot:this.valley.contact.texture,centres:this.uniforms.sprayCentres})
    this.flakes=snowfall(light)
    group.add(this.flakes,spindrift(route,field,art.plume,light))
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
    friend.root.visible=ride.formation?.line||ride.networkRide?engine.showMate(ride):engine.companion!==false&&guide.s-s>1.1&&g.line===r.line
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
    engine.compose(menu,ride)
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
    this.flakes.visible=this.storm>.002
    this.flakes.material.uniforms.speed.value=reduced?0:speed
    this.field.range(cam)
    this.valley.update(cam,engine.optics.main.samples,engine.level)
    this.spray.update(ride,origin,cam,time,dt,menu,friend.root.visible,!reduced)
    const fade=menu?0:ride.lift
    environment(light,engine.sun,engine.sky,engine.scene,cam,{...r,storm:this.storm,liftFade:fade},time,0,1.)
    engine.optics.render(speed,0,!reduced)
  }
}
