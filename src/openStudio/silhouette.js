// Adapted from Open Studio 3 silhouette.mjs. Use original cut coordinates
// for all masks, before form sliders or the rider's skinning matrices.
const {abs,exp,tanh}=Math
const bell=(x,w)=>exp(-((x/w)**2))
function smooth(u,v,x){
  const a=Math.max(0,Math.min(1,(x-u)/(v-u)))
  return a*a*(3-2*a)
}
export function shapeStudio(pos,zones,study){
  const pattern=pos.slice(),amount=study.fullness*.01,compression=(study.support-50)/50
  for(let j=0,i=0;j<pos.length;j+=3,i+=4){
    const x=pos[j],a=abs(x),y=pos[j+1],z=pos[j+2]
    const mask=(1-smooth(.04,.5,zones[i]/255))*smooth(.032,.101,-z)*
      smooth(.270,.320,y)*(1-smooth(.427,.502,y))*(1-smooth(.128,.186,a))
    if(mask<=0)continue
    const lateral=bell((a>=.026?a:.013+x*x/.052)-.063,.080),center=bell(a,.021)
    // The sculpt supplies the underlying volume. Add a shallow curve below
    // the peak, with a continuous tangent into the supported upper panel.
    // Work in depth, independently of the band width and shoulder sockets.
    const rise=y-.345
    const cradle=(.009*lateral+.005*center)*bell(rise,rise<0?.064:.047)
    const upper=.009*lateral*bell(y-.413,.039)
    const depth=mask*(cradle-upper)
    const width=mask*tanh(40*x)*.010*bell(a-.113,.072)*bell(y-.351,.078)
    const lift=mask*lateral*(.007*bell(y-.408,.058)-.0055*bell(y-.33,.052))
    const weight=mask*bell(y-.355,.090)*(.43+.57*lateral)
    pos[j]+=amount*width
    pos[j+1]+=amount*(lift+weight*.004*compression)
    pos[j+2]-=amount*(depth-weight*.005*compression)
  }
  return pattern
}

// Real-time version of the two coupled three-node columns. The ride supplies
// measured rig accelerations instead of the studio's precomputed gesture.
// Flat fields allow the normal rider preview checkpoint to restore every mode.
const mass=[.9,1,.92],frequency=[1.46,1,.74]
export class StudioResponse{
  constructor(study){
    this.time=NaN
    this.w=13.9+study.support*.105
    this.loss=.215+study.support*.00275
    this.gain=1.22-.0085*study.support
    this.amount=study.dynamic===false?0:study.fullness*.01
    // Share a little more of the load at the upper attachment. Keep the
    // coupling and damping at the lower band continuous through the stroke.
    this.drive=[1.54*(1-.48*study.support*.01),1.43,.82]
    this.lag=study.lag
    this.y=new Float64Array(6)
    this.v=new Float64Array(6)
    this.a=new Float64Array(6)
    this.nodes=new Float32Array(8)
  }
  link(i,j,k,d){
    const f=k*(this.y[j]-this.y[i])+d*(this.v[j]-this.v[i])
    this.a[i]+=f/mass[i%3]
    this.a[j]-=f/mass[j%3]
  }
  step(time,bend,roll,load,contact,air,d){
    if(!this.amount)return
    const dt=time-this.time
    if(dt===0)return
    this.time=time
    const {y,v,a,w,nodes,drive}=this
    if(!(dt>0&&dt<=.15)){
      y.fill(0);v.fill(0);a.fill(0);nodes.fill(0)
      return
    }
    const n=Math.ceil(dt*480),h=dt/n
    const lateral=tanh((d?.ax??0)*.09)
    const force=-4.8*tanh(.17*(d?.ay??0))*(1-.35*bend)-1.2*tanh(contact)+.25*air
    const tilt=.9*lateral+1.3*roll
    const follow=1-exp(-h/this.lag)
    for(let t=0;t<n;t++){
      for(let i=0;i<6;i++){
        const j=i%3,side=i<3?-1:1,k=w*frequency[j]*(1+.018*side)
        a[i]=this.gain*(force+tilt*side)*drive[j]-k*k*y[i]-2*this.loss*k*v[i]
      }
      for(let i=0;i<=3;i+=3){
        this.link(i,i+1,.35*w*w,1.55)
        this.link(i+1,i+2,.42*w*w,1.82)
      }
      for(let j=0;j<3;j++)this.link(j,j+3,.085*w*w,.78)
      for(let i=0;i<6;i++){
        v[i]+=a[i]*h
        y[i]+=v[i]*h
        nodes[i]=this.amount*.031*tanh(y[i]/.031)
      }
      const center=(nodes[1]+nodes[4])*.5
      nodes[6]+=follow*(center-nodes[6])
      nodes[7]+=follow*(-.003*lateral-.004*roll-nodes[7])
    }
  }
}
