// Distances are model metres in the lobby frame. The aerial view fixes the axis
// and the two rounded bays. The dry flights flanking the head fountain and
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
export const innerRail = 4.94
export const upperPool = [
  [-14.3, -2.68],
  [-12.84, -2.68],
  ...Array.from({ length: 25 }, (_, i) => [
    -12.84 + 1.9 * Math.sin((i * Math.PI) / 24),
    -2.32 * Math.cos((i * Math.PI) / 24),
  ]),
  [-12.84, 2.68],
  [-14.3, 2.68],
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
// Pocket landing next to the parasols. Keep the elevated edge separate
// from the lower sun deck, including when the visitor approaches from below.
export function landing(u, v) {
  return u <= -27 && u >= -32.4 && v <= -11.5 && v >= -16.85
}
export function courtyardHeight(u, v) {
  const h = lookoutHeight(u, v)
  if (h !== undefined) return h
  if (landing(u, v)) return court
  const path = rampAt(u, v)
  if (path) return path.height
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
    if (a > 3.13 && a < innerRail - .33) return true
    if (u < -12.6 && Math.abs(a - stairAxis) > 1.0) return false
    return a > 6.85 || u > -12.54 + 2.05 * Math.sqrt(Math.max(0, 1 - (a / 2.67) ** 2))
  }
  if (u > -23.75) return (a > .32 && a < innerRail - .33 && (u < -14.93 || a > 3.13)) || Math.abs(a - stairAxis) < upperWidth / 2 - 0.22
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

// Visitor walks _SLoj5Pu-Dg 08:28 and j_HrdQs1rKQ 04:37 show the
// double handrail, planted bends and the exit beside the small pool.
// Control points fit between the wing and the fountain, not surveyed.
const bends = [
  [
    [-7, -15.5],
    [-7, -19],
    [-10, -21],
    [-13.5, -19.15],
  ],
  [
    [-13.5, -19.15],
    [-17, -17.3],
    [-18.5, -16.9],
    [-20.5, -20.5],
  ],
  [
    [-20.5, -20.5],
    [-23.5, -24.1],
    [-25, -22.3],
    [-24, -18.8],
  ],
  [
    [-24, -18.8],
    [-23, -15.3],
    [-25, -15.4],
    [-27, -15.4],
  ],
]
export const rampHalf = 1.09
export const ramp = bends.flatMap(([a, b, c, d], i) =>
  Array.from({ length: i === bends.length - 1 ? 13 : 12 }, (_, j) => {
    const t = j / 12,
      s = 1 - t
    return a.map((x, k) => x * s ** 3 + 3 * b[k] * t * s * s + 3 * c[k] * t * t * s + d[k] * t ** 3)
  }),
)
let length = 0
for (const [i, p] of ramp.entries()) {
  const prev = ramp[Math.max(0, i - 1)],
    next = ramp[Math.min(i + 1, ramp.length - 1)]
  length += Math.hypot(p[0] - prev[0], p[1] - prev[1])
  const yaw =
    i === 0
      ? -Math.PI / 2
      : i === ramp.length - 1
        ? Math.PI
        : Math.atan2(next[1] - prev[1], next[0] - prev[0])
  p.push(length, -Math.sin(yaw), Math.cos(yaw))
}
for (const p of ramp) p[2] = lobby + ((court - lobby) * p[2]) / length

// One interpolant for collision, feet, paving and both handrails.
export function rampAt(u, v) {
  if ((u > -10 && v > -15.5) || u < -27 || u > -5.5 || v > -12 || v < -24) return
  let best = 1.45 ** 2,
    hit
  for (let i = 1; i < ramp.length; i++) {
    const [a, b, y] = ramp[i - 1],
      [x, z, h] = ramp[i]
    const dx = x - a,
      dz = z - b
    const t = Math.max(0, Math.min(1, ((u - a) * dx + (v - b) * dz) / (dx * dx + dz * dz)))
    const d = (u - a - t * dx) ** 2 + (v - b - t * dz) ** 2
    if (d < best) {
      best = d
      hit = { distance: Math.sqrt(d), height: y + t * (h - y), i }
    }
  }
  return hit
}

// The stair to the right of the green assembly sign is a side branch.
// Limit the reconstructed walk to the visible landing above the rocks.
export const lookout = { start: -36.8, v: -16.32, tread: 0.32, rise: 0.169, steps: 9, end: -40.72, half: 1.1 }
export function lookoutHeight(u, v) {
  const s = lookout
  if (u > s.start || u < s.end || Math.abs(v - s.v) > s.half) return
  return deck + s.rise * Math.min(s.steps, 1 + Math.floor((s.start - u) / s.tread))
}
