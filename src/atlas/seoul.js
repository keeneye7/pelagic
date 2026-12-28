// SPDX-License-Identifier: MIT
// Original models for the ODbL Hangang extract. Axes are mapped, sections are illustrative.
const sides = [-1, 1]
const tau = Math.PI * 2
const stone = 0xb8b4aa, edge = 0xd6d1c6, steel = 0x738489
const shade = 0x687575, rubber = 0x343f41, road = 0x545c5f, lamp = 0xffdea3
const mix = (a, b, t) => a + (b - a) * t
const between = (a, b, t) => a.map((n, i) => mix(n, b[i], t))
const lift = ([x, y, h], z) => [x, y, h + z]
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

// Local horizontal coordinates along a span and to its right.
function frame(a, b) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const c = (b[0] - a[0]) / len, s = (b[1] - a[1]) / len
  function point(x, y = 0, z = 0) {
    return [a[0] + c * x + s * y, a[1] + s * x - c * y, z]
  }
  point.x = q => (q[0] - a[0]) * c + (q[1] - a[1]) * s
  point.y = q => (q[0] - a[0]) * s - (q[1] - a[1]) * c
  point.len = len
  point.angle = Math.atan2(s, c)
  return point
}

function oriented([x, y], angle) {
  return frame([x, y], [x + Math.cos(angle), y + Math.sin(angle)])
}

function intervals(from, to, goal, draw) {
  const count = Math.max(1, Math.round((to - from) / goal))
  for (let i = 0; i < count; ++i) draw(mix(from, to, i / count), mix(from, to, (i + 1) / count), i)
}

function wall(k, a, b, h, color, kind = 'metal') {
  k.face(a, b, lift(b, h), lift(a, h), color, kind)
}

function run(k, p, x, end, y, z, width, height, color, kind = 'metal') {
  k.box(p((x + end) / 2, y, z), [end - x, width, height], color, p.angle, kind)
}

function stripe(k, p, x, end, y, z, w, color, kind = 'stone') {
  k.face(p(x, y - w / 2, z), p(end, y - w / 2, z),
    p(end, y + w / 2, z), p(x, y + w / 2, z), color, kind)
}

// Tapered piers, bearings and heads with a continuous soffit.
function taper(k, p, x, y, z, top, a, b, c, d, color) {
  const ring = (u, v, h) => [p(x-u, y-v, h), p(x+u, y-v, h), p(x+u, y+v, h), p(x-u, y+v, h)]
  const lo = ring(a / 2, b / 2, z), hi = ring(c / 2, d / 2, top)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    k.face(lo[i], lo[j], hi[j], hi[i], color)
  }
  k.face(...lo, color)
  k.face(...hi, color)
}

// Test against the in-game alignment, including both tight turns at Jamsu.
function clearance(k, p, start, end, margin = 4.35) {
  const samples = []
  for (let s = Math.max(0, start); s <= Math.min(end, k.route.length); s += 1.5) {
    const q = k.at(s)
    samples.push([p.x(q), p.y(q)])
  }
  return (x, y, dx, dy) => !samples.some(q =>
    Math.abs(q[0] - x) < dx / 2 + margin && Math.abs(q[1] - y) < dy / 2 + margin)
}

function lamppost(k, p, x, y, z, height, color) {
  const side = Math.sign(y), tip = p(x, y - side * 1.65, z + height)
  brace(k, p, x, x, y, z, z + height - .9, .17, steel)
  k.beam(p(x, y, z + height - .95), tip, .14, .12, steel)
  k.box(tip, [.38, 1.1, .19], color, p.angle, 'light')
}

function approach(k, p, end, width, h, length, color = stone) {
  const x = end < 0 ? 0 : p.len
  const z = s => mix(h, 4.13, s / length)
  const w = width / 2
  intervals(0, length, 43, (a, b) => {
    const q = (s, y, dz = 0) => p(x + end * s, y, z(s) + dz)
    k.face(q(a, -w), q(b, -w), q(b, w), q(a, w), road, 'dark')
    for (const r of [-w, w]) {
      k.face(q(a, r), q(b, r), p(x + end * b, r, 2), p(x + end * a, r, 2), color)
      wall(k, q(a, r), q(b, r), .8, edge, 'stone')
    }
  })
  k.box(p(x, 0, (h + 1.8) / 2), [2.4, width + .6, h - 2.2], color, p.angle)
}

// Break long spans up so the common renderer can cull them by district.
function roadway(k, p, h, width, color, spacing = 44, lights = lamp, twin = false) {
  const w = width / 2
  intervals(0, p.len, spacing, (a, b, i) => {
    run(k, p, a, b, 0, h - .46, width, .86, stone, 'stone')
    stripe(k, p, a, b, 0, h, width - .46, road, 'dark')
    if (twin) stripe(k, p, a, b, 0, h + .016, 1.15, rubber, 'dark')
    for (const dir of sides) {
      const r = dir * (w - .24)
      run(k, p, a, b, r, h + .29, .48, .69, edge, 'stone')
      wall(k, p(a, dir * (w + .032), h - .83), p(b, dir * (w + .032), h - .83), .7, color)
      wall(k, p(a, dir * (w + .081), h - .31), p(b, dir * (w + .081), h - .31), .115, lights, 'light')
      wall(k, p(a, r, h + 1), p(b, r, h + 1), .128, steel)
      stripe(k, p, a, b, r, h + 1.06, .116, steel, 'metal')
      stripe(k, p, a, b, r - dir * 1.65, h + .02, .14, edge)
      intervals(a, b, 5.2, s => wall(k, p(s, r, h + .6), p(s + .095, r, h + .6), .5, steel))
      lamppost(k, p, (a + b) / 2, r, h + .5, i % 3 === 0 ? 7.8 : 7.5, lights)
    }
  })
}

// Longitudinal steel I-girders. Close to the cycleway use real flanges,
// cross-diaphragms, bearings and conduit instead of a featureless underside.
function girders(k, p, h, width, depth, color, crossing, count) {
  const inboard = width / 2 - 1.36, bottom = h - depth
  intervals(0, p.len, 72, (a, b) => {
    for (let i = 0; i < count; ++i) {
      const y = mix(-inboard, inboard, i / (count - 1))
      for (const r of [y - .19, y + .19]) wall(k, p(a, r, bottom), p(b, r, bottom), depth - .86, color)
      stripe(k, p, a, b, y, bottom + .04, .38, shade)
      run(k, p, a, b, y, bottom, 1.05, .17, color)
    }
  })
  if (crossing == null) return
  for (let i = -6; i <= 6; ++i) {
    const x = crossing + i * 5.6 + 2
    k.box(p(x, 0, h - (depth + .49) / 2), [.28, width - 1.9, depth - 1.16], shade, p.angle, 'metal')
    k.box(p(x, 0, bottom + .48), [.48, width - 2, .12], color, p.angle, 'metal')
    for (const r of sides) {
      const y = r * (inboard + .25)
      k.box(p(x, y, h - (depth + .86) / 2), [.16, .24, depth - .89], color, p.angle, 'metal')
      k.box(p(x, y - r * 1.08, bottom + .12), [1.2, .32, .24], lamp, p.angle, 'light')
    }
  }
  for (const r of sides) {
    const y = r * (inboard - 1.11)
    run(k, p, crossing - 36, crossing + 36, y, bottom + .32, .21, .3, steel)
  }
}

function pierRow(k, p, x, h, width, depth, legs, clear, round = false) {
  const cap = h - depth - .27, shell = width - .9
  if (!clear(x, 0, 4.4, width)) return
  taper(k, p, x, 0, cap - 1.65, cap, 2.85, shell - 5, 3.32, shell, stone)
  k.box(p(x, 0, cap + .11), [2.8, shell - .4, .23], shade, p.angle, 'metal')
  for (let i = 0; i < legs; i++) {
    const y = mix(-shell * .392, shell * .392, i / (legs - 1))
    const radius = legs > 5 ? .88 : 1.24
    if (round && x > p.len - 272) k.tube(p(x, y, -.62), p(x, y, cap - 1.52), radius, 0xb1aea4, 8, radius, 'stone')
    else if (round) taper(k, p, x, y, -.62, cap - 1.55, 1.54, 1.54, 1.61, 1.61, 0xb1aea4)
    else taper(k, p, x, y, -.62, cap - 1.55, 2.52, 2.4, 2.5, 3.16, 0xb8b4ab)
    k.box(p(x, y, .42), [4.15, 3.99, 1.88], 0x868985, p.angle)
  }
}

// Two pedestrian aprons flank the kit's gradually arched cycle slab.
// Match its sampled elevation; do not straighten the turns or cover the lane.
function lowerDeck(k, p) {
  const sample = (s, r) => {
    const q = k.at(s, 2.643 * r, -.022)
    const x = p.x(q)
    return { q, x, pt: (y, z) => p(x, r * y, q[2] + z) }
  }
  intervals(795, 1720, 3.75, (s, t, i) => {
    for (const r of sides) {
      const a = sample(s, r), b = sample(t, r)
      const A = a.pt, B = b.pt
      const concrete = i % 8 === 0 ? 0xa4a19b : 0xb4b2ac
      k.face(a.q, b.q, B(9.3, 0), A(9.3, 0), i % 12 < 6 ? 0x999893 : 0x9d9b96)
      k.face(lift(a.q, -.68), lift(b.q, -.68), B(9.3, -.68), A(9.3, -.68), shade)
      k.face(A(9.3, 0), B(9.3, 0), B(9.3, -.68), A(9.3, -.68), concrete)
      k.face(A(8.87, .015), B(8.87, .015), B(9.3, .015), A(9.3, .015), edge)
      k.face(A(9.3, -.6), B(9.3, -.6), B(9.3, -.73), A(9.3, -.73), rubber)
      if (i === 0 || t === 1720) {
        const c = i === 0 ? a : b
        k.face(c.q, c.pt(9.3, 0), c.pt(9.3, -.68), lift(c.q, -.68), concrete)
      }
      if (i % 4 === 0) {
        const u = sample(s + .082, r)
        k.face(lift(a.q, .018), lift(u.q, .018), u.pt(8.8, .018), A(8.8, .018), rubber, 'dark')
      }
      wall(k, A(9.09, 1.137), B(9.09, 1.137), .086, 0x899593)
      k.face(A(9.032, 1.18), B(9.032, 1.18), B(9.148, 1.18), A(9.148, 1.18), 0x899593, 'metal')
      for (const h of [.24, .57, .91]) wall(k, A(9.09, h), B(9.09, h), .048, steel)
      brace(k, p, a.x, a.x, r * 9.09, a.q[2], a.q[2] + 1.185, .117, steel)
      if (i % 3 === 1) {
        k.box(A(9, .91), [.17, .1, .25], 0xffd592, p.angle, 'light')
        wall(k, A(8.93, .68), A(9.141, .68), .12, rubber, 'dark')
      }
    }
  })
}

function banpoColumn(k, p, x, dir, index, z) {
  const r = 7.82 * dir
  const q = (dx, dy, h) => p(x + dx, r + dir * dy, h)
  const box = (dx, dy, h, dims, color, kind) => k.box(q(dx, dy, h), dims, color, p.angle, kind)
  const enamel = [0xbdbab3, 0xc4c1b9, 0xbbb7ae, 0xbdbeb9][index % 4]
  taper(k, p, x, r, -.8, 12.68, 1.82, 1.54, 1.79, 1.51, enamel)
  taper(k, p, x, r, 12.65, 14.15, 1.8, 1.53, 2, 6.72, 0xaaa8a2)
  box(0, 0, .55, [3.46, 2.81, 1.97], 0x838783)
  box(0, 0, z + .19, [2.21, 1.96, .42], 0x8f928f)
  box(0, 0, z + .46, [1.89, 1.62, .18], 0x596765, 'dark')
  for (const h of [8.92, 11.33, 12.6]) box(0, 0, h, [1.831, 1.568, .049], 0x8e9391)
  // End-on protection bands, weathered inner edge and an inset luminaire.
  for (const f of sides) {
    const face = (l, b, h, c, kind) =>
      wall(k, q(f * .921, l, z + h), q(f * .921, b, z + h), .135, c, kind)
    face(-.58, .58, .81, 0x535856, 'dark')
    face(-.58, .58, 1.07, 0xe5b465, 'metal')
  }
  box(0, -.788, 10, [.168, .09, 4.85], 0x7e8580, 'metal')
  box(0, -.848, 10.42, [.106, .046, 3.06], 0xffdba6, 'light')
  const h = z + 2.5
  box(-.935, 0, h, [.08, .56, .9], 0x566462, 'metal')
  box(-.984, 0, h, [.034, .376, .596], 0xffe1b6, 'light')
  // Sparse enamel water-level gauges on river piers.
  if (index % 6 === 1 && z < 5) {
    box(-.923, -.338, z + 3.73, [.035, .303, 4.14], 0xeee9d6, 'stone')
    for (let j = 0; j <= 20; j++) {
      const len = j % 5 ? .14 : .26
      wall(k, q(-.947, -.475, z + 1.72 + j * .2),
        q(-.947, -.475 + len, z + 1.72 + j * .2), .048, j % 5 ? 0x566365 : 0xad4938)
    }
  }
}

function banpo(k, b) {
  const p = frame(...b.axis), h = 16.5, count = 39, step = p.len / count
  const clear = clearance(k, p, 690, 1820, 3.7)
  const origin = 1230 - p.x(k.at(1230))
  const grade = x => k.at(clamp(origin + x, 795, 1720))[2]
  const girder = 0x637f83
  lowerDeck(k, p)
  roadway(k, p, h, b.width, 0x719195, step)
  approach(k, p, -1, b.width, h, 171)
  approach(k, p, 1, b.width, h, 108)
  for (let i = 0; i < count; ++i) {
    const a = i * step, end = (i + 1) * step
    for (const y of [-11.3, -7.8, -4, -.18, 3.81, 7.8, 11.3]) {
      run(k, p, a, end, y, 15.02, .31, 1.13, girder)
      run(k, p, a, end, y, 14.45, .93, .145, 0x758e91)
    }
    for (const r of sides) {
      // Feed pipe and shallow service chase along the outer girders.
      run(k, p, a, end, r * 12.36, 14.57, .49, .54, shade)
      run(k, p, a, end, r * 9.36, 14.79, .28, .23, steel)
      run(k, p, a, end, r * 5.14, 15.21, .22, .29, 0x8d938c)
      wall(k, p(a, r * 12.619, 14.65), p(end, r * 12.619, 14.65), .087, lamp, 'light')
    }
    for (let j = 0; j < 3; ++j) {
      const x = a + j * step / 3
      k.box(p(x, 0, 15.07), [.24, 24.66, 1.08], 0x536f74, p.angle, 'metal')
      k.box(p(x, 0, 14.53), [.44, 24.71, .095], 0x87999b, p.angle, 'metal')
      for (const y of [-2.02, 5.87]) {
        run(k, p, x + 1.57, x + 5.93, y, 15.545, .46, .216, rubber)
        stripe(k, p, x + 1.7, x + 5.8, y, 15.414, .31, 0xffe9bd, 'light')
      }
      for (const r of sides) {
        k.beam(p(x, r * 11.26, 14.46), p(x, r * 12.73, 15.47), .155, .168, steel)
        wall(k, p(x, r * 7.3, 14.45), p(x, r * 8.26, 14.45), .142, 0xc1c5b8)
      }
    }
    if (i === 0) continue
    // Leave a longer clear navigation span under the crest.
    if (i !== 26 && sides.every(r => clear(a, r * 7.82, 3.5, 2.82))) {
      const z = grade(a)
      for (const r of sides) banpoColumn(k, p, a, r, i, z)
      k.box(p(a, 0, 14.22), [2, 24.12, .57], 0xb3b3aa, p.angle)
      k.box(p(a, 0, 14.51), [1.82, 23.79, .13], shade, p.angle, 'dark')
      if (i === 6 || i === 35) {
        k.box(p(a - .88, -1.2, 14.42), [.35, 5.5, 1.22], 0x236c70, p.angle, 'metal')
        k.label('잠수교   Jamsu', p(a - 1.083, -1.2, 14.42),
          [-Math.cos(p.angle), -Math.sin(p.angle)], 5.32, 1.06, 0xf8fcf6, 0x236c70)
      }
    }
    const x = a + step / 2
    if (x < 334 || x > 1084 || Math.abs(x - 26 * step) < 24) continue
    const z = grade(x)
    k.box(p(x, 0, z - 1.02), [1.19, 18.1, .79], stone, p.angle)
    for (const y of [-6, 0, 6]) taper(k, p, x, y, -.7, z - 1.32, 1.23, 1.32, 1.25, 1.76, 0x9c9f98)
  }
  // 570 m per side. Model the hardware and wash lights, not frozen water arcs.
  const hues = [0x90c7e6, 0x9adecf, 0xffdbaa, 0xf6ae97, 0xdbb5db, 0xb2bdea]
  for (let i = 0; i < 190; i++) {
    const x = 420 + 3 * i
    for (const r of sides) {
      k.beam(p(x, r * 12.55, 14.56), p(x, r * 13.3, 14.91), .206, .218, rubber)
      wall(k, p(x - .34, r * 13.098, 15.81), p(x + .34, r * 13.098, 15.81), .235,
        hues[Math.floor(i / 10) % hues.length], 'light')
    }
  }
}

// Silver commuter consists run through covered approaches at each bank.
// At wraparound every car is inside the opaque section of the canopy.
function commuter(k, p, z, track, direction, stripeColor, speed, phase) {
  const n = 6, pitch = 18, half = n * pitch / 2
  k.mover(m => {
    const box = (x, y, h, size, color, kind = 'metal') => m.box([x, y, h], size, color, 0, kind)
    for (let i = 0; i < n; i++) {
      const c = (i - .5 * (n - 1)) * pitch
      box(c, 0, .74, [16.8, 2.72, .68], rubber, 'dark')
      box(c, 0, 2.56, [17.59, 3.04, 3.05], 0xc9ced0)
      box(c, 0, 4.13, [17.21, 2.68, .22], 0xa5b0b5)
      box(c, 0, 4.33, [6.73, 2.13, .31], steel)
      if (i + 1 < n) box(c + 9, 0, 2.48, [.52, 2.57, 2.79], rubber, 'dark')
      for (const r of sides) {
        const panel = (x, y, z, w, h, color, kind = 'metal') =>
          wall(m, [c+x-w/2, r*y, z], [c+x+w/2, r*y, z], h, color, kind)
        box(c + r * 5.4, 0, .45, [2.68, 2.93, .82], 0x333e43, 'dark')
        panel(0, 1.541, 1.44, 17.58, .42, stripeColor)
        panel(0, 1.541, 3.74, 17.5, .175, stripeColor)
        for (let j = -3; j <= 3; j++) {
          const x = j * 2.27
          if (j % 2) {
            panel(x, 1.563, 1.14, 1.65, 2.57, 0x849297)
            panel(x, 1.576, 2.23, 1.19, 1.08, 0x2e4652, 'glass')
            panel(x, 1.599, 1.16, .055, 2.56, rubber, 'dark')
          } else {
            panel(x, 1.563, 2.15, 2.47, 1.27, 0x364e5e, 'glass')
            panel(x, 1.58, 3.25, 2.25, .096, 0xffe7bc, 'light')
          }
        }
      }
      if (i === 1 || i === 4) {
        for (const r of [-.46, .46]) {
          m.beam([c+4, r, 4.2], [c+6, r, 4.95], .075, .12, rubber)
          m.beam([c+6, r, 4.95], [c+4.23, r, 5.47], .075, .1, rubber)
        }
        box(c + 4.23, 0, 5.48, [.24, 2.15, .08], rubber)
      }
    }
    for (const end of sides) {
      const x = end * (half - .14)
      box(x, 0, 2.57, [.3, 2.79, 2.87], stripeColor)
      box(x + end * .17, 0, 2.98, [.06, 2.45, 1.43], 0x243745, 'glass')
      for (const y of [-1.05, 1.05]) {
        box(x + end * .18, y, 1.86, [.09, .42, .25], end === 1 ? 0xffefbf : 0xff6a4f, 'light')
      }
    }
  }, t => {
    const extent = p.len + 2 * (half + 8)
    const u = ((t * speed + phase) % extent + extent) % extent - half - 8
    return [...p(direction > 0 ? u : p.len - u, track, z), p.angle + (direction > 0 ? 0 : Math.PI)]
  })
}

function cover(k, p, h, y, width) {
  for (const end of sides) {
    const begin = end < 0 ? 0 : p.len, far = begin + end * 126
    const a = Math.min(begin, far), b = Math.max(begin, far)
    run(k, p, a, b, y, h - .53, width, 1.03, stone, 'stone')
    run(k, p, a, b, y, h + 6.82, width + 1.22, .61, 0x82929b)
    k.box(p(far, y, h + 3), [.56, width, 6.98], shade, p.angle)
    for (const r of sides) {
      const v = y + r * width / 2
      run(k, p, a, b, v, h + 3.05, .33, 6.97, 0x9ba7ad)
      wall(k, p(a, v + r * .18, h + 2.73), p(b, v + r * .18, h + 2.73), 2.36, 0x486576, 'glass')
      wall(k, p(a, v + r * .18, h + 5.12), p(b, v + r * .18, h + 5.12), .14, 0xfed9a0, 'light')
      intervals(a, b, 6, x => k.box(p(x, v + r * .21, h + 3.1),
        [.36, .29, 6.74], 0xc7ccc9, p.angle, 'metal'))
    }
    intervals(a, b, 30, x => taper(k, p, x, y, 2.9, h - .86, 3.1, width * .54, 3.15, width * .64, stone))
  }
}

function railway(k, p, h, centers, reach) {
  intervals(0, p.len, 44, (a, b) => {
    for (const y of centers) {
      stripe(k, p, a, b, y, h + .05, 3.26, 0x514f49, 'dark')
      for (const r of sides) stripe(k, p, a, b, y + r * .72, h + .12, .138, 0xa0a1a1, 'metal')
      wall(k, p(a, y, h + 5.64), p(b, y, h + 5.64), .052, rubber)
      const v = s => p(mix(a, b, s), y, h + 5.87 + 3.8 * (s - .5) ** 2)
      for (let j = 0; j < 4; ++j) wall(k, v(j / 4), v((j + 1) / 4), .041, steel)
    }
    k.box(p(a, 0, h + 6.98), [.245, reach * 2, .27], steel, p.angle, 'metal')
    for (const r of sides) k.box(p(a, r * reach, h + 3.54), [.19, .19, 7.13], steel, p.angle, 'metal')
  })
}

// Suspended railway arches at Dongjak, paired road arches south of Nodeul,
// and the taller inclined network hangers on the north arm at Seogang.
function arch(k, p, x, length, y, h, rise, width, color, lit, kind) {
  const network = kind === 'network', roadArch = kind === 'twin'
  const n = network ? 24 : 12
  const w = network ? 1.9 : roadArch ? .83 : 1.1
  const rib = (t, r, dz = 0, dr = 0) => {
    const a = 4 * t * (1 - t)
    return p(x + length * t, y + r * (width / 2 - a * (network ? 3.8 : .46) + dr), h + .47 + rise * a + dz)
  }
  for (let i = 0; i < n; ++i) {
    const a = i / n, b = (i + 1) / n
    for (const r of sides) {
      const bottom = (t, shift) => p(x + length * clamp(t + shift, 0, 1), y + r * width / 2, h + .19)
      k.beam(rib(a, r), rib(b, r), w, w * 1.29, color)
      wall(k, rib(a, r, .24, w * .53), rib(b, r, .24, w * .53), .16, lit, 'light')
      if (i === 0) continue
      if (network) {
        for (const shift of [-.167, .167]) k.beam(bottom(a, shift), rib(a, r), .157, .157, 0xb5bdba)
      } else {
        const base = bottom(a, 0), head = rib(a, r)
        const across = (q, da, db) => p(p.x(q) + da, p.y(q) + db, q[2])
        k.face(across(base, -.14, 0), across(head, -.14, 0), across(head, .14, 0), across(base, .14, 0), color, 'metal')
        k.face(across(base, 0, -.14), across(head, 0, -.14), across(head, 0, .14), across(base, 0, .14), color, 'metal')
        wall(k, across(base, -.43, 0), across(base, .43, 0), .61, color)
      }
    }
    if (a >= .25 && a <= .75) {
      k.beam(rib(a, -1), rib(a, 1), w * .63, w * .68, color)
      if (b <= .75 && !network) {
        const side = i % 2 ? 1 : -1
        k.beam(rib(a, side), rib(b, -side), .26, .28, color)
      }
    }
  }
}

function dongjak(k, b) {
  const p = frame(...b.axis), h = 16.1, crossing = p.x(k.at(b.crossesAt)), blue = 0x4077a4
  const clear = clearance(k, p, b.crossesAt - 96, b.crossesAt + 96)
  roadway(k, p, h, b.width, blue)
  girders(k, p, h, b.width, 2.97, 0x4e7890, crossing, 9)
  for (const r of sides) {
    approach(k, p, r, b.width, h, 168)
    const y = r * 5.56
    intervals(0, p.len, 68, (a, b) => run(k, p, a, b, y, h + .51, .48, 1.05, steel))
  }
  const mid = 524
  const row = x => pierRow(k, p, x, h, b.width, 2.97, 4, clear)
  intervals(0, mid - 120, 43, row)
  for (let i = -1; i <= 1; i++) {
    const x = mid - 40 + i * 80
    row(x)
    arch(k, p, x, 80, 0, h, 13.12, 11.4, 0x3977a1, 0xffe6be, 'metro')
  }
  intervals(mid + 120, p.len, 45, row)
  cover(k, p, h, 0, 10.4)
  railway(k, p, h, [-2.18, 2.18], 4.74)
  commuter(k, p, h + .14, 2.18, 1, 0x4599bc, 18.25, 418)
  // Twin glazed lookouts above the south bank.
  for (const r of sides) {
    const v = z => p(74, r * 26.3, z)
    k.tube(v(-.4), v(h + 3), 2.86, 0xb8c1c2, 12, 2.62, 'stone')
    k.tube(v(h + 2), v(h + 4), 3.1, steel, 14, 6.42)
    k.tube(v(h + 4), v(h + 7.67), 6.43, 0x56798b, 14, 7.82, 'glass')
    k.tube(v(h + 7.67), v(h + 7.88), 7.98, lamp, 14, 7.98, 'light')
    k.tube(v(h + 7.86), v(h + 8.56), 8.06, 0xd2d4cd, 14, 6.52)
    k.beam(p(74, r * 19.5, h), v(h), 3.88, .46, steel)
  }
}

function hangang(k, b) {
  const h = 15.56, color = 0x709290, lit = 0xffd99a
  for (let i = 0; i + 1 < b.axis.length; i++) {
    const p = frame(b.axis[i], b.axis[i + 1])
    const crossing = i === 2 ? p.x(k.at(b.crossesAt)) : null
    const clear = clearance(k, p, b.crossesAt - 80, b.crossesAt + 80)
    roadway(k, p, h, b.width, color, 38, lit, true)
    girders(k, p, h, b.width, 2.54, 0x678483, crossing, 9)
    intervals(0, p.len, i === 0 ? 64 : 29, (a, end) => {
      pierRow(k, p, a, h, b.width, 2.54, 4, clear)
      if (i === 0) for (const r of sides) {
        arch(k, p, a, end - a, 9.89 * r, h, 10.53, 16.38, color, lit, 'twin')
      }
    })
    if (i === 0) approach(k, p, -1, b.width, h, 156)
    if (i === 2) approach(k, p, 1, b.width, h, 136)
    if (i !== 0) {
      // Seal the slight bend over the island between the tangent spans.
      run(k, p, -1.2, 1.2, 0, h - .46, b.width, .96, stone, 'stone')
    }
  }
}

// Narrow flat webs on the distant girders use two intersecting planes.
function brace(k, p, a, b, y, z0, z1, w, color) {
  const l = Math.hypot(b - a, z1 - z0)
  const ux = (z1 - z0) * w / (2 * l), uz = (a - b) * w / (2 * l)
  k.face(p(a - ux, y, z0 - uz), p(b - ux, y, z1 - uz),
    p(b + ux, y, z1 + uz), p(a + ux, y, z0 + uz), color, 'metal')
  k.face(p(a, y - w / 2, z0), p(b, y - w / 2, z1),
    p(b, y + w / 2, z1), p(a, y + w / 2, z0), color, 'metal')
}

function warren(k, p, x, h, width, color, double) {
  const pitch = 61 / 7, top = h + (double ? 10.4 : 8.95)
  for (const r of sides) {
    const y = r * width / 2
    run(k, p, x, x + 61, y, h + .51, .52, .74, color)
    run(k, p, x + pitch / 2, x + 61 - pitch / 2, y, top, .52, .69, color)
    wall(k, p(x, y + r * .29, h + .61), p(x + 61, y + r * .29, h + .61), .111, 0xffdfba, 'light')
    for (let i = 0; i < 7; i++) {
      const a = x + i * pitch, b = a + pitch / 2
      brace(k, p, a, b, y, h + .51, top, .49, color)
      brace(k, p, b, a + pitch, y, top, h + .51, .49, color)
      if (double && i < 6) {
        brace(k, p, b, b + pitch * 1.5, y, top, h + .51, .244, color)
        brace(k, p, a, b + pitch, y, h + .51, top, .244, color)
      }
      wall(k, p(b - .57, y + r * .29, top - .64), p(b + .57, y + r * .29, top - .64), .89, shade)
    }
  }
  for (let i = 0; i < 7; ++i) {
    const a = x + (i + .5) * pitch, v = width * (i % 2 ? .5 : -.5)
    stripe(k, p, a - .19, a + .19, 0, top, width, color, 'metal')
    if (i < 6) k.face(p(a - .148, v, top), p(a + .148, v, top),
      p(a + pitch + .148, -v, top), p(a + pitch - .148, -v, top), color, 'metal')
  }
}

function railBridges(k, b) {
  const lines = b.railSpans, axis = frame(...b.axis)
  // The eastern tracks converge at Yongsan. Separate the two short
  // end girders slightly to keep both parapets out of the track gauge.
  const aligned = (i, j, spread = 0) => {
    const mid = idx => between(lines[i][idx], lines[j][idx], .5)
    const end = mid(1)
    return frame(mid(0), axis(axis.x(end), axis.y(end) + spread))
  }
  const sets = [aligned(0, 1), aligned(3, 4), aligned(5, 5, -2.86), aligned(2, 2, 2.45)]
  const h = 14.85
  const paint = [0x719695, 0x547f7d, 0x77948b, 0x68918c]
  sets.forEach((p, i) => {
    const paired = i < 2, width = paired ? 10.9 : 6.51
    const clear = clearance(k, p, b.crossesAt - 111, b.crossesAt + 111)
    const crossing = p.x(k.at(b.crossesAt))
    const girder = paint[i]
    intervals(0, p.len, 42, (a, end) => {
      run(k, p, a, end, 0, h - .47, width, .93, 0x9c9d95, 'stone')
      for (const r of sides) {
        const y = r * (width / 2 - .21)
        wall(k, p(a, y, h), p(end, y, h), .47, girder)
        wall(k, p(a, y, h + .76), p(end, y, h + .76), .098, steel)
        if (end > 670) {
          intervals(a, end, 3.5, u => wall(k, p(u, y, h + .4), p(u + .09, y, h + .4), .52, steel))
        }
      }
    })
    girders(k, p, h, width, 2.47, girder, crossing, paired ? 3 : 2)
    railway(k, p, h, paired ? [-2.19, 2.19] : [0], width / 2 - .88)
    const pier = x => {
      if (!clear(x, 0, 3.75, width)) return
      const w = width * .78
      taper(k, p, x, 0, -.75, h - 3.88, 2.98, w, 2.26, w - .5, 0x9e9d93)
      taper(k, p, x, 0, h - 3.885, h - 2.62, 2.71, w, 3.1, width, stone)
      k.box(p(x, 0, h - 2.53), [2.45, width - .29, .24], rubber, p.angle, 'dark')
      k.box(p(x, 0, .21), [4.05, w + .63, 1.72], 0x888b82, p.angle)
    }
    pier(0)
    for (let j = 0; j < 10; j++) {
      const x = 62 + 61 * j
      pier(x)
      warren(k, p, x, h, width - 1.18, girder, i === 1)
    }
    // The Ichon side uses shorter plate girders instead of through-trusses.
    intervals(672, p.len, 22.6, pier)
    if (i === 0) {
      cover(k, p, h, 0, width)
      commuter(k, p, h + .14, -2.19, -1, 0x3c6995, 21.4, 728)
    } else {
      approach(k, p, -1, width, h, 159)
      if (i === 1) approach(k, p, 1, width, h, 159)
    }
  })
  approach(k, aligned(2, 5), 1, 15.4, h, 159)
}

// Wonhyo's paired, variable-depth concrete boxes sweep down at each pier.
function wonhyo(k, b) {
  const p = frame(...b.axis), h = 17.25, w = b.width
  const clear = clearance(k, p, b.crossesAt - 68, b.crossesAt + 68)
  roadway(k, p, h, w, 0x989d99, 43, 0xd4e6f0)
  intervals(0, p.len, 100, (a, end) => {
    if (clear(a, 0, 4.9, 17)) {
      taper(k, p, a, 0, -.8, h - 5.66, 3.27, 8.37, 3.18, 9.56, 0xaca9a0)
      taper(k, p, a, 0, h - 7.32, h - 5.53, 3.28, 9.3, 3.73, 15.26, stone)
      k.box(p(a, 0, .35), [5.43, 11.53, 2.03], 0x81847e, p.angle)
    }
    for (const r of sides) {
      const yc = r * 4.07
      const side = (u, sign, bottom) => {
        const drop = 2.82 + 3.1 * Math.pow(Math.abs(u * 2 - 1), 2.36)
        return p(mix(a, end, u), yc + sign * (bottom ? 2.58 : 3.33), h - (bottom ? drop : .85))
      }
      for (let i = 0; i < 14; ++i) {
        const u = i / 14, v = (i + 1) / 14
        for (const sideDir of sides) {
          const A = side(u, sideDir, true), B = side(v, sideDir, true)
          k.face(A, B, side(v, sideDir, false), side(u, sideDir, false), i % 3 ? 0xb7b3a7 : 0xb3b0a7)
          wall(k, A, B, -.107, 0x94958e)
        }
        k.face(side(u, -1, true), side(u, 1, true), side(v, 1, true), side(v, -1, true), 0x93948c)
      }
    }
  })
  for (const end of sides) approach(k, p, end, w, h, 165)
}

function arterial(k, b) {
  const p = frame(...b.axis), mapo = b.id === 'mapo', archBridge = b.id === 'seogang'
  const width = b.width, h = mapo ? 15.9 : 17.6
  const clear = mapo ? clearance(k, p, b.crossesAt - 92, b.crossesAt + 92) : () => true
  const color = mapo ? 0x648883 : archBridge ? 0xa9ada5 : 0x768c94
  roadway(k, p, h, width, color, 48, mapo ? 0xd8edf2 : lamp, !archBridge)
  girders(k, p, h, width, 2.86, color, mapo ? p.x(k.at(b.crossesAt)) : null, mapo ? 9 : 5)
  const row = x => pierRow(k, p, x, h, width, 2.86, mapo ? 9 : 4, clear, mapo)
  if (archBridge) {
    const a = 1210
    intervals(0, a, 63, row)
    row(a)
    intervals(a + 150, p.len, 58, row)
    arch(k, p, a, 150, 0, h, 31.8, width - 1.82, 0xc75e45, 0xffb681, 'network')
  } else intervals(0, p.len, mapo ? 52.5 : 59, row)
  approach(k, p, -1, width, h, archBridge ? 96 : 161)
  approach(k, p, 1, width, h, 163)
}

// Sebitseom: map the actual outlines of all four floats. Each outline is
// star-shaped about its stored centre, so the deck fan stays inside the rim.
const floatLevel = 2.28
function pontoon(k, island) {
  const ring = island.ring, c = island.xy
  const v = (i, h, scale = 1) => [...between(c, ring[i % ring.length], scale), h]
  for (let i = 0; i < ring.length; ++i) {
    const j = i + 1, z = floatLevel
    k.face(v(i, z), v(j, z), [...c, z], null, 0xa79785)
    wall(k, v(i, -.4), v(j, -.4), z + .39, 0x535c60, 'dark')
    wall(k, v(i, .71, 1.003), v(j, .71, 1.003), .27, rubber)
    wall(k, v(i, z - .38, 1.004), v(j, z - .38, 1.004), .28, 0xbcc0bb)
    wall(k, v(i, z - .17, 1.006), v(j, z - .17, 1.006), .073, 0xffda94, 'light')
    wall(k, v(i, z, .981), v(i, z, .988), 1.04, steel)
    wall(k, v(i, z + .95, .985), v(j, z + .95, .985), .103, 0xdad9cc)
  }
  if (island.id !== 'yebit') return
  // The shore-facing outdoor stage across from Gavit.
  const p = oriented(c, .671)
  const zStage = offset => floatLevel + .36 + offset
  k.box(p(0, -3, zStage(0)), [27, 12, .78], 0x706d66, p.angle)
  for (let i = 0; i < 4; ++i) {
    k.box(p(0, 3.2 + i * .62, zStage(-i * .092)), [22, .74, .74 - i * .186], 0xae9a80, p.angle)
  }
  run(k, p, -11.7, 11.7, -5.6, zStage(6.2), 1.25, 11.67, rubber)
  run(k, p, -11.1, 11.1, -4.91, zStage(6.31), .15, 10.41, 0x385265, 'glass')
  run(k, p, -12.6, 12.6, -4.88, zStage(12.18), 3.42, .37, steel)
  wall(k, p(-11.9, -3.07, zStage(11.98)), p(11.9, -3.07, zStage(11.98)), .133, lamp, 'light')
}

function gallery(k, landmark) {
  const [major, minor, angle, floors, n, accent, glass, phase] = {
    gavit: [42.7, 22.1, 1.01, 4, 44, 0x9cd1e4, 0x709baa, .56],
    chavit: [25.4, 18.7, .647, 3, 36, 0xffc48f, 0x70909e, 2.57],
    solvit: [16.6, 11.7, .27, 2, 28, 0xd2b4df, 0x829eb0, 4.16]
  }[landmark.id]
  const p = oriented(landmark.xy, angle), z = floatLevel, h = landmark.height
  const top = a => h * (.935 + .065 * Math.sin(a + phase))
  function shell(a, u, offset = 0) {
    const bulge = .8 + .165 * Math.sin((u - .13) * 2.85)
    return p((major * bulge + offset) * Math.cos(a), (minor * bulge + offset) * Math.sin(a),
      z - .04 + u * top(a))
  }
  const roof = a => p(major * .56 * Math.cos(a), minor * .56 * Math.sin(a), z + h * .996)
  const pearl = 0xd1d6d3
  for (let i = 0; i < n; ++i) {
    const a = tau * i / n, b = tau * (i + 1) / n
    for (let j = 0; j < floors; ++j) {
      const u = j / floors, v = (j + 1) / floors
      k.facade(shell(a, u), shell(b, u), shell(b, v), shell(a, v), glass,
        { floor: h / floors, bay: 1.36, style: 0 })
      wall(k, shell(a, v, .09), shell(b, v, .09), -.39, pearl)
      wall(k, shell(a, v, .14), shell(b, v, .14), -.103, accent, 'light')
      if (i % 2 === 0) k.beam(shell(a, u, .12), shell(a, v, .12), .22, .21, pearl)
    }
    k.face(shell(a, 1), shell(b, 1), roof(b), roof(a), 0xaabbbe, 'metal')
    k.face(roof(a), roof(b), p(0, 0, z + h), null, 0x799ba4, 'glass')
    if (i % 2 === 0) k.beam(shell(a, 1), roof(a), .25, .25, pearl)
  }
  // Overlapping silver petals spring away from the inner glass drum.
  const petals = floors + 1
  for (let j = 0; j < petals; ++j) {
    const origin = tau * j / petals + phase
    const point = (u, t, off = 0) => {
      const angle = origin + tau / petals * (u * 1.17 + .137 * t)
      const envelope = Math.sin(Math.PI * u)
      const v = .08 + t * (.45 + .49 * envelope)
      return shell(angle, v, .49 + envelope * (.61 + .132 * minor * Math.sin(2.43 * t)) + off)
    }
    const steps = 10
    for (let i = 0; i < steps; i++) {
      const a = i / steps, b = (i + 1) / steps
      k.beam(point(a, 1), point(b, 1), .41, .41, pearl)
      k.face(point(a, 1), point(b, 1), point(b, .88), point(a, .88), 0xb2c1c2, 'metal')
      wall(k, point(a, .84, .06), point(b, .84, .06), .125, accent, 'light')
      for (let v = 0; v < 3; ++v) {
        const u0 = v / 3, u1 = (v + 1) / 3
        if (i % 2 === 0) k.beam(point(a, u0), point(a, u1), .202, .236, pearl)
        if (i % 2 === v % 2) {
          k.face(point(a, u0), point(b, u1), point(b, u1, .14), point(a, u0, .14), pearl, 'metal')
        }
      }
      if (i === steps - 1) k.beam(point(1, 0), point(1, 1), .27, .29, pearl)
    }
  }
}

function walks(k) {
  for (const island of k.data.islands) {
    if (['gavit', 'chavit', 'solvit', 'yebit'].includes(island.id)) pontoon(k, island)
  }
  for (const w of k.data.floatingWalks) {
    const [first, last, bank] = {
      sevit1: [0, 3, -1], sevit2: [0, 1, 0], sevit3: [0, 1, 0], sevit4: [1, 3, 0],
      sevit5: [2, 3, -1], sevit6: [2, 3, -1], sevit7: [0, 1, 1]
    }[w.id]
    const a = w.axis[first], b = w.axis[last]
    const p = frame(a, b)
    const near = (s, y, z) => {
      const f = bank === 0 ? 0 : bank < 0 ? 1 - s / p.len : s / p.len
      return p(s, y, z + mix(floatLevel, 4.31, f))
    }
    const width = w.id === 'sevit5' ? 5.48 : 3.69
    k.beam(near(-.79, 0, -.21), near(p.len + .79, 0, -.21), width, .42, 0xad9e85, 'stone')
    for (const y of [-width / 2, width / 2]) {
      wall(k, near(0, y, -.53), near(p.len, y, -.53), .45, 0x717c7e)
      wall(k, near(0, y, .97), near(p.len, y, .97), .09, lamp, 'light')
      intervals(0, p.len, 3.8, s => k.beam(near(s, y, -.36), near(s, y, 1.07), .13, .13, steel))
    }
  }
}

// The mountaintop and the tower have independent datums. Use the common
// mountain height, then the 135.7 m tower body and the 101 m antenna.
function namsan(k, landmark) {
  const base = 241, [x, y] = landmark.xy, at = h => [x, y, base + h]
  const ivory = 0xd9d8cf, optic = 0x5b7785, glow = 0xa9def0
  const drum = (a, b, r, s, col, kind = 'metal', n = 18) =>
    k.tube(at(a), at(b), r, col, n, s, kind)
  drum(-7, 8, 15.1, 13.3, 0xb1ada3, 'stone')
  drum(8, 100.5, 7.2, 5.8, ivory, 'stone')
  for (const z of [61, 74.5, 87]) {
    drum(z, z + .87, 7.57, 7.64, 0xa9afaa)
    drum(z + .87, z + 1.24, 7.63, 7.63, glow, 'light')
  }
  drum(97, 103, 6.04, 13.8, 0xc7c7bf)
  drum(103, 104.5, 14, 14, ivory)
  for (let i = 0; i < 5; ++i) {
    const z = 104.5 + i * 4.9, r = i < 3 ? 13.8 : 12.9
    drum(z, z + 3.32, r - .48, r, optic, 'glass')
    drum(z + 3.32, z + 4.44, r + .41, r + .41, ivory)
    drum(z + 4.44, z + 4.9, r + .43, r + .43, i === 3 ? lamp : glow, 'light')
  }
  drum(129, 132.7, 13.7, 8.3, ivory)
  drum(132.7, 135.7, 9.2, 8.9, shade)
  drum(135.7, 158.6, 5.1, 3.95, 0xd1d1ca)
  for (const z of [138, 146, 154]) drum(z, z + .83, 7.24, 7.24, 0x9da5a2)
  const length = (landmark.height - 158.6) / 10
  for (let j = 0; j < 10; ++j) {
    const a = 158.6 + j * length, c = j % 2 ? 0xc74a3a : ivory
    drum(a, a + length, 3.71 - j * .283, 3.45 - j * .283, c, 'metal', 9)
  }
  for (const h of [165, 189, 211, landmark.height - .96]) {
    const r = h > 220 ? 1.28 : 4.34 - .033 * (h - 165)
    drum(h, h + .96, r, r, 0xff6559, 'light', 8)
  }
}

function volume(k, p, x, y, width, depth, z, top, color, opts, roof = 0x919997) {
  const low = [[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v]) => p(x+width*u/2, y+depth*v/2, z))
  const high = low.map(q => lift(q, top - z))
  for (let i = 0; i < 4; ++i) {
    const j = (i + 1) % 4
    k.facade(low[i], low[j], high[j], high[i], color, opts)
  }
  k.face(...high, roof)
}

function nodeul(k, landmark, ground) {
  const p = oriented(landmark.xy, -.46), h = ground + landmark.height
  const brick = 0x9c614c
  volume(k, p, 0, 0, 68, 30, ground - .4, ground + 4.7, 0x6b7370, {style: 0, floor: 4.3, bay: 2.13})
  volume(k, p, 11, 0, 41, 28, ground + 4.7, h, brick, {style: 2, floor: 4.15, bay: 2.36})
  volume(k, p, -22, 2, 21, 24, ground + 4.7, h - 2.24, 0xaf8769, {style: 1, floor: 4.1, bay: 2.4})
  run(k, p, -36.87, 36.87, 0, ground + 4.73, 36.49, .52, 0xd7d3bb, 'stone')
  run(k, p, -10.09, 32, 0, h, 29.61, .54, 0x727369)
  for (const y of [-16.79, 16.79]) {
    wall(k, p(-36.2, y, ground + 5.78), p(36.2, y, ground + 5.78), .096, lamp, 'light')
    for (let i = -8; i <= 8; ++i) k.box(p(i * 4.13, y, ground + 2), [.38, .47, 5], 0x554841, p.angle)
  }
  for (let i = 0; i < 23; ++i) {
    const x = 1.81 * i - 9
    k.box(p(x, -14.25, h - 3.95), [.33, .69, 7.91], 0xb7805a, p.angle)
  }
  run(k, p, -30, -12.4, -13.42, ground + 5.31, 3.1, .84, 0x55704b, 'stone')
}

function finance(k, b, ground) {
  const ring = k.data.buildings[b.buildingIndex][1]
  const hotel = b.id === 'conrad'
  const colors = {conrad: 0x899696, ifc1: 0x7b9ba9, ifc2: 0x819daa, ifc3: 0x6d8f9f}
  const top = ground + b.height, bottom = ground - .48
  const tilt = b.id === 'ifc3' ? 12.4 : hotel ? 0 : 6.36
  const crown = ([x]) => top - clamp(.5 + (x - b.xy[0]) / 48, 0, 1) * tilt
  const vertex = (i, z, scale = 1) => [...between(b.xy, ring[i % ring.length], scale), z]
  for (let i = 0; i < ring.length; i++) {
    const j = i + 1
    const A = crown(ring[i]), B = crown(ring[j % ring.length])
    const a = vertex(i, bottom), other = vertex(j, bottom)
    const u = vertex(i, A), v = vertex(j, B)
    k.facade(a, other, v, u, colors[b.id], {floor: hotel ? 3.85 : 4.22, bay: hotel ? 2.5 : 1.96, style: hotel ? 1 : 0})
    k.face(u, v, [...b.xy, top - tilt * .5], null, 0x8e9c9f)
    k.beam(a, u, .91, .91, 0xc4ced0)
    k.beam(u, v, .8, .83, 0xd0d6d3)
    wall(k, vertex(i, A - 1.71, 1.008), vertex(j, B - 1.71, 1.008), .53, 0xd4eff3, 'light')
    if (hotel) {
      for (let z = ground + 10; z < top - 2; z += 12.4) {
        wall(k, vertex(i, z, 1.008), vertex(j, z, 1.008), 1.43, 0xc0bcb4)
      }
    }
  }
}

function tower63(k, b, ground) {
  const p = oriented(b.xy, .668), H = b.height
  const gold = 0xe2b971, bronze = 0xb48446
  // The bronze shaft flares into its base. The glass corners carry the
  // curves all the way around instead of stretching a single flat texture.
  const tiers = [[-.5, 21.6], [8, 20.55], [17, 18.32], [29, 16.39],
    [44, 14.95], [62, 14.34], [H - 12, 14.34], [H - 4, 14.77], [H, 14.92]]
  const profile = (z, w, r = 0) => {
    const X = 29.88 + r, Y = w + r
    return [[-X, -Y + 1.6],[-X, Y - 1.6],[-X + 1.86, Y],[X - 1.86, Y],
      [X, Y - 1.6],[X,-Y + 1.6],[X - 1.86,-Y],[-X + 1.86,-Y]].map(([x,y]) => p(x, y, ground + z))
  }
  for (let t = 1; t < tiers.length; t++) {
    const lo = profile(...tiers[t-1]), hi = profile(...tiers[t])
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      const color = i % 2 ? gold : i % 4 === 0 ? 0xc08f4a : 0xd3a85e
      k.facade(lo[i], lo[j], hi[j], hi[i], color, {style: 0, floor: 4.04, bay: 1.68})
      k.beam(lo[i], hi[i], .462, .471, gold)
      if (i % 4 === 2) {
        for (let s = 1; s < 10; ++s) {
          const A = between(lo[i], lo[j], s / 10), B = between(hi[i], hi[j], s / 10)
          k.beam(A, B, .29, .41, 0xe1b368)
        }
      }
      if (t + 1 === tiers.length) {
        k.face(hi[i], hi[j], p(0, 0, ground + H), null, 0xb8976a)
        wall(k, profile(H - 2.4, 14.85, .23)[i], profile(H - 2.4, 14.85, .23)[j], .68, lamp, 'light')
      }
    }
  }
  for (const r of sides) {
    volume(k, p, r * 30.59, 0, 3.23, 7.26, ground - .4, ground + H - 4.4, bronze,
      {style: 1, floor: 4.04, bay: 1.61}, gold)
    for (const y of [-3.71, 3.71]) k.box(p(r * 31.25, y, ground + H * .49), [2.11, .54, H * .98], gold, p.angle, 'metal')
  }
  for (const z of [61.5, 127.35, 193.88, H-13]) {
    const rim = profile(z, 14.34, .255)
    for (let j = 0; j < 8; ++j) wall(k, rim[j], rim[(j + 1) % 8], 1.68, bronze)
  }
}

function parc(k, b, ground) {
  const p = oriented(b.xy, -.9), H = b.height, top = ground + H
  const red = 0xc14130, bright = 0xdf5136
  const glass = {style: 0, bay: 1.86, floor: b.id === 'parc1' ? 4.26 : 4.13}
  volume(k, p, -4.5, 0, 44.9, 47.82, ground - .4, top - 8.35, 0x708a98, glass)
  volume(k, p, 24.2, 1.56, 13.64, 34.43, ground - .4, top - 12.1, 0x889fa5, glass)
  volume(k, p, -4.5, 0, 40.83, 43.7, top - 8.38, top - 1.4, 0x72828c, glass)
  // Eight vermilion megacolumns and the belt trusses read at a kilometre.
  for (let i = 0; i < 4; ++i) {
    const r = i < 2 ? 1 : -1
    const side = (x, depth, z) => i % 2
      ? p(-4.5 + r * (22.73 + depth), x * r, ground + z)
      : p(-4.5 + x * r, -r * (24.14 + depth), ground + z)
    const half = i % 2 ? 20.26 : 18.85
    for (const dir of sides) {
      const a = side(half * dir, .33, 0)
      k.box(lift(a, H * .5 - .11), [2.72, 2.87, H + .22], red, p.angle, 'metal')
      k.box(side(half * dir, 1.82, H * .506), [.55, .53, H * .981], bright, p.angle, 'metal')
    }
    for (let j = -3; j <= 3; ++j) {
      const v = j * half / 4
      k.beam(side(v, .14, .35), side(v, .14, H - 8.48), .39, .39, 0xaebabf)
    }
    for (const level of [.264, .529, .782, .973]) {
      const v = H * level, h = level > .96 ? H - v - .47 : 7.3
      for (const z of [v, v+h]) k.beam(side(-half, .87, z), side(half, .87, z), 1.34, 1.23, red)
      for (let j = 0; j < 6; ++j) {
        const u = j * half / 3 - half
        k.beam(side(u, .87, v + (j % 2 ? h : 0)), side(u + half / 3, .87, v + (j % 2 ? 0 : h)), .96, .97, bright)
      }
      wall(k, side(-half, 1.62, v + .51), side(half, 1.62, v + .51), .29, 0xffc092, 'light')
    }
  }
}

function landmarks(k) {
  for (const b of k.data.landmarks) {
    if (b.id === 'namsan') {
      namsan(k, b)
      continue
    }
    const ground = k.ground(b.buildingIndex)
    k.exclude(b.buildingIndex)
    if (b.id === '63') tower63(k, b, ground)
    else if (b.id === 'nodeul') nodeul(k, b, ground)
    else if (b.id === 'parc1' || b.id === 'parc2') parc(k, b, ground)
    else if (['gavit', 'chavit', 'solvit'].includes(b.id)) gallery(k, b)
    else finance(k, b, ground)
  }
}

export function buildCity(kit) {
  const draw = {
    banpo, dongjak, hangang, hangangRail: railBridges,
    wonhyo, hannam: arterial, mapo: arterial, seogang: arterial
  }
  for (const bridge of kit.data.bridges) draw[bridge.id](kit, bridge)
  walks(kit)
  landmarks(kit)
}
