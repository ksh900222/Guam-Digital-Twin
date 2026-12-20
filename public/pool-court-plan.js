// 02:15–02:40. Stone court between two arms of the lagoon. The short
// covered crossing under the canopy is inferred, not a measured bridge.
export const crossing = { start: 34.55, end: 38.78, z: 35.96, width: 1.82 }
export function onCrossing(x, z) {
  return x >= crossing.start && x <= crossing.end && Math.abs(z - crossing.z) <= crossing.width / 2
}
export const deckRise = 0.143
export const game = [40.53, 37.83]
export const ladders = [
  [43.18, 31.48, -1],
  [41.96, 40.04, 1],
]
export const loungers = [
  [45.73, 34.3],
  [45.73, 37.67],
]
export const pods = [
  [45.24, 31.96, -0.98],
  [45.25, 39.9, -2.11],
]
const steps = [
  [32.86, 36.4],
  [37.9, crossing.z],
  [38.65, 35.74],
  [39.68, 34.94],
  [40.33, 34.58],
  [42.35, 32.52],
  [42.62, 36.72],
  [42.58, 38.32],
]
const views = [
  ['entry', '돌마당 입구', 2, 46, 33, -0.145, 80],
  ['trees', '가지 너머 낙수', 3, 39.98, 27.5, -0.12, 80],
  ['coral', '붉은 꽃과 손잡이', 4, 42.95, 30, -0.1, 77],
  ['channel', '굽은 물길', 5, 47.66, 30.1, -0.12, 75],
  ['fall', '바가 보이는 폭포', 5, 39.3, 27.3, -0.147, 79],
  ['seats', '파라솔과 침상', 5, 47, 35.7, -0.09, 81],
  ['game', '붉은 게임판', 5, 42.72, 43, -0.07, 80],
  ['rail', '두 번째 손잡이', 6, 41.83, 43, -0.16, 81],
  ['palms', '건너편 야자섬', 7, 41.25, 47, -0.096, 78],
  ['wicker', '둥근 침상', 8, 46, 37.5, -0.106, 77],
  ['reverse', '입구 방향', 7, 41.7, 33, -0.13, 80],
  ['cross', '화단 사이 연결부', 0, 40, 35.6, -0.11, 76],
]
const nearBoard = [40.36, 36.54]
export const courtShots = views.map(([key, name, i, a, b, pitch]) => {
  const [x, z] = steps[i] ?? nearBoard
  return ['islet-' + key, '돌마당 · ' + name, x, z, Math.atan2(x - a, z - b), pitch, 0]
})
export const isletAngles = views.map((v) => v[6])
export const courtWalks = views.map(([, , i]) =>
  i === 8
    ? [nearBoard, [41.62, 36.37], ...steps.slice(0, 6).reverse()]
    : i === 7
      ? steps.slice().reverse()
      : steps.slice(i),
)
export function gardenLook(x, z, last) {
  if (last === steps[0]) {
    if (z > 35.2 && x > 41) return [45.59, 32.72, -0.12]
    return [31, 36.63, -0.11]
  }
  if (last !== steps.at(-1)) return null
  if (x < 38.1) return [42, 34.1, -0.11]
  if (x < 41.4) return [39.1, 28.8, -0.155]
  // Sweep from the fall via the loungers to the other stair.
  const t = Math.min(1, Math.max(0, (z - 32.52) / 3.15))
  const a = (1 - t) * 2.8 + 0.29
  return [x + 4 * Math.sin(a), z + 4 * Math.cos(a), -0.11]
}
// Individual drip lines along the skewed rear edge of the rock overhang.
export const ribbonDrops = [
  [-1.34, 0.083],
  [-0.76, 0.036],
  [0.18, 0.061],
  [1.05, 0.14],
  [1.28, 0.047],
]
export const rockEdge = (s, out) => [37.11 + 0.61 * s + 0.792 * out, 29.87 - 0.792 * s + 0.61 * out]
