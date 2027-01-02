import { survey } from './site-grid.js'
import { marataFloor } from './marata-plan.js'
import {storefronts} from './shop-plan.js'
import {
  drive,
  corridor,
  junctionHeight,
  apronHeight,
  north,
  south,
  station,
  curveAt,
} from './route14-plan.js'
import { feeder, feederHeight } from './approach-plan.js'
import { onSite, siteGrade } from './hyatt-plan.js'
import { lite, safe } from './render-profile.js'
import { lowerGround } from './splash-plan.js'
import { localSouth, arc, bend, southAt } from './south-walk-plan.js'
import { inArcade, atCorner } from './street-plan.js'
import * as T from './three.module.min.js'
import { coast } from './shore.js'

// Ground control near the beach stair. Traced bends and roof centres are
// in the 659 x 740 working view of the audit map, not rendered map tiles.
const local = (u, v) => [0.88 * (u - 255) + 0.59 * (v - 284), 31 - 0.59 * (u - 255) + 0.88 * (v - 284)]
const roads = [
  [
    18,
    [
      [572, -70],
      [554, 109],
      [540, 177],
      [517, 225],
      [492, 253],
      [434, 302],
      [405, 334],
      [402, 359],
      [420, 549],
      [412, 608],
      [330, 790],
    ],
  ],
  [
    12,
    [
      [352, 110],
      [464, 209],
      [492, 253],
      [537, 324],
      [625, 331],
      [764, 405],
    ],
  ],
  [
    9,
    [
      [359, 333],
      [413, 334],
      [436, 309],
      [521, 301],
    ],
  ],
  [
    8,
    [
      [245, 517],
      [312, 588],
      [363, 622],
      [413, 602],
    ],
  ],
  [
    7,
    [
      [412, 455],
      [474, 454],
      [526, 385],
      [530, 327],
    ],
  ],
  [
    6,
    [
      [407, 359],
      [361, 342],
      [335, 356],
      [338, 391],
      [379, 448],
      [405, 456],
    ],
  ],
  [
    12,
    [
      [321, -49],
      [466, 109],
      [542, 152],
      [699, 191],
    ],
  ],
  [
    15,
    [
      [828, -235],
      [762, 6],
      [727, 193],
      [752, 374],
      [671, 616],
      [590, 869],
    ],
  ],
  [
    7,
    [
      [425, 505],
      [505, 532],
      [584, 580],
      [705, 582],
    ],
  ],
  [
    8,
    [
      [595, 339],
      [531, 453],
      [527, 567],
      [514, 662],
      [542, 794],
    ],
  ],
]
// Long axis of each block follows its street. Heights above the measured grade
// are visual estimates, especially beyond the first two rows of buildings.
const blocks = [
  // The mall now occupies the south retail frontage of this block.
  [367.1, 290.4, 36, 18, 12, 0.47],
  [414, 254, 50, 38, 12, 0.48],
  [365, 475, 43, 35, 18, 1.1],
  [480, 338, 86, 29, 13, -0.73],
  [450, 405, 65, 34, 14, 1.43],
  [451, 476, 36, 26, 9, -0.04],
  [472, 176, 57, 23, 11, 1.2],
  [494, 78, 62, 34, 15, 0.04],
  [425, 69, 50, 19, 9, 0.22],
  [581, 197, 56, 42, 11, 0.31],
  [602, 135, 62, 39, 8, 1.81],
  [565, 285, 48, 33, 12, -1.06],
  [549, 385, 55, 28, 12, -0.96],
  [553, 611, 47, 28, 8, 0.12],
  [460, 639, 58, 28, 9, 1.09],
  [263, 566, 104, 22, 13, 0.87],
  [332, 542, 59, 28, 11, 1.14],
  [300, 484, 40, 24, 16, 1.12],
]
export async function inland(scene, { block, put, frame, flush, cliff, trees }) {
  const src = await fetch('assets/tumon-land.bin')
  const data = new Float32Array(await src.arrayBuffer())
  if (data.length !== 257 * 337) throw Error('Terrain grid size')
  let seed = 93741
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  // Preserve the deterministic distant neighbourhood when replacing
  // the two proxy footprints with the street-facing North wing.
  function frontage(x, z) {
    if (onSite(x, z) || drive.sample(x, z, 32)) return true
    const [offset, station] = localSouth(x, z)
    if (offset > -22 && offset < 37 && station > -28 && station < 82) return true
    if (x > 107 && x < 203 && z > -97 && z < 15) return true
    if (x < 97 || x > 268 || z > -17 || z < -226) return false
    const [s, v] = atCorner(x, z)
    return inArcade(x, z, 11) || (s > -72 && s < 55 && v > -26 && v < 82)
  }
  const height = (x, z) => {
    const i = T.MathUtils.clamp((x + 180) / 5, 0, 255.99),
      j = T.MathUtils.clamp((z + 960) / 5, 0, 335.99)
    const k = Math.floor(i) + Math.floor(j) * 257
    const row = (o) => T.MathUtils.lerp(data[o], data[o + 1], i % 1)
    const elev = T.MathUtils.lerp(row(k), row(k + 257), j % 1)
    // The terrace is modelled separately. Keep the transition below the slabs.
    const weight = Math.max(
      T.MathUtils.smoothstep(x, 68, 117),
      T.MathUtils.smoothstep(Math.abs(z - 75), 91, 183),
    )
    const y = T.MathUtils.lerp(2.45, Math.max(2.35, elev), weight)
    // Grade under the two new lower landings, feather beyond the foundations.
    const edge = Math.min(
      Math.max(Math.abs(x - 127) - 12, Math.abs(z - 51) - 11),
      Math.max(Math.abs(x - 110) - 15, Math.abs(z - 37) - 51),
      Math.max(Math.abs(x - 95) - 12, Math.abs(z + 4) - 10),
      Math.max(Math.abs(x - 103) - 4, Math.abs(z - 15) - 8),
    )
    const grade = T.MathUtils.lerp(Math.min(y, 3.84), y, T.MathUtils.smoothstep(edge, 0, 7))
    const [s, v] = atCorner(x, z)
    const curb = Math.max(Math.abs(s) - 57, Math.abs(v - 36) - 41)
    const town = T.MathUtils.lerp(7.044, grade, T.MathUtils.smoothstep(curb, 0, 12))
    const [offset, station] = localSouth(x, z)
    const shopCut = Math.max(Math.abs(offset - 9) - 27, Math.abs(station - 25) - 54)
    const drop = Math.min(
      shopCut,
      Math.max(Math.abs(x - 137) - 28, Math.abs(z + 17) - 24),
      Math.max(Math.abs(x - 166) - 34, Math.abs(z + 50) - 39),
    )
    const original = siteGrade(
      x,
      z,
      T.MathUtils.lerp(Math.min(town, 3.86), town, T.MathUtils.smoothstep(drop, 0, 10)),
    )
    // Cut the parking podium to the plaza grade, including the side
    // street. A generic narrow road cut would put a hill across the doors.
    if (z < -96 && z > -265 && x > 180) {
      const dx = x - north.start[0],
        dz = z - north.start[1]
      const d = dx * Math.cos(north.yaw) - dz * Math.sin(north.yaw)
      const t = dx * Math.sin(north.yaw) + dz * Math.cos(north.yaw)
      if (d > 9 && d < 75 && t < 12 && t > -107) {
        const height = (t > -12 ? junctionHeight(t) : apronHeight(d, t)) - 0.83
        const border = Math.max(d - 61, t - 7, -93 - t)
        return T.MathUtils.lerp(height, original, T.MathUtils.smoothstep(border, 0, 14))
      }
    }
    const marata = marataFloor(x,z,7)
    if (marata != null) return Math.min(original,marata-.37)
    // Feather the road cut beyond the two landscaped verges.
    if (x > 145 && x < 350 && z > 150 && z < 348) {
      const q = drive.sample(x, z, 28)
      if (q) return Math.min(original, q.h - 0.88)
    }
    // Keep the five-metre terrain cells from cresting through the road.
    const cut = Math.max(0, 158 - x, x - 230, Math.abs(z - feeder(x)) - 10)
    // Overlapping cuts: Route 14's outer DEM blend must never fill
    // the hotel feeder. Protect one terrain cell beyond the pavement.
    if (cut <= 2) return Math.min(original, 3.68 + feederHeight(x))
    const shoulder = corridor(x, z, 42)
    if (shoulder) {
      const { r, t, h, d } = shoulder
      const end = Math.max(r.knots[0][0] - t, t - r.knots.at(-1)[0])
      const along = T.MathUtils.smoothstep(end, 7, 42)
      const across = T.MathUtils.smoothstep(Math.abs(d) - r.half, 11, 27)
      // Do not extrapolate the falling grade backwards through the flat
      // arcade. At the other end, resume the DEM past the painted shoulder.
      const surface =
        r === south && t < 78
          ? south.knots[0][2]
          : r === north && t > -12
            ? junctionHeight(t, -d - r.half)
            : h
      return T.MathUtils.lerp(surface - 0.49, original, Math.max(across, along))
    }
    return T.MathUtils.lerp(
      Math.min(original, 3.98 + feederHeight(x)),
      original,
      T.MathUtils.smoothstep(cut, 0, 9),
    )
  }
  const map = document.createElement('canvas')
  map.width = map.height = safe ? 512 : lite ? 768 : 2048
  const c = map.getContext('2d')
  c.scale(map.width / 1280, map.height / 1680)
  c.translate(180, 960)
  c.fillStyle = '#466038'
  c.fillRect(-180, -960, 1280, 1680)
  const stroke = (pts, w, col) => {
    c.strokeStyle = col
    c.lineJoin = 'round'
    c.lineWidth = w
    c.beginPath()
    pts.forEach(([x, z]) => c.lineTo(x, z))
    c.stroke()
  }
  const lines = roads.map(([w, path]) => [w, path.map((p) => local(...p))])
  // Follow the modelled carriageway on the low-detail terrain too.
  // Trace the same centre on the terrain. Keep a shared tangent beyond
  // the detailed pavement, then ease into the distant painted roads.
  const trace = (a, b, n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(a + ((b - a) * i) / n))
  function runoff(a, control, b) {
    return trace(0, 1, 14, (u) =>
      a.map((p, i) => p * (1 - u) ** 2 + 2 * u * (1 - u) * control[i] + b[i] * u * u),
    )
  }
  lines[0][1] = [
    ...runoff(lines[0][1][0], station(north, 0, -194), station(north, 0, -168)),
    ...trace(-165, -12, 51, (t) => station(north, 0, t)),
    ...trace(-9, 46, 20, (t) => curveAt(t, 0)),
    ...trace(0, bend, 7, (a) => arc(9.55, a)),
    ...trace(78, 298, 65, (t) => station(south, 0, t)),
    ...runoff(station(south, 0, 301), station(south, 0, 325), lines[0][1].at(-1)),
  ]
  lines[1][1] = [
    ...runoff(lines[1][1][0], curveAt(0, -74), curveAt(0, -57)),
    ...runoff(curveAt(0, 57), curveAt(0, 91), lines[1][1][4]),
    lines[1][1][5],
  ]
  lines.push([
    7,
    [
      [94, 205],
      [103, 153],
      [110, 102],
      [101, 59],
      [103, 6],
      [128, 0],
      [133, -19],
      [146, -21],
    ],
  ])
  for (const [w, pts] of lines) stroke(pts, w + 28, '#968f7a')
  for (let i = 0; i < 40000; i++) {
    c.fillStyle = rand() < 0.42 ? '#20291025' : '#c9b68913'
    c.fillRect(rand() * 1280 - 180, rand() * 1680 - 960, rand() * 14 + 1, rand() * 13 + 1)
  }
  const footprints = []
  // Keep fine relief and the footprint of a service court together. All
  // detailing is indexed locally so it cannot move later buildings or trees.
  const detail = (x, z, w, d, h) => {
    const sign = Math.sin(x * 3.51 + z) > 0 ? 1 : -1
    const count = Math.max(3, Math.round(w / 6.3))
    const step = w / count
    for (const side of [-1, 1]) {
      block(side * w * 0.5, h + 0.48, 0, 0.38, 0.7, d, 0xe7e3dc)
      for (let i = 0; i <= count; i++)
        block(
          -w * 0.5 + step * i,
          h * 0.5,
          side * (d * 0.5 + 0.09),
          i % 3 === 0 ? 0.55 : 0.22,
          h,
          0.27,
          0xc8bfb2,
        )
      for (let i = -1; i < 2; i++)
        block(side * (w * 0.5 + 0.1), h * 0.5, i * d * 0.32, 0.29, h, 0.35, 0xc9c2b6)
    }
    const coreW = Math.min(12, w * 0.25)
    block(-sign * w * 0.31, h + 1.38, d * 0.29, coreW, 2.41, d * 0.21, 0xaba798)
    block(-sign * w * 0.31, h + 2.61, d * 0.29, coreW + 0.4, 0.24, d * 0.21 + 0.42, 0xd9d6ce)
    for (let i = 0; i < count; i++) {
      const dx = step * (i + 0.5) - w * 0.5
      if (i % 3 !== 1) block(dx, h + 0.36, -0.31 * d, step * 0.79, 0.15, d * 0.15, 0x949590)
      if (h > 11) block(dx, 2.9, 0.5 * d + 1.18, step - 0.07, 0.23, 2.39, i % 5 === 1 ? 0x975643 : 0x9d9382)
    }
    block(0, h + 0.39, -0.156 * d, w * 0.8, 0.21, 0.41, 0xaca9a0)
  }
  function building(x, z, w, d, h, a) {
    const y = height(x, z)
    frame(x, y, z, a)
    footprints.push([x, z, w, d, a])
    block(0, h / 2 - 3, 0, w, h + 6, d, 0xa9a193)
    block(0, h, 0, w + 0.46, 0.58, d + 0.46, rand() < 0.7 ? 0xd8d5c9 : 0xb9b9b2)
    for (let j = 3; j < h - 1; j += 3.4) block(0, j, 0, w + 0.1, 1.4, d + 0.14, 0x526067)
    for (let i = 0; i < 4; i++)
      block((rand() - 0.5) * w * 0.72, h + 0.9, (rand() - 0.5) * d * 0.64, w * 0.13, 1.4, 2.2, 0x898b85)
    for (let s of [-1, 1]) block(0, h + 0.48, s * d * 0.5, w, 0.7, 0.37, 0xf0ede3)
    if (x < 342 && Math.abs(z) < 330) detail(x, z, w, d, h)
    c.save()
    c.translate(x, z)
    c.rotate(-a)
    c.fillStyle = '#827e76'
    c.fillRect(-w * 0.5 - 6, -d * 0.5 - 9, w + 12, d + 18)
    c.fillStyle = '#d1c9b4'
    for (let i = -w * 0.5; i < w * 0.5; i += 3) c.fillRect(i, d * 0.5 + 2, 0.35, 5)
    // Parked cars, their shadows and glazing occupy marked bays only.
    for (let i = -w * 0.5 + 1.5; i < w * 0.5 - 1; i += 3) {
      const key = Math.sin(31 * i + x * 0.31 + z)
      if (key < -0.48) continue
      c.fillStyle = '#433f3b'
      c.fillRect(i - 1.13, d * 0.5 + 2.27, 2.38, 4.74)
      c.fillStyle = key > 0.8 ? '#ece9e2' : key > 0.21 ? '#b4b5b5' : key > -0.13 ? '#3d4d5d' : '#985140'
      c.fillRect(i - 0.96, d * 0.5 + 2.13, 1.92, 4.48)
      c.fillStyle = '#4b5659'
      c.fillRect(i - 0.86, d * 0.5 + 3, 1.72, 0.84)
      c.fillRect(i - 0.86, d * 0.5 + 5.31, 1.72, 0.58)
    }
    c.restore()
  }
  for (const [u, v, w, d, h, a] of blocks) {
    const [x, z] = local(u, v),
      yaw = 0.59 - a
    if (u === 450 || u === 365 || u === 581 || u === 602 || v === 566 || v === 542 || v === 484) {
      // These proxy roofs are replaced by the traced hotel and garage.
      footprints.push([x, z, w, d, yaw])
      for (let i = 0; i < 9; i++) rand()
    } else if (u === 367.1 || u === 414) {
      for (let i = 0; i < 9; i++) rand()
      const cut = u === 367.1 ? 25.5 : 0
      footprints.push([x + (Math.cos(yaw) * cut) / 2, z - (Math.sin(yaw) * cut) / 2, w - cut, d, yaw])
    } else if (u === 451 && v === 476) {
      // The street end of the coarse inland block overlapped four bays
      // of the 134 m arcade. Keep its far parapet and trim the near return.
      const cut = 5.7
      building(x + Math.cos(yaw)*cut/2, z - Math.sin(yaw)*cut/2, w-cut, d, h, yaw)
    } else building(x, z, w, d, h, yaw)
  }
  // Reserve the garden and the G turn beside the screened walk. Do not
  // fill the two open spaces with generic service buildings.
  for (const bounds of [[89.2,33,9.4,36,0],[94,63,10,16,-.08]]) {
    footprints.push(bounds)
    for(let i=0;i<9;i++) rand()
  }
  for (let i = 0; i < 62; i++) {
    const x = 300 + rand() * 469,
      z = rand() * 1060 - 590
    if (x < 475 && z > 35) continue
    if (footprints.some(([a, b]) => Math.hypot(x - a, z - b) < 52)) continue
    building(x, z, 18 + rand() * 28, 15 + rand() * 12, 6 + rand() * 10, rand() * 0.7 - 0.28)
  }
  // Two offset wings inside the switchback shown in the overhead view.
  // These placeholder boxes cut through the South arcade. Retain their
  // spacing reservations and random sequence for unrelated background trees.
  for (const footprint of [
    [150, 39, 35, 18, -0.13],
    [172, 62, 43, 19, -0.35],
  ]) {
    footprints.push(footprint)
    for (let i = 0; i < 9; i++) rand()
  }
  for (const [w, pts] of lines) stroke(pts, w + 4, '#c0ad96')
  for (const [w, pts] of lines) stroke(pts, w, '#525359')
  for (const [w, pts] of lines) {
    c.setLineDash([4, 4])
    stroke(pts, 0.54, '#eee4c3')
    c.setLineDash([])
    if (w > 10)
      for (const s of [-1, 1])
        stroke(
          pts.map(([x, z]) => [x + s * 0.78, z]),
          0.24,
          '#d19e55',
        )
  }
  // Paint crosswalks outside the centres of the two major intersections.
  for (const [x, z, a, w] of [
    [165, -32, 0.13, 18],
    [179, 16, -0.89, 18],
    [198, -154, 0.04, 18],
    [205, -129, -1.14, 12],
  ]) {
    c.save()
    c.translate(x, z)
    c.rotate(a)
    c.fillStyle = '#d7d2be'
    for (let i = 1; i < w - 1; i += 1.7) c.fillRect(i - w / 2, -2, 0.82, 4)
    c.restore()
  }
  const texture = new T.CanvasTexture(map)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  // Keep the measured grid near the street, but use 16-bit indices on
  // phones by thinning the distant hillside at the inland edge.
  const cols = lite ? 192 : 256
  const g = new T.PlaneGeometry(1, 1, cols, 336)
  const edge = (z) => (z < -220 ? Math.max(-145, coast(z) + 24) : coast(z) + 23)
  for (let j = 0; j <= 336; j++)
    for (let i = 0; i <= cols; i++) {
      const z = j * 5 - 960,
        fraction = i <= 128 ? i / 256 : 0.5 + (i - 128) / (2 * (cols - 128)),
        x = T.MathUtils.lerp(edge(z), 1100, fraction),
        k = j * (cols + 1) + i
      const [X,Z] = survey(x,z)
      g.attributes.position.setXYZ(k, X, lowerGround(x, z, height(x, z)), Z)
      g.attributes.uv.setXY(k, (x + 180) / 1280, 1 - j / 336)
    }
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ map: texture, side: T.DoubleSide }))
  mesh.name = 'inland-terrain'
  mesh.receiveShadow = true
  scene.add(mesh)
  frame(0, 0, 0)
  // Reject distant segments using precomputed bounds. Sampling a denser
  // centreline shouldn't require allocating arrays per tree or per segment.
  const cuts = []
  for (const [width, path] of lines) {
    const h = width * 0.5
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [a, b] = path[i],
        dx = a - x,
        dz = b - z
      cuts.push({
        x,
        z,
        dx,
        dz,
        h,
        inv: 1 / (dx * dx + dz * dz || 1),
        l: Math.min(a, x) - h - 4,
        r: Math.max(a, x) + h + 4,
        t: Math.min(b, z) - h - 4,
        b: Math.max(b, z) + h + 4,
      })
    }
  }
  function nearRoad(x, z, pad) {
    for (const r of cuts) {
      if (x < r.l || x > r.r || z < r.t || z > r.b) continue
      const u = x - r.x,
        v = z - r.z,
        k = T.MathUtils.clamp((u * r.dx + v * r.dz) * r.inv, 0, 1)
      if ((u - k * r.dx) ** 2 + (v - k * r.dz) ** 2 < (r.h + pad) ** 2) return true
    }
    return false
  }
  // The rear wing of Park Arcade extends beyond the road clearing.
  // Reserve the whole shop footprint, including the spread of a crown.
  const southRooms = Object.values(storefronts).filter(q=>q.site.z>110)
  function overShop(x,z,r){
    return southRooms.some(({site,left,right,back,front})=>{
      const [a,b]=site.local(x,z)
      return Math.hypot(Math.max(left-a,0,a-right),Math.max(back-b,0,b-front)) < 1.8*r
    })
  }
  // Skip only the crowns that overhang the hotel approach. Keep their RNG draws.
  const approachClearing = (x, z) =>
    marataFloor(x,z,10) != null ||
    corridor(x, z, 19) ||
    (x >= 128 && x < 144 && z > 37 && z < 64) ||
    (x > 104 && x < 128 && z > 9 && z <= 78) ||
    (x > 107 && x < 171 && z > 78 && z < 151) ||
    (x >= 114 && x < 166 && z >= 151 && z < 169) || // garage south wall
    (x >= 171 && x < 235 && Math.abs(z - feeder(x)) < 13)
  // The road cut exposes the second row of trees above the planted verge.
  // Keep the old budget on distant slopes, but reuse the cutout sprays on
  // the ridgeline visible to pedestrians, without changing the layout seed.
  const roadsideCrown = (x, z) =>
    corridor(x, z, 68) ||
    (x > 80 && x < 251 && z > -181 && z < 70) ||
    (x > 169 && x < 350 && z > 118 && z < 240)
  const canopy = new T.IcosahedronGeometry(1, 1)
  const crown = canopy.attributes.position
  for (let i = 0; i < crown.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(crown, i)
    p.multiplyScalar(1 + 0.18 * Math.sin(p.x * 11 + p.z * 4) * Math.cos(p.y * 13))
    crown.setXYZ(i, p.x, p.y, p.z)
  }
  // Keep the distant mesh budget. Soften hard facets at the tree line.
  canopy.computeVertexNormals()
  const n = canopy.attributes.normal,
    normal = new T.Vector3(),
    radial = new T.Vector3()
  for (let i = 0; i < n.count; i++) {
    radial.fromBufferAttribute(crown, i).normalize()
    normal.fromBufferAttribute(n, i).lerp(radial, 0.8).normalize()
    n.setXYZ(i, normal.x, normal.y, normal.z)
  }
  for (let i = 0; i < 5600; i++) {
    const x = rand() ** 1.5 * 764 - 90,
      z = rand() * 1130 - 650
    if (x < edge(z) + 4 || (x < 114 && z > -66 && z < 174) || (x < 50 && z > -240 && z < 275)) continue
    if (nearRoad(x, z, 4)) continue
    if (
      footprints.some(
        ([a, b, w, d, rot]) =>
          Math.abs((x - a) * Math.cos(rot) - (z - b) * Math.sin(rot)) < w * 0.5 + 2 &&
          Math.abs((x - a) * Math.sin(rot) + (z - b) * Math.cos(rot)) < d * 0.5 + 2,
      )
    )
      continue
    const r = rand() * 4 + 2.4
    if (approachClearing(x, z) || frontage(x, z) || overShop(x,z,r) || (x < 36 && z < -6 && z > -53)) {
      rand()
      continue
    }
    if (roadsideCrown(x, z)) {
      const y = height(x, z),
        h = r * (1.31 + rand() * 0.65)
      for (let j = 0; j < 3; j++) {
        const a = z + j * 2.094
        trees.clump(
          x + 0.55 * r * Math.sin(a),
          y - 0.39,
          z + 0.49 * r * Math.cos(a),
          1.59 * r,
          h * (0.9 + 0.16 * Math.sin(a * 3.41)),
          a,
        )
      }
      continue
    }
    put(
      canopy,
      x,
      height(x, z) + r * 0.51,
      z,
      r * 1.32,
      r * (0.8 + rand() * 0.65),
      r,
      [0x3c5329, 0x526931, 0x2d472c, 0x64793c][i % 4],
      z,
      cliff,
    )
  }
  // Low second crowns break up the silhouettes on the road verge and
  // shade the open strip between the end of the pool and the hotel.
  for (let i = 0; i < 1150; i++) {
    const x = 25 + rand() * 310,
      z = rand() * 370 - 179
    if (x < 116 && (z > -10 || x > 49)) continue
    if (nearRoad(x, z, 3.8)) continue
    if (
      footprints.some(
        ([a, b, w, d, rot]) =>
          Math.abs((x - a) * Math.cos(rot) - (z - b) * Math.sin(rot)) < w * 0.5 + 3 &&
          Math.abs((x - a) * Math.sin(rot) + (z - b) * Math.cos(rot)) < d * 0.5 + 5,
      )
    )
      continue
    const corner = storefronts.ice
    const [u,v] = corner.site.local(x,z)
    const inShop = u>corner.left-2 && u<corner.right+2 && v>corner.back-3 && v<corner.front+2
    if (approachClearing(x, z) || frontage(x, z) || inShop) {
      rand()
      continue
    }
    const r = 1.45 + rand() * 2.67,
      y = height(x, z)
    if (roadsideCrown(x, z)) {
      trees.clump(x, y - 0.3, z, 1.97 * r, 1.65 * r, i)
      trees.clump(x + 0.58 * r, y - 0.46, z + 0.33 * r, 1.68 * r, 1.21 * r, i + 1.63)
      continue
    }
    for (let j = 0; j < 3; j++) {
      const t = i + 2.39 * j
      put(
        canopy,
        x + 0.6 * r * Math.sin(t),
        y + r * (0.59 + 0.17 * j),
        z + 0.55 * r * Math.cos(t),
        0.86 * r,
        (0.83 + 0.22 * Math.cos(i)) * r,
        0.76 * r,
        [0x334f2a, 0x506425, 0x476328][j],
        t,
        cliff,
      )
    }
  }
  flush(scene, false)
}
