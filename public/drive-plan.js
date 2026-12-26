// The two gateposts beside the cream monument are a separate pedestrian
// entrance. Interpolate between the street and existing hotel survey frames.
// Intermediate bends and the rise between the two thresholds are estimates.
import { at, lobby, complete } from './hyatt-plan.js'

const steps = 48
export const gateT = 185.8
export const walkOffset = gateT - 200
export function hotelDrive(street) {
  const rows = []
  for (let i = 0; i <= steps; i++) {
    const f = i / steps,
      g = 1 - f
    // Each row is a transverse line. Store its basis and reciprocal once.
    const point = (d) => {
      const p = street(-14.84, 200 + d)
      const a = street(-53, 200 + d)
      const b = at(93, 0.7 * d - 2.6)
      const q = at(48, 0.645 * d)
      return p.map((x, j) => g ** 3 * x + 3 * g * g * f * a[j] + 3 * g * f * f * b[j] + f ** 3 * q[j])
    }
    const [x, z] = point(0),
      [a, b] = point(1)
    const u = Math.max(0, Math.min(1, (i - 5) / 35))
    const h = 3.66 + (lobby - 3.66) * u * u * (3 - 2 * u)
    const island =
      i <= 1 || i >= 41
        ? 0
        : i < 10
          ? 7.6
          : i >= 40
            ? 1.6
            : Math.max(2.6, 7.6 - (i - 10) * 0.63) + Math.max(0, i - 33) * 0.43
    const X = a - x,
      Z = b - z,
      norm = X * X + Z * Z
    rows.push({
      i,
      x,
      z,
      h,
      island,
      X,
      Z,
      xy: (d) => [x + d * X, z + d * Z],
      lateral: (a, b) => ((a - x) * X + (b - z) * Z) / norm,
      along: (a, b) => (b - z) * X - (a - x) * Z,
    })
  }
  function sample(x, z, edge = 15.48) {
    if (x < 169 || x > 305 || z < 147 || z > 207) return
    let lo = 0,
      hi = steps
    if (rows[0].along(x, z) < 0 || rows[hi].along(x, z) > 0) return
    while (hi > lo + 1) {
      const j = (hi + lo) >> 1
      if (rows[j].along(x, z) < 0) hi = j
      else lo = j
    }
    const a = rows[lo],
      b = rows[hi]
    const f = a.along(x, z) / (a.along(x, z) - b.along(x, z))
    const d = a.lateral(x, z) * (1 - f) + b.lateral(x, z) * f
    if (Math.abs(d) > edge) return
    const island = a.island * (1 - f) + b.island * f
    const foot = Math.abs(d) >= 12.8
    const curb = foot ? Math.min(1, Math.abs(d) - 12.8) * Math.min(1, (steps - lo - f) / 3) : 0
    const blocked =
      (island > 0 && Math.abs(d) < island + 0.21) ||
      (Math.abs(lo + f - 2) < 0.3 && d < -11.27 && Math.abs(d - walkOffset) > 1.04)
    return { part: 'drive', h: a.h * (1 - f) + b.h * f + curb * 0.092, blocked }
  }
  const path = [
    street(-12, gateT),
    ...rows.map((r) => r.xy(walkOffset)),
    at(47, -8.98),
    at(46, -6),
    at(46, 0),
    ...complete.slice(1),
  ]
  return { rows, sample, path }
}
