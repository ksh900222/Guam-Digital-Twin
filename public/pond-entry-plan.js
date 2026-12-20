// 05:56–06:13. The centre strip supports pots, not a shortcut into the pool.
// Measured against the existing door and court in the model, not a survey.
export const pondBasin = {
  wall: 53.65,
  glass: 57.29,
  end: 135.34,
  terrace: 129.61,
  strip: 55.22,
  width: 1.06,
}
export const threshold = { x: 57.23, z: 136.65, half: 1.14 }
const visit = [
  [51.44, 136.65],
  [53.46, 136.65],
  [54.55, 136.39],
  [54.59, 136.11],
  [54.83, 135.96],
  [55.32, 136.04],
  [55.86, 136.13],
  [56.44, 136.54],
  [threshold.x, threshold.z],
  [58.77, 136.65],
  [59.96, 136.65],
  [61.23, 136.65],
]
const shots = [
  ['approach', '야외 통로', 0, -1.29, -0.09, 76],
  ['split', '돌턱과 물길', 2, -0.109, -0.401, 72],
  ['doors', '창과 출입문', 2, -0.93, -0.274, 72],
  ['edge', '벽 쪽 화분', 3, -0.073, -0.544, 74],
  ['fish', '잉어 물길', 4, 0.147, -0.636, 73],
  ['pads', '유리창 쪽 수련', 5, -0.137, -0.43, 76],
  ['pier', '가로 테라스', 5, -0.294, -0.287, 63],
  ['pull', '세로 손잡이', 5, -1.777, -0.124, 76],
  ['mats', '두 매트', 9, 1.61, -0.22, 79],
  ['return', '수영장 방향', 11, 1.56, -0.099, 66],
]
export const courtEntryViews = shots.map(([key, name, i, yaw, pitch]) => [
  'lotus-' + key,
  '수련 연못 · ' + name,
  ...visit[i],
  yaw,
  pitch,
  0,
])
export const courtEntryAngles = shots.map((a) => a.at(-1))
export const courtEntryTours = shots.map(([, , i]) =>
  i > 8 ? visit.slice(0, i + 1).reverse() : visit.slice(i),
)
export function courtEntryLook(x, z, destination) {
  if (destination === visit[0]) {
    if (x > 56.3) return [54.03, 136.53, -0.14]
    if (x > 54.99) return [54.55, 133.54, -0.35]
    return [49.71, 136.68, -0.064]
  }
  if (destination !== visit.at(-1)) return null
  if (x < 53.51) return [55.77, 135.16, -0.157]
  if (x < 55.44) return [55.25, 132.39, -0.36]
  if (x < 56.3) return [57.38, 134.43, -0.19]
  if (x < 58.2) return [60.19, 136.68, -0.078]
  return [60.83, 133.95, -0.05]
}
