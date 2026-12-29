// Headless tests use the same route data as the game. Give each virtual
// client its own world so changing snow or tour leg never affects a peer.
import {readFileSync} from 'node:fs'
import {Ride} from '../src/ride.js'
import {GrandTour} from '../src/tour.js'
import {Descent} from '../src/descent.js'
import {Powder} from '../src/powderLine.js'
import {Freeride} from '../src/trailLine.js'
import {AtlasRoute,atlasNames} from '../src/atlas/route.js'

const read=name=>readFileSync(new URL('../public/'+name,import.meta.url))
const bytes=name=>Uint8Array.from(read(name)).buffer
const pass=()=>new Descent(new Float32Array(bytes('bernard/road.bin')))
const powder=()=>new Powder(bytes('verbier/arcs.bin'))
export function course(mode,start=0){
  if(mode==='tour'){
    const r=new GrandTour({pass:pass(),powder:powder()})
    if(start)r.seek(start)
    return r
  }
  const route=atlasNames.includes(mode)?new AtlasRoute(JSON.parse(read('atlas/'+mode+'.json'))):
    ['winter','bernard'].includes(mode)?pass():mode==='powder'?powder():
    ['snowpark','freeride'].includes(mode)?new Freeride(mode==='snowpark'):null
  if(mode==='winter')route.snow=true
  return new Ride({mode,route,start})
}
