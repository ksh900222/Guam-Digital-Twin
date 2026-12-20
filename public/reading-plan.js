// 06:13–18, dimensions fitted between the existing jamb and stone pier.
export const salonPlan = {
  mouth: [59.93, 61.28],
  front: 135.08,
  rear: 126.35,
  pier: [58.12, 60.46],
  shelf: 61.19,
  bench: [60.09, 130.74, 0.78, 2.0],
  chairs: [
    [58.83, 127.96],
    [59.76, 127.96],
  ],
  table: [58.62, 130.76, 0.604],
  lamp: [57.93, 134.3],
  pedestal: [61.045, 134.51],
  waiting: [62.2, 135.06],
}

export function readingPass(x, z, free, near) {
  const { front, mouth, bench, chairs, table, lamp, pedestal, shelf } = salonPlan
  if (z > front - 0.4) return x >= mouth[0] + 0.19 && x <= mouth[1] - 0.19
  if (x < 57.78 || x > shelf - 0.23 || z < 127.32) return false
  if (free) return true
  return (
    !near(bench[0], bench[1], bench[2] / 2 + 0.211, bench[3] / 2 + 0.22) &&
    !chairs.some(([a, b]) => near(a, b, 0.626, 0.66)) &&
    Math.hypot(x - table[0], z - table[1]) > table[2] + 0.21 &&
    !near(58.05, 133, 0.69, 1.07) &&
    !near(...lamp, 0.44, 0.44) &&
    !near(...pedestal, 0.337, 0.34)
  )
}

// Both directions go through the open bay to the right of the timber panels.
const path = [
  [58.48, 136.65],
  [59.05, 136.71],
  [59.48, 136.78],
  [59.93, 136.8],
  [60.56, 136.83],
  [60.48, 135.78],
  [60.48, 134.14],
  [60.48, 132.21],
  [60.835, 132.1],
  [60.835, 129.41],
  [60.46, 129.02],
]
const pastDesk = [
  [60.48, 136.69],
  [61.18, 136.68],
  [61.55, 136.72],
  [63.85, 136.65],
]
const shots = [
  ['turn', '유리문에서 회전', 1, 0.65, -0.023, 81],
  ['panels', '목재문 옆 입구', 2, -0.227, -0.046, 79],
  ['books', '책장 끝', 3, -0.11, -0.062, 73],
  ['sofa', '안쪽 좌석', 4, -0.243, -0.018, 72],
  ['divide', '독서실과 스파 사이', -1, -0.49, -0.06, 76],
  ['desk', '접수대 방향', -2, -0.69, -0.064, 75],
  ['hall', '입구에서 안쪽으로', 5, 0.217, -0.059, 79],
  ['rug', '러그와 탁자', 6, 0.32, -0.19, 74],
  ['window', '책장 앞에서 본 연못', 7, 1.216, -0.158, 78],
  ['back', '안쪽에서 복도로', 10, 2.779, -0.131, 78],
]
export const readingViews = shots.map(([key, name, i, yaw, pitch]) => [
  'reading-' + key,
  '독서실 · ' + name,
  ...(i < 0 ? pastDesk[-i] : path[i]),
  yaw,
  pitch,
  0,
])
export const readingAngles = shots.map((s) => s.at(-1))
export const readingTours = shots.map(([, , i]) =>
  i < 0 ? pastDesk.slice(-i) : i === 10 ? path.slice(5).reverse().concat(pastDesk) : path.slice(i),
)
export function readingLook(x, z, last) {
  if (last === pastDesk.at(-1)) {
    if (z < 130.3) return [60.8, 132.29, -0.16]
    if (z < 134.1) return [60.48, 135.39, -0.08]
    if (z < 136.28) return [61.06, 136.95, -0.066]
    return [64.32, 133.78, -0.072]
  }
  if (last !== path.at(-1)) return null
  if (z > 135.85) return [60.52, 133.67, -0.097]
  if (z > 133.44) return [59.46, 129.19, -0.089]
  if (z > 131.83) return [59.32, 129.88, -0.26]
  return [59.26, 127.92, -0.17]
}
