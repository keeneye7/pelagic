// SPDX-License-Identifier: MIT
// Spectral coefficients & two-layer model adapted from Ediz Ege Mercan's
// Nobody, src/cizici/renk.ts, 285b40c7970913da2d9d978711de83ea645ffe45.
// Copyright (c) 2026 Ediz Ege Mercan. See public/licenses/nobody.txt.
// Hemoglobin: omlc.org/spectra/hemoglobin . Skin: omlc.org/news/jan98/skinoptics.html .
// The table is relative to Yuna's existing albedo, with a single fixed
// oxygen coordinate. No portrait, identity field or captured illumination.
const HBO2=[266232,466840,480360,246072,102580,62816,44480,33209.2,26629.2,23684.4,20932.8,20035.2,24202.4,39956.8,53236,43016,32613.2,44496,50104,14400.8,3200,1506,942,610,442,368,319.6,294,277.6,276,290]
const HB=[223296,303956,407560,528600,413280,103292,23388.8,16156.4,14550,16684,20862,25773.6,31589.6,39036.4,46592,53412,53788,45072,37020,28324.4,14677.2,9443.6,6509.6,5148.8,4345.2,3750.12,3226.56,2795.12,2407.92,2051.96,1794.28]
const X=[0.01431,0.04351,0.13438,0.2839,0.34828,0.3362,0.2908,0.19536,0.09564,0.03201,0.0049,0.0093,0.06327,0.1655,0.2904,0.43345,0.5945,0.7621,0.9163,1.0263,1.0622,1.0026,0.85445,0.6424,0.4479,0.2835,0.1649,0.0874,0.04677,0.0227,0.01136]
const Y=[0.000396,0.00121,0.004,0.0116,0.023,0.038,0.06,0.09098,0.13902,0.20802,0.323,0.503,0.71,0.862,0.954,0.99495,0.995,0.952,0.87,0.757,0.631,0.503,0.381,0.265,0.175,0.107,0.061,0.032,0.017,0.00821,0.0041]
const Z=[0.06785,0.2074,0.6456,1.3856,1.74706,1.77211,1.6692,1.28764,0.81295,0.46518,0.272,0.1582,0.07825,0.04216,0.0203,0.00875,0.0039,0.0021,0.00165,0.0011,0.0008,0.00034,0.00019,0.00005,0.00002,0,0,0,0,0,0]
const D65=[82.7549,91.486,93.4318,86.6823,104.865,117.008,117.812,114.861,115.923,108.811,109.354,107.802,104.79,107.689,104.405,104.046,100,96.3342,95.788,88.6856,90.0062,89.5991,87.6987,83.2886,83.6992,80.0268,80.2146,82.2778,78.2842,69.7213,71.6091]

const spectrum=D65.map((w,i)=>{
  const nm=400+10*i
  return {
    xyz:[w*X[i],w*Y[i],w*Z[i]],
    pigment:6.6e10*nm**-3.33,
    base:7.84e7*nm**-3.255,
    blood:5.356e-4*(.76*HBO2[i]+.24*HB[i]),
    scatter:2.3*(nm/500)**-1.421
  }
})
export function reflectance(melanin,blood){
  let x=0,y=0,z=0
  for(const band of spectrum){
    const {scatter,base,xyz}=band
    const a=1+1.6*(base+(band.pigment-base)*melanin)/scatter
    const b=1+1.6*(base+(band.blood-base)*blood)/scatter
    const dermis=1/(b+Math.sqrt(b*b-1))
    const q=Math.sqrt(a*a-1),depth=q*scatter*.06
    const path=a*Math.sinh(depth)+q*Math.cosh(depth)
    const r=Math.sinh(depth)/path,t=q/path
    const combined=r+t*t*dermis/(1-r*dermis)
    const value=.47*combined/(1-.53*combined)
    x+=xyz[0]*value;y+=xyz[1]*value;z+=xyz[2]*value
  }
  // Reference white and absolute integration scale cancel in the ratio.
  return [3.2404542*x-1.5371385*y-.4985314*z,-.969266*x+1.8760108*y+.041556*z,
    .0556434*x-.2040259*y+1.0572252*z]
}

// Zero deviation has an exact texel at (16,16). Two independently
// varied coordinates around a neutral reference. These are art settings.
export const width=33
export function buildToneTable(){
  const half=(width-1)/2,ref=reflectance(.017,.006)
  const texels=new Uint8Array(width*width*4)
  for(let y=0;y<width;y++)for(let x=0;x<width;x++){
    const tone=reflectance(.017*2**((x-half)/half),.006*3**((y-half)/half))
    const k=4*(width*y+x)
    for(let j=0;j<3;j++)texels[k+j]=Math.round(128*Math.min(1.99,Math.max(0,tone[j]/ref[j])))
    texels[k+3]=255
  }
  return texels
}
