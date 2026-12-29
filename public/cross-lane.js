import * as T from './three.module.min.js'
import { gateX, gateZ, apron, signs, laneRise } from './cross-lane-plan.js'

const { sin, cos, PI } = Math
const V = T.Vector3
const chalk = 0xf9f6ec,
  charcoal = 0x262626,
  grey = 0x959492,
  bronze = 0x48342a
// The gate stays closed on the pool side. Behind it, the through lane
// now shares its paving and kerbs with the drive from the elephant.
function drive({ kit, D, grit, timber, clump, world, round }) {
  const { block, put, frame, streetPalm } = kit
  frame(0, D, 0)
  block(64.73,-.37,83.42,10.26,.77,8.58,0x728442,0,grit)
  block(74.5,-.37,84.9,10.0,.76,6,0x708347,0,grit)
  block(58.57, 0.037, 89.91, 2.64, 0.06, 12.11, 0x98aa5a, 0, grit)
  for (let j = -5; j <= 5; j++) {
    block(57.58, 0.059, 90 + j * 1.226, 1.67, 0.07, 1.219, 0xdac9ab, 0, grit)
    block(59.93, 0.081, 90 + j * 1.226, 0.22, 0.11, 1.22, 0xc7c6be)
  }
  block(67.58,.08,92.93,.31,.18,10.2,0xab3425)
  // White mechanical wing beyond the recessed ground floor.
  block(74.09, 4.98, 92.47, 9.41, 10.18, 9.4, chalk, 0, grit)
  block(76, 6.73, 88.14, 6.36, 6.29, 3.92, chalk)
  block(76, 10.78, 90, 6.45, 2.24, 6.32, chalk)
  for (let j = 0; j < 5; j++) {
    const z = 88.94 + j * 1.65
    block(69.36, 8.07, z, 0.13, 1.04, 0.82, 0x263338)
    block(69.32, 7.55, z, 0.22, 0.08, 0.98, grey)
    block(69.27, 8.07, z, 0.045, 0.981, 0.049, grey)
    block(69.27, 8.07, z, 0.044, 0.04, 0.795, grey)
    block(69.35, 1.74, z, 0.14, 3.49, 1.585, j % 2 ? 0xc0bfba : 0x9e9a92)
  }
  for (let i = 0; i < 5; i++) block(73.52 + i * 0.96, 8.36, 86.11, 0.61, 0.84, 0.1, 0x34454c)
  for (const y of [8.48, 10.56]) {
    block(72.75, y, 88.36, 0.67, 0.41, 0.84, 0x97928d)
    block(72.39, y - 0.145, 88.36, 0.03, 0.066, 0.77, charcoal)
  }
  // Timber screen follows the recessed wing behind the curb.
  function span(x, z, a, length) {
    frame(x, D, z, a)
    block(0, 3.98, 0, length, 0.38, 2.31, 0x453b37)
    block(0, 6.44, 0, length, 0.157, 2.21, 0xe7e2d8)
    for (const s of [-1, 1]) {
      for (let j = 0; j <= length / 0.249; j++)
        block(
          j * 0.249 - length / 2,
          5.43,
          s * 1.145,
          0.109,
          2.93,
          0.196,
          j % 4 ? bronze : 0x694534,
          0,
          timber,
        )
      for (const y of [4.38, 5.16, 5.93, 6.33]) block(0, y, s * 1.05, length, 0.096, 0.097, 0x362d2b)
    }
    for (const t of [-1, 1]) block(t * (length / 2 - 1.36), 1.91, 0, 0.43, 3.88, 0.58, 0x403739)
  }
  span(69.78, 94.55, -PI / 2, 12)
  frame(0, D, 0)
  for (let j = 0; j < 6; j++) {
    block(67.96, 0.224, 88.3 + j * 0.97, 1.08, 0.29, 0.975, 0x968c7e, 0, grit)
  }
  // The stone return and broad eave frame the left turn into G.
  block(68.43,3.65,99.27,.31,7.44,3.45,0x90897e,Math.atan2(1.5,2.9),grit)
  block(64.37,7.48,94.77,10.06,.29,12.84,0x473324,0,timber)
  block(64.37,7.66,94.77,10.23,.12,13.03,0xe5d9bf)
  for(let j=0;j<13;j++) block(64.37,7.308,88.55+j,10.06,.09,.078,bronze)
  for(const x of [59.87,68.81]){
    block(x,3.65,92.48,.54,7.44,.68,0xd5cabb,0,grit)
    block(x,.18,92.48,.67,.39,.79,0xa39b89)
  }
  // Shaded glazed recess on the right, with a curb clear of the gate.
  block(59.88,3.71,97.24,.36,7.47,6.82,0xad9d88,0,grit)
  block(60.076,1.69,97.08,.035,3.3,3.11,0x263942)
  for(const z of [95.52,96.56,97.6,98.64])block(60.112,1.69,z,.094,3.34,.081,bronze)
  block(60.11,2.73,97.08,.1,.078,3.16,bronze)
  world()
  for (const [x, z, h] of [
    [60.11, 80.76, 6.86],
    // Both trunks stay on the lawn, clear of the straight G drive.
    [64.45, 78.58, 5.47],
    [61.4, 82.4, 6.28],
  ])
    streetPalm(x, z, h, 0.78, true, D, true)
  for (let i = 0; i < 8; i++) clump(67.98, D + 0.17, 88.34 + i * 0.69, 0.684, 0.65 + 0.16 * cos(i))
}

function gate(ctx) {
  const { D, kit, stop, grit, world, clump } = ctx
  const { block, put, pole, frame } = kit
  frame(gateX, D, gateZ)
  for (const s of [-1, 1]) {
    const length = s < 0 ? 0.77 : 2.96,
      z = s * (1.96 + length * 0.5)
    block(0, 1.35, z, 0.43, 2.71, length, 0xc29770, 0, grit)
    block(0, 2.725, z, 0.46, 0.063, length + 0.036, 0xc9ac85)
    stop(gateX, gateZ + z, 0.215, length / 2)
    block(-0.243, 1.095, s * 2.042, 0.15, 0.18, 0.233, 0x584638)
    block(-0.304, 1.216, s * 2.05, 0.21, 0.073, 0.37, 0x927962)
    block(0, 0.602, s * 1.927, 0.12, 1.135, 0.102, 0xb4b6b7)
    for (let j = 0; j < 10; j++) block(0.01, 0.575, s * (0.159 + j * 0.18), 0.055, 0.784, 0.056, 0xb4b6b7)
    put(pole, -0.072, 0.11, s * 1.456, 0.085, 0.076, 0.085, charcoal, 0, grit, 0, PI / 2)
  }
  block(0, 0.043, 0, 0.081, 0.062, 4.19, 0xb4b6b7)
  for (const y of [0.181, 0.975, 1.161]) block(0, y, 0, 0.125, y > 1.1 ? 0.18 : 0.106, 3.93, 0xb4b6b7)
  block(0, 0.652, 0, 0.128, 1.06, 0.094, 0xb4b6b7)
  stop(gateX, gateZ, 0.108, 1.975)
  // Path-side heel of the wall, returning into the masonry wing.
  block(-1.96, 1.386, 4.74, 4.22, 2.78, 0.31, 0xc8996d, 0, grit)
  stop(gateX - 1.96, gateZ + 4.74, 2.11, 0.155)
  world()
  for (let i = 0; i < 4; i++) kit.fern(56.14 - i * 0.18, D, 87.94 - i * 0.17, 2.48 + i * 0.15, 1.77 * i)
  for (let i = 0; i < 5; i++) clump(56.1 - i * 0.42, D, 87.75 - i * 0.47, 0.69, 1.2 + i * 0.22)
}

// The passage has one planted face. Keep the opposite face recessed so
// the paving, slot drain, mat and two offset markers read as a continuous route.
function passage({ D, kit, round, stop, stone, grit, timber, glow, world, clump, solid, pavers }) {
  const { block, put, ball, frame, fern, broad, cushion } = kit
  solid(
    [
      [53.58, 88.78],
      [56.72, 88.01],
      [56.75, 94.56],
      [50.23, 94.59],
      [50.17, 108.92],
      [46.67, 109.5],
      [46.67, 99.39],
      [47.69, 99.25],
      [47.78, 95.52],
      [49.5, 93.42],
      [52.89, 92.95],
    ],
    D + 0.001,
    0.057,
    pavers,
    0xf3debd,
  )
  frame(0, D, 0)
  block(48.54, 0.059, 102.31, 0.082, 0.011, 9.86, 0x655f53)
  for (let j = 0; j < 121; j++) block(48.54, 0.065, 97.43 + j * 0.081, 0.086, 0.005, 0.024, grey)
  // Broken planting bands and overhanging fern clusters, not a free-standing hedge.
  block(50.38, 2.12, 103.16, 0.27, 4.24, 10.84, 0x344130, 0, grit)
  stop(50.36, 103.16, 0.31, 5.49)
  for (const z of [97.65, 108.64]) block(50.4, 2.324, z, 0.67, 4.67, 0.43, 0xc2b394, 0, grit)
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 23; i++) {
      const y = 0.27 + j * 0.41,
        z = 98.12 + 0.448 * i,
        t = sin(i * 2.3 + j * 1.46),
        n = cos(i * 0.77 - j * 0.88) + 0.43 * t
      put(
        ball,
        50.22 + 0.05 * t,
        y,
        z,
        0.244 + 0.054 * t,
        0.35 + 0.064 * t,
        0.375,
        [0x306034, 0x347036, 0x50863b, 0x75a744][Math.min(3, Math.max(0, Math.floor(n * 1.66 + 1.7)))],
        t,
        grit,
      )
      if (t < -0.16) fern(49.95, y - 0.12, z, 1.01 + 0.38 * n, t * 4)
      else if (n > 0.12) broad(49.98, y - 0.1, z, 0.76 + 0.18 * t, i * 2.4)
    }
  // Short leaves around the planting pockets, batched with the hanging fronds.
  // Quantities and hue use local indices so neighbouring garden seeds stay stable.
  const leaves = new T.BufferGeometry(),
    points = [],
    colours = []
  for (let i = 0; i < 23; i++)
    for (let j = 0; j < 10; j++) {
      const patch = sin(i * 1.3 + j * 1.49)
      for (let q = 0; q < 42; q++) {
        const t = q * 2.39996 + i * 0.7,
          r = Math.sqrt(q / 42)
        const x = 49.93 + 0.093 * r * r + 0.034 * sin(q * 7.11 + j * 2.6)
        const y = 0.23 + j * 0.411 + 0.28 * r * sin(t)
        const z = 98.12 + i * 0.448 + 0.318 * r * cos(t)
        const w = 0.018 + 0.012 * (1 + sin(4.3 * q + i))
        const k = 0.08 * cos(t),
          b = 0.078 * sin(t) - 0.041
        const root = [x + 0.041, y, z],
          tip = [x - 0.044, y + b, z + k]
        points.push(
          ...root,
          x - 0.018,
          y + b * 0.46 + w * cos(t),
          z + k * 0.48 - w * sin(t),
          ...tip,
          ...tip,
          x - 0.018,
          y + b * 0.46 - w * cos(t),
          z + k * 0.48 + w * sin(t),
          ...root,
        )
        const gain = 0.74 + 0.25 * cos(i * 2.6 + j * 4.21 + q * 0.61)
        for (let n = 0; n < 6; n++) {
          const g = gain * (n < 3 ? 1 : 0.8)
          colours.push(g * (0.137 + 0.074 * patch), g * (0.435 + 0.19 * patch), g * (0.068 + 0.023 * patch))
        }
      }
    }
  for (let i = 0; i < 108; i++) {
    const z = 98.22 + ((i * 3.7261) % 10.09),
      h = 0.57 + ((i * 1.683) % 3.45),
      k = sin(i * 24.1)
    for (let j = 0; j < 11; j++)
      for (const side of [-1, 1]) {
        const u = j * 0.1,
          f = 0.042 + 0.067 * sin(PI * u),
          x = 49.955 - (0.222 + k * 0.119) * Math.sqrt(u),
          y = h - (0.44 + 0.29 * k) * u * u,
          b = z + 0.16 * u * k
        const a = [x, y, b],
          m = [x - 0.044, y - 0.05, b + side * f * 0.65],
          tip = [x - 0.033, y - 0.101, b + side * f]
        const rgb = new T.Color([0x80b748, 0x578e38, 0x9cc653, 0x4f923b][i % 4])
        points.push(...a, ...m, ...tip, ...tip, x, y - 0.046, b, ...a)
        for (let q = 0; q < 6; q++) colours.push(rgb.r, rgb.g, rgb.b)
      }
  }
  leaves.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  leaves.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  leaves.computeVertexNormals()
  leaves.translate(-49.75, -2, -103)
  put(
    leaves,
    49.75,
    2,
    103,
    1,
    1,
    1,
    0xffffff,
    0,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  block(50.29, 4.31, 103.16, 0.488, 0.16, 11.02, 0x988970, 0, grit)
  // Stone surround with a deep shadow reveal, no invented connection through this door.
  block(45.98, 1.97, 102.805, 1.07, 3.94, 4.21, 0x404042, 0, stone)
  block(46.68, 3.37, 102.805, 1.47, 1.13, 4.21, 0x88888b, 0, pavers)
  for (const z of [101.09, 104.29]) {
    block(46.78, 1.46, z, 1.27, 2.92, z < 102 ? 0.78 : 1.24, 0x999a9e, 0, pavers)
    stop(46.48, z, 0.94, z < 102 ? 0.39 : 0.62)
    put(round, 47.09, 3.03, z - 0.42, 0.08, 0.09, 0.08, 0xffedca, 0, glow, 0, PI / 2)
  }
  block(46.54, 1.41, 102.52, 0.086, 2.8, 2.29, 0x272828)
  stop(46, 102.52, 0.607, 1.15)
  for (const z of [101.98, 103.06]) {
    block(46.61, 1.41, z, 0.035, 2.71, 1.055, 0x352e27, 0, timber)
    block(46.65, 1.21, z + (z > 102.15 ? -0.48 : 0.48), 0.057, 0.456, 0.045, grey)
    put(round, 46.97, 2.796, z, 0.103, 0.018, 0.103, 0xffda9d, 0, glow)
  }
  block(47.16, 0.062, 102.52, 1.11, 0.033, 2.29, 0x232424, 0, grit)
  // Waste bin against the last post.
  block(49.81, 0.456, 108.49, 0.58, 0.865, 0.53, 0x2e2825, 0, timber)
  block(49.758, 0.846, 108.49, 0.567, 0.247, 0.482, 0x181615)
  block(49.775, 1.01, 108.49, 0.636, 0.079, 0.587, 0x3b332e)
  stop(49.81, 108.49, 0.307, 0.27)
  const marker = new T.CylinderGeometry(0.047, 0.166, 0.741, 8)
  for (const [x, z] of signs) {
    const y = laneRise(x, z) + (z > 110 ? 0.035 : 0.096)
    put(cushion, x, y, z, 0.425, 0.086, 0.425, 0xd89912, 0.21)
    put(marker, x, y + 0.384, z, 1, 1, 1, 0xf3b41b, 0.21)
    for (const h of [0.29, 0.51]) put(round, x, y + h, z, 0.176 - 0.16 * h, 0.033, 0.176 - 0.16 * h, 0xffdd68)
    block(x, y + 0.405, z - 0.104, 0.102, 0.112, 0.017, 0x865f24)
    stop(x, z, 0.17)
  }
  world()
  for (let i = 0; i < 6; i++)
    clump(46.94 + 0.28 * sin(i), D, 105.37 + 0.47 * i, 0.64, 0.47 + 0.56 * cos(i * 0.27))
}

function poolEnd({ kit, D, world, pavers, grit }) {
  const { block } = kit
  const { x, z, w, d } = apron
  world()
  const centre = d - 1.48
  block(x, D + 0.027, z, w, 0.112, centre, 0xf3debd, 0, pavers)
  for (const s of [-1, 1]) {
    block(
      x,
      D - 0.016,
      z + s * (centre / 2 + 0.37),
      w,
      0.112,
      0.747,
      0xf3debd,
      0,
      grit,
      s * Math.atan(0.083 / 0.74),
    )
  }

}
export function buildCrossLane(ctx) {
  drive(ctx)
  gate(ctx)
  passage(ctx)
  poolEnd(ctx)
  ctx.world()
}
