// Distances are model metres in the lobby frame. The aerial view fixes the axis
// and the two rounded bays. The two runs on either side of the spillway and
// the lower fan share the existing total rise; individual risers are inferred.
export const deck = 3.62,
  lobby = 7.46,
  court = 4.78
export const stairAxis = 9.6,
  upperWidth = 2.46
export const flights = [-14.5, -19.55]
export const tread = 0.42,
  upperRise = (lobby - court) / 16
export const fan = (v) => -46.76 + 0.034 * v * v
export const halfFan = 4.36,
  lowerRise = (court - deck) / 7
export const sideGate = -35
export const sideWidth = 1.68
export const upperPool = [
  [-14.44, -6.48],
  [-13.33, -6.48],
  [-12.99, -6.25],
  [-12.84, -5.91],
  ...Array.from({ length: 25 }, (_, i) => [
    -12.84 + 1.9 * Math.sin((i * Math.PI) / 24),
    -2.32 * Math.cos((i * Math.PI) / 24),
  ]),
  [-12.84, 5.91],
  [-12.99, 6.25],
  [-13.33, 6.48],
  [-14.44, 6.48],
]
// A pair of semicircles joins the stepped north/south ends of the basin.
const lobe = Array.from({ length: 25 }, (_, i) => [
  -3.55 * Math.cos((i * Math.PI) / 24),
  4.46 + 3.55 * Math.sin((i * Math.PI) / 24),
])
const end = [
  [3.55, 4.46],
  [3.55, 5.35],
  [5.62, 5.35],
  [5.62, 2.43],
  [7.54, 2.43],
  [7.54, -2.43],
  [5.62, -2.43],
  [5.62, -5.35],
  [3.55, -5.35],
]
export const basin = [
  ...lobe.slice(0, -1),
  ...end,
  ...lobe.slice(0, -1).map(([x, z]) => [-x, -z]),
  ...end.map(([x, z]) => [-x, -z]),
].map(([x, z]) => [x - 35, z])

export function stairHeight(u) {
  let n = 0
  for (const start of flights) n += Math.max(0, Math.min(8, Math.floor((start - u) / tread) + 1))
  return lobby - upperRise * n
}
export function courtyardHeight(u, v) {
  const a = Math.abs(v)
  if (u >= -14.5) return lobby
  if (u > -23.4) return stairHeight(u)
  if (a > 12) {
    if (Math.abs(u - sideGate) > sideWidth) return deck
    return court - lowerRise * Math.min(7, Math.ceil((a - 12) / tread))
  }
  const start = fan(Math.min(a, halfFan))
  if (u >= start) return court
  if (a > halfFan) return deck
  return court - lowerRise * Math.min(7, Math.ceil((start - u) / tread))
}
// Keep collision independent of rendering and of the current detail level.
export function courtPass(u, v) {
  const a = Math.abs(v),
    side = Math.abs(u - sideGate)
  if (u >= -14.5) {
    if (u < -12.6 && Math.abs(a - stairAxis) > 1.0) return false
    return a > 6.85 || u > -12.54 + 2.05 * Math.sqrt(Math.max(0, 1 - (a / 2.67) ** 2))
  }
  if (u > -23.75) return Math.abs(a - stairAxis) < upperWidth / 2 - 0.22
  if (u < -50.2) return true
  if (a >= 11.56) {
    if (a > 15.33) return true
    return side < sideWidth - 0.32
  }
  if (u < fan(halfFan) + 0.35) {
    if (a >= halfFan - 0.36) return u < fan(halfFan) - 3.38
    if (u < fan(a) + 0.53 && a < 0.31) return false
  }
  // A broad landing wraps both ends. Leave the planted crescent against
  // each curved shoulder and the gate posts out of the walking surface.
  const x = Math.abs(u + 35)
  if ((x < 8.02 && a < 2.83) || (x < 6.1 && a < 5.78)) return false
  if (x < 8.15 && a < 9.7 - 0.057 * x * x) return false
  return true
}
