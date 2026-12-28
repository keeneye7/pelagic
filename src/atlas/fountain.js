// SPDX-License-Identifier: MIT
// Moonlight Rainbow Fountain. Seoul's 38 pump banks feed ten swinging
// nozzles each. The choreography and fluid model are original to Pelagic.
import * as T from 'three'

const jets = 380, tau = 2 * Math.PI
const height = 14.91, gravity = 9.81
const speedA = .653, speedB = .891, speedC = 1.074
const gainA = 4.42, gainB = 2.42, lift = 2.32
const horizontal = 21.02, coupling = .349
const rows = [13, 18, 24, 30]
const drops = [6, 16, 30, 48]
const plumes = [3, 7, 12, 19]
const layers = [1, 2, 3, 4]
const sheets = 2 // fast core and slower spray in a single instanced draw

const gl = n => Number.isInteger(n) ? n.toFixed(1) : n.toString()
const shared = `
uniform float clockS;
uniform float dusk;
uniform vec3 daylight;
varying vec4 tint;
varying vec4 parcel;
varying vec2 coord;
`
const vertex = shared + `
uniform vec3 origin;
uniform vec3 along;
uniform vec3 rightward;
uniform float steps;
uniform float wind;
attribute vec4 pump;
attribute vec4 launch;
attribute vec4 impacts;
attribute vec4 discharge;
const float tau = 6.28318530718;
const float lift = ${gl(lift)};
const float g = ${gl(gravity)};
const float A = ${gl(gainA)}, B = ${gl(gainB)};
const vec3 speed = vec3(${gl(speedA)}, ${gl(speedB)}, ${gl(speedC)});
vec3 source, outward;
float serial;

vec3 hash3(vec3 p) {
  p = fract(p * vec3(.1031, .11369, .13787));
  p += dot(p, p.yxz + 19.19);
  return fract((p.xxy + p.yxx) * p.zyx);
}

float current(vec3 w) {
  return smoothstep(-.981, -.424, w.z + .17*w.x + .144*w.y);
}

// Evaluate the valve at emission, not at the current display time. A
// pressure change should travel outwards before changing the splash.
vec3 arc(float age, out vec3 velocity, out float open) {
  vec3 phase = launch.xyz - age*speed;
  vec3 w = sin(phase);
  float vy = lift + A*w.x + B*w.y;
  float vx = ${gl(horizontal)} - ${gl(coupling)}*(vy-lift) + .31*cos(phase.y);
  float fall = 1./(1.+.034*age);
  float bend = .107*wind;
  open = current(w);
  velocity = along*(2.*bend*age) + outward*(vx*fall*fall);
  velocity.y = vy - g*age;
  #ifdef COLUMN
    // A swinging jet's silhouette follows the derivative of position
    // with respect to emission age, not a single droplet's velocity.
    float slope = -dot(vec2(A,B)*speed.xy, cos(phase.xy));
    float swing = .31*speed.y*w.y - ${gl(coupling)}*slope;
    velocity += outward*(age*fall*swing);
    velocity.y += age*slope;
  #endif
  vec3 p = source + outward*(age*vx*fall) + along*(age*age*bend);
  p.y += age*(vy - .5*g*age);
  return p;
}

// The splash, a carried mist puff and an expanding ring each look up
// their own preceding contact. This prevents the entire wake sliding
// sideways with a swinging nozzle.
vec3 contact(float ago, out float open) {
  float t = min(2.999, 3.*ago);
  int i = int(t);
  float distanceOut = mix(impacts[i], impacts[i+1], fract(t));
  open = mix(discharge[i], discharge[i+1], fract(t));
  float drift = .107*wind*launch.w*launch.w + ago*(.42 + .23*wind);
  vec3 p = source + outward*distanceOut + along*drift;
  p.y = .054;
  return p;
}

vec4 radiance(vec3 p, float power, float travel) {
  vec3 ray = cameraPosition - p;
  float d = max(1., length(ray));
  float forwardScatter = max(0., .5 - .5*dot(ray/d, daylight));
  float sun = forwardScatter*forwardScatter;
  sun *= sun; sun *= sun;
  vec3 day = vec3(.781,.901,.958)*(.81 + .26*max(0.,daylight.y))
    + vec3(1.25,1.09,.85)*sun;
  // Bank colours follow the bridge lighting. Luminance is separate
  // from the valve wave, with travelling warm and cool spotlights.
  float ph = 3.96 + .16*pump.y - serial*.10472
    + 1.63*sin(.041*serial + clockS*tau*5./128.)
    + clockS*tau*3./128. + .19*travel;
  vec3 rgb = .5 + .5*cos(ph + vec3(0.,-2.094395,2.094395));
  float sweep = .78 + .22*cos(.084*serial - clockS*tau*14./128.);
  // Daylight is still visible behind the jets. LED light colours the
  // dense centre near the deck, then falls away in the dispersed rain.
  float scatter = smoothstep(.16, 1., travel);
  vec3 night = mix(vec3(.115,.132,.187),vec3(.193,.212,.282),scatter)
    + rgb*rgb*sweep*mix(2.491,.745,scatter)
    + vec3(.61,.465,.294)*sun;
  vec3 c = mix(day, night, smoothstep(.12, .97, dusk));
  float distanceFade = 1. - smoothstep(282., 911., d);
  return vec4(c, power*distanceFade);
}

void main() {
  serial = pump.z;
  outward = rightward * pump.y;
  source = origin + along*pump.x + outward*13.3;
  coord = uv;
  parcel = vec4(0.);
  float seed = pump.w;
  vec3 p = source;
  vec4 view;
  #ifdef COLUMN
    float f = position.z/steps;
    float rain = position.y;
    // The separated fringe merges into the distant line of spray.
    // Ease it away over a range of depths before culling whole strips.
    float detail = 1.-smoothstep(85.,203.,distance(cameraPosition,source));
    if (rain > .5 && detail < .001) {
      gl_Position = vec4(2.,2.,2.,1.);
      return;
    }
    float age = launch.w*f;
    vec3 velocity;
    float open;
    p = arc(age, velocity, open);
    // Coherent water and stripped droplets follow separate trajectories.
    // The slower spray loses horizontal speed under drag and falls inside
    // the main arc. Each ribbon spans the projected width of its cloud.
    float b = smoothstep(.033, .72, f);
    float label = (clockS-age)*(tau/128.) + seed*tau + rain*1.58;
    float lobe = sin(189.*label) + .57*cos(354.*label+serial);
    float wobble = sin(129.*label + serial) + .44*cos(271.*label);
    float lag = rain*(.818+.318*seed);
    vec3 drag = along*(wind*.264*rain) - outward*lag;
    p += drag*age*age;
    velocity += 2.*age*drag;
    p += along*((.039+.085*f)*b*wobble);
    p.y += (.028+.091*f)*b*lobe;
    float radius = (.063 + .659*f + .424*f*f)*(.6+.4*open);
    radius *= 1. + (1.-detail)*(.38-.92*rain);
    radius *= (1. + b*(.103*lobe + .077*wobble + .228*(seed-.49)))*(1. + 1.35*rain);
    float apparent = max(radius, .00072*distance(p,cameraPosition));
    vec3 axis = cross(velocity,cameraPosition-p);
    float invLength = inversesqrt(max(.001,dot(axis,axis)));
    p += axis*(invLength*position.x*apparent);
    coord = vec2(position.x, f);
    tint = radiance(p, open*radius/apparent*mix(1.,detail,rain), f);
    parcel = vec4(clockS-age, seed, p.y, rain);
    view = viewMatrix*vec4(p,1.);
  #else
    vec3 rnd = hash3(vec3(position.xy*53.7, seed*127.1 + position.z));
    vec3 jitter = hash3(rnd*52.1+serial);
    #ifdef FOAM
      float old = step(.5,position.z);
      float ago = fract(clockS + seed + (position.z-1.)/3.)*old;
      float open;
      p = contact(ago, open);
      float radius = mix(2.14, 1.76+2.74*ago, old);
      p += rightward*uv.x*radius*(1.22-.22*old) + along*uv.y*radius;
      p -= outward*(.69 - .39*old);
      tint = radiance(p, open, 1.);
      tint.rgb = mix(tint.rgb, vec3(.91,.965,.99), .81-.19*dusk);
      parcel = vec4(ago, seed, old, pump.y);
      view = viewMatrix*vec4(p,1.);
    #else
      vec3 velocity;
      float open, age, f, w, h;
      float air;
      #ifdef MIST
        air = step(.5, mod(position.z, 2.));
      #else
        air = step(.5, mod(position.z, 3.));
      #endif
      if (air > .5) {
        age = fract(clockS*(40./128.)+rnd.z)*3.2;
        f = min(1., age/launch.w);
        p = arc(age, velocity, open);
        // Smaller droplets are shed at different speeds. Gravity and
        // drag pull a wet fringe inwards below the swinging stream.
        float drag = .24 + 1.72*rnd.y*rnd.y;
        vec3 drift = along*((rnd.x-.5)*.88 + .24*wind) - outward*drag;
        drift.y = .51*(jitter.z-.55);
        #ifdef MIST
          drift += along*.44*wind - outward*.35;
          drift.y += .19;
          open *= smoothstep(.06,.44,f);
          w = .535+1.42*f;
          h = w*(1.04+.58*jitter.y);
        #else
          w = .052 + .128*jitter.x;
          h = (.151+.224*jitter.y)*(.81+.62*f);
          open *= smoothstep(.047,.29,f);
        #endif
        p += drift*age*age;
        velocity += drift*(2.*age);
        open *= 1. - smoothstep(launch.w-.096, launch.w, age);
      } else {
        #ifdef MIST
          age = fract(clockS+rnd.z);
        #else
          age = fract(clockS*(160./128.)+rnd.z)*.8;
        #endif
        p = contact(age, open);
        f = 1.;
        #ifdef MIST
          p += along*((rnd.x-.45)*2.61 + wind*age*1.81) + outward*((rnd.y-.66)*4.51);
          p.y += .253 + age*(1.06 + jitter.x*1.34);
          w = 1.12 + 1.31*age;
          h = w*(.706+.34*jitter.y);
          open *= smoothstep(.0,.18,age)*(1.-smoothstep(.46,1.,age));
          velocity = along*.72;
        #else
          velocity = along*((rnd.x-.5)*5.37) + outward*((rnd.y-.345)*5.38);
          velocity.y = 2.07 + 3.47*jitter.z;
          p += velocity*age;
          p.y -= .5*g*age*age;
          velocity.y -= g*age;
          open *= smoothstep(.0,.066,age)*smoothstep(.01,.13,p.y)*(1.-smoothstep(.68,.8,age));
          w = .067 + .198*jitter.x;
          h = .122 + .208*jitter.y;
        #endif
      }
      view = viewMatrix*vec4(p,1.);
      if (open < .001 || p.y + h < 0.) {
        gl_Position = vec4(2.,2.,2.,1.);
        return;
      }
      vec2 axis = vec2(0.,1.);
      #ifdef MIST
        if (air > .5) axis = normalize((mat3(viewMatrix)*velocity).xy + vec2(.001));
      #else
        vec2 ray = (mat3(viewMatrix)*velocity).xy;
        axis = ray*inversesqrt(max(.0001,dot(ray,ray)));
        float extra = max(w, abs(view.z)*.00072);
        open *= w/extra;
        w = extra;
        h = max(h,1.69*w);
      #endif
      vec2 delta = axis*uv.y*h + vec2(axis.y,-axis.x)*uv.x*w;
      view.xy += delta;
      tint = radiance(p, open, f);
      parcel = vec4(age, rnd.y, p.y + dot(viewMatrix[1].xy,delta), air);
    #endif
  #endif
  gl_Position = projectionMatrix*view;
}
`

const fragment = shared + `
uniform sampler2D sprayNoise;
vec3 grain(vec2 st) { return texture2D(sprayNoise,st*(1./128.)).rgb; }
void main() {
  float alpha = tint.a;
  vec3 c = tint.rgb;
  #ifdef COLUMN
    float x = coord.x, f = coord.y;
    // Follow parcels through the ribbon. Frequencies along the flow
    // are integral repeats per 128 s clock cycle, also at the seam.
    float rain = parcel.w;
    float burst = smoothstep(.069,.66,f);
    float t = parcel.x, seed = parcel.y*128.;
    float width = .638 + .419*f;
    vec3 knot = grain(vec2(3.2*x*width, 13.*t) + seed);
    if (rain > .5) {
      // The wider sheet carries the dilute, readily scattered spray.
      // Two scales suffice here even on the highest setting.
      vec3 beads = grain(vec2(73.*x*width, 176.*t) + seed + 1.14*knot.br);
      float haze = smoothstep(.181,.798,.62*knot.g+.38*beads.r);
      float glint = smoothstep(.541,.926,beads.b)*(.289 + .746*haze);
      float fringe = max(0.,1.-x*x);
      alpha *= fringe*fringe*(.043+.296*haze+.118*glint);
      alpha *= smoothstep(.043,.461,f)*smoothstep(-.04,.38,parcel.z);
      c = mix(c,vec3(.918,.964,1.),.164+.13*burst)*(.47+.756*haze);
      c += vec3(1.453,1.39,1.288)*glint;
    } else {
      vec3 eddy = grain(vec2(9.37*x*width, 39.*t) + seed + 1.02*knot.gb);
      vec3 beads = grain(vec2(25.*x*width, 119.*t) + seed + 1.08*eddy.gr);
      vec3 glitter = grain(vec2(57.*x*width, 241.*t) + seed + 1.36*knot.br);
      float edge = 1.-smoothstep(.55,1.,abs(x));
      float offset = (.16 + .42*burst) * (knot.r-.5 + .46*(eddy.g-.5));
      float side = x+offset;
      float column = exp2(-side*side*mix(11.,5.6,burst));
      float field = .508*knot.g + .336*eddy.r + .156*beads.g;
      float volume = smoothstep(.291,.685,field);
      float clump = smoothstep(.363,.767,.58*eddy.g+.42*beads.r);
      float flakes = smoothstep(.527,.886,.59*glitter.g+.41*beads.r);
      float core = mix(.293+.677*column,.086+.409*column,burst);
      core *= (.122 + .99*volume + .528*clump)*mix(.96,1.22,burst);
      alpha *= core*edge*smoothstep(-.04,.29,parcel.z);
      float white = .014 + .064*burst + .152*clump;
      c = mix(c,vec3(.89,.949,1.),white);
      c *= .252 + .772*volume + .231*clump + .116*glitter.b;
      c += vec3(1.776,1.67,1.518)*flakes*(.38+1.056*burst);
    }
  #elif defined(FOAM)
    float ago = parcel.x, seed = parcel.y, old = parcel.z;
    vec2 tile = vec2(coord.x*parcel.w, coord.y);
    vec3 a = grain(tile*5.72 + vec2(0.,clockS*2.) + seed*86.17);
    vec3 b = grain(tile*17.1 + vec2(clockS*5.,-clockS*3.) + seed*127.);
    float rr = length(tile) + (a.r-.5)*.118 + (b.g-.5)*.041;
    float aa = min(.21,max(.012,fwidth(rr)*.571));
    float radius = .42 + .275*ago;
    float foam = 1. - smoothstep(.047,.124+aa, abs(rr-radius));
    float second = 1. - smoothstep(.026,.056+aa,abs(rr - radius + .161));
    float fragments = smoothstep(.261,.74, .46*a.g + .38*b.r + .16*a.b);
    float ripple = (.467*foam + .197*second) * (.29 + .96*fragments);
    ripple *= smoothstep(0., .09,ago) * (1.-smoothstep(.33,1.,ago));
    float churn = (1.-smoothstep(.21,.934,rr))*(.272+.616*fragments);
    alpha *= mix(churn, ripple, old) * (1.-smoothstep(.84,.99,rr));
    c *= .79 + b.r*.286;
  #elif defined(MIST)
    float age = parcel.x;
    vec2 p = coord*2.67+parcel.y*65.;
    vec3 a = grain(p + vec2(1.3,-1.7)*age);
    vec3 b = grain(p*2.46 + vec2(-1.,1.36)*age + a.r*.4);
    float cloud = .13 + .94*smoothstep(.15, .847, a.g*.62+b.r*.38);
    float fade = max(0.,1.-dot(coord,coord));
    alpha *= (.496-.263*parcel.w)*cloud*fade*fade*smoothstep(.016,.36,parcel.z);
    c = mix(c,vec3(.896,.915,.956), .723-.37*parcel.w);
  #else
    float fade = max(0., 1.-dot(coord,coord));
    // A single velocity-aligned card carries a tuft of tiny glints.
    vec3 drops = grain(coord*vec2(4.8,2.34)+parcel.y*137.);
    float grains = smoothstep(.37,.895, drops.b);
    float glint = smoothstep(.39,.83,drops.r)*(.5+.5*sin(parcel.x*18.+173.*parcel.y));
    c = mix(c,vec3(.86,.93,1.),.48) + vec3(1.72,1.59,1.38)*glint;
    alpha *= fade*fade * (.064+.917*grains) * smoothstep(.012,.125,parcel.z);
  #endif
  gl_FragColor = vec4(c,clamp(alpha,0.,.97));
}
`

function noiseTexture() {
  const values = new Uint8Array(128*128*4)
  let seed = 0x31517
  for (let i = 0; i < values.length; ++i) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    values[i] = seed >>> 24
  }
  const t = new T.DataTexture(values, 128, 128, T.RGBAFormat)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.generateMipmaps = true
  t.minFilter = T.LinearMipmapLinearFilter
  t.magFilter = T.LinearFilter
  t.needsUpdate = true
  return t
}

function geometry(type, attributes) {
  const geom = new T.InstancedBufferGeometry()
  const position = [], uv = [], index = []
  if (type === 'COLUMN') {
    for (let j = 0; j <= rows[3]; j++) {
      for (let rain = sheets-1; rain >= 0; rain--) {
        const a = position.length / 3, b = a + sheets*2
        position.push(-1,rain,j, 1,rain,j)
        uv.push(0,0, 0,0)
        if (j < rows[3]) index.push(a,a+1,b, a+1,b+1,b)
      }
    }
  } else {
    const count = type === 'FOAM' ? layers[3] : type === 'MIST' ? plumes[3] : drops[3]
    for (let j = 0; j < count; ++j) {
      const a = j * 4
      for (let i = 0; i < 4; ++i) {
        position.push((j*.61803398875)%1, (j*.41215431)%1, j)
      }
      uv.push(-1,-1, 1,-1, 1,1, -1,1)
      index.push(a, a+1, a+2, a, a+2, a+3)
    }
  }
  geom.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  for (const [name, data] of Object.entries(attributes)) geom.setAttribute(name, data)
  geom.setIndex(index)
  geom.instanceCount = jets
  return geom
}

function instance(dynamic) {
  const attr = new T.InstancedBufferAttribute(new Float32Array(4*jets), 4)
  if (dynamic) attr.setUsage(T.DynamicDrawUsage)
  return attr
}

// One scalar root per emitter and lag. Solve y(now)=0 for emission age,
// accounting for changes in vertical speed during the flight. The streams
// reuse the resulting age, so every final cross-section reaches the water.
function strike(a, b, c, impacts, wet, j) {
  let age = 2.04
  for (let n = 0; n < 5; ++n) {
    const v = a-speedA*age, w = b-speedB*age
    const vy = lift + gainA*Math.sin(v) + gainB*Math.sin(w)
    const vyT = gainA*speedA*Math.cos(v) + gainB*speedB*Math.cos(w)
    const y = height + (vy-.5*gravity*age)*age
    if (Math.abs(y) < .00008) break
    const den = gravity*age - vy + age*vyT
    age = Math.min(3.05, Math.max(1.26, age + y/Math.max(4,den)))
  }
  const u = Math.sin(a-speedA*age), w = b-speedB*age, v = Math.sin(w)
  const vx = horizontal - coupling*(gainA*u + gainB*v) + .31*Math.cos(w)
  impacts[j] = vx*age / (1+.034*age)
  const gate = Math.sin(c-speedC*age) + .17*u + .144*v
  const q = Math.min(1, Math.max(0, (gate+.981)/.557))
  wet[j] = q*q*(3-2*q)
  return age
}


export function fountain(root, route, U) {
  // Relative survey tie from the mapped lower cycle lane to the straight
  // upper deck in seoul.js. No second copy of the city's coordinates.
  const a = route.at(1100), b = route.at(1510), q = route.at(1230)
  const heading = Math.atan2(b[1]-a[1], b[0]-a[0]) + .0007918623
  const c = Math.cos(heading), s = Math.sin(heading)
  const along = new T.Vector3(c, 0, -s), right = new T.Vector3(s, 0, c)
  const origin = new T.Vector3(q[0], height, -q[1]).addScaledVector(right, 1.034689)
  const start = 420 - 599.194407
  const pump = instance(false), launch = instance(true), impacts = instance(true), discharge = instance(true)
  const attributes = {pump, launch, impacts, discharge}
  const phases = new Float32Array(3*jets)
  for (let j = 0; j < jets; ++j) {
    const i = j >> 1, dir = j%2 ? 1 : -1, bank = Math.floor(i/10)
    const rand = ((j*137 + i*7919 + j*j*13) % 2309) / 2309
    pump.setXYZW(j, start + 3*i, dir, i, rand)
    phases[3*j] = -.1261*i - .169*dir + .043*rand
    phases[3*j+1] = .315*i + .55*dir + 1.33*Math.sin(.64*bank)
    phases[3*j+2] = -.694*bank - .047*(i%10) + .41*dir + .132*rand
  }
  const uniforms = {
    dusk:U.dusk, daylight:U.sun, clockS:{value:0}, wind:{value:0},
    along:{value:along}, rightward:{value:right}, origin:{value:origin},
    steps:{value:rows[3]}, sprayNoise:{value:noiseTexture()}
  }
  const group = new T.Group()
  group.name = 'Moonlight Rainbow Fountain'
  group.visible = false
  function batch(type, order) {
    const g = geometry(type, attributes)
    g.boundingSphere = new T.Sphere(origin.clone().addScaledVector(along, start+283.5), 304)
    const m = new T.ShaderMaterial({
      uniforms, defines:{[type]:1}, transparent:true, depthWrite:false,
      vertexShader:vertex, fragmentShader:fragment
    })
    const mesh = new T.Mesh(g, m)
    mesh.name = 'Banpo ' + type
    mesh.renderOrder = order
    group.add(mesh)
    return mesh
  }
  const jetsMesh = batch('COLUMN', 4)
  const foam = batch('FOAM', 2), spray = batch('DROPS', 5), mist = batch('MIST', 3)
  // All four passes share a single spray texture. Retire it exactly once.
  jetsMesh.material.addEventListener('dispose',()=>uniforms.sprayNoise.value.dispose())
  jetsMesh.layers.enable(4)
  root.add(group)
  let tier = -1, previous = NaN

  return (time, level, station) => {
    const p = station >= route.length ? station%route.length : station
    group.visible = p < 2840
    if (!group.visible) return
    const l = Math.min(3, Math.max(0, level|0))
    if (tier !== l) {
      tier = l
      uniforms.steps.value = rows[l]
      jetsMesh.geometry.setDrawRange(0, rows[l]*sheets*6)
      spray.geometry.setDrawRange(0, drops[l]*6)
      mist.geometry.setDrawRange(0, plumes[l]*6)
      foam.geometry.setDrawRange(0, layers[l]*6)
    }
    if (time === previous) return
    previous = time
    uniforms.clockS.value = (time%128 + 128)%128
    uniforms.wind.value = .75 + .73*Math.sin(.358*time) + .226*Math.sin(.827*time)
    const angleA = (speedA*time)%tau, angleB = (speedB*time)%tau, valve = (speedC*time)%tau
    const d = impacts.array, w = discharge.array
    for (let i = 0; i < jets; ++i) {
      const a = angleA + phases[3*i], b = angleB + phases[3*i+1], c = valve + phases[3*i+2]
      const t = strike(a, b, c, d, w, 4*i)
      launch.setXYZW(i, a, b, c, t)
      for (let j = 1; j <= 3; ++j) {
        strike(a-speedA*j/3, b-speedB*j/3, c-speedC*j/3, d, w, 4*i+j)
      }
    }
    launch.needsUpdate = impacts.needsUpdate = discharge.needsUpdate = true
  }
}
