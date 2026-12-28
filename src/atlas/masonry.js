import * as T from 'three'

// Four original, tileable surface fields. Weathered render, vertical
// run-off, a running bond and aggregate all share one filtered lookup.
// Values are linear data, with a mean close to 0.5 in each channel.
export function masonry(){
  const size=256,pixels=new Uint8Array(size*size*4)
  let seed=1292392
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)/16777216
  const lattice=Float32Array.from({length:size*size},rand)
  const sample=(x,y)=>lattice[(y&255)*256+(x&255)]
  function noise(x,y,w,h){
    const u=x*w/size,v=y*h/size
    const a=Math.floor(u),b=Math.floor(v),i=(a+1)%w,j=(b+1)%h
    const t=u-a,r=v-b
    const p=t*t*(3-2*t),q=r*r*(3-2*r)
    return (sample(a,b)*(1-p)+sample(i,b)*p)*(1-q)+(sample(a,j)*(1-p)+sample(i,j)*p)*q-.5
  }
  const byte=n=>Math.max(0,Math.min(255,128+255*n))
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=(x+size*y)*4
    const grain=rand()-.5
    const pores=noise(x,y,92,92)*.39+grain*.47+(rand()<.016?-.47:0)
    const patina=.41*noise(x,y,5,5)+.38*noise(x,y,14,14)+.33*noise(x,y,37,37)
    const water=.47*noise(x,y,18,3)+.35*noise(x,y,52,8)+.34*noise(x,y,128,4)+.18*noise(x,y,78,21)
    const row=y>>4,stagger=x+16*(row&1)
    const horizontal=(stagger&31)+.5,vertical=(y&15)+.5
    const distance=Math.min(horizontal,32-horizontal,vertical,16-vertical)+pores*.93
    const tone=sample(((stagger>>5)&7)+121,row+98)-.5
    const bond=distance<1.02?.322:distance<1.78?-.205:.54*tone+pores*.24+water*.129
    pixels[k]=byte(patina+pores*.42)
    pixels[k+1]=byte(water)
    pixels[k+2]=byte(bond)
    pixels[k+3]=byte(pores)
  }
  const map=new T.DataTexture(pixels,size,size,T.RGBAFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=2
  map.needsUpdate=true
  return map
}

// Equal-area window averages survive minification. Each pair contains a
// light level and a transmission factor, with correlated spans per floor.
// Mipmapped RG8, about 43 KiB including the complete mip pyramid.
export function rooms(){
  const n=128,pixels=new Uint8Array(2*n*n)
  let state=7183
  const sample=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)>>>8)/16777216
  for(let y=0;y<n;y++){
    const floor=sample(),tint=sample()
    let bank=0
    for(let x=0;x<n;x++){
      if(x%3===0)bank=sample()
      const i=(n*y+x)*2
      const light=.22*floor+.45*bank+.33*sample()
      pixels[i]=light>.667?119+136*sample():0
      pixels[i+1]=255*(.411*tint+.281*bank+.308*sample())
    }
  }
  const map=new T.DataTexture(pixels,n,n,T.RGFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return map
}
