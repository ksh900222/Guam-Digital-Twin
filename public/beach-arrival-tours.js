import { streetLift as lift } from './beach-arrival-plan.js'
import { shopLine, deskReturn, plazaWalk, courtWalk, deskWalk } from './hotel-route.js'

// Join the existing measured turns through North, including the small
// change of level by the shops. The two doors serve different returns.
const towardsDesk = [
  [126, -29],
  [101.05, -29],
  [99.07, -29],
  [98.3, -27.93],
  [95.97, -28.42],
  [93.62, -28.22],
  [90.07, -28.34],
  ...shopLine.slice(0, 11).reverse(),
  ...deskReturn.slice(-4, -1).reverse(),
]
const arrival = [
  [160.2, -22.61],
  [155, -22.79],
  [151, -24.16],
  [146.57, -24.69],
  [141.94, -26.54],
  [138.21, -27.8],
  [136.14, -28.48],
  [134.51, -29.11],
  [134.02, -29.56],
  [lift.foot, -29.56],
  [lift.head, -29.56],
  [127, -29.56],
  ...towardsDesk,
]
const departure = [...towardsDesk].reverse().concat([
  [127, -28.16],
  [lift.head, -28.16],
  [lift.foot, -28.16],
  [134.45, -28.16],
  [134.55, -27.45],
  [134.56, -24.09],
  [136.14, -24.52],
  [139.8, -25.65],
  [142.49, -25.94],
  [145.88, -24.54],
  [151, -24.16],
  [155, -23.5],
  [160.42, -22.3],
])
const approach = [
  [158, -8.42],
  [155.95, -9.27],
  [155.75, -11.24],
  [155.75, -17.73],
  [155.62, -20.42],
  [152.25, -21.7],
  ...arrival.slice(2),
]
const lane = [
  [141.36, -8.82],
  [137.34, -9.44],
  [136.8, -10.05],
  [136.8, -12.66],
  [134.15, -12.72],
  [128.5, -12.72],
  [109.5, -12.72],
  [100, -12.85],
  [92.06, -12.85],
  [86.8, -12.8],
]
const drop = [...lane, [84.59, -12.45], [82.59, -12.31], ...plazaWalk.slice(5, 9), ...deskWalk.slice(1)]
const pickup = [...deskWalk]
  .reverse()
  .slice(0, 4)
  .concat([
    [75.28, -11.02],
    ...plazaWalk.slice(2, 5),
    [81.56, -12.17],
    [82.77, -12.33],
    ...lane.slice().reverse(),
  ])
const cafe = [lane.at(-1), [86.82, -11.74], [86.82, -9.13], ...courtWalk.slice(5)]
const crossing = [
  arrival[0],
  ...arrival.slice(1, 7),
  [134.62, -28.94],
  [134.28, -26.63],
  [134.27, -23.12],
  [134.18, -19.7],
  [134.15, -15.2],
  ...drop.slice(4),
]
export const arrivalViews = [
  ['entry', '14번 도로에서 정문 · 프런트', arrival, 0, 0.12],
  ['exit', '프런트에서 원형 현관', departure, 1, -0.035],
  ['south', '수족관 쪽에서 정문', approach, 0, 0.13],
  ['drive', '승하차장 따라 로비', drop, 0, 0.05],
  ['pickup', '로비에서 승하차장', pickup, 1, -0.08],
  ['cafe', '차량 현관에서 카페', cafe, 0, 0.045],
  ['court', '원형 현관에서 차로 쪽', crossing, 0, 0.14],
].map(([id, title, path, level, p]) => {
  const [[x, z], [a, b]] = path
  return [
    'db-' + id,
    '두짓비치 · ' + title,
    x,
    z,
    id === 'drive' ? Math.atan2(x - 129, z + 15) : Math.atan2(x - a, z - b),
    p,
    level,
    path,
  ]
})
export function arrivalLook(x, z, dx, dz) {
  if (x > 136.5 && x < 147 && z > -11.8 && dx <= 0) return [129, -15.5, 0.115]
  if (x > 132 && z < -18.88) {
    if (dx < -0.004 && x > 143) return [136.12, -27.7, x > 149 ? 0.115 : -0.04]
    if (dx > 0.004 && x > 137) return [157, -22, -0.037]
    if (dz < -0.01 && x > 151) return [143, -26, 0.14]
  }
  if (x > 100 && x < 133.4 && z < -26.94)
    return [x + Math.sign(dx) * 5, z, x > 127 ? (dx > 0 ? -0.38 : 0.25) : -0.04]
  if (x > 94 && z > -14 && z < -11) return [x + Math.sign(dx) * 9, z - 0.94, 0.035]
  if (x < 81 && x > 76 && z < -10 && z > -13.1) return [x + Math.sign(dx) * 4, z, dx > 0 ? -0.34 : 0.21]
}
