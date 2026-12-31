import * as T from 'three'
import {binaryAsset} from '../binary.js'
import {environment} from '../atmosphere.js'
import {mix,damp} from '../route.js'
import {AtlasRoute,isAtlas} from './route.js'
import {Kit} from './kit.js'
import {director} from './camera.js'
import {sumidaLight} from './sumidaRide.js'
import {roadway} from './road.js'
import {River} from './river.js'
import {readBanks,district,ridges} from './city.js'
import {understory} from './understory.js'
import {wayside} from './wayside.js'
import {clusters} from './blades.js'
import {meadow} from './meadow.js'
import {promenade} from './footways.js'
import {CityLight} from './cityLight.js'
import {Footprints} from './bounce.js'
import {woods} from './trees.js'

const builders={nyc:()=>import('./nyc.js'),seoul:()=>import('./seoul.js'),tokyo:()=>import('./tokyo.js')}
const accents={nyc:()=>import('./ferry.js'),seoul:()=>import('./fountain.js'),tokyo:()=>import('./sakura.js')}
const shores={nyc:()=>import('./brooklyn.js'),seoul:()=>import('./hangang.js'),tokyo:()=>import('./asakusa.js')}
const load=id=>binaryAsset('atlas/'+id)
const json=async id=>JSON.parse(new TextDecoder().decode(await load(id+'.json')))

function streetLight(atlas,g,ride,dt,menu){
  const l=g.light,key=g.sun,fill=g.sky,cam=g.cam,{r}=ride
  const {data:d}=atlas,kr=d.id==='seoul',jp=d.id==='tokyo'
  const mode=ride.skyMode||0
  environment(l,key,fill,g.scene,cam,{...r,liftFade:menu?0:ride.lift},g.clock,0)
  const twilight=mode?Number(mode===1):kr?.87:jp?sumidaLight(ride.s,ride.route.length):d.park?.037:.625
  const mist=mode===4?.6:mode===2?1:0
  const jump=dt<=0||g.optics.cut||atlas.sunset==null
  atlas.sunset=jump?twilight:damp(atlas.sunset,twilight,1.84,dt)
  atlas.mist=jump?mist:damp(atlas.mist,mist,2.3,dt)
  const e=atlas.sunset,f=atlas.mist
  atlas.U.dusk.value=e
  l.evening.value=e;l.gold.value=e;l.marine.value=f
  l.alps.value=d.park?.782:.041
  l.fieldY.value=cam.position.y+(d.park?267:134)
  l.fieldSize.value=d.park?2.7:1.62
  if(!d.park){
    // Lower marine cloud streets are long and shallow above the rivers.
    l.inland.value=kr?.98:jp?.61:.73
    l.hazeVisibility.value=(kr?.68:jp?.782:.86)*(1.-.57*f)
    l.fieldY.value=cam.position.y+(kr?365:jp?194:267)
    l.fieldSize.value=kr?2.34:jp?1.84:2.1
    l.drift.value.set(g.clock*3.82,-g.clock*1.61)
  }
  const dir=l.sun.value
  if(d.park)dir.fromArray(d.sun)
  else if(kr)dir.set(-.976,.744,.237)
  else if(jp)dir.set(.904,.884,-.455)
  else dir.set(-.89,.736,-.414)
  dir.y=mix(dir.y,.082,Math.pow(e,.725))
  dir.normalize()
  const anchor=key.target.position.set(r.x+r.dx*14,r.y+r.dy*9,r.z-14*r.dn)
  key.position.copy(anchor).addScaledVector(dir,131)
  l.lightTint.value.setRGB(1.127+.221*e,1.006-.328*e,.892-.594*e)
  key.color.copy(l.lightTint.value)
  key.intensity=(3.892-.837*e-1.08*e**4)*(1.-.814*f)
  fill.color.setRGB(.498+.099*f,.73-.22*e+.13*f,1.08-.181*e)
  fill.groundColor.setRGB(.367+.078*e,.302,.258+.068*e)
  fill.intensity=1.072-.21*e+.251*f
  const fog=g.scene.fog
  fog.color.setRGB(.58+.038*e,.756-.293*e,.978-.621*e)
  if(f)fog.color.lerp(new T.Color(.46,.559,.669),f)
  fog.density=(d.park?.000131:kr?.000167:jp?.000302:.000254)+.000437*f
}

export class AtlasWorld{
  constructor(g,data){
    this.root=new T.Group();this.data=data
    this.route=new AtlasRoute(data)
    this.U={sun:g.light.sun,now:g.light.now,wetRoad:g.light.wetRoad,lightTint:g.light.lightTint,dusk:{value:0}}
    this.own=new Set()
  }
  async build(g){
    const {data:d,root,route,U}=this
    const own=texture=>{this.own.add(texture);return texture}
    const kit=this.kit=new Kit(root,d,route,U)
    let trees,shore
    if(d.park){
      const park=await import('./parks.js')
      const terrain=await park.landscape(kit,g.art,own)
      trees=terrain.trees
      this.terrain=terrain
    }else{
      const [bank,scenery,range,special,front]=await Promise.all([
        load(d.id+'-bank.bin'),builders[d.id](),d.id==='seoul'?load('seoul-ridges.bin'):null,
        accents[d.id](),shores[d.id]()
      ])
      shore=front.riverside
      scenery.buildCity(kit)
      trees=readBanks(kit,g.art,bank)
      if(scenery.eastRiver)trees=scenery.eastRiver(kit,trees)
      district(kit)
      kit.flush()
      for(const m of root.children)if(m.material===kit.material)m.layers.enable(5)
      if(range)ridges(root,range)
      this.river=new River(root,g.art,U,d.id,g.scene)
      this.motion=d.id==='tokyo'?special.sakura(root,route,d,g.art,U):
        d.id==='seoul'?special.fountain(root,route,U):special.ferry(root,route,d,U)
    }
    this.wood=woods(kit,g.art,trees,this.terrain?.heights)
    roadway(kit,g.art,own)
    const occupied=shore?shore(kit):wayside(kit,this.terrain.heights)
    if(shore){
      this.people=promenade(kit,occupied)
      this.meadow=meadow(kit,g.art,occupied)
    }
    if(d.park)this.blades=clusters(kit,this.terrain.heights,occupied)
    this.detail=understory(kit,g.art,this.terrain?.heights,occupied)
    kit.flush()
    if(!d.park)route.railMotion=kit.actors.map(({animate})=>animate)
    else route.riverMotion=d.rivers
    this.terrain?.finish()
    this.contact=new Footprints(kit,g.art,own)
    if(!d.park)this.cascades=new CityLight(kit,own)
    for(const m of kit.textures.values())own(m.map)
    root.visible=false
    g.scene.add(root)
    if(this.river)for(const object of [g.optics.sky,g.sun,g.sky])object.layers.enable(4)
  }
  update(g,ride,dt,menu){
    const {cam,level,clock}=g
    if(menu||g.pov===2){
      const guide=ride.guide
      const tail=!menu&&ride.formation?.line&&g.friend.root.visible&&guide.s<ride.s?
        {route:ride.route,r:ride.route.sample(guide.s),lane:guide.lane}:ride
      director(cam,tail,clock,menu,g.reduced)
      g.compose(menu,ride)
    }
    streetLight(this,g,ride,dt,menu)
    this.contact.draw(g)
    this.cascades?.draw(g)
    if(this.river)this.river.level=level
    this.kit.step(clock)
    this.wood(cam,level)
    this.detail.update(cam,level)
    this.blades?.(level,ride.r.p)
    this.people?.update(cam,level,clock)
    this.meadow?.(cam,level,clock,ride.r.p)
    this.motion?.(clock,level,ride.r.p,cam)
    this.terrain?.update(clock,level,ride.r.p,cam)
  }
  dispose(){
    this.route.railMotion=null;this.route.riverMotion=null
    this.root.removeFromParent()
    const removed=new Set()
    this.root.traverse(mesh=>{
      if(mesh.isInstancedMesh)removed.add(mesh)
      if(mesh.geometry)removed.add(mesh.geometry)
      if(mesh.material)for(const mat of [].concat(mesh.material))removed.add(mat)
    })
    for(const object of [...removed,...this.own])object.dispose()
    this.river?.dispose()
  }
}

export async function loadCourse(g,id){
  if(!isAtlas(id))throw Error('Unknown course')
  const data=await json(id)
  if(data.id!==id)throw Error('Incorrect course database')
  const atlas=new AtlasWorld(g,data)
  try{await atlas.build(g);return atlas}
  catch(e){atlas.dispose();throw e}
}
