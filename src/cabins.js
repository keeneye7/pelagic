import * as T from 'three'
import {Model,paint} from './models.js'
import {rng,hash,floor,sin,cos} from './route.js'

// Alpine eaves, recessed galleries and stone footings. The same roof can
// accumulate snow or expose slate without replacing a mesh during a ride.
function building(type,detail){
  const g=new Model(),oak=[0x5e4435,0x613e2a,0x785646,0x493a33][type]
  const wall=[0xc4b5a1,0xe1d2b6,0xc4ac93,0x988a81][type]
  const tile=0xdde4ed,board=0x372724,frames=0x635044
  const h=6.4+2.32*(type%3),w=11.6+type%2*2.22,d=14.8
  const pane=[0x1f252d,0x29333e,0x283242,0xc1894b]
  const ridge=.357+(type===1?.059:0),hw=w*.5+.94
  const roofRise=Math.tan(ridge)*hw
  g.box([0,(h-8)*.5,0],[w,h+8,d],wall)
  g.box([0,h-1.556,0],[w+.13,3.18,d+.18],oak)
  // Match the cut of the triangle exactly to the underside of both eaves.
  const gable=new T.BufferGeometry()
  gable.setAttribute('position',new T.Float32BufferAttribute([
    -w/2,h-.014,d/2, w/2,h-.014,d/2, 0,h+roofRise,d/2,
    w/2,h-.014,-d/2, -w/2,h-.014,-d/2, 0,h+roofRise,-d/2],3))
  gable.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2))
  gable.computeVertexNormals();g.put(gable,oak,[0,0,0])
  for(const side of [-1,1]){
    const a=[0,0,-side*ridge],span=hw/cos(ridge)
    g.box([side*(hw*.5-.044),h+roofRise*.5+.11,0],[span+.2,.49,d+2.52],tile,a)
    if(detail){
      g.box([side*hw*.5,h+roofRise*.5-.17,0],[span+.03,.28,d+2.37],board,a)
      g.box([0,h+.842,side*(d*.5+.046)],[1.01,.94,.09],0x322d2a)
      g.box([side*(w*.5+.06),h-.23,0],[.21,.62,d+.2],board)
      const rnd=rng(type+1150)
      for(let y=h-1.724;y>-.82;y-=3.153){
        for(let i=-1;i<=1;i++){
          const color=pane[rnd()>.967?3:floor(rnd()*3)],x=i*w*.281,z=d*.286*i
          const eave=side*(d/2+.131)
          g.box([x,y,eave],[1.87,1.655,.098],color)
          g.box([side*(w*.5+.101),y,z],[.11,1.642,2.01],color)
          if(detail===2){
            g.box([x,y-.83,eave+side*.11],[2.06,.11,.31],frames)
            g.box([x,y,eave+side*.067],[.094,1.68,.123],wall)
            g.box([side*(w*.5+.174),y,z],[.11,1.65,.094],wall)
            if(y<h-2)for(const end of [-1,1]){
              g.box([x+end*1.18,y,eave],[.411,1.72,.161],oak)
            }
          }
        }
        if(type%2||y>h-2.){
          const front=side*(d*.5+1.19)
          g.box([0,y-.71,front],[w*.939,.926,.17],oak)
          g.box([0,y-.191,front],[w*.949,.128,.263],tile)
          g.box([0,y-1.29,front-side*.527],[w*.964,.257,1.384],board)
          if(detail===2)for(let i=-3;i<=3;i++){
            g.box([i*w*.147,y-.78,front+side*.115],[.115,1.163,.18],frames)
          }
        }
      }
    }else{
      g.box([0,h-1.51,side*(d*.5+.18)],[w*.78,1.51,.21],0x272428)
      g.box([side*(w*.5+.137),h-1.52,0],[.21,1.31,d*.79],0x23262a)
    }
  }
  if(detail){
    g.box([w*.29,h+1.42,d*-.31],[.97,3.17,.95],0x675f59)
    g.box([w*.29,h+3.04,d*-.31],[1.19,.18,1.16],tile)
  }
  const geo=g.build()
  const {color,position}=geo.attributes
  const mask=new Float32Array(position.count)
  for(let i=0;i<mask.length;i++){
    const roof=color.getZ(i)>.81&&color.getZ(i)>color.getX(i)
    mask[i]=+roof
    if(position.getY(i)<.36){
      color.setXYZ(i,color.getX(i)*.45,color.getY(i)*.45,color.getZ(i)*.45)
    }
  }
  geo.setAttribute('roof',new T.BufferAttribute(mask,1))
  geo.computeBoundingSphere()
  return geo
}

function timber(frost){
  const m=new T.MeshStandardMaterial({roughness:.85,vertexColors:true})
  m.onBeforeCompile=shader=>{
    shader.uniforms.cover=frost
    const vars='varying vec4 timberPos;\n'
    shader.vertexShader=vars+'attribute float roof;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ntimberPos=vec4(position,roof);')
    shader.fragmentShader=vars+'uniform float cover;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=timberPos.xyz;
      float y=p.y*4.6;
      float face=p.z+p.x;
      float line=1.-smoothstep(.045,.111+fwidth(y),abs(fract(y)-.5));
      float small=1.-smoothstep(.24,.95,fwidth(y));
      float beam=sin(face*21.77+sin(y*5.)*.17)*.036;
      float knots=.055*sin(face*1.18+floor(y)*6.003);
      vec3 base=diffuseColor.rgb*(1.+small*(beam-.163*line+knots));
      vec3 slate=vec3(.097,.084,.081)*(.931+.186*sin(face*.5));
      diffuseColor.rgb=mix(base,mix(slate,diffuseColor.rgb,cover),timberPos.w);
      `)
  }
  return m
}

// Reuse the geometry at three distances. Tilt is reserved for the roof.
// A building stays vertical even if its foundation cuts into a steep grade.
export class Hamlets{
  constructor(parent,frost,rows){
    this.blocks=[]
    this.count=rows.length
    const chunks=new Map(),pose=new T.Object3D(),material=timber(frost),geom=new Map()
    for(const row of rows){
      const {x,y,z,kind,angle,width,height,depth}=row
      const key=floor(x/290)*500+floor(z/290)*5+kind
      if(!chunks.has(key))chunks.set(key,[])
      pose.position.set(x,y,z);pose.rotation.y=angle
      pose.scale.set(width,height,depth);pose.updateMatrix()
      chunks.get(key).push([pose.matrix.clone(),kind,hash(floor(x*17+z*31))])
    }
    for(const items of chunks.values()){
      const kind=items[0][1]
      if(!geom.has(kind))geom.set(kind,[0,1,2].map(d=>building(kind,d)))
      const lods=geom.get(kind)
      const batch=new T.InstancedMesh(lods[0],material,items.length)
      items.forEach(([m,k,t],i)=>{
        batch.setMatrixAt(i,m)
        batch.setColorAt(i,paint(0xffffff).multiplyScalar(.61+.51*t))
      })
      batch.receiveShadow=true
      batch.computeBoundingSphere()
      batch.boundingSphere.radius+=5
      parent.add(batch)
      this.blocks.push({batch,lods})
    }
  }
  update(cam){
    for(const {batch,lods} of this.blocks){
      const b=batch.boundingSphere,d=cam.position.distanceTo(b.center)-b.radius
      batch.visible=d<3450
      batch.castShadow=d<85
      batch.geometry=lods[d<72?2:d<301?1:0]
    }
  }
}

// Sparse huts near the high pass, then clusters on flatter portions of
// the lower valley. These are scenic additions rather than surveyed homes.
export function passHamlets(tiles,parent,season,route){
  const clusters=[[58,92,2],[2166,139,2],[3610,144,3],[4726,170,3],[6170,200,9],
    [6620,160,5],[11875,161,12],[12340,167,15],[13260,220,8],[13790,187,7],
    [14520,184,7],[15133,272,25],[15725,208,18]].map(([s,r,n])=>({
      r,n,p:route.sample(s,true,true),points:[]
    }))
  for(const tile of tiles){
    const {position:p,attributesLand:info,normal}=tile.geometry.attributes
    tile.geometry.computeBoundingSphere()
    const b=tile.geometry.boundingSphere
    const nearby=clusters.filter(({r,p})=>Math.hypot(b.center.x-p.x,b.center.z-p.z)<b.radius+r)
    if(!nearby.length)continue
    for(let i=0;i<p.count;i++){
      const d=info.getY(i),y=p.getY(i)
      if(d<23||d>198||normal.getY(i)<.965||Math.abs(y+191.41)<1)continue
      const x=p.getX(i),z=p.getZ(i)
      for(const c of nearby){
        const dist=Math.hypot(x-c.p.x,z-c.p.z)
        if(dist<c.r)c.points.push({x,y,z,d,rank:dist*(.91+.34*hash(i))+d*.28})
      }
    }
  }
  const rows=[],rng1=rng(13458)
  const pitch=26,cell=(x,z)=>Math.floor(x/pitch)*4096+Math.floor(z/pitch)
  const blocks=new Map()
  function overlap(x,z,margin){
    const key=cell(x,z)
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const row=blocks.get(key+a*4096+b)
      if(row&&(x-row.x)**2+(z-row.z)**2<(row.radius+margin)**2)return true
    }
    return false
  }
  for(const {points,p,n} of clusters){
    let placed=0
    points.sort((a,b)=>a.rank-b.rank)
    for(const {x,y,z,d} of points){
      if(overlap(x,z,15)||blocks.has(cell(x,z)))continue
      const k=(.714+.564*rng1())*(p.s<4800?.831:1)
      const angle=p.yaw+Math.PI*.5+.303*(rng1()-.5)
      const row={x,y,z,d,angle,kind:floor(rng1()*4),radius:11.3*k,
        width:k,height:k*(.841+.441*rng1()),depth:k}
      rows.push(row);blocks.set(cell(x,z),row)
      if(++placed>=n)break
    }
  }
  const hamlets=new Hamlets(parent,season,rows)
  hamlets.overlap=overlap
  return hamlets
}
