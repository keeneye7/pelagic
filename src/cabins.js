import * as T from 'three'
import {surveyAir} from './snowV1Light.js'
import {Model,paint} from './models.js'
import {rng,hash,floor,sin,cos} from './route.js'

// Alpine eaves, recessed galleries and stone footings. The same roof can
// accumulate snow or expose slate without replacing a mesh during a ride.
function building(type,detail,winter=false){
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
        if(type%2||y>h-2.||winter&&type===2&&y>h-5.57){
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
  if(winter&&detail){
    // Different rooflines read well across a valley. One type has a
    // lean-to woodshed, another an enclosed, glazed side gallery.
    if(type===0||type===2){
      const front=type===0?-1:1
      const wing=w*.5+1.622
      const raised=type===0?3.43:4.135
      g.box([front*wing,(raised-5.)*.5,-1.29],[3.676,raised+5.,8.583],oak)
      g.box([front*wing,raised+.25,-1.29],[4.91,.31,9.42],tile,[0,0,-front*.171])
      g.box([front*wing,1.13,3.054],[2.882,2.941,.126],board)
      g.box([front*wing,2.042,3.149],[1.781,.567,.093],pane[0])
      for(let i=-1;i<=1;i++)g.box([front*(wing+1.88),1.955,-1.29+i*2.33],[.124,1.317,1.46],pane[1])
    }
    if(type===1||type===3){
      for(const side of [-1,1]){
        const x=side*(w*.5+.71)
        const y=h-2.72
        g.box([x,y,0],[1.43,.23,d*.941],board)
        g.box([x+.571*side,y+.532,0],[.151,.817,d*.941],oak)
        g.box([x+.571*side,y+.974,0],[.213,.12,d*.952],tile)
        if(detail===2)for(let k=-2;k<=2;k++)g.box([x+.622*side,y+.506,k*d*.22],[.119,1.07,.187],board)
      }
    }
  }
  if(winter&&detail===2){
    // Sheltered lower galleries, a stone skirt and snow piled along the
    // sills keep neighbouring timber lodges distinct under flat light.
    g.box([0,-1.85,0],[w+.18,4.46,d+.18],0x665f59)
    for(const side of [-1,1]){
      const ledge=side*(d*.5+1.16)
      const z=side*(d*.5+.19)
      const shingle=type%2?0x463129:0x674935
      g.box([0,h-.096,z],[w+.067,.193,.228],board)
      for(let j=-2;j<=2;j++){
        g.box([j*w*.226,h-.046,ledge],[.166,.291,.542],shingle)
      }
      if(type%2)for(let j=-1;j<=1;j++){
        g.box([j*w*.398,h*.5-1.539,ledge],[.235,h+.91,.239],oak)
      }
      const offset=side*w*.169
      g.box([offset,1.26,z],[1.365,2.87,.237],board)
      g.box([offset,1.981,z+side*.193],[.874,.62,.116],pane[1])
      for(const end of [-1,1]){
        g.box([end*(w*.5+.032),2.09,side*(d*.5-.264)],[.247,7.78,.218],frames)
      }
    }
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

function timber(frost,survey){
  const m=new T.MeshStandardMaterial({roughness:.85,vertexColors:true})
  m.customProgramCacheKey=()=>survey?'verbier-winter-lodge':'pass-alpine-lodge'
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
    if(survey){
      // Low LOD keeps the same floor spacing and sheltered galleries at
      // the distance where window frames become narrower than a pixel.
      shader.uniforms.reliefLight={value:survey.art.reliefLight}
      shader.uniforms.gables={value:survey.art.sastrugi}
      shader.vertexShader='uniform sampler2D reliefLight;varying vec3 cabinShading;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',`
        #include <project_vertex>
        vec3 site=instanceMatrix[3].xyz;
        vec3 sky=textureLod(reliefLight,(site.xz+vec2(4872.,7048.))/vec2(9728.,11776.),0.).rgb;
        float seed=fract(dot(site.xz,vec2(.713,.193)));
        cabinShading=vec3(sky.r,sky.g,seed);`)
      shader.fragmentShader='varying vec3 cabinShading;uniform sampler2D gables;\n'+shader.fragmentShader
        .replace('#include <alphamap_fragment>',`
          #include <alphamap_fragment>
          vec3 wall=timberPos.xyz;
          float height=wall.y;
          float range=length(vViewPosition);
          float phase=cabinShading.z;
          float u=abs(wall.z)>7.27?wall.x:wall.z;
          vec2 pane=vec2((u+1.682)/3.37,(height+.522)/3.19);
          vec2 dw=clamp(fwidth(pane),vec2(.003),vec2(.341));
          vec2 shutter=1.-smoothstep(vec2(.193)-.31*dw,vec2(.29)+.52*dw,abs(fract(pane)-.5));
          float glazing=shutter.x*shutter.y * smoothstep(180.,402.,range);
          float balcony=1.-smoothstep(.274,.48,abs(fract(pane.y+.168)-.5));
          float facing=mix(.822,1.042,phase);
          float lower=.287+.713*smoothstep(-2.35,3.28,height);
          float wallDark=lower*facing*(.924-.096*balcony-.685*glazing);
          vec3 roofIce=mix(vec3(.663,.713,.774),vec3(1.12,1.11,1.06),phase);
          diffuseColor.rgb*=mix(vec3(wallDark),roofIce,timberPos.w);
          diffuseColor.rgb*=.703+.282*cabinShading.y;
          vec3 grain=texture2D(gables,vec2(.139*u,.21*height)+phase).rgb-.5;
          float washed=mix(.703,1.19,phase)*(.974+.216*grain.b+.081*grain.r);
          float flakes=(1.-smoothstep(-.466,.642,height+grain.b*.67))*(1.-timberPos.w);
          float cap=timberPos.w;
          float panelling=step(base.b+.021,base.r)*(1.-cap);
          diffuseColor.rgb*=mix(vec3(1.),vec3(washed,washed*.987,washed*.968),panelling);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.358,.409,.463),flakes*.64);
          diffuseColor.rgb+=vec3(.012,.009,.006)*glazing*(1.-cap);
          // Sparse warm panes, only on dark window glass. Avoid a noisy
          // grid of pin lights on the opposite side of the village.
          float glass=step(.007,base.b-base.r)*step(base.r,.047)*(1.-cap);
          float lamp=smoothstep(.933,.961,fract(floor(pane.x)*.618+floor(pane.y)*.465+phase));
          lamp*=1.-smoothstep(128.,302.,range);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.862,.468,.183),glass*lamp*.774);
          diffuseColor.rgb*=1.+cap*grain.z*.181;
        `)
        .replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          reflectedLight.directDiffuse*=cabinShading.x;
        `)
      surveyAir(shader,survey.light,'(instanceMatrix*vec4(position,1.)).xyz')
    }
  }
  return m
}

// Reuse the geometry at three distances. Tilt is reserved for the roof.
// A building stays vertical even if its foundation cuts into a steep grade.
export class Hamlets{
  constructor(parent,frost,rows,survey=null){
    this.blocks=[]
    this.count=rows.length
    const chunks=new Map(),pose=new T.Object3D(),material=timber(frost,survey),geom=new Map()
    const pages=new Map()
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
      if(!geom.has(kind))geom.set(kind,[0,1,2].map(d=>building(kind,d,!!survey)))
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
      const block={batch,lods}
      this.blocks.push(block)
      if(survey){
        const site=batch.boundingSphere.center
        const id=kind+floor(site.x/960)*8+floor(site.z/960)*128
        if(!pages.has(id))pages.set(id,{chunks:[],n:0,dirty:true})
        const page=pages.get(id)
        page.chunks.push(block);page.n+=items.length
        block.page=page
      }
    }
    // A high lookout can see the entire town. Consolidate far houses
    // into larger batches, updating only when a smaller block changes LOD.
    this.pages=Array.from(pages.values())
    for(const page of this.pages){
      const m=new T.InstancedMesh(page.chunks[0].lods[0],material,page.n)
      m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(page.n*3),3)
      m.boundingSphere=new T.Sphere()
      for(const {batch} of page.chunks)m.boundingSphere.union(batch.boundingSphere)
      m.visible=false;page.mesh=m;parent.add(m)
    }
  }
  update(cam){
    for(const block of this.blocks){
      const {batch,lods,page}=block
      const b=batch.boundingSphere,d=cam.position.distanceTo(b.center)-b.radius
      batch.visible=d<3450
      batch.castShadow=d<85
      batch.geometry=lods[d<72?2:d<301?1:0]
      if(!page)continue
      const far=d>=301&&d<3230
      if(block.far!==far){block.far=far;page.dirty=true}
      batch.visible=d<301
    }
    for(const page of this.pages){
      if(!page.dirty)continue
      page.dirty=false
      const m=page.mesh
      let n=0
      for(const {far,batch} of page.chunks){
        if(!far)continue
        m.instanceMatrix.array.set(batch.instanceMatrix.array,n*16)
        m.instanceColor.array.set(batch.instanceColor.array,n*3)
        n+=batch.count
      }
      m.count=n;m.visible=n>0
      m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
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
