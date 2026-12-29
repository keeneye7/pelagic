import * as T from 'three'

// Sumida River street-tree inventory. Each individual supplies horizontal
// coordinates, surveyed height and a flag for cherry varieties.
const tau = Math.PI * 2
const { sin, cos, min, max, sqrt, abs, floor } = Math
function random(seed) {
  let n = seed | 0
  return () => {
    n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
    n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
    return ((n ^= n >>> 16) >>> 0) / 4294967296
  }
}

// A spray grows from bottom centre into an irregular fork. Paint from the
// inside out, retaining real gaps between twigs and separate flower heads.
// This is a cutout for one shoot, never a billboard for a whole tree.
function budAtlas() {
  const size = 256, width = size * 4
  const pixels = new Uint8Array(width * width * 4)
  const rnd = random(728819)
  for (let cell = 0; cell < 16; cell++) {
    const cherry = (cell % 8) < 4
    const small = cell < 8
    const dx = (cell % 4) * size, dy = floor(cell / 4) * size
    const blank = cherry ? [220, 174, 168] : [96, 118, 61]
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = ((y + dy) * width + dx + x) * 4
      pixels[i] = blank[0]
      pixels[i + 1] = blank[1]
      pixels[i + 2] = blank[2]
    }
    function stroke(x, y, r, s, angle, rgb, shade, tip = false) {
      const u = cos(angle), v = sin(angle)
      const reach = Math.ceil(max(r, s))
      const xmin = max(2, floor(x - reach)), xmax = min(size - 3, floor(x + reach))
      const ymin = max(2, floor(y - reach)), ymax = min(size - 3, floor(y + reach))
      for (let j = ymin; j <= ymax; j++) for (let k = xmin; k <= xmax; k++) {
        const p = ((k - x) * u + (j - y) * v) / r
        const q = ((j - y) * u - (k - x) * v) / s
        const v2 = p * p + q * q
        if (v2 > 1 || (tip && p > .59 + 1.79 * abs(q))) continue
        const m = shade * (.969 + p * .101 + q * .065 - v2 * .035)
        const a = ((j + dy) * width + k + dx) * 4
        pixels[a] = min(255, rgb[0] * m)
        pixels[a + 1] = min(255, rgb[1] * m)
        pixels[a + 2] = min(255, rgb[2] * m)
        pixels[a + 3] = 255
      }
    }
    function twig(x, y, u, v, size) {
      const r = Math.hypot(u - x, v - y) * .54
      if (r > .1) stroke((x + u) / 2, (y + v) / 2, r, size, Math.atan2(v - y, u - x), [87, 65, 53], 1)
    }
    function flower(x, y, r, brightness) {
      const color = rnd() < .18 ? [251, 194, 204] : [255, 238, 236]
      const spin = tau * rnd(), squeeze = .51 + .48 * rnd()
      for (let i = 0; i < 5; i++) {
        const a = spin + i * tau * .2, u = cos(a), v = sin(a) * squeeze
        const s = .89 + .23 * rnd()
        stroke(x + u * .51 * r, y + v * .51 * r, .54 * r, r * .39, Math.atan2(v, u),
          color, brightness * s, true)
      }
      stroke(x, y, r * .299, r * .244, spin, [191, 79, 92], brightness)
      if (small) {
        for (let j = 0; j < 3; j++) {
          const a = spin + j * tau / 3
          stroke(x + .2 * r * cos(a), y + .2 * r * sin(a), .86, .8, a, [255, 216, 121], brightness)
        }
      }
    }
    const bend = (rnd() - .5) * 77
    const shootX = t => 126 + t * bend + 10 * sin(4.7 * t)
    for (let k = 0; k < 6; k++) {
      twig(shootX(k / 6), 7 + 36 * k, shootX((k + 1) / 6), 43 + 36 * k, 2.45 - k * .3)
    }
    const nodes = []
    const n = small ? 11 : 18
    for (let j = 0; j < n; j++) {
      const side = j % 2 ? 1 : -1, t = .05 + .87 * j / n
      const x = shootX(t), y = 12 + t * 194
      const u = x + side * (54 + 51 * rnd()) * (1.07 - .64 * t * t)
      const v = y + 28 + (32 - 17 * t) * rnd()
      const ax = .46 * x + .54 * u, ay = .56 * y + .44 * v - 8 * rnd()
      twig(x, y, ax, ay, 1.35)
      twig(ax, ay, u, v, .97)
      for (let m = 0; m < (small ? 4 : 6); m++) {
        const f = .13 + rnd() * .91
        const tx = x + (u - x) * f, ty = y + (v - y) * f
        const px = tx + (rnd() - .47) * 39, py = ty + (rnd() - .32) * 44
        twig(tx, ty, px, py, .79)
        nodes.push([px, py, .66 + .33 * rnd() + .13 * t])
      }
    }
    for (const [x, y, shade] of nodes) {
      const m = cherry ? 1 : (small ? 4 : 6)
      for (let j = 0; j < m; j++) {
        const a = (rnd() - .11) * Math.PI
        const size = (small ? 7.3 : 5.7) * (.6 + rnd())
        const c = cherry ? [159, 115, 83] : rnd() < .31 ? [134, 147, 73] : [84, 120, 56]
        stroke(x + size * cos(a), y + size * sin(a), size * 1.15, size * .45, a, c, shade * (1.13 - rnd() * .22), true)
      }
      if (!cherry) continue
      const count = small ? 5 : 9
      for (let j = 0; j < count; j++) {
        const a = tau * rnd(), reach = rnd() * (small ? 14 : 18)
        const px = x + reach * cos(a), py = y + reach * sin(a)
        if (j === 0 || rnd() < .056) {
          stroke(px, py, small ? 4.3 : 3.6, small ? 2.7 : 2.1, a, [183, 73, 98], shade)
        } else {
          flower(px, py, (small ? 5.94 : 4.03) * (.76 + .63 * rnd()), shade + .08 * j / count)
        }
      }
    }
  }
  const texture = new T.DataTexture(pixels, width, width, T.RGBAFormat)
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 2
  texture.needsUpdate = true
  return texture
}

function geometry(points, triangles, colors, uv) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (colors) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(triangles)
  g.computeVertexNormals()
  return g
}

function foldedSpray() {
  return geometry(
    [-.5, 0, -.11, 0, 0, 0, .5, 0, -.11, -.5, 1, -.12, 0, 1, .14, .5, 1, -.12],
    [0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4],
    null, [0, 0, .5, 0, 1, 0, 0, 1, .5, 1, 1, 1])
}

function floret(falling) {
  const P = [], I = [], C = []
  const add = (x, y, z, color) => { P.push(x, y, z); C.push(...color) }
  const pale = [1, .83, .78], heart = [.78, .28, .33], rim = [1, .69, .68]
  if (falling) {
    // Shallow fold along the petal and the notch at its outer edge.
    add(0, -.58, .08, heart)
    add(-.35, -.08, .11, rim)
    add(-.28, .44, .19, pale)
    add(-.13, .54, .17, pale)
    add(0, .38, .1, rim)
    add(.18, .52, .03, pale)
    add(.37, .18, .02, pale)
    add(.26, -.29, .06, rim)
    add(0, 0, -.106, pale)
    for (let i = 0; i < 8; i++) I.push(8, (i + 1) % 8, i)
  } else {
    for (let j = 0; j < 5; j++) {
      const t = tau * j / 5
      const petal = (r, d, z, color) => add(r * cos(t) - d * sin(t), r * sin(t) + d * cos(t), z, color)
      const n = P.length / 3
      petal(0, 0, 0, heart)
      petal(.25, -.17, .09, rim)
      petal(.49, -.12, .17, pale)
      petal(.44, 0, .12, pale)
      petal(.5, .11, .156, pale)
      petal(.25, .16, .078, rim)
      I.push(n, n + 1, n + 3, n + 1, n + 2, n + 3, n, n + 3, n + 5, n + 3, n + 4, n + 5)
    }
    const n = P.length / 3
    for (let j = 0; j < 4; j++) add(.106 * cos(tau * j / 4), .106 * sin(tau * j / 4), .067, [1, .76, .26])
    I.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  return geometry(P, I, C)
}


// Keep the silhouette and the shadow pass in the same gust. LOD is based on
// the rider's eye, not the position of the light or the reflection camera.
const shootHeader = /* glsl */ `
attribute vec4 shoot;
uniform vec3 groveEye;
uniform float bloomTime, groveScale;
`
const shootMotion = /* glsl */ `
vec3 branch = instanceMatrix[3].xyz;
float dist = length(branch - groveEye) / groveScale;
float size = 1. - smoothstep(shoot.y, shoot.z, dist);
float gust = dot(branch.xz, vec2(.174,.301)) + bloomTime * 1.47;
float bend = .53*sin(gust)+.24*sin(1.91*gust + shoot.w)+.19*cos(4.13*bloomTime + shoot.w);
transformed.x += position.y * .071 * bend;
transformed.z += .029 * position.y * sin(gust + shoot.w);
if(shoot.y>185.) size*=mix(.62,1.,smoothstep(25.,95.,dist));
transformed *= size;
`

// Integrate a shared gust from each release time. Different release phases
// preserve eddies without moving the whole grove as one curtain. Normals
// follow the same bank and spin as the little folded blade.
const petalPose = /* glsl */ `
vec3 origin = instanceMatrix[3].xyz;
float stamp = bloomTime / shoot.y + shoot.x;
float age = fract(stamp);
float phase = floor(stamp)*2.39 + shoot.x*41.;
float elapsed = age * shoot.y;
float releaseAt = bloomTime - elapsed;
float air = dot(origin.xz, vec2(.087,.054));
float push = elapsed*(.856+.139*cos(phase))
  + .58*(cos(air+.84*releaseAt)-cos(air+.84*bloomTime));
float swing = .437*(sin(phase+bloomTime*.78)-sin(phase+releaseAt*.78));
float turn = bloomTime*(2.89+.673*sin(phase)) + phase;
float wobble = sin(age*3.141593);
float sway = swing + .217*wobble*sin(turn*.93);
float fall = (origin.y-1.925) * age * (.841+.159*age);
vec2 drift = shoot.zw * (push+.11*wobble*cos(turn*.76)) + vec2(shoot.w,-shoot.z)*sway;
vec3 flight = vec3(drift.x, -fall + .087*wobble*sin(turn*1.29), drift.y);
float dist = length(origin+flight-groveEye);
float visible = smoothstep(.0,.061,age)*(1.-smoothstep(.92,1.,age))*smoothstep(1.17,2.27,dist);
visible *= 1.-smoothstep(21.*groveScale,33.*groveScale,dist);
float size = (.041+.012*sin(phase*1.733))*visible;
float spin = .671*turn+sin(turn*.78);
float bank = .841*sin(turn*1.27) + turn*.583;
mat2 twist = mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
mat2 tilt = mat2(cos(bank),sin(bank),-sin(bank),cos(bank));
objectNormal.xy = twist*objectNormal.xy;
objectNormal.yz = tilt*objectNormal.yz;
`
const drifting = /* glsl */ `
transformed.xy = twist*transformed.xy;
transformed.yz = tilt*transformed.yz;
transformed = transformed*size + flight;
`

function plantShader(material, uniforms, mode) {
  const sprig = mode === 'spray' || mode === 'depth'
  material.customProgramCacheKey = () => 'sumida-' + mode
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    if (mode === 'petal') {
      shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>',
        '#include <beginnormal_vertex>\n' + petalPose)
    }
    const motion = mode === 'petal' ? drifting : shootMotion
    shader.vertexShader = shootHeader + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n' + motion)
    if (sprig) {
      shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', /* glsl */ `
        #include <uv_vertex>
        vMapUv = (.009 + uv*.982 + vec2(mod(shoot.x,4.),floor(shoot.x*.25)))*.25;
      `)
    }
    if (mode !== 'depth') {
      shader.fragmentShader = 'uniform vec3 groveSun; uniform float groveDusk;\n' +
        shader.fragmentShader.replace('#include <opaque_fragment>', /* glsl */ `
          vec3 towardSun = (viewMatrix * vec4(groveSun,0.)).xyz;
          float backlight = max(0.,-dot(towardSun,normalize(vViewPosition)));
          float scatter = (.052+.245*backlight*backlight)*(1.-.81*groveDusk);
          ${mode === 'petal' ? 'scatter = .136 + 1.47 * scatter;' : ''}
          outgoingLight += diffuseColor.rgb * scatter * vec3(1.13,.91,.76);
          #include <opaque_fragment>
          ${mode === 'petal' ? 'gl_FragColor.a=2.;' : ''}
        `)
    }
  }
  return material
}

function woodMaterial(art) {
  const mat = new T.MeshLambertMaterial({map: art.bark, side: T.DoubleSide})
  mat.customProgramCacheKey = () => 'sumida-bark'
  mat.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', /* glsl */ `
      #ifdef USE_MAP
        vec2 p = vMapUv;
        float grain = dot(texture2D(map,p).rgb,vec3(.28,.58,.14));
        vec2 cell = p*vec2(6.,34.);
        vec2 lane = floor(cell);
        float knot = fract((lane.x*.3151 + lane.y*.5393)*dot(lane,vec2(.3313,.7921)));
        vec2 xy = fract(cell)-.5;
        float mark = (1.-smoothstep(.26,.47,length(xy*vec2(1.17,4.25))));
        float detail = 1.-smoothstep(.27,1.1,length(fwidth(cell)));
        diffuseColor.rgb *= (.76+1.37*grain) * (1.+mark*knot*detail*.93);
      #endif
    `)
  }
  return mat
}

function groundMaterial() {
  const n = 64, pixels = new Uint8Array(n * n * 4)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + .5) * 2 / n - 1, y = (j + .5) * 2 / n - 1, q = x * x + y * y
    const a = (j * n + i) * 4
    pixels[a] = pixels[a + 1] = pixels[a + 2] = 255
    pixels[a + 3] = min(217, 143 * Math.exp(-q * 32) + 82 * Math.exp(-5.4 * q))
  }
  const map = new T.DataTexture(pixels, n, n, T.RGBAFormat)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshBasicMaterial({map, color:0x282633, transparent:true, opacity:.76,
    depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1})
}


// Sample the same riverbank triangles as the path. In the park the ground
// falls by more than a metre between the upper promenade and the waterside.
export function anchorTrees(root, data) {
  const bins = new Map()
  const rows = data.trees.map(([x, y, h, cherry], i) => {
    let d2 = Infinity, ux = 1, uz = 0
    for (let j = 1; j < data.path.length; j++) {
      const a = data.path[j - 1], b = data.path[j]
      const dx = b[0] - a[0], dy = b[1] - a[1]
      const f = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)))
      const u = a[0] + f * dx - x, v = y - a[1] - f * dy
      const dd = u * u + v * v
      if (dd < d2) { d2 = dd; ux = u; uz = v }
    }
    const d = sqrt(d2), tile = floor(x / 16) * 2048 + floor(-y / 16)
    const tree = { x, z:-y, h, cherry, i, d, ux:ux / d, uz:uz / d,
      base:1.79 + 1.25 * min(1, max(0, (d - 7) * .128)), dx:0, dz:0 }
    if (!bins.has(tile)) bins.set(tile, [])
    bins.get(tile).push(tree)
    return tree
  })
  const bank = root.children.find(m => m.geometry?.attributes.verge)?.geometry
  if (!bank?.index) return rows
  const p = bank.attributes.position.array, ix = bank.index.array
  for (let j = 0; j < ix.length; j += 3) {
    const a = ix[j] * 3, b = ix[j + 1] * 3, c = ix[j + 2] * 3
    const x = p[a], z = p[a + 2], bx = p[b], bz = p[b + 2], cx = p[c], cz = p[c + 2]
    const left = floor(min(x, bx, cx) / 16), right = floor(max(x, bx, cx) / 16)
    const low = floor(min(z, bz, cz) / 16), high = floor(max(z, bz, cz) / 16)
    const det = (bx - x) * (cz - z) - (bz - z) * (cx - x)
    if (abs(det) < 1.e-7) continue
    for (let col = left; col <= right; col++) for (let row = low; row <= high; row++) {
      const batch = bins.get(col * 2048 + row)
      if (!batch) continue
      for (const tree of batch) {
        const u = tree.x - x, v = tree.z - z
        const l = (u * (cz - z) - v * (cx - x)) / det
        const m = (v * (bx - x) - u * (bz - z)) / det
        if (l < 0 || m < 0 || m + l > 1) continue
        const gy = p[a + 1], h1 = p[b + 1] - gy, h2 = p[c + 1] - gy
        tree.base = gy + l * h1 + m * h2
        tree.dx = (h1 * (cz - z) - h2 * (bz - z)) / det
        tree.dz = (h2 * (bx - x) - h1 * (cx - x)) / det
      }
    }
  }
  return rows
}

// Templates are cached as compact matrix/color streams. No branch traversal
// or random number generation is needed for ordinary frame updates.
export function grow(tree) {
  const { h, cherry, base, d, ux, uz } = tree
  const rnd = random(77287 + tree.i * 7349)
  const detail = random(408701 + tree.i * 8179)
  const radius = h * (cherry ? .49 + .15 * rnd() : .25 + .16 * rnd())
  const spread = radius * (.83 + .24 * rnd())
  const reach = cherry && d < 13 && h > 4 ?
    max(radius, min(h * 1.09, d + 1.25, radius + (13 - d) * .48)) : radius
  const branches = (cherry ? 6 : 5) + floor(rnd() * 3)
  const rose = .88 + .17 * rnd(), warmth = rnd()
  const paper = cherry ? [1.04, rose, .89 + warmth * .105] : [.9 + warmth * .28, 1, .79 + .28 * rnd()]
  const groups = Array.from({length:10}, () => ({m:[], c:[], s:[]}))
  function place(n, p, X, Y, Z, color, data) {
    const g = groups[n]
    g.m.push(X[0], X[1], X[2], 0, Y[0], Y[1], Y[2], 0, Z[0], Z[1], Z[2], 0, p[0], p[1], p[2], 1)
    g.c.push(color[0], color[1], color[2])
    if (data) g.s.push(data[0], data[1], data[2], data[3])
  }
  // The clearance envelope follows the path, with a different arch for
  // each tree. A smooth maximum avoids a horizontal shelf of branch tips.
  function arch(forward, side, y) {
    if (forward < .35 || d - forward > 5.57) return y
    const t = min(1, (5.57 + forward - d) / 2.388)
    const phase = tree.i * 2.371
    const wave = .178 * sin(1.34 * forward + phase) + .213 * cos(side * 1.51 + .58 * phase)
    const guard = 3.27 + (3.489 + wave) * t * t * (3 - 2 * t)
    return .5 * (y + guard + sqrt((y-guard)**2 + .159))
  }
  function position(x, y, z) {
    const forward = x * (x > 0 ? reach : radius), side = z * spread
    const up = arch(forward, side, base + h * y)
    return [tree.x + forward * ux - side * uz, up, tree.z + forward * uz + side * ux]
  }
  const bark = cherry ? [.143, .095, .082] : [.158, .133, .085]
  function limb(n, a, b, r, shade = 1) {
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]
    const len = sqrt(x * x + y * y + z * z)
    if (len < .006) return
    const flat = sqrt(x * x + z * z)
    const u = flat > .00001 ? z / flat : 1, v = flat > .00001 ? -x / flat : 0
    const f = r / len, joint = min(.191, .234 * f)
    const start = [a[0] - x*joint, a[1] - y*joint, a[2] - z*joint]
    const q = 1 + 1.47*joint
    place(n, start, [r * u, 0, r * v], [x*q, y*q, z*q], [-v * y * f, (v * x - u * z) * f, u * y * f],
      [bark[0] * shade, bark[1] * shade, bark[2] * shade])
  }
  // Tilt in two axes. The cards remain fixed in the branches as the camera turns.
  function crown(n, p, width, height, theta, light, cell, close, far) {
    const u = cos(theta), v = sin(theta)
    const t = (rnd() - .5) * 1.89
    const ct = cos(t), st = sin(t)
    const r = (rnd() - .5) * 1.43
    const a = cos(r), b = sin(r)
    const X = [width * (a * v - b * st * u), width * b * ct, -width * (a * u + b * st * v)]
    const Y = [-height * (b * v + a * st * u), height * a * ct, height * (b * u - a * st * v)]
    const Z = [width * ct * u, width * st, width * ct * v]
    const reachX = (p[0] - tree.x) * ux + (p[2] - tree.z) * uz
    // Fold the lowest edge up near the path. Include room for wind sway,
    // perspective and the small difference between the path and its spline.
    const extent = q => q[0] * ux + q[2] * uz
    const edge = abs(extent(X)) * .596 + max(0, extent(Y)) + .196 * abs(extent(Z))
    if (d - reachX - edge < 3.48) {
      X[1] *= .45
      p = [p[0], max(p[1], 6.412 + abs(X[1]) * .61 + abs(Z[1]) * .195), p[2]]
    }
    Y[1] = min(Y[1], max(.43 * height, base + h * 1.063 - p[1] - .31 * abs(X[1])))
    place(n, p, X, Y, Z, [light * paper[0], light * paper[1], light * paper[2]], [cell, close, far, tau * rnd()])
  }
  const root = position(0, -.075, 0)
  const size = min(.374, .058 + h * (.016 + rnd() * .009))
  const bend = (rnd() - .41) * .138, lean = (rnd() - .5) * .215
  const trunk = [root, position(bend * .67, .128, .37 * lean), position(bend, .233, lean * .78), position(bend + .043, .383, lean)]
  for (let j = 1; j < 4; j++) limb(0, trunk[j - 1], trunk[j], size * (1.41 - .19 * j), .7 + .088 * j)
  if (d < 54) {
    for (let j = 0; j < 5; j++) {
      const t = j * tau / 5 + rnd() * .46
      const toe = position(.098 * cos(t), -.017, .098 * sin(t))
      const anchor = position(.14 * bend, .029 + .018 * rnd(), .12 * lean)
      limb(3, toe, anchor, .51 * size, .7)
    }
  }
  const cell = cherry ? 0 : 4
  const phase = d < 13 && cherry ? (rnd() - .5) * .77 : tau * rnd()
  for (let j = 0; j < branches; j++) {
    const leader = j === branches - 1
    const axis = phase + (j * tau) / (branches - 1) + (rnd() - .5) * .5
    const main = leader ? .18 : .57 + .322 * rnd()
    const head = leader ? .825 : (cherry ? .47 : .52) + .234 * rnd()
    const radial = (a, r, y) => position(cos(a) * r + bend, y, sin(a) * r + lean)
    const idx = j % 3 ? 2 : 1
    const rel = .24 + .71 * rnd()
    const start = leader ? trunk[3] : trunk[idx].map((x, i) => x + (trunk[idx + 1][i] - x) * rel)
    const turn = (rnd() - .5) * .63
    let crotch = radial(axis + turn, main * (.25 + .14 * rnd()), head * .43 + .156)
    let elbow = radial(axis + turn * .34, main * (.52 + .22 * rnd()), head * .73 + .089)
    const tip = radial(axis, main, head)
    const curve = d < 15 && cherry && !leader
    let forkBase = elbow, outer = tip
    if (curve) {
      const dx = tip[0] - start[0], dz = tip[2] - start[2]
      const radialDistance = (tip[0] - tree.x) * ux + (tip[2] - tree.z) * uz
      const opening = min(1, max(0, (radialDistance - d + 5.83) * .42))
      const bend = (detail() - .5) * .263, sway = (detail() - .5) * .116
      const lift = .073 + detail() * .341 + opening * (.69 + detail() * .337)
      tip[1] += .417 * (detail() - .29) * opening
      const along = t => {
        const arc = sin(t * Math.PI)
        const push = bend * arc + sway * sin(t*tau)
        const x = start[0] + t*dx - dz*push, z = start[2] + t*dz + dx*push
        const front = (x-tree.x)*ux + (z-tree.z)*uz, side = (z-tree.z)*ux - (x-tree.x)*uz
        const u = t + (.21 + .556 * opening) * t * (1-t)
        const y = start[1] + u * (tip[1] - start[1]) + arc*lift
        return [x, arch(front,side,y), z]
      }
      crotch = along(.166 + detail() * .057)
      forkBase = along(.349 + detail() * .06)
      elbow = along(.55 + detail() * .079)
      outer = along(.775 + detail() * .061)
    }
    limb(1, start, crotch, size * .611)
    limb(1, crotch, forkBase, size * (curve ? .443 : .364))
    if (curve) {
      limb(2, forkBase, elbow, size * .315)
      limb(2, elbow, outer, size * .212)
      limb(2, outer, tip, size * .132)
    } else if (d < 82) limb(2, elbow, tip, size * .226)
    const cluster = radial(axis, main * .79, head - .16)
    const vol = min(.515 * h, radius * 1.25)
    crown(4, cluster, vol * 1.12, vol, axis + rnd() * 2, .73 + .158 * rnd(), cell + 8 + floor(4 * rnd()), 285, 407)
    crown(5, elbow, vol * .96, vol * .92, axis - 1.37, .79 + .18 * rnd(), cell + 8 + floor(4 * rnd()), 93, 137)
    if (d > 143) continue
    for (let k = -1; k <= 1; k++) {
      const bearing = axis + k * (.282 + .13 * rnd())
      const out = main + (.062 + rnd() * .16) * (leader ? 1.32 : 1)
      const y = min(.901, head + .025 + rnd() * .10)
      const fork = radial(bearing, out, y)
      if (curve && k) {
        const branch = k > 0 ? elbow : outer
        const p = branch.map((x,i)=>x*.56 + fork[i]*.44)
        p[0] += k*.166 * uz
        p[1] += (detail()-.6)*.278
        p[2] -= k*.166 * ux
        limb(2, branch, p, size * .152, .91)
        limb(2, p, fork, size * .087, .82)
      } else if (d < 81) limb(2, k ? elbow : tip, fork, size * .143, .79)
      const drop = radial(bearing, out * .944, y - .102)
      const shoot = min(h * .274, radius * .68) * (.85 + .34 * rnd())
      crown(5, drop, shoot * 1.24, shoot, bearing + rnd() * tau, .91 + rnd() * .19,
        cell + 8 + floor(4 * rnd()), 72, 107)
      if (d > 62) continue
      const tuft = curve ? [forkBase,elbow,outer][k+1] : elbow
      crown(6, tuft, shoot * .733, shoot * .81, bearing + rnd() * tau, .88, cell + floor(4 * rnd()), 27, 48)
      for (let m = 0; m < 3; m++) {
        const end = radial(bearing + (rnd() - .5) * .29, out + (rnd() - .37) * .24, y + (rnd() - .48) * .144)
        if (d < 36) limb(3, fork, end, size * .069, .81)
        const w = min(1.39, h * (.109 + rnd() * .076))
        const a = tau * rnd()
        const glow = .86 + .29 * rnd()
        crown(6, end, w * 1.21, w, a, glow, cell + floor(4 * rnd()), 34, 54)
        crown(6, end, w * .93, w * .89, a + 1.49, glow * .93, cell + floor(4 * rnd()), 22, 44)
        if (!cherry || d > 40) continue
        if (d < 26) {
          for (let n = 0; n < 2; n++) {
            // Single blooms among the pairs also leave room for curved limbs.
            if (n === 1 && (j+k+m+tree.i)%4 === 0) continue
            const pos = [end[0] + (rnd() - .5) * .081, end[1] + rnd() * .07, end[2] + (rnd() - .5) * .09]
            const diam = .037 + .029 * rnd()
            crown(7, pos, diam, diam, tau * rnd(), 1.07, 0, 11, 22)
          }
        }
        if (rnd() > .51) continue
        const speed = .735 + 1.044 * rnd(), side = (rnd() - .619) * 1.102
        const vx = speed * ux - side * uz, vz = speed * uz + side * ux
        const tint = [1.12, .695 + .173 * rnd(), .837 + .144 * rnd()]
        const lifetime = min(10.41, max(4.53, (end[1] - 1.925) / (.532 + .311 * rnd())))
        place(8, end, [1, 0, 0], [0, 1, 0], [0, 0, 1], tint, [rnd(), lifetime, vx, vz])
      }
    }
  }
  const a = min(d - 3, h * .28, 2.73)
  place(9, [tree.x, base + .021, tree.z], [2 * a, 2 * a * tree.dx, 0],
    [0, -2 * a * tree.dz, -2 * a], [0, 1, 0], [1, 1, 1])
  return groups.map(g => g.m.length ?
    { m:new Float32Array(g.m), c:new Float32Array(g.c), s:new Float32Array(g.s), count:g.m.length / 16 } : null)
}


function batch(root, geometry, material, maxItems, reflect, cast, shoots = false) {
  const mesh = new T.InstancedMesh(geometry, material, maxItems)
  const matrix = mesh.instanceMatrix
  const color = new T.InstancedBufferAttribute(new Float32Array(maxItems * 3), 3)
  const params = shoots ? new T.InstancedBufferAttribute(new Float32Array(maxItems * 4), 4) : null
  if (params) geometry.setAttribute('shoot', params)
  mesh.instanceColor = color
  for (const stream of [matrix, color, params]) stream?.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.castShadow = cast
  mesh.receiveShadow = true
  mesh.count = 0
  if (reflect) mesh.layers.enable(4)
  root.add(mesh)
  return {
    mesh,
    put(record) {
      if (!record || mesh.count + record.count > maxItems) return
      matrix.array.set(record.m, mesh.count * 16)
      color.array.set(record.c, mesh.count * 3)
      if (params) params.array.set(record.s, mesh.count * 4)
      mesh.count += record.count
    },
    finish() {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) return
      for (const stream of [matrix, color, params]) if (stream) {
        stream.clearUpdateRanges()
        stream.addUpdateRange(0, mesh.count * stream.itemSize)
        stream.needsUpdate = true
      }
    }
  }
}

export function sakura(root, route, data, art, U) {
  const rows = anchorTrees(root, data)
  const map = budAtlas()
  const eye = new T.Vector3()
  const uniforms = {
    groveEye: {value:eye}, bloomTime:{value:0}, groveScale:{value:1},
    groveSun:U.sun, groveDusk:U.dusk
  }
  const bark = woodMaterial(art)
  const flowers = plantShader(new T.MeshLambertMaterial({map, side:T.DoubleSide, alphaTest:.29}), uniforms, 'spray')
  const cutout = plantShader(new T.MeshDepthMaterial({
    depthPacking:T.RGBADepthPacking, side:T.DoubleSide, map, alphaTest:.37
  }), uniforms, 'depth')
  const bloom = plantShader(new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide}), uniforms, 'flower')
  const petal = plantShader(new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide}), uniforms, 'petal')
  const contact = groundMaterial()
  const cylinder = (n, ratio) => new T.CylinderGeometry(ratio, 1, 1, n, 1, true).translate(0, .5, 0)
  const batches = [
    batch(root, cylinder(6, .71), bark, 3340, true, true),
    batch(root, cylinder(4, .53), bark, 4460, false, true),
    batch(root, foldedSpray(), flowers, 3900, true, false, true),
    batch(root, foldedSpray(), flowers, 5580, false, true, true),
    batch(root, foldedSpray(), flowers, 12600, false, false, true),
    batch(root, floret(false), bloom, 2520, false, false, true),
    batch(root, floret(true), petal, 895, false, false, true),
    batch(root, new T.PlaneGeometry(), contact, 600, false, false)
  ]
  batches[3].mesh.customDepthMaterial = cutout
  batches[7].mesh.receiveShadow = false
  flowers.addEventListener('dispose', () => { cutout.dispose(); map.dispose() })
  contact.addEventListener('dispose', () => contact.map.dispose())
  const types = [0, 0, 1, 1, 2, 3, 4, 5, 6, 7]
  const range = [406, 115, 64, 31, 411, 140, 55, 23, 34, 91]
  const scale = [.45, .63, .84, 1]
  const active = []
  let lastStation = -1e4, lastLevel = -1
  const focus = new T.Vector3()
  return (time, level, station, cam) => {
    uniforms.bloomTime.value = time
    if (cam?.position) eye.copy(cam.position)
    else {
      const p = route.at(station)
      eye.set(p[0], p[2] + 1.6, -p[1])
    }
    if (lastLevel === level && abs(station - lastStation) < 3.2 && focus.distanceToSquared(eye) < 15.21) return
    lastStation = station
    lastLevel = level
    focus.copy(eye)
    const quality = scale[level] ?? .84
    uniforms.groveScale.value = quality
    active.length = 0
    for (const row of rows) {
      const x = row.x - eye.x, z = row.z - eye.z
      row.distance = sqrt(x * x + z * z)
      if (row.distance < 412 * quality + row.h + 5) active.push(row)
    }
    active.sort((a, b) => a.distance - b.distance)
    for (const b of batches) b.mesh.count = 0
    for (const row of active) {
      row.parts ??= grow(row)
      for (let i = 0; i < types.length; i++) {
        if (level === 0 && (i === 3 || i === 7)) continue
        if (row.distance < range[i] * quality + (i < 4 ? 0 : row.h + 4)) batches[types[i]].put(row.parts[i])
      }
    }
    for (const b of batches) b.finish()
    for (const i of [0, 1, 3]) batches[i].mesh.castShadow = level > 0
  }
}
