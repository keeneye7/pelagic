import * as T from 'three'
import {Foliage} from '../models.js'
import {cos,sin,TAU,rng} from '../route.js'

// Thin edges need a silhouette at pedal height. This near ring augments
// the alpha-tested foliage, with solid folded leaves, stems and seed heads.
// Local y is a fraction of the height of a clump.
export function spray(kind){
  const f=new Foliage(),random=rng(55372+kind)
  const leaves=kind===0?19:kind===1?29:14
  const bloom=kind===2,tall=kind===1
  const stem=tall?new T.Color(.242,.319,.142):new T.Color(.381,.291,.089)
  const tips=tall?new T.Color(.512,.671,.328):new T.Color(.812,.658,.324)
  function strip(x,y,z,a,h,r,w,low,high,droop){
    let last=-1
    const u=cos(a),v=sin(a)
    for(let i=0;i<=3;i++){
      const t=i/3,factor=t*t*.54+.46*t
      const length=factor*r,wing=w*(1.-t*t*.92)*(.77+.26*sin(t*4.1))
      const dx=x+u*length,dz=z+v*length,dy=y+t*h-droop*t*t*t
      const shade=low.clone().lerp(high,t*.854)
      const index=f.add(dx-wing*v,dy,dz+wing*u,0,0,shade)
      f.add(dx+wing*v,dy+wing*.47,dz-wing*u,0,0,shade)
      if(i)f.quad(last,last+1,index,index+1)
      last=index
    }
  }
  for(let j=0;j<leaves;j++){
    const a=j*2.3999,d=tall?.04:.327*random()
    const v=.35+random()*.65
    const low=stem.clone().multiplyScalar(.114+.163*random())
    const high=tips.clone().multiplyScalar(.641+.514*random())
    if(tall){
      const t=j/leaves
      const h=.378+.683*t
      strip(d*cos(a),-.14,d*sin(a),a,h,(.34+.752*v)*(1.14-.914*t),.052,low,high,(1.-t)*.19)
      continue
    }
    const x=d*cos(a),z=d*sin(a)
    strip(x,-.075,z,a+.682,v*(bloom?.62:1),.083+.409*random(),.012+.023*random(),
      low,high,.31*random())
    if(j<5&&bloom){
      const height=.513+.4*v
      strip(x,-.04,z,a,height,.057,.012,low,stem,.0)
      const fx=x+.057*cos(a),fz=z+.057*sin(a)
      const dye=j%2?new T.Color(1.137,.509,.037):new T.Color(1.204,.749,.113)
      for(let k=0;k<6;k++){
        const b=k*TAU/6
        strip(fx,height-.067,fz,b,.066,.078,.029,dye,dye,.014)
      }
    }
    if(!bloom&&j<4){
      const height=.648+.389*random()
      strip(x,-.04,z,a,height,.159,.012,stem,high,0)
      const c=high.clone().multiplyScalar(1.42)
      strip(x+.159*cos(a),height-.06,z+.159*sin(a),a,.232,.083,.026,high,c,.086)
    }
  }
  return f.build(true)
}
export function growing(U){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.962})
  mat.userData.underWoods=true
  mat.onBeforeCompile=s=>{
    s.uniforms.windTime=U.now
    s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 pos=instanceMatrix[3].xyz;
      float bend=sin(windTime*2.27+.54*pos.z+.51*pos.x+position.z)+.329*sin(windTime*3.48+pos.x*.667);
      float gust=.68+.32*sin(pos.x*.123+windTime*1.11);
      transformed.xz+=vec2(.114,.051)*bend*gust*pow(max(0.,position.y),2.);
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*(.082+.27*edge);
        reflectedLight.directSpecular*=.147;
      `)
  }
  return mat
}

// Sample a few seeded clumps in each metre-long strip around the camera.
// New clumps emerge behind the textured middle distance. A fixed seed per
// metre gives the same arrangements in out-of-order replay shots.
export function clusters(kit,heights,occupied){
  const {route,data:d,U}=kit,desert=d.id==='zion'
  const mat=growing(U),buffer=new T.Matrix4(),tone=new T.Color(),size=new T.Vector3()
  const batches=[1600,325,216].map((n,i)=>{
    const m=new T.InstancedMesh(spray(i),mat,n)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.count=0;m.frustumCulled=false;m.receiveShadow=true
    m.setColorAt(0,tone);kit.root.add(m)
    return m
  })
  let old
  function update(level,s){
    const slot=Math.floor(s/7)
    if(old===slot*10+level)return
    old=slot*10+level
    const radius=[0,27,41,60][level]
    for(const m of batches)m.count=0
    const anchor=slot*7+3.5
    if(level>0)for(let j=1-radius;j<radius;j++){
      const station=Math.round(anchor+j)
      if(!route.loop&&(station<0||station>=route.length))continue
      const p=route.sample(station,true)
      if(d.bridges.some(([a,b])=>p.p>a-2&&p.p<b+2))continue
      const random=rng(98791+Math.round(p.p)*373)
      const fade=1-Math.max(0,(Math.abs(j)/radius-.617)/.383)
      for(const side of [-1,1]){
        const local=sin(.018*p.p+side*6.6)+.511*sin(.331*p.p+.44*side)+.62*cos(.46*side+.117*p.p)
        if(local<-.91&&random()<.7)continue
        for(let k=0;k<7;k++){
          const u=random()-.5
          const near=k<4
          const off=p.width+.461+(near?1.57:10.67)*random()**1.47
          const x=p.x+p.dx*u+side*p.dn*off,z=p.z-p.dn*u+side*p.dx*off
          const alt=heights.sample(x,z)
          const test=random()
          const index=near?test<.059&&local>.363?2:0:
            test<(desert?.273:.053)?1:test<.41&&local>.184?2:0
          const h=(index===1?.349+random()*.849:index===2?.21+random()*.341:
            .116+random()**1.432*(near?.336:.623))*(1+local*.171)
          const w=h*(.964+random()*.487)
          const r=.62+random()*.56,angle=random()*TAU
          if(Math.abs(alt-p.y)>.536*off||off-w*.641<p.width+.084||occupied?.(x,-z,w*.58))continue
          const m=batches[index]
          if(m.count>=m.instanceMatrix.count)continue
          buffer.makeRotationY(angle).scale(size.set(w,h*fade,w)).setPosition(x,alt-.057*h,z)
          const moss=desert?.384+.3*random():.606+random()*.422
          if(index===1)tone.setRGB(r*.343,r*.405,r*.521)
          else if(index===2)tone.setRGB(r,r,desert?r*.676:r*.951)
          else tone.setRGB((1.239-.91*moss)*r,(.618+.236*moss)*r,(.554+.414*moss)*r)
          m.setMatrixAt(m.count,buffer)
          m.setColorAt(m.count++,tone)
        }
      }
    }
    for(const m of batches){
      m.visible=m.count>0
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
    }
  }
  return update
}
