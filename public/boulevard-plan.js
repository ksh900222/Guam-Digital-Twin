import { pillars } from './rotunda-plan.js'

// N7a–N7c. Station s=-z increases from the circular entrance to the North shops.
// Heights are relative to the lower court. Counts inferred from the two landings.
export const terraceRise = 2.97
export const flights = [
  { x: 153.3, w: 4.68, foot: 55, top: 63.2, gap: 1.36, n: 18, y: 0 },
  { x: 159.3, w: 2.16, foot: 62, top: 66, gap: 0, n: 10, y: 1.32 },
]
export const beds = [[23.8,29.5],[34.7,61]]
export const inBed = (x,z) => x>(-z<30 ? 160.59 : 161.33) && x<162.63 && beds.some(([a,b])=> -z>a-.21 && -z<b+.21)
export const lamps = [25, 39, 53, 65.5, 78.1]
export const benches = [36.4, 43.2, 49.6]
export const upperPlanter = [157.64, 73.5, 5.2]
export const palmRow = [
  [155.94, 35.6, 8.2],
  [155.98, 38.95, 9.4],
  [155.98, 45.96, 7.8],
  [155.98, 52.7, 9.8],
  [156.85, 59.29, 8.5],
  [156.86, 65.1, 10.1],
  upperPlanter,
]
const clamp = (t) => Math.min(1, Math.max(0, t))
export const roadside = (s) => 1.32 * clamp((s - 44) / 18) + 1.65 * clamp((s - 68) / 26)
export function stairY(f, s) {
  const mid = (f.foot + f.top) / 2,
    r = (f.top - f.foot - f.gap) / 2
  return f.y + (terraceRise - f.y) * 0.5 * (clamp((s - f.foot) / r) + clamp((s - mid - f.gap / 2) / r))
}
export const edge = (s) => 157.48 + 1.13 * Math.sin((s - 68) * 0.24)
export const inBoulevard = (x, z) => x > 138 && x < 164 && z >= -88 && (z < -34.6 || (x > 148.65 && z < -26))
export function promenadeY(x, z) {
  const s = -z
  if (s < 55) return x >= 157.5 ? roadside(s) : 0
  if (x < 157.5) return stairY(flights[0], s)
  return s > 66 ? terraceRise : stairY(flights[1], s) + Math.min(0, roadside(s) - 1.32)
}
export function boulevardPass(x, z, px, pz) {
  const s = -z
  if (inBed(x,z)) return false
  // The east column belongs to both the entrance and the lower pavement.
  if (s < 34 && Math.hypot(x - pillars[5][0], z - pillars[5][1]) < 0.71) return false
  const rect = (l, r, a, b) => x >= l && x <= r && s >= a && s <= b
  const band = (f, u, v) => v > f.foot && v < f.top && Math.abs(u - f.x) < f.w / 2 - 0.29
  for (const f of flights) {
    if (band(f, x, s)) {
      if (band(f, px, -pz)) return true
      return (-pz <= f.foot || -pz >= f.top) && Math.abs(px - f.x) < f.w / 2 - 0.22
    }
    if (band(f, px, -pz) && s > f.foot && s < f.top) return false
  }
  if (rect(148.74, 154.3, 26, 35.6) || rect(143.89, 154.31, 34.79, 53.62))
    return !(x > 153.3 && benches.some((v) => Math.abs(s - v) < 1.63)) && !(x < 149.25 && s > 52.78)
  if (rect(150.61, 155.29, 53.6, 55) || rect(154, 160.1, 29, 33.82)) return true
  if (rect(158.49, 161.92, 30, 61.98) || rect(158.49, 160.06, 61.97, 62)) return true
  if (rect(150.69, 155.31, 63.2, 66.58) || rect(158.53, 160.03, 66, 67.65)) return true
  if (rect(150.72, 160.14, 66.52, 69.74)) return true
  if (rect(150.78, edge(s) - 0.4, 69.7, 85.69)) {
    if (Math.abs(x - upperPlanter[0]) < 0.79 && Math.abs(s - upperPlanter[1]) < 0.98) return false
    if (x < 152.31 && s > 78.85) return false
    return Math.hypot(x - 156.14, s - 78.44) > 0.67
  }
  return false
}
export function boulevardLevel(x, z, level, px, pz) {
  for (const f of flights) {
    if (Math.abs(px - f.x) <= f.w / 2 && -pz >= f.foot && -pz <= f.top) {
      if (-z >= f.top) return 1
      if (-z <= f.foot) return 0
    }
  }
  return level
}
const P = (x, s) => [x, -s]
const main = [
  P(149.98, 26.5),
  P(150.21, 29.2),
  P(151.48, 33),
  P(150.81, 37.34),
  P(150, 41.92),
  P(151.64, 46.72),
  P(152.66, 51.43),
  P(153.3, 54.73),
  P(153.3, 55),
  P(153.3, 59.1),
  P(153.3, 63.2),
  P(153.3, 64.2),
  P(154.25, 68.69),
  P(155.53, 71.35),
  P(155.59, 74.36),
  P(155.12, 77.3),
  P(154.58, 81.77),
  P(154.37, 85.12),
]
const side = [
  main[12],
  P(159.24, 68.6),
  P(159.3, 66),
  P(159.3, 62),
  P(159.3, 60.4),
  P(160.39, 54.6),
  P(160.39, 45),
  P(160.33, 38.86),
  // Pass on the plaza side of the drive entrance post at (159.9,-32.3).
  P(159.05, 31.86),
  P(153.11, 31.82),
  main[1],
]
export const boulevardWalk = main,
  redWalk = side
// Select a real waypoint for every sightline. Targets are in (x,s).
const presets = [
  ['plaza', '원형 현관 앞', 0, 146, 55, 0.065, 77],
  ['island', '중앙 분리대', 2, 185, 42, 0.055, 84],
  ['arc', '하드록과 ABC', 3, 146, 55, 0.129, 78],
  ['gucci', '구찌와 코치', 4, 141, 46, 0.165, 79],
  ['arch', '상층 아치', 5, 146, 55, 0.558, 78],
  ['blue', '파란 차양', 6, 146.5, 55, 0.106, 83],
  ['back', '계단에서 광장', 7, 145, 34, 0.093, 78],
  ['landing', '중간참', 9, 144, 37, -0.021, 78],
  ['tower', '큰 계단 위', 11, 147, 39, -0.12, 80],
  ['brick', '벽돌 보도', 12, 149, 61, 0.048, 78],
  ['gold', '금색 외벽', 13, 150, 69, 0.15, 78],
  ['door', '차양과 유리문', 14, 150, 76, 0.118, 76],
  ['screen', '가림벽', 15, 152.9, 83, 0.03, 82],
  ['lamp', '가로등과 화단', 16, 161, 77, -0.112, 81],
  ['steps', '보도 복귀', 17, 156, 72, -0.042, 76],
  ['curb', '도로 내려다보기', 1, 162, 59, -0.62, 76],
  ['red', '빨간 계단', 4, 158.76, 66, 0.17, 78],
  ['street', '건너편 상가', 6, 184, 40, 0.113, 82],
  ['return', '현관으로', 8, 144, 26, 0.089, 76],
]
export const boulevardViews = presets.map(([id, name, j, a, b, p], i) => {
  const [x, z] = (i < 15 ? main : side)[j]
  return ['blvd-' + id, '중앙관 거리 · ' + name, x, z, Math.atan2(x - a, z + b), p, +(-z >= 63.2)]
})
export const boulevardAngles = presets.map((p) => p[6])
// A straight segment from the stair foot to the centre of the landing
// clips the ninth riser. Include both ends of the level tread in each tour.
const withLanding = (path) => {
  const f = flights[0],
    mid = (f.foot + f.top) / 2
  return path.flatMap((v, i) => {
    if (v !== main[9]) return [v]
    const sign = path[i + 1][1] < v[1] ? 1 : -1
    return [...(i ? [P(f.x, mid - (sign * f.gap) / 2)] : []), v, P(f.x, mid + (sign * f.gap) / 2)]
  })
}
export const boulevardTours = presets
  .map(([, , j], i) =>
    i < 11
      ? main.slice(j)
      : i < 15
        ? main.slice(0, j + 1).reverse()
        : i === 16
          ? side.slice(0, j + 1).reverse()
          : side.slice(j),
  )
  .map(withLanding)
export function boulevardLook(x, z, end) {
  const s = -z
  if (end === main.at(-1))
    return s < 46
      ? [146, -55, 0.19]
      : s < 54
        ? [149, -57, 0.116]
        : s < 63.2
          ? [153.3, -67, 0.24]
          : s < 74
            ? [149.8, -Math.min(76, s + 5), 0.13]
            : [152, -87, 0.036]
  if (end === main[0])
    return s > 65
      ? [150, -Math.max(64, s - 5), 0.03]
      : s > 54
        ? [151, -47, -0.28]
        : s > 38
          ? [140, -35, 0.071]
          : [141, -26, 0.14]
  if (end === main[1])
    return s > 66
      ? [159.3, -61, -0.36]
      : s > 56
        ? [160, -53, -0.24]
        : s > 34
          ? [162, -28, 0.03]
          : [142, -26, 0.12]
  if (end === side[0]) return s < 66 ? [159, -69, 0.27] : [150, -71, 0.16]
}
