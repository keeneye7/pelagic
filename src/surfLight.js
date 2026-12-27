// The outer ocean and the tessellated face meet on the same water.
// Share spectrum, sun and reef colours on both sides of that boundary.
export const surfLight=`
vec4 seaNoise(vec2 p){return texture2D(waterMap,p);}
vec2 chop(vec2 p){
  return seaNoise(p*.0155+now*vec2(.009,.018)).xy+
         seaNoise(p.yx*.042-now*vec2(.015,.021)).xy*.54+
         seaNoise(p*.127+now*vec2(.03,-.052)).xy*.23-vec2(.885);
}
vec3 surfWater(vec2 st,vec3 V,float dist,vec3 facing,float heightY){
  vec2 q=chop(st);
  vec3 N=normalize(facing);
  float distant=smoothstep(98.,1580.,dist);
  N=normalize(mix(N,vec3(0.,1.,0.),.831*distant));
  float foam=0.;

  N=normalize(N+vec3(q.x,0.,q.y)*mix(.57,.057,smoothstep(22.,866.,dist)));
  float rumple=seaNoise(st*.032+vec2(.02,.015)*now).z;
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
  float aqua=smoothstep(.24,.84,noise(st*.0028)+.15*noise(st*.013));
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
