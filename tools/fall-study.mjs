// Yosemite field study. Follow existing centre lines. The data supplies
// geometry, not flow rate. The start speed, breakup and spray are art
// direction, not measured hydrology. These materials are never shipped.
import * as T from 'three'
import {rng} from '../src/route.js'

const sheetVertex=`
attribute vec4 water;
attribute vec3 across;
varying vec4 sampleJet;
uniform float now;
void main(){
  float x=water.x,h=water.y,p=water.z,layer=water.w;
  // Solve h = 3t + .5gt². Subtracting this age from the clock makes
  // standing bands spread apart vertically as they gain speed.
  float age=(sqrt(9.+19.62*h)-3.)*(1./9.81);
  float when=age-now;
  float flutter=sin(2.8*when+layer*5.4)+.26*sin(7.37*when+layer*12.);
  vec3 q=position;
  float tail=smoothstep(.02,.87,p);
  float fan=.36+.65*tail+.5*sqrt(p);
  float spread=(.52+.12*flutter+.2*sin(1.4*when+layer*4.12))*fan*mix(1.04,3.07,layer);
  float gust=sin(1.18*when+.52*sin(age*8.4+layer*8.243))+sin(12.34*when+5.3*layer);
  float wind=(1.-exp(-3.12*age))*(.14*gust+.18*layer*flutter+.048*sin(26.97*when+7.*layer));
  float braid=.34*sin(7.54*layer+1.4*age)*tail;
  q+=across*(x*spread+fan*(wind+braid+.11*flutter+.52*layer-.18));
  q.xz+=vec2(across.z,-across.x)*((.58+layer)*tail);
  q.x-=tail*layer*(2.+2.63*tail);
  q.z-=tail*layer*(3.6+sin(2.*when));
  sampleJet=vec4(x,when,p,layer);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
}`
const sheetFragment=`
uniform sampler2D waterN;
uniform vec3 sun;
varying vec4 sampleJet;
void main(){
  float x=sampleJet.x,t=sampleJet.y,p=sampleJet.z,k=sampleJet.w;
  vec2 seed=vec2(k*5.716,k*3.297);
  vec2 uv=vec2(x*.47,.128*t)+seed;
  vec2 rolls=texture2D(waterN,uv).rg-.5;
  vec2 veins=texture2D(waterN,uv*vec2(5.7,1.76)+.163*rolls).rg-.5;
  float rivulet=sin(6.34*x+2.9*rolls.x+2.3*sin(2.43*t+k*12.)+k*9.);
  float pulse=.5+.5*sin(t*7.1+k*13.+1.4*rivulet+.86*sin(t*3.3));
  float tear=sin(2.4*x+t*31.+k*19.+sin(13.2*t+2.33*x));
  float filament=sin(x*48.+3.*sin(t*2.-x*11.)+1.67*tear);
  float fade=1.-smoothstep(.12,1.8,fwidth(x));
  float spray=smoothstep(.08,.72,p);
  float mass=clamp(.39+.15*rivulet+.27*pulse+fade*(.13*filament+.14*tear)+.76*veins.x+.63*rolls.y,0.,1.);
  float band=1.-smoothstep(.19,.96,abs(x+.41*rolls.x)+.38*veins.y);
  float fog=1.-smoothstep(.48,1.03,p);
  float breakup=mix(1.,.52+.81*pulse+.14*tear*fade,spray);
  float coverage=band*(.19+.65*mass)*mix(.91,.45,k)*(.51+.57*fog)*breakup;
  coverage*=mix(1.,.79,spray)*(.74+.26*smoothstep(.0,.08,p));
  float edge=smoothstep(.0,.33,p)*(.49+.65*k);
  vec3 color=mix(vec3(.202,.326,.397),vec3(.975,1.06,1.17),mass);
  color*=.52+.55*clamp(sun.y,.0,1.);
  color+=vec3(.14,.162,.173)*edge;
  gl_FragColor=vec4(color,clamp(coverage,0.,1.));
}`

const plumeVertex=`
attribute vec4 seed;
uniform float now;
varying vec3 life;
void main(){
  float phase=fract(seed.x+now*(.081+.09*seed.w));
  float travel=phase*(2.-phase);
  vec3 q=position;
  q.xz+=seed.yz*(.19+.94*travel)+vec2(-8.4,3.7)*phase*phase;
  q.y+=(2.4+seed.w*17.)*travel+sin(phase*3.141593)*(4.85+seed.w*5.4);
  vec4 v=modelViewMatrix*vec4(q,1.);
  gl_Position=projectionMatrix*v;
  float span=2.75+13.54*travel+2.68*seed.w;
  gl_PointSize=clamp(span*heightPixels*.5*projectionMatrix[1][1]/max(1.,-v.z),1.,128.);
  life=vec3(phase,seed.x,seed.w);
}`
const plumeFragment=`
varying vec3 life;
uniform sampler2D waterN;
void main(){
  vec2 t=gl_PointCoord-.5;
  vec2 grain=texture2D(waterN,gl_PointCoord*.247+life.yz+vec2(0.,.087)*life.x).rg;
  float density=1.-smoothstep(.0,.49,length(t)+.164*(grain.g-.5));
  float fade=sin(life.x*3.141593);
  gl_FragColor=vec4(vec3(.551,.675,.747)*(.76+.41*grain.r),.028*density*fade);
}`

// Water is stored as seven vertices per cross-section. Index a gap only
// at a confirmed drop. Restore every original index and mist flag on exit.
export function fallsStudy(g){
  if(g.atlas?.data.id!=='yosemite')throw Error('Select Yosemite')
  const {root,data,U}=g.atlas
  const streams=[],mists=[],removed=[],drops=[]
  root.traverse(o=>{
    if(o.material?.uniforms?.waterN&&o.geometry?.attributes.current)streams.push(o)
    if(o.isPoints&&o.geometry.attributes.seed&&o.material.fragmentShader.includes('vec4(.885,.913,.942'))mists.push(o)
  })
  if(streams.length!==data.rivers.length||mists.length!==1)throw Error('Recheck stream geometry')
  const random=rng(8921)
  const waterN=streams[0].material.uniforms.waterN
  const spray=[],seeds=[],centres=[],elevations=[],axes=[],faces=[]
  for(const [ri,{falls,points}] of data.rivers.entries()){
    if(!falls)continue
    const mesh=streams[ri],geo=mesh.geometry
    const pos=geo.attributes.position,s=geo.attributes.current
    if(pos.count!==points.length*7)throw Error('Cross-section changed')
    const v=(i,k=3)=>new T.Vector3().fromBufferAttribute(pos,7*i+k)
    const blocks=new Set()
    let start=-1
    for(let j=1;j<points.length;j++){
      const slope=s.getZ(j*7)
      if(start<0&&slope>1.16){start=Math.max(0,j-1);continue}
      if(start<0||slope>=.32)continue
      const top=v(start),foot=v(j),height=top.y-foot.y
      if(height>26){
        drops.push({river:ri,first:start,last:j,height,top,foot})
        for(let i=start;i<j;i++)blocks.add(i)
        const axis=v(start,6).sub(v(start,0)).setY(0).normalize()
        const radius=points[start][3]*1.31
        const count=Math.max(40,Math.ceil(height/1.6))
        for(let layer=0;layer<6;layer++){
          let i=start
          for(let l=0;l<=count;l++){
            const p=l/count,y=top.y-height*p
            while(i<j-1&&v(i+1).y>y)i++
            const a=v(i),b=v(i+1)
            const f=Math.max(0,Math.min(1,(a.y-y)/Math.max(.0001,a.y-b.y)))
            const point=a.lerp(b,f).setY(y)
            for(let c=0;c<9;c++){
              const id=centres.length/3
              centres.push(...point.toArray())
              elevations.push(c*.25-1,p*height,p,layer/5)
              axes.push(...axis.clone().multiplyScalar(radius).toArray())
              if(c&&l)faces.push(id-10,id-9,id,id-10,id,id-1)
            }
          }
        }
        for(let n=0;n<280;n++){
          const angle=random()*2*Math.PI,span=Math.sqrt(random())*Math.min(20,height*.138)
          spray.push(foot.x,foot.y+.73,foot.z)
          seeds.push(random(),span*Math.cos(angle),span*Math.sin(angle),random())
        }
      }
      start=-1
    }
    const idx=geo.index
    if(idx.count!==36*(points.length-1))throw Error('Stream index changed')
    const keep=idx.array.filter((_,i)=>!blocks.has(Math.floor(i/36)))
    // A study-owned draw object leaves the original geometry untouched,
    // including its renderer cache. Only these two index lists differ.
    const replacement=geo.clone()
    replacement.setIndex(new T.BufferAttribute(keep,1))
    removed.push({mesh,geo,replacement})
  }
  if(!drops.length)throw Error('No drops in survey')
  const sheet=new T.BufferGeometry(),plume=new T.BufferGeometry()
  sheet.setAttribute('position',new T.Float32BufferAttribute(centres,3))
  sheet.setAttribute('water',new T.Float32BufferAttribute(elevations,4))
  sheet.setAttribute('across',new T.Float32BufferAttribute(axes,3))
  sheet.setIndex(faces)
  plume.setAttribute('position',new T.Float32BufferAttribute(spray,3))
  plume.setAttribute('seed',new T.Float32BufferAttribute(seeds,4))
  const uniforms={now:U.now,sun:U.sun,waterN,heightPixels:{value:g.canvas.height}}
  const stream=new T.Mesh(sheet,new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    transparent:true,depthWrite:false,forceSinglePass:true,vertexShader:sheetVertex,fragmentShader:sheetFragment}))
  const mist=new T.Points(plume,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
    vertexShader:'uniform float heightPixels;\n'+plumeVertex,fragmentShader:plumeFragment}))
  const old=mists[0].visible
  root.add(stream,mist)
  function set(on){
    uniforms.heightPixels.value=g.canvas.height
    for(const {mesh,geo,replacement} of removed)mesh.geometry=on?replacement:geo
    mists[0].visible=old&&!on
    stream.visible=mist.visible=on
  }
  set(false)
  return {drops,set,triangles:faces.length/3,particles:spray.length/3,dispose(){
    set(false)
    for(const {replacement} of removed)replacement.dispose()
    for(const o of [stream,mist]){
      root.remove(o);o.geometry.dispose();o.material.dispose()
    }
  }}
}

// Diagnostic study only. Use a new /?route=yosemite home screen.
// A second, clearly separate camera looks back at the same fall from
// inside the valley. It is not one of the game's five rider cameras.
export function survey(lab,width=1280,height=720){
  if(!lab||lab.screen!=='home'||lab.trainer.connected||lab.trainer.device||lab.room)
    throw Error('Use an unpaired local home screen')
  const {g,ride}=lab,{cam,optics,hero}=g
  const old={fixed:lab.fixed,level:g.level}
  const field=fallsStudy(g)
  lab.fixed=true
  g.level=3;cam.aspect=width/height;cam.updateProjectionMatrix()
  const dpr=window.devicePixelRatio||1
  optics.resize(width/dpr,height/dpr,g.level)
  function shot(on,{s=7400,inspection=false,t=2.4}={}){
    const speed=inspection?0:16
    field.set(on)
    lab.setupTake(ride,g,{route:'yosemite',s,pov:1,t,light:0,speed,watts:inspection?0:153,companion:false})
    g.render(ride,0)
    const visible=hero.root.visible
    try{
      if(inspection){
        hero.root.visible=false
        const {top,foot}=field.drops[0]
        const centre=top.clone().lerp(foot,.5)
        cam.position.lerp(centre,.46)
        cam.position.y+=15
        cam.lookAt(centre)
        cam.fov=51;cam.updateProjectionMatrix();cam.updateMatrixWorld()
        g.atlas.update(g,ride,0,false)
      }
      optics.render(speed,0,true)
      const gl=g.ren.getContext()
      if(lab.shaderError||gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error(lab.shaderError||'WebGL')
      return JSON.stringify([ride.s,g.clock,ride.speed,...cam.matrixWorld.elements,...cam.projectionMatrix.elements])
    }finally{hero.root.visible=visible}
  }
  function dispose(){
    field.dispose()
    lab.fixed=old.fixed;g.level=old.level;g.resize()
  }
  return {shot,field,dispose}
}

// Screening sample, not a continuous visibility percentage. Count pixels
// with a mean absolute RGB difference of at least four display codes.
export function routeCoverage(lab){
  const w=384,h=216
  const {shot,dispose}=survey(lab,w,h)
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  function pixels(){
    ctx.drawImage(lab.g.canvas,0,0)
    return ctx.getImageData(0,0,w,h).data
  }
  const rows=[]
  try{
    for(let s=0;s<lab.ride.route.length;s+=200){
      const pose=shot(false,{s}),left=pixels()
      if(shot(true,{s})!==pose)throw Error('Camera moved at '+s)
      const right=pixels()
      let changed=0
      for(let i=0;i<left.length;i+=4){
        const delta=Math.abs(left[i]-right[i])+Math.abs(left[i+1]-right[i+1])+Math.abs(left[i+2]-right[i+2])
        if(delta>=12)changed++
      }
      rows.push([s,changed])
    }
    return {width:w,height:h,route:'yosemite',view:1,rows}
  }finally{dispose()}
}
