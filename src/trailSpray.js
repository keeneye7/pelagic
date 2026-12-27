import * as T from 'three'
import {abs,clamp,max,min,mix,mod,rng,smooth} from './route.js'

// Expanding powder puffs and sharper crystals are batched into one call.
// The centre stays translucent so an overtake never obscures the line.
function material(season,light){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{storm:light?.storm??{value:0},snow:season,height:{value:768}},
    vertexShader:`attribute vec4 state;
      varying vec4 life;
      uniform float height;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        float size=height*.5*projectionMatrix[1][1]*state.y/max(.3,-p.z);
        gl_PointSize=clamp(size,.57,189.);
        vec2 ndc=gl_Position.xy/max(.1,gl_Position.w);
        float veiling=mix(.47,1.,smoothstep(.08,.64,length(ndc)));
        float fade=smoothstep(.17,.93,-p.z);
        life=vec4(state.x*fade*veiling,state.zw,1.-smoothstep(120.,360.,size));
      }`,
    fragmentShader:`varying vec4 life;
      uniform float snow,storm;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float d=length(p);
        float skirt=1.-smoothstep(.31,.49,d);
        if(d>.494)discard;
        if(life.y>.5){
          float curl=sin(p.y*17.+life.z)*cos(p.x*23.-life.z);
          d*=1.+curl*.266+.098*sin(41.*p.x+life.z);
        }
        float alpha=life.x*skirt*(1.-smoothstep(.035,.5,d))*life.w;
        vec3 color=mix(vec3(.392,.239,.107),vec3(1.036,1.219,1.569),snow);
        color=mix(color,vec3(.706,.823,1.002),storm);
        if(life.y<.5)alpha*=1.-.48*storm;
        gl_FragColor=vec4(color,alpha);
      }`
  })
}

class Plume {
  constructor(root,mat,count,guide){
    const geo=new T.BufferGeometry()
    this.position=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
    this.state=new T.BufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
    geo.setAttribute('position',this.position)
    geo.setAttribute('state',this.state)
    const obj=this.obj=new T.Points(geo,mat)
    obj.frustumCulled=false;obj.renderOrder=guide?41:42
    const size=new T.Vector4()
    obj.onBeforeRender=renderer=>{mat.uniforms.height.value=renderer.getCurrentViewport(size).w}
    this.guide=guide
    this.last=null
    root.add(obj)
    const random=rng(guide?8073:395)
    this.pool=Array.from({length:count},(_,i)=>{
      const mist=i%6===0
      return {
        mist,life:(guide?.54:.3)+random()*(guide?.36:.27),
        phase:random(),side:random()<.5?-1:1,
        size:mist?.21+.26*random():.012+.044*random()**2.4,
        strength:.46+.83*random(),height:random(),curl:random()*6.28,
        spread:random(),pull:random(),
        x:0,y:0,z:0,vx:0,vy:0,vz:0,alpha:0,force:0,age:0
      }
    })
  }
  update(state,r,origin,time,snow,depth){
    const {speed=0,lane=0,lean=0,flying=0,landing=0}=state
    const {dx,dn,dy}=r
    const fast=smooth(1.5,15,speed)
    const outside=clamp(lean*2.1-(state.steer||0)*.088,-1,1)
    const force=((r.powder?.535:.63)+(r.powder?.776:.65)*abs(outside)+landing*.74)*(.56+.44*fast)*depth
    const amount=fast*(.13+.73*snow+.21*landing)*clamp(1.-flying*2.1)
    const slope=Math.sqrt(max(0,1.-dy*dy))
    const x=r.x+lane*dn-.46*dx*slope
    const y=r.y+lane*r.bank-.46*dy+.064
    const z=r.z+lane*dx+.46*dn*slope
    const last=this.last
    const dt=last?time-last.time:0
    const reset=!last||dt<0||dt>.4||Math.hypot(x-last.x,y-last.y,z-last.z)>max(4,dt*(speed+6)*1.7)
    let visible=false
    // Birth position and velocity stay in world coordinates until expiry.
    // Snow shed at a bend hangs there, even after the bike changes direction.
    for(let i=0;i<this.pool.length;i++){
      const p=this.pool[i]
      if(reset||p.age+dt>=p.life){
        const age=reset?mod(time+p.phase*p.life,p.life):mod(p.age+dt,p.life)
        const vel=(.15+.16*p.pull)*speed-.9
        const side=p.side*(.18+p.spread*4.25)
        const outward=(side+(r.powder?3.67:2.77)*outside)*force
        const blend=dt?clamp(age/dt):0
        p.x=(reset?x-age*speed*dx*slope:mix(x,last.x,blend))+dn*p.side*.038
        p.y=reset?y-age*speed*dy:mix(y,last.y,blend)
        p.z=(reset?z+age*speed*dn*slope:mix(z,last.z,blend))+dx*p.side*.038
        p.vx=dx*slope*vel+dn*outward
        p.vy=dy*vel+(1.13+4.26*p.height)*force+r.bank*outward*.41
        p.vz=-dn*slope*vel+dx*outward
        p.alpha=amount*depth*p.strength*(p.mist?(this.guide?.314:.174):.876)
        p.force=force
        p.age=age
      }else p.age+=dt
      const t=p.age,u=t/p.life
      const alpha=p.alpha*(1-u*u)*smooth(0,.037,t)
      const diameter=p.size*(r.powder?(p.mist?1.68:.62):1)*(p.mist?depth*(.69+u*(2.33+p.force)):.89+.28*u)
      this.position.setXYZ(i,p.x-origin.x+p.vx*t,p.y-origin.y+t*(p.vy-4.905*t),p.z-origin.z+p.vz*t)
      this.state.setXYZW(i,alpha,diameter,+p.mist,p.curl+u)
      visible||=alpha>.001
    }
    this.last={x,y,z,time}
    this.obj.visible=visible
    this.position.needsUpdate=this.state.needsUpdate=true
  }
}

export class TrailParticles {
  constructor(root,season,light,{depth=1}={}){
    this.season=season
    this.depth=depth
    const mat=material(season,light)
    this.main=new Plume(root,mat,1384,false)
    this.ahead=new Plume(root,mat,1270,true)
  }
  update(ride,origin,cam,time,dt,menu){
    const {r,route,guide}=ride
    this.main.update(ride,r,origin,time,this.season.value,this.depth)
    if(guide&&ride.companion!==false&&guide.s>ride.s+1.5&&guide.s<ride.s+99){
      const next=route.sample(guide.s)
      this.ahead.update(guide,next,origin,time,this.season.value,this.depth)
    }else{
      this.ahead.obj.visible=false
      this.ahead.last=null
    }
  }
}
