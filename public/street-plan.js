// 19:46–20:18. The brick corner belongs to ABC #511 on North 2F.
// s runs to the right on leaving the door. v runs out toward the crosswalk.
export const cornerYaw = -Math.atan2(0.8, 0.6)
export const outside = (s, v) => [161 + 0.6 * s + 0.8 * v, -114 + 0.8 * s - 0.6 * v]
export const atCorner = (x, z) => [0.6 * (x - 161) + 0.8 * (z + 114), 0.8 * (x - 161) - 0.6 * (z + 114)]
export const blocks = {
  jamb: 2.42,
  pier: 3.08,
  shop: -16.35,
  kiosk: -10.93,
  bin: [-4.41, 9.11],
  shelter: [-13.65, -6.02],
  tables: [-12.54, -10.05, -7.49],
  beds: [[-5.52, 13.28]],
}
// The intermediate bends reconcile the compressed existing atrium with
// the aerial street grid. Their length cannot be inferred from a dissolve.
export const approach = [[101.05, -29], [126, -29], [126, -87.75], outside(0, 0)]
export const aisleEdge = (w) =>
  approach.map(([x, z], i) => {
    const [a, b] = [
      [0, 1],
      [1, 1],
      [1, 0.5],
      [0.6, 0.8],
    ][i]
    return [x + a * w, z + b * w]
  })
export function inArcade(x, z, w = 2.05) {
  if (x < 100.35 || z > -29 + w || x > 170 || z < -120) return false
  if (x < 126 + w && z > -29 - w) return true
  if (Math.abs(x - 126) < w && z > -87.75 - 0.5 * w) return true
  const [s, v] = atCorner(x, z)
  return x >= 126 - w && Math.abs(s) < w && v <= 0
}
export function inStreet(x, z) {
  if (x < 100.35 || x > 185 || z > -23 || z < -147) return false
  if (inArcade(x, z, 3)) return true
  const [s, v] = atCorner(x, z)
  return s > -21 && s < 10 && v >= -1 && v < 20
}
export function streetPass(x, z) {
  const [s, v] = atCorner(x, z),
    b = blocks
  if (s > 4.82 && v > -1 && v < 2.03) return false
  if (Math.abs(v) < 0.34 && Math.abs(s) < 3.45) return Math.abs(s) < 0.98
  // Keep shoulders clear of the display plinths projecting 25 cm.
  if (v < 0) return inArcade(x, z, 1.56) && !(v > -1 && s > 1.36)
  if (s < b.shop + 0.37 || s > 6.73 || v > 14.38 - 0.35 * Math.abs(s) || (v < 0.36 && Math.abs(s) > 0.98))
    return false
  const near = ([a, d], w, h) => Math.abs(s - a) < w && Math.abs(v - d) < h
  if (
    (Math.abs(s) > 2.13 && v < 1.71) ||
    near([b.pier, 3.77], 0.77, 0.85) ||
    near([-b.pier, 3.77], 0.77, 0.85)
  )
    return false
  if ((s < -3.1 && v < 2.1) || (s > 3.1 && v < 2.1)) return false
  if ((s < -14.58 && v < 2.76) || (s < -13.77 && v > 7.25)) return false
  if ((s < b.shelter[1] + 0.65 && v > 7.72) || near(b.bin, 1.03, 0.71)) return false
  if (b.beds.some((p) => near(p, 3.37, 1.67)) || near([-3.98, 11.48], 1.41, 0.66)) return false
  return !((s > 4.7 && v > 8.15) || v > 12.96 || (s > 5.68 && v > 5.61))
}
export const exitLine = [
  [0, -3.15],
  [-0.11, -1.16],
  [0, 1.61],
  [0.1, 6.5],
  [2.3, 9.46],
  [0.26, 8.33],
  [-2.43, 7.06],
  [-4.84, 6.62],
  [-8.59, 5.36],
  [-12.84, 4.38],
].map((a) => outside(...a))
export const curbLine = [
  exitLine[9],
  outside(-7.17, 5.84),
  outside(-2.2, 7.32),
  outside(1.35, 8.56),
  outside(1.08, 10.41),
]
export const streetReturn = [
  ...curbLine.slice(3).reverse(),
  outside(-2.13, 6.62),
  ...exitLine.slice(0, 4).reverse(),
  outside(0, -12),
]
export const toStreet = [[98.3, -27.93], [99.07, -29], ...approach.slice(0, 3), outside(0, -12), ...exitLine]
export const streetViews = [
  ['walkout', '자동문 안쪽', exitLine[0], 0, -0.068],
  ['threshold', '문턱', exitLine[1], -0.132, -0.12],
  ['portico', '처마 아래', exitLine[2], -0.19, -0.048],
  ['facade', '뒤돌아본 출구', exitLine[3], Math.PI, -0.038],
  ['awning', '금빛 차양', exitLine[4], 2.61, 0.094],
  ['ice', '외벽 광고', exitLine[6], 1.64, -0.061],
  ['abc', 'ABC 스토어', exitLine[7], 1.819, -0.103],
  ['blue', '파란 간판', exitLine[8], 1.698, -0.064],
  ['pergola', '목재 그늘막', curbLine[1], 0.866, -0.046],
  ['seat', '야자수와 벤치', curbLine[2], 1.146, 0.076],
  ['verge', '교차로 쪽 화단', curbLine[3], 0.795, 0.076],
  ['zebra', '횡단보도', curbLine[4], -0.129, -0.068],
  ['reverse', '출구로 돌아보기', exitLine[9], -1.49, -0.055],
  ['aisle', '출구로 가는 길', streetReturn.at(-1), 0, -0.05],
  ['link', '커피 광장에서 거리로', toStreet[0], -1.37, -0.047],
].map(([k, name, p, a, t], i) => [
  'street-' + k,
  '북관 2층 · ' + name,
  ...p,
  a + (i === 14 ? 0 : cornerYaw),
  t,
  1,
])
export const streetTours = [0, 1, 2, 3, 4, 6, 7, 8]
  .map((i) => exitLine.slice(i))
  .concat([
    curbLine.slice(1),
    curbLine.slice(2),
    curbLine.slice(3),
    streetReturn,
    curbLine,
    [streetReturn.at(-1), ...exitLine],
    toStreet,
  ])
export function streetLook(x, z, end) {
  const [s, v] = atCorner(x, z)
  const aim = (a, b, t) => [...outside(a, b), t]
  if (end === streetReturn.at(-1)) return v > 6 ? aim(-7.6, 3, 0.02) : aim(0, -8, -0.06)
  if (end === curbLine.at(-1)) return s < -0.3 ? aim(-6, 12, 0.04) : aim(1, 27, -0.05)
  if (end === exitLine.at(-1)) {
    if (v < -47) return null
    if (v < 3.6) return aim(0, 9, -0.064)
    if (s > -2.42) return aim(0, 0, 0.012)
    return aim(-16.25, 4.39, -0.075)
  }
  return null
}
