import {shoreSurvey} from './shoreDetail.js'
import * as T from 'three'

// 32 strips in a circular texture. The world keeps 27 live around the
// rider, so the guard strips and their coarser mip levels stay off camera.
// R is height in the tidal zone. G averages the fraction of exposed land
// over successively wider areas to estimate how sheltered the water is.
const width=1024,rows=32,slots=32,height=rows*slots
const metresX=3.25,metresZ=72/rows
export const bedSize=`vec2(${width*metresX}.,${height*metresZ}.)`

export class Seabed {
  constructor(){
    this.data=new Uint8Array(width*height*2)
    const t=this.texture=new T.DataTexture(this.data,width,height,T.RGFormat)
    t.wrapT=T.RepeatWrapping
    t.magFilter=T.LinearFilter
    t.minFilter=T.LinearMipmapLinearFilter
    t.generateMipmaps=true
  }

  // Rasterize the actual graded coast, including the irregular cliff and
  // bridge profiles. Only a newly streamed strip ever needs resampling.
  add(start,geometry,strip){
    const offset=((start/72)&(slots-1))*width*rows
    if(strip)this.data.set(strip,offset*2)
    else this.raster(geometry,this.data,offset)
    this.texture.needsUpdate=true
  }
  raster(geometry,data=new Uint8Array(2*width*rows),offset=0){
    const p=geometry.attributes.position.array,index=shoreSurvey(geometry)
    data.fill(0,2*offset,2*(offset+width*rows))
    for(let i=0;i<index.length;i+=3){
      const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
      const ya=p[a+1],yb=p[b+1],yc=p[c+1]
      if(Math.max(ya,yb,yc)<-16)continue
      const ax=p[a]/metresX+width/2-.5,bx=p[b]/metresX+width/2-.5,cx=p[c]/metresX+width/2-.5
      const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx)))
      const right=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)))
      if(right<left)continue
      const az=-p[a+2]/metresZ-.5,bz=-p[b+2]/metresZ-.5,cz=-p[c+2]/metresZ-.5
      const row=Math.ceil(Math.min(az,bz,cz)),end=Math.floor(Math.max(az,bz,cz))
      const denom=(bx-ax)*(cz-az)-(cx-ax)*(bz-az)
      if(Math.abs(denom)<1e-8)continue
      const du=(cz-az)/denom,dv=(az-bz)/denom
      for(let j=row;j<=end;j++){
        let u=du*(left-ax)-(cx-ax)*(j-az)/denom
        let v=dv*(left-ax)+(bx-ax)*(j-az)/denom
        let k=2*(offset+j*width+left)
        for(let x=left;x<=right;x++,k+=2,u+=du,v+=dv){
          if(u<-.00001||v<-.00001||u+v>1.00001)continue
          const y=ya+(yb-ya)*u+(yc-ya)*v
          data[k]=Math.max(0,Math.min(255,128+8*y))
          data[k+1]=Math.max(0,Math.min(255,191+112*y))
        }
      }
    }
    return data
  }
}

// Transform shared by the visible outer islands and the tidal chart.
export const channelScale=2.37
export function outerChain(s){
  const t=s*Math.PI*2/8192
  return {
    x:1940+183*Math.sin(t*3)+107*Math.sin(t*5),
    s:s+4390+112*Math.sin(t*4),
    rise:.992+.29*Math.sin(t*3+.8)
  }
}

// Distance to the nearest volcanic shore over one 8,192 m terrain cycle.
// Two chamfer sweeps at 8 m resolution give a smooth fringing reef without
// tracing the whole coast per pixel or extending the live bed past 27 tiles.
export function reefDistance(relief){
  const w=1024,h=1024,N=h*w,dist=new Uint8Array(N).fill(255)
  for(let y=0;y<h;y++){
    const chain=outerChain(y*8)
    const waterline=255*Math.sqrt((16+8/chain.rise)/768)
    for(let i=32;i<w;i++){
      const x=i*8-2304
      if(x<2016){
        if(relief[y*2048+512+x/4]>=37)dist[y*w+i]=0
      }else{
        const u=(x-chain.x)/channelScale
        if(u<128||u>2040)continue
        const row=Math.round((chain.s+u*.32)*.25)&2047
        if(relief[row*1024+512+Math.round(u/4)]>=waterline)dist[y*w+i]=0
      }
    }
  }
  // Scan an extra 32 rows on each side so the closest headland may wrap.
  for(let i=-32*w;i<N;i++){
    const k=i&(N-1),j=(i-w)&(N-1)
    dist[k]=Math.min(dist[k],dist[(k-1)&(N-1)]+8,dist[j]+8,
      dist[(j-1)&(N-1)]+11,dist[(j+1)&(N-1)]+11)
  }
  for(let i=N+32*w-1;i>=0;i--){
    const k=i&(N-1),j=(i+w)&(N-1)
    dist[k]=Math.min(dist[k],dist[(k+1)&(N-1)]+8,dist[j]+8,
      dist[(j-1)&(N-1)]+11,dist[(j+1)&(N-1)]+11)
  }
  const tex=new T.DataTexture(dist,w,h,T.RedFormat)
  tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}
