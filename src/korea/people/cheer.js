// SPDX-License-Identifier: MIT
// Arm frames for the shoulders of standing fans. The cycling skeleton's
// projected transverse axis becomes almost collinear with a raised arm.
// Swing the whole bind frame with the arm instead of rebuilding it from
// that axis. All edits are on this avatar, never the shared GNM arrays.
import {Vector3,Quaternion,Matrix4} from 'three'
import {surfaces} from '../../riderData.js'
import {wristRims} from './streetHands.js'

const v=(...p)=>new Vector3(...p)
const forward=v(),rest=v(),radial=v(),normal=v(),axis=v()
const swing=new Quaternion(),roll=new Quaternion(),turn=new Quaternion()
const M=new Matrix4()
const {abs,min,max}=Math
function smooth(a,b,x){
  const t=min(1,max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
function liftArm(s,limb,torso,active,phone){
  const {side,shoulder,elbow,hand}=limb
  const i=side>0?5:10
  const clavicle=s.bones[i].matrixWorld,upper=s.bones[i+1].matrixWorld,fore=s.bones[i+2].matrixWorld
  const radius=radial.setFromMatrixColumn(upper,0).length()
  const bind=M.copy(s.boneInverses[i+1]).invert()
  forward.subVectors(elbow,shoulder)
  axis.copy(forward).normalize()
  rest.setFromMatrixColumn(bind,1).normalize().applyQuaternion(torso)
  swing.setFromUnitVectors(rest,axis)
  turn.multiplyQuaternions(swing,torso)
  // Follow the upward rotation at the scapula. Leave the neck, midline
  // and the elbow attachment where the original IK solution put them.
  const w=.14+.16*smooth(-.49,.57,axis.y)
  roll.identity().slerp(swing,w)
  M.makeRotationFromQuaternion(roll)
  M.setPosition(rest.copy(shoulder).sub(normal.copy(shoulder).applyQuaternion(roll)))
  clavicle.premultiply(M)
  // Local X and Z come from the untouched bind matrix. Its Y column
  // contains the actual arm length, not the length of a unit quaternion.
  M.copy(s.boneInverses[i+1]).invert()
  radial.setFromMatrixColumn(M,0).applyQuaternion(turn).multiplyScalar(radius)
  normal.setFromMatrixColumn(M,2).applyQuaternion(turn).multiplyScalar(radius)
  upper.makeBasis(radial,forward,normal).setPosition(shoulder)
  if(phone){
    // Project the turned phone's horizontal axis into the forearm
    // plane. A world X tangent would twist the grasp during a pan.
    axis.subVectors(hand,elbow).normalize()
    radial.set(Math.cos(phone.pan),0,-Math.sin(phone.pan))
    radial.addScaledVector(axis,-radial.dot(axis)).normalize().multiplyScalar(radius)
    normal.crossVectors(radial,axis)
    fore.makeBasis(radial,forward.subVectors(hand,elbow),normal).setPosition(elbow)
  }else if(active){
    // Transport the upper arm basis around the elbow without adding
    // axial twist. This keeps the open palm on the road side, including
    // the vertical part of a two-handed cheer.
    M.copy(s.boneInverses[i+2]).invert()
    forward.subVectors(hand,elbow)
    axis.copy(forward).normalize()
    rest.setFromMatrixColumn(M,1).normalize().applyQuaternion(turn)
    roll.setFromUnitVectors(rest,axis).multiply(turn)
    radial.setFromMatrixColumn(M,0).applyQuaternion(roll).multiplyScalar(radius)
    normal.setFromMatrixColumn(M,2).applyQuaternion(roll).multiplyScalar(radius)
    fore.makeBasis(radial,forward,normal).setPosition(elbow)
  }
}

let fingers
function handVertices(){
  if(fingers)return fingers
  const hidden=new Set(surfaces['kit.tri'].subarray(surfaces['ride.count'][0]))
  for(const ring of wristRims())for(const i of ring)hidden.delete(i)
  return fingers=[...hidden]
}

// Calibrate the bind surface once per change of outfit. In this basis u
// is toward the index finger, v points to the knuckles and w is palmar.
// Measurements are from the two relaxed Pelagic hand surfaces in metres.
const staff=v(-.013,.072,-.063)
function gestureHands(mesh,p){
  const {skinIndex:index,position}=mesh.geometry.attributes
  const {skeleton:s}=mesh
  const pt=v(),base=v(),thumb=v(.416,.538,-.733).normalize(),long=v(.488,-.813,-.319).normalize()
  const palm=v().crossVectors(thumb,long).normalize()
  const inverse=new Matrix4()
  const along=v(),across=v(),inside=v(),centre=v()
  const avg=p.legs[0].hand.clone().lerp(p.legs[1].hand,.5)
  for(const {side,hand} of p.legs){
    if(p.gesture==='flag'&&side<0)continue
    const right=Number(side>0),bone=right?7:12
    const rim=wristRims()[right],origin=v()
    for(const i of rim)origin.add(pt.fromBufferAttribute(position,i))
    origin.divideScalar(rim.length)
    inverse.multiplyMatrices(s.bones[bone].matrixWorld,s.boneInverses[bone]).invert()
    const spread=abs(hand.x-avg.x)
    for(const i of handVertices()){
      if(index.getX(i)!==bone)continue
      pt.fromBufferAttribute(position,i)
      base.copy(pt).sub(origin)
      base.x*=side
      const u=base.dot(thumb),t=base.dot(long),w=base.dot(palm)
      const grip=smooth(.007,.067,t)
      if(!grip)continue
      const pad=smooth(.034,.053,u)*smooth(.027,.081,t)
      const arc=.031*smooth(.092,.162,t)
      if(p.gesture==='clap'){
        // At the beat, flatten the finger pads gently against the common
        // plane. They then separate with the forearms on the next beat.
        const arcSpan=smooth(.038,.124,t)
        const depth=.0099-.0041*arcSpan-.79*(w-arc)
        const x=.00022+Math.log1p(Math.exp(depth*501))/501
        base.set(side*(x-spread),.885*t+.39*u,-.39*t+.885*u)
      }else if(p.gesture==='flag'){
        // Index finger high, four fingers wrapped clockwise about the
        // shaft, thumb opposing them on the rear side.
        const angle=47*(t-.059)*(1-pad)-pad*(.31+27*(t-.053))
        const gap=.023-.72*(w-arc)+pad*.026
        const r=.0084+Math.log1p(Math.exp((gap-.0084)*560))/560
        base.set(r*Math.cos(angle),.88*u-.027*pad,-r*Math.sin(angle)).add(staff)
      }else{
        const f=min(1,t/.103),h=1-f,d=max(0,t-.103)
        // Cubic palm from the wrist below the display, up around the
        // side and onto the phone back. Carry the metacarpal cross-section
        // along the tangent rather than flattening the palm to a plane.
        centre.set(h*h*h*spread+3*h*h*f*.116+3*h*f*f*.118+f*f*f*.085-d*.81,
          -.062*h*h*h-.036*3*h*h*f-.014*3*h*f*f-.006*f*f*f+.098*d,
          .034*h*h*h+.012*3*h*h*f-.022*3*h*f*f-.022*f*f*f)
        along.set((.116-spread)*h*h+.004*h*f-.033*f*f,
          .026*h*h+.044*h*f+.008*f*f,-.022*h*h-.068*h*f).normalize()
        across.set(0,.38+.62*f,.94*h)
        across.addScaledVector(along,-across.dot(along)).normalize()
        inside.crossVectors(across,along)
        centre.addScaledVector(across,.9*u).addScaledVector(inside,.81*(w-arc))
        // A thumb opposes the fingers on the glass side.
        centre.x-=pad*.038*smooth(.056,.116,t)
        centre.y-=pad*.037
        centre.z+=pad*.021
        // Compress the pads at the phone case. Saturate the last few
        // millimetres so neither side cuts through the glass.
        const pinch=smooth(.078,.066,centre.x)
        if(pinch){
          const sign=pad>.5?1:-1
          const gap=sign*centre.z-.004
          const pressed=.00934+Math.log1p(Math.exp((gap-.00934)*610))/610
          centre.z+=pinch*(sign*pressed-centre.z)
        }
        base.set(side*(centre.x-spread),.062+centre.y,-.034+centre.z)
      }
      base.add(hand).applyMatrix4(inverse)
      pt.lerp(base,p.gesture==='flag'?smooth(.015,.067,t):grip)
      position.setXYZ(i,pt.x,pt.y,pt.z)
    }
  }
  // Rebuild only the modified normals. Keep the shared neck and seams.
  const g=mesh.geometry,normal=g.attributes.normal
  const saved=normal.array.slice()
  g.computeVertexNormals()
  for(const i of handVertices())for(let k=i*3;k<i*3+3;k++)saved[k]=normal.array[k]
  normal.array.set(saved)
  position.needsUpdate=normal.needsUpdate=true
}

export function cheerRig(mesh,a){
  const action=a.motion.cheer
  const camera=action==='photo'||action==='video'
  const inverseFlag=new Quaternion()
  const flagPose=()=>turn.setFromRotationMatrix(M.extractRotation(mesh.skeleton.bones[7].matrixWorld))
  function adjust(p){
    for(const limb of p.legs){
      const lifted=action==='both'||limb.side>0&&(action==='wave'||action==='flag')
      if(lifted||camera||action==='clap')liftArm(mesh.skeleton,limb,p.torso,lifted,p.phone)
    }
  }
  const grip=camera||action==='clap'||action==='flag'
  return {
    // Fit the staff upright at the outside of the upswing. Its maximum
    // extension then lies along the road and stays clear of passers-by.
    phase:action==='clap'?-Math.PI/4:action==='flag'?35*Math.PI/32:0,
    fit:grip?p=>{
      adjust(p)
      if(action==='flag')inverseFlag.copy(flagPose()).invert()
      gestureHands(mesh,p)
    }:null,
    adjust(p){
      adjust(p)
      if(action!=='flag')return
      const q=flagPose().multiply(inverseFlag).normalize()
      p.staff={q:q.clone(),centre:staff.clone().applyQuaternion(q).add(p.legs[1].hand)}
    }
  }
}
