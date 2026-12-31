// The graph follows the same smoothed centreline used for resistance and
// steering. Sample in one Node process offline, never while selecting a route.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { AtlasRoute } from '../../../src/atlas/route.js'

for (const file of readdirSync('release/db/stages').sort()) {
  if (!file.endsWith('.json')) continue
  const data = JSON.parse(readFileSync('release/db/stages/' + file, 'utf8'))
  const route = new AtlasRoute(data, [0])
  const count = Math.min(145, Math.max(76, Math.ceil(route.length / 183)))
  const distances = new Set([0, route.length])
  for (let i=1; i<count; i++) distances.add(Math.round(i * route.length / count))

  // Preserve short climbs and switchbacks that fall between preview samples.
  let high = -Infinity, low = Infinity, uphill = -Infinity, downhill = Infinity, bend = 0
  let top, foot, steep, descent, corner
  for (let s=0; s<=route.length; s++) {
    const r = route.sample(s, true, true)
    if (r.altitude > high) { high = r.altitude; top = s }
    if (r.altitude < low) { low = r.altitude; foot = s }
    if (r.grade > uphill) { uphill = r.grade; steep = s }
    if (r.grade < downhill) { downhill = r.grade; descent = s }
    if (Math.abs(r.curvature) >= bend) { bend = Math.abs(r.curvature); corner = s }
  }
  for (const s of [top, foot, steep, descent, corner]) distances.add(s)
  const dataPoints = [...distances].sort((a,b) => a-b).map(s => {
    const r = route.sample(s, true, true)
    return [s, r.x, -r.z, r.altitude, r.grade]
  })
  writeFileSync('work/preview-' + data.id + '.json', JSON.stringify({
    dataPoints, maxGrade: +uphill.toFixed(3), minGrade: +downhill.toFixed(3),
    maxBend: +bend.toFixed(6), length: route.length
  }))
}
