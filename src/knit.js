import {TAU,smooth,clamp,mix} from './route.js'
import {hem} from './fit.js'

// A small, closed mesh for each region of the kit. Positions and rest
// lengths are in metres in the local frame of the pattern. Skeleton
// transport follows this solve, so a camera cut cannot accelerate the cloth.
const {sin,cos,sqrt,max,min,abs,exp,floor}=Math
const grid=n=>new Float32Array(n)

export class KnitPanel {
  constructor(columns,rows,base,high,radius,depth,part,hold){
    const count=columns*rows,dim=3*count
    Object.assign(this,{columns,rows,base,high,part,count,hold})
    this.p=grid(dim);this.v=grid(dim);this.old=grid(dim)
    this.rest=grid(dim);this.skin=grid(dim);this.previous=grid(dim)
    this.normal=grid(2*count);this.movable=grid(count)
    this.lift=grid(count);this.slip=grid(count);this.strain=grid(count)
    this.wind=grid(count)
    const pairs=[],lengths=[],stiffness=[]
    const connect=(i,j,softness)=>{
      const p=this.rest,a=3*i,b=3*j
      const x=p[a]-p[b],y=p[a+1]-p[b+1],z=p[a+2]-p[b+2]
      pairs.push(i,j)
      lengths.push(sqrt(x*x+y*y+z*z))
      stiffness.push(softness)
    }
    for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
      const i=y*columns+x,t=y/(rows-1),a=TAU*x/columns
      const taper=part<2?.91+.16*t:part===2?1.04-.14*t:1-.088*cos(Math.PI*t)
      this.rest[3*i]=sin(a)*radius*taper
      this.rest[3*i+1]=mix(base,high,t)
      this.rest[3*i+2]=cos(a)*depth*taper
      const nx=sin(a)/radius,nz=cos(a)/depth,len=sqrt(nx*nx+nz*nz)
      this.normal[i*2]=nx/len;this.normal[i*2+1]=nz/len
      // Grippers and bonded hems are kinematic. A seam has less give.
      this.movable[i]=!y||y===rows-1?0:abs(cos(a))<.09?.51:1
      this.wind[i]=sin(2*a+3.8*t)+.23*cos(4*a-7*t)
    }
    for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
      const i=y*columns+x,right=y*columns+(x+1)%columns
      connect(i,right,.83)
      if(y+1<rows){
        connect(i,i+columns,1.23)
        connect(i,right+columns,3.7)
        connect(right,i+columns,3.7)
      }
      if(y+2<rows)connect(i,i+2*columns,7.8)
    }
    this.pairs=new Uint16Array(pairs)
    this.lengths=new Float32Array(lengths)
    this.flex=new Float32Array(stiffness)
    this.lambda=grid(lengths.length)
  }
  // Bilinear coordinates are sewn into the garment once. Interpolate
  // across the cylindrical seam as well as between successive courses.
  locate(x,y,z){
    let u=Math.atan2(x,z)*this.columns/TAU
    if(u<0)u+=this.columns
    const v=clamp((y-this.base)/(this.high-this.base))*(this.rows-1)
    const k=floor(u)%this.columns,r=min(this.rows-2,floor(v))
    return [k+r*this.columns,((k+1)%this.columns)+r*this.columns,u-floor(u),v-r]
  }
  boundary(d){
    const {rest,normal,skin,part,columns,rows}=this
    for(let i=0,j=0;i<this.count;i++,j+=3){
      const nx=normal[2*i],nz=normal[2*i+1],t=floor(i/columns)/(rows-1)
      const back=max(nz,0),front=max(-nz,0)
      const side=part<2?part:+(nx>0)
      const k=7*side
      let swell,bias,axial
      if(part<2){
        const drive=d.skin[k],pull=d.skin[k+1],flex=clamp((d.knee[side]-.62)*.64)
        swell=(.38+.62*sin(t*2.71))*(front*drive+back*pull)+.19*abs(nx)*(drive+pull)
        // Hip flexion presses the front of the shorts into a shorter arc.
        axial=sin(t*Math.PI)*(.0046*flex*nz+.0021*front)+t*(flex-.5)*.012*nz
        const s=clamp((this.rest[j+1]+.422)/.34)
        axial+=front*d.travel(k,s)+back*d.travel(k+1,s)
        bias=(part?1:-1)*.0015*flex*sin(t*Math.PI)
      }else if(part===2){
        const seated=(1-d.rise)*smooth(.31,.96,back)
        swell=back*d.skin[k+3]*(1-.88*t)+.0018*d.breath*t-.0017*seated*(1-t)**2
        axial=nx*.006*d.roll+.0033*nz*clamp(d.hip[side])*(1-t)
        axial+=back*d.travel(k+3,t)
        bias=.00012*clamp(d.ax,-15,15)*t
      }else{
        swell=.0028*d.breath*(.44+.56*front)*sin(t*Math.PI)+d.skin[k+5]*.67*t
        axial=.0096*nx*d.roll*t+.0036*nz*d.bend*(t-.5)+.0006*d.breath
        bias=.0012*d.roll*sin(t*Math.PI)
      }
      skin[j]=rest[j]+nx*swell+bias
      skin[j+1]=rest[j+1]+axial
      skin[j+2]=rest[j+2]+nz*swell
    }
  }
  solve(d,reset){
    const {p,v,old,normal,skin,previous,movable,pairs,lengths,flex,lambda,
      strain,slip,lift,part,hold}=this
    this.boundary(d)
    if(reset){
      p.set(skin);previous.set(skin);v.fill(0)
    }
    const steps=reset?1:d.steps,h=reset?1/120:d.dt/steps
    // Air pressure in Pa, attenuated by the fitted cut and local slip.
    const wind=.5*1.2*d.speed*d.speed*hold
    const air=min(wind,235),above=part===3
    const drag=exp(-h*(above?21:29))
    const follow=above?3400:4700
    const material=hold*2.7e-5/(h*h)
    const gust=sin(d.time*5.17+d.speed*.184)
    for(let step=0;step<steps;step++){
      const f=(step+1)/steps
      old.set(p)
      for(let i=0,j=0;i<this.count;i++,j+=3){
        if(!movable[i]){
          for(let c=j;c<j+3;c++)p[c]=mix(previous[c],skin[c],f)
          continue
        }
        const nx=normal[2*i],nz=normal[2*i+1]
        const pressure=(above?.063:.021)*air*(.78+.27*gust*this.wind[i])
        const contact=pressure*(.43+.81*nz)
        const ax=nx*contact-.17*d.ax-.69*d.roll
        const ay=-1.26-(above?.17:.085)*d.ay+pressure*(.6*d.bend+.22*this.wind[i])
        const az=nz*contact+pressure*.45-d.impact*1.94+.18*d.frameZ
        const inertia=1/(1+h*h*follow)
        for(let c=j;c<j+3;c++){
          const a=c===j?ax:c===j+1?ay:az
          const target=mix(previous[c],skin[c],f)
          p[c]+=(v[c]*h*drag+h*h*(a+(target-p[c])*follow))*inertia
        }
      }
      // XPBD distance constraints, with distinct compliances for warp,
      // weft, diagonals and second neighbours. A multiplier lives for
      // the iterations of a single substep.
      lambda.fill(0)
      for(let pass=0;pass<3;pass++){
        for(let e=0;e<lengths.length;e++){
          const i=pairs[e*2],j=pairs[e*2+1],w=movable[i],u=movable[j]
          if(w+u===0)continue
          const a=3*i,b=3*j
          const x=p[a]-p[b],y=p[a+1]-p[b+1],z=p[a+2]-p[b+2]
          const len=sqrt(x*x+y*y+z*z)+1e-12
          const alpha=material*flex[e]
          const dl=(lengths[e]-len-alpha*lambda[e])/(w+u+alpha)
          lambda[e]+=dl
          const left=w*dl/len,right=u*dl/len
          p[a]+=x*left;p[a+1]+=y*left;p[a+2]+=z*left
          p[b]-=x*right;p[b+1]-=y*right;p[b+2]-=z*right
        }
        // Unilateral skin contact in a local tangent plane. Friction
        // retards slip while allowing a fold to lift off the body.
        for(let i=0,j=0;i<this.count;i++,j+=3){
          if(!movable[i])continue
          const nx=normal[2*i],nz=normal[2*i+1]
          const x=mix(previous[j],skin[j],f),z=mix(previous[j+2],skin[j+2],f)
          const dist=(p[j]-x)*nx+(p[j+2]-z)*nz
          const push=clamp(dist,0,above?.0053:.00365)-dist
          p[j]+=nx*push;p[j+2]+=nz*push
          if(dist<0){
            const anchor=mix(previous[j+1],skin[j+1],f)
            p[j+1]+=clamp(anchor-p[j+1],dist*.32,-dist*.32)
          }
        }
      }
      for(let j=0;j<p.length;j++)v[j]=clamp((p[j]-old[j])/h,-1.7,1.7)
    }
    if(reset)v.fill(0)
    previous.set(skin)
    for(let i=0,j=0;i<this.count;i++,j+=3){
      lift[i]=max(0,(p[j]-skin[j])*normal[i*2]+(p[j+2]-skin[j+2])*normal[i*2+1])
      slip[i]=.0038*Math.tanh((p[j+1]-skin[j+1])/.0038)
      const b=j+(i%this.columns===this.columns-1?1-this.columns:1)*3
      const c=i+this.columns<this.count?j+3*this.columns:j-3*this.columns
      const q=this.rest
      const dx=p[j]-p[b],dy=p[j+1]-p[b+1],dz=p[j+2]-p[b+2]
      const rx=q[j]-q[b],ry=q[j+1]-q[b+1],rz=q[j+2]-q[b+2]
      const axial=(p[j+1]-p[c+1])/(q[j+1]-q[c+1])-1
      strain[i]=clamp((sqrt((dx*dx+dy*dy+dz*dz)/(rx*rx+ry*ry+rz*rz))-1)*.6+.4*axial,-.16,.16)
    }
  }
}

export function makeKnit(profile){
  const race=profile.outfit==='raceKit'
  const crop=['hardtop','contour','duo'].includes(profile.outfit)
  const height=hem(profile),compression=profile.outfit==='contour'?.81:1
  return [
    new KnitPanel(10,6,height,-.037,.085,.097,0,compression),
    new KnitPanel(10,6,height,-.037,.085,.097,1,compression),
    new KnitPanel(16,6,-.104,.168,.161,.123,2,compression),
    new KnitPanel(16,8,crop?.253:.072,.468,.146,.126,3,race?1.36:crop?.87:1.11)
  ]
}
