// SPDX-License-Identifier: MIT
import {BufferAttribute,BufferGeometry,Mesh,ShaderMaterial,Vector3} from 'three'
import {clamp,damp} from './route.js'
import {roofOpening} from './aerial.js'
import {rainMode} from './weather.js'

// Fixed particle seeds. Only the front lens volume is fully visible. Each
// volume tiles the 72 m floating origin interval on the coast.
// The free-ride stages supply an additional local origin when they rebase.
const vertexShader=`
uniform float seconds,amount,pixelHeight;
uniform vec3 velocity,originShift;
varying vec3 ribbon;
void main(){
  float seed=fract(position.z*53.783);
  float span=seed<.16?9.:seed<.59?18.:36.;
  float fall=7.8+3.5*fract(position.x*171.1);
  vec3 wind=vec3(1.6,-fall,.63);
  vec3 anchor=cameraPosition+originShift;
  vec3 local=mod((position-.5)*span+wind*seconds-anchor+span*.5,span)-span*.5;
  float radius=length(local);
  float fade=(1.-smoothstep(.395,.495,radius/span))*smoothstep(.53,1.29,radius);
  vec3 p=mat3(viewMatrix)*local;
  vec3 travel=mat3(viewMatrix)*(wind-velocity);
  vec3 head=p+travel*(uv.y-.5)*(.009+.006*seed);
  float denom=max(.3,-p.z);
  vec2 tangent=travel.xy+p.xy*travel.z/denom;
  float px=2.*denom/(max(1.,pixelHeight)*projectionMatrix[1][1]);
  vec2 across=vec2(-tangent.y,tangent.x)*inversesqrt(.0001+dot(tangent,tangent));
  head.xy+=across*(uv.x*2.-1.)*max(.0028,.88*px);
  ribbon=vec3(uv,amount*fade*(.21+.21*seed)*clamp(.005/px,.22,1.));
  gl_Position=projectionMatrix*vec4(head,1.);
}`
const fragmentShader=`
varying vec3 ribbon;
void main(){
  vec2 q=ribbon.xy*2.-1.;
  float line=max(0.,1.-q.x*q.x)*max(0.,1.-q.y*q.y);
  gl_FragColor=vec4(.74,.837,.907,line*ribbon.z);
}`

const drops=6144
function shower(){
  const positions=new Float32Array(drops*12)
  const uv=new Float32Array(drops*8)
  const indices=new Uint16Array(drops*6)
  let seed=41738591
  const value=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
  for(let k=0;k<drops;k++){
    const r=[value(),value(),value()],i=k*4
    for(let j=0;j<4;j++)positions.set(r,(i+j)*3)
    uv.set([0,0,1,0,1,1,0,1],k*8)
    indices.set([i,i+2,i+1,i,i+3,i+2],k*6)
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new BufferAttribute(positions,3))
  geo.setAttribute('uv',new BufferAttribute(uv,2))
  geo.setIndex(new BufferAttribute(indices,1))
  const mat=new ShaderMaterial({depthWrite:false,transparent:true,vertexShader,fragmentShader,
    uniforms:{seconds:{value:0},pixelHeight:{value:600},amount:{value:0},velocity:{value:new Vector3()},
      originShift:{value:new Vector3()}}})
  const mesh=new Mesh(geo,mat)
  mesh.frustumCulled=false
  mesh.renderOrder=901
  mesh.name='Monsoon • depth-tested rain'
  return mesh
}

export function rainEnvelope(ride,crossings){
  const {route,r,s,speed}=ride
  const opening=roofOpening(route,route.alpine?r.p??s:s,speed,crossings)
  return Math.min(opening,1-clamp(r.cover||0))
}

// Precipitation can change mid-ride without writing to a trainer, wheel
// model or surface grip. Drops stop quickly. The wet film releases slowly.
export class Shower{
  constructor(g){
    this.g=g
    this.mesh=shower()
    this.mesh.visible=false
    g.scene.add(this.mesh)
    this.amount=this.wet=0
  }
  get exposure(){return this.amount*(this.opening??1)}
  step(ride,dt){
    const {g}=this
    const next=Number(ride.skyMode===rainMode)
    if(!next&&this.wet===0&&this.amount===0)return
    const cut=g.optics.cut||this.route!==ride.route
    this.route=ride.route
    this.amount=cut?next:damp(this.amount,next,2.8,dt)
    this.wet=cut?next:damp(this.wet,next,next?1.33:.24,dt)
    if(this.amount<.002&&!next)this.amount=0
    if(this.wet<.003&&!next)this.wet=0
    const crossings=ride.korea?g.korea?.stages.get(ride.route)?.district.ctx.crossings:undefined
    this.opening=rainEnvelope(ride,crossings)
    g.light.rain.value=this.amount<.002?0:this.amount
    g.light.wetRoad.value=this.wet<.003?0:this.wet
    const u=this.mesh.material.uniforms
    const r=ride.r
    const x=r.dx??0,n=r.dn??1
    const k=ride.speed/Math.hypot(x,n,r.dy??0)
    u.velocity.value.set(x,r.dy??0,-n).multiplyScalar(k)
    u.originShift.value.set(0,0,0)
    this.mesh.visible=false
  }
  // Run once after the course has established its own sun, fog and
  // floating origin, before the first reflection or colour pass.
  apply(){
    const {g,mesh,opening}=this,{light:l,scene,sun,sky}=g
    const rain=l.rain.value
    if(!rain)return
    const u=mesh.material.uniforms
    const origin=g.freeride?.origin
    if(this.route.extreme&&!this.route.powder&&origin)u.originShift.value.set(origin.x,origin.y,origin.z)
    u.seconds.value=g.clock
    u.amount.value=rain*opening*(g.reduced?.38:1)
    u.pixelHeight.value=g.optics.main.height
    const low=g.level<2||g.profile?.lod>=2
    mesh.geometry.setDrawRange(0,6*(low?2496:drops))
    mesh.visible=u.amount.value>.004
    l.clearReach.value*=1-rain
    l.gold.value*=1-.83*rain
    l.evening.value*=1-.83*rain
    l.marine.value+=rain*(.80-l.marine.value)
    l.hazeVisibility.value+=rain*(.87-l.hazeVisibility.value)
    l.lightTint.value.multiplyScalar(1-.31*rain)
    sun.intensity*=1-.85*rain
    sky.intensity*=1+.18*rain
    scene.fog.density+=rain*.0024
    scene.fog.color.setRGB(
      scene.fog.color.r*(1-.54*rain)+.16*rain,
      scene.fog.color.g*(1-.54*rain)+.218*rain,
      scene.fog.color.b*(1-.54*rain)+.275*rain)
  }
}
