// Convert the Kit's ENH architecture to the two normalized byte attributes of
// ThreeRT virtual geometry. The same data shades the camera and shadow proxies.
const byte=v=>Math.min(255,Math.max(0,Math.round(v*255)))
export function panels(g){
  const {position,normal,panel,color}=g.attributes
  const n=position.count,uv=new Float32Array(n*2)
  const surf=new Uint8Array(n*4),paint=new Uint8Array(n*4)
  for(let i=0;i<n;i++){
    const j=i*4,k=panel.getZ(i),type=Math.floor(k)
    const face=type>=5,glass=type===2,lit=type===3
    const roughness=face?.69:Math.abs(panel.getW(i))
    const parcel=(k-type)*512/192
    surf[j]=byte(roughness)
    surf[j+1]=byte(type===1?.43:glass?.28:.02)
    surf[j+2]=lit?255:0
    surf[j+3]=face?Math.min(255,(type-4)*51):0
    paint[j]=color.array[i*3]
    paint[j+1]=color.array[i*3+1]
    paint[j+2]=color.array[i*3+2]
    paint[j+3]=byte(parcel)
    uv[i*2]=panel.getX(i)/64
    uv[i*2+1]=panel.getY(i)/64
  }
  return {position:position.array,normal:normal.array,uv,surf,paint,index:Uint32Array.from(g.index.array)}
}
