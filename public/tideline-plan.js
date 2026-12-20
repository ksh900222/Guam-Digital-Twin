// JfYkAyXpAIc 00:03, 00:33–00:47, 01:17. Positions inferred relative
// to the stair at z=124. X increases uphill. Half extents include the frame.
export const watch = [10.84, 86.51, 1.52, 1.65]
export const bin = [8.64, 89.47, 0.29, 0.29]
export const rental = [10.04, 117.76, 1.68, 1.84]
export const floats = [9.9, 119.74, 1.54, 0.49]
export const cycle = [4.72, 116.34, 1.49, 1.19]
export const boats = [
  [6.13, 118.58, 1.71, 0.46],
  [6.07, 119.61, 1.71, 0.46],
]
export const umbrellaSite = [7.36, 128.31, 1.47, 1.48]
export const blueSite = [7.19, 134.42, 1.47, 1.48]
export const shelters = [131.26, 137.22].map((z) => [8.84, z, 1.55, 1.28])
export const beds = [[7.36, 89.3, 1.3, 0.52]]
for (const x of [7.54, 11.35]) {
  for (let i = 0; i < 16; i++) {
    const z = 93.21 + i * 1.29 + (i >= 8 ? 1.78 : 0)
    beds.push([x + 0.083 * Math.sin(i * 43 + x), z + 0.067 * Math.cos(i * 3 + x), 1.32, 0.52])
  }
}
export const beachGear = [
  watch,
  bin,
  rental,
  floats,
  cycle,
  ...boats,
  umbrellaSite,
  blueSite,
  ...shelters,
  ...beds,
]
export function onBeachGear(x, z) {
  return (
    x > 3 &&
    x < 13 &&
    z > 84 &&
    z < 139 &&
    beachGear.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(z - b) < d)
  )
}

const walk = [
  [2.28, 83.1],
  [3.36, 88.8],
  [5.1, 91.55],
  [9.42, 91.75],
  [9.43, 95.8],
  [9.44, 101.8],
  [9.41, 103.78],
  [5.02, 103.78],
  [2.2, 106.7],
  [1.4, 106.9],
  [1.53, 114.7],
  [2.32, 119.6],
  [2.7, 122],
  [3.7, 124],
  [8.4, 124],
  [13.05, 124],
  [14.2, 124],
  [15.84, 124], // The height solver reaches deck level just before the last nosing.
  [16.82, 124],
]
const grill = [[1.7, 128.35], [2.56, 125.47], ...walk.slice(13)]
const shots = [
  ['watch', '감시 의자', walk[0], 10.4, 89.13, 0.14, 70],
  ['beds', '선베드 두 줄', walk[4], 9.9, 103.35, -0.115, 70],
  ['shore', '모래 쪽에서', walk[8], 9.62, 100.91, 0.104, 70],
  ['cycle', '수상 자전거', walk[9], 5.836, 115.862, 0.076, 70],
  ['rental', '대여소', walk[11], 10.01, 118.95, 0.039, 67],
  ['grill', '그릴 아래', grill[0], 8.9, 132.82, 0.159, 72],
  ['foot', '계단 아래', walk[13], 12.3, 123.38, 0.188, 73],
  ['awning', '차양과 카약', walk[15], 6.593, 116.364, -0.012, 78],
  ['palm', '야자수 너머', walk[16], 8.458, 132.187, 0.057, 69],
  ['return', '물가로 복귀', walk.at(-1), 7, 124, -0.298, 67],
]
export const strandViews = shots.map(([key, name, [x, z], a, b, p]) => [
  'strand-' + key,
  '두짓타니 해변 · ' + name,
  x,
  z,
  Math.atan2(x - a, z - b),
  p,
  0,
])
export const strandAngles = shots.map((s) => s[6])
export const strandTours = shots.map(([key, , point]) =>
  key === 'grill' ? grill : key === 'return' ? [...walk].reverse() : walk.slice(walk.indexOf(point)),
)
export function strandLook(x, z, end) {
  if (end === walk[0]) {
    if (x > 13) return [7.8, 127, -0.29]
    if (x > 6.2) return [4.83, 118.32, -0.22]
    if (z > 119) return [2.04, 115.04, -0.091]
    if (z > 108) return [2.2, 104.4, -0.055]
    if (z > 103 && x < 7.9) return [9.42, 103.14, -0.085]
    if (z > 93) return [9.43, 91.38, -0.094]
    if (x > 5.5) return [4.65, 91.04, -0.08]
    return [8.1, 83.47, 0.14]
  }
  if (end !== walk.at(-1)) return null
  if (z > 124.1) return [10.26, 124.55, 0.17]
  if (z < 90) return [10.04, 89.56, 0.109]
  if (z < 93 && x < 8.4) return [9.48, 92.45, -0.05]
  if (z < 102.22) return [9.42, 106, -0.091]
  if (x > 6.5 && z < 105) return [4.95, 104.73, -0.091]
  if (z < 109) return [4.75, 114.48, -0.04]
  if (z < 115.2) return [6.23, 117.1, 0.022]
  if (z < 121.1) return [9.57, 119.2, 0.034]
  if (x < 11.4) return [14.77, 124, 0.207]
  return [19.15, 124, 0.102]
}
