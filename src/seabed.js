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
  add(start,geometry){
    const p=geometry.attributes.position.array,index=geometry.index.array
    const offset=((start/72)&(slots-1))*width*rows
    const data=this.data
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
    // Multiple additions on a seek coalesce to one GPU upload at draw time.
    this.texture.needsUpdate=true
  }
}
