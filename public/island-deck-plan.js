import { bridges, islandWalk } from './layout.js'

// 05:06–05:25. Rounded point inside the angle between the two spans.
export const nose = [
  [31.56, 119.15],
  [31.71, 118.75],
  [32.13, 118.46],
  [32.61, 118.39],
  [33.01, 118.55],
  [33.25, 118.92],
  [33.33, 119.47],
  [33.13, 120.56],
  [32.44, 120.88],
]
export const waterSeat = [29.84, 129.61, -2.91]
export const marker = [31.71, 118.85]
export const basket = [33.52, 119.33]
export const caution = [35.84, 116.83]
const along = ([[x, z], [a, b]], t) => [x + (a - x) * t, z + (b - z) * t]
const [sea, hotel] = bridges
const walk = [
  hotel[0].slice(),
  along(hotel, 0.5),
  hotel[1],
  [34.69, 116.96],
  islandWalk[2],
  [31.54, 117.27],
  sea[1],
  along(sea, 0.77),
  along(sea, 0.5),
  along(sea, 0.27),
  along(sea, 0.135),
  sea[0],
  islandWalk[5],
  [16.82, 124],
]
// A cut at 05:20 changes the direction of view. The reverse walk is inferred.
const shots = [
  ['approach', '호텔에서 섬으로', 0, 34.87, 118.53, -0.093, 67],
  ['pair', '두 갈래', 3, 31.68, 120.85, -0.028, 67],
  ['hotel', '호텔 쪽 다리', 3, 34.27, 124.82, -0.065, 67],
  ['turn', '화단을 돌아', 4, 28.95, 120.61, -0.095, 69],
  ['marker', '다리 입구', 5, 25.63, 120.54, -0.094, 68],
  ['cross', '유리 난간', 7, 20.47, 122.32, -0.095, 67],
  ['tree', '해변 쪽 나무', 8, 19.9, 125.38, -0.036, 65],
  ['channel', '다리 사이 수로', 10, 33.31, 126.74, -0.083, 69],
  ['back', '섬을 돌아보며', 9, 32.46, 110.52, -0.041, 69],
  ['return', '계단에서 호텔로', 13, 24.38, 120.53, -0.038, 68],
]
// Lean towards the right rail on the way back. Leave the through route centred.
function station(i) {
  const [x, z] = walk[i]
  return i === 10 ? [x + 0.35, z + 0.719] : walk[i]
}
export const spanViews = shots.map(([key, name, i, a, b, p]) => {
  const [x, z] = station(i)
  return ['span-' + key, '두짓타니 다리 · ' + name, x, z, Math.atan2(x - a, z - b), p, 0]
})
export const spanAngles = shots.map((s) => s[6])
export const spanTours = shots.map(([, , n]) => {
  if (n === walk.length - 1) return walk.slice().reverse()
  return [station(n), ...walk.slice(n + 1)]
})
export function spanLook(x, z, end) {
  if (end === walk[0]) {
    if (x < 22) return [28.6, 118.4, -0.05]
    if (x < 30.6) return [34.38, 116.62, -0.105]
    if (x < 33.2) return [35.1, 117.48, -0.11]
    return [33.18, 133.91, -0.081]
  }
  if (end !== walk.at(-1)) return null
  if (z > 120.1 && x > 32.9) return [34.68, 116.75, -0.1]
  if (x > 33.1) return [31.21, 118.26, -0.109]
  if (x > 28.2) return [22.52, 121.39, -0.09]
  if (x > 23.1) return [20.17, 123.85, -0.132]
  return [14.28, 124.53, -0.194]
}
