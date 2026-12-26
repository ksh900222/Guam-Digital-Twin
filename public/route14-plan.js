// Metres along the two end tangents of the existing shopping district.
// Each control point is [station, lateral correction, sidewalk elevation].
// The edges follow the aerial trace. Grades between the existing thresholds
// are estimates, blended into the five-metre terrain in inland.js.
import { roadside } from './boulevard-plan.js'
import { bend, southAt, localSouth, arc } from './south-walk-plan.js'
import { outside, atCorner, streetPass } from './street-plan.js'
export const north = {
  start: outside(0, 36.4),
  yaw: -Math.atan2(16.72, 51.54),
  half: 9,
  knots: [
    [-168, -78, 19.2],
    [-146, -62, 17.1],
    [-116, -40, 14.85],
    [-83, -17, 11.65],
    [-60, -4, 9],
    [-43, 0, 7.23],
    [-12, 0, 7.23],
  ],
  crossings: [-146, -74, -17],
  trees: [-160, -131, -108, -92, -62, -52, -26],
}
export const south = {
  start: southAt(9.55, 0),
  yaw: bend,
  half: 9.55,
  knots: [
    [78, 0, 4.26],
    [95, 0, 3.37],
    [110, 0, 3.37],
    [137, 0, 3.6],
    [198, 0, 3.75],
    [226, -3, 3.73],
    [260, -9, 3.65],
    [301, -26, 3.56],
  ],
  crossings: [93, 188, 258],
  trees: [84, 117, 132, 147, 163, 178, 211, 225, 240, 271, 286, 297],
}
export function section(r, t) {
  const i = r.knots.findIndex((p) => p[0] >= t)
  const index = i < 0 ? r.knots.length - 1 : Math.max(1, i)
  const a = r.knots[index - 1],
    b = r.knots[index]
  const grade = (b[2] - a[2]) / (b[0] - a[0])
  let shift = a[1],
    slope = (b[1] - a[1]) / (b[0] - a[0])
  shift += slope * (t - a[0])
  // Round the changes of bearing within a short distance of each survey
  // station. Leave the tangent at thresholds and flat street crossings alone.
  for (const j of [index - 1, index]) {
    const p = r.knots[j - 1],
      q = r.knots[j],
      v = r.knots[j + 1]
    if (!p || !v) continue
    const radius = Math.min(10, (v[0] - q[0]) * 0.48, (q[0] - p[0]) * 0.48)
    const delta = t - q[0]
    if (Math.abs(delta) >= radius) continue
    const l = (q[1] - p[1]) / (q[0] - p[0]),
      right = (v[1] - q[1]) / (v[0] - q[0])
    if (!l || !right) continue
    const u = (delta + radius) / (2 * radius)
    shift = q[1] + delta * l + radius * (right - l) * u * u
    slope = l + u * (right - l)
  }
  return [shift, a[2] + grade * (t - a[0]), slope]
}
export function station(r, d, t) {
  const u = d + section(r, t)[0],
    c = Math.cos(r.yaw),
    s = Math.sin(r.yaw)
  return [r.start[0] + c * u + s * t, r.start[1] - s * u + c * t]
}
// From the JP stop to the crest of the DFS hill. The tangent at each
// end is fixed by the adjoining road. Distances through the cut between
// video shots are approximate, unlike the shared stair landing heights.
export const crest = 46
const c = Math.cos(north.yaw),
  s = Math.sin(north.yaw)
const [x0, z0] = north.start
export function spine(t) {
  if (t <= 8) return [x0 + t * s, z0 + t * c, c, -s, 9]
  const u = (t - 8) / (crest - 8),
    v = 1 - u
  const X = x0 + 8 * s,
    Z = z0 + 8 * c
  const x = X + 3 * u * v * v * 14 * s + u * u * (3 - 2 * u) * (172.05 - X)
  const z = Z + 3 * u * v * v * 14 * c + u * u * (3 - 2 * u) * (-94 - Z) - 3 * u * u * v * 14
  const dx = (1 - 3 * u) * v * 14 * s + 2 * u * v * (172.05 - X)
  const dz = (1 - 3 * u) * v * 14 * c + 2 * u * v * (-94 - Z) - u * (2 - 3 * u) * 14
  const mag = Math.hypot(dx, dz)
  return [x, z, dz / mag, -dx / mag, 9 + 0.55 * u * u * (3 - 2 * u) - 1.65 * Math.sin(Math.PI * u) ** 2]
}
export function curveAt(t, d) {
  const [x, z, a, b] = spine(t)
  return [x + a * d, z + b * d]
}
function middleRoad(x, z) {
  if (x < 149 || x > 250 || z < -154 || z > 80) return
  if (z < -94) {
    let t = (x - x0) * s + (z - z0) * c
    if (t < -12.001) return
    if (t > 8) {
      let lo = 8,
        hi = crest
      for (let i = 0; i < 13; i++) {
        t = (lo + hi) / 2
        const [X, Z, a, b] = spine(t)
        if ((z - Z) * a > (x - X) * b) lo = t
        else hi = t
      }
    }
    const [X, Z, a, b, w] = spine(t),
      d = (x - X) * a + (z - Z) * b
    if (d > w + 5.22 || d < -w - (t > 10 ? 9.42 : 5.3)) return
    if (d < -w && t > 11) {
      const [a, v] = atCorner(x, z)
      if (a < 5.56 && v < 2.01) return
      if (a < 4.6 && v < 12.96 && d < -w - 2.6 && !streetPass(x, z)) return
      if (v > 11.6 && v < 14.95 && a < -2.13) return
      if (Math.hypot(a + 0.63, v - 14.36) < 0.46 || Math.hypot(a - 3.08, v - 3.77) < 0.88) return
    }
    return { part: 'junction', d, t, w, h: 7.23 }
  }
  if (z < -7) {
    const west = z < -85.5 ? 153 : z < -34.6 ? 162.46 : 158.23
    if (x < west || x > 186.48) return
    return {
      part: 'hill',
      d: x - 172.05,
      t: -z,
      w: 9.55,
      h: x < 157.4 && z < -85.5 ? 7.23 : 4.26 + roadside(-z),
    }
  }
  const [u, t] = localSouth(x, z)
  if (t < 0) {
    const a = Math.atan2(z + 7, 194.5 - x)
    const d = 22.45 - Math.hypot(x - 194.5, z + 7)
    if (a < 0 || a > bend || d < -14.3 || d > 14.72) return
    return { part: 'arc', d, t: a, w: 9.55, h: 4.26 }
  }
  if (t > 78 || u > 21.72 || u < (t >= 69.3 ? -7.5 : 0)) return
  return { part: 'shops', d: u - 9.55, t, w: 9.55, h: 4.26 }
}
export function centralLevel(x, z, level) {
  if (x < 149 || x > 216) return level
  if (z < -87 && z > -157 && middleRoad(x, z)) return 1
  if (z >= -87 && z < 75 && middleRoad(x, z)) return 0
  return level
}
function centralPass({ part, d, t, w }) {
  if (part === 'junction') {
    if (t > 15 && Math.abs(d) < 1.45) return false
    if (
      [
        [13, 1],
        [21, 1],
        [35, 1],
        [18, 1],
        [40, -1],
      ].some(
        ([a, side]) =>
          Math.abs(t - a) < 0.85 && Math.abs(d - side * (w + (a === 18 || a === 40 ? 0.53 : 0.98))) < 0.56,
      )
    )
      return false
    if (Math.abs(t - 31) < 3.05 && Math.abs(d + 3.55) < 1.41) return false
    if (Math.abs(Math.abs(d) - w - 0.55) < 0.54 && Math.abs(t - Math.sign(d) * 11.21) < 0.66) return false
    return true
  }
  if (part === 'hill') {
    if (Math.abs(d) < 1.56 && t > 32) return false
    if (
      d > 10.04 &&
      d < 12.68 &&
      [12, 20, 24, 37, 44, 51, 56, 67, 72, 81].some(
        (z) => Math.abs(z - t) < (z === 24 || z === 37 ? 1.22 : 2.25),
      )
    )
      return false
    if (t > 50 && d > 12.96) return false
    if (t > 25.5 && t < 34.5 && d > 10.96) return false
    if (t > 85.5 && t < 88.5 && d < -9.45 && d > -15) return false
    if (t >= 88.5 && d > -15 && d < -14.27) return false
    return ![
      [166.35, 35],
      [178.73, 20],
      [165.14, 82],
    ].some(([a, b]) => Math.abs(d + 172.05 - a) < 1.31 && Math.abs(t - b) < 2.61)
  }
  if (Math.abs(d) < 1.53) return false
  if (part === 'arc') return true
  // The long bed and sheltered benches cut off the seaward traffic lane.
  if (d < 0 && d > -9.55 && t > 24 && t < 69.3) return false
  if (t > 48.55 && t < 55.46 && d > 11.92) return false
  return ![
    [5.85, 22],
    [-3.4, 33],
    [3.84, 59],
  ].some(([a, b]) => Math.abs(d - a) < 1.33 && Math.abs(t - b) < 2.56)
}
export function corridor(x, z, pad = 0) {
  if (x < 105) return
  if (!pad) {
    const middle = middleRoad(x, z)
    if (middle) return middle
  }
  if (z > -100 && z < 46) return
  const r = z < 0 ? north : south,
    c = Math.cos(r.yaw),
    s = Math.sin(r.yaw)
  const a = x - r.start[0],
    b = z - r.start[1],
    t = a * s + b * c
  const end = Math.max(r.knots[0][0] - t, t - r.knots.at(-1)[0])
  if (end > pad) return
  const [shift, h] = section(r, t),
    d = c * a - s * b - shift
  const edge = Math.max(end, Math.abs(d) - r.half - 5.4)
  if (edge <= pad) return { r, d, t, h, edge }
}
export function roadFloor({ r, d, t, h, part, w }) {
  if (part) {
    if (part === 'junction' && Math.abs(t) < 9.6)
      return (
        h -
        0.16 +
        0.16 *
          Math.max(0, (Math.abs(t) - 7) / 2.6) *
          Math.min(1, Math.max(0, (Math.abs(d) - w + 0.18) / 0.36))
      )
    if (part === 'hill' && d < -9.55 && t < 19 && t > 10) return h - 0.115
    return h - 0.16 * Math.min(1, Math.max(0, (w + 0.18 - Math.abs(d)) / 0.36))
  }
  if (r === south && d < -9.55 && ((t >= 98 && t < 110) || (t >= 193 && t < 208))) return h - 0.082
  const side = Math.max(0, Math.min(1, (Math.abs(d) - r.half) * 3))
  const ramp = r.crossings.some((a) => Math.abs(t - a) < 2.2)
  return h - 0.16 + 0.16 * side * (ramp ? Math.min(1, Math.max(0, Math.abs(d) - r.half - 1)) : 1)
}
export function median(r, t) {
  return (
    !r.crossings.some((a) => t >= a - 5 && t <= a + 5) &&
    !(r === south && ((t >= 98 && t <= 110) || (t >= 193 && t <= 208) || t > 258)) &&
    !(r === north && t > -17)
  )
}
export const streetSignals = [
  [north, -17],
  [north, -74],
  [south, 93],
  [south, 188],
  [south, 258],
]
export const roadSeats = [146, 237, 267]
export function roadPass(q) {
  if (q.part) return centralPass(q)
  const { r, d, t } = q
  const side = Math.sign(d)
  if (
    Math.abs(Math.abs(d) - r.half - 0.5) < 0.68 &&
    streetSignals.some(([road, z]) => road === r && Math.abs(t - z - side * 3.25) < 0.72)
  )
    return false
  if (r === south) {
    if (Math.abs(d + 14.01) < 0.71 && roadSeats.some((z) => Math.abs(t - z) < 1.59)) return false
    if (d < -13.21 && Math.abs(t - 132) < 1.16) return false
    if (d < -14.15 && Math.abs(Math.abs(t - 218) - 2.23) < 0.61) return false
  } else if (
    d < -14.29 &&
    t >= -141.45 &&
    t < -49 &&
    Math.abs(t + 74) > 4 &&
    Math.abs(t + 141 - 7.6 * Math.round((t + 141) / 7.6)) < 0.46
  )
    return false
  if (vehicles.some(([road, x, z]) => r === road && Math.abs(t - z) < 2.48 && Math.abs(d - x) < 1.29))
    return false
  if (Math.abs(d) < 1.45 && median(r, t)) return false
  if (Math.abs(Math.abs(d) - r.half - 1.05) < 0.85 && r.trees.some((a) => Math.abs(a - t) < 1.05))
    return false
  if (r === north && t > -43 && t < -15 && d < -14.04) return false
  if (r === north && t > -42 && t < -35 && d > 9 && d < 11.2) return false
  if (r === south && d < -13.7 && t > 192 && t < 208) return false
  return true
}
function view(id, name, r, points, aim, pitch) {
  const path = points.map((p) => station(r, ...p)),
    [x, z] = path[0],
    [a, b] = station(r, ...aim)
  return ['r14-' + id, name, x, z, Math.atan2(x - a, z - b), pitch, 0, path]
}
export const avenueViews = [
  view(
    'dos',
    '메스클라 도스 버거',
    north,
    [
      [-12, -100],
      [-12, -83],
      [-12, -74],
      [12, -74],
      [12, -60],
      [12, -43],
      [12, -22],
    ],
    [20, -116],
    0.14,
  ),
  view(
    'jp',
    'JP 슈퍼스토어 정면',
    north,
    [
      [-12, -33],
      [-12, -17],
      [12, -17],
      [12, -43],
      [12, -60],
      [12, -74],
    ],
    [19, -33],
    0.11,
  ),
  view(
    'stop',
    'JP 정류장 · 교차로',
    north,
    [
      [12.7, -51],
      [12.7, -43],
      [12.7, -17],
      [-12, -17],
      [-12, -43],
      [-12, -60],
    ],
    [10, -33],
    0.005,
  ),
  view(
    'thani',
    '두짓타니 진입로 · 큰길',
    south,
    [
      [-12.5, 89],
      [-12.5, 93],
      [12.5, 93],
      [12.5, 137],
      [12.5, 188],
    ],
    [21, 105],
    0.035,
  ),
  view(
    'hyatt',
    '하얏트 진입로 · 표지석',
    south,
    [
      [-12, 202],
      [-12, 207],
      [-12, 226],
      [-12, 258],
      [12, 258],
      [12, 286],
    ],
    [-17.65, 200],
    0.076,
  ),
  view(
    'park',
    '파크 아케이드 · 타이 누들',
    south,
    [
      [-12.4, 264],
      [-12.4, 258],
      [12.5, 258],
      [12.5, 226],
      [12.5, 198],
      [12.5, 188],
    ],
    [18, 277],
    0.068,
  ),
  view(
    'south',
    '남쪽 분기점 · 북쪽으로',
    south,
    [
      [12.5, 294],
      [12.5, 260],
      [12.5, 226],
      [12.5, 198],
      [12.5, 188],
      [-12, 188],
    ],
    [-5, 254],
    0.018,
  ),
]
// Walk the whole main strip on either side. Use the existing upper stairs
// instead of walking through the planted retaining wall beside them.
function through(sea) {
  const side = sea ? -1 : 1
  const path = []
  function leg(r, first, last, d) {
    for (let t = first; t < last; t += 2) path.push(station(r, d, t))
    path.push(station(r, d, last))
  }
  leg(north, -161, -12, side * 12)
  for (let t = -10; t <= 46; t += 2) {
    const w = spine(t)[4]
    const offset = sea
      ? w + 3 - 1.42 * Math.min(1, Math.max(0, (t - 10) / 8)) + 5.87 * Math.max(0, (t - 36) / 10)
      : w + 3.72 - 0.43 * Math.max(0, (t - 40) / 6)
    path.push(curveAt(t, side * offset))
  }
  if (sea) {
    path.push(
      [154.68, -89],
      [154.58, -83],
      [154.32, -70],
      [153.3, -66],
      [153.3, -63.2],
      [153.3, -55],
      [152, -52],
      [151, -38],
      [151, -32],
      [158.98, -31],
      [159.68, -24],
      [160.01, -19],
      [160.07, -10],
      [159.1, -7],
    )
  } else
    path.push(
      [184.96, -91],
      [184.96, -35.78],
      [182.46, -34.75],
      [182.39, -25.44],
      [185.04, -25.41],
      [185.25, -7],
    )
  for (let i = 1; i <= 12; i++) path.push(arc(sea ? -3.66 : 21.04, (bend * i) / 12))
  if (sea)
    path.push(
      southAt(-3.9, 5),
      southAt(-5.6, 10),
      southAt(-5.75, 27),
      southAt(-5.63, 65),
      southAt(-5.05, 70),
      southAt(-3, 75),
    )
  else path.push(southAt(20.57, 4), southAt(20.66, 73))
  leg(south, 78, 294, side * 12)
  return path
}
for (const sea of [true, false]) {
  const path = through(sea)
  if (!sea) path.reverse()
  const [[x, z], [a, b]] = path
  avenueViews.push([
    'r14-' + (sea ? 'coast' : 'shops'),
    sea ? '큰길 산책 · 리프에서 하얏트까지' : '큰길 산책 · 상가 쪽 북행',
    x,
    z,
    Math.atan2(x - a, z - b),
    -0.05,
    0,
    path,
  ])
}
// Signed carriageway offset, station and model index. Keep crossings clear.
export const vehicles = [
  [north, -3.45, -25, 0],
  [north, -3.58, -32.1, 1],
  [north, -3.76, -39.5, 2],
  [north, 3.76, -29, 0],
  [north, -6, -49, 1],
  [north, 5, -68, 2],
  [north, -4, -101, 0],
  [north, 6, -136, 1],
  [south, 4, 84, 0],
  [south, -5, 123, 1],
  [south, 6, 142, 2],
  [south, -3.8, 172, 0],
  [south, 6, 210, 1],
  [south, -6, 238, 2],
  [south, 4, 285, 0],
]
