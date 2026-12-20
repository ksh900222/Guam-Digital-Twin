// JfYkAyXpAIc, 02:35 and 02:41–43. The lagoon, sign and play area
// are separated by edits. Fit the latter to the lower beach walk.
export const deckY = 2.13
export const playY = deckY - 0.115
export const pool = { west: 19.15, east: 28.62, near: -12.68, center: 20.88, bow: 0.041, far: -28.48 }
// The parapet bends away from the lens towards the tiled bank.
// Use one profile for the coping, pool surface, refraction and walking.
export const front = (x) => pool.near - pool.bow * (x - pool.center) ** 2
export const rim = Array.from({ length: 25 }, (_, i) => {
  const x = pool.west + ((pool.east - pool.west) * i) / 24
  return [x, front(x)]
})
export const isPlayWater = (x, z) => x > pool.west && x < pool.east && z < front(x) && z > pool.far
export const inCourt = (x, z) => x >= 12.4 && x <= 30.4 && z >= -30.25 && z <= -9.05
export const lowerGround = (x, z, h) => {
  if (z >= -9 || z <= -53 || x < 15 || x > 36) return h
  const t = Math.min(1, (x - 15) / 3, (36 - x) / 5, (-9 - z) / 2, (z + 53) / 6)
  return h - Math.max(0, h - (playY - 0.35)) * t
}
export const sign = [12.59, 25.84]
export const cannons = [
  [21.61, -15.49],
  [24.69, -15.53],
]
export const streams = [
  [21.61, 0.7, -15.49, 22.85, -18.55, 1.33],
  [24.69, 0.69, -15.53, 23.55, -18.18, 1.17],
  [21.12, 2.98, -20.78, 20.47, -18.21, 0.18],
  [25.85, 2.91, -20.53, 26.35, -19.68, 0.04],
]
const walk = [
  [14.63, 25.84],
  [13.92, 20],
  [13.92, 6],
  [13.92, -7.6],
  [14.05, -10.58],
  [18.56, -10.75],
  [25.38, -11.06],
  [25.81, -11.14],
  [26.25, -11.26],
]
const side = [walk[5], [18.48, -13.6], [18.57, -16.04], [18.53, -19.09], [18.47, -22.69], [18.44, -26.85]]
const shots = [
  ['sign', '세 갈래 안내판', walk, 0, 12.58, 25.84, 0.44, 73],
  ['turn', '해변길에서', walk, 3, 18, -12.5, -0.045, 74],
  ['wall', '낮은 담장', walk, 6, 22.44, -20.67, -0.014, 66],
  ['sail', '삼각 차양', walk, 7, 22.53, -20.72, -0.018, 66],
  ['tiles', '타일 벽', walk, 8, 22.6, -20.67, -0.027, 67],
  ['corner', '풀 모서리', side, 1, 23.71, -21.2, -0.04, 76],
  ['slide', '두 미끄럼틀', side, 2, 23.64, -20.67, -0.018, 78],
  ['bench', '벤치 옆 통로', side, 3, 21.73, -24.69, -0.07, 75],
  ['back', '해변길로', side, 5, 19.36, -14.4, -0.09, 75],
]
export const splashViews = shots.map(([key, label, path, i, a, b, pitch]) => {
  const [x, z] = path[i]
  return ['splash-' + key, '놀이풀 · ' + label, x, z, Math.atan2(x - a, z - b), pitch, 0]
})
export const splashAngles = shots.map((s) => s[7])
export const splashTours = shots.map(([, , path, i]) => {
  if (path === side) return i === 5 ? [...side].reverse().concat(walk.slice(2, 5).reverse()) : side.slice(i)
  if (i < 5) return walk.slice(i)
  return [...walk.slice(5, i + 1).reverse(), ...side.slice(1)]
})
export function splashLook(x, z, last) {
  if (last === walk.at(-1)) {
    if (z > -6) return [14, z - 6, -0.055]
    if (x < 19) return [21, -12.73, -0.02]
    return [23.8, -21.16, 0.015]
  }
  if (last === side.at(-1)) return x > 19.4 ? [18.4, -14, -0.08] : [22.72, Math.min(-20.78, z - 2), -0.07]
  if (last === walk[2]) {
    if (z < -13) return [20.4, z + 4, -0.1]
    if (x > 15) return [13, -10, -0.07]
    return [14, z + 6, -0.03]
  }
  return null
}
