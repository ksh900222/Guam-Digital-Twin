// 01:59–02:11. A cross-path, two short rises separated by a flat
// landing, then a left turn down three steps into the lagoon garden.
// Heights tie the observed landings into the existing terrain, in metres.
import { dbAccess, beachGate as gate } from './layout.js'
export const lowerFoot = 8.52,
  forkHeight = 2.94
export const walkHeight = (z) => 2.13 + (forkHeight - 2.13) * Math.max(0, Math.min(1, (z - 6) / 22))
export const sections = [
  // start, finish, elevation at start and end, number of risers
  [15.5, 16.94, forkHeight, 3.66, 4],
  [16.94, 18.18, 3.66, 3.66, 0],
  [18.18, 19.26, 3.66, 4.2, 3],
  [19.26, 23.94, 4.2, 4.68, 0],
  [23.94, 24.28, 4.68, 4.68, 0],
]
export function gateHeight(x) {
  for (const [a, b, h, H] of sections) if (x <= b) return h + (H - h) * Math.max(0, (x - a) / (b - a))
  return 4.68
}
const positions = [
  dbAccess[0],
  [lowerFoot, gate],
  dbAccess[2],
  [14.88, gate],
  [17.85, gate],
  [21.88, gate],
  [22.4, gate],
  ...dbAccess.slice(6),
]
// Include every change of grade. Straight walking segments must stay
// above the physical stairs at the junction with the cross-path.
export const beachApproach = [
  ...positions.slice(0, 2),
  [12.4, gate],
  ...positions.slice(2, 4),
  [15.5, gate],
  [16.94, gate],
  positions[4],
  [18.18, gate],
  [19.26, gate],
  ...positions.slice(5, 7),
  [23.94, gate],
  positions[7],
  [25.61, 29.545],
  positions[8],
  [25.85, 28.345],
  ...positions.slice(9),
]
const shots = [
  ['sand', '모래사장', 0, 17, 31, 0.22, 78],
  ['base', '해변에서 올려보기', 1, 16, 31, 0.34, 77],
  ['fork', '해변길 갈림길', 2, 16.3, 26.8, -0.105, 82],
  ['lower', '아래 손잡이', 3, 18, 29, 0.127, 82],
  ['rest', '중간참', 4, 22, 30.1, 0.02, 78],
  ['landing', '상부 산책로', 5, 27, 31, -0.066, 76],
  ['turn', '풀로 내려가기', 7, 27.65, 20, -0.174, 77],
  ['fall', '작은 폭포', 8, 30.1, 26.74, -0.116, 78],
  ['notice', '푸른 안내판', 8, 28.03, 17, -0.031, 72],
  ['seat', '안전 의자', 10, 22.9, 18, -0.061, 79],
  ['bar', '팔각 바', 11, 32, 12.2, -0.063, 76],
  ['shade', '파라솔', 12, 21.2, 8, -0.086, 77],
  ['back', '풀에서 계단으로', 12, 25.9, 28, -0.034, 77],
  ['sea', '바다 쪽으로', 6, 14, 31, -0.355, 78],
]
export const gateViews = shots.map(([id, name, j, u, v, p]) => {
  const [x, z] = positions[j]
  return ['gate-' + id, '해변 계단 · ' + name, x, z, Math.atan2(x - u, z - v), p, 0]
})
export const gateAngles = shots.map((v) => v[6])
export const gateTours = shots.map(([, , i], j) => {
  const start = beachApproach.indexOf(positions[i])
  return j >= 12 ? beachApproach.slice(0, start + 1).reverse() : beachApproach.slice(start)
})
export function gateLook(x, z, last) {
  const forward = last === beachApproach.at(-1)
  if (!forward && last !== beachApproach[0]) return null
  if (z < 28.2) {
    if (!forward) return [25.58, 30, -0.045]
    // Follow the pool coping around the pergola, then look across the
    // lagoon at the bar instead of continuing straight into the hedge.
    const bend = Math.min(1, Math.max(0, (13 - z) / 6))
    const across = Math.min(1, Math.max(0, (x - 25) / 4.5))
    const angle = 0.197 + bend * (1.19 + 1.04 * across)
    return [x + 5 * Math.sin(angle), z - 5 * Math.cos(angle), -0.09]
  }
  if (forward) {
    if (x < 14) return [16, gate, 0.21]
    if (x < 22) return [25.4, gate, 0.092 - 0.034 * (x - 14)]
    return [27.1, gate - Math.min(11, (x - 22) * 3.1), -0.18]
  }
  if (z < 30) return [25.58, 32, -0.01]
  return [x - 6, gate, x > 11 && x < 23 ? -0.32 : -0.14]
}
