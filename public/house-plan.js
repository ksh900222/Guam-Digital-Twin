// Beach House Grill, 02:45–03:35. The sea is on the left as z decreases.
// Match the existing upper and lower landings, then curve away from the screen.
import { walkHeight } from './beach-gate.js'
import { deckY } from './splash-plan.js'
export const carts = [
  [12.98, 1.88],
  [12.92, -1.07],
]
export const railZ = -10.91
export const gateZ = -42.4
export const barFloor = deckY + 0.09
export const porch = [13.95, gateZ]
export const screenX = 14.28
export const curve = [
  [12.4, 6, 15.43],
  [12.4, -6, 15.43],
  [12.15, -9, 15.43],
  [11.56, -12, 14.12],
  [11.19, -13.2, 13.92],
  [11.19, -27.81, 13.92],
  [11.08, -30.73, 13.54],
  [10.68, -32.6, 12.95],
  [9.63, -34.62, 11.81],
  [9.21, -36.78, 11.31],
  [9.72, -38.4, 11.94],
  [10.64, -40.27, 12.61],
  [10.92, -42.4, 13.26],
  [10.82, -44.25, 13.09],
  [10.34, -46.8, 12.73],
]
export function bounds(z) {
  for (let j = 1; j < curve.length; j++) {
    const [a, b, c] = curve[j - 1],
      [A, B, C] = curve[j]
    if (z >= B) {
      const t = Math.min(1, Math.max(0, (z - b) / (B - b)))
      const u = t * t * (3 - 2 * t)
      return [a + (A - a) * u, c + (C - c) * u]
    }
  }
  return [10.34, 12.73]
}
// At the head of the beach ramp the retaining edge swings away.
export const lip = (z) => (Math.abs(z - railZ) <= 1.04 ? 11.56 : bounds(z)[0])
export const houseLane = (x, z) =>
  z <= -9 && z >= -46.8 && x >= lip(z) && x <= (Math.abs(z - gateZ) < 0.93 ? 13.26 : bounds(z)[1])
export const atGrill = (x, z) => z <= -31.49 && z >= -46.68 && x >= 13.26 && x < 22.61
export const link = (x, z) => Math.abs(z - railZ) < 0.88 && x >= 8.04 && x <= 12.4
export const pathHeight = (x, z) =>
  atGrill(x, z) ? barFloor : link(x, z) ? deckY - Math.max(0, 11.56 - x) * 0.36 : walkHeight(z)
const path = [
  [13.91, 16.45],
  [13.91, 9.53],
  [13.93, 4.05],
  [13.92, 0],
  [13.92, -4.8],
  [13.32, -6.48],
  [13.78, -10.75],
  [12.69, -12.49],
  [12.51, -15.84],
  [12.22, -20.15],
  [12.4, -23.63],
  [12.42, -27.94],
  [11.46, -28.58],
  [11.7, -32.58],
  [10.69, -34.65],
  [10.26, -36.78],
  [10.89, -38.4],
  [11.63, -40.27],
  [12.03, gateZ],
]
const branch = [path[5], path[6], [16.13, -10.75], [18.56, -10.75], [18.48, -13.6], [18.57, -16.04]]
const door = [...path, porch, [15.12, gateZ], [16.84, gateZ], [16.84, -39.1], [16.84, -37.58]]
const shots = [
  ['rental', '튜브와 해변길', 0, 13.55, 5, -0.086, 77],
  ['carts', '카트 너머', 2, 13.61, -8, -0.045, 76],
  ['notice', '안내판', 4, 14.74, -11.56, -0.041, 76],
  ['fork', '놀이풀 갈림길', 5, 15.03, -12.28, 0.043, 63],
  ['screen', '격자와 커튼', 7, 13.44, -20.6, -0.033, 76],
  ['boats', '대여 보트', 9, 12.25, -26.74, 0.072, 68],
  ['reverse', '격자에서 뒤로', 10, 13.55, -15.74, -0.03, 77],
  ['bend', '굽은 길', 12, 14.65, -38.82, 0.067, 65],
  ['eaves', '낮아지는 처마', 14, 14.42, -40.12, -0.017, 81],
  ['gate', '그릴 입구', 17, 15.13, gateZ, -0.033, 79],
  ['tables', '철판 테이블', 21, 18.48, -37.5, -0.084, 83],
  ['return', '해변길로', 23, 16.39, -43.64, -0.078, 82],
]
export const houseViews = shots.map(([key, label, i, u, v, p]) => {
  const [x, z] = door[i]
  return ['house-' + key, '비치 하우스 · ' + label, x, z, Math.atan2(x - u, z - v), p, 0]
})
export const houseAngles = shots.map((s) => s[6])
export const houseTours = shots.map(([key, , i]) => {
  if (key === 'fork') return branch
  if (key === 'reverse' || key === 'return') return door.slice(0, i + 1).reverse()
  return door.slice(i)
})
export function houseLook(x, z, end) {
  if (end === branch.at(-1)) return x < 16.8 ? [18, -11.42, -0.025] : [22, -19.3, -0.06]
  if (end === door.at(-1)) {
    if (z > -9) return [14, z - 7, -0.065]
    if (z > -30) return [12.86, z - 7, -0.059]
    if (z > -39 && x < 14) return [12.4, z - 5.3, -0.063]
    return x < 15 ? [16.84, gateZ, -0.069] : [17.81, -36.83, -0.052]
  }
  if (end === path[0]) {
    if (x >= 14 && z < -35) return [12.7, gateZ, -0.075]
    if (z < -31) return [bounds(z + 4)[0] + 1.05, z + 4, -0.052]
    return [13.86, z + 7, -0.07]
  }
  return null
}
