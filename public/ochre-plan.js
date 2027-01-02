// 03:36–03:44, north edge of the main pool. The turn beyond the top
// step is inferred between the visible parapet and the existing terrace.
import { beach, parapet } from './layout.js'
export const kiosk = beach(592, 715)
export const foot = 40.86,
  axis = 6.47,
  rise = 2.58,
  run = 0.32,
  mid = foot + 8 * run,
  restart = mid + 0.99,
  top = restart + 7 * run
export const profile = [
  [foot, 0],
  [mid, 8],
  [restart, 8],
  [top, 15],
]
export const elevation = (x) =>
  (rise / 15) * Math.min(15, Math.max(0, (x - foot) / run) - Math.min(0.99, Math.max(0, x - mid)) / run)
export const garden = [
  [37.24, 5.49],
  [38.85, 3.45],
  [40.25, 2.52],
  [42.3, 1.79],
  [44.38, 1.67],
  [47, 0.99],
  [49.06, 0.91],
]
const upper = (x, z) =>
  (x >= top && x < 52.55 && z >= 4.16 && z < 13.32) || (x >= 51.4 && x < 59.6 && z > 11.7 && z < 13.8)
export function onOchre(x, z) {
  return (x >= foot && x < top && Math.abs(z - axis) < 1.04) || upper(x, z)
}
// null leaves the ordinary pool, slide and terrace tests in control.
export function ochrePass(x, z, onPath) {
  if (x < 21 || x > 60 || z > 15 || z < -0.3) return null
  if (x >= 58.02 && x <= 58.57 && z < 13.02 && z > 11.7) return false
  if (x < 48.24 && x > top && z >= 7.78 && z < 12.45) return false
  if (x > 49 && x < 50.72 && z >= 4.6 && z < 7.4) return false
  // Keep the approach open on the stair side. Round the end of the
  // parapet with the same clearance used on the terrace glass.
  if (x >= top && z >= parapet.z-.1-.27 && z < 13.8 &&
      x <= parapet.x+parapet.cap+.38) return false
  if (upper(x, z))
    return (
      (x > 46.82 && x < 52.1 && z > 5.38 && z < 12.87) ||
      (x <= 46.82 && Math.abs(z - axis) < 0.64) ||
      (x > 50.5 && z > 12.01 && z < 13.8 && (x > parapet.x+parapet.cap+.38 || z < 12.87))
    )
  if (x >= foot && x < top && z >= axis - 1.08 && z <= axis + 1.08) return Math.abs(z - axis) < 0.64
  if (x >= 40.12 && x < foot && z >= 5.12 && z < 5.65) return false
  if (x >= 37 && x < 52.55 && z < 5.4) {
    if (onPath(x, z, garden, 0.81)) return true
    if (x > 40.12 && x < 44.58 && z > 4.13 && z < 5.12) return true
    return x <= 40.12 && z > 3.45 && (x < 39.62 || z > 4.38)
  }
  if (z < 5 && x >= 22 && x < 37) return z > 4.36
  if (x >= 38 && x <= 46.84 && z > 7.46 && z < 9.07) return false
  // Eight outward faces, with clearance for the projecting counter.
  const dx = Math.abs(x - kiosk[0]),
    dz = Math.abs(z - kiosk[1])
  if (Math.max(dx, dz, (dx + dz) * Math.SQRT1_2) < 3.21) return false
  return null
}
const lane = [
  [25.32, 5.81],
  [27.12, 5.94],
  [30.46, 5.59],
  [31.43, 5.88],
  [33.84, 5.86],
  [35.94, 5.53],
  garden[0],
  [39.34, 6.24],
  [40.52, axis],
  [foot, axis],
  [mid, axis],
  [restart, axis],
  [top, axis],
  [48.11, axis],
  [48.56, 8.65],
  [50.3, 10.95],
  [51.13, 12.5],
  [53.66, 12.69],
  [56.82, 13.31],
  [59.32, 13.31],
  [59.32, 11.7],
  [59.46, 8.58],
  [59.45, 4.4],
]
const branch = [...lane.slice(0, 6), ...garden]
const recess = [lane[7], [40.17, 4.79], [41.76, 4.58], [44.14, 4.59]]
const shots = [
  ['approach', '유리벽 옆길', 0, 41.24, 6.44, 0.098, 60],
  ['screen', '격자 끝', 1, 41, 7.49, 0.076, 63],
  ['counter', '풀 안내소', 2, 36.32, 8.13, 0.356, 68],
  ['board', '구조판', 3, 32.87, 8.39, 0.055, 73],
  ['steps', '손잡이와 화단', 4, 41.4, 6.79, 0.184, 63],
  ['turn', '정원 갈림길', 5, 42, 5.75, 0.152, 69],
  ['garden', '정원길', 6, 42.47, 1.85, 0.02, 66],
  ['side', '옆 통로', 7, 43.56, 4.22, -0.067, 67],
  ['up', '계단 아래', 8, 46.8, 6.47, 0.197, 68],
  ['landing', '중간 참', 11, 37.11, 7.25, -0.313, 68],
  ['deck', '상단에서 테라스로', 14, 51.93, 13, -0.058, 74],
  ['back', '홀에서 풀로', 21, 59.32, 13.3, -0.054, 69],
]
export const ochreViews = shots.map(([key, title, i, u, v, p]) => {
  const [x, z] = lane[i]
  return ['ochre-' + key, '주황 계단 · ' + title, x, z, Math.atan2(x - u, z - v), p, key === 'back' ? 1 : 0]
})
export const ochreAngles = shots.map((s) => s[6])
export const ochreTours = shots.map(([key, , i]) => {
  if (key === 'garden') return branch.slice(i)
  if (key === 'side') return recess
  if (key === 'landing' || key === 'back') return lane.slice(0, i + 1).reverse()
  return lane.slice(i)
})
export function ochreLook(x, z, end) {
  if (end === branch.at(-1)) return [x + 4, x > 40 ? 1 : 1.8, -0.04]
  if (end === recess.at(-1)) return [45, 4.53, -0.092]
  if (end === lane.at(-1)) {
    if (x < 36.8) return [41, 6.94 + 0.99 * Math.exp(-((x - 30) ** 2) / 9), 0.055]
    if (x < 46.2) return [x + 4, axis, x < 45 ? 0.195 : 0.037]
    if (x < 50.7) return [50.87, Math.min(13, z + 3.62), -0.06]
    if (x < 57.76) return [59.35, 12.63, -0.04]
    return [59.34, z - 5, -0.035]
  }
  if (end === lane[0]) {
    if (x > 58.6 && z < 12) return [58.99, 14.14, -0.066]
    if (x > 51.2) return [50.65, 12.48, -0.043]
    if (z > 7.5 && x > 48) return [48.87, 6.1, -0.073]
    return [x - 5, axis, x > 40.6 ? -0.32 : -0.04]
  }
  return null
}
