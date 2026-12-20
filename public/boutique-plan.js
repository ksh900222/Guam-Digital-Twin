// G floor, facing the art wall (+Z). The video cuts before the escalator.
// Keep both through aisles tied to the existing corridor and rear landing.
export const shopBay = {
  left: 67.33,
  returnLength: 1.52,
  wall: 74.05,
  rear: 131.72,
  front: 135.27,
  sign: 70.72,
  signWidth: 2.12,
  gates: [68.04, 73.39],
  exit: [70.45, 73.47],
  doorAngle: 0.31,
  doorWidth: 0.79,
  caseX: 70.58,
  caseZ: 133.36,
  caseW: 1.02,
  caseD: 1.18,
  stands: [
    [69.4, 133.29],
    [69.92, 132.28],
    [73.49, 133.62],
  ],
  seatX: 70.92,
  seatZ: 129.38,
}
export const artBay = {
  post: [67.46, 138.05],
  art: 70.82,
  back: 140.94,
  palms: [68.94, 72.62],
  side: 73.59,
  far: 75.74,
  opening: [138.14, 139.96],
}
export function artPass(x, z, near) {
  const b = artBay,
    [front, end] = b.opening
  if (near(...b.post, 0.87, 0.87)) return false
  if (z < 137.15 || x < 66.57) return true
  if (x < 68.32) return false
  if (x > b.far) return z < 138.09
  if (
    z > b.back - 0.33 ||
    near(b.art, b.back - 0.34, 1.53, 0.59) ||
    b.palms.some((px) => near(px, b.back - 0.78, 0.69, 0.71))
  )
    return false
  if (x < b.side - 0.33) return true
  if (z < 137.49) return true
  if (z < front + 0.3 || z > end - 0.3 || x > b.far - 0.54) return false
  return true
}
export function shopPass(x, z, near) {
  const b = shopBay
  const [west, east] = b.exit
  if (z >= b.front - 0.29) {
    const dx = Math.abs(x - b.sign)
    return dx > b.signWidth / 2 + 0.32 && x > b.gates[0] + 0.3 && x < b.gates[1] - 0.3
  }
  if (z < b.rear + 0.34) return x > west + 0.36 && x < east - 0.36
  const trim = b.left + ((b.front - z) * b.returnLength) / (b.front - b.rear)
  if (x < trim + 0.713 || x > b.wall - 0.398) return false
  const dz = z - b.rear
  if (dz < b.doorWidth + 0.3) {
    const inset = Math.min(b.doorWidth * Math.sin(b.doorAngle), dz * Math.tan(b.doorAngle))
    if (Math.abs(x - west - inset) < 0.328 || Math.abs(x - east + inset) < 0.328) return false
  }
  return (
    !near(b.sign, b.front - 0.252, b.signWidth / 2 + 0.32, 0.48) &&
    !near(b.caseX, b.caseZ, b.caseW / 2 + 0.235, b.caseD / 2 + 0.235) &&
    !b.stands.some((p) => near(...p, 0.49, 0.49))
  )
}
// Positions in the order of the camera's backward movement. The last
// turn toward the painting is a model inspection of the visible recess.
const walk = [
  [69.88, 136.11],
  [70.56, 136.6],
  [72.53, 136.0],
  [72.43, 135.71],
  [72.54, 134.49],
  [72.117, 134.209],
  [72.16, 133.84],
  [71.81, 133.11],
  [71.49, 132.48],
  [71.3, 132.09],
]
const loop = [
  [72.45, 129.05],
  [72.45, 132.64],
  [72.45, 134.32],
  [71.4, 134.32],
  [68.55, 134.32],
  [68.55, 136.62],
  [69.38, 137.12],
  [70.82, 138.67],
]
const views = [
  ['pool', '연못 방향', 0, 1.842, -0.045, 85],
  ['coral', '붉은 그림 옆', 1, 2.465, 0.008, 79],
  ['lamp', '나무 무늬 두 면', 2, 2.723, 0.032, 80],
  ['gate', '문 사이', 3, 2.86, 0.012, 74],
  ['bays', '다섯 칸 진열벽', 4, 1.627, -0.008, 60],
  ['pair', '두 받침과 돌기둥', 5, 1.094, -0.042, 62],
  ['sofa', '휴게석 쪽 문', 6, 0.932, -0.031, 65],
  ['mark', '간판 옆의 등', 7, 2.381, 0.016, 71],
  ['counter', '두 갈래 입구', 8, 3.082, -0.023, 78],
  ['back', '진열대 사이로 복귀', -1, 3.13, -0.034, 74],
]
const starts = (i) => (i === -1 ? loop : walk.slice(i))
export const boutiqueViews = views.map(([key, title, i, a, b]) => [
  'boutique-' + key,
  '스파 부티크 · ' + title,
  ...starts(i)[0],
  a,
  b,
  0,
])
export const boutiqueAngles = views.map((v) => v.at(-1))
export const boutiqueTours = views.map((v) => starts(v[2]))
export function boutiqueLook(x, z, last) {
  if (last === loop.at(-1)) {
    if (z > 134.62) return [artBay.art, artBay.back, 0.025]
    if (z < 133.56) return [71.15, 135.4, -0.04]
    const t = Math.min(1, Math.max(0, (72.45 - x) / 3.9))
    const a = 2.4 - 0.99 * Math.sin(t * Math.PI) + 1.19 * t
    return [x - 3 * Math.sin(a), z - 3 * Math.cos(a), -0.075]
  }
  if (last !== walk.at(-1)) return null
  // The camera looks back until crossing the sign. The pan changes
  // direction at the rear jamb and ends looking back across the case.
  const t = Math.max(0, Math.min(1, (x - 69.88) / 2.34))
  let a = 1.84 + 1.02 * t
  if (z < 135.71) {
    for (let i = 4; i <= 8; i++) {
      const u = Math.max(0, Math.min(1, (walk[i - 1][1] - z) / (walk[i - 1][1] - walk[i][1])))
      a = views[i - 1][3] + (views[i][3] - views[i - 1][3]) * u
      if (u < 1) break
    }
  }
  return [x - 3 * Math.sin(a), z - 3 * Math.cos(a), -0.015]
}
