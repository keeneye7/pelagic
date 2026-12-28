// A ray from the actual first- or third-person camera, clipped by the
// nearest opaque surface. Integrate through the directional light's depth
// map. The edge fade covers a moving, finite orthographic shadow frustum.
export const airLight=`
#include <packing>
uniform sampler2D sunDepth;
uniform mat4 lightMatrix;
uniform float hazeLit;
vec4 airColumn(vec4 scene,vec3 dir,float distanceToHit){
  if(hazeLit<.001||distanceToHit<8.)return scene;
  float reach=min(54.,distanceToHit);
  vec3 start=(lightMatrix*vec4(eye,1.)).xyz;
  vec3 increment=mat3(lightMatrix)*dir*(reach/16.);
  vec3 p=start+increment*(.27+.46*jitter(gl_FragCoord.xy));
  float lit=0.;
  for(int i=0;i<16;i++){
    float z=unpackRGBAToDepth(texture2D(sunDepth,p.xy));
    vec3 clip=abs(p-.5);
    float edge=smoothstep(.405,.497,max(clip.z,max(clip.x,clip.y)));
    lit+=mix(smoothstep(p.z-.0007,p.z+.00046,z),.716,edge);
    p+=increment;
  }
  float mu=max(0.,dot(dir,sun));
  float g=.746;
  float phase=(1.-g*g)/pow(max(.001,1.+g*g-2.*g*mu),1.5);
  float density=(.00041+.00039*evening+.00111*marine)*(.98-.41*alps);
  float alpha=(1.-exp(-reach*density))*hazeLit*smoothstep(8.,22.,distanceToHit);
  vec3 indirect=vec3(.06,.105,.174);
  vec3 direct=lightTint*(.203+.127*phase)*lit/16.;
  return vec4(scene.rgb*(1.-alpha)+alpha*(indirect+direct),scene.a+(1.-scene.a)*alpha);
}`
