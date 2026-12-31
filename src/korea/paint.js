import * as T from 'three'
// Stable over time. Adjacent coverage levels share the same depth test.
export const screenSample='fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))'
const cache=new Map()
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const color=c=>{if(typeof c==='object')return c;if(!cache.has(c))cache.set(c,new T.Color(c));return cache.get(c)}
export const blend=(a,b,t)=>color(a).clone().lerp(color(b),t)
const vec=V(),end=V(),basis=V(0,1,0),S=V(),Q=new T.Quaternion(),M=new T.Matrix4(),E=new T.Euler(0,0,0,'YXZ')
const white=0xffffff
const lambert=new T.MeshLambertMaterial({side:T.FrontSide})
const two=new T.MeshLambertMaterial({side:T.DoubleSide})
const facade=new T.MeshLambertMaterial()
facade.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec2 facadeUV; varying float isWall;\n'+sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n'+
 'vec3 ds=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); facadeUV=vec2(abs(normal.x)>.5?ds.z:ds.x,ds.y)*uv; isWall=1.-abs(normal.y);')
 sh.fragmentShader='varying vec2 facadeUV; varying float isWall;\n'+sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n'+
 'vec2 cell=facadeUV/vec2(3.2,3.55); vec2 f=fract(cell); vec2 aa=max(fwidth(cell),vec2(.015)); vec2 lit=smoothstep(vec2(.05)-aa,vec2(.05)+aa,f)*(1.-smoothstep(vec2(.89,.72)-aa,vec2(.89,.72)+aa,f)); float w=lit.x*lit.y*isWall*(1.-smoothstep(.45,1.4,max(aa.x,aa.y))); float t=fract(sin(dot(floor(cell),vec2(21.113,13.317)))*1084.52); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.095,.158,.215),vec3(.48,.63,.63),.28*t+.37*smoothstep(4.,60.,facadeUV.y)),.79*w);')
}
const shade=new T.ShaderMaterial({
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4,
 vertexShader:'varying vec2 tex; void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 tex;void main(){float d=length(tex*2.-1.);gl_FragColor=vec4(.075,.128,.17,.49*pow(max(1.-d*d,0.),1.73));}'
})
export function triangles(points,colors,normals){
 const o=new T.BufferGeometry()
 o.setAttribute('position',new T.Float32BufferAttribute(points,3))
 if(colors)o.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 if(normals)o.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 else o.computeVertexNormals()
 return o
}
function arch(){
 // Filled spandrel above a semicircular gateway.
 const r=new T.Shape()
 r.moveTo(-1,0);r.lineTo(-1,1.22);r.lineTo(1,1.22);r.lineTo(1,0)
 for(let i=0;i<=24;i++)r.lineTo(Math.cos(i*Math.PI/24),Math.sin(i*Math.PI/24))
 const geo=new T.ExtrudeGeometry(r,{depth:1,steps:1,bevelEnabled:false})
 return geo.translate(0,0,-.5)
}
function tiled(){
 // A hipped tiled roof with a raised ridge and upturned corner rafters.
 const p=[]
 function v(a,b,c){return [a,c+(.105*Math.pow(Math.abs(2*a),4)+.025*Math.pow(Math.abs(2*b),2))*(1-c),b]}
 const put=(a,b,c)=>{if(V().fromArray(b).sub(V().fromArray(a)).cross(V().fromArray(c).sub(V().fromArray(a))).lengthSq()>1e-17)p.push(...a,...b,...c)}
 for(let side=0;side<4;side++){
  let pt=(s,g)=>{
   let t=g**1.49
   const x=.5-.244*g,y=.5*(1-g),u=2*s-1
   if(side===0)return v(x*u,y,t)
   if(side===1)return v(x,-y*u,t)
   if(side===2)return v(-x*u,-y,t)
   return v(-x,y*u,t)
  }
  for(let i=0;i<14;i++)for(let j=0;j<5;j++){
   const a=pt(i/14,j/5),b=pt((i+1)/14,j/5),c=pt((i+1)/14,(j+1)/5),d=pt(i/14,(j+1)/5)
   put(a,b,c);put(a,c,d)
  }
 }
 return triangles(p)
}
const geometry={
 cube:new T.BoxGeometry(),block:new T.BoxGeometry(),ball:new T.SphereGeometry(.5,12,8),
 pebble:new T.DodecahedronGeometry(.5),leaf:new T.IcosahedronGeometry(.5,0),
 rod:new T.CylinderGeometry(.5,.5,1,9),pole:new T.CylinderGeometry(.5,.5,1,6),
 taper:new T.CylinderGeometry(.397,.5,1,10),
 taper2:new T.CylinderGeometry(.49,.5,1,20),spire:new T.CylinderGeometry(.07,.5,1,12),
 dome:new T.SphereGeometry(.5,20,9,0,Math.PI*2,0,Math.PI/2),
 wheel:new T.TorusGeometry(1,.060,7,36).rotateY(Math.PI/2),
 rim:new T.TorusGeometry(1,.022,5,32).rotateY(Math.PI/2),
 hoop:new T.TorusGeometry(1,.068,6,30).rotateX(Math.PI/2),
 shadow:new T.PlaneGeometry().rotateX(-Math.PI/2),
 arch:arch(),roof:tiled()
}
export class Ink{
 constructor(scene,casts=false){
  this.scene=scene;this.casts=casts;this.buckets={};this.T=new T.Matrix4();this.stack=[]
 }
 reset(){for(const item of Object.values(this.buckets))item.n=0;this.T.identity();this.stack=[]}
 root(x,y,z,ry=0,rx=0,rz=0){
  this.T.makeRotationFromEuler(E.set(rx,ry,rz,'YXZ'));this.T.setPosition(x,y,z);return this
 }
 push(x=0,y=0,z=0,ry=0,rx=0,rz=0){
  this.stack.push(this.T.clone())
  this.T.multiply(M.makeRotationFromEuler(E.set(rx,ry,rz,'YXZ')).setPosition(x,y,z))
 }
 pop(){this.T.copy(this.stack.pop())}
 put(k,c){
  let item=this.buckets[k]
  if(!item||item.n===item.mesh.instanceMatrix.count){
   const prev=item?.mesh
   const cap=prev?prev.instanceMatrix.count*2:128
   const material=k==='shadow'?shade:k==='block'?facade:k==='roof'?two:lambert
   const mesh=new T.InstancedMesh(geometry[k],material,cap)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false
   mesh.castShadow=this.casts&&k!=='shadow';mesh.receiveShadow=k!=='shadow'
   if(prev){
    mesh.instanceMatrix.array.set(prev.instanceMatrix.array)
    if(prev.instanceColor){mesh.setColorAt(0,color(white));mesh.instanceColor.array.set(prev.instanceColor.array)}
    prev.removeFromParent();prev.dispose()
   }
   this.scene.add(mesh)
   this.buckets[k]=item={mesh,n:item?.n||0}
  }
  const {mesh,n}=item
  mesh.setMatrixAt(n,M.premultiply(this.T))
  if(k!=='shadow')mesh.setColorAt(n,color(c))
  item.n++
 }
 shape(k,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
  Q.setFromEuler(E.set(rx,ry,rz,'YXZ'))
  M.compose(vec.set(x,y,z),Q,S.set(w,h,d))
  this.put(k,c)
 }
 box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){this.shape('cube',x,y,z,w,h,d,c,ry,rx,rz)}
 oval(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){this.shape('ball',x,y,z,w,h,d,c,ry,rx,rz)}
 line(a,b,d,c,k='rod',width=d){
  end.fromArray(b);vec.fromArray(a);end.sub(vec)
  const len=end.length()
  if(len<1e-7)return
  vec.addScaledVector(end,.5);Q.setFromUnitVectors(basis,end.multiplyScalar(1/len))
  M.compose(vec,Q,S.set(width,len,d))
  this.put(k,c)
 }
 shade(x,y,z,w,d){this.shape('shadow',x,y,z,w,1,d,white)}
 finish(){
  let count=0,batches=0
  for(const {mesh,n} of Object.values(this.buckets)){
   mesh.count=n;mesh.visible=!!n
   if(n){count+=n;batches++;for(const a of [mesh.instanceMatrix,mesh.instanceColor])if(a){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}}
  }
  this.count=count;this.batches=batches
 }
 dispose(){for(const {mesh} of Object.values(this.buckets)){mesh.removeFromParent();mesh.dispose()}this.buckets={}}
}
