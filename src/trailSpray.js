import * as T from 'three'
import {surveyUV} from './snowV1Light.js'
import {abs,clamp,max,min,mix,mod,rng,smooth} from './route.js'

// Three short age bands per wheel approximate the diffuse footprint of
// the airborne cloud. Their centres follow the actual emitted parcels.
export function sprayPrints(){
  return {value:Array.from({length:6},()=>new T.Vector4(0,0,0,0))}
}
export const sprayShadow=`
  uniform vec4 sprayCentres[6];
  float powderShade(vec2 receiver){
    float amount=0.;
    for(int i=0;i<6;i++){
      vec4 lamp=sprayCentres[i];
      vec2 d=receiver-lamp.xy;
      float edge=max(0.,1.-dot(d,d)*lamp.z);
      amount+=lamp.w*edge*edge;
    }
    return min(.214,amount);
  }
`

// Expanding powder puffs and sharper crystals are batched into one call.
// The centre stays translucent so an overtake never obscures the line.
function material(season,light,crust,sky,foot,park){
  const defines=crust?{FINE_POWDER:1}:{}
  const uniforms={storm:light?.storm??{value:0},snow:season,height:{value:768},
    crust:{value:crust},slip:{value:new T.Vector4()},sprayTime:light?.now??{value:0}}
  if(sky&&foot){
    defines.SURVEY=1
    uniforms.spraySky={value:sky};uniforms.sprayBank={value:foot}
  }
  if(park){defines.PARK=1;Object.assign(uniforms,park.uniforms)}
  return new T.ShaderMaterial({
    defines,transparent:true,depthWrite:false,uniforms,
    vertexShader:`attribute vec4 state;
      attribute vec3 velocity;
      varying vec4 life,flight;
      uniform vec4 slip;
      uniform float sprayTime;
      #ifdef SURVEY
        uniform sampler2D spraySky,sprayBank;
        ${surveyUV}
      #endif
      #ifdef PARK
        uniform mat4 parkMatrix;
        uniform highp sampler2DShadow ridgeDepth;
      #endif
      #ifdef FINE_POWDER
        attribute vec4 clearance;
        varying vec4 floorLine;
      #endif
      uniform float height;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        // Exposure time is bounded in world seconds. Individual grains
        // streak along their motion relative to the moving lens.
        vec3 relative=mat3(viewMatrix)*(velocity-slip.xyz);
        vec2 drift=relative.xy+p.xy*relative.z/max(.26,-p.z);
        float tail=state.z>.5?0.:min(.118,length(drift)*slip.w);
        float extent=state.y+tail;
        float size=height*.5*projectionMatrix[1][1]*extent/max(.3,-p.z);
        float key=1.;
        #ifdef SURVEY
          vec3 sky=textureLod(spraySky,skyUV(position.xz),0.).rgb;
          float shade=textureLod(sprayBank,localUV(position.xz),0.).g;
          key=sky.r*(1.-.814*shade)*(.721+.379*cloudLight(position,sprayTime));
        #endif
        #ifdef PARK
          vec3 sunRay=(parkMatrix*vec4(position,1.)).xyz*.5+.5;
          key=texture(ridgeDepth,sunRay-vec3(.0,.0,.00059));
        #endif
        flight=vec4(normalize(drift*vec2(1.,-1.)+vec2(.001,-.017)),
          clamp(extent/max(state.y,.005),1.,4.16),key);
        float viewport=clamp(height/876.,.625,1.83);
        gl_PointSize=clamp(size,.57,min(252.,197.*viewport));
        #ifdef FINE_POWDER
          // Project the local snow plane onto the billboard. The contact
          // fades *before* the hardware depth test cuts off a straight edge.
          vec3 plane=mat3(viewMatrix)*vec3(-clearance.y,1.,-clearance.z);
          float span=state.y*gl_PointSize/max(size,.001);
          floorLine=vec4(plane.x,-plane.y,clearance.x/max(.009,span),clearance.w);
        #endif
        vec2 ndc=gl_Position.xy/max(.1,gl_Position.w);
        float veiling=mix(.47,1.,smoothstep(.08,.64,length(ndc)));
        #ifdef FINE_POWDER
          // Keep a sightline through the heart of a turn. Retain the
          // density of snow blowing across the bars and into the margins.
          veiling*=.782+.218*smoothstep(.105,.521,length(ndc));
        #endif
        float fade=smoothstep(.17,.93,-p.z);
        life=vec4(state.x*fade*veiling*inversesqrt(flight.z),state.zw,1.-smoothstep(124.,352.,size/viewport));
      }`,
    fragmentShader:`varying vec4 life,flight;
      uniform float snow,storm;
      #ifdef FINE_POWDER
        uniform sampler2D crust;
        varying vec4 floorLine;
      #endif
      void main(){
        vec2 p=gl_PointCoord-.5;
        if(life.y<.5){
          p=vec2(dot(p,flight.xy),flight.z*dot(p,vec2(-flight.y,flight.x)));
        }
        float d=length(p);
        float skirt=1.-smoothstep(.31,.49,d);
        if(d>.494)discard;
        #ifdef FINE_POWDER
          float lift=1.,dispersion=0.;
          float above=floorLine.z+dot(floorLine.xy,p);
          if(life.y>.5){
            // A puff expands with the air. Its density is carried along
            // by the parcel rather than scrolling across the screen.
            float age=floorLine.w;
            vec2 q=p*(.49+.18*age)+life.z*vec2(.239,.163);
            vec3 plume=texture2D(crust,q+age*vec2(.043,-.077)).rgb;
            float swirl=texture2D(crust,q.yx*2.367+plume.rg*.093).b;
            float core=mix(plume.r,plume.g,smoothstep(.02,1.14,age));
            dispersion=(core-.5)*.854+(swirl-.5)*.32;
            d*=1.-.537*dispersion+.079*sin(p.y*14.+life.z+age*1.8);
            lift=clamp(.969+1.34*dispersion,.19,1.83);
          }else{
            // Individual crystals are tiny. Their angular extent is
            // greatest on the first bounce close to the lens.
            d*=1.+.124*sin(life.z)*p.x*p.y/max(.001,d*d);
          }
        #endif
        float alpha=life.x*skirt*(1.-smoothstep(.035,.5,d))*life.w;
        vec3 lit=mix(vec3(.241,.353,.602),vec3(.986,1.155,1.339),flight.w);
        vec3 dust=vec3(.391,.253,.157)*(.41+.59*flight.w);
        vec3 color=mix(dust,lit,snow);
        color=mix(color,vec3(.696,.781,.917)*(.894+.116*flight.w),storm);
        if(life.y<.5)alpha*=1.-.48*storm;
        #ifdef FINE_POWDER
          if(life.y>.5){
            float nearSnow=smoothstep(.016,.207,above);
            alpha*=lift*nearSnow*(.772+.088*life.w);
            color*=.812+.241*smoothstep(.0,.516,above)+.138*dispersion;
            color=mix(color,vec3(.293,.411,.636),(.25-.18*storm)*(1.-nearSnow));
          }
        #endif
        gl_FragColor=vec4(color,alpha);
      }`
  })
}

class Plume {
  constructor(root,mat,count,guide,field,coated,centres){
    const geo=new T.BufferGeometry()
    this.position=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
    this.state=new T.BufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
    this.velocity=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
    this.centres=centres.value.slice(guide?3:0,guide?6:3)
    geo.setAttribute('velocity',this.velocity)
    geo.setAttribute('position',this.position)
    geo.setAttribute('state',this.state)
    this.field=field
    if(coated){
      this.clearance=new T.BufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
      geo.setAttribute('clearance',this.clearance)
    }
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
        x:0,y:0,z:0,vx:0,vy:0,vz:0,alpha:0,force:0,age:0,gx:0,gz:0
      }
    })
  }
  update(state,r,origin,time,snow,depth){
    const {speed=0,lane=0,lean=0,flying=0,landing=0}=state
    const {dx,dn,dy}=r
    const fast=smooth(1.5,15,speed)
    const outside=clamp(lean*2.1-(state.steer||0)*.088,-1,1)
    const force=((r.powder?.535:.63)+(r.powder?.776:.65)*abs(outside)+landing*.74)*(.56+.44*fast)*depth
    const amount=fast*(.177+.685*snow+.21*landing)*clamp(1.-flying*2.1)
    const slope=Math.sqrt(max(0,1.-dy*dy))
    const churn=.951+.146*Math.sin(.732*state.s)+.083*Math.cos(1.413*state.s+1.)
    const x=r.x+lane*dn-.46*dx*slope
    const z=r.z+lane*dx+.46*dn*slope
    const y=(this.field?this.field.at(x,z):r.y+lane*r.bank-.46*dy)+.064
    const last=this.last
    const dt=last?time-last.time:0
    const reset=!last||dt<0||dt>.4||Math.hypot(x-last.x,y-last.y,z-last.z)>max(4,dt*(speed+6)*1.7)
    let visible=false
    for(const center of this.centres)center.set(0,0,0,0)
    // Birth position and velocity stay in world coordinates until expiry.
    // Snow shed at a bend hangs there, even after the bike changes direction.
    for(let i=0;i<this.pool.length;i++){
      const p=this.pool[i]
      if(reset||p.age+dt>=p.life){
        const age=reset?mod(time+p.phase*p.life,p.life):mod(p.age+dt,p.life)
        const vel=(.15+.16*p.pull)*speed-.9
        const side=p.side*(.18+p.spread*4.25)
        const jet=p.mist&&p.pull<.341
        const outward=(side+(r.powder?3.87:2.77)*outside)*force*(jet?1.156:1.)
        const blend=dt?clamp(age/dt):0
        p.x=(reset?x-age*speed*dx*slope:mix(x,last.x,blend))+dn*p.side*.038
        p.y=reset?y-age*speed*dy:mix(y,last.y,blend)
        p.z=(reset?z+age*speed*dn*slope:mix(z,last.z,blend))+dx*p.side*.038
        p.vx=dx*slope*vel+dn*outward
        p.vy=dy*vel+(1.184+4.186*p.height)*force*(jet?.623:1.)+r.bank*outward*.41
        p.vz=-dn*slope*vel+dx*outward
        p.alpha=churn*amount*depth*p.strength*(p.mist?(this.guide?.352:.182):.834)
        // The park uses a local tangent until the parcel clears the lip.
        p.gx=dy*dx/max(.22,slope)+r.bank*dn
        p.gz=-dy*dn/max(.22,slope)+r.bank*dx
        p.force=force
        p.age=age
      }else p.age+=dt
      const t=p.age,u=t/p.life
      const alpha=p.alpha*(1-u*u)*smooth(0,.037,t)
      const diameter=p.size*(r.powder?(p.mist?1.68:.62):1)*(p.mist?depth*(.69+u*(2.33+p.force)):.89+.28*u)
      // Finer spray mixes with the air and curls back towards the
      // tyre wake. Larger, sharper snow fragments follow a ballistic arc.
      const drag=p.mist?t*(1-.387*t):t
      const eddy=p.mist?p.force*t*Math.sin(p.curl+4.8*u)*.394:0
      const X=p.x+p.vx*drag+eddy+.376*(t-drag)
      const Y=p.y+t*(p.vy-(p.mist?4.152:4.905)*t)+eddy*.53
      const Z=p.z+p.vz*drag-eddy*.77
      this.position.setXYZ(i,X-origin.x,Y-origin.y,Z-origin.z)
      if(!p.mist)this.velocity.setXYZ(i,p.vx,p.vy-9.81*t,p.vz)
      if(this.field&&p.mist&&alpha>.00001){
        const floor=this.field.at(X,Z)
        // The soft surface sits 8 cm above the survey outside a trench.
        this.clearance.setXYZW(i,Y-floor-.078,(this.field.at(X+.22,Z)-floor)/.22,(this.field.at(X,Z+.22)-floor)/.22,u)
      }else if(this.clearance&&p.mist&&alpha>.00001){
        const floor=p.y-.064+(X-p.x)*p.gx+(Z-p.z)*p.gz
        this.clearance.setXYZW(i,Y-floor,p.gx,p.gz,u)
      }
      if(p.mist&&alpha>.0001&&t<.405&&this.clearance){
        const height=max(.0,this.clearance.getX(i)),q=this.centres[t<.101?0:t<.222?1:2]
        const weight=alpha*diameter/(.43+height*height)
        q.x+=(X-origin.x+.72*height)*weight
        q.y+=(Z-origin.z+.36*height)*weight
        q.z+=diameter*weight
        q.w+=weight
      }
      this.state.setXYZW(i,alpha,diameter,+p.mist,p.curl)
      visible||=alpha>.001
    }
    for(let i=0;i<this.centres.length;i++){
      const q=this.centres[i]
      if(q.w<.0001){q.w=0;continue}
      const radius=.575+.403*i+q.z/q.w
      q.set(q.x/q.w,q.y/q.w,1./(radius*radius),min(.132,.023*q.w)*snow)
    }
    this.last={x,y,z,time}
    this.obj.visible=visible
    if(this.clearance)this.clearance.needsUpdate=true
    this.velocity.needsUpdate=this.position.needsUpdate=this.state.needsUpdate=true
  }
}

export class TrailParticles {
  constructor(root,season,light,{depth=1,field=null,crust=null,sky=null,foot=null,park=null,centres=sprayPrints()}={}){
    this.season=season
    this.depth=depth
    const mat=material(season,light,crust,sky,foot,park)
    this.slip=mat.uniforms.slip
    this.main=new Plume(root,mat,1384,false,field,crust,centres)
    this.ahead=new Plume(root,mat,1270,true,field,crust,centres)
  }
  update(ride,origin,cam,time,dt,menu,showGuide=true,motion=true){
    const {r,route,guide}=ride
    const speed=ride.speed||0,horizontal=Math.sqrt(max(0,1.-r.dy*r.dy))*speed
    this.slip.value.set(r.dx*horizontal,r.dy*speed,-r.dn*horizontal,motion?.00346:0)
    this.main.update(ride,r,origin,time,this.season.value,this.depth)
    if(showGuide&&guide&&ride.companion!==false&&Math.abs(guide.s-ride.s)>1.5&&Math.abs(guide.s-ride.s)<99){
      const next=route.sample(guide.s)
      this.ahead.update(guide,next,origin,time,this.season.value,this.depth)
    }else{
      this.ahead.obj.visible=false
      for(const center of this.ahead.centres)center.w=0
      this.ahead.last=null
    }
  }
}
