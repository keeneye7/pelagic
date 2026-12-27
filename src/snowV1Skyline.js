import * as T from 'three'
import {sin,cos,abs,TAU} from './route.js'

// A distant, procedural second ridge beyond the rectangular survey. The
// 8–11 km ring fills open saddles without altering the measured massif.
export function farCrests(art,season,light){
  const geo=new T.BufferGeometry(),p=[],ix=[]
  const samples=1536,rows=9
  for(let i=0;i<samples;i++){
    const a=i*TAU/samples
    const warp=a+.083*sin(7*a)+.034*sin(14*a+.3)
    const broad=.5+.5*cos(4*warp+.61)
    const ridge=1.-abs(sin(a*11+1.17*sin(a*5)))
    const teeth=1.-abs(sin(a*41+1.67*cos(a*28)+sin(a*21)))
    const peak=321+236*broad+418*ridge+263*teeth+107*sin(a*76+.5)+42*sin(a*176)+31*sin(a*303)
    for(let j=0;j<rows;j++){
      const h=j/(rows-1)
      const face=a+.126*h
      const bank=sin(22*face+.412*cos(26*a))+.371*sin(49*face)+.184*cos(a*79+1.17*h)
      const radius=8103+h*(1622+713*broad)+222*bank
      const y=peak-(1.-h)*(1861-375*bank)
      p.push(sin(a)*radius,y,-cos(a)*radius)
      if(j<rows-1){
        const n=i*rows+j,m=((i+1)%samples)*rows+j
        ix.push(n,m,n+1,n+1,m,m+1)
      }
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix)
  geo.computeVertexNormals()
  const mat=new T.ShaderMaterial({side:T.DoubleSide,
    uniforms:{rock:{value:art.crag},snow:season,sun:light.sun},
    vertexShader:`
      varying vec3 face,point;
      void main(){
        face=mat3(modelMatrix)*normal;point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D rock;
      uniform vec3 sun;
      uniform float snow;
      varying vec3 face,point;
      void main(){
        vec3 rockN=normalize(face);
        if(rockN.y<0.)rockN=-rockN;
        vec2 q=(point.xz+point.y*vec2(.7,-.36))*.00281;
        float flecks=texture2D(rock,q).r;
        float strata=texture2D(rock,q*2.74+flecks*.18).g;
        float ledge=smoothstep(.361,.765,rockN.y+.33*flecks+.18*strata);
        float key=max(.0,dot(rockN,sun));
        float ice=ledge*(.23+.77*smoothstep(345.,862.,point.y+.37*strata));
        vec3 wall=mix(vec3(.312,.49,.673),vec3(.318,.486,.731),snow);
        wall+=vec3(.263,.236,.178)*key*ice;
        wall+=vec3(.147,.193,.185)*(flecks-.27)*(.28+ice);
        float haze=1.-smoothstep(-371.,849.,point.y);
        gl_FragColor=vec4(mix(wall,vec3(.586,.738,.932),.17+.741*haze),1.);
      }`
  })
  return new T.Mesh(geo,mat)
}

// A 7.6 cm lift cable is only a fraction of a pixel at the far pylon.
// Apply pixel coverage to its projected width instead of drawing both
// an aliased line and a dark cylinder along the same path.
export function cableMaterial(){
  return new T.ShaderMaterial({
    depthWrite:false,transparent:true,side:T.DoubleSide,
    uniforms:{viewport:{value:new T.Vector2()}},
    vertexShader:`
      attribute vec3 path;
      attribute float edge;
      uniform vec2 viewport;
      varying vec3 coverage;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        vec4 clip=projectionMatrix*v;
        vec4 t=projectionMatrix*(modelViewMatrix*vec4(path,0.));
        vec2 axis=(t.xy*clip.w-clip.xy*t.w)*viewport;
        vec2 across=normalize(vec2(-axis.y,axis.x)+vec2(.0001,.0));
        float depth=max(.27,-v.z);
        float radius=clamp(.019*projectionMatrix[1][1]*viewport.y/depth,.028,6.);
        float offset=edge*(radius+.57);
        clip.xy+=across*(2.*offset*clip.w)/viewport;
        coverage=vec3(offset,radius,smoothstep(93.,513.,depth));
        gl_Position=clip;
      }`,
    fragmentShader:`
      varying vec3 coverage;
      void main(){
        float d=abs(coverage.x),width=coverage.y;
        float extent=clamp(.5+width-d,0.,1.)-clamp(.5-width-d,0.,1.);
        vec3 iron=mix(vec3(.039,.044,.053),vec3(.371,.466,.59),coverage.z);
        gl_FragColor=vec4(iron,extent*.882);
      }`
  })
}

export function cableMesh(points,mat){
  const p=[],dir=[],edge=[],ix=[]
  for(let i=0;i<points.length;i+=2){
    const a=points[i],b=points[i+1],q=b.clone().sub(a)
    const j=p.length/3
    for(const v of [a,b]){
      p.push(v.x,v.y,v.z,v.x,v.y,v.z)
      dir.push(q.x,q.y,q.z,q.x,q.y,q.z)
      edge.push(-1,1)
    }
    ix.push(j,j+1,j+2,j+1,j+2,j+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('path',new T.Float32BufferAttribute(dir,3))
  geo.setAttribute('edge',new T.Float32BufferAttribute(edge,1))
  geo.setIndex(ix)
  const mesh=new T.Mesh(geo,mat),v=new T.Vector4()
  mesh.onBeforeRender=renderer=>{
    renderer.getCurrentViewport(v)
    mat.uniforms.viewport.value.set(v.z,v.w)
  }
  return mesh
}
