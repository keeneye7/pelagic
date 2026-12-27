import {TAU,mod} from './route.js'

// Bound fine detail independently of the sky's 92.16 km origin. Ripple
// frequencies are whole milliradians/m and texture rates are multiples of
// 1/2000 turns/m. The irregular reef has a longer, smoothly joined interval.
// The travelling swell groups still use the full route distance.
const centred=(s,p)=>mod(s+p*.5,p)-p*.5
export function waterOrigin(target,base){
  target.set(centred(-base,TAU*1000),centred(-base,2000),centred(-base,32768))
}

// Keep the advancing texture inside a small interval too. Its two drift
// rates (m/s) and direct scroll (turns/s) are independent of wave motion.
export function waterTime(target,time){
  target.set(centred(time,TAU*1000),centred(time,1000),
    centred(-time*2.43,2000),centred(time*.376,2000))
}

// The outer ocean and the tessellated face meet on the same water.
// Share spectrum, sun and reef colours on both sides of that boundary.
export const surfLight=`
uniform vec3 waterPhase;
uniform vec4 waterClock;
// The seafloor uses non-periodic noise. In the last 512 m of each end,
// sample both sides of the join with matching weights and tangents.
vec2 seaFloor(vec2 p){
  return vec2(p.x,mod(p.y+waterPhase.z-waterPhase.y+16384.,32768.)-16384.);
}
float overlap(vec2 p){return .5*smoothstep(15872.,16384.,abs(p.y));}
vec2 opposite(vec2 p){return vec2(p.x,p.y-sign(p.y)*32768.);}
float shallows(vec2 p){return noise(p*.0028)+.15*noise(p*.013);}
vec4 seaNoise(vec2 p){return texture2D(waterMap,p);}
vec2 chop(vec2 p){
  return seaNoise(p*.0155+waterClock.y*vec2(.009,.018)).xy+
         seaNoise(p.yx*.042-waterClock.y*vec2(.015,.021)).xy*.54+
         seaNoise(p*.127+waterClock.y*vec2(.03,-.052)).xy*.23-vec2(.885);
}
vec3 surfWater(vec2 st,vec3 V,float dist,vec3 facing,float heightY){
  vec2 q=chop(st);
  vec3 N=normalize(facing);
  float distant=smoothstep(98.,1580.,dist);
  N=normalize(mix(N,vec3(0.,1.,0.),.831*distant));
  float foam=0.;

  N=normalize(N+vec3(q.x,0.,q.y)*mix(.57,.057,smoothstep(22.,866.,dist)));
  float rumple=seaNoise(st*.032+vec2(.02,.015)*waterClock.y).z;
  foam=.39*smoothstep(.66,.89,rumple)*smoothstep(.068,.2,heightY+.041*q.x);

  float grazing=pow(1.-max(.0,dot(V,N)),4.3);
  vec3 refl=reflect(-V,N); refl.y=abs(refl.y);
  vec3 R=skyBase(refl);
  R=mix(R,skyBase(normalize(vec3(refl.x,abs(V.y),refl.z))),distant*.87);
  float toward=max(dot(-V,sun),0.);
  float cap=pow(max(dot(refl,sun),0.),270.);
  float glimmer=pow(max(dot(refl,sun),0.),1340.);
  vec3 deep=mix(vec3(.002,.047,.196),vec3(.002,.035,.077),evening);
  vec3 shallow=vec3(.009,.512,.559);
  vec2 bedUV=seaFloor(st);
  float depth=shallows(bedUV);
  float fade=overlap(bedUV);
  if(fade>0.)depth=mix(depth,shallows(opposite(bedUV)),fade);
  float aqua=smoothstep(.24,.84,depth);
  float relief=.7+.34*dot(N,sun);
  vec3 base=mix(deep,shallow,aqua*(1.-smoothstep(150.,1100.,dist)))*relief;
  base*=1.-evening*.33;
  if(gold+marine>.001){
    base*=mix(vec3(1.),vec3(.716,.437,.585),gold*(1.-.49*air));
    base*=mix(vec3(1.),vec3(.741,.619,.712),marine*(1.-.58*air));
  }
  vec3 sea=mix(base,R*vec3(.42,.62,.9),.025+(.44+.228*distant)*grazing);

  sea+=lightTint*(2.1*cap+6.4*glimmer)*(1.-.67*distant);
  sea=mix(sea,vec3(.91,1.12,1.26)+lightTint*max(.0,dot(N,sun))*.51,foam);
  sea=mix(sea,horizon*vec3(.48,.74,.97),1.-exp(-dist*.0002));
  return sea;
}
`
