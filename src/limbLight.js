// Additional sub-millimetre relief in the undeformed garment coordinates.
// Keep it on exposed skin. Sleeve distance is measured along the arm,
// and each side gets its own activation from the same pedalling solver.
export const limbSurface=`
uniform vec4 jointOrigin;
float mound(float a){
  float l=max(0.,1.-a*a);
  return l*l*l;
}
vec3 limbDetails(vec3 p,float sleeve,float arm,float leg,float contraction,float heat){
  float ridges=0.,shade=0.,vessel=0.;
  float x=abs(p.x);
  float intensity=clamp(.196+.49*contraction+.36*heat,0.,1.);
  if(arm>.001){
    vec2 elbow=jointOrigin.xy;
    float u=dot(vec2(x,p.y)-elbow,vec2(.695,.719));
    float v=.041-p.z-.24*max(0.,sleeve-.261);
    float fore=mound((sleeve-.368)/.163)*arm;
    float flex=mound((sleeve-.191)/.12)*arm;
    float line=u+.004+.192*(sleeve-.33);
    float tendon=mound(line/.028);
    float outer=mound((line-.032)/.017);
    float biceps=mound((u-.011)/.041)*flex;
    float front=smoothstep(-.014,.022,v);
    float radial=mound((v-.007)/.017)*smoothstep(.005,.028,u);
    ridges=fore*(front*(1.16*tendon+.71*outer)+.94*radial)+1.12*biceps*front;
    float crease=mound((sleeve-.263+.09*u)/.009)*arm*front;
    float fold=mound((sleeve-.276-.152*u)/.006)*arm*front;
    shade=.059*fore*(.75-tendon-outer)+.067*crease+.029*fold-.041*biceps;
    ridges-=.24*crease+.16*fold;
    // A fine branching line follows the forearm as it pronates.
    float arc=u+.009+.133*(sleeve-.329)+.0027*sin(68.*sleeve+34.*v+sign(p.x));
    float branch=arc-.224*(sleeve-.351)+.0016*sin(101.*sleeve);
    float bifurcation=mound(branch/.0028)*smoothstep(.343,.379,sleeve);
    vessel=fore*front*max(mound(arc/.0046),bifurcation);
  }else if(leg>.001){
    float h=p.y-jointOrigin.w;
    float u=x-jointOrigin.z+.09*h;
    float v=.024-.11*h-p.z;
    float front=smoothstep(.011,.04,v);
    float knee=mound(h/.09);
    float bone=mound(u/.048)*knee;
    float groove=mound((abs(u)-.039)/.018)*knee;
    float cord=mound((u+.002)/.022)*mound((h+.065)/.067);
    float inner=mound((u+.032-.153*h)/.031)*mound((h-.084)/.103);
    float shin=mound((u-.008-.079*h)/.016)*mound((h+.181)/.21);
    float rear=mound((h+.146)/.181)*(1.-front);
    float split=mound((u-.279*(h+.121))/.028)*rear;
    ridges=leg*(front*(1.41*bone-.69*groove+1.12*cord+1.36*inner+.91*shin)-.98*split);
    shade=leg*(front*(.071*groove-.055*bone-.044*inner-.033*shin)+.051*split);
  }
  return vec3(.001*((.57+.49*intensity)*ridges+.133*vessel*intensity),shade,vessel*intensity);
}
`
