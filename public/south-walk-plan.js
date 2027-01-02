import { portalSolid } from './rotunda-plan.js'
// The curb follows the bend south of the aquarium. Local u increases
// across the pavement towards the road, s runs south along the shops.
export const bend = Math.atan2(0.6, 0.8),
  pivot = [194.5, -7],
  radius = 32
export const arc = (u, a) => [pivot[0] - (radius - u) * Math.cos(a), pivot[1] + (radius - u) * Math.sin(a)]
export const origin = arc(0, bend)
export const southAt = (u, s) => [origin[0] + 0.8 * u + 0.6 * s, origin[1] - 0.6 * u + 0.8 * s]
export const localSouth = (x, z) => [
  0.8 * (x - origin[0]) - 0.6 * (z - origin[1]),
  0.6 * (x - origin[0]) + 0.8 * (z - origin[1]),
]
export const shadeRows = [31.1, 39.6, 51.1, 58.05, 65.1]
export const frontageShift = 0.92
// Sea Grill projects back towards the aquarium at the turn in the road.
// The corner of the adjoining shop is the hinge, including for collision.
export const grillAngle = 0.335
export const grillPivot = [-10.7, 6.44]
export function grillPoint(d, t) {
  const [a, b] = grillPivot,
    c = Math.cos(grillAngle),
    s = Math.sin(grillAngle)
  return [a + frontageShift + c * (d - a) + s * (t - b), b - s * (d - a) + c * (t - b)]
}
const [postU, postS] = grillPoint(-5.39, 6.27)
const [backU, backS] = grillPoint(-5.39, 0.28)
const racks = [-5.37, -5.91, -6.45].map((u) => grillPoint(u, 7.21))
export const shopAwnings = [9.16, 15.01]
const boxes = shopAwnings.flatMap((s) => [s - 1.85, s + 1.85])
export const terraces = [
  [18.4, 24, -8.06],
  [39, 54.7, -7.73],
  [55, 62, -8.36],
  [62.4, 70.8, -7.81],
]
export const twinLights = [2, 17.84, 29.12, 44.7, 60.68]
export const waveSeats = [10.2, 15.9, 21.6]
export const streetTrees = [
  [-1.13, 5.3, 9.6],
  [-1, 12.4, 8.3],
  [-1, 20.3, 9.5],
  [-1.63, 26.8, 6.9],
  [-1.26, 35, 7.1],
  [-1.84, 45.1, 8.4],
  [-1.8, 61.55, 7.3],
  [-1.1, 70.03, 8.2],
]
export function inSouthWalk(x, z) {
  if (x < 141.35 || z < -7 || z > 82) return false
  if (z < 20 && x < 171) return true
  const [u, s] = localSouth(x, z)
  return s >= 0 && s < 76 && u >= -14 && u <= 3
}
export function southPass(x, z) {
  if (portalSolid(x,z)) return false
  if (x < 143.06) return z <= -5.74 && z >= -6.99
  if (z < -3.09 && x < 158.1)
    return z > -6.97 && !(x > 147.09 && x < 151.83 && z > -5.01)
  const [u, s] = localSouth(x, z)
  if (Math.hypot(u - postU, s - postS) < 0.84 || Math.hypot(u - backU, s - backS) < 0.85) return false
  // Clear passage under the glazed bridge, from the brick plaza to the bend.
  if (s < 0 && s > -4 && u < -3.8 && u > -8.76) return true
  if (s < 0) {
    const r = radius - Math.hypot(x - pivot[0], z - pivot[1])
    return x > 152.6 && r < -1.26 && r > -5.9 && (z < 5 || r > -4.83)
  }
  if (s > 69.31 || u < -10.2 + frontageShift || u > -1.69) return false
  if (s < 7.48 && (u < -8.53 || Math.hypot(u + 1.82, s - 1.87) < 0.6)) return false
  if (s < 6.46 && racks.some(([a, b]) => Math.hypot(u - a, s - b) < 0.54)) return false
  if (Math.abs(u + 7.77 - frontageShift) < 0.78 && boxes.some((b) => Math.abs(s - b) < 1.2)) return false
  if (s >= 7.48 && s < 25.35 && u > -2.76) return false
  if (s >= 25.35 && u > -4.12) return false
  if (shadeRows.some((t) => Math.abs(s - t - 2.427) < 0.67 && u > -4.36)) return false
  return !terraces.some(([a, b, r]) => s > a - 0.38 && s < b + 0.38 && u < r + 0.43 + frontageShift)
}
const P = southAt
export const southPath = [
  // Start on the aquarium side of the arrival drive. The indoor
  // lobby tours stop at the opposite doors, across the lower court.
  [141.34, -10.14],
  // Stay on the apron in front of the pillars in both directions.
  [141.34, -11.8],
  [145.8, -13.55],
  [155.51, -13.15],
  [158.98, -8.13],
  arc(-3.86, 0.115),
  arc(-3.81, 0.29),
  arc(-3.48, 0.47),
  P(-3.83, 0),
  P(-3.35, 4.93),
  P(-5.04, 8.75),
  P(-5.95, 14.7),
  P(-5.57, 20.64),
  P(-6.44, 25.36),
  P(-6.33, 29.82),
  P(-6.65, 34.45),
  P(-5.91, 39.07),
  P(-5.82, 44.92),
  P(-5.49, 49.41),
  P(-5.55, 54.38),
  P(-5.78, 58.46),
  P(-5.6, 62.17),
  P(-5.92, 68.87),
]
// Keep the reverse sightline used by the presenter separate from travel.
const views = [
  ['door', '수족관 앞 보도', 0, [143, -11.55], -0.047, 78],
  ['corner', '기둥 바깥쪽', 4, [159, -1], 0.069, 82],
  ['curve', '수족관 옆 통로', 7, P(-8, 5.4), 0.14, 81],
  ['reach', '상단 격자', 8, P(-8, 11.2), 0.17, 76],
  ['brick', '벽돌 광장', 10, P(-6.38, 26), 0.019, 75],
  ['white', '수족관 방향', 11, P(-6.72, 1), 0.12, 76],
  ['waves', '물결 벤치', 12, P(-0.37, 12.7), 0.064, 80],
  ['tiffany', '건너편 외벽', 13, P(24, 9), 0.127, 80],
  ['blue', '파란 차양', 14, P(-5.38, 13.7), 0.082, 76],
  ['timber', '첫 그늘막', 15, P(-2.61, 29.56), 0.035, 82],
  ['blade', '세로 간판', 16, P(-9.75, 36.5), 0.536, 81],
  ['leaves', '큰 잎 화단', 17, P(-3.73, 38.32), 0.014, 76],
  ['tables', '야외 테이블', 18, P(-7.62, 41.74), 0.039, 73],
  ['pair', '그늘막 사이', 19, P(-3.64, 45.38), 0.023, 80],
  ['orange', '주홍색 창벽', 20, P(-8.33, 53.66), 0.215, 79],
  ['rail', 'ABC 스토어', 21, P(-8.5, 56.37), 0.07, 77],
  ['red', '빨간 차양', 22, P(-7.54, 59.32), 0.221, 79],
]
export const southWalkViews = views.map(([id, label, i, [a, b], p]) => {
  const [x, z] = southPath[i]
  return ['sw-' + id, '남관 거리 · ' + label, x, z, Math.atan2(x - a, z - b), p, 0]
})
export const southWalkAngles = views.map((v) => v[5])
export const southWalkTours = views.map(([, , i]) =>
  i < 14 ? southPath.slice(i) : southPath.slice(0, i + 1).reverse(),
)
export function southLook(x, z, last) {
  const ahead = last === southPath.at(-1)
  if (!ahead && last !== southPath[0]) return null
  const [, s] = localSouth(x, z)
  if (x < 153.5) {
    if (x < 142) return ahead ? [144,-12,.05] : [141.34,-9.14,-.06]
    return ahead ? [155,-6,.06] : [141.34,-11.8,.06]
  }
  if (s < 0)
    return ahead
      ? [...arc(-3.74, Math.min(bend, Math.atan2(z + 7, 194.5 - x) + 0.28)), 0.035]
      : [...arc(-4, Math.max(0.095, Math.atan2(z + 7, 194.5 - x) - 0.29)), 0.021]
  const d = ahead ? 1 : -1
  const side =
    s < 12 ? -8.3 : s < 24 ? -4 : s < 34 ? -6.7 : s < 43 ? -3.1 : s < 53 ? -8 : s < 60 ? -3.4 : -7.42
  return [...P(side, s + 8 * d), s < 14 ? 0.11 : 0.018]
}
