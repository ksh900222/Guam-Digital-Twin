import { gardenWing, gardenFace } from './cross-lane-plan.js'
import {nose} from './island-deck-plan.js'
import * as T from './three.module.min.js'
import * as site from './layout.js'
const { sin, cos, PI } = Math
const V = T.Vector3

// Furniture and planting follow the curved edges marked in layout.js.
// Keep their random sequences separate from the rest of the grounds.
export function courts({
  D,
  block,
  put,
  ball,
  pole,
  round,
  frame,
  world,
  beam,
  stop,
  matte,
  oak,
  stone,
  grit,
  solid,
  loop,
  clump,
  fern,
  strip,
  tree,
  bush,
  tube,
  basalt,
  range,
}) {
  world()
  const cream = 0xe6d4b6
  function border(points, closed, rise, width, color, lit = false) {
    const path = new T.CatmullRomCurve3(
      points.map(([x, z]) => new V(x, D, z)),
      closed,
    )
    const pts = path.getSpacedPoints(Math.ceil(path.getLength() / 0.32))
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1],
        q = pts[i],
        m = p.clone().lerp(q, 0.5),
        l = p.distanceTo(q)
      frame(m.x, D, m.z, Math.atan2(p.z - q.z, q.x - p.x))
      block(0, rise / 2, 0, l + 0.032, rise, width, color, 0, stone)
      block(0, rise, 0, l + 0.049, 0.046, width + 0.042, cream, 0, grit)
      if (lit) block(0, rise - 0.052, 0, l + 0.039, 0.023, width + 0.02, 0xe59038, 0, strip)
    }
    world()
    return path
  }
  // An S-shaped planter is nested inside the large island. Leave the
  // radial seating area and the two bridge landings free of greenery.
  solid(loop(site.kidney), D, 0.24, grit, 0x56442b)
  border(site.kidney, true, 0.36, 0.31, 0xa46445, true)
  // 05:06. Turn around the planted nose between the bridge mats.
  solid(loop(nose),D,.17,grit,0x534033)
  border(nose,true,.19,.138,0x897968)
  const beds = [
    site.islandBorder,
    site.islandRim,
    [
      [39.5, 123.67],
      [41.74, 122.46],
      [44.75, 121.44],
      [45.41, 120.08],
    ],
  ]
  for (const bed of beds) {
    const p = bed===beds[2] ? new T.CatmullRomCurve3(bed.map(([x,z])=>new V(x,D,z))) :
      border(bed, false, 0.21, 0.27, 0x8d6539)
    p.getSpacedPoints(12).forEach(({ x, z }, j) => {
      clump(x, D + 0.12, z, 0.65, 0.54 + 0.25 * sin(j))
      fern(x, D + 0.22, z, 1.47, j * 2.4)
      if (j % 3 === 0) stop(x, z, 0.36)
    })
  }
  for (let j = 0; j < 11; j++) {
    const t = j / 10
    clump(42.77 + 1.92 * t, D, 85.07 + 3.89 * t, 0.98, 1.52)
    fern(45.2 + 3.83 * t, D, 79.94 + 4.07 * t, 1.99, t * 26)
  }
  for (const [x, z, r] of [
    [38.86, 123.1, 1.2],
    [41.53, 123.14, 1.04],
    [44.5, 121.22, 1.64],
    [45.74, 120, 1.16],
  ])
    stop(x, z, r)
  for (const [x, z] of site.islandCentre) {
    put(round, x, D + 0.035, z, 2.55, 0.06, 2.55, 0xb98c68, 0, oak)
    for (let i = 0; i < 28; i++) {
      const a = (PI * i) / 14
      block(x + 2.47 * sin(a), D + 0.069, z + 2.47 * cos(a), 0.56, 0.012, 0.139, 0x553421, a)
    }
  }
  // Three low wire tables in a pebble margin (1:47).
  for (const z of [109.87, 111.39, 112.88]) {
    const x = 24.56 - 0.13 * (z - 110)
    put(round, x, D + 0.407, z, 0.539, 0.046, 0.539, 0xe3e4dd)
    put(round, x, D + 0.368, z, 0.535, 0.036, 0.535, 0x526364)
    for (let i = 0; i < 24; i++) {
      const pt = (y, r, a = (i * PI) / 12) => new V(x + r * sin(a), D + y, z + r * cos(a))
      tube(pt(0.04, 0.43), pt(0.21, 0.323), 0.009)
      tube(pt(0.21, 0.323), pt(0.356, 0.466), 0.009)
      tube(pt(0.04, 0.43), pt(0.04, 0.43, ((i + 1) * PI) / 12), 0.014)
    }
    stop(x, z, 0.49)
  }
  // Preserve the planting seed after removing the cross-pool sill.
  for (let i = 0; i < 17 * 2; i++) range(0, 1)
  // Stone stairs, paired rails and a rock face supporting the blue chute.
  for (let i = 0; i < 16; i++) {
    const x = 41.44 + i * 0.315,
      h = 0.179 * (i + 1)
    block(x, D + h / 2, 98.56, 0.318, h, 1.07, 0x98938d, 0, stone)
    block(x, D + h, 98.56, 0.326, 0.038, 1.1, 0xb8b7a9)
    for (const k of [-1, 1]) {
      const z = 98.56 + k * 0.538
      if (i % 5 === 0) tube(new V(x, D + h, z), new V(x, D + h + 0.85, z))
      if (i) tube(new V(x - 0.315, D + h + 0.671, z), new V(x, D + h + 0.85, z))
    }
  }
  stop(43.77, 98.56, 2.52, 0.57)
  block(46.43, D + 1.424, 97.77, 1.09, 2.85, 2.59, 0xb7aea6, 0, stone)
  stop(46.43, 97.77, 0.6, 1.29)
  solid(site.backGarden, D + 0.004, 0.023, grit, 0x75994b)
  for (let i = 0; i < 22; i++) {
    range(0, 1)
    range(0, 1)
    if (i % 2 === 0) fern(42.1 + 0.27 * i, D + 1.42, 92.67 + 0.25 * cos(i), 2.28, i)
  }
  for (const [x, z, h] of [
    [44.3, 104.6, 5.6],
    [45.3, 105.9, 7.2],
    [44.97, 103.2, 5.6],
    [44.37, 103.42, 5.4],
    [45.35, 106.37, 7.6],
    [50.62, 109.41, 8.7],
    [40.71, 85.27, 6.9],
    [27, 88, 8.9],
    [22.1, 91.3, 7.8],
    [31.71, 57.5, 7.63],
  ]) {
    tree(x, z, h)
    bush(x, D, z, 7.36, z)
    clump(x, D, z, 1.68, 1.31)
  }
  // Green roof behind the palms and the dark parapet seen from the lawn.
  const wing = gardenWing
  frame(wing.x, D, wing.z, wing.angle)
  block(0, 2.2, 0, wing.width, 4.42, wing.depth, 0x967655, 0, stone)
  block(0, 4.47, 0, 8.58, 0.18, 15.66, 0x718a42, 0, grit)
  for (const k of [-1, 1]) {
    block(4.22 * k, 4.62, 0, 0.16, 0.26, 15.66, cream)
    block(0, 4.62, k * 7.77, 8.55, 0.26, 0.16, cream)
  }
  world()
  stop(54.94, 103.06, 4.05, 7.1)
  for (let j=0; j<14; j++) {
    const x=wing.x - wing.depth/2*sin(wing.angle) + (j-6.5)*.59
    stop(x, gardenFace(x)+.7, .3, .7)
  }
  frame(47.25, D, 91.18, -0.23)
  block(0, 1.03, 0, 8.1, 2.06, 0.34, 0xad8261)
  block(0, 1.99, 0, 8.14, 0.51, 0.41, 0x605653)
  for (const x of [-3.07, 2.82]) block(x, 0.91, -0.21, 0.07, 1.81, 0.07, 0x765643)
  world()
  for (let i = 0; i < 12; i++) {
    const x = 43.42 + 0.68 * i,
      z = 91.19 + 0.235 * (x - 47.25)
    stop(x, z, 0.365)
    basalt(x, .43, z + 0.34, 0.51, .58 + 0.13 * sin(i * 1.33))
  }
  // The film shows the sculpture beside the seaward edge of the chess lawn.
  solid(
    [
      [16.55, 52.8],
      [23.83, 52.52],
      [28.11, 56.56],
      [28.22, 60.52],
      [16.52, 60.4],
    ],
    D,
    0.023,
    grit,
    0x9db861,
  )
  const ring = new T.TorusGeometry(0.93, 0.218, 14, 56)
  const pos = ring.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    pos.setXYZ(i, x * (0.86 - 0.073 * y) + 0.086 * y, 1.15 * y + 0.042 * sin(5 * x), z * (1.12 + 0.27 * y))
  }
  ring.computeVertexNormals()
  put(ring, 18.14, D + 1.42, 55.44, 1, 1, 1, 0xb8afa4, 0.93, stone)
  block(18.14, D + 0.122, 55.44, 1.67, 0.23, 0.86, 0xb9a990, 0.93, grit)
  stop(18.14, 55.44, 0.72)
  frame(24.3, D + 0.037, 56.75, 0.06)
  const shapes = [
    [
      [0.105, 0],
      [0.105, 0.048],
      [0.068, 0.084],
      [0.04, 0.181],
      [0.069, 0.2],
      [0.056, 0.226],
      [0.072, 0.269],
      [0.05, 0.322],
      [0, 0.345],
    ],
    [
      [0.134, 0],
      [0.134, 0.062],
      [0.094, 0.092],
      [0.065, 0.264],
      [0.107, 0.3],
      [0.107, 0.383],
      [0, 0.383],
    ],
    [
      [0.133, 0],
      [0.133, 0.06],
      [0.075, 0.131],
      [0.045, 0.279],
      [0.093, 0.301],
      [0.045, 0.353],
      [0.083, 0.418],
      [0, 0.51],
    ],
  ].map(
    (profile) =>
      new T.LatheGeometry(
        profile.map((p) => new T.Vector2(...p)),
        14,
      ),
  )
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      const x = (i - 3.5) * 0.438,
        z = (j - 3.5) * 0.438
      block(x, 0, z, 0.437, 0.04, 0.437, (i + j) % 2 ? 0x596463 : 0xf1e2c8)
      if (j > 1 && j < 6) continue
      const type = j === 1 || j === 6 ? 0 : i === 0 || i === 7 ? 1 : 2,
        c = j < 2 ? 0xf5efe1 : 0x232124
      put(shapes[type], x, 0.02, z, 1, (i === 3 || i === 4) && type === 2 ? 1.24 : 1, 1, c)
      if (type === 2 && (i === 1 || i === 6)) put(ball, x + 0.031, 0.45, z, 0.088, 0.068, 0.071, c)
    }
  world()
  stop(24.3, 56.75, 1.81, 1.81)
}
