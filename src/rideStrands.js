import {holdState} from './pedalDynamics.js'
import {DynamicDrawUsage} from 'three'
import {clamp,smooth,mix} from './route.js'

const {sqrt,abs,min,max,sin,cos}=Math
const data=n=>new Float32Array(n)

// Each guide comes from the actual centreline of a swept lock, including
// its own curl and length. Keep the cross sections for reconstruction and
// integrate only every few sections. No physics state lives on the material.
export class RideStrands {
  constructor(geometry,edges,braid,tied,pack){
    const {position,tangentHair,normal,uv}=geometry.attributes
    position.setUsage(DynamicDrawUsage)
    tangentHair.setUsage(DynamicDrawUsage)
    const bind=this.bind=position.array.slice()
    this.axis=tangentHair.array.slice()
    this.normal=normal.setUsage(DynamicDrawUsage);this.restNormal=normal.array.slice()
    this.position=position;this.tangent=tangentHair
    this.braid=braid;this.tied=tied;this.pack=pack
    const count=edges.length/2,ends=[],knots=[],radii=[],map=[],label=[]
    const anchors=data(count),centres=data(count*3)
    this.sections=Uint32Array.from(edges)
    // The seam vertex duplicates the first vertex. Exclude it from the
    // centre of mass and give both vertices the same displacement.
    for(let j=0;j<count;j++){
      const a=edges[2*j],n=edges[2*j+1]
      if(uv.getY(a)===0)ends.push(j)
      let x=0,y=0,z=0
      for(let i=a;i<a+n;i++){
        x+=bind[3*i];y+=bind[3*i+1];z+=bind[3*i+2]
      }
      x/=n;y/=n;z/=n
      centres[j*3]=x;centres[j*3+1]=y;centres[j*3+2]=z
      anchors[j]=smooth(.418,.516,y)
    }
    ends.push(count)
    this.count=ends.length-1
    const ranges=[]
    for(let k=0;k<this.count;k++){
      const start=ends[k],end=ends[k+1]-1
      let root=start
      while(root<end-2&&centres[3*root+1]>(tied?.493:.478))root++
      // Root translation is shared with the band. The last pinned
      // section becomes the pinned end of the inextensible chain.
      for(let j=start;j<root;j++)map.push(-1,-1,anchors[j])
      const lo=knots.length/3
      const spans=max(2,Math.ceil((end-root)/(braid?5:3)))
      let last=root
      for(let j=0;j<=spans;j++){
        const p=root+Math.round(j*(end-root)/spans)
        const u=centres[3*p],v=centres[3*p+1],w=centres[3*p+2]
        knots.push(u,v,w)
        const a=3*edges[p*2]
        const radius=Math.hypot(bind[a]-u,bind[a+1]-v,bind[a+2]-w)
        radii.push(radius)
        label.push(anchors[p])
        if(j>0)for(let i=last;i<p;i++)map.push(lo+j-1,lo+j,(i-last)/(p-last))
        last=p
      }
      map.push(lo+spans,lo+spans,0)
      ranges.push(lo,lo+spans)
    }
    const base=this.rest=Float32Array.from(knots)
    this.centres=centres
    this.ranges=Uint16Array.from(ranges);this.mapping=Float32Array.from(map)
    this.pin=Float32Array.from(label);this.radius=Float32Array.from(radii)
    this.q=base.slice();this.v=data(base.length);this.delta=data(count*3)
    this.omega=data(base.length)
    this.length=data(radii.length)
    for(let j=1;j<radii.length;j++){
      const i=3*j
      this.length[j]=Math.hypot(base[i]-base[i-3],base[i+1]-base[i-2],base[i+2]-base[i-1])
    }
    if(import.meta.env?.MODE==='ipad'){
      const arrays=[position.array,tangentHair.array,normal.array]
      this.surface={arrays,strands:this}
      for(const a of arrays)a.pelagicPose=this.surface
    }
    this.time=NaN;this.serial=-1
    this.anchor=new Float64Array(3);this.maximumError=0
  }
  checkpoint(){
    const restore=holdState(this,['q','v','omega','anchor','time','serial','maximumError'])
    return ()=>{
      restore()
      const [x,y,z]=this.anchor
      this.render({x,y,z})
    }
  }
  step(time,speed,lean,delta,tilt,d){
    const dt=time-this.time,serial=d?.serial??-1
    if(dt===0&&serial===this.serial)return
    const reset=!(dt>0&&dt<=.15)||!!d?.reset||abs(delta.y-this.anchor[1])>.096
    const steps=reset?1:max(1,Math.ceil(dt*120-1e-6)),h=reset?1/120:dt/steps
    const ax=d?.headX??0,ay=d?.headY??0,az=d?.headZ??0
    const lateral=d?.headVX??0,rollRate=d?.rollRate??0
    const hit=d?.impact??0
    const lift=sin(tilt),facing=max(.19,cos(tilt))
    const flow=min(27,d?.speed??speed*16)
    const weight=this.braid?.48:this.tied?.78:1
    const crossFlow=clamp(-flow*lean*.38-lateral-.24*rollRate,-5.3,5.3)
    const {q,v,rest,anchor,pin,radius,ranges,length,omega}=this
    const forceX=clamp(-ax-(d?0:9.81*lean),-18,18)
    const vertical=clamp(9.81+ay+hit*12,-7,28)
    const forceY=-vertical*facing-az*lift,forceZ=vertical*lift-az*facing
    const stiffness=this.braid?49:this.tied?19:14
    const floor=this.pack?.142:0
    const release=smooth(5,23,flow)*weight
    let largest=0
    for(let step=1;step<=steps;step++){
      const f=reset?1:step/steps,clock=reset?time:time-dt+step*h
      const dx=mix(anchor[0],delta.x,f),dy=mix(anchor[1],delta.y,f),dz=mix(anchor[2],delta.z,f)
      // Spatially coherent gusts change the incident air, never position.
      const air=flow*(.973+.044*sin(clock*3.6)+.023*cos(clock*5.19))
      const gust=min(2.45,air*.158)*(.57*sin(4.16*clock)+.43*sin(7.38*clock+.72))
      for(let k=0;k<this.count;k++){
        const root=ranges[k*2],end=ranges[k*2+1],r=root*3
        let px=q[r],py=q[r+1],pz=q[r+2]
        q[r]=rest[r]+dx*pin[root];q[r+1]=rest[r+1]+dy*pin[root];q[r+2]=rest[r+2]+dz*pin[root]
        const side=rest[r]*8,span=1/(end-root)
        const turbulence=sin(7.8*clock+side*2.13+rest[r+2]*5.4)
        const stream=crossFlow+gust+.76*turbulence*min(1,air*.116)
        const coupled=weight*(.94+.09*sin(2.4*k))
        for(let j=root+1,i=r+3;j<=end;j++,i+=3){
          const t=(j-root)*span
          const ox=q[i],oy=q[i+1],oz=q[i+2]
          const a=q[i-3],b=q[i-2],c=q[i-1],len=length[j]
          const ref=1/max(1e-6,len)
          // A spherical joint for each segment. Drive the tangent with the
          // torque about its parent, not a spring to a fixed world point.
          const rx=(rest[i]-rest[i-3])*ref,ry=(rest[i+1]-rest[i-2])*ref,rz=(rest[i+2]-rest[i-1])*ref
          const tx=(ox-px)*ref,ty=(oy-py)*ref,tz=(oz-pz)*ref
          const free=smooth(0,.81,t)
          const wind=coupled*(.21+.79*free)
          const elastic=stiffness*(1-.39*t)+102*(1-t)**3
          const wx=stream-(reset?0:v[i]),wy=air*lift-(reset?0:v[i+1]),wz=air*facing-(reset?0:v[i+2])
          const aero=.29*wind*min(15,sqrt(wx*wx+wy*wy+wz*wz))
          const fx=elastic*rx+forceX+clamp(aero*wx,-13,13)+.45*wind*turbulence
          const fy=elastic*ry+forceY+aero*wy
          const fz=elastic*rz+forceZ+aero*wz+wind*(.83+2.51*release)*turbulence
          // Effective pendulum length shortens towards the free tip.
          // Implicit angular damping prevents chatter in a sudden headwind.
          const lever=.069+.132*(1-t),force=sqrt(fx*fx+fy*fy+fz*fz)
          const factor=h/(lever+h*(1.19*sqrt(force*lever)+h*force))
          const ux=reset?fx:tx+factor*(lever*omega[i]+h*(fx-force*tx))
          const uy=reset?fy:ty+factor*(lever*omega[i+1]+h*(fy-force*ty))
          const uz=reset?fz:tz+factor*(lever*omega[i+2]+h*(fz-force*tz))
          // Inextensible forward projection. Enforce rear contact on
          // the length sphere itself, so a collision cannot add length.
          const l=len/max(1e-11,sqrt(ux*ux+uy*uy+uz*uz))
          let x=a+ux*l,y=b+uy*l,z=c+uz*l
          const blade=.049*smooth(.183,.385,y)+.027*smooth(.16,.076,y)
          const depth=(floor+.078+blade)*sqrt(max(.04,1-(x/.236)**2))
          const stop=min(c+.91*len,(depth+.85*radius[j])*smooth(.49,.394,y))
          if(z<stop){
            z=stop
            const plane=sqrt(max(0,len*len-(z-c)*(z-c))/max(1e-14,ux*ux+uy*uy))
            x=a+ux*plane;y=b+uy*plane
          }
          // Carry the projection back into the velocity. Deflecting a
          // fibre without correcting its velocity injects energy on impact.
          omega[i]=reset?0:clamp(((x-a)*ref-tx)/h,-16,16)
          omega[i+1]=reset?0:clamp(((y-b)*ref-ty)/h,-16,16)
          omega[i+2]=reset?0:clamp(((z-c)*ref-tz)/h,-16,16)
          px=ox;py=oy;pz=oz
          q[i]=x;q[i+1]=y;q[i+2]=z
          v[i]=reset?0:clamp((x-ox)/h,-4,4)
          v[i+1]=reset?0:clamp((y-oy)/h,-4,4)
          v[i+2]=reset?0:clamp((z-oz)/h,-4,4)
          largest=max(largest,abs(sqrt((x-a)**2+(y-b)**2+(z-c)**2)-len))
        }
      }
    }
    this.maximumError=largest
    anchor[0]=delta.x;anchor[1]=delta.y;anchor[2]=delta.z
    this.time=time;this.serial=serial
    this.render(delta)
  }
  render(delta){
    if(this.surface?.project?.(delta))return
    if(this.surface)this.surface.sent=false
    const {q,rest,sections,mapping,bind,axis,position,tangent,centres,restNormal}=this
    const p=position.array,dir=tangent.array,move=this.delta,norm=this.normal.array
    for(let k=0;k<mapping.length;k+=3){
      const a=mapping[k]*3,b=mapping[k+1]*3,t=mapping[k+2]
      if(a<0){
        move[k]=delta.x*t;move[k+1]=delta.y*t;move[k+2]=delta.z*t
      }else{
        for(let c=0;c<3;c++)move[k+c]=mix(q[a+c]-rest[a+c],q[b+c]-rest[b+c],t)
      }
    }
    // Parallel transport a cross-section onto the moved tangent. A bare
    // translation flattens a lock in a tailwind and leaves the old highlights.
    for(let k=0,r=0;k<mapping.length;k+=3,r+=2){
      const start=sections[r]*3,end=start+sections[r+1]*3
      const dx=move[k],dy=move[k+1],dz=move[k+2]
      if(mapping[k]<0){
        for(let j=start;j<=end;j+=3){
          p[j]=bind[j]+dx;p[j+1]=bind[j+1]+dy;p[j+2]=bind[j+2]+dz
        }
        continue
      }
      const a=k-3,b=mapping[k]===mapping[k+1]?k:k+3
      const l=max(.0001,sqrt((centres[b]-centres[a])**2+
        (centres[b+1]-centres[a+1])**2+(centres[b+2]-centres[a+2])**2))
      const u=axis[start],v=axis[start+1],w=axis[start+2]
      let x=u+(move[b]-move[a])/l,y=v+(move[b+1]-move[a+1])/l,z=w+(move[b+2]-move[a+2])/l
      const inv=1/max(1e-6,sqrt(x*x+y*y+z*z))
      x*=inv;y*=inv;z*=inv
      const i=v*z-w*y,j=w*x-u*z,h=u*y-v*x
      const scale=1/max(1e-6,1+u*x+v*y+w*z)
      const xx=1-scale*(j*j+h*h),yy=1-scale*(i*i+h*h),zz=1-scale*(i*i+j*j)
      const xy=scale*i*j,xz=scale*i*h,yz=scale*j*h
      const cx=centres[k],cy=centres[k+1],cz=centres[k+2]
      for(let n=start;n<=end;n+=3){
        const px=bind[n]-cx,py=bind[n+1]-cy,pz=bind[n+2]-cz
        p[n]=cx+dx+xx*px+(xy-h)*py+(xz+j)*pz
        p[n+1]=cy+dy+(xy+h)*px+yy*py+(yz-i)*pz
        p[n+2]=cz+dz+(xz-j)*px+(yz+i)*py+zz*pz
        const nx=restNormal[n],ny=restNormal[n+1],nz=restNormal[n+2]
        norm[n]=xx*nx+(xy-h)*ny+(xz+j)*nz
        norm[n+1]=(xy+h)*nx+yy*ny+(yz-i)*nz
        norm[n+2]=(xz-j)*nx+(yz+i)*ny+zz*nz
        dir[n]=x;dir[n+1]=y;dir[n+2]=z
      }
    }
    position.needsUpdate=tangent.needsUpdate=this.normal.needsUpdate=true
  }
}
