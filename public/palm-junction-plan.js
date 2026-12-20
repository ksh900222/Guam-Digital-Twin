import { bridges, doorstep } from './layout.js'

// 05:45–48 and 05:53–55. Keep the bridge axis and the existing hotel path.
// The reverse cut establishes the side of the planting, not its exact length.
export const bedEdge = [
  [31.4, 136.28],
  [32.32, 136.29],
  [33.32, 136.53],
  [34.52, 137.29],
  [36.17, 138.48],
  [37.7, 139.48],
  [39.5, 140.65],
]
export const marker = [32.59, 134.19]
export const post = [30.43, 133.59]
const [end, start] = bridges[1]
const deck = (z) => [end[0] + ((start[0] - end[0]) * (z - end[1])) / (start[1] - end[1]), z]
const crossing = [start.slice(), deck(128.66), deck(130.1), deck(131.7), deck(132.93), end, doorstep.at(-1)]
const hotel = [
  ...crossing,
  ...doorstep
    .slice(5, -1)
    .reverse()
    .map((p) => p.slice()),
]
const grill = [...crossing, [30.84, 135.15], [27.3, 135.12], [24.62, 134.98]]
const shots = [
  ['approach', '긴 다리', hotel, 1, 3.021, 0.027, 72],
  ['gate', '야자 화단', hotel, 2, 2.928, 0.115, 68],
  ['sign', '세 줄 방향 표지', hotel, 3, 2.803, 0.165, 69],
  ['high', '유리동 모서리', hotel, 4, 3.02, 0.57, 73],
  ['junction', '다리 끝', hotel, 5, 3.03, 0.21, 73],
  ['left', '호텔로 가는 길', hotel, 6, -2.14, 0.025, 72],
  ['right', '그릴로 가는 길', grill, 6, 1.68, 0.024, 72],
  ['bay', '식당에서 다리로', grill.slice().reverse(), 2, -1.67, -0.02, 71],
  ['back', '난간 너머', hotel.slice().reverse(), 2, 0.73, 0.055, 72],
  ['return', '호텔에서 다리로', hotel.slice().reverse(), 0, 1.064, 0.012, 72],
]
export const forkViews = shots.map(([key, name, path, i, yaw, pitch]) => [
  'palms-' + key,
  '야자 갈림길 · ' + name,
  ...path[i],
  yaw,
  pitch,
  0,
])
export const forkAngles = shots.map((s) => s.at(-1))
export const forkTours = shots.map(([, , path, i]) => path.slice(i))
export function forkLook(x, z, dest) {
  if (dest === hotel.at(-1)) {
    if (z < 132.3) return [32.43, 136.52, 0.046]
    if (x < 34.7) return [36.52, 137.5, -0.055]
    return [43.82, 139.83, -0.06]
  }
  if (dest === grill.at(-1)) return [21.69, 134.88, -0.036]
  if (dest !== hotel[0]) return null
  if (x > 36.75) return [33.9, 135.51, -0.025]
  if (x < 32) return [33.95, 133.22, -0.08]
  return [33.93, 127 - 0.7 * Math.max(0, 134 - z), -0.07]
}
