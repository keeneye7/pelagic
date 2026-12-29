// Geometry is in local east/north/height metres. Bridge axes run west to east.
const TAU = 2 * Math.PI
const ivory = 0xe1e2d8, steel = 0x657783, iron = 0x354750, ink = 0x243038
const warm = 0xffd699, ice = 0xb7e3ee, brass = 0xb39864, granite = 0x99958a
const mix = (a, b, t) => a + (b - a) * t
const point = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
const at = ([x, y], z) => [x, y, z]
const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0])
const polar = ([x, y], a, r, z) => [x + r * Math.cos(a), y + r * Math.sin(a), z]
const scale = (ring, origin, f) => ring.map(q => point(origin, q, f))
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
const edges = (ring, fn) => ring.forEach((a, i) => fn(a, ring[(i + 1) % ring.length], i))

function frame(origin, yaw) {
  const cs = Math.cos(yaw), sn = Math.sin(yaw)
  return (s, y, z) => [origin[0] + s * cs - y * sn, origin[1] + s * sn + y * cs, z]
}

function wall(k, a, b, lo, hi, color, kind = 'stone') {
  k.face(at(a, lo), at(b, lo), at(b, hi), at(a, hi), color, kind)
}

// Ear clipping also preserves the concave ends of the X-shaped footbridge.
function cap(k, ring, z, color, kind = 'stone') {
  const p = ring.slice()
  let area = 0
  edges(p, (a, b) => { area += a[0] * b[1] - b[0] * a[1] })
  if (area < 0) p.reverse()
  while (p.length >= 3) {
    const n = p.length
    const i = p.findIndex((b, j) => {
      const a = p[(j + n - 1) % n], c = p[(j + 1) % n]
      return cross(a, b, c) > 1e-6 && !p.some(r =>
        r !== a && r !== b && r !== c &&
        cross(a, b, r) >= 0 && cross(b, c, r) >= 0 && cross(c, a, r) >= 0)
    })
    if (i < 0) break
    k.face(at(p[(i + n - 1) % n], z), at(p[i], z), at(p[(i + 1) % n], z), null, color, kind)
    p.splice(i, 1)
  }
}

function shell(k, ring, lo, hi, color, opts, kind) {
  edges(ring, (a, b) => {
    if (opts) k.facade(at(a, lo), at(b, lo), at(b, hi), at(a, hi), color, opts)
    else wall(k, a, b, lo, hi, color, kind)
  })
}

function skirt(k, lower, upper, lo, hi, color, kind = 'metal') {
  edges(lower, (a, b, i) => k.face(at(a, lo), at(b, lo),
    at(upper[(i + 1) % lower.length], hi), at(upper[i], hi), color, kind))
}

function spire(k, xy, z, h) {
  k.tube(at(xy, z), at(xy, z + h - .4), .22, steel, 6, .11)
  k.tube(at(xy, z + h - .4), at(xy, z + h), .21, 0xff5942, 6, .16, 'light')
}

// Tower: three corner chords gradually blend into a circular cage at 315 m.
function skytree(k, lm) {
  const base = k.ground(lm.buildingIndex), centre = lm.xy
  const z = h => base + h
  const p = (theta, r, h) => polar(centre, theta, r, z(h))
  const post = (a, b, r, rt, color, n = 16, kind = 'metal') =>
    k.tube(at(centre, z(a)), at(centre, z(b)), r, color, n, rt, kind)

  const lattice = 0xd4dcdf, white = 0xe7edf0, cool = 0x9aaeb7
  const start = -1.44
  function joint(i, h) {
    const side = Math.floor(i / 4)
    const theta = start + TAU * side / 3
    const v = 68 / Math.sqrt(3)
    const bottom = point(p(theta, v, 0), p(theta + TAU / 3, v, 0), (i % 4) / 4)
    const r = h <= 315 ? 17.5 : mix(17.5, 9.4, (h - 315) / 179)
    const top = p(start + i * TAU / 12, r, h)
    return at(point(bottom, top, Math.min(1, (h / 315) ** .83)), z(h))
  }
  function cage(levels) {
    for (let j = 1; j < levels.length; j++) {
      const lo = levels[j - 1], hi = levels[j]
      for (let i = 0; i < 12; i++) {
        const a = joint(i, lo), b = joint(i + 1, lo), c = joint(i + 1, hi), d = joint(i, hi)
        const main = i % 4 === 0, upper = lo > 355
        if (main && !upper) k.tube(a, d, 1.13 - lo / 810, white, 7, 1.13 - hi / 810)
        else k.beam(a, d, upper ? .67 : .93, upper ? .77 : 1.06, lattice)
        const w = upper ? .53 : .79
        k.beam(c, d, w, w, j % 3 ? cool : white)
        if ((j + i) % 2) k.beam(b, d, w, w, lattice)
        else k.beam(a, c, w, w, white)
        if (main && lo < 315) {
          const x = point(centre, a, 1.037), y = point(centre, d, 1.037)
          k.beam(at(x, a[2]), at(y, d[2]), .61, .61, 0x84d6f3, 'light')
        }
      }
    }
  }
  post(8, 375, 4, 4, 0x647886)
  post(34, 316, 6.2, 5.1, 0x758b9b, 10)
  post(349, 493, 5.4, 4.5, 0x6b818d, 12)
  cage([9, 31, 51, 70, 90, 109, 127, 145, 163, 181, 199, 217, 235, 253, 271, 288, 303, 318])
  cage([350, 363, 377, 390, 403, 416, 429, 442, 456, 469, 481, 494])
  for (let i = 0; i < 3; i++) {
    const a = joint(i * 4, 32), b = joint(i * 4 + 4, 32), apex = joint(i * 4 + 2, 82)
    k.beam(a, apex, 1.75, 1.75, ivory)
    k.beam(b, apex, 1.75, 1.75, ivory)
    k.beam(p(i * TAU / 3, 6.1, 33), p(i * TAU / 3, 5.6, 313), .92, .92, 0x77bfd2, 'light')
  }

  // The flared skirts and dark glazing have different slopes on each deck.
  function deck(profile, ribs) {
    const n = 32
    for (let j = 1; j < profile.length; j++) {
      const [h0, r0] = profile[j - 1], [h, r, color, kind] = profile[j]
      for (let i = 0; i < n; i++) {
        const u = TAU * i / n, v = TAU * (i + 1) / n
        k.face(p(u, r0, h0), p(v, r0, h0), p(v, r, h), p(u, r, h), color, kind || 'metal')
      }
    }
    for (const [h0, r0, h1, r1, w] of ribs) {
      for (let i = 0; i < n; i++) {
        const a = TAU * i / n
        k.beam(p(a, r0, h0), p(a, r1, h1), w, w, lattice)
      }
    }
  }
  deck([[309, 16.9], [317, 19.2, cool], [331.8, 22, white], [336, 23, cool],
    [336.7, 23.4, ice, 'light'], [340.7, 24.6, 0x456576, 'glass'], [341.8, 25.1, ivory],
    [345.4, 26.6, 0x63889b, 'glass'], [346.2, 27.3, ivory], [350.7, 29.1, 0x436378, 'glass'],
    [351.35, 29.2, warm, 'light'], [354, 29.3, white], [355.4, 27.8, cool], [356, 15, steel]],
    [[316, 19.3, 336, 23.2, .44], [336.7, 23.5, 350.6, 29.3, .32]])
  deck([[428, 11.4], [439.4, 15.1, white], [443.5, 17.4, cool], [444.5, 18, white],
    [451.4, 18.1, 0x4c6b79, 'glass'], [452.9, 18.5, ivory], [454.3, 17.9, cool], [455, 9.8, steel]],
    [[443, 17.4, 452, 18.25, .35]])
  for (let i = 0; i < 38; i++) {
    const arc = t => p(.3 + TAU * t, 18.43, 444.7 + 6.5 * t)
    k.beam(arc(i / 38), arc((i + 1) / 38), .72, .76, ice, 'light')
  }
  // Stepped gain mast, equipment collars, obstruction lights.
  post(489, 495, 10.4, 9.5, white)
  post(495, 565, 6.4, 5.5, 0xa2b4bd)
  post(565, 615.5, 5.2, 4.25, white)
  post(615.5, 632.9, 3.65, 3.05, cool)
  for (let i = 0; i < 8; i++) {
    const theta = TAU * i / 8
    k.beam(p(theta, 6.9, 495), p(theta, 5.8, 565), 1.2, 1, white)
    if (i % 2 === 0) {
      for (const [rh, h] of [[29, 353], [18, 453], [9.6, 494]]) {
        const dot = p(theta, rh, h)
        k.tube(dot, at(dot, dot[2] + 1.15), .5, 0xff4937, 5, .5, 'light')
      }
    }
  }
  for (const [h, r] of [[496, 8.7], [511, 7.2], [527, 7.2], [541, 6.8], [555, 6.8], [566, 6.2], [583, 5.8], [598, 5.25], [616, 4.8]]) {
    post(h, h + 1.35, r, r, steel, 12)
  }
  post(632.9, lm.height, 2.7, 2.65, 0xfa5442, 8, 'light')
}


function pagoda(k, xy, base, roof) {
  const p = frame(xy, -.1)
  const vermilion = 0x9d4132, copper = 0x344949
  for (let i = 0; i < 5; i++) {
    const h = base + 11.1 + i * 5.43, r = 9.7 - .92 * i
    const box = (z, radius, depth, color) => k.box(p(0, 0, z), [radius * 2, radius * 2, depth], color, -.1)
    box(h + 2, r * .57, 4, vermilion)
    box(h + 1.5, r * .59, 1.8, 0x473532)
    box(h + 2.85, r * .68, .34, vermilion)
    for (let j = 0; j < 4; j++) {
      const a = j * TAU / 4 - .1, q = frame(xy, a)
      for (let f = -2; f <= 2; f++) {
        k.beam(q(r * .598, r * .275 * f, h + .5), q(r * .598, r * .275 * f, h + 3.1), .31, .33, vermilion)
      }
      // The corner of each eave turns up relative to the ridge midpoint.
      const eave = t => q(r, r * t, h + 3.5 + 1.3 * Math.pow(t, 4))
      for (let n = -3; n < 3; n++) {
        const u = n / 3, v = (n + 1) / 3
        const u1 = eave(u), v1 = eave(v), ht = h + (i === 4 ? 3.65 : 3.0)
        const inner = t => q(.67 * r, .67 * t * r, ht)
        const peak = t => q(.35 * r, .35 * r * t, h + 6.7)
        k.face(u1, v1, peak(v), peak(u), copper, 'metal')
        k.face(inner(u), inner(v), v1, u1, 0x622d26)
        k.beam(u1, v1, .19, .28, 0x697268)
      }
    }
  }
  k.tube(at(xy, base + 38.8), at(xy, roof), .58, brass, 7, .1)
  for (let i = 0; i < 9; i++) {
    const z = base + 39.9 + 1.05 * i
    k.tube(at(xy, z), at(xy, z + .3), 1.05 - i * .06, 0xba944d, 8, .76 - i * .05)
  }
}

function landmarks(k) {
  for (const lm of k.data.landmarks) {
    if (lm.id === 'skytree') {
      skytree(k, lm)
      continue
    }
    const xy = lm.xy, i = lm.buildingIndex
    const ring = lm.footprint || k.data.buildings[i][1]
    const floor = k.ground(i), base = floor - .35, top = floor + lm.height
    if (lm.treatment === 'replace') k.exclude(i)
    const band = (a, b, f, c, m) => shell(k, scale(ring, xy, f), a, b, c, null, m)
    const roof = (z, f, color) => cap(k, scale(ring, xy, f), z, color)
    switch (lm.id) {
      case 'east-tower': {
        const start = floor + lm.podiumHeight - .3
        shell(k, ring, start, top - 11, 0x91abb2, { floor: 4.4, bay: 1.9, style: 0 })
        for (const p of ring) k.beam(at(p, start), at(p, top - 10), .57, .57, 0xc0c5c4)
        for (const z of [start + 1, top - 26, top - 13]) band(z, z + 1.4, 1.01, ivory, 'metal')
        band(top - 11, top - 9.4, 1, 0xc1c3ba)
        roof(top - 9.4, 1, 0x7f8889)
        band(top - 9.4, top, .78, 0x98a5aa, 'metal')
        roof(top, .78, 0xa4aeb3)
        break
      }
      case 'sumida-hall': {
        // The stair-stepped office floor plate is mapped, including its fins.
        shell(k, ring, base, floor + 6, 0x98948a)
        edges(ring, (a, b, n) => {
          if ((n % 2) && distance(a, b) < 5) {
            wall(k, a, b, floor + 6, top - 5.8, 0xb9b6a7, 'stone')
          } else {
            k.facade(at(a, floor + 6), at(b, floor + 6), at(b, top - 5.8), at(a, top - 5.8),
              0x879dab, { floor: 4.2, bay: 1.52, style: 0 })
          }
          if (!(n % 2)) k.beam(at(a, floor + 5.9), at(a, top - 5.6), .28, .28, 0xd4cfc1)
        })
        for (const z of [floor + 6, top - 46, top - 14]) band(z, z + .86, 1.012, 0xd6d1bd)
        band(top - 5.8, top - 3.9, 1, 0xb8b4a8)
        roof(top - 3.9, 1, 0x757a7b)
        band(top - 3.9, top, .79, 0x858884)
        roof(top, .79, 0xb6b1a4)
        spire(k, xy, top, 13)
        break
      }
      case 'asahi-tower': {
        // Amber curtain wall, silver upper storeys. No sign or rooftop artwork.
        band(base, floor + 5.9, .98, 0x594f44)
        shell(k, ring, floor + 5.8, top - 15, 0xd6a04f, { style: 0, floor: 3.97, bay: 1.75 })
        for (let j = 0; j < 18; j++) {
          const z = floor + 6.05 + j * 3.97
          band(z, z + .38, 1.009, 0xd39b47, 'metal')
        }
        for (const p of ring) k.beam(at(p, floor + 5.85), at(p, top - 14.4), .29, .29, brass)
        band(top - 15, top - 1.2, 1, 0xdcdace, 'metal')
        for (let j = 0; j < 4; j++) {
          const z = top - 14.9 + 3.46 * j
          band(z, z + 1.02, 1.006, 0x838b89, 'glass')
        }
        band(top - 1.2, top, 1, ivory, 'metal')
        roof(top, 1, 0xb6b6ad)
        k.box(at(xy, top + 1.2), [15, 18, 2.4], 0x969d9e, -.18)
        break
      }
      case 'asahi-hall': {
        const inner = scale(ring, xy, .8)
        shell(k, inner, base, floor + 4.2, 0x242a2c)
        skirt(k, inner, ring, floor + 4.2, top - 2, 0x333b40, 'metal')
        for (let j = 0; j < 8; j++) {
          const h = floor + 5.2 + 3.37 * j
          band(h, h + .28, .816 + .025 * j, j === 6 ? warm : 0x555b55, j === 6 ? 'light' : 'metal')
        }
        band(top - 2, top, 1, 0x272d2e, 'metal')
        band(top - .8, top - .52, 1.011, 0xdeaf5e, 'light')
        roof(top, 1, 0x414540)
        // An original geometric sun screen above a small rooftop terrace.
        const p = frame(xy, .954)
        for (let j = -5; j <= 5; j++) {
          const h = 1.3 + 2.2 * Math.cos(j * .275)
          k.box(p(j * 2.2, 0, top + h / 2), [.61, 10.4, h], 0xc6944d, .954, 'metal')
        }
        break
      }
      case 'kokugikan': {
        const h = floor + lm.eavesHeight
        shell(k, ring, base, h - 4, 0xb2a899, { style: 1, bay: 3.3, floor: 4.2 })
        band(h - 4, h, 1.004, 0x494947)
        band(h - 1, h + .05, 1.012, 0x9d5141)
        const eaves = scale(ring, xy, 1.05), ridge = scale(ring, xy, .45)
        skirt(k, ring, eaves, h, h + .5, 0x5b5447)
        skirt(k, eaves, ridge, h + .5, top - 3.2, 0x467467)
        edges(eaves, (a, b, j) => {
          for (let n = 0; n < 5; n++) {
            const t = n / 5
            k.beam(at(point(a, b, t), h + .5), at(point(ridge[j], ridge[(j + 1) % ridge.length], t), top - 3.2),
              n === 0 ? .41 : .15, .28, 0x639187)
          }
        })
        band(top - 3.2, top - 1, .45, 0x464f4f)
        skirt(k, ridge, scale(ring, xy, .35), top - 1, top, 0x548078)
        roof(top, .35, 0x538173)
        break
      }
      case 'edo-museum': {
        const yaw = angle(ring[0], ring[1]), p = frame(xy, yaw)
        const stone = 0xb8afa5
        for (const x of [-49, 49]) {
          for (const side of [-1, 1]) {
            k.box(p(x, side * 18, floor + 11.3), [21, 16, 23.4], 0x998f88, yaw)
            k.beam(p(x, side * 18, floor + 14), p(x * 1.25, side * 24, floor + 25), 15, 12, stone, 'stone')
          }
        }
        cap(k, ring, floor + 21, 0x6a6765)
        band(floor + 21, top - 12, 1, stone)
        for (const z of [floor + 26, top - 17]) band(z, z + 1.8, 1.006, 0x555f64, 'glass')
        skirt(k, ring, scale(ring, xy, .88), top - 12, top, 0xb6ada2)
        roof(top, .88, granite)
        k.box(p(0, 0, floor + 2.2), [115, 58, 5.1], 0x8f867f, yaw)
        break
      }
      case 'asakusa-station': {
        shell(k, ring, base, top - 2.4, 0xd4c9b2, { style: 1, floor: 4.15, bay: 2.34 })
        band(top - 2.4, top, 1.003, 0xc7baa7)
        roof(top, 1.003, 0x817f74)
        const yaw = angle(ring[0], ring[1]), p = frame(ring[0], yaw)
        for (let j = 0; j < 23; j++) {
          k.box(p(1.8 + 5.84 * j, -.15, floor + 16), [.57, .56, 28], 0xe4dbcc, yaw)
        }
        for (const h of [6.2, 22.7, 29.4]) k.box(p(66.7, -.35, floor + h), [133.5, 1.25, .6], 0xb8ad9a, yaw)
        k.box(p(9, 8, top + 3.6), [13, 11.5, 7.4], 0xddd2bc, yaw)
        k.box(p(9, 8, top + 7.52), [14.3, 12.8, .6], 0xb8a888, yaw)
        k.box(p(9, 8, top + 8.8), [7, 7.5, 2], 0xe0d8c8, yaw)
        const clock = p(9, 2.14, top + 3.7)
        k.tube(p(9, 2.4, top + 3.7), clock, 2.18, ivory, 16, 2.18, 'light')
        k.beam(clock, p(10.1, 2.09, top + 4.32), .19, .19, ink)
        k.beam(clock, p(8.35, 2.1, top + 5.1), .16, .16, ink)
        k.label('浅 草 駅', p(9, -1.08, top - 4.2), [Math.sin(yaw), -Math.cos(yaw)], 11, 3.15, ivory, 0x645f54)
        break
      }
      case 'sensoji-pagoda': pagoda(k, xy, floor, top); break
    }
  }
}


function bridgeFrame(k, data) {
  const [a, b] = data.axis, yaw = angle(a, b), p = frame(a, yaw)
  const cs = Math.cos(yaw), sn = Math.sin(yaw), len = distance(a, b)
  const rail = data.id === 'tobu' || data.id === 'sobu'
  const half = data.width / 2
  const floor = rail ? (data.id === 'tobu' ? 10.65 : 10.3) : Math.max(9.15, data.deckZ + 1.18)
  const box = (x, y, z, l, w, h, c, kind = 'stone') => k.box(p(x, y, z), [l, w, h], c, yaw, kind)
  const local = q => [(q[0] - a[0]) * cs + (q[1] - a[1]) * sn, (q[1] - a[1]) * cs - (q[0] - a[0]) * sn]
  // Reserve the full skew crossing, including possible changes to the smoothed route.
  const path = []
  if (data.station >= 0) {
    for (let s = data.station - 85; s <= data.station + 85; s += 1.5) {
      if (s < 0 || s > k.route.length) continue
      const [x, y] = local(k.at(s))
      if (Math.abs(y) < half + 8) path.push(x)
    }
  }
  const clear = path.length ? [Math.min(...path) - 5.7, Math.max(...path) + 5.7] : [0, 0]
  const start = rail ? 0 : Math.min(-14, clear[0] - 9), end = rail ? len : len + 6
  const [p1, p2] = data.pierOffsets
  const spring = [Math.max(data.riverSpan[0] - 2.5, clear[1] + 1), p1, p2, data.riverSpan[1] + 2.5]
  return { k, data, yaw, p, box, floor, len, rail, half, start, end, clear, spring, c: data.color }
}

function stonePier(g, x, half, height, r = 1.95) {
  const { k, p, box } = g
  const stem = Math.max(.9, half - .74 * r)
  box(x, 0, height / 2 - .34, 1.8 * r, 2 * stem, height + .05, 0x958e83)
  box(x, 0, .32, r * 2.22, stem * 2, 1.04, 0x686b65)
  box(x, 0, height - .44, r * 2.28, stem * 2, .86, 0xb7aea1)
  for (const side of [-1, 1]) {
    const tip = (z, width, top, radius, color) =>
      k.tube(p(x, stem * side, z), p(x, stem * side, top), width, color, 9, radius, 'stone')
    tip(-.23, 1.13 * r, .82, 1.12 * r, 0x666963)
    tip(.82, 1.02 * r, height - .82, .88 * r, 0xa6a195)
    tip(height - .82, 1.12 * r, height, 1.16 * r, 0xc2b8a8)
    for (let j = 0; j < 4; j++) {
      const y = mix(-stem, stem, (j + .5) / 4)
      box(x + side * r * .92, y, height - 1.19, .15, 1.35, .87, 0x817d76)
    }
  }
}

function lamps(g, x, side, classic) {
  const { k, p, box, half, floor, c } = g
  const y = side * (half - .24), h = floor + (classic ? 4.32 : 5.5)
  const pole = classic ? 0x425048 : 0x748183
  box(x, y, floor + .69, .52, .55, 1.38, classic ? granite : c)
  k.tube(p(x, y, floor + 1.3), p(x, y, h), .126, pole, 6, .079)
  if (classic) {
    box(x, y, h - .09, .58, .54, .17, pole, 'metal')
    box(x, y, h + .38, .42, .4, .78, warm, 'light')
    k.tube(p(x, y, h + .78), p(x, y, h + 1.09), .48, 0x44564f, 4, .053)
    const gold = g.data.id === 'kuramae' ? c : brass
    box(x, y, h + .8, .65, .63, .11, gold, 'metal')
  } else {
    k.beam(p(x, y, h - .8), p(x, y - side * 1.45, h), .12, .11, pole)
    box(x, y - side * 1.72, h, .38, .84, .132, ice, 'light')
  }
}

function railings(g, side) {
  const { k, data, p, start, end, half, floor, c, rail } = g
  const y = side * (half - .09)
  const age = !['ryogoku', 'kototoi', 'shirahige'].includes(data.id)
  const n = Math.ceil((end - start) / (rail ? 4.6 : 3.05))
  const h = floor + (rail ? .93 : 1.14)
  for (let i = 0; i <= n; i++) {
    const x = mix(start, end, i / n)
    k.beam(p(x, y, floor + .1), p(x, y, h), .122, .14, c)
    if (i === n || rail) continue
    const d = (end - start) / n
    for (let m = 1; m < 6; m++) {
      const u = x + d * m / 6
      wall(k, p(u - .033, y), p(u + .033, y), floor + .22, h - .09, c, 'metal')
    }
    if (i % (age ? 8 : 11) === 4) lamps(g, x, side, age)
  }
  k.beam(p(start, y, h), p(end, y, h), .17, .12, rail ? steel : c)
  k.beam(p(start, y, h - .38), p(end, y, h - .38), .068, .08, c)
  k.beam(p(start, y, floor + .21), p(end, y, floor + .21), .26, .16, rail ? steel : c)
}

// The span directly over the bike is detailed from the underside out.
function deck(g) {
  const { k, data, p, box, start, end, half, floor, c, clear, rail } = g
  const span = end - start, mid = (start + end) / 2
  box(mid, 0, floor - .36, span, half * 2, .72, rail ? 0x66655f : 0x63686a, 'dark')
  const ribCount = rail ? 5 : 8
  for (let j = 0; j <= ribCount; j++) {
    const y = mix(-half + .47, half - .47, j / ribCount)
    const web = j === 0 || j === ribCount ? c : 0x505b5f
    box(mid, y, floor - 1.08, span, .19, .81, web, 'metal')
    box(mid, y, floor - 1.5, span, .56, .125, web, 'metal')
  }
  for (const side of [-1, 1]) {
    const y = side * (half - .075)
    box(mid, y, floor - .56, span, .19, 1.34, c, 'metal')
    box(mid, y, floor - 1.29, span, .47, .15, c, 'metal')
    box(mid, y, floor - .16, span, .54, .14, c, 'metal')
    box(mid, y + side * .102, floor - 1.1, span, .074, .07, 0x493d34, 'metal')
    if (!rail) {
      box(mid, side * (half - 1.18), floor + .08, span, 2.3, .17, 0x958f81)
      for (let x = start + 3; x < end - 4; x += 10) {
        wall(k, p(x, y + side * .105), p(x + 4.9, y + side * .105), floor - .9, floor - .785,
          data.id === 'komagata' ? ice : warm, 'light')
      }
    }
    for (let x = start + 1.5; x < end; x += 3.45) {
      wall(k, p(x - .066, y + side * .12), p(x + .066, y + side * .12), floor - 1.24, floor - .18, c, 'metal')
    }
    railings(g, side)
  }
  if (data.station < 0) return
  const lo = Math.max(start, clear[0] - 9), hi = Math.min(end, clear[1] + 9)
  for (let x = lo; x < hi; x += 3.25) {
    box(x, 0, floor - 1.18, .21, half * 2, 1.02, iron, 'metal')
    box(x, 0, floor - 1.705, .45, half * 2, .12, c, 'metal')
    if (x + 3.25 > end) continue
    for (let j = 0; j < ribCount; j++) {
      const a = mix(-half + .47, half - .47, j / ribCount)
      const b = mix(-half + .47, half - .47, (j + 1) / ribCount)
      const z = floor - 1.61
      k.beam(p(x, a, z), p(x + 3.25, b, z), .123, .106, c)
      if ((j % 2 === 0) !== (data.id === 'komagata')) k.beam(p(x, b, z), p(x + 3.25, a, z), .125, .096, steel)
    }
  }
  const crossX = (clear[0] + clear[1]) / 2
  for (const sign of [-1, 1]) {
    const x = Math.max(start + 1.23, crossX + sign * 3.2)
    k.tube(p(x, -half + .4, floor - 1.91), p(x, half - .4, floor - 1.91), .097, 0x555f5c, 6)
    if (!rail) {
      const y = sign * half * .48
      box(x, y, floor - 1.855, .46, 2.6, .21, 0x323639, 'metal')
      box(x, y, floor - 1.987, .33, 2.44, .079, warm, 'light')
    }
  }
  if (!rail) {
    const x = Math.max(start + 3, crossX + 4.9)
    const loc = p(x, -half - .356, floor - .667)
    box(x, -half - .272, floor - .667, 3.2, .135, .925, brass, 'metal')
    k.label(data.name, loc, [Math.sin(g.yaw), -Math.cos(g.yaw)], 3.08, .79, 0xf3d7a0, 0x344038)
  }
}

// A solid-web rib spans either below the roadway or through its plane.
function arch(g, from, to, foot, rise, options = {}) {
  const { k, p, half, floor, c } = g
  const n = options.steps || 16, span = to - from
  const z = t => foot + 4 * rise * t * (1 - t)
  const x = t => from + t * span
  const outer = half - (g.rail ? .9 : options.below ? .48 : 1.35)
  const depth = options.below ? .73 : options.braced ? .93 : 1.05
  for (const side of [-1, 1]) {
    const y = side * outer
    const arc = (i, dz = 0, dy = 0) => p(x(i / n), y + dy, z(i / n) + dz)
    for (let i = 0; i < n; i++) {
      k.beam(arc(i), arc(i + 1), .59, depth, c)
      k.beam(arc(i, depth * .48), arc(i + 1, depth * .48), .8, .11, c)
      if (!g.rail) {
        const offset = side * .309
        k.face(arc(i, -.15, offset), arc(i + 1, -.15, offset), arc(i + 1, -.03, offset), arc(i, -.03, offset),
          g.data.id === 'komagata' || options.braced ? ice : warm, 'light')
      }
      if (options.braced) {
        k.beam(arc(i, 1.84), arc(i + 1, 1.84), .61, .57, c)
        k.beam(arc(i, i % 2 ? 1.84 : 0), arc(i + 1, i % 2 ? 0 : 1.84), .33, .33, c)
      }
      if (i === 0) continue
      const delta = z(i / n) - floor
      if (delta > 1.07 || delta < -2.1) {
        const u = x(i / n), width = delta < 0 ? .28 : .16
        k.beam(p(u, y, floor - .45), arc(i), width, width * 1.29, c)
        if (options.braced) k.beam(arc(i), arc(i, 1.8), .24, .34, c)
      }
      if (side === 1 && delta > (g.rail ? 7.45 : 6.7) && i % 2 === 0 && !options.below) {
        const extra = options.braced ? 1.6 : 0
        k.beam(arc(i, extra), arc(i, extra, -2 * y), .4, .55, c)
        if (i + 2 < n && z((i + 2) / n) - floor > 7.35) {
          k.beam(arc(i, extra), arc(i + 2, extra, -2 * y), .255, .22, c)
        }
      }
    }
  }
}

function truss(g) {
  const { k, p, floor, c, half, len, spring } = g
  const xs = [0, spring[1], spring[2], len - 15]
  for (const side of [-1, 1]) {
    const y = side * (half - 1.06)
    const upper = [floor + 3.3, floor + 6.36, floor + 6.36, floor + 3.55]
    for (let j = 0; j < 3; j++) {
      const n = j === 1 ? 14 : 12
      const q = (i, top) => {
        const u = i / n
        const sag = j === 1 ? 1.43 * Math.sin(Math.PI * u) : 0
        return p(mix(xs[j], xs[j + 1], u), y, top ? mix(upper[j], upper[j + 1], u) - sag : floor - 1.19)
      }
      k.beam(q(0, false), q(n, false), .61, .87, c)
      for (let i = 0; i < n; i++) {
        k.beam(q(i, true), q(i + 1, true), .54, .57, c)
        k.beam(q(i, !(i % 2)), q(i + 1, i % 2), .39, .43, c)
        if (i % 2 === 0) k.beam(q(i, true), q(i, false), .24, .32, c)
      }
    }
  }
}


function promenade(k, ring, floor, deep, color, width) {
  cap(k, ring, floor, 0xbdb4a4)
  cap(k, ring, floor - deep, steel)
  shell(k, ring, floor - deep, floor, color, null, 'metal')
  edges(ring, (a, b) => {
    const n = Math.ceil(distance(a, b) / 3.6)
    if (Math.abs(distance(a, b) - width) < .48) return
    k.beam(at(a, floor + 1.15), at(b, floor + 1.15), .09, .11, iron)
    k.beam(at(a, floor + .75), at(b, floor + .75), .054, .055, color)
    k.beam(at(a, floor - deep * .66), at(b, floor - deep * .66), .091, .096, warm, 'light')
    for (let j = 0; j < n; j++) {
      const q = point(a, b, j / n)
      k.beam(at(q, floor), at(q, floor + 1.17), .108, .108, iron)
    }
  })
}

function sakura(g) {
  const { k, p, data, floor, c, box } = g
  promenade(k, data.footprint, floor, 1.17, c, 7.7)
  for (const x of data.pierOffsets) stonePier(g, x, 7.7, floor - 1.14, 1.87)
  // Continue each arm over the bike lane and land it behind the embankment.
  for (const arm of data.arms) {
    for (const west of [true, false]) {
      const q = arm[west ? 0 : arm.length - 1]
      const a = frame(q, g.yaw + (west ? Math.PI : 0))
      const end = west ? 37 : 28, width = west ? 7.65 : 7.4
      for (const [u, v, z0, z1] of [[-.67, 11, floor, floor], [11, end, floor, 3.28]]) {
        k.beam(a(u, 0, z0 - .52), a(v, 0, z1 - .52), width, 1, 0xafa799, 'stone')
        for (const side of [-1, 1]) {
          const y = side * (width / 2 - .06)
          k.beam(a(u, y, z0 + 1.17), a(v, y, z1 + 1.17), .1, .108, iron)
          k.beam(a(u, y, z0 - .64), a(v, y, z1 - .64), .1, .108, warm, 'light')
          const count = Math.ceil((v - u) / 3.45)
          for (let j = 1; j <= count; j++) {
            const t = j / count
            const x = mix(u, v, t), z = mix(z0, z1, t)
            k.beam(a(x, y, z), a(x, y, z + 1.17), .112, .11, iron)
          }
        }
      }
      k.box(a(12, 0, floor / 2 - .35), [2.6, width - .8, floor - .77], granite, g.yaw)
    }
  }
  for (const x of [51, 118]) {
    for (const side of [-1, 1]) {
      const y = side * 6.2
      box(x, y, floor + .31, 1.2, 1.2, .62, 0x7e7772)
      k.tube(p(x, y, floor + .6), p(x, y, floor + 4.9), .155, 0x655b51, 6, .078)
      for (const dir of [-1, 1]) {
        k.beam(p(x, y, floor + 3.5), p(x + dir, y, floor + 4.9), .09, .09, brass)
        box(x + dir, y, floor + 4.95, .41, .34, .31, warm, 'light')
      }
    }
  }
}

// Block courses, utility pipe and bronze lamp on the rider-facing pier.
function passage(g, x, sign, w) {
  const { k, p, box, floor, half, c } = g
  const a = x + sign * (w / 2 + .018), y = half - .36
  const colors = [0xa4a197, 0xaba89d, 0x969588, 0x99988f, 0x9d9a8c]
  const step = (floor - 3.95) / 8
  for (let j = 0; j < 8; j++) {
    const z = 1.73 + step * j
    let idx = j * 13 + Math.round(Math.abs(x))
    for (let u = -y - (j % 2) * .93; u < y - .04; u += 1.86) {
      const lo = Math.max(u, -y) + .016, hi = Math.min(y, u + 1.86) - .016
      if (hi <= lo) continue
      wall(k, p(a, lo), p(a, hi), z, z + step - .033, colors[(idx + 1) % colors.length])
      idx += (j + 3) % 2 ? 3 : 2
    }
  }
  box(a, 0, 2.02, .31, y * 2, .34, 0x777874)
  box(a, 0, floor - 2.34, .23, y * 2, .16, 0xb9b6a7)
  const hi = floor - 2.16
  for (const side of [-1, 1]) {
    const u = side * (y - .53)
    box(a + sign * .06, u, (hi + 1.75) * .5, .23, .94, hi - 1.75, 0x86847b)
    for (const level of [2.35, 3.36, 4.4, 5.4, 6.47]) {
      box(a + sign * .08, u, level, .245, 1.06, .083, 0x79766e)
    }
    const f = a + sign * .17
    k.tube(p(f, u - side * .88, 1.77), p(f, u - side * .88, floor - 2.27), .087, iron, 8)
    for (const level of [2.82, 4.79, 6.42]) box(f, u - side * .88, level, .27, .32, .071, brass, 'metal')
    const lamp = u * .48
    box(f, lamp, 4.75, .25, .58, 1.39, ink, 'metal')
    box(f + sign * .14, lamp, 4.76, .14, .43, 1.12, 0xffd79e, 'light')
    for (const level of [4.37, 4.77, 5.16]) box(f + sign * .21, lamp, level, .11, .53, .051, c, 'metal')
  }
  // A few cast gussets and bolt heads under the outer edge catch direct sun.
  for (let j = -2; j <= 2; j++) {
    const u = j * y * .32
    const face = (offset, level) => p(a + sign * offset, u, floor - level)
    k.face(face(.21, 2.24), face(1.02, 1.66), face(1.02, 1.47), face(.21, 1.44), c, 'metal')
    k.beam(face(.18, 2.27), face(1.05, 1.7), .18, .078, c)
    k.tube(p(a + sign * .45, u - .042, floor - 1.84), p(a + sign * .45, u + .042, floor - 1.84),
      .067, steel, 5)
  }
}


function bridge(k, data) {
  const g = bridgeFrame(k, data)
  const { p, box, floor, c, start, end, half, rail, clear, spring: [a, b, d, e] } = g
  if (data.id === 'sakura') return sakura(g)
  deck(g)
  for (const x of [b, d]) stonePier(g, x, half, floor - 1.39, rail ? 1.71 : 2.07)
  if (data.id === 'kototoi') {
    for (const x of [44.6, 245.1, 319]) stonePier(g, x, half - .72, floor - 1.45)
  }
  const masonry = data.id === 'umaya' || data.id === 'komagata'
  for (const x of [a, e]) {
    if (x > clear[0] && x < clear[1]) continue
    box(x, 0, floor / 2 - .91, 3.4, half * 2 - .54, floor - 1.09, 0x777267)
    box(x, 0, floor - 1.8, 4.15, half * 2, .85, 0xb1ab9d)
    if (masonry) {
      for (const side of [-1, 1]) {
        const y = side * (half - .22)
        box(x, y, floor + 1.4, 1.45, 1.33, 2.8, granite)
        box(x, y, floor + 2.83, 1.65, 1.47, .25, 0xc7bfb0)
        box(x, y, floor + 3.39, .85, .76, .96, warm, 'light')
        box(x, y, floor + 3.96, 1.25, 1.12, .2, iron, 'metal')
      }
    }
  }
  if (!rail) {
    for (const x of [start + 1.9, end - 1.9]) box(x, 0, floor / 2 - .7, 4, half * 2, floor - .91, granite)
  }
  if (data.station > 0) {
    passage(g, a, -1, 3.4)
    if (!rail && clear[0] - start < 24) passage(g, start + 1.9, 1, 4)
  }
  const low = (l, r) => arch(g, l, r, 2.88, floor - 4.98, { below: true, steps: 13 })
  switch (data.id) {
    case 'kuramae':
    case 'azuma':
      low(a, b)
      low(b, d)
      low(d, e)
      break
    case 'umaya':
      arch(g, a, b, floor + .06, 7.55)
      arch(g, b, d, floor + .06, 9.24)
      arch(g, d, e, floor + .06, 7.55)
      break
    case 'komagata':
      low(a, b)
      arch(g, b, d, floor - 4.2, 14.3, { steps: 22 })
      low(d, e)
      break
    case 'shirahige':
      arch(g, b, d, floor - .5, 11.58, { steps: 24, braced: true })
      break
    case 'sobu':
      arch(g, b, d, floor + .07, 13.35, { steps: 24 })
      break
    case 'tobu': {
      truss(g)
      promenade(k, data.walkway.footprint, 8.2, .66, 0x7d8789, 4.4)
      for (let x = 21; x < 160; x += 10) {
        k.beam(p(x, -4.8, floor - 1.5), p(x, -8.88, 7.64), .29, .31, steel)
        k.beam(p(x, -4.51, 7.47), p(x, -8.88, 7.47), .38, .34, iron)
      }
      break
    }
    default:
      for (const side of [-1, 1]) {
        const y = side * (half - .66)
        for (const x of [b, d]) {
          for (const sign of [-1, 1]) {
            k.face(p(x, y, floor - 3.1), p(x + sign * 13, y, floor - 1.4), p(x, y, floor - 1.42), null, c, 'metal')
          }
        }
      }
  }
  return g
}


function distanceToAxis(q, [a, b]) {
  const x = b[0] - a[0], y = b[1] - a[1]
  const t = ((q[0] - a[0]) * x + (q[1] - a[1]) * y) / (x * x + y * y)
  return distance(q, point(a, b, Math.max(0, Math.min(1, t))))
}

// Keep the elevated expressway on the opposite bank. Its profile clears
// both railway approaches and uses an extra span at each crossing.
function mukojima(k) {
  const { axis, width } = k.data.viaduct
  const w = width / 2
  const hits = k.data.bridges.map(b => {
    const [a, c] = b.axis
    return { axis: [point(a, c, -.4), point(a, c, 1.45)], margin: b.width / 2 + 8 }
  })
  const rows = axis.map((q, i) => {
    const yaw = angle(axis[Math.max(i - 1, 0)], axis[Math.min(i + 1, axis.length - 1)])
    const p = frame(q, yaw)
    const rise = (y, r) => Math.exp(-(((q[1] - y) / r) ** 2))
    const deck = 17.35 + 3.34 * rise(-1525, 150) + 3.93 * rise(180, 171) + .48 * Math.sin(q[1] / 210)
    return { q, yaw, p, deck, vertex: (y, h) => p(0, y, deck + h) }
  })
  let lastColumn = -3
  for (let i = 0; i < rows.length - 1; i++) {
    const { q, yaw, p, deck, vertex: a } = rows[i]
    const b = rows[i + 1].vertex
    const strip = (y, z, u, h, color, kind) => k.face(a(y, z), b(y, z), b(u, h), a(u, h), color, kind)
    strip(-w, 0, w, 0, 0x646560, 'dark')
    strip(-w, -.75, w, -.75, 0x676d6b)
    for (const side of [-1, 1]) {
      const y = side * w
      strip(y, -.75, y, 1.06, 0xbdbcb2)
      strip(y, 1.06, y - side * .36, 1.06, 0x8b9798)
      strip(y - side * .36, 1.06, y - side * .36, 0, 0x8b9394)
      const girder = side * (w - 2.28)
      strip(girder, -.75, girder, -2.14, 0x547373, 'metal')
      strip(girder, -2.14, girder - side * 2.38, -2.14, 0x3f5050, 'metal')
      strip(girder - side * 2.38, -2.14, girder - side * 2.38, -.75, 0x445e61, 'metal')
      if (side === 1) {
        strip(y + .025, -.33, y + .025, -.2, 0xc2d3c6, 'metal')
        strip(y + .025, .86, y + .025, .935, iron, 'metal')
        if (i % 5 === 0) strip(y + .03, -.62, y + .03, -.57, warm, 'light')
      }
    }
    if (i % 16 >= 10) {
      // Short stretches of reflective sound fencing break up the parapet.
      strip(w - .17, 1.04, w - .17, 2.48, 0x899d9d, 'glass')
      strip(w - .16, 2.48, w - .16, 2.6, 0xcbd1ce, 'metal')
      for (let j = 0; j < 7; j++) {
        const v = point(a(w, 1.06), b(w, 1.06), j / 7)
        const z = mix(deck, rows[i + 1].deck, j / 7)
        k.beam(at(v, z + 1.06), at(v, z + 2.57), .078, .092, steel)
      }
    }
    if (i % 2 === 1) {
      const y = w - .61
      k.beam(p(0, y, deck + .66), p(0, y, deck + 5.71), .12, .133, steel)
      k.beam(p(0, y, deck + 5.56), p(0, y - 1.91, deck + 6.45), .137, .14, steel)
      k.box(p(0, y - 2.25, deck + 6.44), [.38, .93, .13], ice, yaw, 'light')
    }
    if (i - lastColumn < 2 || hits.some(s => distanceToAxis(q, s.axis) < s.margin)) continue
    lastColumn = i
    const h = deck - 2.22
    k.box(p(0, 0, h / 2), [2.84, 3.44, h], 0xa19e96, yaw)
    k.box(p(0, 0, 2.4), [3.26, 3.84, 3.1], 0x838782, yaw)
    k.box(p(0, 0, h - .76), [3.12, 14.97, 1.49], 0xc1baad, yaw)
    for (const side of [-1, 1]) {
      k.beam(p(0, side * .7, h - 4.15), p(0, side * 5.6, h - 1.3), 2.62, 1.56, 0xadaaa0, 'stone')
      k.box(p(0, side * 5.33, h + .13), [2.21, 2, .5], iron, yaw, 'metal')
    }
  }
}


function railPath(g) {
  const [west, east] = g.data.axis
  const tobu = g.data.id === 'tobu'
  // Curved approaches respect the mapped west station and eastern canal.
  const approach = tobu
    ? [[-169, 184], [-141, 224], [-116, 260], [-94, 282], [-68, 296], [-37, 300], [-14, 298], [4, 293.4]]
    : [[-1219, -1414], [-1130, -1422], [-1097, -1427], [-1036, -1440]]
  const exit = tobu
    ? [[202, 157], [248, 145], [337, 117], [520, 52], [650, 14], [735, 1], [800, 2], [900, 5]]
    : [[-792, -1546], [-742, -1554], [-639, -1564], [-551, -1574]]
  const controls = [...approach, west, east, ...exit]
  const dir = controls.map((p, i) => p === west || p === east
    ? g.yaw
    : angle(controls[Math.max(0, i - 1)], controls[Math.min(i + 1, controls.length - 1)]))
  const samples = []
  let crossing
  for (let i = 0; i < controls.length - 1; i++) {
    const a = controls[i], b = controls[i + 1], d = distance(a, b)
    const n = Math.ceil(d / (i < approach.length && tobu ? 6.5 : 14))
    const u = polar(a, dir[i], d / 3), v = polar(b, dir[i + 1], -d / 3)
    for (let j = 0; j < n; j++) {
      const t = j / n
      const xy = point(point(point(a, u, t), point(u, v, t), t), point(point(u, v, t), point(v, b, t), t), t)
      const prev = samples[samples.length - 1]
      const s = prev ? prev.s + distance(prev.xy, xy) : 0
      if (a === west && j === 0) crossing = s
      samples.push({ xy, s, bridge: a === west })
    }
  }
  const last = samples[samples.length - 1], stop = controls[controls.length - 1]
  const length = last.s + distance(stop, last.xy)
  samples.push({ xy: stop, s: length, bridge: false })
  samples.forEach((row, i) => {
    row.yaw = angle(samples[Math.max(0, i - 1)].xy, samples[Math.min(i + 1, samples.length - 1)].xy)
    row.p = frame(row.xy, row.yaw)
  })
  return { samples, length, crossing }
}

function clearApproaches(k, track) {
  const xs = track.samples.map(q => q.xy[0]), ys = track.samples.map(q => q.xy[1])
  const l = Math.min(...xs) - 7, r = Math.max(...xs) + 7, b = Math.min(...ys) - 7, t = Math.max(...ys) + 7
  const segments = track.samples.slice(0, -1).map((q, i) => [q.xy, track.samples[i + 1].xy])
  k.data.buildings.forEach(([h, poly], i) => {
    if (h > 18 || !poly.some(q => q[0] >= l && q[0] <= r && q[1] >= b && q[1] <= t)) return
    if (poly.some(q => segments.some(pair => distanceToAxis(q, pair) < 5.65))) k.exclude(i)
  })
}

function commuter(k, lead) {
  const dir = lead ? 1 : -1
  const body = 0xddd8c7, roof = 0xa7aaab, marine = 0x286677
  const box = (x, y, z, l, w, h, color, kind = 'metal') => k.box([x, y, z], [l, w, h], color, 0, kind)
  box(0, 0, 2.48, 18.51, 2.81, 2.87, body)
  box(0, 0, 1.04, 18.65, 2.73, .25, steel)
  box(0, 0, 4.03, 18.16, 2.56, .29, roof)
  box(-dir * 9.43, 0, 2.48, .45, 1.94, 2.62, ink, 'dark')
  for (const x of [-6.38, 6.38]) {
    box(x, 0, .81, 3.2, 1.95, .42, iron)
    box(x * .67, 0, 4.32, 3.35, 1.76, .37, steel)
    for (const shift of [-.91, .91]) {
      k.tube([x + shift, -.74, .57], [x + shift, .74, .57], .39, ink, 9, .39)
    }
  }
  box(0, 0, .76, 6.04, 1.76, .58, 0x525857)
  for (const side of [-1, 1]) {
    const y = side * 1.412
    box(0, y, 1.74, 18.5, .035, .34, marine)
    box(0, y, 1.98, 18.5, .04, .074, 0xdd8d3d)
    box(0, y, 3.75, 18.44, .036, .085, marine)
    for (let d = 0; d < 4; d++) {
      const x = (d - 1.5) * 4.44
      box(x, y, 2.45, 1.4, .064, 2.57, 0xb7bbba)
      for (const dx of [-.33, .33]) {
        box(x + dx, y * 1.032, 2.84, .47, .032, .98, 0x304450, 'glass')
      }
      box(x, y * 1.036, 2.44, .036, .022, 2.54, iron)
    }
    for (const x of [-8.15, -4.44, 0, 4.44, 8.15]) {
      const len = Math.abs(x) > 7 ? 1.16 : 2.48
      box(x, y * 1.013, 2.83, len + .15, .05, 1.31, 0x2b3a43)
      box(x, y * 1.037, 2.83, len, .045, 1.18, 0x526670, 'glass')
      box(x, y * 1.054, 3.33, len, .019, .069, warm, 'light')
      if (len > 2) box(x, y * 1.055, 2.83, .07, .025, 1.2, iron)
    }
    box(9.39 * dir, side * .92, 1.69, .14, .28, .24, lead ? ivory : 0xff5f41, 'light')
  }
  box(dir * 9.28, 0, 2.93, .22, 2.57, 1.55, 0x283943, 'glass')
  box(dir * 9.33, 0, 1.98, .21, 2.56, .25, marine)
  box(dir * 9.42, 0, 3.47, .08, .83, .24, 0xe1bb74, 'light')
  if (lead) {
    k.beam([-2.35, 0, 4.19], [-1.08, 0, 4.93], .077, .084, ink)
    k.beam([-1.08, 0, 4.93], [-2.15, 0, 5.57], .073, .075, ink)
    box(-2.15, 0, 5.59, .17, 1.77, .1, iron)
  }
}

function animateRail(g, track) {
  const { samples, length, crossing } = track
  function sample(s) {
    let i = 0, j = samples.length - 1
    while (j - i > 1) {
      const m = (i + j) >> 1
      if (s < samples[m].s) j = m
      else i = m
    }
    const a = samples[i], b = samples[j], f = (s - a.s) / (b.s - a.s)
    return point(a.p(0, -2.1), b.p(0, -2.1), f)
  }
  // The pair resets inside the two station blocks. Sample front and rear
  // bogies independently so the car bodies chord the Asakusa entry curve.
  for (const dir of [-1, 1]) {
    g.k.mover(local => commuter(local, dir > 0), t => {
      const s = 26 + ((crossing + g.len * .5 - 26 + t * 14.8) % (length - 52)) + dir * 9.63
      const a = sample(s - 6.38), b = sample(s + 6.38)
      const q = point(a, b, .5)
      return [q[0], q[1], g.floor, angle(a, b)]
    }, (length - 52) / 14.8)
  }
}

function railway(g) {
  const { k, floor, len, data } = g
  const track = railPath(g)
  clearApproaches(k, track)
  const { samples, crossing } = track
  let lastPier = -40, lastPortal = -40
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i], b = samples[i + 1], span = b.s - a.s
    const side = (y, dz, width, depth, color, kind) =>
      k.beam(a.p(0, y, floor + dz), b.p(0, y, floor + dz), width, depth, color, kind)
    if (!a.bridge) {
      k.face(a.p(0, -5.52, floor), b.p(0, -5.52, floor), b.p(0, 5.52, floor), a.p(0, 5.52, floor), 0x70706c, 'dark')
      k.face(a.p(0, -5.52, floor - 1.4), b.p(0, -5.52, floor - 1.4),
        b.p(0, 5.52, floor - 1.4), a.p(0, 5.52, floor - 1.4), steel, 'metal')
      for (const y of [-5.52, 5.52]) {
        wall(k, a.p(0, y), b.p(0, y), floor - 1.4, floor + .52, 0x8b9491)
        side(y, .58, .26, .18, ivory)
      }
      if (a.s - lastPier > 26 && (a.s < crossing - 13 || a.s > crossing + len + 11)) {
        lastPier = a.s
        k.box(a.p(0, 0, floor / 2 - .87), [2.7, 3.6, floor - 1.37], granite, a.yaw)
        k.box(a.p(0, 0, floor - 1.92), [3.35, 10.6, 1.31], 0xa69d91, a.yaw)
      }
    }
    for (const y of [-2.1, 2.1]) {
      for (const offset of [-.535, .535]) side(y + offset, .128, .107, .151, 0x9a948c)
      side(y, 5.65, .043, .043, ink)
      side(y, 6.12, .028, .03, iron)
      if (a.bridge) {
        const n = Math.ceil(span / .93)
        for (let j = 0; j < n; j++) {
          const x = (j + .5) * span / n
          k.face(a.p(x - .11, y - 1.17, floor + .043), a.p(x + .11, y - 1.17, floor + .043),
            a.p(x + .11, y + 1.17, floor + .043), a.p(x - .11, y + 1.17, floor + .043), 0x494941, 'dark')
        }
      }
    }
    if (a.s - lastPortal > 27) {
      lastPortal = a.s
      for (const y of [-4.17, 4.17]) {
        k.beam(a.p(0, y, floor), a.p(0, y, floor + 6.72), .16, .21, steel)
        k.beam(a.p(0, y, floor + 5.52), a.p(0, y * .69, floor + 6.52), .092, .103, steel)
        k.beam(a.p(0, y * .5, floor + 6.54), a.p(0, y * .5, floor + 5.65), .048, .063, ink)
      }
      k.beam(a.p(0, -4.2, floor + 6.57), a.p(0, 4.2, floor + 6.57), .21, .28, steel)
    }
  }
  if (data.id === 'tobu') animateRail(g, track)
}

export function buildCity(kit) {
  landmarks(kit)
  mukojima(kit)
  for (const crossing of kit.data.bridges) {
    const g = bridge(kit, crossing)
    if (g?.rail) railway(g)
  }
}
