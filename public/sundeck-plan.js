// Sea is -X. Fixed outline from the registered aerial, movable seats from 03:58–04:14.
export const shells = [
  [22.52, 62.8],
  [22.97, 66.22],
  [23.73, 72.54],
  [24.12, 75.88],
  [24.6, 79.22],
  [25.02, 82.53],
]
export const chaiseBays = [62.9, 66.25, 69.58, 72.91, 76.24, 79.57, 82.9]
export const seaEdge = (z) => 15.23252 + (z - 60.72953) * 0.08202
export const stones = [
  [33.48, 70.93],
  [30.31, 71.25],
]
export const rails = [
  [
    [27.96, 67.57],
    [26.72, 68.03],
    [26.49, 68.36],
  ],
  [
    [28.15, 71.47],
    [27.54, 71.29],
    [26.83, 71.39],
  ],
]
const arrival = [
  [38.78, 70.33],
  [37.47, 69.52],
  [36.6, 68.9],
  [35.04, 69.19],
  [32.82, 69.54],
  [28.66, 69.65],
  [27.64, 69.58],
  [27.26, 69.5],
  [25.18, 69.5],
  [21.99, 69.5],
  [21.65, 73],
  [22, 78],
  [22.4, 81.8],
]
export const deckBeachWalk = [
  [1.3, 69.35],
  [1.57, 73.6],
  [2.15, 78.15],
]
const north = [arrival[9], [21.15, 66.65], [20.94, 61.5]]
const shots = [
  ['awning', '차양 안쪽', 0, 40.35, 64, 0.078, 73],
  ['fork', '정원 갈림길', 2, 39.68, 71.28, 0.085, 73],
  ['stone', '돌기둥 옆길', 5, 37.5, 70.55, 0.087, 69],
  ['sign', '유리 옆 표지', 6, 25.27, 66.71, -0.266, 68],
  ['entry', '널길 입구', 5, 16, 72.65, -0.112, 74],
  ['left', '남쪽 좌석', 7, 21.2, 77.8, -0.164, 74],
  ['right', '북쪽 좌석', 8, 17.59, 63.6, -0.14, 70],
  ['back', '정원으로', 12, 22, 76, -0.106, 68],
  ['shore', '모래사장에서', 0, 16, 71.48, 0.112, 66],
  ['bays', '차양 아래', 2, 16, 74.7, 0.056, 62],
]
export const sunViews = shots.map(([k, title, i, u, v, p], n) => {
  const [x, z] = (n < 8 ? arrival : deckBeachWalk)[i]
  return ['sun-' + k, '바다 데크 · ' + title, x, z, Math.atan2(x - u, z - v), p, 0]
})
export const sunAngles = shots.map((s) => s[6])
export const sunTours = shots.map(([k, , i], n) =>
  n === 8
    ? deckBeachWalk
    : n === 9
      ? [...deckBeachWalk].reverse()
      : k === 'right'
        ? [arrival[i], ...north]
        : k === 'back'
          ? [...arrival].reverse()
          : arrival.slice(i),
)
export function sunLook(x, z, end) {
  if (end === deckBeachWalk[0] || end === deckBeachWalk.at(-1)) return [16, 73 + (z - 73) * 0.5, 0.105]
  if (end === north.at(-1)) return [x - 3, z - 5, -0.13]
  if (end === arrival.at(-1)) {
    if (x > 37.6) return [36.18, 69.59, -0.04]
    if (x > 23) return [x - 5, 69.5, -0.12]
    return [x - 2, z + 5, -0.145]
  }
  if (end === arrival[0]) return z > 71 ? [22, z - 5, -0.09] : [x + 5, x > 35 ? 69 : 69.5, -0.04]
  return null
}
