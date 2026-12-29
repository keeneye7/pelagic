// SPDX-License-Identifier: MIT
import {CatmullRomCurve3,Vector3} from 'three'
import {clamp,mix,smooth,mod} from '../route.js'

// Scenic traffic on the game river. Use the actual spans in the course
// file, then sweep the full hull through every turn in the geometry test.
// This is neither a navigational chart nor a representation of a service.
function riverX(bank,n){
  let i=1
  while(i<bank.length-1&&bank[i][1]<n)i++
  const [x,a]=bank[i-1],[y,b]=bank[i]
  return mix(x,y,clamp((n-a)/(b-a)))
}

export function shippingLane({banks,bridges}){
  const gates=bridges.map(({axis:[a,b],pierOffsets:[p,q]})=>{
    const dx=b[0]-a[0],dn=b[1]-a[1],w=Math.hypot(dx,dn)
    return {east:a[0]+dx*.5*(p+q)/w,north:a[1]+dn*.5*(p+q)/w,slope:-dn/dx}
  })
  const mid=n=>(riverX(banks.west,n)+riverX(banks.east,n))*.5
  function centre(n){
    let x=(mid(n-54)+mid(n-24)*2+mid(n)*3+mid(n+24)*2+mid(n+54))/9
    for(const g of gates){
      const d=n-g.north
      if(Math.abs(d)<105)x=mix(g.east+g.slope*d,x,smooth(19,105,Math.abs(d)))
    }
    return x
  }
  // Offset the two fairways along the normal to the centreline. Turn well
  // beyond the two ends of the ride, widening before the turn.
  const low=-2040,high=2420,nodes=[],v=new Vector3(),u=new Vector3()
  function cross(n,angle){
    const k=(centre(n+9)-centre(n-9))/18
    const radius=20-11.4*smooth(0,146,Math.min(high-n,n-low))
    const a=radius*Math.cos(angle)/Math.hypot(1,k),b=radius*Math.sin(angle)/Math.hypot(1,k)
    nodes.push(new Vector3(centre(n)+a+b*k,0,-n+a*k-b))
  }
  for(let n=low;n<high;n+=20)cross(n,0)
  for(let i=0;i<8;i++)cross(high,Math.PI*i/8)
  for(let n=high;n>low;n-=20)cross(n,Math.PI)
  for(let i=0;i<8;i++)cross(low,Math.PI*(1+i/8))
  const path=new CatmullRomCurve3(nodes,true)
  path.arcLengthDivisions=nodes.length*7
  const length=path.getLength()
  const point=(d,out)=>path.getPointAt(mod(d,length)/length,out)
  function position(distance,out){
    point(distance,out)
    point(distance-5.7,v)
    point(distance+5.7,u)
    return Math.atan2(v.z-u.z,u.x-v.x)
  }
  return {length,position}
}
