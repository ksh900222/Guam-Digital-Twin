// Metres along the two end tangents of the existing shopping district.
// Each control point is [station, lateral correction, sidewalk elevation].
// The edges follow the aerial trace. Grades between the existing thresholds
// are estimates, blended into the five-metre terrain in inland.js.
import { bend, southAt } from './south-walk-plan.js'
import { outside } from './street-plan.js'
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
  const slope = (b[1] - a[1]) / (b[0] - a[0])
  return [a[1] + slope * (t - a[0]), a[2] + ((b[2] - a[2]) * (t - a[0])) / (b[0] - a[0]), slope]
}
export function station(r, d, t) {
  const u = d + section(r, t)[0],
    c = Math.cos(r.yaw),
    s = Math.sin(r.yaw)
  return [r.start[0] + c * u + s * t, r.start[1] - s * u + c * t]
}
export function corridor(x, z, pad = 0) {
  if (x < 105 || (z > -100 && z < 46)) return
  const r = z < 0 ? north : south,
    c = Math.cos(r.yaw),
    s = Math.sin(r.yaw)
  const a = x - r.start[0],
    b = z - r.start[1],
    t = a * s + b * c
  const end = Math.max(r.knots[0][0] - t, t - r.knots.at(-1)[0])
  // Join the last covered picnic table to the extended sidewalk.
  if (!pad && r === south && t >= 69.3 && t < 78) {
    const d = c * a - s * b
    if (d >= -14.95 && d <= -13.91) return { r, d, t, h: 4.26, edge: 0 }
  }
  if (end > pad) return
  const [shift, h] = section(r, t),
    d = c * a - s * b - shift
  const edge = Math.max(end, Math.abs(d) - r.half - 5.4)
  if (edge <= pad) return { r, d, t, h, edge }
}
export function roadFloor({ r, d, t, h }) {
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
  [north, -74],
  [south, 93],
  [south, 188],
  [south, 258],
]
export const roadSeats = [146, 237, 267]
export function roadPass({ r, d, t }) {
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
// Signed carriageway offset, station and model index. Keep crossings clear.
export const vehicles = [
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
