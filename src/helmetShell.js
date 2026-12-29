import * as T from 'three'
import {paint} from './models.js'
import {PI,smooth,cos,sin} from './route.js'

// Every longitudinal section has the same edge loops. Centrelines bow
// toward the temples. Each opening has its own bevel, dark wall and floor
// so lighting never breaks into a staircase across a cylindrical grid.
export function shellGeometry(signal,base,city=false,trail=false,powder=false){
  const paintBase=paint(base),accent=paint(signal),graphite=paint(0x242932)
  const finish=paint(city?0x2a2632:0xf1f2e9)
  const foam=paint(0x101319),shade=paint(0x07090d)
  const vertices=[],tint=[],indices=[]
  const longitudinal=68
  let width=0
  for(let j=0;j<=longitudinal;j++){
    const phi=(j/longitudinal-.5)*(PI-.0008)
    const q=sin(phi),depth=cos(phi)
    const columns=[]
    function edge(theta,d,c){
      columns.push([theta,d,c])
    }
    edge(0,0,finish.clone().lerp(accent,.95))
    const widthMark=.027+.025*smooth(.37,.84,q)
    edge(widthMark,0,accent);edge(widthMark+.009,0,finish)
    let angle=widthMark+.009
    // Axis, peak half width, centre and length in normalised Z.
    for(const [slot,[axis,radius,mid,span]] of [
      [.236,.077,-.035,.879],[.608,.101,-.003,.785],[1.051,.092,.074,.655]
    ].entries()){
      const f=(q-mid)/span
      const curve=(.057+.026*slot)*cos((q+.16)*2.8)
      const centre=axis+curve
      const v=Math.max(0,1-f**6)
      const reach=Math.sqrt(v)
      const gap=.009+radius*reach*(powder?.54:1)
      const well=smooth(0,.51,v)*(powder?.43:1)
      const length=centre-gap-angle
      for(const t of [.21,.46,.74,.94])edge(angle+t*length,0,finish)
      for(const [t,d,a] of [[-1,0,0],[-.887,.039,.06],[-.774,.224,.72],[-.698,.871,1],
        [-.597,1,1],[0,.974,1],[.597,1,1],[.698,.871,1],[.774,.224,.72],[.887,.039,.06],[1,0,0]]){
        const ink=finish.clone().lerp(d>.5?shade:graphite,a*well)
        edge(centre+t*gap,well*d,ink)
      }
      angle=centre+gap
    }
    const edgeStart=Math.max(angle+.028,1.284+.065*sin(2.57*q))
    const accentEdge=paintBase.clone().lerp(graphite,city?.7:.23)
    edge((angle+edgeStart)*.5,0,finish)
    edge(edgeStart,0,finish)
    edge(edgeStart+.016,0,accentEdge)
    edge(1.397,0,accentEdge)
    edge(1.486,0,accentEdge)
    edge(1.501,.027,graphite)
    edge(1.568,.114,graphite)
    edge(1.58,.257,foam)
    edge(1.58,.763,foam)
    edge(1.54,.946,foam)
    edge(1.381,1,foam)
    const row=vertices.length/3
    const n=columns.length-1
    width=2*n+1
    for(let i=-n;i<=n;i++){
      const [a,d,c]=columns[Math.abs(i)]
      const radius=depth*(1-(a>1.48?.149:.103)*d)
      const X=Math.sign(i)*sin(a)*radius,Y=cos(a)*radius
      const y=.035+.107*Y-.0194*q-.006*X*X-(trail?.006:0)*smooth(.19,.93,q)
      vertices.push(.104*X,y,.009+q*(trail?.141:.145))
      tint.push(c.r,c.g,c.b)
      if(!j||i===-n)continue
      const at=row+i+n,before=at-width
      indices.push(before-1,at-1,before,before,at-1,at)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function shellMaterial(){
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.292,metalness:.108})
  material.customProgramCacheKey=()=> 'vented-helmet'
  material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec3 viewDir=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-viewDir,normal),viewMatrix);
      float sky=smoothstep(-.14,.28,ray.y);
      float fres=pow(clamp(1.-dot(viewDir,normal),0.,1.),4.);
      float coverage=smoothstep(.0018,.018,dot(diffuseColor.rgb,vec3(.333)));
      float skyStrip=1.-smoothstep(.005,.112,abs(ray.y-.296+.114*ray.z));
      reflectedLight.indirectSpecular+=coverage*(.035+.28*fres)*
        (sky*vec3(.566,.791,.962)+skyStrip*vec3(.893,.978,1.));
    `)
  }
  return material
}
