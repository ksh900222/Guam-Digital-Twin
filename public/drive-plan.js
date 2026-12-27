// Hotel-local u follows the porte-cochere axis. The v>0 side faces parking.
// Registration points read off the aerial, in metres (not a survey).
import { at, local, lobby, complete } from './hyatt-plan.js'
export const gateT = 255.8
const steps = 48
// [row, u, v, bearing of cross-section from v, carriageway half width]
const controls = [
  [0, 178, -66, 0.71, 12.8],
  [4, 170, -58, 0.71, 12.8],
  [7, 164, -51, 0.77, 11.8],
  [12, 154, -38, 0.87, 6.1],
  [16, 145, -27, 0.82, 4.7],
  [19, 137, -19, 0.68, 4.55],
  [22, 128, -13, 0.4, 4.55],
  [25, 119, -10.5, 0.15, 4.55],
  [30, 103, -10, 0.02, 4.55],
  [35, 87, -10, 0, 4.55],
  [38, 77, -9, 0, 5.6],
  [41, 68, -6, 0, 8.2],
  [45, 56, -0.8, 0, 12.6],
  [48, 48, 0, 0, 12.8],
]
export const island = { u: 53.6, v: 1.1, radius: 6.1 }
function section(i) {
  const j = controls.findIndex((c) => c[0] > i)
  if (j < 0) return controls.at(-1)
  const a = controls[j - 1],
    b = controls[j],
    p = controls[Math.max(0, j - 2)],
    q = controls[Math.min(controls.length - 1, j + 1)]
  const span = b[0] - a[0],
    t = (i - a[0]) / span
  return a.map(
    (x, k) =>
      x +
      (b[k] - x) * t * t * (3 - 2 * t) +
      span * t * (1 - t) * (((1 - t) * (b[k] - p[k])) / (b[0] - p[0]) - (t * (q[k] - x)) / (q[0] - a[0])),
  )
}
// Median height across the mapped drive at 0, 30, 60, 90 and 120 m
// is about 2.5, 2.9, 4.2, 5.8 and 7.2 m (NGS Guam DEM 2020).
// Fit that profile to the model's shorter approach and fixed lobby.
// Keep the parking apron flush across its opening at rows 21–24.
export const parkingHeight = 5.94
const grades = [
  [8, 3.79],
  [11, 3.98],
  [16, 4.86],
  [21, parkingHeight],
  [24, parkingHeight],
  [30, 6.94],
  [33, 7.31],
  [36, lobby],
  [48, lobby],
]
function grade(i, throat) {
  if (i <= 8) return throat + (grades[0][1] - throat) * Math.max(0, (i - 3) / 5)
  const j = grades.findIndex(([a]) => a >= i)
  const [a, y] = grades[j - 1],
    [b, h] = grades[j]
  return y + ((h - y) * (i - a)) / (b - a)
}
export function hotelDrive(street, throat) {
  const rows = []
  for (let i = 0; i <= steps; i++) {
    const [, u, v, theta, half] = section(i)
    const point = (d) =>
      i === 0 ? street(-14.84, 270 + d) : at(u + d * Math.sin(theta), v + d * Math.cos(theta))
    const [x, z] = point(0),
      [a, b] = point(1)
    const X = a - x,
      Z = b - z,
      norm = X * X + Z * Z
    const h = grade(i, throat)
    const median = i < 2 || i >= 12 ? 0 : i < 7 ? 7.5 : (7.5 * (12 - i)) / 5
    rows.push({
      i,
      x,
      z,
      X,
      Z,
      h,
      half,
      median,
      xy: (d) => [x + d * X, z + d * Z],
      lateral: (a, b) => ((a - x) * X + (b - z) * Z) / norm,
      along: (a, b) => (b - z) * X - (a - x) * Z,
    })
  }
  function sample(x, z, edge) {
    if (x < 148 || x > 350 || z < 175 || z > 342) return
    const [u, v] = local(x, z)
    if (u >= 121.5 && u <= 130.5 && v >= -7 && v <= 12)
      return { part: 'drive', h: parkingHeight, blocked: false }
    let lo = 0,
      hi = steps
    if (rows[0].along(x, z) < -1e-6 || rows[hi].along(x, z) > 1e-6) return
    while (hi > lo + 1) {
      const j = (hi + lo) >> 1
      if (rows[j].along(x, z) < 0) hi = j
      else lo = j
    }
    const a = rows[lo],
      b = rows[hi]
    const f = a.along(x, z) / (a.along(x, z) - b.along(x, z))
    const mix = (a, b) => a + (b - a) * f
    const d = mix(a.lateral(x, z), b.lateral(x, z)),
      half = mix(a.half, b.half)
    if (Math.abs(d) > (edge ?? half + 2.63)) return
    const median = mix(a.median, b.median)
    const curb = Math.min(1, Math.max(0, (Math.abs(d) - half) * 5)) * Math.min(1, (steps - lo - f) / 3)
    const blocked =
      (median > 0 && Math.abs(d) < median + 0.21) ||
      (Math.abs(lo + f - 2) < 0.32 && d < -11.27 && Math.abs(d + 14.2) > 1.04) ||
      Math.hypot(u - island.u, v - island.v) < island.radius + 0.24 ||
      Math.hypot(u - 72, v - 1.9) < 4.98
    return { part: 'drive', h: mix(a.h, b.h) + curb * 0.092, blocked }
  }
  const forecourt = [
    street(-12, gateT),
    ...rows.map((r) => r.xy(-r.half - 1.4)),
    at(46, -12),
    at(46, -6),
    at(46, 0),
  ]
  const path = forecourt.concat(complete)
  const toEntrance = forecourt.concat(complete.slice(0, 3))
  return { rows, sample, path, toEntrance }
}
