// Street-facing floor plans. Metres in the lot frame (+z to Route 14).
// Door centres are anchored to the existing thresholds. Room depths and
// furniture spacing are estimates, not surveyed dimensions.
import {
  north,
  south,
  station,
  section,
  pika,
  pikaLevel,
  jpCoffee,
  jpCorner,
  jpLevel,
} from './route14-plan.js'

export function lotFrame(r, d, t, turn = 0, rise = 0) {
  const [x, z] = station(r, d, t),
    [, grade, slope] = section(r, t)
  const yaw = r.yaw + Math.atan(slope) - (Math.sign(d) * Math.PI) / 2 + turn
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return {
    x,
    z,
    y: grade + rise,
    yaw,
    at: (u, v) => [x + c * u + s * v, z - s * u + c * v],
    local: (a, b) => [c * (a - x) - s * (b - z), s * (a - x) + c * (b - z)],
  }
}
const level = (lot, y) => lotFrame(north, ...lot, y - section(north, lot[1])[1])
const park = lotFrame(south, 20.62, 277)
export const shops = []
// The same footprints drive the model, collision checks and review plans.
// Each fixture reserves the occupied space including its chairs.
const fixture = (kind, x, z, w, d) => ({ kind, x, z, w, d })
const table = (x, z) => fixture('pair', x, z, 1.82, 0.78)
const four = (x, z) => fixture('four', x, z, 1.95, 1.36)
function store(id, name, site, bounds, door, path, fixtures, opts = {}) {
  const [left, right, back, front] = bounds
  const room = {
    id,
    name,
    site,
    left,
    right,
    back,
    front,
    door,
    path,
    fixtures,
    floor: 0.09,
    ceiling: 3.47,
    opening: 1.76,
    ...opts,
  }
  room.service = fixtures.find((f) =>
    ['grill', 'hatch', 'gelato', 'cuisine', 'till', 'pastry', 'bar'].includes(f.kind),
  )
  shops.push(room)
  return room
}
// Dos: recessed narrow tower entry and a wider dining room behind it.
// The chequered wall runs along the covered terrace at the side.
store(
  'dos',
  '메스클라 도스',
  lotFrame(north, 22, -143),
  [-4.4, 6.58, -6.48, 0.04],
  0,
  [
    [0, 8.62],
    [0, 6.7],
    [0, 4.84],
    [0, 2.3],
    [0, -0.92],
    [0, -3.1],
  ],
  [
    fixture('grill', -0.32, -4.99, 6.26, 1),
    fixture('cooler', 3.45, -5.57, 0.94, 1.06),
    four(-2.78, -1.14),
    four(-2.78, -3.09),
    four(2, -1.14),
    four(2, -3.09),
    four(4.9, -1.14),
    four(4.9, -3.09),
  ],
  { floor: 0.498, ceiling: 3.55, opening: 3.65 },
)
// JP coffee: window run, two internal aisles, till and pastry case
// perpendicular to the street. Retail shelving adjoins the back aisle.
store(
  'coffee',
  '호놀룰루 커피 · JP점',
  lotFrame(north, ...jpCoffee),
  [-10.38, -0.54, -8.18, 0.35],
  -6.31,
  [
    [-6.31, 7.61],
    [-6.31, 4.5],
    [-6.31, 1],
    [-6.31, -2.68],
    [-4.56, -2.68],
    [-3.61, -3.21],
  ],
  [
    fixture('espresso', -2.43, -4.22, 1, 5.73),
    fixture('return', -2.29, -1.17, 1.69, 1.12),
    fixture('rack', -6.1, -7.79, 7, 0.52),
    ...[-9.21, -7.99, -5.33, -4.02].map((x) => fixture('window', x, -1.02, 0.82, 1.84)),
    ...[-9.18, -7.82, -5.36].map((x) => fixture('window', x, -4.48, 0.84, 1.84)),
    fixture('lounge', -3.94, -4.84, 1.42, 2.06),
  ],
  { ceiling: 4.36 },
)
store(
  'ice',
  '하겐다즈 · JP 코너',
  level(jpCorner, jpLevel),
  [-6.13, 0.11, -5.28, 0.21],
  -2.49,
  [
    [-2.49, 5],
    [-2.49, 1.35],
    [-2.49, -1.89],
  ],
  [
    fixture('gelato', -3.03, -3.77, 4.97, 0.98),
    fixture('window', -5.25, -1.16, 0.86, 1.81),
    fixture('window', -0.72, -1.22, 0.86, 1.8),
  ],
  { ceiling: 3.35 },
)
store(
  'pika',
  '리틀피카스 · 홀과 테라스',
  level(pika, pikaLevel),
  [-3, 5.48, -4, 1.7],
  0.11,
  [
    [0.11, 6.93],
    [0.11, 4.23],
    [0.11, 1.65],
    [0.11, 0],
    [-1.31, 0],
    [-3.12, 0],
    [-5.3, 0],
  ],
  [
    fixture('hatch', -0.44, -2.38, 4.64, 0.83),
    fixture('pier', 2.01, -2.52, 0.32, 2.86),
    fixture('return', 2.21, -0.37, 0.16, 1.6),
    fixture('pot', -2.73, -1.34, 0.41, 0.41),
    four(3.82, -2.82),
    four(3.82, -0.78),
    table(3.82, 0.93),
    fixture('window', -1.99, 1.1, 1.68, 0.71),
    ...[-2.43, 2.43].flatMap((z) => [-4.13, -5.37, -6.61].map((x) => fixture('deck', x, z, 1.01, 1.85))),
  ],
  { side: true, floor: 1.148, ceiling: 2.86, opening: 1.89 },
)
// Speculative fit-outs of the three existing low arcades. Retain their
// actual bay divisions and signs, without attributing tenants to a unit.
export const rows = [
  [19.4, 134, 29, ['goods', 'fashion', 'leather', 'cafe', 'goods']],
  [18.9, 177, 28, ['dining', 'grill', 'lounge', 'karaoke']],
  [22, 221, 24, ['leather', 'goods', 'cafe', 'fashion']],
]
for (const [d, t, width, types] of rows) {
  const site = lotFrame(south, d, t),
    bay = width / types.length
  for (const [i, kind] of types.entries()) {
    const x = bay * (i + 0.5) - width / 2,
      w = bay / 2 - 0.08
    const retail = ['fashion', 'goods', 'leather'].includes(kind)
    const cases = retail
      ? [
          fixture(kind, x - w + 0.38, -3.28, 0.57, 5.48),
          fixture(kind, x + w - 0.38, -3.28, 0.57, 5.48),
          fixture('island', x + 1.12, -2.23, 1, 2.17),
        ]
      : [-1, 1].flatMap((s) =>
          [-1.29, -3.39].map((z) =>
            fixture(
              kind === 'lounge' || kind === 'karaoke' ? 'lounge' : 'window',
              x + s * (w - 0.91),
              z,
              1.17,
              1.88,
            ),
          ),
        )
    store(
      'bay-' + t + '-' + i,
      '',
      site,
      [x - w, x + w, -7.46, 0.07],
      x,
      [
        [x, d - 13.4],
        [x, 3.86],
        [x, 0.61],
        [x, -2.92],
        [x, -4.52],
      ],
      [...cases, fixture(retail ? 'till' : kind === 'cafe' ? 'pastry' : 'bar', x, -6.05, bay - 2, 0.86)],
      { kind },
    )
  }
}
// Park Arcade: takeaway hatch, deep dining room and a second frontage
// well behind the street. The driveway under the terrace stays open.
store(
  'rice',
  '오니기리 세븐 · 주문 창구',
  park,
  [-6.35, -2.58, -4.55, 0.26],
  -4.42,
  [
    [-4.42, 7.75],
    [-4.42, 3.35],
    [-4.42, 1.12],
  ],
  [fixture('takeout', -4.42, -0.18, 3.63, 0.76), fixture('prep', -4.42, -3.71, 3.44, 1.04)],
  { takeout: true, floor: 0.12, ceiling: 3.09 },
)
store(
  'thai',
  '타이누들 · 식당 안쪽',
  park,
  [-2.44, 12.84, -9.88, 0.26],
  3.26,
  [
    [3.26, 7.5],
    [3.26, 4.06],
    [3.26, 0.5],
    [3.26, -3.16],
    [3.26, -6.23],
    [5.54, -6.23],
  ],
  [
    fixture('cuisine', 6.25, -8.34, 7.84, 0.96),
    fixture('cooler', 11.22, -8.86, 1, 1.38),
    fixture('pot', -1.84, -0.454, 0.5, 0.5),
    fixture('pot', 12.24, -0.454, 0.5, 0.5),
    fixture('pier', 1.28, -2.74, 0.41, 0.45),
    fixture('pier', 8.99, -2.74, 0.41, 0.45),
    ...[-0.72, 1.42, 5.55, 7.88, 10.82].flatMap((x, i) =>
      (i === 0 ? [-1.43, -3.74, -6.1, -8.19] : [-1.37, -4.07]).map((z) =>
        i === 1 || i === 3 ? fixture('window', x, z, 1.13, 1.89) : four(x, z),
      ),
    ),
  ],
  { floor: 0.12, ceiling: 3.09 },
)
store(
  'ship',
  '파크 아케이드 · 뒤편 바',
  park,
  [-13.96, -6.69, -17.46, -10.72],
  -10.16,
  [
    [-10.16, 7.78],
    [-10.16, 0.12],
    [-10.16, -6],
    [-10.16, -11.62],
    [-10.16, -14.14],
  ],
  [
    fixture('cask', -13.25, -11.54, 0.76, 0.76),
    fixture('cask', -7.4, -11.54, 0.76, 0.76),
    fixture('bar', -10.32, -15.87, 5.9, 1),
    four(-12.49, -12.68),
    four(-8.29, -12.68),
  ],
  { floor: 0.056, ceiling: 3.03 },
)
export const storefronts = Object.fromEntries(shops.map((q) => [q.id, q]))

// Thresholds remain available even before the renderer has loaded any detail.
const clearance = 0.215
function sample(q, x, z) {
  const { id, left, right, front, back, fixtures, floor, door } = q
  const gap = Math.abs(x - door)
  if (q.side && x < left + clearance && x > -7.2 && z > -3.25 && z < 3.25) {
    if (x > left - clearance && Math.abs(z) > 0.71) return null
  } else if (x < left || x > right || z < back || z > front) {
    if (z < front || x < left || x > right) return
    if (id === 'pika') {
      if (z > 4.17) return
      if (x > 1.1 || x < -1) return null
    } else if (id === 'ice' || id === 'coffee') {
      if (z > 0.96 || gap > 1.28) return
    } else if (id === 'dos') {
      if (z > 7.57 || gap > 1.97) return
      if (gap > 1.61) return null
      return z < 4.94 ? floor : z < 6.625 ? 0.123 * Math.ceil((6.625 - z) / 0.41) : z < 7.2 ? 0 : -0.144
    } else if (id === 'ship') {
      if (z > 6.57) return
      if (x < -12.19 || x > -7.02) return null
      return -0.03
    } else if (q.site === park) {
      if (z > 5.98) return
      if (z > 3.57 && z < 4.78 && [-2.57, -0.49, 12.79].some((a) => Math.abs(x - a) < 0.59)) return null
      if (z < 1.67 && Math.abs(x + 5.82) < 0.59) return null
      if (id === 'thai' && z > 3.55 && z < 4.5 && Math.abs(x - door) > 1.48 && x > -0.45) return null
      if (z > 4.55) return -0.03
    } else {
      if (z > q.path[0][1] - 0.48) return
      if (z > 4) return 0
      if (z > 1.54 && z < 3.17 && Math.min(x - left, right - x) < 0.56) return null
    }
  } else if (x < left + clearance || x > right - clearance || z < back + clearance || q.takeout) return null
  if (Math.abs(z - front) < 0.25 && (q.takeout || gap > q.opening / 2 - clearance)) return null
  // Buffet preparation and the till run are staff space. Allow room
  // for a seated guest at the bar without closing the main aisle.
  const { service } = q
  if (service && z < service.z + service.d * 0.5 + clearance + (service.kind === 'bar' ? 0.46 : 0))
    return null
  for (const item of fixtures)
    if (Math.abs(x - item.x) < item.w * 0.5 + clearance && Math.abs(z - item.z) < item.d * 0.5 + clearance)
      return null
  return floor
}
// Undefined delegates to the street. A blocked footprint must not fall back
// to the underlying terrain. Limit local transforms to the current block.
export function shopFloor(x, z) {
  if (x < 105) return
  let site, local
  for (const q of shops) {
    if (Math.abs(z - q.site.z) > 25 || Math.abs(x - q.site.x) > 25) continue
    if (site !== q.site) {
      site = q.site
      local = site.local(x, z)
    }
    const h = sample(q, ...local)
    if (h !== undefined) return h === null ? null : h + site.y
  }
}
export const shopViews = []
for (const q of shops) {
  const key = 'r14-shop-' + q.id
  function view(suffix, name, path, aim) {
    const route = path.map((p) => q.site.at(...p))
    const [x, z] = route[0],
      [a, b] = q.site.at(...aim)
    shopViews.push([key + suffix, name, x, z, Math.atan2(x - a, z - b), -0.065, 0, route])
  }
  if (q.name) {
    view('', q.name + ' · 진입', q.path, [q.door, q.front])
    if (!q.takeout) {
      const room = q.path.slice(
        q.side
          ? 2
          : q.id === 'ship'
            ? 3
            : q.id === 'coffee'
              ? 3
              : q.id === 'dos'
                ? 3
                : q.id === 'thai'
                  ? 2
                  : 1,
      )
      view('-inside', q.name, room, q.id === 'coffee' ? [-2.3, -4] : [q.door, q.back])
    }
  } else if (['bay-134-1', 'bay-177-1', 'bay-221-2'].includes(q.id)) {
    view(
      '',
      { 'bay-134-1': '부티크', 'bay-177-1': '바 앤 그릴', 'bay-221-2': '아치 상가 카페' }[q.id] +
        ' · 추정 배치',
      q.path,
      [q.door, q.back],
    )
  }
}
