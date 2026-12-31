// SPDX-License-Identifier: MIT
import * as T from 'three'

// A single-channel visibility field extends the live shadow-map beyond the
// camera's short near range. It follows the moving road rather than screen
// pixels. Only crown and support footprints are recomputed at sector changes.
const W=112,H=896,half=10.5,extent=448
export class Penumbra{
  constructor(ctx){
    this.ctx=ctx
    this.trees=[]
    this.piers=[]
    this.band={value:0}
    this.pixels=new Uint8Array(W*H)
    const map=this.map=new T.DataTexture(this.pixels,W,H,T.RedFormat)
    map.minFilter=map.magFilter=T.LinearFilter
    map.generateMipmaps=false
    this.texture={value:map}
  }
  project(obj,kind){
    const r=this.ctx.route.sample(obj.s,true)
    const sun=this.sun
    const a=sun.x*r.dn+sun.z*r.dx,v=sun.x*r.dx-sun.z*r.dn
    const mag=Math.max(.001,Math.hypot(a,v))
    const rise=Math.max(.263,sun.y)
    const along=(obj.s-this.band.value)
    const h=obj.height
    const x=obj.lane-a*h/rise,y=along-v*h/rise
    const width=obj.radius,run=width/rise
    const ux=a/mag,uy=v/mag
    const mx=width+Math.abs(ux)*run,my=width+Math.abs(uy)*run
    const l=Math.max(0,Math.floor((x-mx+half)*W/(2*half)))
    const rr=Math.min(W,Math.ceil((x+mx+half)*W/(2*half)))
    const lo=Math.max(0,Math.floor((y-my)*H/extent)),hi=Math.min(H,Math.ceil((y+my)*H/extent))
    for(let j=lo;j<hi;j++)for(let i=l;i<rr;i++){
      const px=(i+.5)*(2*half)/W-half-x,py=(j+.5)*extent/H-y
      const u=(px*ux+py*uy)/run,t=(px*uy-py*ux)/width
      const d=u*u+t*t
      if(d>1)continue
      const darkness=kind==='trunk'?176:kind==='pier'?215:157
      const weight=(1-d)*Math.min(2.7,1+1.8*d)
      const index=j*W+i
      this.pixels[index]=Math.max(this.pixels[index],Math.round(darkness*weight))
    }
  }
  update(s,high){
    const n=Math.floor(s/13)
    const sun=this.sun=this.ctx.finishes.uniforms.krSun.value
    const key=n+'|'+high+'|'+Math.round(sun.y*13)+'|'+Math.round(sun.x*13)
    if(key===this.key)return
    this.key=key
    this.band.value=n*13-143
    this.pixels.fill(0)
    for(const obj of this.trees){
      this.project(obj,'crown')
      if(high)this.project({...obj,height:obj.height*.37,radius:.478},'trunk')
    }
    for(const obj of this.piers)this.project(obj,'pier')
    this.map.needsUpdate=true
  }
  dispose(){this.map.dispose()}
}
