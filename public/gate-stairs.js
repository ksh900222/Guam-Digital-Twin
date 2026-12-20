import * as T from './three.module.min.js'
import { beachGate as gate } from './layout.js'
import { walkHeight, sections } from './beach-gate.js'
const V = T.Vector3

// Thin sloping surfaces with a level apron on either end. Keep vertical
// edges aligned to the neighbouring slabs even where the grade changes.
export function stairCourt({ block, put, tube, grit, D, chrome, stone }) {
  const rose = 0xe7ae9b
  function slab(x1, x2, z1, z2, h, H, depth, col, alongZ = false, material = grit) {
    const mesh = new T.BoxGeometry(1, 1, 1)
    const p = mesh.attributes.position
    for (let j = 0; j < p.count; j++) {
      const u = p.getX(j) + 0.5,
        v = p.getZ(j) + 0.5
      p.setXYZ(
        j,
        x1 + (x2 - x1) * u,
        h + (H - h) * (alongZ ? v : u) + (p.getY(j) - 0.5) * depth,
        z1 + (z2 - z1) * v,
      )
    }
    mesh.computeVertexNormals()
    put(mesh, 0, 0, 0, 1, 1, 1, col, 0, material)
  }
  // The lower walk keeps the existing grill threshold at its north end.
  for (const [a, b] of [
    [-12, 6],
    [6, 28],
    [28, gate - 1.3],
    [gate - 1.3, gate + 1.3],
    [gate + 1.3, 40],
  ]) {
    const h = walkHeight(a),
      H = walkHeight(b)
    slab(12.4, 16, a, b, h, H, 3.2, 0xebbbab, true)
    if (a === gate - 1.3) continue
    slab(12.4, 12.61, Math.max(a, -9), b, h + 0.055, H + 0.055, 0.06, 0xd8ae92, true)
    // Leave the end of the level stretch open into the play court.
    slab(15.32, 16.02, Math.max(-9, a), b, h + 0.34, H + 0.34, 0.36, 0xb48168, true)
    if (a >= 6) slab(15.94, 16.18, a, b, D, D, 2.6, 0x71523f, true, stone)
  }
  for (let z = -11; z < 40; z += 2.38) block(14, walkHeight(z) + 0.001, z, 3.46, 0.004, 0.012, 0x916357)
  for (const [a, b, h, H, n] of sections) {
    if (!n) {
      slab(a, b, gate - 1.45, gate + 1.45, h, H, 1.65, rose)
      continue
    }
    for (let i = 0; i < n; i++) {
      const y = h + ((H - h) * (i + 1)) / n,
        x = a + (i * (b - a)) / n
      block(x + 0.18, y / 2, gate, 0.36, y, 2.9, rose, 0, grit)
      for (let k = 0; k < 4; k++) block(x + 0.032 + k * 0.023, y + 0.002, gate, 0.012, 0.005, 2.86, 0xe8c1aa)
      block(x + 0.005, y - 0.022, gate, 0.016, 0.034, 2.9, 0xd6aa90)
    }
  }
  block(25.58, D + 0.25, gate, 2.6, 0.52, 2.9, rose, 0, grit)
  for (let i = 0; i < 3; i++) {
    const z = 28.345 + (i + 0.5) * 0.4,
      y = D + 0.17 * (i + 1)
    block(25.58, D + 0.085 * (i + 1), z, 2.59, 0.17 * (i + 1), 0.401, rose, 0, grit)
    for (let j = 0; j < 3; j++) block(25.58, y + 0.002, z - 0.166 + 0.024 * j, 2.56, 0.005, 0.012, 0xe7ba9d)
  }
  // Form the radiused returns of the same thin stainless tube as the rails.
  const foot = new T.CylinderGeometry(0.069, 0.077, 0.021, 12)
  function rail(points) {
    let prev = points[0]
    for (let i = 1; i < points.length - 1; i++) {
      const mid = points[i],
        next = points[i + 1]
      const c = new T.QuadraticBezierCurve3(
        mid.clone().lerp(prev, 0.15 / mid.distanceTo(prev)),
        mid,
        mid.clone().lerp(next, 0.15 / mid.distanceTo(next)),
      )
      for (const p of c.getPoints(6)) {
        tube(prev, p, 0.026)
        prev = p
      }
    }
    tube(prev, points.at(-1), 0.026)
  }
  for (const k of [-1, 1]) {
    const z = gate + 1.28 * k
    for (const [x, y] of [
      [15.36, 2.94],
      [16.94, 3.66],
      [18.18, 3.66],
      [19.45, 4.22],
    ]) {
      put(foot, x, y + 0.012, z, 1, 1, 1, 0xb7afa3, 0, chrome)
      if (y === 3.66) tube(new V(x, y, z), new V(x, 4.58, z), 0.022)
    }
    rail(
      [
        [15.36, 2.94],
        [15.36, 3.86],
        [16.94, 4.58],
        [18.18, 4.58],
        [19.45, 5.21],
        [19.45, 4.22],
      ].map(([x, y]) => new V(x, y, z)),
    )
    const x = 25.58 + k * 1.17
    rail(
      [
        [28.19, D],
        [28.19, D + 0.92],
        [29.73, 5.6],
        [29.73, D + 0.51],
      ].map(([v, y]) => new V(x, y, v)),
    )
    // Solid edges carry the planting right up to the stair. Close the
    // deep space behind the lower stair without touching the walking lane.
    block(18.26, 3.44, gate + k * 1.65, 4.55, 1.43, 0.43, 0xab8060, 0, stone)
    block(22.44, 4.27, gate + k * 1.62, 3.72, 0.36, 0.38, 0xb78669, 0, grit)
  }
}

// Local planting uses a separate sequence. Changing the leaf count here
// must not move a palm elsewhere on the property.
export function gateGarden({ block, put, beam, tube, shape, wax, grit, kit, D, stop, solid, ball }) {
  const { sin, cos } = Math
  let seed = 945
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const green = [0x497425, 0x729234, 0x416e28, 0x276123, 0x537927]
  const copper = [0x884521, 0x723025, 0x9c3d27, 0xa15c22, 0x6c3f1d]
  // Short folded leaves on the shell, with longer upright shoots
  // near the handrails. Avoid covering the paving with the footprint.
  const small = new T.PlaneGeometry(1, 1, 2, 4),
    q = small.attributes.position
  for (let i = 0; i < q.count; i++) {
    const t = Math.floor(i / 3) * 0.25,
      a = (i % 3) - 1
    q.setXYZ(i, a * (0.02 + Math.sin(t * 3.14) ** 0.65), 0.17 * Math.sin(t * 4) - 0.15 * Math.abs(a), 2 * t - 1)
  }
  small.computeVertexNormals()
  function hedge(x, y, z, w, h, d, palette = green, count = 100) {
    kit.trees.clump(x, y + 0.01, z, (w + d) * 0.58, h, random() * 6.28)
    if (h <= 1.5) kit.trees.clump(x, y + 0.33 * h, z, (w + d) * 0.55, h * 0.86, random() * 6.28)
    for (let i = 0; i < count; i++) {
      const a = i * 2.4 + random() * 0.3,
        c = random() * 1.57 - 0.63,
        r = Math.cos(c),
        l = 0.082 + 0.106 * random()
      const u = x + w * sin(a) * r * (0.65 + 0.34 * random()),
        v = z + d * cos(a) * r * (0.67 + 0.32 * random()),
        b = y + h * (0.42 + 0.48 * sin(c))
      put(
        small,
        u,
        b,
        v,
        0.57 * l,
        l,
        l,
        palette[i % palette.length],
        a + random() * 1.3 - 0.65,
        wax,
        -0.3 - 0.76 * random(),
        random() * 1.5 - 0.75,
      )
    }
  }
  function fan(x, y, z, s) {
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4,
        inc = 0.22 + (0.89 * i) / 18,
        l = s * (0.47 + random() * 0.24)
      const dir = new V(sin(a) * sin(inc), cos(inc), cos(a) * sin(inc))
      const root = new V(x, y, z),
        tip = root.clone().addScaledVector(dir, l * 0.68)
      beam(root, tip, 0.019, 0x5b782c, 0.012)
      const pos = tip.addScaledVector(dir, l * 0.93)
      put(
        shape,
        pos.x,
        pos.y,
        pos.z,
        l * 0.38,
        l * 0.52,
        l,
        green[(i + 2) % 5],
        a,
        wax,
        inc - Math.PI / 2,
        random() * 0.64 - 0.32,
      )
    }
  }
  for (let z = 6.65; z < 40; z += 0.83) {
    if (Math.abs(z - gate) < 2.04) continue
    const y = walkHeight(z)
    const offset = 0.18 * sin(z * 5)
    hedge(15.94, y + 0.28, z, 0.74, 1.77 + 0.28 * sin(z), 0.76, green, 68)
    if (z > 24 && z < 36) hedge(15.77, y + 1.06, z, 0.64, 1.14 + offset, 0.7, copper, 80)
    // A planted toe and trailing foliage soften the retaining wall.
    hedge(11.73 + offset, 0.92, z, 0.7, y - 0.73 + 0.26 * cos(1.31 * z), 0.74, green, 55)
    if (z < 27 || z > 34.6) hedge(12.13 + offset, y - 0.75, z, 0.55, 1.26 + 0.27 * sin(z), 0.6, green, 47)
  }
  for (const k of [-1, 1]) {
    for (let x = 16.5; x < 24; x += 0.72) {
      const z = gate + k * (2.18 + 0.07 * cos(x))
      hedge(x, D - 0.24, z, 0.72, 1.15 + 0.18 * sin(3 * x), 0.72, x < 18.8 ? copper : green)
      if (x < 19.4 || k > 0) fan(x, D - 0.08, z, 0.64 + random() * 0.31)
    }
    // Close the open gap behind the retaining wall on the sand side.
    block(12.28, 1.96, gate + k * 1.35, 0.32, 2.05, 0.35, 0xd2b499, 0, grit)
  }
  for (let z = 22.9; z < 29; z += 0.72) hedge(23.47, D, z, 0.79, 1.26 + 0.12 * sin(z * 3), 0.82)
  for (let z = 30.05; z < 33; z += 0.75) hedge(28.31, D, z, 0.79, 1.54, 0.7)
  for (const [x, z, size] of [
    [18.4, 28, 1.57],
    [28.36, 29.35, 0.63],
    [28.08, 31, 1.04],
    [30.4, 30.08, 1.13],
    [27.77, 32, 1.17],
  ])
    fan(x, D, z, size)
  // Multi-stem canopy leaning over the turn at 02:08.
  for (const [x, z] of [
    [31.93, 29.51],
    [30.77, 29.86],
    [29.83, 29.78],
  ]) {
    hedge(x, D + 1.55, z, 0.93, 1.07, 0.79, green, 78)
    fan(x, D + 1.93, z, 0.59)
  }
  const trunk = new V(28.72, D, 31.18),
    fork = new V(28.1, D + 2.81, 30.46)
  beam(trunk, fork, 0.22, 0x897861, 0.157)
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4,
      r = 1.78 + random() * 2.27
    const crotch = fork.clone().add(new V(0.86 * sin(a), 0.72 + random(), cos(a)))
    beam(fork, crotch, 0.103, 0x827361, 0.068)
    for (let i = -1; i <= 1; i++) {
      const b = a + i * 0.35,
        end = crotch.clone().add(new V(r * sin(b), 0.6 + random() * 1.45, r * cos(b)))
      beam(crotch, end, 0.051, 0x8b806a, 0.02)
      hedge(end.x, end.y - 0.41, end.z, 1.04, 1.38, 1.13, green, 135)
    }
  }
  // Blue sign and the dark bell-shaped lamp share the right hand bed.
  stop(27.36, 27.85, 0.44, 0.08)
  for (const [x, z] of [
    [28.12, 30.42],
    [18.72, 29.21],
  ]) {
    const v = new V(x, D, z)
    beam(v, v.clone().add(new V(0, 2.53, 0)), 0.036, 0x333639)
    beam(new V(x, D + 2.53, z), new V(x - 0.43, D + 2.53, z), 0.032, 0x333639)
    put(new T.CylinderGeometry(0.055, 0.195, 0.32, 12), x - 0.43, D + 2.37, z, 1, 1, 1, 0x393736)
    put(ball, x - 0.43, D + 2.204, z, 0.115, 0.035, 0.115, 0xefe3ce)
  }
  // Low board on the seaward verge at 01:59. Leave the crossing open.
  const h = walkHeight(27.83)
  block(12.97, h + 0.157, 27.83, 0.82, 0.24, 2.36, 0x655039, 0, grit)
  block(12.97, h + 0.308, 27.83, 0.94, 0.082, 2.51, 0xb8a285, 0, grit)
  block(12.73, h + 0.423, 27.83, 0.135, 0.14, 1.53, 0xe1bf24)
  block(12.73, h + 0.402, 28.7, 0.04, 0.04, 1.12, 0x373732)
  // Pale cone and two lengths of rope visible in the reference shot.
  const cone = new T.CylinderGeometry(0.032, 0.116, 0.57, 8)
  for (const [i, y] of [0.34, 0.47].entries())
    put(
      new T.CylinderGeometry(0.072 - i * 0.018, 0.081 - i * 0.018, 0.043, 8),
      24.83,
      D + y,
      24.73,
      1,
      1,
      1,
      0xfff6d3,
    )
  put(cone, 24.83, D + 0.3, 24.73, 1, 1, 1, 0xfde3a4)
  block(24.83, D + 0.027, 24.73, 0.31, 0.054, 0.31, 0xf5d497)
  stop(24.83, 24.73, 0.155)
  for (const y of [0.67, 0.81]) tube(new V(24.12, D + y, 28.17), new V(24.12, D + y, 23.4), 0.014)
  for (let z = 23.4; z <= 28.18; z += 2.385) tube(new V(24.12, D, z), new V(24.12, D + 0.86, z), 0.017)
  stop(23.44, 25.78, 0.71, 2.61)
  // The upper path is rose-coloured concrete with a band of pale
  // irregular stone against the water. Follow the pool's spline here.
  solid(
    [
      [21.15, 29.5],
      [21.4, 24],
      [23.9, 21.9],
      [23.41, 18.9],
      [21.23, 14.2],
      [20, 8.83],
      [22.26, 6.4],
      [23.15, 6.47],
      [23.36, 9.85],
      [23.53, 12.37],
      [24.02, 14.67],
      [25.59, 17.85],
      [26.45, 20.4],
      [26.5, 23.76],
      [26.7, 26.1],
      [27.6, 28.49],
      [27.3, 29.46],
    ],
    D - 0.09,
    0.099,
    grit,
    0xfbc9a3,
  )
  solid(
    [
      [21.28, 29.35],
      [21.18, 24.48],
      [22.77, 19.59],
      [23.2, 19.35],
      [23.96, 22.16],
      [24.14, 25.61],
      [24.03, 28.55],
    ],
    D - 0.09,
    0.12,
    grit,
    0x728743,
  )
}
