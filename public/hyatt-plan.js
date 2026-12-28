import {
  deck,
  lobby,
  courtPass,
  courtyardHeight,
  stairAxis,
  ramp,
  rampAt,
  rampHalf,
  landing,
  lookout,
} from './hyatt-walk.js'
export { deck, lobby }
import { dining, restaurantPass, ballroomPass } from './hyatt-rooms.js'
// Register to the same shoreline control as inland.js. Local u goes inland
// along the fountain axis, v runs towards the southern guest wing.
// The aerial roof edges constrain the wings, not the indoor survey dimensions.
export const angle = -0.42
const c = Math.cos(angle),
  s = Math.sin(angle)
// Keep the garden fountain registered to the pool when aligning the
// porte-cochere with the two wings flanking the vehicle loop.
const ox = 94.56 + 35 * c,
  oz = 212.34 - 35 * s
export const at = (u, v) => [ox + c * u + s * v, oz - s * u + c * v]
export const local = (x, z) => [c * (x - ox) - s * (z - oz), s * (x - ox) + c * (z - oz)]
export const wings = [
  [-30, -44],
  [0, -18],
  [0, 18],
  [-45, 69],
]
export const terrace = [
  [13, 169],
  [51, 166],
  [77, 178],
  [102, 176],
  [124, 189],
  [136, 224],
  [104, 250],
  [75, 262],
  [13, 262],
  [13, 211.22],
  [22, 211.22],
  [22, 206.78],
  [13, 206.78],
]
// A closed, interpolating spline. Collision and water triangles share vertices.
function lagoon(points) {
  const n = points.length
  return points.flatMap((b, i) =>
    Array.from({ length: 8 }, (_, j) => {
      const t = j / 8
      return b.map((v, k) => {
        const a = points[(i + n - 1) % n][k],
          d = points[(i + 1) % n][k],
          e = points[(i + 2) % n][k]
        return v + 0.5 * t * (d - a + t * (2 * a - 5 * v + 4 * d - e + t * (3 * (v - d) + e - a)))
      })
    }),
  )
}
export const pools = [
  lagoon([
    [36, 188],
    [44, 187],
    [49, 185],
    [48, 190],
    [52, 199],
    [50, 207],
    [51, 217],
    [58, 213],
    [61.8, 207],
    [67.5, 203.2],
    [72.1, 202.85],
    [74, 208.7],
    [73.5, 214.2],
    [71, 223],
    [65, 234],
    [69, 241],
    [64, 246],
    [59, 238],
    [49, 235],
    [38, 240],
    [33, 236],
    [37, 224],
    [44, 217],
    [44, 207],
    [41, 196],
    [34, 192],
  ]),
  lagoon([
    [54, 172],
    [60, 172],
    [67, 180],
    [70, 188],
    [66, 191],
    [60, 186],
    [55, 185],
    [51, 179],
  ]),
  lagoon([
    ...[
      [-54, -19],
      [-51, -23],
      [-46, -23.5],
      [-42, -21.7],
      [-34, -24.7],
      [-30.1, -22.4],
      [-31.42, -20.78],
      [-36, -20.1],
      [-41.3, -17],
      [-47, -14.23],
      [-50, -12.6],
      [-53, -14],
    ].map((p) => at(...p)),
  ]),
]
function inside(x, z, p) {
  let hit = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [d, e] = p[j]
    if (b > z !== e > z && x < a + ((z - b) * (d - a)) / (e - b)) hit = !hit
  }
  return hit
}
export const flume = { x: 65.4, z: 181.47, angle: -0.99 }
// The walking tour at 14:15 shows a continuous dry ledge under the arch.
// The bank curves away from the water at the back of the opening.
export const grottoWall = (z) => 32.1 + 1.18 * (z - 193)
export const archHeight = (x) => deck + 1.62 * Math.sin((Math.PI * (x - 40)) / 14)
// Water and walkway overlap in plan, but have independent entrances.
export const underArch = (x, z) => x >= 45.35 && x <= 49.15 && Math.abs(z - 209) < 2.16
export const onBridge = (x, z) => x >= 40 && x <= 54 && Math.abs(z - 209) < 1.43
export const wet = (x, z) =>
  x > 31 && x < 115 && z > 169 && z < 248 && !onBridge(x, z) && pools.some((p) => inside(x, z, p))
export const beds = [
  [26, 191],
  [30, 194],
  [31, 198],
  [35, 215],
  [31, 221],
  [32.4, 226.55],
  [31.3, 237.55],
  [26, 229],
  [32, 244],
  [40, 246],
  [52, 243],
  [54, 214],
  [75, 232],
  [78, 226],
  [76, 195.8],
  [76.8, 189],
  at(-29.17, -18.87),
  at(-32.1, -18.82),
]
export const columns = [-12, -6, 6, 12]
export const seats = [
  [6, -9],
  [6, 9],
  [15, -9],
  [15, 9],
  [27, -10],
]
const walkLine = (p) => p.map((point) => at(...point))
const receptionPath = walkLine([
  [44, 0],
  [39, 0],
  [32, 0],
  [29, -2.9],
  [25, 2.6],
  [21, 3.3],
  [18, 2.6],
  [14, 0],
  [7, 0],
  [0, 0],
])
// Formal fountain stairs remain available separately from the garden ramp.
function rimPath(side) {
  return walkLine([
    [-6, 0],
    [-8.2, side * 0.82],
    [-9, side * 4],
    [-9.8, side * 7.44],
    [-11.24, side * stairAxis],
    [-14.4, side * stairAxis],
    [-18.63, side * stairAxis],
    [-23.95, side * stairAxis],
    [-27.5, side * 9.34],
    [-31, side * 10.27],
    [-35, side * 10.66],
    [-39, side * 10.34],
    [-42.35, side * 9.26],
    [-44, side * 7.6],
    [-44.77, side * 4.02],
    [-45.1, side * 1.56],
  ])
}
const right = rimPath(-1),
  left = rimPath(1)
export const approach = [...receptionPath, ...right]
const lower = walkLine([
  [-49.95, -1.56],
  [-51.46, -1.53],
  [-52.88, -2.16],
  [-55.65, -2.51],
])
export const garden = [
  approach.at(-1),
  ...lower,
  [70, 199.65],
  [63, 200.65],
  [59.5, 204.3],
  [57.62, 208.5],
  [54, 209],
  [47, 209],
  [40, 209],
  [23, 209],
  [13, 209],
  [4, 209],
]
export const complete = [...approach, ...garden.slice(1)]
const formal = [
  ...complete.slice(7, approach.length),
  ...walkLine([
    [-49.95, -1.56],
    [-51.56, -1.26],
    [-52.74, 0.02],
    [-54.25, 0.54],
    [-55.6, 0.55],
  ]),
]
const poolWalk = [
  ...complete.slice(7, 10),
  ...walkLine([
    [-3, 0],
    [-6, -4],
    [-7, -10],
    ...ramp.filter((_, i) => i % 2 === 0),
    [-29.26, -15.17],
    [-30.77, -13.45],
    [-31.22, -11.24],
  ]),
  ...right.slice(10),
  ...formal.slice(-5),
]
const towels = [...receptionPath.slice(8), ...left.slice(0, 11), at(-35, 15.68), at(-35, 18.08)]
const sidePool = [...right.slice(7, 11), at(-35, -15.66), at(-35.19, -18.12)]
const turn = [at(21.75, -19), at(18, -20.3), at(15, -20.3), at(15, -26.1), at(21, -26.1), at(21, -39)]
const event = [at(63.7, 23), at(45, 23), at(29, 23), at(29, 16), at(29, 6), at(27, 3)]
const hotel = complete.slice().reverse()
function shot(key, title, path, to, pitch = 0) {
  const [x, z] = path[0]
  return ['hyatt-' + key, title, x, z, Math.atan2(x - to[0], z - to[1]), pitch, 0, path]
}
export const hyattViews = [
  shot('arrival', '정문과 승하차장', complete, at(31, 0), 0.13),
  shot('lobby', '로비와 프런트', complete.slice(3), at(20, 5), 0.055),
  shot('reception', '중앙 꽃장식과 체크인', [at(19, -5), at(19, 0), ...complete.slice(7)], at(23, 10), 0.09),
  shot('lounge', '더 라운지', [at(13, 0), ...poolWalk.slice(1, -5), ...garden.slice(1)], at(4, 1.4), 0.085),
  shot('deli', '델리와 상점가', turn, at(12, -20)),
  shot('foyer', '연회장 앞 유리 회랑', event, at(30, 23)),
  shot('garden', '라운지에서 정원으로', [...poolWalk.slice(2, -5), ...garden.slice(1)], at(-34, 0), -0.16),
  shot('fountain', '중앙 분수와 객실동', approach.slice().reverse(), at(0, 0), 0.185),
  shot('bridge', '리버풀 아치교와 돌폭포', hotel.slice(4), [47.3, 198], -0.21),
  shot(
    'pool',
    '야외 수영장',
    [[29, 235], [29, 226], [26, 222], [26, 213], [31, 209], ...hotel.slice(3)],
    at(0, 0),
    0.22,
  ),
  shot('beach', '해변에서 로비로', hotel, [47, 209], 0.12),
  shot(
    'slide',
    '하얏트 물놀이 풀',
    [
      [57.6, 186.95],
      [57.38, 190.8],
      [57.16, 195.95],
      [57.34, 201.56],
      [56.16, 206.75],
      [56, 209],
      ...garden.slice(-6),
    ],
    [flume.x, flume.z],
    0.012,
  ),
  shot('coast', '두짓타니에서 하얏트로', [[3, 155], [3, 182], ...hotel], [7, 211], 0.04),
]
// Append these after the other properties so existing public links keep their IDs.
const toHall = [
  at(29, 6),
  at(29, 17),
  at(29, 22.93),
  at(43.9, 22.93),
  at(43.9, 28),
  at(44.3, 30.4),
  at(44.3, 36),
]
const cafe = [
  [11.5, 7.3],
  [11.5, 10.85],
  [9.13, 10.85],
  [8.3, 12.35],
  [8.25, 16.4],
  ...[0.5, 4.8, 10, 16.6].map((z) => dining(6.57, z)),
].map((p) => at(...p))
const across = [
  [29.52, 36],
  [40, 36],
  [50.4, 36],
  [51.5, 36],
  [51.5, 30.1],
  [53.74, 30.06],
  [55, 29.19],
  [57.4, 28.6],
  [57.4, 23],
  [29, 23],
  [29, 16],
  [29, 6],
].map((p) => at(...p))
export const insideViews = [
  shot('kitchen', '카페 키친 입구', cafe.slice(3), at(5.1, 22.65), 0.035),
  shot('dining', '정원 창가에서 로비로', cafe.slice().reverse(), at(...dining(3, 12)), 0.025),
  shot('prefunction', '로비에서 연회장으로', toHall, at(29, 22), 0.061),
  shot('ballroom', '그랜드 볼룸과 무대', toHall.slice(3), at(45, 36), 0.04),
  shot('banquet', '연회석에서 로비로', across, at(49, 36), 0.063),
]
export const gardenViews = [
  shot('pool-walk', '로비에서 메인 풀까지', poolWalk, at(0, 0), 0.02),
  shot('cascade', '테라스와 중앙 돌계단', [
    ...walkLine([[-7.78,0],[-9,-2.85],[-11,-3.78],[-14.45,-3.78],[-18.7,-3.78],
      [-23.86,-3.78],[-25.3,-4.1],[-25.45,-7],[-27.5,-9.34]]),
    ...right.slice(9), ...formal.slice(-5),
  ], at(-33, 0), -0.13),
  shot('towels', '왼편 계단과 수건 카운터', towels, at(-8, 0), -0.035),
  shot('quiet', '분수 옆 작은 풀', sidePool, at(-33, -7), -0.07),
  shot('return', '풀에서 로비로', poolWalk.slice().reverse(), at(-42, 0), 0.07),
]
// Follow the tangent around the water rather than turning towards the
// middle of the basin. Tip down at the crest of each flight.
export function hyattLook(x, z, dx, dz) {
  const [u, v] = local(x, z)
  const du = dx * c - dz * s,
    dv = dx * s + dz * c
  const a = Math.abs(v)
  const path = rampAt(u, v)
  if (path) {
    const [, , , nx, nz] = ramp[path.i]
    const forward = du * nz - dv * nx > 0
    const [q, b] = ramp[Math.max(0, Math.min(ramp.length - 1, path.i + (forward ? 4 : -5)))]
    if (Math.hypot(u - q, v - b) > 0.15) return [...at(q, b), forward ? -0.21 : -0.04]
  }
  if (u < -2 && u > -51.5 && a < 16.2) {
    const up = du > 0
    if (u > -11 && a < 2 && !up && Math.abs(dv) < 0.01) return [...at(-33, v * 3), -0.129]
    if (u > -24 && u < -12 && (a > 8.34 || a < 4.65)) return [...at(u + (up ? 8 : -8), v), up ? 0.12 : -0.28]
    if (u > -43 && u < -27 && a > 8 && a < 11.2 && Math.abs(du) > Math.abs(dv))
      return [...at(u + (up ? 7 : -7), v * 0.78), -0.083]
    if (u < -45.4 && a < 4 && Math.abs(du) > Math.abs(dv))
      return [...at(u + (up ? 8 : -8), v * 0.7), up ? 0.12 : -0.19]
  }
  if (u > 19 && u < 26 && v > 1 && v < 4 && du < 0) return [...at(17, 8), 0.044]
}
export function siteGrade(x, z, original) {
  if (z < 150 || z > 365 || x > 296) return original
  const [u, v] = local(x, z)
  const limit = Math.max(
    Math.min(z - 165, 268 - z, 137 - x, x - 12),
    Math.min(83 - Math.abs(v), 147 - u, u + 22),
  )
  const top = u > -10 ? 6.65 : 3.05
  return original + (Math.min(original, top) - original) * Math.max(0, Math.min(1, (limit + 7) / 7))
}
export function onSite(x, z) {
  if (z < 150 || z > 365 || x > 296) return false
  const [u, v] = local(x, z)
  return (x > 15 && x < 130 && z > 165 && z < 267) || (u > -12 && u < 146 && Math.abs(v) < 76)
}
export function floor(x, z, sand) {
  if (x < 13) return sand
  if (x < 22) return sand + (deck - sand) * Math.min(1, (x - 13) / 9)
  if (onBridge(x, z)) return archHeight(x)
  const [u, v] = local(x, z)
  return courtyardHeight(u, v)
}
// Solid fixtures are recorded by the builder in the same frame as the geometry.
export function access(x, z, coast, wade, free, objects) {
  if (z > 310 || x < coast - 10) return false
  if (x <= coast + 10.7) return free || x < 10.1 || Math.abs(z - 215.75) > 2.58
  const [u, v] = local(x, z),
    a = Math.abs(v)
  const inBox = (X, Z, w, d) => Math.abs(u - X) < w && Math.abs(v - Z) < d
  const path = rampAt(u, v)
  if (path) return free || path.distance < rampHalf - 0.23
  if (u < -5 && u > -9 && v <= -13.8 && v >= -15.5) return free || Math.abs(u + 7) < 0.86
  if (landing(u, v)) {
    if (free) return true
    if (v > -12.23) return u < -29.75 && u > -31.97
    if (u < -32.03 || v < -16.49 || (u > -27.25 && Math.abs(v + 15.4) > 0.86)) return false
    return !objects.some(([q, b, w, d]) => inBox(q, b, w, d))
  }
  if (u >= -14) {
    if (v > 13.8 && u < 12 && (v >= 14.7 || (u > 4.3 && u < 10.25))) return restaurantPass(u, v, free)
    const room = inBox(16, 0, 16, 14.7)
    const annex =
      inBox(15.6, -21.74, 3.36, 5.23) ||
      inBox(21, -27, 3.2, 14) ||
      inBox(29, 17, 2.62, 4) ||
      ballroomPass(u, v, free)
    const porch = u >= 32 && u < 48.1 && a < 14.45
    if (free) return room || annex || porch || inBox(-7, 0, 7.2, 15)
    if (!(room || annex || porch || inBox(-7, 0, 7.1, 14.5))) return false
    if ((Math.abs(u) < 0.35 || (Math.abs(u - 32) < 0.35 && a < 20)) && a > 2) return false
    if (u < -10 && !courtPass(u, v)) return false
    if (v < -15 && Math.abs(u - 17.22) < 0.85 && Math.abs(v + 22) < 0.56) return false
    if (Math.abs(v - 14.5) < 0.6 && (u < 26.5 || u > 31.6)) return false
    if (Math.abs(v + 14.5) < 0.6 && u < 32 && Math.abs(u - 21) > 2.8) return false
    if (inBox(22.6, 10.3, 3.54, 0.24)) return false
    if (Math.hypot(u - 22.5, v) < 2.04 || inBox(22, 13, 5.76, 1.85)) return false
    if (columns.some((b) => (b > 0 ? [10] : [10, 18, 26]).some((q) => inBox(q, b, 0.79, 0.79)))) return false
    if (seats.some(([q, b]) => inBox(q, b, 2.55, 2.26))) return false
    return !objects.some(([q, b, w, d]) => inBox(q, b, w, d))
  }
  if (u <= lookout.start && u >= lookout.end && Math.abs(v - lookout.v) <= lookout.half) {
    return u > lookout.end + 0.21 && Math.abs(v - lookout.v) < lookout.half - 0.22
  }
  if (u > -23.4) return free ? a < 14.48 : courtPass(u, v)
  if (!free && u >= -50.2 && !courtPass(u, v)) return false
  if (x < 22) return free || Math.abs(z - 209) < 2.12
  if (x > 22.01 && !inside(x, z, terrace)) return false
  // Exclude the inward-facing ground floor beneath both balcony wings.
  if (v > 18 - (u * 51) / 45 - 0.45 || v < -18 + (u * 26) / 30 + 0.45) return false
  if (free) return true
  if (x > 40 && x < 54 && Math.abs(z - 209) < 1.98) return onBridge(x, z)
  if (
    (x > 23 && x < 46.6 && z < 186.2) ||
    (z > 192.8 && z < 199.3 && (Math.abs(x - grottoWall(z)) < 1.86 || (x > 49.4 && x < 55.3)))
  )
    return false
  if (Math.abs(z - 209) < 3.36 && ((x > 41.55 && x < 45.29) || (x > 49.21 && x < 52.47))) return false
  if (x > 59 && x < 76 && z < 188) {
    const dx = x - flume.x,
      dz = z - flume.z,
      c = Math.cos(flume.angle),
      s = Math.sin(flume.angle)
    if (Math.abs(dx * c - dz * s) < 4.01 && dx * s + dz * c < 0.47) return false
  }
  if (wet(x, z)) return wade
  if (beds.some(([a, b]) => Math.abs(a - x) < 1.8 && Math.abs(b - z) < 1.85)) return false
  return !objects.some(([q, b, w, d]) => inBox(q, b, w, d))
}
