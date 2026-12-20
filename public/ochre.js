import * as T from './three.module.min.js'
import { warning } from './details.js'
import { kiosk, axis, foot, top, rise, profile, garden } from './ochre-plan.js'
const V = T.Vector3,
  { sin, cos, PI } = Math
export function buildOchre({ kit, world, tube, solid, clump, D, grit, timber, red, pane, scene }) {
  const { frame, put, block, pole, fern, trees } = kit
  const clay = 0xc96033,
    cap = 0xf0935c,
    teak = 0x633621,
    sand = 0xe9c7aa,
    charcoal = 0x322721
  const edge = (x, z, u, v, h, d, color, y = 0, material) => {
    block(
      (x + u) / 2,
      D + y + h / 2,
      (z + v) / 2,
      Math.hypot(x - u, z - v),
      h,
      d,
      color,
      Math.atan2(z - v, u - x),
      material,
    )
  }
  world()
  // Lower court and the narrow bypass to the left of the stair cheeks.
  solid(
    [
      [22.3, 2.3],
      [35.62, 2.3],
      [38.65, 2.99],
      [40.08, 2.27],
      [42.28, 0.76],
      [44.24, 0.65],
      [47, -0.12],
      [50, -0.11],
      [50, 1.99],
      [47, 2.01],
      [44.6, 2.61],
      [42.9, 2.84],
      [42.16, 3.89],
      [45.62, 3.91],
      [45.62, 5.56],
      [40.98, 5.56],
      [40.98, 7.52],
      [38, 7.85],
      [36.3, 9.91],
      [33, 8.2],
      [29.38, 7.36],
      [25, 7.14],
      [22.3, 8.1],
    ],
    D + 0.003,
    0.019,
    grit,
    0xffdcc4,
  )
  for (let i = 0; i < 8; i++) edge(23 + i * 1.94, 3.54, 23.31 + i * 1.94, 7.25, 0.004, 0.025, 0x976b55, 0.022)
  // Two rising walls and continuous polished rails across the half landing.
  const dy = rise / 15
  for (let j = 1; j < profile.length; j++) {
    const [a, m] = profile[j - 1],
      [b, n] = profile[j],
      count = Math.max(n - m, 1),
      dx = (b - a) / count
    for (let i = 1; i <= count; i++) {
      const x = a + dx * (i - 0.5),
        h = (m === n ? n : m + i) * dy
      block(x, D + h / 2, axis, dx + 0.002, h, 1.75, 0xb96848, 0, grit)
      block(x - 0.01, D + h - 0.014, axis, dx + 0.018, 0.044, 1.76, 0xffbb84, 0, grit)
      block(x - dx / 2 + 0.043, D + h + 0.009, axis, 0.024, 0.006, 1.73, 0xf9c696)
    }
    for (const k of [-1, 1]) {
      const z = axis + k * 0.957,
        angle = Math.atan2((n - m) * dy, b - a),
        l = (b - a) / cos(angle)
      const yh = D + ((m + n) * dy) / 2 + 0.79
      block((a + b) / 2, yh - 0.012, z, l + 0.012, 0.053, 0.233, cap, 0, undefined, 0, angle)
      block((a + b) / 2, yh - 0.36, z, l, 0.707, 0.208, clay, 0, undefined, 0, angle)
      for (let i = 0; i < count; i++) {
        const h = (n === m ? n : m + i + 1) * dy + 0.29
        block(a + (i + 0.5) * dx, D + h / 2, z, dx, h, 0.205, clay)
      }
      tube(new V(a, D + 1.06 + m * dy, z), new V(b, D + 1.06 + n * dy, z), 0.036)
      for (let t of j === 2 ? [0] : [0, 0.5, 1]) {
        const p = new V(a + t * (b - a), D + 1.06 + (m + (n - m) * t) * dy, z)
        tube(p, p.clone().add(new V(0, -0.26, 0)), 0.024)
      }
    }
  }
  // Turn along the existing café corner. Fill the triangular gap to
  // the shallow terrace rather than laying a second floor across it.
  const rim = [
    [top, 4.03],
    [52.54, 4.03],
    [52.54, 11.7],
    [59.33, 11.7],
    [51.405, 13.317085],
    [top, 13.317085],
  ]
  solid(rim, D, rise - 0.04, grit, 0xaf603e)
  solid(rim, D + rise - 0.04, 0.052, grit, 0xf0dfcc)
  for (const [x, z, u, v] of [
    [top, 4.1, top, 5.53],
    [top, 7.42, top, 13.24],
    [top, 13.24, 51.41, 13.24],
    [top, 4.1, 52.43, 4.1],
  ]) {
    edge(x, z, u, v, 1, 0.2, clay, rise)
    edge(x, z, u, v, 0.065, 0.24, cap, rise + 1)
  }
  // Dark return under the planted eyebrow. No unverified through-door.
  edge(40.25, 3.75, 41.91, 3.78, 0.72, 0.21, clay)
  edge(41.91, 3.78, 45.83, 3.78, 0.72, 0.21, clay)
  edge(42.9, 3.8, 46.8, 3.8, 2.33, 0.19, 0x8b6041)
  edge(44.94, 3.85, 44.94, 5.53, 2.36, 0.19, 0x302726)
  for (let i = 0; i < 13; i++) block(44.81, D + 1.12, 3.94 + i * 0.119, 0.027, 2.24, 0.066, 0x1a1717)
  block(44.83, D + 2.53, 4.57, 3.92, 0.52, 1.93, 0xb9a087)
  block(44.85, D + 2.23, 4.57, 3.9, 0.078, 1.84, 0x513b2d)
  block(40.74, D + 0.067, 3.92, 0.39, 0.122, 0.39, 0xffb913)
  put(new T.CylinderGeometry(0.077, 0.234, 0.84, 4), 40.74, D + 0.51, 3.92, 1, 1, 1, 0xffba08, PI / 4)
  warning(scene, 40.74, D, 3.92)
  // A solid interior return sits behind one reflective, mullioned ribbon.
  block(28.49, D + 3.97, 1.01, 14.01, 7.94, 2.62, 0xceb18a)
  block(28.49, D + 3.42, 2.332, 13.28, 5.88, 0.027, 0x324b59)
  block(28.49, D + 3.42, 2.36, 13.28, 5.88, 0.014, 0x829fb2, 0, pane)
  for (let j = 0; j <= 10; j++) {
    const pier = j % 5 === 0
    block(
      21.87 + j * 1.324,
      D + (pier ? 3.98 : 3.43),
      2.42,
      pier ? 0.78 : 0.058,
      pier ? 7.96 : 5.87,
      pier ? 0.52 : 0.09,
      pier ? 0xe8c095 : 0x736658,
    )
  }
  for (let j = 0; j <= 4; j++) block(28.49, D + 0.51 + 1.45 * j, 2.42, 13.42, 0.073, 0.088, 0x746553)
  block(28.49, D + 7.74, 1.3, 14.34, 0.32, 3.17, 0xe2bf94)
  // Timber counter. Each outward normal is a separate bay, one half-bay
  // is the opening beside the rescue board. Keep the octagonal roof centre.
  const [cx, cz] = kiosk
  frame(cx, D, cz, PI / 8)
  put(new T.CylinderGeometry(0.66, 3.96, 1.07, 8), 0, 3.32, 0, 1, 1, 1, 0xa35834, 0, red)
  put(new T.CylinderGeometry(3.91, 3.91, 0.18, 8), 0, 2.72, 0, 1, 1, 1, teak, 0, timber)
  block(0, 0.93, 0.26, 3.18, 1.86, 0.49, 0x693516, 0, timber)
  for (let j = 0; j < 3; j++) {
    block(0, 1.09 + j * 0.36, -0.22, 3.2, 0.054, 0.57, 0x9a5227)
    for (let i = 0; i < 6; i++)
      put(
        pole,
        i * 0.5 - 1.27,
        1.24 + j * 0.36,
        -0.22,
        0.084,
        0.251,
        0.084,
        [0xe7c796, 0x435c6a, 0x94491d][(i + j) % 3],
      )
  }
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4
    frame(cx + 2.736 * sin(a), D, cz + 2.736 * cos(a), a)
    const gap = j === 4 ? 1.04 : 0
    block(-gap / 2, 0.534, 0, 2.28 - gap, 1.068, 0.166, 0xc07143)
    block(-gap / 2, 1.069, 0, 2.42 - gap, 0.077, 0.54, sand, 0, grit)
    block(-gap / 2, 0.065, 0, 2.31 - gap, 0.125, 0.217, teak, 0, timber)
    block(-1.134, 1.35, 0, 0.194, 2.69, 0.198, teak, 0, timber)
    block(0, 2.44, 0, 2.34, 0.33, 0.214, teak, 0, timber)
    for (let i = 0; i < 5; i++) block(0, 2.21 + i * 0.044, 0.129, 2.1, 0.034, 0.055, 0xdab588)
    block(-1.134, 2.576, 0.52, 0.138, 0.149, 1.53, 0x482f23, PI / 8, timber)
    block(0, 2.58, 0.867, 3.11, 0.089, 0.133, 0x613b29, 0, timber)
    if (j === 4) {
      block(1.12, 1.14, 0.25, 0.453, 1.88, 0.083, 0xffbd0d)
      for (const k of [-1, 1]) {
        for (let i = 0; i < 6; i++)
          block(1.12 + 0.188 * k, 0.43 + i * 0.28, 0.294, 0.034, 0.154, 0.014, charcoal)
        block(1.12 + 0.068 * k, 1.04, 0.308, 0.054, 0.78, 0.023, charcoal, 0, undefined, 0, -k * 0.14)
      }
      for (let h of [0.54, 1.31]) block(1.12, h, 0.324, 0.44, 0.055, 0.02, charcoal)
      block(1.12, 1.997, 0.303, 0.181, 0.043, 0.021, charcoal)
    }
  }
  world()
  // Cropped beds make the diverging paths legible at eye level.
  const tuft = (x, z, y, h, i) => {
    trees.clump(x, D + y, z, 0.58 + 0.13 * sin(i), h, i)
    fern(x, D + y + 0.1, z, h * 0.85 + 0.61, i * 1.96)
  }
  for (let j = 0; j < 23; j++) {
    const x = 22.88 + j * 0.578
    tuft(x, 3.32 + 0.15 * sin(j), 0, 0.69 + 0.68 * (1 + sin(j * 2.2)), j)
    if (j % 3 === 1) put(pole, x, D + 0.34, 3.74, 0.367, 0.68, 0.367, 0x925036, 0, grit)
    tube(new V(x, D + 0.41, 4.03), new V(x + 0.578, D + 0.41, 4.03), 0.015)
    tube(new V(x, D + 0.41, 4.03), new V(x, D, 4.03), 0.015)
  }
  for (let i = 0; i < 13; i++) {
    block(27.07 + i * 0.19, D + 1.082, 7.46, 0.042, 2.86, 0.061, teak, 0, timber, 0, i % 2 ? 0.66 : -0.66)
    tuft(27 + i * 0.208, 7.87, 0.03, 1.53 + 0.69 * cos(i * 1.58), 31 + i)
  }
  for (let i = 0; i < 14; i++) {
    tuft(38.47 + i * 0.532, 8.23 + 0.12 * sin(i), 0, 2 + 0.37 * sin(2 * i), i + 13)
    tuft(38.37 + i * 0.535, 7.98, 0, 0.48, i + 31)
  }
  for (let j = 0; j < 6; j++) tuft(43.43 + j * 0.54, 4.39, 2.79, 0.62, j)
  for (let i = 0; i < 12; i++) tuft(42.81 + i * 0.69, 3.28, 0, 1.19 + 0.64 * cos(i * 4), 29 + i)
  for (let i = 0; i < 8; i++) tuft(36.36 + 0.73 * i, 0.43, 0, 1.65 + 0.52 * cos(i), 24 + i)
  for (const [x, z] of garden.slice(2, 5)) {
    block(x, D + 0.32, z + 1.085, 0.032, 0.64, 0.032, charcoal)
    block(x, D + 0.66, z + 1.085, 0.29, 0.143, 0.025, 0x677668, 0.23)
  }
  // Planted return breaks the sightline into the café at the stair head.
  edge(49.86, 5.05, 49.86, 7.1, 0.51, 1.07, 0xb79468, rise, grit)
  for (let i = 0; i < 4; i++) clump(49.86, D + rise + 0.48, 5.03 + i * 0.59, 0.76, 1.78 + 0.19 * sin(i))
  edge(47.53, 8.12, 47.53, 12.16, 0.42, 0.98, 0xb79468, rise, grit)
  edge(47.01, 4.68, 52.37, 4.68, 0.33, 0.91, 0xb79468, rise, grit)
  for (let i = 0; i < 6; i++) clump(38.69 + i * 0.14, D, 8.45 + i * 0.54, 0.97, 2.57 + 0.27 * sin(i))
  for (let i = 0; i < 9; i++) clump(38.84 + i * 0.83, D, 8.72, 0.97, 2.49 + 0.33 * sin(i * 2.31))
  for (let i = 0; i < 7; i++) clump(47.12 + i * 0.73, D + rise + 0.31, 4.84, 0.65, 0.92 + 0.31 * sin(i * 3))
  for (let i = 0; i < 5; i++) clump(47.55, D + rise + 0.39, 8.65 + i * 0.84, 0.76, 1.72 + 0.27 * cos(i))
  for (let i = 0; i < 5; i++) clump(43.15 + i * 0.72, D + 2.78, 4.38, 0.63, 0.82)
  for (let i = 0; i < 10; i++) clump(41.4 + i * 0.86, D, 3.39, 0.64, 1.91 + 0.55 * sin(i))
  for (let i = 0; i < 4; i++) clump(27.16 + i * 0.62, D, 7.89, 0.79, 2.46)
  world()
}
