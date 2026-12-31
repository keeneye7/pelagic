// SPDX-License-Identifier: MIT
import * as T from 'three'
import {roofMapSize} from './frontage.js'

// The same projected silhouette crosses the grass, road and pavements. The
// regular shadow map supplies nearby contact detail. This map covers the
// two banks outside its radius using a single R8 texel per square metre.
const size=roofMapSize,half=size*.5
const common=`
  varying vec2 vKrGround;
  uniform sampler2D krGroundMask;
  uniform vec2 krGroundAnchor;
  float groundShadowKr(){
    vec2 uvKr=(vKrGround-krGroundAnchor)/${size}.;
    float edgeKr=1.-smoothstep(.361,.488,max(abs(uvKr.x),abs(uvKr.y)));
    return texture2D(krGroundMask,.5+uvKr).r*edgeKr;
  }
`
export function groundShader(shader,ctx){
  shader.uniforms.krGroundMask=ctx.sunprint.map
  shader.uniforms.krGroundAnchor=ctx.sunprint.anchor
  shader.vertexShader='varying vec2 vKrGround;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\nvKrGround=position.xz;')
  shader.fragmentShader=common+shader.fragmentShader
}

export class Sunprint{
  constructor(ctx){
    this.ctx=ctx
    this.anchor={value:new T.Vector2()}
    const pixels=this.pixels=new Uint8Array(size*size)
    const map=new T.DataTexture(pixels,size,size,T.RedFormat)
    map.minFilter=map.magFilter=T.LinearFilter
    map.generateMipmaps=false
    this.map={value:map}
    if(ctx.special?.buildings?.length){
      this.heights=new Uint8Array(size*size)
      const roofs=this.roofs=new T.DataTexture(this.heights,size,size,T.RedFormat)
      roofs.minFilter=roofs.magFilter=T.LinearFilter
      roofs.generateMipmaps=false
      ctx.finishes.uniforms.krRoofs={value:roofs}
      ctx.finishes.uniforms.krRoofOrigin=this.anchor
    }
  }
  stamp(x,z,ux,uz,length,width,strength,round=false,pixels=this.pixels){
    x+=half-this.anchor.value.x
    z+=half-this.anchor.value.y
    const dx=Math.abs(ux)*length+Math.abs(uz)*width+1.6
    const dz=Math.abs(uz)*length+Math.abs(ux)*width+1.6
    if(x< -dx||z< -dz||x>=size+dx||z>=size+dz)return
    const minx=Math.max(0,Math.floor(x-dx)),maxx=Math.min(size,Math.ceil(x+dx))
    const minz=Math.max(0,Math.floor(z-dz)),maxz=Math.min(size,Math.ceil(z+dz))
    for(let j=minz;j<maxz;j++)for(let i=minx;i<maxx;i++){
      const k=j*size+i
      if(pixels[k]>=strength)continue
      const px=i+.5-x,pz=j+.5-z
      const u=px*ux+pz*uz,v=px*uz-pz*ux
      const aa=round?
        Math.min(1,(1-u*u/(length*length)-v*v/(width*width))*1.47):
        Math.min(1,.501+.521*Math.min(length-Math.abs(u),width-Math.abs(v)))
      if(aa>0)pixels[k]=Math.max(pixels[k],Math.round(aa*strength))
    }
  }
  update(mid,high){
    const {finishes,primary,corridor,penumbra,route,special}=this.ctx
    const sun=finishes.uniforms.krSun.value
    const group=Math.floor(mid.s/26)
    const detail=!!this.roofs&&finishes.uniforms.krCivil.value>.5
    const key=group+'|'+high+'|'+detail+'|'+Math.round(sun.x*24)+'|'+Math.round(sun.y*24)
    if(key===this.key)return
    this.key=key
    this.pixels.fill(0)
    if(detail)this.heights.fill(0)
    this.anchor.value.set(Math.round(mid.x),Math.round(mid.z))
    const xSun=sun.x/Math.max(.276,sun.y),zSun=sun.z/Math.max(.276,sun.y)
    const layer=(x,z,y,ux,uz,run,w)=>{
      if(Math.abs(x-mid.x)>313||Math.abs(z-mid.z)>313)return
      const rise=Math.max(0,y-mid.y)
      this.stamp(x-rise*xSun,z-rise*zSun,ux,uz,run+.83,w*.5,214)
      this.stamp(x,z,ux,uz,run+.42,w*.472,93)
    }
    for(const c of primary){
      if(Math.hypot(mid.x-c.x,mid.z-c.z)>489)continue
      for(let k=0;k<c.line.length;k+=29.8){
        const q=c.line.frame(k+14.9,14.9)
        layer(q.x,q.z,c.top,Math.cos(q.a),-Math.sin(q.a),q.d*.5,c.profile.width)
      }
    }
    for(const deck of corridor.decks)for(const q of deck.spans){
      if(Math.abs(q.x-mid.x)>313||Math.abs(q.z-mid.z)>313)continue
      layer(q.x,q.z,q.base,Math.sin(q.yaw),Math.cos(q.yaw),q.distance*.5,deck.row.width)
    }
    if(high)for(const [x,n,base,w,d,h,a] of special?.buildings??[]){
      if(Math.abs(x-mid.x)>346||Math.abs(-n-mid.z)>346)continue
      const c=Math.cos(a),v=-Math.sin(a)
      if(detail)this.stamp(x,-n,c,v,w*.5,d*.5,Math.min(255,base+h),false,this.heights)
      // Contact band around a mapped ground footprint, independent of sun.
      this.stamp(x,-n,c,v,w*.5+1.07,d*.5+1.07,137)
      if(h<9)continue
      const dx=xSun*h,dz=zSun*h,len=Math.hypot(dx,dz)
      const ux=len>.02?dx/len:1,uz=len>.02?dz/len:0
      const width=Math.abs(c*uz-v*ux)*w+Math.abs(c*ux+v*uz)*d
      this.stamp(x-dx*.5,-n-dz*.5,ux,uz,len*.5,width*.457,143)
    }
    for(const t of penumbra.trees){
      const r=route.sample(t.s,true)
      const x=r.x+t.lane*r.dn,z=r.z+t.lane*r.dx
      this.stamp(x,z,1,0,1.781,1.781,97,true)
      this.stamp(x-t.height*xSun,z-t.height*zSun,1,0,t.radius*1.28,t.radius*1.29,122,true)
    }
    if(detail)this.roofs.needsUpdate=true
    this.map.value.needsUpdate=true
  }
  dispose(){this.map.value.dispose();this.roofs?.dispose()}
}
