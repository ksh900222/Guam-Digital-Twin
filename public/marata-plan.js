// Local survey fit, not measured lengths. Chainage runs out of the hotel.
// Both the walking surface and the vehicle tracks use these same sections.
import { drive, section, south, station } from './route14-plan.js'
import { approachViews } from './approach-plan.js'

function sections(knots) {
  const rows = []
  let s = 0
  for (let i = 1; i < knots.length; i++) {
    const a = knots[i - 2] || knots[i - 1],
      b = knots[i - 1],
      c = knots[i],
      d = knots[i + 1] || c
    const n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.6)
    for (let j = i === 1 ? 0 : 1; j <= n; j++) {
      const t = j / n
      const [x, z, h] = b.map(
        (v, k) =>
          v +
          0.5 *
            t *
            (c[k] - a[k] + t * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + t * (3 * v - 3 * c[k] + d[k] - a[k]))),
      )
      const prev = rows.at(-1)
      if (prev) s += Math.hypot(x - prev.x, z - prev.z)
      rows.push({ x, z, h, s })
    }
  }
  for (const [i, r] of rows.entries()) {
    const a = rows[i - 1] || r,
      b = rows[i + 1] || r
    r.yaw = Math.atan2(b.x - a.x, b.z - a.z)
    r.at = (d) => [r.x + d * Math.cos(r.yaw), r.z - d * Math.sin(r.yaw)]
  }
  return rows
}
const entry = (d) => [...station(south, d, 202), section(south, 202)[1] - 0.08]
const fork = [251, 181, 3.79]
const hyatt = drive.rows[8]
const tie = (d) => [...hyatt.xy(-hyatt.half - d), hyatt.h + (d > 0 ? 0.092 : 0.003)]
export const marata = sections([
  [157, 98, 4.248],
  [165, 103, 4.25],
  [178, 115, 4.18],
  [205, 139, 4.04],
  [230, 162, 3.9],
  fork,
  [261, 187.5, 3.74],
  [270, 187.7, 3.71],
  entry(-23),
  entry(-14.8),
])
export const spur = sections([fork, [264, 196, 3.72], [274, 210, 3.7], tie(12), tie(4), tie(0)])
export const junction = marata.find((r) => r.x === fork[0])

// Match the raised sections in the walkable surface to the visible kerbs.
export function hasKerb(rows, side, s) {
  return rows === marata
    ? s > (side > 0 ? 19 : 9) && (side > 0 || s < junction.s - 2 || s > junction.s + 23)
    : s > (side < 0 ? 1 : 23) && s < rows.at(-1).s - 7
}

// A few coarse bins bound the nearest-segment search even for terrain cuts.
const bins = new Map()
const cell = (x, z) => Math.floor(x / 16) * 64 + Math.floor(z / 16)
for (const rows of [marata, spur])
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i],
      dx = b.x - a.x,
      dz = b.z - a.z
    const id = cell(a.x, a.z)
    for (let x = -1; x <= 1; x++)
      for (let z = -1; z <= 1; z++) {
        const key = id + x * 64 + z
        if (!bins.has(key)) bins.set(key, [])
        bins.get(key).push({ a, b, dx, dz, rows })
      }
  }
export function marataFloor(x, z, margin = 0) {
  if (x < 155 - margin || x > 298 + margin || z < 94 - margin || z > 244 + margin) return
  const list = bins.get(cell(x, z))
  if (!list) return
  let best = (5.52 + margin) ** 2,
    floor
  for (const { a, b, dx, dz, rows } of list) {
    const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)))
    const q = (x - a.x - u * dx) ** 2 + (z - a.z - u * dz) ** 2
    if (q >= best) continue
    if ((a === marata[0] || a === spur[0]) && (x - a.x) * dx + (z - a.z) * dz < 0) continue
    if ((b === marata.at(-1) || b === spur.at(-1)) && (x - b.x) * dx + (z - b.z) * dz > 0.01) continue
    best = q
    floor =
      a.h +
      u * (b.h - a.h) +
      (q > 3.62 ** 2 && hasKerb(rows, (x - a.x) * dz - (z - a.z) * dx, (a.s + b.s) / 2) ? 0.076 : 0)
  }
  return floor
}
const toHotel = approachViews.find((v) => v[0] === 'thani-road')[7]
const path = (rows, from, offset) =>
  rows
    .filter((r, i) => r.s >= from && (i % 2 === 0 || r === rows.at(-1)))
    .reverse()
    .map((r) => r.at(offset))
const mainWalk = [station(south, -12.55, 197.25), ...path(marata, 12, 4.7), [163, 97.4], ...toHotel]
const sideWalk = [
  hyatt.xy(-hyatt.half - 1.4),
  ...path(spur, 11, -4.7).slice(1),
  ...path(
    marata.filter((r) => r.s <= junction.s + 2),
    13,
    -4.65,
  ),
  [163, 104.2],
  ...toHotel,
]
export const marataViews = [
  ['marata-gate', '샌드캐슬 옆 · 두짓타니 정문', ...mainWalk[0], 2.04, -0.045, 0, mainWalk],
  ['marata-south', '하얏트 입구에서 두짓타니로', ...sideWalk[0], 0.62, -0.05, 0, sideWalk],
]
