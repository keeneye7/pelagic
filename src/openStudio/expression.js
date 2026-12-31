// Small relative facial deformations in anatomical coordinates. Distances
// in mm here, converted to metres when writing morph targets. Neither
// the eyeball nor the boundary at the neck is part of the correction.
const {abs,sign,exp,sin,cos,PI,min,max}=Math
const bell=(x,c,w)=>exp(-(((x-c)/w)**2))
function ramp(x,a,b){
  const u=min(1,max(0,(x-a)/(b-a)))
  return u*u*(3-2*u)
}
export function fields(x,y,z){
  const f=ramp(-z,35,84)*(1-ramp(-y,95,115))
  if(!f)return null
  const d=abs(x),s=sign(x)
  const brow=bell(y,18-.0035*(d-30)**2,12.4)*bell(d,29,22)*ramp(y,6,15)
  const browEnd=brow*ramp(d,20,46)
  const cheek=bell(y,-26,16)*bell(d,35,20)*ramp(-y,7,18)
  const crease=bell(y,-48,15)*bell(d,21-.23*(y+48),5)
  const corner=bell(y,-60,11.8)*bell(d,23,11)
  const lip=bell(y,-63,10.3)*bell(d,10,13)
  const nose=bell(y,-36,6.5)*bell(d,13,6.2)
  const chin=bell(y,-83,19)*bell(d,5,28)
  return [
    [f*s*(.09*brow-.31*browEnd),f*(1.83*brow-.68*browEnd+.48*s*brow),f*(.18*brow-.29*browEnd)],
    [f*s*(1.47*corner+.6*cheek+.15*crease),f*(1.69*cheek+1.62*corner+.28*lip+.59*crease),
      f*(.96*corner-.81*cheek+.38*crease+.03*lip)],
    [f*s*.52*nose+.22*f*chin,f*(.22*nose-.21*chin),f*(-.31*nose-.14*cheek+.16*chin)]
  ]
}

export function addExpression(face){
  const g=face.geometry,{position,normal,cosmetics}=g.attributes
  if(g.morphAttributes.position?.length!==3||!g.morphTargetsRelative)return
  const layers=['browLift','cheekLift','alarBreath']
  const targets=layers.map(()=>position.clone())
  for(let i=0;i<position.count;i++){
    const fieldsHere=cosmetics.getX(i)===0&&fields(position.getX(i)*1000,position.getY(i)*1000,position.getZ(i)*1000)
    for(let j=0;j<layers.length;j++){
      const m=fieldsHere&&fieldsHere[j]
      targets[j].setXYZ(i,...(m?m.map(c=>c*.001):[0,0,0]))
    }
  }
  // Matching normal deltas preserve the angle of highlights. Normals
  // on the live collar must start in exactly the same state both times.
  const scratch=new g.constructor()
  scratch.setIndex(g.index)
  const pos=position.clone()
  scratch.setAttribute('position',pos)
  scratch.computeVertexNormals()
  const before=scratch.attributes.normal.array.slice()
  for(const [j,target] of targets.entries()){
    for(let i=0;i<pos.array.length;i++)pos.array[i]=position.array[i]+target.array[i]
    scratch.computeVertexNormals()
    const dn=normal.clone()
    for(let i=0;i<dn.array.length;i++)dn.array[i]=scratch.attributes.normal.array[i]-before[i]
    target.name=layers[j]
    g.morphAttributes.position.push(target)
    g.morphAttributes.normal.push(dn)
  }
  scratch.dispose()
  face.updateMorphTargets()
}

export function enrich(influence,pose,emotion,seed,phase,smile,blink){
  if(!influence||influence.length!==6)return
  const t=phase*2*PI,a=seed*2.49
  const smileCue=ramp(smile,.24,.84)
  const breath=.5-.5*cos(t+a-.31)
  const inhale=.5-.5*cos(t*2+a)
  const ready=emotion===1||emotion===2
  const effort=pose==='run'?1:pose==='jog'?.7:ready?.52:0
  const listen=.83*bell(cos(t-2.13),1,.26)+.55*bell(cos(t-4.8),1,.127)
  const pause=emotion===4?.16:1
  influence[3]=pause*(.083*sin(t+a)+.224*listen+.245*smileCue-.098*blink-.18*effort)
  influence[4]=pause*(.13*breath+.68*smileCue+.066*blink+.16*effort)
  influence[5]=.62*breath+.37*effort*inhale
}
