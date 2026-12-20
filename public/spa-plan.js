// G floor, 06:19–31. The public hall stops at the inner reception desk.
// Dimensions fitted to the existing door axis and hotel envelope.
export const spaPlan = {
  x: 64.08,
  front: 138.51,
  bottom: 139.83,
  tread: 0.342,
  rise: 0.122,
  count: 3,
  half: 3.65,
  rear: 145.74,
  rimZ: 142.22,
  rimW: 1.79,
  rimD: 1.56,
  deskZ: 144.83,
  deskW: 1.87,
  seats: [141.78, 142.77, 143.76],
  screenZ: 144.78,
  screenOffset: 2.54,
  screenYaw: 0.64,
}
const { x: cx, bottom, tread, rise, count, half, rimZ, rimW, rimD, deskZ, deskW } = spaPlan
export const spaDeck = rise * count
// Ease the eye across each riser but keep a flat approach and landing.
export function spaHeight(x, z) {
  const dx = Math.abs(x - cx)
  if (dx > half || z > spaPlan.rear || z < bottom - 0.1) return 0
  if (dx > 1.15) return z >= bottom + tread * (count - 1) ? spaDeck : 0
  let y = 0
  for (let i = 0; i < count; i++) y += rise * Math.min(1, Math.max(0, (z - bottom - tread * i + 0.1) / 0.2))
  return y
}
export function spaPass(x, z, free) {
  const dx = Math.abs(x - cx)
  if (z < bottom + tread * (count - 1) + 0.29) return dx < 0.87
  if (dx > half - 0.33 || z > deskZ + 0.19) return false
  if (dx > 2.54 && z < 144.5) return false
  if (dx > 1.84 && z > 144.09) return false
  if (dx < deskW / 2 + 0.25 && z > deskZ - 0.71) return false
  return free || dx > rimW / 2 + 0.218 || Math.abs(z - rimZ) > rimD / 2 + 0.218
}
const walk = [
  [62.79, 136.63],
  [62.672, 137.158],
  [63.825, 136.612],
  [64.08, 137.94],
  [64.08, 138.47],
  [64.08, 140.93],
  [65.78, 140.93],
  [65.78, 142.6],
  [65.68, 143.57],
  [64.08, 143.69],
]
const exit = walk
  .slice(2, 6)
  .reverse()
  .concat([
    [64.966, 136.787],
    [66.2, 136.65],
    [68.86, 136.65],
  ])
const returnWalk = [walk.at(-1), [62.48, 143.57], [62.38, 142.6], [62.38, 140.93], ...exit]
const views = [
  ['welcome', '바깥 안내대', 0, -0.617, -0.032, 71],
  ['reveal', '문 옆에서', 1, -2.745, -0.027, 79],
  ['axis', '문 정면', 2, 3.126, 0.045, 70],
  ['angle', '반대쪽 문짝', -1, 3.065, -0.029, 70],
  ['reverse', '연못 쪽 복도', -2, 1.72, -0.05, 82],
  ['light', '나무 무늬 등', -3, 1.535, -0.063, 84],
  ['sill', '열린 문 사이', 3, Math.PI, -0.092, 84],
  ['steps', '목재 단 앞', 4, Math.PI, -0.061, 60],
  ['crystal', '중앙 석재와 천장', 5, Math.PI, 0.039, 83],
  ['out', '접수대에서 복도로', 9, 0, -0.066, 79],
]
const at = (i) => (i < 0 ? exit[3 - i] : walk[i])
export const spaHallViews = views.map(([id, title, i, a, b]) => [
  'devarana-' + id,
  '스파 입구 · ' + title,
  ...at(i),
  a,
  b,
  0,
])
export const spaHallAngles = views.map((v) => v.at(-1))
export const spaHallTours = views.map(([, , i]) =>
  i === 9 ? returnWalk : i < 2 ? [at(i), ...walk.slice(2)] : walk.slice(i),
)
export function spaHallLook(x, z, last) {
  if (last === returnWalk.at(-1)) {
    if (z > 141.04) return [63.24, 139.49, -0.15]
    if (z > 137.62) return [cx, 136.16, -0.21]
    // As the camera backs along the corridor the pool doors stay in sight.
    const t = Math.min(1, Math.max(0, (x - cx) / 1.65))
    return [cx - t * 6.72, 134.54 + 2.1 * t, -0.063]
  }
  if (last !== walk.at(-1)) return null
  // Starting at the exterior counter the sweep is clockwise. The oblique
  // doorway preset already faces into the room and should stay on axis.
  if (x < 63.825 && z < 136.9) {
    const fromDoor = z > 136.65
    const a = fromDoor ? 2.75 : 0.63 + 2.43 * Math.max(0, (x - walk[0][0]) / (walk[2][0] - walk[0][0]))
    return [x + 2.7 * Math.sin(a), z - 2.7 * Math.cos(a), -0.046]
  }
  if (z < 137 && x > 65.6) return [63.98, 136.86, -0.06]
  if (z < 140.59) return [cx, rimZ, -0.065]
  if (z < 142.4) return [cx, rimZ + 0.63, -0.08]
  return [cx, deskZ, -0.095]
}
