import { signal, lantern } from './avenue.js'
// Cross sections through the north junction use the same stations as navigation.
// Merge strips of like finish, including all dash marks, into indexed ribbons.
import * as T from './three.module.min.js'
import { apronWidth, junctionHeight, curveAt, spine, crest, north } from './route14-plan.js'
const stone = 0xe5dfd2,
  white = 0xeee9d9,
  yellow = 0xeab847
const clamp = (x) => Math.min(1, Math.max(0, x))
export function junction(scene, k) {
  const { put, block: B, frame, flush, asphalt, paving, plaster, matte } = k
  frame(0, 0, 0)
  const batches = new Map()
  function strip(from, to, N, edge, col, mat = matte) {
    const id = mat.uuid + ':' + col
    if (!batches.has(id)) batches.set(id, { xyz: [], idx: [], col, mat })
    const { xyz, idx } = batches.get(id)
    for (let i = 0; i <= N; i++) {
      const t = from + ((to - from) * i) / N
      const [l, r, h, h2 = h] = edge(t, spine(t)[4])
      const [x, z] = curveAt(t, l),
        [a, b] = curveAt(t, r)
      const j = xyz.length / 3
      const rise = (d) => junctionHeight(t, -d - spine(t)[4]) - 7.23
      xyz.push(x, h + rise(l), z, a, h2 + rise(r), b)
      if (i) idx.push(j - 2, j, j + 1, j - 2, j + 1, j - 1)
    }
  }
  const road = 7.07
  strip(-7, 7, 14, (t, w) => [-w - 0.03, w + 0.03, road], 0x555457, asphalt)
  for (const side of [-1, 1]) {
    // Flared, dropped corners. The footway falls to meet the crossing.
    for (const [a, b] of [
      [-12, -7],
      [7, crest],
    ]) {
      const inner = (t, w) => w + 4 * (1 - Math.sqrt(1 - clamp((11 - Math.abs(t)) / 4) ** 2))
      const outer = (t, w) => w + (side < 0 ? 5.4 + 4.9 * clamp((t - 10) / 7) : 5.4 + 4 * clamp((t - 10) / 5))
      const H = (t) => road + 0.16 * clamp((Math.abs(t) - 7) / 2.6)
      const N = (b - a) * 2
      const split = (t, w) => Math.min(outer(t, w), w + apronWidth(t))
      if (side < 0 && b === crest)
        strip(19, b, (b - 19) * 2, (t, w) => [-outer(t, w), -split(t, w), H(t)], 0xe3c1af, paving)
      strip(
        a,
        b,
        N,
        (t, w) => {
          const v = inner(t, w),
            u = outer(t, w)
          return side < 0 ? [-split(t, w), -v, H(t)] : [v, u, H(t)]
        },
        side < 0 ? 0xe3c1af : stone,
        paving,
      )
      strip(
        a,
        b,
        N,
        (t, w) => {
          const d = side * inner(t, w)
          return [d - 0.135, d + 0.135, H(t) + 0.006]
        },
        0xd6c6ac,
        plaster,
      )
      strip(
        a,
        b,
        N,
        (t, w) => {
          const d = side * (inner(t, w) - 0.13)
          return [d - 0.006, d + 0.006, side < 0 ? H(t) : 7.045, side < 0 ? 7.045 : H(t)]
        },
        0xa69681,
      )
      if (side === 1) strip(a, b, N, (t, w) => [-inner(t, w), inner(t, w), road + 0.002], 0x555457, asphalt)
    }
    for (let t = 15; t < 45; t += 5.65)
      strip(t, t + 2.5, 4, (_, w) => [side * w * 0.56 - 0.059, side * w * 0.56 + 0.059, road + 0.014], white)
    strip(13, crest, 33, (_, w) => [side * (w - 0.34) - 0.06, side * (w - 0.34) + 0.06, road + 0.015], white)
    strip(
      10.97,
      11.35,
      2,
      (_, w) => (side > 0 ? [0.25, w - 0.35, road + 0.016] : [0.35 - w, -0.25, road + 0.016]),
      white,
    )
  }
  for (let i = -8; i <= 8; i++)
    strip(7.34, 10.3, 4, () => [i * 1.05 - 0.274, i * 1.05 + 0.274, road + 0.016], white)
  const island = (t) => 1.34 * Math.sqrt(1 - clamp((18 - t) / 2.5) ** 2)
  strip(15.5, crest, 65, (t) => [-island(t), island(t), 7.241], yellow)
  strip(15.7, crest, 63, (t) => [-island(t) + 0.12, island(t) - 0.12, 7.25], 0x89a04a, plaster)
  for (const side of [-1, 1]) {
    strip(12, 15.58, 5, () => [side * 0.12 - 0.058, side * 0.12 + 0.058, road + 0.014], yellow)
    strip(
      15.5,
      crest,
      65,
      (t) => [
        side * island(t) - 0.007,
        side * island(t) + 0.007,
        side < 0 ? road : 7.24,
        side < 0 ? 7.24 : road,
      ],
      0xab9264,
    )
  }
  for (const { xyz, idx, col, mat } of batches.values()) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    put(g, 0, 0, 0, 1, 1, 1, col, 0, mat)
  }
  // Side road and crossings share a tangent through the centre of the junction.
  frame(north.start[0], junctionHeight(0) - 0.16, north.start[1], north.yaw)
  for (const side of [-1, 1]) {
    B(side * 33, -0.255, 0, 48, 0.51, 14.02, 0x555457, 0, asphalt)
    for (const s of [-1, 1]) {
      B(side * 37, 0.009, s * 0.15, 39, 0.009, 0.107, yellow)
      for (let i = 0; i < 7; i++) B(side * (20 + i * 5.5), 0.009, s * 3.65, 2.6, 0.01, 0.109, white)
      B(side * 36, 0.006, s * 6.64, 42, 0.01, 0.11, white)
      B(side * 35, -0.17, s * 8.95, 44, 0.65, 3.84, 0xdbc9b6, 0, paving)
    }
    for (let i = -6; i <= 6; i++) B(side * 11.64, 0.009, i, 3.28, 0.012, 0.51, white)
    B(side * 14.63, 0.013, -side * 3.42, 0.35, 0.014, 6.6, white)
  }
  frame(0, 0, 0)
  // Landing between the curved railing and the upper corner, not the lower carriageway.
  B(153.12, 6.551, -91, 8.71, 1.352, 6.02, 0xdec6b2, 0, paving)
  B(150.8, 6.53, -95.5, 8.64, 1.382, 3.15, 0xdec6b2, 0, paving)
  // Return wall to the elevated terrace. Ease the difference in level
  // towards the crest instead of ending in a floating slab over the hill.
  for (let i = 0; i < 12; i++) {
    const h = 7.23 - ((11.5 - i) * 0.5 * 1.65) / 26
    B(160, h - 0.47, -88.25 - i * 0.5, 5, 0.94, 0.504, 0xdbc2ac, 0, paving, 0.06338)
  }
  B(157.4, 6.59, -91, 0.32, 1.71, 5.99, stone, 0, plaster)
  for (let i = 0; i < 4; i++)
    k.trees.clump(157.01, 7.21, -88.86 - i * 1.29, 0.91, 0.61 + 0.18 * Math.sin(i), i)
  // The feeder bends into the lower parking court behind the shops.
  for (const side of [-1, 1]) {
    const [x, z] = curveAt(0, side * 57)
    frame(x, junctionHeight(0) - 0.16, z, north.yaw)
    B(side * 2.5, -0.45, 0, 5, 0.54, 14, 0x555457, 0, asphalt, 0, side * -0.072)
  }
  frame(0, 0, 0)

  for (const side of [-1, 1]) {
    const t = side * 11.21
    const [, , nx, nz, w] = spine(t)
    const [x, z] = curveAt(t, side * (w + 0.55))
    signal(k, north, t, side, [x, z, junctionHeight(t), Math.atan2(-nz, nx)])
  }
  frame(0, 0, 0)
  for (const t of [19, 24, 31, 38, 43]) {
    const [x, z] = curveAt(t, 0)
    k.trees.clump(x, junctionHeight(t) - 0.13, z, 1.46, 0.87, t)
  }
  for (const [t, dir] of [
    [18, 1],
    [40, -1],
  ]) {
    const [x, z] = curveAt(t, dir * (spine(t)[4] + 0.53))
    const [, , nx, nz] = spine(t)
    frame(x, junctionHeight(t, dir < 0 ? 0.53 : 0), z, Math.atan2(-nz, nx))
    lantern(k, 0, 0, 0, dir, 0)
  }
  frame(0, 0, 0)
  cornerShops(k)
  flush(scene, true)
}

// Recess the shaded shopfront behind a two-storey colonnade. Use a shared
// perforated spandrel, not a stack of blocks along the skyline.
function cornerShops(k) {
  const { block: B, frame, put, plaster, pane, paving, lit, pole } = k
  const [x, z] = curveAt(12.7, 19.7)
  const X = 192.26,
    Z = -94.45
  const length = Math.hypot(X - x, Z - z),
    bay = length / 5
  const sand = 0xf4e5cb,
    terra = 0xca8060,
    iron = 0x3f3530
  frame(x, junctionHeight(26), z, Math.atan2(X - x, Z - z))
  B(5, 3.9, length / 2, 10, 11.8, length + 0.05, sand, 0, plaster)
  // Stepped recessed bays behind a sloping outer walk.
  const high = junctionHeight(12.7) - junctionHeight(26)
  const low = junctionHeight(crest) - junctionHeight(26)
  B(-2.53, (high + low) / 2 - 0.93, length / 2, 5.18, 1.82, length + 0.12, 0xefe4d1, 0, paving, 0, 0, [
    0,
    low - high,
  ])
  B(-1.69, 4.14, length / 2, 4.16, 0.33, length + 0.5, terra, 0, plaster)
  B(-1.65, 4.37, length / 2, 4.47, 0.16, length + 0.65, sand)
  B(1.9, 9.44, length / 2, 11.34, 0.22, length + 0.66, sand)
  B(1.9, 9.15, length / 2, 10.9, 0.41, length + 0.48, terra, 0, plaster)
  const w = bay * 0.465
  const outline = new T.Shape()
  outline.moveTo(-bay / 2, 1.88)
  outline.lineTo(-bay / 2, 0)
  outline.lineTo(-w, 0)
  outline.bezierCurveTo(-w, 1.85, w, 1.85, w, 0)
  outline.lineTo(bay / 2, 0)
  outline.lineTo(bay / 2, 1.88)
  outline.closePath()
  const arch = new T.ExtrudeGeometry(outline, { depth: 0.48, curveSegments: 12, bevelEnabled: false })
  for (let i = 0; i < 5; i++) {
    const v = (i + 0.5) * bay,
      step = high + ((low - high) * v) / length
    for (const [h, col] of [
      [0, sand],
      [4.46, terra],
    ]) {
      put(arch, -2.94, h + 2.19, v, 1, 1, 1, col, -Math.PI / 2, plaster)
      B(-0.061, h + 1.97 + (h ? 0 : step / 2), v, 0.18, h ? 3.84 : 3.84 - step, bay - 0.33, 0x97adba, 0, pane)
      for (const j of [-1, 0, 1]) B(-0.17, h + 1.84, v + j * bay * 0.29, 0.107, 3.71, 0.062, iron)
      B(-0.17, h + 2.76, v, 0.12, 0.1, bay - 0.3, iron)
      B(-1.7, h + 3.95, v, 0.68, 0.073, 0.38, 0xffdda3, 0, lit)
    }
    // A recessed shaded walk with shops behind, in front of the pilasters.
    const canopy = i % 2 ? 0xb07c48 : 0x555844
    B(-1.12, 2.904, v, 1.877, 0.091, bay - 0.418, canopy, 0, plaster, 0, 0.191)
    B(-2.05, 2.646, v, 0.088, 0.239, bay - 0.419, canopy)
    for (const side of [-1, 1]) {
      B(-0.86, 1.052, v + side * bay * 0.315, 0.932, 1.927, 0.09, iron)
      B(-1.405, 1.108, v + side * bay * 0.315, 0.191, 0.823, 0.045, 0xa78554)
      put(pole, -2.87, step + 0.298, v + side * bay * 0.368, 0.358, 0.689, 0.358, 0x785340)
      k.trees.clump(-2.87, step + 0.501, v + side * bay * 0.368, 0.815, 0.913, v + side)
    }
    for (let j = -4; j <= 4; j++) B(-3.04, 4.99, v + (j * bay) / 9, 0.073, 0.97, 0.052, iron)
    B(-3.05, 5.46, v, 0.14, 0.108, bay, iron)
    B(-3.17, 4.63, v, 0.32, 0.3, bay + 0.008, sand, 0, plaster)
  }
  for (let j = 0; j <= 5; j++) {
    const v = bay * j
    put(pole, -3.18, 3.84, v, 0.33, 10.67, 0.33, sand, 0, plaster)
    for (const h of [0.23, 2.24, 4.33, 6.65]) B(-3.18, h, v, 0.77, 0.32, 0.77, terra, 0, plaster)
  }
  for (const i of [0, 1, 2]) {
    const a = i * 3.16 + 1.66
    for (const h of [2, 6.32]) B(a, h, -0.043, 2.75, 3.36, 0.09, 0x7797a8, 0, pane)
    B(a, 4.1, -0.32, 3.17, 0.47, 0.79, terra, 0, plaster)
  }
  frame(0, 0, 0)
  // Canopy breaks at storefront openings. Avoid a continuous row at eye height.
  for (const t of [13, 21, 35]) {
    const [x, z] = curveAt(t, spine(t)[4] + 0.98)
    k.palm(x, z, 6.91 + 1.38 * Math.sin(t * 0.78), 0.68, false, junctionHeight(t) - 0.19, true, 1, true)
    k.contact(put, x, junctionHeight(t) + 0.01, z, 2.7, 3.7)
    k.trees.clump(x, junctionHeight(t) - 0.05, z, 1.21, 0.65, t)
  }
  for (const [x, z, h] of [
    [155.11, -98, 8.32],
    [151, -92, 7.32],
    [146, -100, 6.44],
    [213, -110, 9.84],
    [213, -119, 8.62],
  ]) {
    k.palm(x, z, h, 0.75, false, 6.68, true, 1, true)
    k.trees.clump(x, 6.95, z, 2.39, 1.18, h)
  }
  for (const [x, z] of [
    [190.56, -98],
    [217, -119],
    [222, -116],
    [227, -114],
    [232, -112],
  ]) {
    const y = x < 200 ? 6.77 : 5.78
    k.trees.clump(x, y, z, x < 200 ? 2.8 : 4.68, 3.07, x)
  }
}
