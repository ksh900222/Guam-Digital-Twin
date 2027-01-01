// JfYkAyXpAIc 04:15–04:54. +X inland, +Z towards Thani.
// Cut at 04:45. The return around the end wall is an inferred connection.
import { gardenCrossing, wallBend } from './layout.js'
// The gate, walk limits and stone wing share the same front face.
export const gardenWing = {x:54.96, z:102.32, angle:.11, width:8.4, depth:15.4}
export function gardenFace(x) {
  const g=gardenWing
  return g.z - (g.depth / 2 + (x - g.x) * Math.sin(g.angle)) / Math.cos(g.angle)
}
export const gateX = 56.58,
  gateZ = 89.98
export const planter = [46.9, 114.95]
export const signs = [
  [48.07, 100.63],
  [47.1, 112.87],
]
export const apron = { x: 47.66, z: 111.1, w: 3.33, d: 4.69 }
export function onApron(x, z) {
  return Math.abs(x - apron.x) < apron.w / 2 && Math.abs(z - apron.z) < apron.d / 2
}
export function laneRise(x, z) {
  return onApron(x, z) ? 0.083 * Math.min(1, (apron.d / 2 - Math.abs(z - apron.z)) / 0.74) : 0
}
const lane = [
  [53.39, 90.55],
  [54.43, 92.31],
  [53.84, 93.52],
  [52, 93.92],
  [50.16, 94.13],
  [49.1, 95.4],
  [48.34, 96.81],
  [48.85, 99.14],
  [48.89, 101.84],
  [48.8, 104.65],
  [48.9, 106.46],
  [48.02, 108.67],
  [47.93, 111.11],
  [48.36, 112.78],
  [48.74, 114.97],
  [48.51, 116.26],
]
const approach = [...gardenCrossing.slice(9, -wallBend.length), ...wallBend.slice(0, 5)]
const shots = [
  ['gate', '도로 쪽 문', 0, 75, 86.7, -0.016, 66],
  ['slats', '건너편 세로살', 0, 76, 81, 0.164, 58],
  ['turn', '담장 모서리', 2, 49.1, 94.36, -0.079, 73],
  ['wall', '녹화벽 입구', 6, 49.32, 104.42, -0.066, 64],
  ['recess', '석재 문간', 7, 46.73, 101.7, -0.089, 72],
  ['leaves', '벽 끝에서', 10, 48.64, 113, -0.161, 55],
  ['tree', '나무 화단', 11, 47.65, 115.29, -0.106, 69],
  ['channel', '수로 쪽', 14, 51.57, 122, -0.101, 72],
  ['back', '정원으로', 15, 48.3, 108, -0.058, 70],
]
export const laneViews = shots.map(([key, title, i, u, v, p]) => {
  const [x, z] = lane[i]
  return ['lane-' + key, '수영장 길 · ' + title, x, z, Math.atan2(x - u, z - v), p, 0]
})
export const laneAngles = shots.map((s) => s[6])
export const laneTours = shots.map(([key, , i]) =>
  key === 'back' ? [...lane].reverse().concat([...approach].reverse()) : lane.slice(i),
)
export function laneLook(x, z, end) {
  if (end === lane.at(-1)) {
    if (z < 91.87) return [72, 83, 0.08]
    if (z < 93.21) return [52, 94, -0.077]
    if (x > 50.55) return [48.9, 95.2, -0.09]
    if (z < 106) return [48.62, z + 6, -0.088]
    if (z < 112) return [47.65, 116, -0.12]
    return [49.4 + (z - 112) * 0.8, 121, -0.11]
  }
  if (end === approach[0]) {
    if (z > 98) return [48.84, z - 6, -0.078]
    if (z > 94.82) return [51, 94, -0.091]
    if (z > 91) return [54.67, 91, -0.071]
    return [x - 5, z - 3, -0.049]
  }
  return null
}
