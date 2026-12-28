// SPDX-License-Identifier: MIT
import * as T from 'three'
import {rng, smooth, TAU} from '../route.js'
import {sampleBanks} from './banksSample.js'

// Keep just the nearby turf in a single batch. A seed belongs to a square
// of bank, so the same little gaps and tussocks survive a replay or a turn.
const span = 8, limit = 4608
const cell = x => Math.floor(x/span)
const key = (i,j) => 65536*i+j

function blades() {
  const points=[], normals=[], colors=[], index=[]
  const random=rng(35467)
  const g=new T.InstancedBufferGeometry()
  function point(x,y,z,u,v,c) {
    points.push(x,y,z)
    normals.push(u,.963,v)
    colors.push(...c)
  }
  for (let i=0; i<14; i++) {
    const a=i*2.39996+random()*.812, u=Math.cos(a), v=Math.sin(a)
    const reach=.073+.167*random(), spread=.053+.34*random()
    const x=u*reach, z=v*reach, w=.034+.042*random()
    const h=.386+.651*random(), k=points.length/3
    const root=[.016,.037,.011], mid=[.093,.183,.031]
    const tip=i%5 ? [.233,.347,.089] : [.397,.396,.149]
    point(x-v*w,-.133,z+u*w,.1*u,.1*v,root)
    point(x+v*w,-.133,z-u*w,.1*u,.1*v,root)
    if (i<5) {
      point(x+u*spread*.36-v*w*.64,h*.62,z+v*spread*.36+u*w*.64,.23*u,.23*v,mid)
      point(x+u*spread*.36+v*w*.64,h*.62,z+v*spread*.36-u*w*.64,.23*u,.23*v,mid)
      index.push(k,k+1,k+2,k+2,k+1,k+3)
    }
    point(x+u*spread,h,z+v*spread,u*.48,v*.48,tip)
    const t=points.length/3
    index.push(t-3,t-2,t-1)
  }
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  for (const name of ['tuft','tint']) {
    g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(limit*4),4)
      .setUsage(T.DynamicDrawUsage))
  }
  g.instanceCount=0
  return g
}

function meadowMaterial(clock,range) {
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1})
  mat.userData.underWoods=true
  mat.onBeforeCompile=s=>{
    s.uniforms.meadowTime=clock
    s.uniforms.meadowRange=range
    s.vertexShader=`
      uniform float meadowTime,meadowRange;
      attribute vec4 tuft,tint;
    `+s.vertexShader.replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      float a=cos(tuft.w), b=sin(tuft.w);
      mat2 yaw=mat2(a,b,-b,a);
      objectNormal.xz=yaw*objectNormal.xz;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float falloff=1.-smoothstep(meadowRange*.633,meadowRange,distance(cameraPosition.xz,tuft.xz));
      float phase=dot(tuft.xz,vec2(.731,-.518));
      float wind=sin(phase+1.73*meadowTime)+.37*sin(tuft.w+phase*2.14+meadowTime*2.61);
      transformed.xz=tuft.xz+falloff*(yaw*position.xz*tint.x+
        vec2(.167,.084)*wind*tint.y*position.y*position.y);
      // Sink the two buried root vertices an extra 5 cm at full extent.
      // At the edge of the batch, collapse the tuft to one point as before.
      transformed.y=tuft.y+(tint.y*position.y-(position.y<0.?.053:0.))*falloff;
      vColor.rgb*=tint.z*mix(vec3(.824,1.,.938),vec3(1.323,.942,1.063),tint.w);
    `)
    s.fragmentShader=s.fragmentShader
      .replace('#include <normal_fragment_maps>','normal=normalize(vNormal);')
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directSpecular*=.062;
        reflectedLight.indirectSpecular*=.036;
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*.107;
      `)
  }
  return mat
}

// Both axes in this index are geographic (east, north). Work directly on
// the ground triangles to interpolate all three planting masks: the road
// distance, the bank margin and the hardscape mix of the Brooklyn ramps.
function planting(kit,occupied) {
  const {data,route}=kit, seoul=data.id==='seoul', tokyo=data.id==='tokyo'
  const near=seoul ? 3.64 : tokyo ? 7.45 : 4.4
  const far=seoul ? 39 : tokyo ? 23 : 29
  const {clear}=sampleBanks(kit)
  const surface=kit.root.children.find(m=>m.geometry?.attributes.verge).geometry
  const {position,verge,apron}=surface.attributes, ids=surface.index.array
  const p=position.array, v=verge.array, hard=apron.array
  const map=new Map()
  function visit(x,y,u,w,add) {
    for (let i=cell(x); i<=cell(u); i++) for (let j=cell(y); j<=cell(w); j++) add(key(i,j))
  }
  for (let i=0; i<ids.length; i+=3) {
    const a=ids[i], b=ids[i+1], c=ids[i+2]
    const lo=Math.min(v[2*a],v[2*b],v[2*c]), hi=Math.max(v[2*a],v[2*b],v[2*c])
    if (lo>far || hi<near || Math.min(hard[a],hard[b],hard[c])>.15) continue
    const x=p[a*3], n=-p[a*3+2], u=p[b*3]-x, t=-p[b*3+2]-n
    const w=p[c*3]-x, h=-p[c*3+2]-n, det=u*h-t*w
    if (Math.abs(det)<1e-6) continue
    const face={x,n,a,b,c,u,t,w,h,inv:1/det}
    visit(x+Math.min(0,u,w),n+Math.min(0,t,h),x+Math.max(0,u,w),n+Math.max(0,t,h),k=>{
      let item=map.get(k)
      if (!item) map.set(k,item={faces:[],cuts:[]})
      item.faces.push(face)
    })
  }
  function omit(a,b,pad) {
    const x=a[0], n=a[1], u=b[0]-x, w=b[1]-n
    const cut={x,n,u,w,pad:pad*pad,inv:1/(u*u+w*w||1)}
    visit(Math.min(x,b[0])-pad,Math.min(n,b[1])-pad,
      Math.max(x,b[0])+pad,Math.max(n,b[1])+pad,k=>map.get(k)?.cuts.push(cut))
  }
  function strip(points,pad) {
    for (let i=1; i<points.length; i++) omit(points[i-1],points[i],pad)
  }
  for (const walk of kit.walks) strip(walk,1.65)
  for (const ring of data.water) {
    strip(ring,.81)
    if (ring.length) omit(ring.at(-1),ring[0],.81)
  }
  for (const walk of data.floatingWalks||[]) strip(walk.axis,2.56)
  for (const tree of data.trees||[]) omit(tree,tree,.57)
  for (const bridge of data.bridges) strip(bridge.axis,bridge.width*.54+1.71)
  for (let s=0; s<route.length; s+=3) omit(route.at(s),route.at(s+3),route.widthAt(s)+.82)

  for (const [,ring] of data.buildings) {
    let x0=Infinity, x1=-Infinity, y0=Infinity, y1=-Infinity
    for (const [x,n] of ring) {
      x0=Math.min(x0,x); x1=Math.max(x1,x)
      y0=Math.min(y0,n); y1=Math.max(y1,n)
    }
    // A conservative footprint also clears the paving around arcades.
    const box={x0:x0-.71,x1:x1+.71,y0:y0-.71,y1:y1+.71}
    visit(box.x0,box.y0,box.x1,box.y1,k=>map.get(k)?.cuts.push(box))
  }
  function blocked(item,x,n,pad) {
    for (const q of item.cuts) {
      if (q.x0!==undefined) {
        if (x>=q.x0 && x<=q.x1 && n>=q.y0 && n<=q.y1) return true
      } else {
        const dx=x-q.x, dy=n-q.n
        const t=Math.max(0,Math.min(1,(dx*q.u+dy*q.w)*q.inv))
        if ((dx-t*q.u)**2+(dy-t*q.w)**2<q.pad) return true
      }
    }
    return !clear(x,n,pad)||occupied?.(x,n,pad,true)
  }
  function seed(i,j) {
    const item=map.get(key(i,j))
    if (!item) return null
    const random=rng(Math.imul(key(i,j),51893)^756109)
    const rows=[]
    // Stratify over eight metres. The second, broader field leaves the
    // mown areas particularly short and lets taller grass hug the water.
    const count=13
    for (let k=0; k<count*count; k++) {
      const x=(i+(k%count+random())/count)*span
      const n=(j+(Math.floor(k/count)+random())/count)*span
      const cover=.508+.167*Math.sin(x*.32+n*.483+1.72*Math.sin(n*.267))+
        .166*Math.cos(n*.819-x*.431)+.125*Math.sin(x*1.77+n*.617)
      if (random()>.057+.927*cover) continue
      for (const f of item.faces) {
        const u=((x-f.x)*f.h-(n-f.n)*f.w)*f.inv
        if (u<0 || u>1) continue
        const w=((n-f.n)*f.u-(x-f.x)*f.t)*f.inv, t=1-u-w
        if (w<0 || t<0) continue
        const {a,b,c}=f
        const road=v[2*a]*t+v[2*b]*u+v[2*c]*w
        const margin=v[2*a+1]*t+v[2*b+1]*u+v[2*c+1]*w
        if (road<near || road>far || margin<1.917 || road+.51*margin>81 ||
            hard[a]*t+hard[b]*u+hard[c]*w>.15 || blocked(item,x,n,.527)) break
        const y=p[3*a+1]*t+p[3*b+1]*u+p[3*c+1]*w
        const reed=(1-smooth(2,7,margin))*smooth(5,9,road)
        const growth=.075+(.065+.155*random())*cover+.199*reed
        const width=.284+random()*.171+.126*cover
        const shade=.772+random()*.397
        const warm=.827*random()*(1-.36*cover)+.21*reed
        rows.push(x,y-.009,-n,random()*TAU,width,growth,shade,warm)
        break
      }
    }
    return new Float32Array(rows)
  }
  return seed
}

export function meadow(kit,art,occupied) {
  const seed=planting(kit,occupied)
  const now={value:0}, range={value:1}
  const geo=blades(), mat=meadowMaterial(now,range)
  const mesh=new T.Mesh(geo,mat)
  mesh.frustumCulled=false
  mesh.receiveShadow=true
  kit.root.add(mesh)
  const {tuft,tint}=geo.attributes
  let cache=new Map(), previous
  return (camera,level,clock,station)=>{
    now.value=clock
    const x=4*Math.round(camera.position.x/4), n=-4*Math.round(camera.position.z/4)
    const stamp=key(x,n)*4+level
    if (stamp===previous) return
    previous=stamp
    const radius=range.value=[0,14,21,28][level]
    geo.instanceCount=0
    if (!radius) {
      cache.clear()
      return
    }
    // Round the update origin by four metres. The three-metre overlap
    // is larger than a half-cell diagonal, beyond the shader fade.
    const keep=new Map(), r=radius+3
    for (let i=cell(x-r); i<=cell(x+r); i++) for (let j=cell(n-r); j<=cell(n+r); j++) {
      const id=key(i,j)
      const rows=cache.has(id) ? cache.get(id) : seed(i,j)
      keep.set(id,rows)
      if (!rows) continue
      for (let k=0; k<rows.length && geo.instanceCount<limit; k+=8) {
        if ((rows[k]-x)**2+(rows[k+2]+n)**2>r*r) continue
        const at=geo.instanceCount++
        tuft.setXYZW(at,rows[k],rows[k+1],rows[k+2],rows[k+3])
        tint.setXYZW(at,rows[k+4],rows[k+5],rows[k+6],rows[k+7])
      }
    }
    cache=keep
    for (const a of [tuft,tint]) {
      a.clearUpdateRanges()
      if (geo.instanceCount) {
        a.addUpdateRange(0,4*geo.instanceCount)
        a.needsUpdate=true
      }
    }
  }
}
