import { dining, shelfWalk } from './layout.js'

// 05:34–44. Cut a square stair mouth into the rounded end of the lagoon.
// Coordinates shared by the perimeter, rail and refracted floor.
export const entry = { left: 22.13, right: 23.53, lip: 116.61, run: 0.345, rise: 0.23, count: 4 }

// Feet follow the visible submerged treads before the swimmer floats.
// The camera's normal damping smooths each individual riser.
export function entryEye(x, z) {
  const { left, right, lip, run, rise, count } = entry
  if (x < left || x > right || z > lip || z <= lip - count * run) return 0.46
  return 1.64 - rise * (1 + Math.floor((lip - z) / run))
}

export function stairMouth(ring) {
  const { left, right, lip } = entry
  const start = ring.findIndex(([x, z]) => x <= right && x > left && z > 114 && z < 117)
  if (start < 1) throw Error('Missing lagoon approach')
  const end = ring.findIndex(([x], i) => i > start && x < left)
  if (end < 0) throw Error('Missing shelf side')
  const edge = (i, x) => {
    const [a, z] = ring[i - 1],
      [b, t] = ring[i]
    return [x, z + ((x - a) * (t - z)) / (b - a)]
  }
  return [
    ...ring.slice(0, start),
    edge(start, right),
    [right, lip],
    [left, lip],
    edge(end, left),
    ...ring.slice(end),
  ]
}

const walk = [
  dining[0].slice(),
  [19.74, 127.13],
  [19.27, 124.91],
  [19.08, 123.15],
  [20.19, 122.56],
  [21.17, 121.53],
  [21.21, 120.09],
  [21.46, 119.38],
  [21.66, 117.24],
  shelfWalk[1],
  [shelfWalk[0][0], 112.16],
  [shelfWalk[0][0], 109],
]
const shots = [
  ['aisle', '식당에서 계단참으로', 0, 0.056, -0.097, 65],
  ['fans', '산호 장식', 4, -2.55, 0.075, 69],
  ['gate', '타씨그릴 입구', 4, -3.032, 0.054, 63],
  ['patio', '처마 아래', 1, -3.05, 0.016, 66],
  ['bay', '해변 정자', 3, 0.38, -0.074, 66],
  ['hedge', '꽃울타리', 4, 0.12, -0.129, 69],
  ['bend', '물가 굽이', 5, -0.051, -0.17, 68],
  ['steps', '입수 손잡이', 7, 0.097, -0.139, 64],
  ['shelf', '횡단 턱', 8, 0.285, -0.171, 68],
  ['return', '물가에서 식당으로', 11, -3.08, -0.11, 66],
]
export const porchViews = shots.map(([key, name, i, yaw, pitch]) => [
  'porch-' + key,
  '타씨그릴 산책 · ' + name,
  ...walk[i],
  yaw,
  pitch,
  0,
])
export const porchAngles = shots.map((s) => s[5])
export const porchTours = shots.map(([, , i]) =>
  i === walk.length - 1 ? walk.slice().reverse() : walk.slice(i),
)
export function porchLook(x, z, end) {
  if (end === walk[0]) {
    if (z < 117) return [21.68, 119.88, -0.16]
    if (z < 121.52) return [19.1, 123.3, -0.1]
    return [20.24, 132.7, -0.033]
  }
  if (end !== walk.at(-1)) return null
  if (z > 124.1) return [18.9, 121.1, -0.094]
  if (z > 122.2) return [18.63, 117.7, -0.086]
  if (z > 118.1) return [21.94, 115.45, -0.156]
  return [21.69, 103.2, -0.117]
}
