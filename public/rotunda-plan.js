// N7. Centre and bearings fitted to the circular roof and vehicle gap.
// Local angles run from the hotel (-X) towards the Hard Rock end (-Z).
export const rotunda = { x: 142.25, z: -26.5, r: 6.75, n: 10 }
const { x: X, z: Z, r: R, n } = rotunda
export const bayAngle = (2 * Math.PI) / n
export const rim = (sector, d = R, t = 0) => {
  const a = sector * bayAngle
  return [X - d * Math.cos(a) + t * Math.sin(a), Z - d * Math.sin(a) - t * Math.cos(a)]
}
export const pots = [rim(-1, 6, -0.72), rim(1, 5.96, 0.79), rim(1.66, 5.94)]
export const pillars = Array.from({ length: n }, (_, i) => rim(i))
// Fitted to the oblique portal from the inbound lane. u runs along the
// storefront, d runs towards the crossing. Shared with the pedestrian mask.
export const portalAngle = .74
const portalX = 148.58, portalZ = -9.04
const c = Math.cos(portalAngle), s = Math.sin(portalAngle)
export const portalPoint = (u,d) => [portalX+c*u+s*d, portalZ+s*u-c*d]
export function portalSolid(x,z) {
  const u = (x-portalX)*c+(z-portalZ)*s, d = (x-portalX)*s-(z-portalZ)*c
  if(x>152.44 && x<154.24 && z>-4.76 && z<-.06)return true
  if(x>148 && x<152.52 && z>-7 && z< -1.9)return true
  // Clear approach between the poster piers up to the recessed glazing.
  return Math.abs(u)<4.99 && d<.74 && d>-5.45 && (Math.abs(u)>2.58 || d< -3.45)
}
export const inCourt = (x, z) => x > 133.1 && x < 154 && z < -1 && z > -37
export const portico = (x, z) => x > 134 && x < 153 && z < -18.9 && z > -36
export function courtPass(x, z) {
  const rect = (a, b, c, d) => x >= a && x <= b && z >= c && z <= d
  if (z > -12) {
    // Recessed entrance on the far side. No crossing through the traffic.
    return (
      rect(135.56, 141.94, -3.48, -1.38) ||
      rect(139.42, 141.58, -7.94, -2.22) ||
      (rect(136.56, 145.76, -10.39, -6.52) && !rect(144.63, 146, -8.09, -6.5))
    )
  }
  if (!portico(x, z)) return false
  if ([...pillars, ...pots].some(([a, b]) => Math.hypot(x - a, z - b) < 0.71)) return false
  if (Math.hypot(x - X, z - Z) < 5.74) return true
  // Open bays onto the kerb and paved walk. Keep the glazing and hedge solid.
  if (rect(140.94, 143.55, -22.57, -19.07)) return true
  if (rect(140.81, 149.38, -20.04, -19.07)) return true
  if (rect(148.72, 150.75, -27.1, -19.07)) return true
  if (rect(146.12, 149.12, -25.65, -23.21)) return true
  return false
}
const points = [
  ['flower', '원형 바닥', 145.72, -27.22, 136, -26.32, -0.23, 75],
  ['doors', '두 출입문', 144.47, -26.49, 135, -26.81, -0.137, 78],
  ['glass', '중앙 기둥', 142.18, -25.89, 135, -27.29, 0.023, 75],
  ['service', '옆문과 화분', 141.31, -26.34, 136.74, -31.48, -0.016, 74],
  ['hedge', '화단 너머', 141.93, -26.66, 140.18, -33.19, 0.018, 78],
  ['step', '보도 쪽 단', 143.11, -26.45, 146.87, -31.16, -0.1, 74],
  ['pier', '기둥 사이', 142.94, -22.57, 131.12, -9, 0.124, 80],
  ['bridge', '나무 창살', 142.32, -19.41, 129.7, -12.27, 0.13, 81],
  ['screen', '차로 위 연결부', 141.72, -19.25, 127, -13.75, 0.154, 72],
  ['fork', '진입 차로', 143.4, -19.27, 131, -10.93, 0.17, 79],
  ['arch', '수족관 방향', 147.6, -19.34, 141.11, -4.68, 0.197, 76],
  ['outside', '간판과 처마', 149.98, -21.22, 141.7, -26.61, 0.22, 82],
  ['under', '반대편 보도', 139.37, -10.24, 125, -16.7, 0.117, 76],
  ['sign', '수족관 현관', 140.34, -9.21, 140.47, -4.99, 0.221, 74],
  ['return', '차도 건너편', 139.11, -7.92, 142.35, -26.5, 0.133, 78],
  ['lobby', '남관 하층에서', 134.85, -2.36, 140.65, -2.42, 0, 75],
]
export const courtViews = points.map(([id, name, x, z, a, b, p]) => [
  'court-' + id,
  '두짓비치 현관 · ' + name,
  x,
  z,
  Math.atan2(x - a, z - b),
  p,
  0,
])
export const courtAngles = points.map((p) => p[7])
const v = points.map((p) => p.slice(2, 4))
const walk = [...v.slice(0, 6), [142.38, -24.27], v[6], v[7], v[8], v[9], v[10], [149.91, -19.23], v[11]]
const hall = [v[15], [137.31, -2.36], [140.45, -2.39], [140.45, -7.58], v[14], v[13], v[12]]
export const courtWalk = walk,
  courtHall = hall
export const courtTours = v.map((p, i) =>
  i === 11
    ? [...walk].reverse()
    : i < 11
      ? walk.slice(walk.indexOf(p))
      : i === 15
        ? hall
        : hall.slice(0, hall.indexOf(p) + 1).reverse(),
)
export function courtLook(x, z, last) {
  if (last === walk.at(-1)) {
    if (x > 149.3) return [141, -27, 0.14]
    if (z > -21.84) return x < 142.7 ? [127, -12.24, 0.16] : [131 + Math.min(11, (x - 142) * 2.26), -7, 0.164]
    if (z > -25.4) return [130, -9, 0.12]
    if (z < -26.48 && x > 143.11) return [135, -26.33, -0.18]
    return [141, -33, 0.05]
  }
  if (last === walk[0]) return z > -22 ? [141, -27, 0.03] : [136, -26.5, -0.08]
  if (last === hall.at(-1)) return z > -6 ? [141, -7, 0.06] : [126, -14, 0.158]
  if (last === hall[0]) return z < -6 ? [140.47, -4.15, 0.05] : [134, -2.32, -0.02]
}
