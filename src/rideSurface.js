import {holdState,stations,tissuePoint} from './pedalDynamics.js'
import {BufferAttribute,DynamicDrawUsage} from 'three'
import {clamp,smooth} from './route.js'
import {hem} from './fit.js'
import {makeKnit} from './knit.js'

const {abs,exp,min,max}=Math
const bell=(x,w)=>exp(-((x/w)**2))
const stride=13
const grid=(v,a,b,n,u,t)=>((1-u)*v[a]+u*v[b])*(1-t)+((1-u)*v[a+n]+u*v[b+n])*t

// Fit a continuous weight field to each GNM surface once. Skin and kit
// share a welded visible boundary. The solver can slide the textile and
// lift it off the skin but never move the common collar or a hand/cleat.
function bindings(g,profile,panels){
  const {zones,cutPoint,action,fabric}=g.attributes
  const ids=[],maps=[],uv=[],modes=[],samples=[],mixes=[]
  const edge=hem(profile)
  const high=profile.outfit==='contour'||profile.outfit==='hardtop'
  const crop=high||profile.outfit==='duo'
  const race=profile.outfit==='raceKit'
  for(let i=0;i<cutPoint.count;i++){
    const x=cutPoint.getX(i),y=cutPoint.getY(i),z=cutPoint.getZ(i)
    const ax=abs(x),side=+(x>0)
    const arm=zones.getX(i),leg=zones.getZ(i),hand=zones.getW(i)
    const anchor=smooth(-.762,-.682,y)*(1-smooth(.451,.518,y))*(1-smooth(.02,.55,hand))
    if(!anchor)continue
    const trunk=1-smooth(.04,.58,arm)
    const thigh=smooth(-.021,-.139,y)*(1-smooth(-.312,-.439,y))*leg
    const outer=smooth(.113,.198,ax)
    const rear=smooth(.007,.112,z)
    const hip=bell(y+.023,.091)*rear*smooth(.006,.083,ax)*trunk
    const shin=bell(y+.563,.097)*leg*smooth(.047,-.011,z)
    const cuff=1-smooth(.345,.468,fabric.getX(i))
    // The acromion is a rigid landmark. Keep the deltoid moving below
    // it without buckling the short edges on the shoulder cap.
    const acromion=bell(y-.398,.041)*smooth(.127,.17,ax)
    const biceps=action.getW(i)*cuff*(1-.61*acromion)
    const base=anchor*smooth(.013,.066,ax)
    const chest=bell(y-.326,.126)*trunk
    const belly=bell(y-.191,.119)*trunk
    const q=base*(1.08*action.getX(i)+.22*thigh*outer)
    const ham=base*(1.12*action.getY(i)+.15*thigh*outer)
    const calf=base*action.getZ(i)
    const glute=anchor*hip
    const tibia=base*shin
    const shoulder=base*biceps*(1-smooth(.084,.194,fabric.getX(i)))
    const armFlex=base*biceps*smooth(.053,.142,fabric.getX(i))
    // Smoother, shorter propagation into bone-adjacent tissue.
    const spread=q+ham+calf+glute+tibia+shoulder+armFlex
    const breath=anchor*(.00265*chest+.0029*belly)*(.36+.64*smooth(.084,-.061,z))
    const saddle=glute*smooth(.108,.044,ax)*bell(y+.083,.066)
    let panel=0,weight=0,centerX=0,centerZ=0
    if(trunk>.001){
      const band=high?.125+.017*rear+.012*smooth(.021,.14,ax):
        (crop?.081:.104)+.022*rear+.026*smooth(.018,.165,ax)
      const hemY=edge+.014*smooth(.082,.181,ax)
      if(y>hemY&&y<band){
        panel=y<-.068?side:2
        if(panel<2){
          centerX=(side?1:-1)*(.096-.098*y)
          centerZ=-.011-.076*y
        }
        // Short-leg tubes join at the pelvis. Taper independent sliding
        // through the inseam and fade at the bonded edges.
        const join=smooth(.0,.041,abs(y+.068))
        weight=join*smooth(hemY,hemY+.018,y)*(1-smooth(band-.026,band,y))
        weight*=panel<2?smooth(.012,.066,ax):1
      }else{
        const low=panels[3].base
        const front=profile.outfit==='contour'?.368+1.25*(Math.hypot(ax,.008)-.008):.413
        const upper=race?.473:min(.457,front*(1-rear)+(.338+.045*smooth(.036,.142,ax))*rear)
        const bound=min(.178,.18-.071*smooth(.366,.454,y))
        weight=smooth(low+.007,low+.032,y)*(1-smooth(upper-.026,upper,y))*(1-smooth(bound-.029,bound,ax))
        panel=3
      }
      weight*=anchor*trunk
    }
    if(spread<.0002&&abs(breath)<.00001&&!weight)continue
    const [a,b,u,v]=panels[panel].locate(x-centerX,y,z-centerZ)
    ids.push(i)
    const tx=(side?-1:1)*(.116+.71*arm),tz=-.096+.061*arm
    const ty=Math.sqrt(1-tx*tx-tz*tz)
    modes.push(q,ham,calf,glute,tibia,shoulder,armFlex,breath,saddle,weight,tx,ty,tz)
    for(let l=0;l<7;l++){
      const s=tissuePoint(l,y,fabric.getX(i))
      const j=min(stations-2,Math.floor(s))
      samples.push((7*side+l)*stations+j)
      mixes.push(s-j)
    }
    maps.push(7*side,panel,a,b)
    uv.push(u,v)
  }
  return {ids:Uint16Array.from(ids),maps:Uint16Array.from(maps),
    modes:Float32Array.from(modes),uv:Float32Array.from(uv),
    samples:Uint8Array.from(samples),mixes:Float32Array.from(mixes)}
}

export function rideSurface(g,profile){
  const attr=g.attributes.position,point=attr.array,normal=g.attributes.normal.array
  const live=new BufferAttribute(new Float32Array(attr.count*4),4).setUsage(DynamicDrawUsage)
  g.setAttribute('living',live)
  attr.setUsage(DynamicDrawUsage)
  let rest,patch,panels,serial=-1,drawn=false
  // Opt-in dense reconstruction for the native drawing bridge and WebGPU.
  // With no owner the JavaScript path below remains the only writer.
  const surface={arrays:[point,live.array],revision:0,restore(d){unpose();apply(d)}}
  for(const a of surface.arrays)Object.defineProperty(a,'pelagicPose',{value:surface})
  function unpose(){
    if(!drawn)return
    if(surface)surface.sent=false
    point.set(rest)
    live.array.fill(0)
    live.needsUpdate=attr.needsUpdate=true
    drawn=false
  }
  function resize(){
    if(surface){surface.revision++;surface.sent=false}
    rest?.set(point)
    drawn=false
  }
  function apply(d){
    if(!d){unpose();return}
    if(serial===d.serial&&drawn)return
    if(!patch){
      panels=makeKnit(profile)
      patch=bindings(g,profile,panels)
      rest=point.slice()
    }
    if(serial!==d.serial){
      const cut=d.reset||d.serial!==serial+1
      for(const panel of panels)panel.solve(d,cut)
      serial=d.serial
    }
    if(surface?.project?.(rest,normal,patch,panels,d)){drawn=true;return}
    if(surface)surface.sent=false
    const {ids,maps,modes:w,uv,samples,mixes}=patch
    const {skin,glide,radial:recovery,tension}=d
    const data=live.array
    const seated=1-d.rise
    for(let j=0,m=0,c=0;j<ids.length;j++,m+=stride,c+=4){
      const i=ids[j],idx=3*i,k=maps[c]
      let bulge=0,slide=0,tone=0
      for(let l=0;l<7;l++){
        const q=w[m+l]
        if(q===0)continue
        const a=samples[j*7+l],f=mixes[j*7+l]
        const correction=recovery[a]+(recovery[a+1]-recovery[a])*f
        bulge+=q*(skin[k+l]+correction)
        slide+=q*(glide[a]+(glide[a+1]-glide[a])*f)
        tone+=q*tension[k+l]
      }
      const seat=w[m+8]*seated
      const expansion=w[m+7]*d.breath
      const base=(bulge+expansion)*(1-.75*seat)-.0024*seat
      let lift=0,slip=0,strain=0
      const mask=w[m+9]
      if(mask>0){
        const panel=panels[maps[c+1]],a=maps[c+2],b=maps[c+3]
        const u=uv[2*j],v=uv[2*j+1],n=panel.columns
        lift=mask*grid(panel.lift,a,b,n,u,v)
        slip=mask*grid(panel.slip,a,b,n,u,v)
        strain=mask*grid(panel.strain,a,b,n,u,v)
      }
      const radial=clamp(base+lift,-.0048,.0105)
      // Remove the normal component of the longitudinal slide. Material
      // coordinates stay sewn to the displaced vertices, including shadows.
      const along=clamp(slide+slip,-.006,.006)
      const dx=w[m+10]*along,dy=w[m+11]*along,dz=w[m+12]*along
      const r=radial-dx*normal[idx]-dy*normal[idx+1]-dz*normal[idx+2]
      point[idx]=rest[idx]+normal[idx]*r+dx
      point[idx+1]=rest[idx+1]+normal[idx+1]*r+dy
      point[idx+2]=rest[idx+2]+normal[idx+2]*r+dz
      data[4*i]=radial
      data[4*i+1]=strain
      data[4*i+2]=slip
      data[4*i+3]=min(1,tone)
    }
    live.needsUpdate=attr.needsUpdate=true
    drawn=true
  }
  function checkpoint(){
    const id=serial
    const restore=panels?.map(p=>holdState(p,['p','v','skin','previous','lift','slip','strain']))
    return ()=>{
      unpose()
      serial=id
      restore?.forEach(fn=>fn())
    }
  }
  return {apply,resize,unpose,checkpoint,invalidate(){serial=-1;unpose()},get panels(){return panels},get binding(){return patch}}
}
