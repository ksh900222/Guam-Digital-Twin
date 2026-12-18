// Register the daytime aerial (1280 × 960, including the black bars) to the
// resort plan derived from the night photo. This is an approximate planar
// fit. Avoid using it for roof heights, beach survey or geographic distances.
import { bridges, islandCentre, spa, deck, poolHuts } from '../public/layout.js'

const pairs = [
  ['해변 계단', 490, 412, [16, 124]],
  ['바다 쪽 다리 A', 516, 490, bridges[0][0]],
  ['바다 쪽 다리 B', 545, 611, bridges[0][1]],
  ['건물 쪽 다리 A', 360, 650, bridges[1][0]],
  ['건물 쪽 다리 B', 507, 676, bridges[1][1]],
  ['원형 스파', 763, 683, spa],
  ['섬 앞쪽 화단', 643, 605, islandCentre[0]],
  ['섬 안쪽 화단', 585, 784, islandCentre[1]],
  ['정자 A', 945, 731, poolHuts[2]],
  ['정자 B', 905, 670, poolHuts[1]],
  ['나무 아래 정자', 859, 604, poolHuts[0]],
  ['데크 모서리 A', 935, 461, deck[0]],
  ['데크 모서리 B', 974, 571, deck[3]],
  ['넘침턱 A', 594, 447, [18, 113]],
  ['넘침턱 B', 774, 449, [18, 100]],
]
// Eight free homography coefficients. Solve the normal equations with
// pivoting. Keep observations independent from the runtime collision map.
const normal = Array.from({ length: 8 }, () => new Float64Array(9))
function normalize(x, y) {
  return [(x - 640) / 400, (y - 480) / 400]
}
for (const [, px, py, [x, z]] of pairs) {
  const [u, v] = normalize(px, py)
  for (const row of [
    [u, v, 1, 0, 0, 0, -x * u, -x * v, x],
    [0, 0, 0, u, v, 1, -z * u, -z * v, z],
  ])
    for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) normal[i][j] += row[i] * row[j]
}
for (let i = 0; i < 8; i++) {
  let pivot = i
  for (let k = i + 1; k < 8; k++) if (Math.abs(normal[k][i]) > Math.abs(normal[pivot][i])) pivot = k
  ;[normal[i], normal[pivot]] = [normal[pivot], normal[i]]
  const scale = normal[i][i]
  if (Math.abs(scale) < 1e-10) throw Error('Degenerate landmark set')
  for (let j = i; j < 9; j++) normal[i][j] /= scale
  for (let k = 0; k < 8; k++)
    if (k !== i) {
      const f = normal[k][i]
      for (let j = i; j < 9; j++) normal[k][j] -= f * normal[i][j]
    }
}
const [a, b, c, d, e, f, g, h] = normal.map((r) => r[8])
const table = pairs.map(([name, px, py, [x, z]]) => {
  const [u, v] = normalize(px, py)
  const w = 1 + g * u + h * v
  const X = (a * u + b * v + c) / w,
    Z = (d * u + e * v + f) / w
  return { name, x: +X.toFixed(2), z: +Z.toFixed(2), residual: +Math.hypot(X - x, Z - z).toFixed(2) }
})
console.table(table)
