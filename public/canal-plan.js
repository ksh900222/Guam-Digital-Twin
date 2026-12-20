import { islandWalk } from './layout.js'

// JfYkAyXpAIc 04:52–05:06 and the reverse view at 07:48.
// X points inland. The long face and all four falls follow the same batter.
export const wallX = (z) => 54.86 - 0.14 * (z - 112.195)
export const wallYaw = -Math.atan(0.14)
export const outlets = [115.16, 119.21, 123.26, 127.31].map((z) => [wallX(z), z])
export const railZ = 117.02
export const waterEntry = [50.22, 116.47]
export const palmBed = [49.68, 118.63]
export const pod = [42.98, 128.13]
export const bedSign = [49.72, 113.64]
// The camera circles the tree toward the parasols. The continuous path to
// the hotel follows the outside of the S bed, visible from upstairs.
export const curve = [
  [48.16, 112.06],
  [48.25, 113.43],
  [48.47, 114.64],
  [48.51, 116.26],
  [48.26, 118.67],
  [48.28, 120.56],
  [47.94, 122.06],
  [46.93, 123.45],
  [45.14, 124.25],
  [43.31, 124.74],
  [41.87, 125.32],
  [40.38, 126.15],
  [39.32, 126.11],
  [38.17, 125.81],
  [37.36, 124.61],
  [36.94, 123.32],
  [36.65, 121.75],
  [36.38, 120.43],
  [36.46, 119.34],
  [35.61, 118.97],
]
const chairs = [
  [45.59, 114.06],
  [45.98, 113.48],
  [47.14, 113.4],
]
const views = [
  ['tree', '화단 앞', curve[0], 49.12, 119.32, -0.129, 68],
  ['wall', '낙수와 표지', curve[1], 53.55, 116.53, -0.134, 68],
  ['rail', '입수 손잡이', curve[2], 52.75, 117.36, -0.23, 64],
  ['shade', '파라솔 사이', chairs[0], 46.91, 120.41, -0.092, 67],
  ['curve', '돌길 굽이', curve[5], 45.17, 124.39, -0.16, 70],
  ['pod', '라탄 좌석', curve[8], 40.91, 126.44, -0.082, 72],
  ['fork', '다리 합류', curve[14], 34.62, 119.58, -0.099, 73],
  ['back', '수로로 복귀', curve.at(-1), 38.06, 125.61, -0.109, 72],
]
export const canalViews = views.map(([key, title, [x, z], a, b, p]) => [
  'canal-' + key,
  '두짓타니 수로 · ' + title,
  x,
  z,
  Math.atan2(x - a, z - b),
  p,
  0,
])
export const canalAngles = views.map((v) => v[6])
export function canalRoutes(up, down) {
  // The two approaches share the island-side abutment of the lobby bridge.
  const junction = islandWalk[1]
  const forward = up.indexOf(junction)
  const back = down.indexOf(junction)
  if (forward < 0 || back < 0) throw Error('Missing canal bridge junction')
  const fromCurve = views.map(([key, , p]) => {
    if (key === 'back') return [...curve].reverse()
    const path = key === 'shade' ? [...chairs, ...curve.slice(1)] : curve.slice(curve.indexOf(p))
    return [...path, ...up.slice(forward)]
  })
  // The down escalator has its own lane. Rejoin the water-side path on the island.
  return [...fromCurve, [...down.slice(0, back + 1), ...[...curve].reverse()]]
}
export function canalLook(x, z, reverse) {
  if (x < 35.25 || x > 50.2 || z < 111.7 || z > 127.1) return null
  if (reverse) {
    if (x < 37.55) return [38.6, 126.35, -0.16]
    if (x < 41.1) return [43, 126.09, -0.12]
    if (x < 45.89) return [47.54, 123.87, -0.098]
    if (z > 120) return [49.12, 118.71, -0.118]
    return [48.16, 112.06, -0.1]
  }
  if (z < 114.5 && x < 47.6) return [48.38, 114.03, -0.06]
  if (z < 115.6) return [53.5, 118.2, -0.127]
  if (x > 44 && z < 119.5) return [48.44, 122.45, -0.099]
  if (x > 47.4) return [46.06, 124.13, -0.131]
  if (x > 43.2) return [42.91, 126.47, -0.095]
  if (x > 39.54) return [38.32, 125.92, -0.145]
  if (x > 37.62) return [36.36, 123.65, -0.121]
  return [34.85, 119.37, -0.097]
}
