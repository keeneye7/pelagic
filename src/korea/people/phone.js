// SPDX-License-Identifier: MIT
import {Vector3} from 'three'

const direction=new Vector3()

// A walker carries the phone even between shots. Spectators hold theirs
// in both hands throughout the gesture. Keep the same prop across LODs.
export const carriesPhone=a=>a.walk?a.motion.walkStyle==='photo':
  a.fan&&(a.motion.cheer==='photo'||a.motion.cheer==='video')

export function placePhone(a,p,position,rotation){
  const {hand,elbow}=p.legs[1]
  position.copy(p.legs[0].hand).lerp(hand,.5)
  if(a.walk){
    position.y+=.062
    position.z-=.034
    const blend=1-p.raise
    position.lerp(hand,blend).addScaledVector(direction.copy(hand).sub(elbow),blend*.227)
    rotation.set(-.05+blend*1.35,0,.12*blend,'XYZ')
  }else if(p.phone){
    rotation.set(p.phone.tilt,p.phone.pan,0,'YXZ')
    position.add(direction.set(0,.062,-.034).applyEuler(rotation))
  }else rotation.set(0,0,0,'XYZ') // Neutral hand calibration has no camera pan.
}
