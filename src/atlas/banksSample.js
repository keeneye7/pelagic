// SPDX-License-Identifier: MIT
// Sample the actual district bank triangles during scenery construction.
// ENH input in metres. The search index covers the 100 m route corridor.
// A missing triangle (including open water) returns null, never sea level.
const cache = new WeakMap()
const cell = x => Math.floor(x / 18)
const key = (i, j) => 65536*i + j

function insert(grid, id, index) {
  const bucket = grid.get(id)
  if (bucket) bucket.push(index)
  else grid.set(id, [index])
}

function surface(mesh) {
  const {position, verge} = mesh.attributes
  const v = position.array, m = verge.array, ids = mesh.index.array
  const grid = new Map()
  for (let t = 0; t < ids.length; t += 3) {
    const i = ids[t], j = ids[t + 1], k = ids[t + 2]
    if (Math.min(m[2*i], m[2*j], m[2*k]) > 142) continue
    const x = v[3*i], y = -v[3*i+2]
    const u = v[3*j], a = -v[3*j+2]
    const w = v[3*k], b = -v[3*k+2]
    const right = cell(Math.max(x,u,w)), top = cell(Math.max(y,a,b))
    for (let l = cell(Math.min(x,u,w)); l <= right; l++) {
      for (let h = cell(Math.min(y,a,b)); h <= top; h++) insert(grid, key(l,h), t)
    }
  }
  return function lookup(x, y, details) {
    const bucket = grid.get(key(cell(x),cell(y)))
    if (!bucket) return null
    for (let i = 0; i < bucket.length; i++) {
      const t = bucket[i], a = ids[t], b = ids[t+1], c = ids[t+2]
      const x0 = v[3*a], y0 = -v[3*a+2]
      const ux = v[3*b]-x0, uy = -v[3*b+2]-y0
      const vx = v[3*c]-x0, vy = -v[3*c+2]-y0
      const det = ux*vy-uy*vx
      if (Math.abs(det) < 1e-10) continue
      const s = ((x-x0)*vy - (y-y0)*vx)/det
      if (s < -1e-7 || s > 1.0000001) continue
      const f = ((y-y0)*ux - (x-x0)*uy)/det, r = 1-s-f
      if (f < -1e-7 || r < -1e-7) continue
      const z = r*v[3*a+1] + s*v[3*b+1] + f*v[3*c+1]
      if (!details) return z
      return [z, r*m[2*a] + s*m[2*b] + f*m[2*c],
        r*m[2*a+1] + s*m[2*b+1] + f*m[2*c+1]]
    }
    return null
  }
}

function indexTrees(root, trees) {
  const grid = new Map()
  const record = (x,n) => insert(grid, key(cell(x),cell(n)), [x,n])
  if (trees) {
    for (let i = 0; i < trees.length; i += 3) record(trees[i],trees[i+1])
  } else {
    for (const m of root.children) {
      if (!m.isInstancedMesh || !m.instanceColor || !m.material.map || !m.layers.isEnabled(4)) continue
      const v = m.instanceMatrix.array
      for (let i = 0; i < m.count; i++) record(v[16*i+12],-v[16*i+14])
    }
  }
  return grid
}

// After readBanks and woods call sampleBanks(kit). Before woods, pass the
// optional unmodified Float32Array of xyz triplets returned by readBanks.
export function sampleBanks(kit, trees) {
  const old = cache.get(kit)
  if (old?.indexed) return old.sampler
  const mesh = kit.root.children.find(o => o.geometry?.attributes?.verge)
  if (!mesh) throw Error('Bank geometry must be loaded before shoreline scenery')
  const lookup = old?.lookup ?? surface(mesh.geometry)
  const grid = indexTrees(kit.root, trees)
  const sampler = {
    ground: (east, north) => lookup(east, north, false),
    sample: (east, north) => lookup(east, north, true),
    clear(east, north, radius = 1) {
      const right = cell(east+radius), top = cell(north+radius), r2 = radius*radius
      for (let i = cell(east-radius); i <= right; i++) {
        for (let j = cell(north-radius); j <= top; j++) {
          const bucket = grid.get(key(i,j))
          if (!bucket) continue
          for (const [x,y] of bucket) if ((x-east)**2 + (y-north)**2 <= r2) return false
        }
      }
      return true
    }
  }
  cache.set(kit, {lookup, sampler, indexed:grid.size > 0 || trees != null})
  return sampler
}
