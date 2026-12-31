// Open Studio 3 appearance.mjs, using the riding groom and existing pore maps.
export function studioPortrait(source){
  return source
    .replace('vec2(1.437,1.142)*eyeRay.xy-vec2(.012*sign(cheek.x),.021)',
        'vec2(1.145,1.126)*eyeRay.xy+vec2(.038*sign(cheek.x),-.017)')
    .replace('float pupil=.427','float pupil=.457')
    .replace('3.32*glint+.56*pin','1.94*glint+.138*pin')
    .replace('1.13*softPin+.181*salt','.124*softPin+.038*salt')
    .replace('vec2(.018,.023)','vec2(.03,.042)')
    .replace('vec3(.561,.533,.50)','vec3(.593,.562,.529)')
    .replace('float shade=(1.-.574*upperShadow)', 'float shade=(1.-.606*upperShadow)')
    .replace('diffuseColor.rgb+=vec3(.022,.017,.013)*smoothstep(.1,.81,-d.y)*edge;',`
        float causticMask=smoothstep(.31,.93,r)*(1.-smoothstep(.841,1.01,r));
        float backLight=clamp(dot(normalize(d+vec2(.00001)),-normalize(keyRay.xy+vec2(.0001))),0.,1.);
        diffuseColor.rgb+=faceDaylight.x*causticMask*backLight*shade*vec3(.046,.027,.013)*(.85+.15*s);
        vec2 boxUv=mat2(.991,.135,-.135,.991)*(shell.xy-.53*eyeRay.xy-vec2(-.133,.171));
        float radius=length(max(abs(boxUv)-vec2(.048,.079),vec2(0.)));
        float soft=1.-smoothstep(.003,max(.018,aa*.68),radius);
        float pane=1.-smoothstep(.002,.006+aa*.17,abs(boxUv.x-.009));
        float wet=lowerEdge*(1.-smoothstep(.43,1.,corner));
        reflection*=.701;
        reflection+=faceDaylight.y*(.119*soft*(1.-.62*pane)+.038*exp(-40.*radius*radius))
          *smoothstep(-.13,1.34,lidMM.x)*(1.-.74*boundary);
        reflection+=faceDaylight.y*wet*.15*max(0.,1.-.83*corner);
        diffuseColor.rgb+=vec3(.017,.011,.006)*smoothstep(.12,.81,-d.y)*edge;
      `)
    .replace('float pores=reliefMap.b*density;',`
        // Directional variation along the principal axes of the local
        // expression field. Filter in rest UVs, independent of camera.
        vec2 order=smoothstep(vec2(.004),vec2(.149),abs(compression));
        vec2 microDir=abs(compression.x)>abs(compression.y)?vec2(1.,0.):vec2(0.,1.);
        vec2 stepUV=.0031*microDir;
        vec4 neighbor=(texture2D(follicles,follicleUV+stepUV)+texture2D(follicles,follicleUV-stepUV))*.5;
        float pinch=dot(order*sign(compression),microDir);
        reliefMap=clamp(reliefMap+.47*pinch*(reliefMap-neighbor)*fade*ridge,0.,1.);
        float pores=reliefMap.b*density;
      `)
    .replace('diffuseColor.rgb*=1.-vec3(.708,.773,.788)*cavity;',`
        diffuseColor.rgb*=1.-vec3(.708,.773,.788)*cavity;
        vec2 pMM=vec2(abs(cheek.x),cheek.y)*1000.;
        float templeMask=smoothstep(.031,.087,-cheek.z);
        vec2 appleZone=(pMM-vec2(39.,-27.))/vec2(24.,23.);
        float blush=exp(-dot(appleZone,appleZone))*skinDepth*templeMask;
        vec2 malarZone=(pMM-vec2(34.,-12.))/vec2(20.,7.);
        float malar=exp(-dot(malarZone,malarZone))*skinDepth*templeMask;
        vec2 muzzleZone=(pMM-vec2(22.,-51.))/vec2(12.,19.);
        float muzzle=exp(-dot(muzzleZone,muzzleZone))*skinDepth*templeMask;
        float nasal=exp(-dot(pMM-vec2(0.,-30.),pMM-vec2(0.,-30.))*.0052)*skinDepth*templeMask;
        float expression=clamp(1.6*length(compression),0.,1.);

        float microTile=reliefMap.g-.49;
        // Pore contrast varies with cheek tension. Keep the albedo of the
        // eyelids, nose shadows and vermilion separate from the cheek tint.
        diffuseColor.rgb*=1.+skinDepth*(.052*microTile+.054*(grain.b-.5))*fade;
        diffuseColor.rgb*=1.+blush*vec3(-.041,.076,.018)*(1.-.31*expression);
        diffuseColor.rgb*=1.-malar*vec3(.038,.084,.09);
        diffuseColor.rgb*=1.-muzzle*vec3(.027,.048,.034);
        diffuseColor.rgb*=1.+nasal*vec3(.017,-.045,-.068);
        diffuseColor.rgb*=1.+lip*vec3(-.076,.036,-.018);
        diffuseColor.rgb*=1.+skinDepth*vec3(-.048,-.017,-.059)*templeMask;
        float tzone=templeMask*(1.-smoothstep(7.,24.,pMM.x))*smoothstep(-59.,-27.,pMM.y);
        float oilMap=skinDepth*clamp(.178+.441*tzone+.221*high+.22*microTile,.0,.92);
      `)
    .replace('if(sculptView>.5)roughnessFactor=.75;',`
        roughnessFactor+=skinDepth*(.023-.158*oilMap-.018*expression+.063*microTile*fade);
        roughnessFactor+=.028*lip;
        if(sculptView>.5)roughnessFactor=.75;
      `)
    .replace('reflectedLight.directSpecular*=(1.-.972*cavity)',`
        float oilGlint=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        float specResponse=.933+.53*oilMap+.084*expression;
        // A broad diffuse shoulder underneath the high-frequency oil
        // highlight, using the same face normal and incoming key light.
        #if NUM_DIR_LIGHTS > 0
          vec3 card=directionalLights[0].direction;
          vec3 halfAngle=normalize(card+normalize(vViewPosition));
          float lobe=pow(clamp(dot(broadNormal,halfAngle),0.,1.),38.);
          float keyLevel=clamp(dot(broadNormal,card),0.,1.);
          float litSkin=skinDepth*(1.-cavity)*(1.-roots)*(1.-brow);
          reflectedLight.directSpecular+=directionalLights[0].color*litSkin*lobe*keyLevel
            *(.0021+.0048*oilMap)*vec3(.95,.91,.83);
        #endif
        reflectedLight.directSpecular*=mix(1.,specResponse,skinDepth);
        reflectedLight.indirectDiffuse*=1.-.078*skinDepth*(1.-.48*oilGlint);
        reflectedLight.directSpecular*=(1.-.972*cavity)`)
}
