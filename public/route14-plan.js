// Metres along the two end tangents of the existing shopping district.
// Each control point is [station, lateral correction, sidewalk elevation].
// Road-axis samples from NOAA NGS Guam 2020 DEM (InPort 64812, 1 m,
// GUVD04). Median over both carriageways at offsets 3–7 m. The X crossing
// is station 0. Relative rises, NOT absolute elevations: the scene has
// shorter blocks and fixed shop, hotel and stair landings. Measured road
// heights at -155/-95/-35/+25/+55/+115 m: 19.64/15.27/11.05/6.79/5.04/3.33.
import { thaniApron, approachViews } from './approach-plan.js'
import { hotelDrive } from './drive-plan.js'
import { inBed, roadside } from './boulevard-plan.js'
import { bend, southAt, localSouth, arc } from './south-walk-plan.js'
import { outside, atCorner, streetPass } from './street-plan.js'
export const north = {
  start: outside(0, 36.4),
  yaw: -Math.atan2(16.72, 51.54),
  half: 9,
  knots: [
    [-168, -39, 22.25],
    [-146, -28, 20.43],
    [-116, -14.2, 17.94],
    [-83, -3, 15.38],
    [-60, 0, 13.66],
    [-43, 0, 12.42],
    [-12, 0, 10.16],
  ],
  crossings: [-146, -74, -17],
  trees: [-160, -126, -115, -91, -64, -53, -27],
}
export const south = {
  start: southAt(9.55, 0),
  yaw: bend,
  half: 9.55,
  knots: [
    [78, 0, 4.26],
    // Long shallow descent past SandCastle, low point before the Hyatt turn.
    [95, 0, thaniApron],
    [110, 0, thaniApron],
    [137, 0, 3.87],
    [198, 0, 3.78],
    [226, -3.45, 3.71],
    [260, -10.5, 3.63],
    [301, -21.35, 3.76],
  ],
  crossings: [93, 188, 258],
  trees: [84, 117, 132, 147, 163, 178, 211, 225, 240, 249, 286, 297],
}
export const driveway = t => (t >= 98 && t < 110) || (t >= 195 && t < 209) || (t >= 257 && t < 283)
export function section(r, t) {
  const i = r.knots.findIndex((p) => p[0] >= t)
  const index = i < 0 ? r.knots.length - 1 : Math.max(1, i)
  const a = r.knots[index - 1],
    b = r.knots[index]
  const grade = (b[2] - a[2]) / (b[0] - a[0])
  let shift = a[1],
    slope = (b[1] - a[1]) / (b[0] - a[0])
  shift += slope * (t - a[0])
  // Round the changes of bearing within a short distance of each survey
  // station. Leave the tangent at thresholds and flat street crossings alone.
  for (const j of [index - 1, index]) {
    const p = r.knots[j - 1],
      q = r.knots[j],
      v = r.knots[j + 1]
    if (!p || !v) continue
    const radius = Math.min(r===south && q[0]===198 ? 4 : 10, (v[0] - q[0]) * 0.48, (q[0] - p[0]) * 0.48)
    const delta = t - q[0]
    if (Math.abs(delta) >= radius) continue
    const l = (q[1] - p[1]) / (q[0] - p[0]),
      right = (v[1] - q[1]) / (v[0] - q[0])
    if ((!l || !right) && !(r===south && q[0]===198)) continue
    const u = (delta + radius) / (2 * radius)
    shift = q[1] + delta * l + radius * (right - l) * u * u
    slope = l + u * (right - l)
  }
  // The slab edges follow the original transverse grid. Convert normal
  // metres to that grid for the lanes, kerbs, signals and collision mask.
  return [shift, a[2] + grade * (t - a[0]), slope, r===south ? Math.hypot(1,slope) : 1]
}
export function station(r, d, t) {
  const [shift,,,scale] = section(r,t),
    u = scale*d + shift,
    c = Math.cos(r.yaw),
    s = Math.sin(r.yaw)
  return [r.start[0] + c * u + s * t, r.start[1] - s * u + c * t]
}
// Common placement for the two independent buildings, their doors and
// their walking surfaces. +Z is out of the shop, local X along the facade.
export const pika = [22.52, -15.63, 0.695]
export const jpFront = [22.3, -79]
export const jpCoffee = [19.93, -102, 0, 0.54]
export const jpCorner = [32.9, -45.9, 0.931]
const shopPoint = ([d, t, yaw], x, z) => [
  d + Math.sin(yaw) * x - Math.cos(yaw) * z,
  t + Math.cos(yaw) * x + Math.sin(yaw) * z,
]
function shopLocal([d, t, yaw], u, v) {
  return [
    (u - d) * Math.sin(yaw) + (v - t) * Math.cos(yaw),
    (d - u) * Math.cos(yaw) + (v - t) * Math.sin(yaw),
  ]
}
// The two stone thresholds stay level. The apron follows the street at
// its lip and rolls between the landings behind the bus stop.
export const pikaLevel = 10.58
export const jpLevel = 12.41
export function apronHeight(d, t) {
  const road = section(north, t)[1]
  const landing = pikaLevel + (jpLevel - pikaLevel) * Math.min(1, Math.max(0, (-t - 22) / 18))
  // The diagonal front steps reach the apron before d=18. Finish the
  // incline at the preceding mesh row so a stride cannot combine the
  // remaining pavement rise with the first 163 mm riser.
  const width = 3 - Math.min(1, Math.max(0, (t + 16) / 3))
  return road + (landing - road) * Math.min(1, Math.max(0, (d - 15) / width))
}
function forecourt(d, t) {
  if (d < 14.12 || t < -52 || t > -9.43 || d > 39) return
  const slab = (rise = 0, base = apronHeight(d, t)) => ({ part: 'plaza', h: base + rise })
  const [x, z] = shopLocal(pika, d, t)
  if (Math.abs(x - 0.11) < 0.82 && z > 2.16 && z < 6.4)
    return slab(0.163 * Math.min(7, Math.ceil((6.36 - z) / 0.31)), pikaLevel)
  if (Math.abs(z) < 0.82 && x < -4.41 && x > -9)
    return slab(x > -7.3 ? 1.145 : Math.max(0, 1.14 - 0.19 * Math.floor((-x - 7.263) / 0.283)), pikaLevel)
  if (x > -7.45 && x < 7.24 && z > -4.5 && z < 5.92) return
  if (t > -24.6 && d < 19.42) return slab()
  if (t > -24.6 || (d > 22 && t > -32) || (d > 25 && t > -36)) return
  const [a, b] = shopLocal(jpCorner, d, t)
  if (Math.abs(a - 2.36) < 0.76 && b >= -3.42 && b <= 0.38)
    return slab(0.2 + 0.168 * Math.max(0, Math.round(-b / 0.25)), jpLevel)
  if (b < 0.32 || (Math.abs(a) > 6.25 && b < 4.14) || (d > 29.3 && a > 5.36)) return
  if (Math.abs(t + 38) < 2.72 && d < 19 && d > 14.85) return
  if (Math.abs(t + 29) < 2.72 && d < 22.4 && d > 19.36) return
  if (d > 23 && t < -50) return
  return slab()
}
export const drive = hotelDrive((d, t) => station(south, d, t), section(south, 270)[1] - 0.082)
// From the JP stop to the crest of the DFS hill. The tangent at each
// end is fixed by the adjoining road. Distances through the cut between
// video shots are approximate, unlike the shared stair landing heights.
export const crest = 46
const c = Math.cos(north.yaw),
  s = Math.sin(north.yaw)
const [x0, z0] = north.start
// The ABC portico is oblique to the kerb. Leave its slab level up to
// the piers, shortening the sloping apron as the bend closes in.
export const apronWidth = (t) => 10.3 - 7.3 * Math.min(1, Math.max(0, (t - 19) / 13))
export function junctionHeight(t, west = 0) {
  const box = 9.72
  const h =
    t < -7
      ? box + (north.knots.at(-1)[2] - box) * ((-7 - t) / 5)
      : box - (box - 7.23) * Math.max(0, (t - 7) / (crest - 7)) * (1 + 0.54 * (crest - t) / (crest - 7))
  const apron = Math.min(1, Math.max(0, (t - 10) / 10)) * Math.min(1, Math.max(0, west / apronWidth(t)))
  return h + (7.23 - h) * apron
}
export function spine(t) {
  if (t <= 8) return [x0 + t * s, z0 + t * c, c, -s, 9]
  const u = (t - 8) / (crest - 8),
    v = 1 - u
  const X = x0 + 8 * s,
    Z = z0 + 8 * c
  const x = X + 3 * u * v * v * 14 * s + u * u * (3 - 2 * u) * (172.05 - X)
  const z = Z + 3 * u * v * v * 14 * c + u * u * (3 - 2 * u) * (-94 - Z) - 3 * u * u * v * 14
  const dx = (1 - 3 * u) * v * 14 * s + 2 * u * v * (172.05 - X)
  const dz = (1 - 3 * u) * v * 14 * c + 2 * u * v * (-94 - Z) - u * (2 - 3 * u) * 14
  const mag = Math.hypot(dx, dz)
  return [x, z, dz / mag, -dx / mag, 9 + 0.55 * u * u * (3 - 2 * u) - 1.65 * Math.sin(Math.PI * u) ** 2]
}
export function curveAt(t, d) {
  const [x, z, a, b] = spine(t)
  return [x + a * d, z + b * d]
}
function middleRoad(x, z) {
  if (x < 149 || x > 250 || z < -154 || z > 80) return
  if (z < -94) {
    let t = (x - x0) * s + (z - z0) * c
    if (t < -12.001) return
    if (t > 8) {
      let lo = 8,
        hi = crest
      for (let i = 0; i < 13; i++) {
        t = (lo + hi) / 2
        const [X, Z, a, b] = spine(t)
        if ((z - Z) * a > (x - X) * b) lo = t
        else hi = t
      }
    }
    const [X, Z, a, b, w] = spine(t),
      d = (x - X) * a + (z - Z) * b
    if (d > w + 5.22 || d < -w - (t > 10 ? 9.42 : 5.3)) return
    if (d < -w && t > 11) {
      const [a, v] = atCorner(x, z)
      if (a < 5.56 && v < 2.01) return
      if (a < 4.6 && v < 12.96 && d < -w - 2.6 && !streetPass(x, z)) return
      if (v > 11.6 && v < 14.95 && a < -2.13) return
      if (Math.hypot(a + 0.63, v - 14.36) < 0.46 || Math.hypot(a - 3.08, v - 3.77) < 0.88) return
    }
    return { part: 'junction', d, t, w, h: junctionHeight(t, -d - w) }
  }
  if (z < -7) {
    const west = z < -85.5 ? 153 : z < -34.6 ? 162.46 : 158.23
    if (x < west || x > 186.48) return
    return {
      part: 'hill',
      d: x - 172.05,
      t: -z,
      w: 9.55,
      h: x < 157.4 && z < -85.5 ? 7.23 : 4.26 + roadside(-z),
    }
  }
  const [u, t] = localSouth(x, z)
  if (t < 0) {
    const a = Math.atan2(z + 7, 194.5 - x)
    const d = 22.45 - Math.hypot(x - 194.5, z + 7)
    if (a < 0 || a > bend || d < -14.3 || d > 14.72) return
    return { part: 'arc', d, t: a, w: 9.55, h: 4.26 }
  }
  // Open the paved gaps between consecutive planters, without
  // allowing a shortcut through the benches, lamps or pergola posts.
  const opening = [6.63, 25.03, 43.05].some((mid) => Math.abs(t - mid) < 0.49)
  if (t > 78 || u > 21.72 || u < (t >= 69.3 ? -7.5 : opening ? -4.7 : 0)) return
  return { part: 'shops', d: u - 9.55, t, w: 9.55, h: 4.26 }
}
export function centralLevel(x, z, level) {
  if (x < 149 || x > 216) return level
  if (z < -87 && z > -157 && middleRoad(x, z)) return 1
  if (z >= -87 && z < 75 && middleRoad(x, z)) return 0
  return level
}
function centralPass({ part, d, t, w }) {
  if (part === 'hill' && inBed(172.05 + d, -t)) return false
  if (part === 'junction') {
    if (t > 15 && Math.abs(d) < 1.45) return false
    if (
      [
        [13, 1],
        [21, 1],
        [35, 1],
        [18, 1],
        [40, -1],
      ].some(
        ([a, side]) =>
          Math.abs(t - a) < 0.85 && Math.abs(d - side * (w + (a === 18 || a === 40 ? 0.53 : 0.98))) < 0.56,
      )
    )
      return false
    if (Math.abs(Math.abs(d) - w - 0.55) < 0.54 && Math.abs(t - Math.sign(d) * 11.21) < 0.66) return false
    return true
  }
  if (part === 'hill') {
    if (Math.abs(d) < 1.56 && t > 36) return false
    if (
      d > 10.04 &&
      d < 12.68 &&
      [12, 20, 24, 37, 44, 51, 56, 67, 72, 81].some(
        (z) => Math.abs(z - t) < (z === 24 || z === 37 ? 1.22 : 2.25),
      )
    )
      return false
    if (t > 50 && d > 12.96) return false
    if (t > 25.5 && t < 34.5 && d > 10.96) return false
    if (t > 85.5 && t < 88.5 && d < -9.45 && d > -15) return false
    if (t >= 88.5 && d > -15 && d < -14.27) return false
    return true
  }
  if (Math.abs(d) < 1.53) return false
  if (part === 'arc') return true
  // The shelters and their planters sit beyond the kerb, at u < 0.
  if (t > 48.55 && t < 55.46 && d > 11.92) return false
  return true
}
// Street-facing JP landing follows the local street tangent, which
// differs from that of the corner building/ice-cream shop.
const [jx, jz] = station(north, ...jpFront)
const [, jh, jSlope] = section(north, jpFront[1])
const ja = north.yaw + Math.atan(jSlope) - Math.PI / 2,
  jc = Math.cos(ja),
  js = Math.sin(ja)
const landing = (a, b) => [jx + a * jc + b * js, jz - a * js + b * jc]
// Blend the last part of the level JP landing to the crossfall along
// the kerb. The stairs themselves keep horizontal nosings.
export function jpApron(a, b) {
  const [x, z] = landing(a, b)
  const t = (x - x0) * s + (z - z0) * c
  return jh + (section(north, t)[1] - jh) * Math.max(0, Math.min(1, (b - 5) / 3.5))
}
function jpLanding(x, z) {
  const a = (x - jx) * jc - (z - jz) * js,
    b = (x - jx) * js + (z - jz) * jc
  if (b < 0.86 || b > 8.61 || Math.abs(a) < 1.18 || Math.abs(a) > 7.14 || Math.abs(Math.abs(a) - 4) < 0.27)
    return
  const stair = Math.max(0, Math.min(9, Math.ceil((4.057 - b) / 0.429)))
  return { part: 'plaza', h: jpApron(a, b) + 0.168 * stair }
}
// The north doors share the shallow steps under the coffee sign. Their
// floor is level while the road slopes uphill, so blend the apron only.
const [cx, cz] = station(north, jpCoffee[0], jpCoffee[1])
const [, ch, coffeeSlope] = section(north, jpCoffee[1])
const ca = north.yaw + Math.atan(coffeeSlope) - Math.PI / 2,
  cc = Math.cos(ca),
  cs = Math.sin(ca)
const coffeeEntry = (b) => [cx - 6.31 * cc + b * cs, cz + 6.31 * cs + b * cc]
function coffeeLanding(x, z) {
  const a = (x - cx) * cc - (z - cz) * cs,
    b = (x - cx) * cs + (z - cz) * cc
  if (a < -6.96 || a > -5.6 || b < 0.88 || b > 5.41) return
  const step = Math.max(0, Math.min(3, Math.floor((b - 3.27) / 0.398)))
  return { part: 'plaza', h: ch + jpCoffee[3] + (b < 3.27 ? 0.014 : 0.048 - step * 0.07) }
}
const plazaAt = (x, z) => forecourt((x - x0) * c - (z - z0) * s, (x - x0) * s + (z - z0) * c)
// Outer paving edge, measured from the street axis. The hotel-side
// walk forks across the lawn at the red crossing. Estimated from
// north-up aerial ground lines and the northbound walk at 31:26.
export const landingEdge = [
  [179, 13.73], [182, 15.1], [185, 17.55], [187, 18.35],
  [189, 18.35], [191, 17.5], [194, 15.55], [195, 15.55],
]
export function landingDepth(t) {
  if (t < landingEdge[0][0] || t >= landingEdge.at(-1)[0]) return
  for (let i = 1; i < landingEdge.length; i++) {
    const [b, v] = landingEdge[i]
    if (t > b) continue
    const [a, u] = landingEdge[i - 1]
    return u + (v - u) * (t - a) / (b - a)
  }
}
export function corridor(x, z, pad = 0) {
  if (x < 105) return
  if (!pad) {
    const entry = drive.sample(x, z)
    if (entry) return entry
    if (z < -114 && z > -209) {
      const plaza = plazaAt(x, z)
      if (plaza) return plaza
    }
    if (z < jz + 12 && z > jz - 12) {
      const q = jpLanding(x, z)
      if (q) return q
    }
    if (z < cz && z > cz - 10) {
      const q = coffeeLanding(x, z)
      if (q) return q
    }
    const middle = middleRoad(x, z)
    if (middle) return middle
  }
  if (z > -100 && z < 46) return
  const r = z < 0 ? north : south,
    c = Math.cos(r.yaw),
    s = Math.sin(r.yaw)
  const a = x - r.start[0],
    b = z - r.start[1],
    t = a * s + b * c
  const end = Math.max(r.knots[0][0] - t, t - r.knots.at(-1)[0])
  if (end > pad) return
  const [shift, h,, scale] = section(r, t),
    d = (c * a - s * b - shift)/scale
  if (r === south && d < 0 && !pad) {
    const outer = landingDepth(t)
    // Reserve the lawn as a solid margin so the wider hotel mask cannot
    // admit a diagonal step around the paving edge.
    if (outer !== undefined && -d < 21) return { r, d, t, h, edge: -d - outer + .32 }
  }
  const width = r === south && d < 0 && t < 98 ? (t < 89 ? 8.85 : 8.32) : 5.4
  const edge = Math.max(end, Math.abs(d) - r.half - width)
  if (edge <= pad) return { r, d, t, h, edge }
}
export function roadFloor({ r, d, t, h, part, w }) {
  if (part === 'drive' || part === 'plaza') return h
  if (part) {
    if (part === 'junction' && Math.abs(t) < 9.6)
      return (
        h -
        0.16 +
        0.16 *
          Math.max(0, (Math.abs(t) - 7) / 2.6) *
          Math.min(1, Math.max(0, (Math.abs(d) - w + 0.18) / 0.36))
      )
    if (part === 'hill' && d < -9.55 && t < 19 && t > 10) return h - 0.115
    return h - 0.16 * Math.min(1, Math.max(0, (w + 0.18 - Math.abs(d)) / 0.36))
  }
  if (r === south && d < -9.55 && driveway(t)) return h - 0.082
  const side = Math.max(0, Math.min(1, (Math.abs(d) - r.half) * 3))
  const ramp = r.crossings.some((a) => Math.abs(t - a) < 2.2)
  return h - 0.16 + 0.16 * side * (ramp ? Math.min(1, Math.max(0, Math.abs(d) - r.half - 1)) : 1)
}
export function median(r, t) {
  return (
    !r.crossings.some((a) => t >= a - 5 && t <= a + 5) &&
    !(r === south && ((t >= 98 && t <= 110) || (t >= 257 && t <= 283) || t > 258)) &&
    !(r === north && t > -17)
  )
}
export const streetSignals = [
  [north, -17],
  [north, -74],
  [south, 93],
  [south, 188],
  [south, 258],
]
export const marquee = 160
export const roadSeats = [146, 237, 291]
export function roadPass(q) {
  if (q.edge > 0) return false
  if (q.part === 'plaza') return true
  if (q.part === 'drive') return !q.blocked
  if (q.part) return centralPass(q)
  const { r, d, t } = q
  const side = Math.sign(d)
  if (
    Math.abs(Math.abs(d) - r.half - 0.5) < 0.68 &&
    streetSignals.some(([road, z]) => road === r && Math.abs(t - z - side * 3.25) < 0.72)
  )
    return false
  if (r === south) {
    if (Math.abs(d + 14.01) < 0.71 && roadSeats.some((z) => Math.abs(t - z) < 1.59)) return false
    if (d < -13.82 && Math.abs(t - marquee) < 1.16) return false
    if (d < -14.15 && Math.abs(Math.abs(t - 218) - 2.23) < 0.61) return false
  } else if (
    d < -14.29 &&
    t >= -141.45 &&
    t < -49 &&
    Math.abs(t + 74) > 4 &&
    Math.abs(t + 134) >= 6 &&
    Math.abs(t + 141 - 7.6 * Math.round((t + 141) / 7.6)) < 0.46
  )
    return false
  if (Math.abs(d) < 1.45 && median(r, t)) return false
  if (Math.abs(Math.abs(d) - r.half - 1.05) < 0.85 && r.trees.some((a) => Math.abs(a - t) < 1.05))
    return false
  if (r === north && t > -43 && t < -15 && d < -14.04) return false
  if (r === north && t > -42 && t < -35 && d > 9 && d < 11.2) return false

  return true
}
function view(id, name, r, points, aim, pitch) {
  const path = points.map((p) => station(r, ...p)),
    [x, z] = path[0],
    [a, b] = station(r, ...aim)
  return ['r14-' + id, name, x, z, Math.atan2(x - a, z - b), pitch, 0, path]
}
// Both starts stay on the hotel pavement. The vehicle arrows point out
// toward Route 14, but the pedestrian route continues in to the G doors.
const hotelWalk = approachViews.find(([key]) => key === 'thani-street')[7]
const cornerToG = [[223.54,90.28], [223.48,91.2], [222.67,92.18], [221.47,92.85], ...hotelWalk.slice(1)]
const toGround = [station(south, -12.5, 89), station(south, -12.5, 93), ...cornerToG]
export const avenueViews = [
  view(
    'dos',
    '메스클라 도스 버거',
    north,
    [
      [-12, -137],
      [-12, -116],
      [-12, -83],
      [-12, -74],
      [12, -74],
      [12, -60],
      [12, -43],
      [12, -22],
    ],
    [21, -143],
    0.14,
  ),
  [
    'r14-jp',
    'JP 슈퍼스토어 · 정면 계단',
    ...station(north, -12, -80),
    north.yaw - Math.PI / 2,
    0.11,
    0,
    [
      station(north, -12, -80),
      station(north, -12, -74),
      station(north, 12, -74),
      station(north, 12, -76.5),
      landing(2.53, 7.5),
      landing(2.53, 4.17),
      landing(2.53, 1.04),
    ],
  ],
  view(
    'stop',
    'JP 정류장 · 교차로',
    north,
    [
      [12.7, -51],
      [12.7, -43],
      [12.7, -17],
      [-12, -17],
      [-12, -43],
      [-12, -60],
    ],
    [26, -37],
    0.005,
  ),
  [
    'r14-thani',
    '두짓타니 진입로 · 큰길 → G층 입구와 에스컬레이터',
    ...toGround[0],
    Math.atan2(toGround[0][0] - toGround[1][0], toGround[0][1] - toGround[1][1]),
    -0.035,
    0,
    toGround,
  ],
  [
    'r14-hyatt',
    '하얏트 진입로 · 정문에서 수영장까지',
    ...drive.path[0],
    Math.atan2(drive.path[0][0] - drive.path[1][0], drive.path[0][1] - drive.path[1][1]),
    -0.03,
    0,
    drive.path,
  ],
  view(
    'park',
    '파크 아케이드 · 타이 누들',
    south,
    [
      [-12.4, 264],
      [-12.4, 258],
      [12.5, 258],
      [12.5, 226],
      [12.5, 198],
      [12.5, 188],
    ],
    [18, 277],
    0.068,
  ),
  view(
    'south',
    '남쪽 분기점 · 북쪽으로',
    south,
    [
      [12.5, 294],
      [12.5, 260],
      [12.5, 226],
      [12.5, 198],
      [12.5, 188],
      [-12, 188],
    ],
    [-5, 254],
    0.018,
  ),
]
// Walk the whole main strip on either side. Use the existing upper stairs
// instead of walking through the planted retaining wall beside them.
const abcStart = southAt(-5.63,55)
function through(sea) {
  const side = sea ? -1 : 1
  const path = []
  function leg(r, first, last, d) {
    for (let t = first; t < last; t += 2) path.push(station(r, d, t))
    path.push(station(r, d, last))
  }
  leg(north, -161, -12, side * 12)
  for (let t = -10; t <= 46; t += 2) {
    const w = spine(t)[4]
    const offset = sea
      ? w + 3 - 1.42 * Math.min(1, Math.max(0, (t - 10) / 8)) + 5.87 * Math.max(0, (t - 36) / 10)
      : w + 3.72 - 0.43 * Math.max(0, (t - 40) / 6)
    path.push(curveAt(t, side * offset))
  }
  if (sea) {
    path.push(
      [154.68, -89],
      [154.58, -83],
      [154.32, -70],
      [153.3, -66],
      [153.3, -63.2],
      [153.3, -55],
      [152, -52],
      [151, -38],
      [151, -32],
      // Follow the diagonal stripes between the rotunda and Sea Grill.
      [151.46, -28.2],
      [152.9, -26.95],
      [155.21, -18.44],
      [157.98, -15.8],
      [159.58, -11.7],
      [159.97, -9.3],
      [159.1, -7],
    )
  } else
    path.push(
      [184.96, -91],
      [184.96, -35.78],
      [182.46, -34.75],
      [182.39, -25.44],
      [185.04, -25.41],
      [185.25, -7],
    )
  for (let i = 1; i <= 12; i++) path.push(arc(sea ? -3.66 : 21.04, (bend * i) / 12))
  if (sea)
    path.push(
      southAt(-3.33, 5),
      southAt(-5.6, 10),
      southAt(-5.75, 27),
      abcStart,
      southAt(-5.63, 65),
      southAt(-5.05, 70),
      southAt(-3, 75),
    )
  else path.push(southAt(20.57, 4), southAt(20.66, 73))
  leg(south, 78, 294, side * 12)
  return path
}
// Keep the two continuous pavement routes last (also used by the crowd).
const bendPath = drive.path.slice(18)
avenueViews.push(
  view(
    'pika',
    '리틀 피카스 · 광장 모서리',
    north,
    [[-12, -17], [12, -17], [12.41, -12.1], shopPoint(pika, 0.11, 6.79), shopPoint(pika, 0.11, 2.39)],
    [23, -15],
    0.075,
  ),
  view(
    'terrace',
    '리틀 피카스 · 테라스',
    north,
    [[12.41, -31], [12.39, -24], shopPoint(pika, -9.36, 0), shopPoint(pika, -4.71, 0)],
    pika,
    0.092,
  ),
  [
    'r14-coffee',
    'JP 슈퍼스토어 · 호놀룰루 커피 쪽',
    ...coffeeEntry(7.61),
    ca,
    0.08,
    0,
    [coffeeEntry(7.61), coffeeEntry(5.13), coffeeEntry(3.2), coffeeEntry(1.07)],
  ],
  view(
    'plaza',
    '괌 플라자 · 하겐다즈 입구',
    north,
    [
      [12, -25],
      [14.45, -34],
      [20, -35],
      [23, -36.5],
      shopPoint(jpCorner, 2.36, 6),
      shopPoint(jpCorner, 2.36, 0.2),
      shopPoint(jpCorner, 2.36, -3.21),
    ],
    [32, -46],
    0.12,
  ),
  [
    'r14-bend',
    '하얏트 · 주차동 갈림길',
    ...bendPath[0],
    Math.atan2(bendPath[0][0] - drive.rows[25].x, bendPath[0][1] - drive.rows[25].z),
    0.055,
    0,
    bendPath,
  ],
)
// Leave the two end-to-end pavements last for the pedestrian simulation.
const trunk = through(true).filter(([, z]) => z < drive.path[0][1] - 1)
// Start at the ABC canopy and share the same pavement through the elbow.
// Split at the kerb, before the vehicles exiting the Dusit loop.
const arcade = trunk.slice(trunk.indexOf(abcStart))
for (const [key, name, path] of [
  [
    'r14-abc-thani',
    'ABC 스토어 → 두짓타니 G층',
    arcade.filter(([, z]) => z < cornerToG[0][1] - 1).concat(cornerToG),
  ],
  ['r14-abc-hyatt', 'ABC 스토어 → 하얏트 입구', arcade.concat(drive.toEntrance)],
]) {
  const [[x, z], [a, b]] = path
  avenueViews.push([key, name, x, z, Math.atan2(x - a, z - b), 0.036, 0, path])
}
avenueViews.push([
  'r14-resort',
  '리프 → 14번 도로 → 하얏트 로비와 해변',
  ...trunk[0],
  Math.atan2(trunk[0][0] - trunk[1][0], trunk[0][1] - trunk[1][1]),
  -0.05,
  0,
  trunk.concat(drive.path),
])
for (const sea of [true, false]) {
  const path = through(sea)
  if (!sea) path.reverse()
  const [[x, z], [a, b]] = path
  avenueViews.push([
    'r14-' + (sea ? 'coast' : 'shops'),
    sea ? '큰길 산책 · 리프에서 하얏트까지' : '큰길 산책 · 상가 쪽 북행',
    x,
    z,
    Math.atan2(x - a, z - b),
    -0.05,
    0,
    path,
  ])
}
