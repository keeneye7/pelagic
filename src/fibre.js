import * as T from 'three'
import {rng,smooth} from './route.js'

// A tile around the circumference of a lock. R carries fibre colour,
// G tilts the specular lobe, B breaks up the silhouette near the tips.
// Mips integrate fine lines into the thicker locks instead of sparkling.
let swatch
export function filaments(){
  if(swatch)return swatch
  const w=512,h=128,random=rng(917348)
  const data=new Uint8ClampedArray(4*w*h)
  for(let i=0;i<w*h;i++){
    data[4*i]=76;data[4*i+1]=127;data[4*i+2]=51;data[4*i+3]=255
  }
  for(let i=0;i<196;i++){
    const a=w*random(),k=1+Math.floor(2*random())
    const width=.66+random()*2.8
    const inclination=random()-.5
    const tone=48+random()*147
    const start=random()*6.283,swing=1+random()*7.9
    for(let y=0;y<h;y++){
      const t=y/h
      const wave=6.283185*t
      const x=a+swing*Math.sin(k*wave+start)+1.45*Math.sin(3*wave+start)
      const value=tone*(.81+.19*Math.sin(wave+start))
      for(let dx=-4;dx<=4;dx++){
        const u=Math.round(x)+dx
        const step=4*(y*w+((u+w)%w))
        const f=1-smooth(0,width,Math.abs(u-x))
        if(f===0)continue
        data[step]+=value*f*.7
        data[step+1]+=inclination*193*f
        data[step+2]+=f*133
      }
    }
  }
  const tex=new T.DataTexture(new Uint8Array(data.buffer),w,h)
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4
  tex.generateMipmaps=tex.needsUpdate=true
  return swatch=tex
}

// Reflect the main and fill lights about the fibre axis rather than
// treating a lock as a solid cylinder. Tinted transmission sits further
// along the shaft than the cuticle reflection. Both follow the light rig.
export function fibreMaterial(){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.69})
  mat.customProgramCacheKey=()=> 'rider-fibres-3'
  mat.onBeforeCompile=s=>{
    s.uniforms.threadTile={value:filaments()}
    const shared=`varying vec2 strandUV; varying vec3 flow;
      #ifdef KR_HAIR
        varying float apertureHair;
      #endif
    `
    s.vertexShader=shared+`attribute vec3 tangentHair;
      #ifdef KR_HAIR
        attribute float lockLight;
      #endif
    `+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      strandUV=uv;
      flow=normalMatrix*tangentHair;
      #ifdef KR_HAIR
        apertureHair=lockLight;
      #endif
    `)
    // Evaluate both lobes inside Three's light loop. Each light now
    // carries its actual attenuation, including the cast shadow of other
    // locks. Keep forward scatter tinted by the dye and the glint neutral.
    s.fragmentShader='uniform sampler2D threadTile; '+shared+s.fragmentShader
    .replace('#include <lights_physical_pars_fragment>',`
      #include <lights_physical_pars_fragment>
      vec3 tangent,shine,dye;
      float tilt,silk;
      void scatterHair(const in IncidentLight source,const in vec3 p,const in vec3 n,
          const in vec3 v,const in vec3 cc,const in PhysicalMaterial material,inout ReflectedLight response){
        RE_Direct_Physical(source,p,n,v,cc,material,response);
        vec3 l=source.direction;
        vec3 halfAxis=v+l;
        float h=dot(tangent,halfAxis)*inversesqrt(max(.00001,dot(halfAxis,halfAxis)))+tilt;
        float r=exp((-118.+26.*silk)*(h+.086)*(h+.086));
        float trt=exp(-33.*(h-.146)*(h-.146));
        float incidence=smoothstep(-.53,.54,dot(l,n));
        float scatter=pow(max(0.,dot(-v,l)),4.2)*(1.-max(0.,dot(v,n)));
        vec3 radiance=min(.327*source.color,vec3(1.54));
        shine+=radiance*(incidence*((.085+.061*silk)*r+(.019+.137*dye)*trt)
          +(.013+.251*dye)*scatter);
      }
      #undef RE_Direct
      #define RE_Direct scatterHair
    `).replace('#include <color_fragment>',`
      #include <color_fragment>
      float t=strandUV.y-2.*step(1.5,strandUV.y);
      float a=6.283185*strandUV.x;
      float u=strandUV.x+.0041*sin(7.*t+2.*a)+.0019*cos(19.*t+4.*a);
      vec3 fibre=texture2D(threadTile,vec2(u,t*.62)).rgb;
      vec3 slip=texture2D(threadTile,vec2(strandUV.x*1.71+.002*cos(13.*t+a)+.112,t*.284)).rgb;
      float width=fwidth(u);
      #ifdef KR_HAIR
        // Allow for the resolve in the portrait lens. Fade specular offsets
        // before the tips break up into individual pixels.
        width*=1.62;
      #endif
      // Lift only the angular frequencies that survive at this distance.
      // Vary the azimuth of the smaller filaments along the lock so the
      // highlights interrupt one another even along a single guide.
      float thread=a+.012*sin(14.*t-.43*a)+.029*sin(3.*a+4.*t);
      float medium=sin(thread*19.+.49*cos(thread*9.+6.*t));
      float fine=cos(thread*41.+medium*.93+1.73*sin(2.*a-t));
      float sheen=.262*medium*(1.-smoothstep(.009,.03,width))
                  +.206*fine*(1.-smoothstep(.006,.0148,width));
      float strand=(fibre.r-.524+.74*(slip.r-.56))*(1.-smoothstep(.013,.075,width))+sheen;
      float bundle=(.174*cos(a*5.+.73*sin(3.*a+4.*t))+.128*sin(a*11.-t*1.7))*
        (1.-smoothstep(.003,.038,width));
      // A ragged edge between the low shell and the loose front fibres.
      // Keep the pattern anchored to the scalp and fade it at distance.
      if(strandUV.y>1.5&&t<.08){
        float front=1.-smoothstep(.85,3.6,abs(strandUV.x-13.5));
        float tuft=strandUV.x+.012*sin(37.*strandUV.x+18.*t);
        float ends=.029+.021*sin(tuft*139.)+.014*cos(tuft*73.+10.*t)+.011*sin(tuft*241.+26.*t);
        if(t<ends*front*(1.-smoothstep(.033,.076,width)))discard;
      }
      float tip=smoothstep(.69,.967,t);
      float lift=max(.117,1.+bundle+1.09*strand);
      float luma=dot(diffuseColor.rgb,vec3(.265,.647,.088));
      silk=smoothstep(.028,.509,luma);
      float bright=smoothstep(.031,.285,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
      dye=sqrt(max(diffuseColor.rgb,vec3(0.)));
      float root=smoothstep(.004,.24+.032*medium,t);
      float depth=mix(.69+.31*root,.226+.774*root,bright);
      vec3 pigment=mix(diffuseColor.rgb,dye*sqrt(max(.0,luma)),.278*silk);
      diffuseColor.rgb=pigment*lift*depth*(1.+.13*tip)*mix(1.09,.49,bright);
      diffuseColor.rgb+=vec3(.0026,.0014,.00066)*max(.0,.77+strand+2.*bundle)*root;
      tangent=flow*inversesqrt(max(.00001,dot(flow,flow)));
      tilt=(fibre.g-.5)*.214+.094*bundle+.158*(slip.g-.5)+.078*strand;
      #ifdef KR_HAIR
        diffuseColor.rgb*=mix(vec3(.43,.36,.35),vec3(1.),apertureHair);
        tilt*=.48+.52*(1.-smoothstep(.004,.023,width));
      #endif
      shine=vec3(0.);
      if(tip>.17&&fibre.b<.388*tip&&width<.0068)discard;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 transverse=normal-tangent*dot(normal,tangent);
      normal=normalize(mix(normal,transverse,.816));
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      float facing=max(0.,dot(normalize(vViewPosition),normal));
      float strength=(.227+.773*smoothstep(-.11,.69,facing))*(.47+.53*depth);
      float edge=1.-facing;
      #ifdef KR_HAIR
        float openness=.13+.87*apertureHair*apertureHair;
        strength*=openness;
        shine=shine/(1.+1.82*shine);
      #endif
      reflectedLight.directSpecular*=.125;
      reflectedLight.indirectSpecular+=strength*shine*max(.095,lift+.41*strand)
        +(.005+.015*dye)*edge*edge+.0018;
    `)
  }
  return mat
}
