import {smooth} from './route.js'

const fall=(v,c,w)=>Math.exp(-(((v-c)/w)**2))

// Continuous offsets on the shared GNM bind surface, in metres. The
// anchor band at the neck, shoulder sockets, wrists and shoe interfaces
// are unchanged. Both the skin and all garment cuts see the same volume.
export function sculpt(pos,zones,female,training){
  for(let i=0;i<pos.length;i+=3){
    const x=pos[i],a=Math.abs(x),y=pos[i+1],z=pos[i+2]
    const core=1-smooth(.037,.57,zones[4*i/3]/255)
    if(!core||y>.522||y<-.773)continue
    const trunk=core*smooth(.518,.463,y)
    const front=smooth(.003,.095,-z),back=smooth(.004,.086,z)
    const hip=fall(y,-.026,.088)
    const waist=fall(y,.189,.084)
    const ribs=fall(y,.31,.062)
    const shoulder=fall(y,.442,.065)
    const shin=fall(y,-.542,.087)
    const lowerLeg=fall(y,-.671,.106)
    const quad=fall(y,-.191,.114)
    const sweep=fall(y,-.295,.086)
    const hem=fall(y,-.119,.065)
    // Ease the side-specific offset through the shared short inseam.
    // A sign flip here can swap the order of adjacent vertices.
    const center=Math.sign(x)*smooth(0,.041,a)*(.103+.041*smooth(.02,-.415,y))
    const edge=x-center
    const thighSide=smooth(.067,.166,a)
    const tension=front*fall(y,.37,.068)
    const cup=.52+.48*fall(a,.079,.06)
    const taper=(female?.046:.041)*waist+.012*ribs+.015*shoulder
    pos[i]+=trunk*(x*(.035*hip-.009*hem-taper+.032*tension)+
      edge*(.053*quad-.026*sweep+.041*shin-.056*lowerLeg)*smooth(-.005,-.114,y))
    const side=fall(a,.089,.031)
    const line=fall(a,.008,.009)
    // A shallow abdominal line, flanks and lower back. Keep the rib cage
    // gently rounded under the closer-fitting workout top.
    const groove=.0027*front*waist*(line+.67*side)
    const blade=back*(.0057*shoulder*fall(a,.076,.044)-.0031*fall(a,.0,.026)*fall(y,.37,.16))
    const volume=female?(training?.019:.044):.024
    const shift=(female?.0045:.0018)*tension*cup
    const rear=back*fall(a,.089,.091)*(.005*fall(y,.026,.067)+.0023*fall(y,-.024,.049)-.003*fall(y,-.072,.05)+.004*fall(y,-.143,.065))
    pos[i+2]+=trunk*(z*(volume*tension*cup+.015*waist-.024*fall(y,.094,.06)*front+.018*quad-.026*sweep
      +.017*shin-.026*lowerLeg)+groove+blade+rear-.002*quad*thighSide*front)
    pos[i+1]+=trunk*shift
    if(female){
      // Paired clavicles and shoulder blades. The fade ends before the
      // collar ring, which is shared with every facial identity.
      const clavicle=.472+.019*smooth(.014,.109,a)-.008*fall(a,.065,.038)
      const reach=smooth(.006,.028,a)*smooth(.15,.104,a)
      const collar=reach*(.0028*fall(y,clavicle,.009)-.0016*fall(y,clavicle+.015,.013))
      const scapula=fall(a,.081+.14*(y-.38),.04)*fall(y,.396,.069)
      const spine=fall(a,0,.017)*fall(y,.288,.145)
      const lumbar=fall(a,.039,.026)*fall(y,.18,.108)
      // Stagger the two abdominal bellies slightly and blend the obliques
      // into the narrowest point of the waist.
      const mid=fall(y,.205,.089)
      const rectus=fall(a,.034,.03)*mid
      const tendon=fall(y,.209+.031*x+.007*fall(a,.018,.032),.009)*fall(a,.039,.038)
      const oblique=fall(a,.085+.18*(y-.16),.022)*mid
      pos[i+2]+=trunk*(back*(.0026*scapula+.0019*lumbar-.0019*spine)
        -front*(collar+.0028*rectus-.0013*tendon+.0016*oblique))
      // Follow the outward slope of the leg, keeping the patella clear
      // as the inner quadriceps gives way to the shin.
      const lateral=a-(.102+.038*smooth(.002,-.41,y)+.03*smooth(-.41,-.8,y))
      const inner=fall(lateral,-.037,.024)*fall(y,-.31,.06)
      const outer=fall(lateral,.044,.036)*fall(y,-.215,.108)
      const tibia=fall(lateral,-.012,.013)*fall(y,-.603,.103)
      const calfHeads=fall(lateral,.02,.023)*fall(y,-.586,.072)
        +fall(lateral,-.02,.024)*fall(y,-.546,.062)
      const shinFront=smooth(.028,-.019,z)
      const leg=trunk*smooth(.042,.089,a)*smooth(-.773,-.703,y)
      pos[i+2]+=leg*(.0031*calfHeads*smooth(.054,.094,z)-.0018*tibia*shinFront
        -front*(.0031*inner+.0023*outer))
      pos[i]+=leg*Math.sign(x)*(.0022*outer-.0017*inner+.0014*fall(y,-.57,.084)*Math.tanh(lateral/.029))
    }
    if(training&&female){
      // Distribute compression across the front panel without a hard
      // edge in profile. Leave the weight map of the torso unchanged.
      pos[i+2]+=trunk*front*(.0086*fall(y,.352,.036)-.0037*fall(y,.407,.046))
    }
  }
}
